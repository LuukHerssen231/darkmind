import hashlib
import time
import pytest
psycopg = pytest.importorskip("psycopg")
from conftest import set_actor


def _hash(value):
    return hashlib.sha256(value.encode()).hexdigest()


def _register_and_claim(db_admin, app_conn, worker_conn, user_id, project_id, lease_seconds=1):
    task_id = db_admin.execute(
        "INSERT INTO darkmind.tasks(project_id,user_id,payload_json) VALUES (%s,%s,'{}') RETURNING id",
        (project_id, user_id),
    ).fetchone()[0]
    db_admin.commit()
    set_actor(app_conn, user_id)
    key = _hash(str(project_id) + ":watchdog-" + str(time.time_ns()))
    fp = _hash("watchdog-payload")
    operation_id = app_conn.execute(
        "SELECT operation_id FROM darkmind.register_operation(%s,%s,NULL,%s::char(64),%s::char(64),'watchdog.tool','1.0','schema-v1')",
        (project_id, task_id, key, fp),
    ).fetchone()[0]
    app_conn.commit()
    set_actor(worker_conn, user_id)
    attempt_id, attempt_number, fencing_token = worker_conn.execute(
        "SELECT * FROM darkmind.claim_operation(%s,'worker-expired',%s)", (operation_id, lease_seconds)
    ).fetchone()
    worker_conn.commit()
    return operation_id, attempt_id, fencing_token


def test_watchdog_preserves_previous_worker_and_creates_reconciliation(db_admin, app_conn, worker_conn, seed_two_users):
    user_id, _, project_id, _ = seed_two_users
    operation_id, attempt_id, fencing_token = _register_and_claim(db_admin, app_conn, worker_conn, user_id, project_id)
    time.sleep(1.2)
    set_actor(worker_conn, user_id)
    result = worker_conn.execute("SELECT * FROM darkmind.watchdog_expired_operations(10)").fetchall()
    assert (operation_id, attempt_id, 'worker-expired', fencing_token) in result
    state = worker_conn.execute(
        "SELECT status,lease_owner,current_attempt_id FROM darkmind.operations WHERE operation_id=%s",
        (operation_id,),
    ).fetchone()
    assert state == ('RECONCILIATION_REQUIRED', None, attempt_id)
    assert worker_conn.execute(
        "SELECT status FROM darkmind.operation_attempts WHERE attempt_id=%s", (attempt_id,)
    ).fetchone()[0] == 'UNKNOWN'
    assert worker_conn.execute(
        "SELECT count(*) FROM darkmind.reconciliations WHERE operation_id=%s AND status='PENDING'",
        (operation_id,),
    ).fetchone()[0] == 1
    worker_conn.commit()
    db_admin.execute("DELETE FROM darkmind.reconciliations WHERE operation_id=%s", (operation_id,))
    db_admin.commit()


def test_stale_worker_cannot_finalize_after_expiry(db_admin, app_conn, worker_conn, seed_two_users):
    user_id, _, project_id, _ = seed_two_users
    operation_id, attempt_id, fencing_token = _register_and_claim(db_admin, app_conn, worker_conn, user_id, project_id)
    time.sleep(1.2)
    set_actor(worker_conn, user_id)
    ok = worker_conn.execute(
        "SELECT darkmind.finalize_operation(%s,%s,'worker-expired',%s,'SUCCEEDED','{}'::jsonb,NULL,false)",
        (operation_id, attempt_id, fencing_token),
    ).fetchone()[0]
    assert ok is False
    rows = worker_conn.execute("SELECT * FROM darkmind.watchdog_expired_operations(10)").fetchall()
    assert (operation_id, attempt_id, 'worker-expired', fencing_token) in rows
    worker_conn.commit()
    db_admin.execute("DELETE FROM darkmind.reconciliations WHERE operation_id=%s", (operation_id,))
    db_admin.commit()


def test_reconciliation_can_resolve_unknown_attempt(db_admin, app_conn, worker_conn, seed_two_users):
    user_id, _, project_id, _ = seed_two_users
    operation_id, attempt_id, fencing_token = _register_and_claim(db_admin, app_conn, worker_conn, user_id, project_id)
    time.sleep(1.2)
    set_actor(worker_conn, user_id)
    worker_conn.execute("SELECT * FROM darkmind.watchdog_expired_operations(10)").fetchall()
    worker_conn.commit()
    set_actor(worker_conn, user_id)
    rec = worker_conn.execute(
        "SELECT reconciliation_id,operation_id,lease_generation FROM darkmind.claim_reconciliation('reconcile-worker',60)",
    ).fetchone()
    assert rec is not None and rec[1] == operation_id
    ok = worker_conn.execute(
        "SELECT darkmind.resolve_reconciliation(%s,'reconcile-worker',%s,'SUCCEEDED',%s::jsonb,%s::jsonb)",
        (rec[0], rec[2], '{"provider_status":"completed"}', '{"confirmed":true}'),
    ).fetchone()[0]
    assert ok is True
    assert worker_conn.execute("SELECT status FROM darkmind.operations WHERE operation_id=%s",(operation_id,)).fetchone()[0]=='SUCCEEDED'
    assert worker_conn.execute("SELECT status FROM darkmind.operation_attempts WHERE attempt_id=%s",(attempt_id,)).fetchone()[0]=='SUCCEEDED'
    worker_conn.commit()


def test_reconciliation_lease_generation_rejects_stale_resolver(db_admin, app_conn, worker_conn, seed_two_users):
    user_id, _, project_id, _ = seed_two_users
    operation_id, attempt_id, fencing_token = _register_and_claim(db_admin, app_conn, worker_conn, user_id, project_id)
    time.sleep(1.2)
    set_actor(worker_conn, user_id)
    worker_conn.execute("SELECT * FROM darkmind.watchdog_expired_operations(10)").fetchall()
    worker_conn.commit()
    set_actor(worker_conn, user_id)
    first = worker_conn.execute(
        "SELECT reconciliation_id,operation_id,lease_generation FROM darkmind.claim_reconciliation('resolver-a',1)",
    ).fetchone()
    assert first is not None and first[1] == operation_id
    worker_conn.commit()
    time.sleep(1.2)
    set_actor(worker_conn, user_id)
    second = worker_conn.execute(
        "SELECT reconciliation_id,operation_id,lease_generation FROM darkmind.claim_reconciliation('resolver-b',60)",
    ).fetchone()
    assert second is not None and second[1] == operation_id and second[2] > first[2]
    stale = worker_conn.execute(
        "SELECT darkmind.resolve_reconciliation(%s,'resolver-a',%s,'SUCCEEDED',%s::jsonb,%s::jsonb)",
        (first[0], first[2], '{"provider_status":"completed"}', '{"confirmed":true}'),
    ).fetchone()[0]
    assert stale is False
    current = worker_conn.execute(
        "SELECT darkmind.resolve_reconciliation(%s,'resolver-b',%s,'SUCCEEDED',%s::jsonb,%s::jsonb)",
        (second[0], second[2], '{"provider_status":"completed"}', '{"confirmed":true}'),
    ).fetchone()[0]
    assert current is True
    worker_conn.commit()
