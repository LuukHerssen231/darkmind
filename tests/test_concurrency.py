import hashlib
import threading
import time
from concurrent.futures import ThreadPoolExecutor
import pytest
psycopg = pytest.importorskip("psycopg")
from conftest import APP, WORKER, set_actor


def _hash(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def test_concurrent_idempotency_registration_creates_one_operation(seed_two_users, db_admin):
    u1, _, project_id, _ = seed_two_users
    task_id = db_admin.execute(
        "INSERT INTO darkmind.tasks(project_id,user_id,payload_json) VALUES (%s,%s,'{}') RETURNING id",
        (project_id, u1),
    ).fetchone()[0]
    db_admin.commit()
    client_key = "concurrent-registration"
    caller_key = _hash(str(project_id) + ":" + client_key)
    fingerprint = _hash("same-canonical-request")
    barrier = threading.Barrier(2)

    def register_once():
        with psycopg.connect(APP) as conn:
            set_actor(conn, u1)
            barrier.wait()
            row = conn.execute(
                "SELECT * FROM darkmind.register_operation(%s,%s,NULL,%s::char(64),%s::char(64),'race.tool','1.0','schema-v1')",
                (project_id, task_id, caller_key, fingerprint),
            ).fetchone()
            return row

    with ThreadPoolExecutor(max_workers=2) as pool:
        a, b = list(pool.map(lambda _: register_once(), range(2)))
    assert a[0] == b[0]
    assert sorted([a[1], b[1]]) == [False, True]
    count = db_admin.execute(
        "SELECT count(*) FROM darkmind.operations WHERE project_id=%s AND caller_idempotency_key=%s",
        (project_id, caller_key),
    ).fetchone()[0]
    idem_count = db_admin.execute(
        "SELECT count(*) FROM darkmind.idempotency_keys WHERE project_id=%s AND idempotency_key=%s",
        (project_id, caller_key),
    ).fetchone()[0]
    assert count == idem_count == 1
    db_admin.commit()


def test_concurrent_claim_grants_only_one_attempt(seed_two_users, db_admin):
    u1, _, project_id, _ = seed_two_users
    task_id = db_admin.execute(
        "INSERT INTO darkmind.tasks(project_id,user_id,payload_json) VALUES (%s,%s,'{}') RETURNING id",
        (project_id, u1),
    ).fetchone()[0]
    db_admin.commit()
    caller_key = _hash(str(project_id) + ":claim-race")
    fingerprint = _hash("claim-race-payload")
    with psycopg.connect(APP) as app:
        set_actor(app, u1)
        op_id = app.execute(
            "SELECT operation_id FROM darkmind.register_operation(%s,%s,NULL,%s::char(64),%s::char(64),'claim.tool','1.0','schema-v1')",
            (project_id, task_id, caller_key, fingerprint),
        ).fetchone()[0]

    barrier = threading.Barrier(2)
    def claim(worker_id):
        with psycopg.connect(WORKER) as conn:
            set_actor(conn, u1)
            barrier.wait()
            return conn.execute("SELECT * FROM darkmind.claim_operation(%s,%s,60)", (op_id, worker_id)).fetchone()

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(claim, ["worker-a", "worker-b"]))
    claims = [row for row in results if row is not None]
    assert len(claims) == 1
    assert claims[0][1] == 1
    count = db_admin.execute(
        "SELECT count(*) FROM darkmind.operation_attempts WHERE operation_id=%s", (op_id,)
    ).fetchone()[0]
    assert count == 1
    db_admin.commit()


def test_watchdog_and_finalizer_race_has_one_consistent_winner(db_admin, app_conn, worker_conn, seed_two_users):
    from conftest import set_actor
    user_id, _, project_id, _ = seed_two_users
    task_id = db_admin.execute(
        "INSERT INTO darkmind.tasks(project_id,user_id,payload_json) VALUES (%s,%s,'{}') RETURNING id",
        (project_id, user_id),
    ).fetchone()[0]
    db_admin.commit()
    set_actor(app_conn, user_id)
    key = _hash(str(project_id) + ":watchdog-finalize-race")
    fp = _hash("watchdog-finalize-race-payload")
    operation_id = app_conn.execute(
        "SELECT operation_id FROM darkmind.register_operation(%s,%s,NULL,%s::char(64),%s::char(64),'race.tool','1.0','schema-v1')",
        (project_id, task_id, key, fp),
    ).fetchone()[0]
    app_conn.commit()
    set_actor(worker_conn, user_id)
    attempt_id, _, fencing_token = worker_conn.execute(
        "SELECT * FROM darkmind.claim_operation(%s,'worker-race',2)", (operation_id,)
    ).fetchone()
    worker_conn.commit()
    time.sleep(1.7)
    barrier = threading.Barrier(2)

    def finalize():
        with psycopg.connect(WORKER) as conn:
            set_actor(conn, user_id)
            barrier.wait()
            return conn.execute(
                "SELECT darkmind.finalize_operation(%s,%s,'worker-race',%s,'SUCCEEDED','{}'::jsonb,NULL,false)",
                (operation_id, attempt_id, fencing_token),
            ).fetchone()[0]

    def watchdog():
        with psycopg.connect(WORKER) as conn:
            set_actor(conn, user_id)
            barrier.wait()
            return conn.execute("SELECT * FROM darkmind.watchdog_expired_operations(10)").fetchall()

    with ThreadPoolExecutor(max_workers=2) as pool:
        final_result = pool.submit(finalize)
        watchdog_result = pool.submit(watchdog)
        finalized = final_result.result()
        watchdog_rows = watchdog_result.result()

    set_actor(worker_conn, user_id)
    # If watchdog ran just before expiry, its first pass may have skipped the row;
    # after both transactions complete, one final pass must reconcile any expired RUNNING lease.
    if not finalized:
        worker_conn.execute("SELECT * FROM darkmind.watchdog_expired_operations(10)").fetchall()
    state = worker_conn.execute(
        "SELECT status,lease_owner,current_attempt_id FROM darkmind.operations WHERE operation_id=%s",
        (operation_id,),
    ).fetchone()
    attempt_status = worker_conn.execute(
        "SELECT status FROM darkmind.operation_attempts WHERE attempt_id=%s", (attempt_id,)
    ).fetchone()[0]
    if finalized:
        assert state == ('SUCCEEDED', None, attempt_id)
        assert attempt_status == 'SUCCEEDED'
        assert not any(row[0] == operation_id for row in watchdog_rows)
    else:
        assert state == ('RECONCILIATION_REQUIRED', None, attempt_id)
        assert attempt_status == 'UNKNOWN'
        assert worker_conn.execute(
            "SELECT count(*) FROM darkmind.reconciliations WHERE operation_id=%s AND status='PENDING'",
            (operation_id,),
        ).fetchone()[0] == 1
    worker_conn.commit()
    db_admin.execute("DELETE FROM darkmind.reconciliations WHERE operation_id=%s", (operation_id,))
    db_admin.commit()
