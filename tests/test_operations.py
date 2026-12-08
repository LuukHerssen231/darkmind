import os
import hashlib
import uuid
import time

import pytest
psycopg = pytest.importorskip("psycopg")

ADMIN = os.environ.get("DARKMIND_ADMIN_DSN")
APP = os.environ.get("DARKMIND_APP_DSN")
WORKER = os.environ.get("DARKMIND_WORKER_DSN")
PROVISIONER = os.environ.get("DARKMIND_PROVISIONER_DSN")

from conftest import set_actor, token, KEY_ID, KEY


def _hash(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def _register(conn, project_id, task_id, client_key, payload, tool="test.tool"):
    return conn.execute(
        "SELECT * FROM darkmind.register_operation(%s,%s,NULL,%s::char(64),%s::char(64),%s,'1.0','schema-v1')",
        (project_id, task_id, _hash(str(project_id) + ":" + client_key), _hash(payload), tool),
    ).fetchone()


@pytest.fixture
def db_admin():
    psycopg = pytest.importorskip("psycopg")
    if not ADMIN: pytest.skip("DARKMIND_ADMIN_DSN is not configured")
    with psycopg.connect(ADMIN) as conn:
        yield conn


@pytest.fixture
def seed_two_users(db_admin):
    db_admin.execute(
        "INSERT INTO darkmind.identity_context_keys(key_id,secret) VALUES (%s,%s) "
        "ON CONFLICT(key_id) DO UPDATE SET secret=excluded.secret,enabled=true,not_before=now(),not_after=NULL",
        (KEY_ID, KEY),
    )
    u1, u2, p1, p2 = [uuid.uuid4() for _ in range(4)]
    db_admin.execute(
        "INSERT INTO darkmind.users(id,email) VALUES (%s,%s),(%s,%s)",
        (u1, f"{u1}@test.invalid", u2, f"{u2}@test.invalid"),
    )
    db_admin.execute(
        "INSERT INTO darkmind.projects(id,owner_id,name) VALUES (%s,%s,'A'),(%s,%s,'B')",
        (p1, u1, p2, u2),
    )
    db_admin.commit()
    return u1, u2, p1, p2


@pytest.fixture
def app_conn():
    psycopg = pytest.importorskip("psycopg")
    if not APP: pytest.skip("DARKMIND_APP_DSN is not configured")
    with psycopg.connect(APP) as conn:
        yield conn


@pytest.fixture
def worker_conn():
    psycopg = pytest.importorskip("psycopg")
    if not WORKER: pytest.skip("DARKMIND_WORKER_DSN is not configured")
    with psycopg.connect(WORKER) as conn:
        yield conn


def set_actor(conn, user_id):
    session_user = conn.execute("SELECT session_user").fetchone()[0]
    signed_context = token(user_id, session_user=session_user)
    conn.execute("SELECT set_config('darkmind.actor_context',%s,true)", (signed_context,))


@pytest.fixture
def provisioner_conn():
    psycopg = pytest.importorskip("psycopg")
    if not PROVISIONER: pytest.skip("DARKMIND_PROVISIONER_DSN is not configured")
    with psycopg.connect(PROVISIONER) as conn:
        yield conn


def test_user_sees_only_own_projects(app_conn, seed_two_users):
    u1, u2, p1, p2 = seed_two_users
    set_actor(app_conn, u1)
    rows = app_conn.execute("SELECT id FROM darkmind.projects ORDER BY id").fetchall()
    assert {row[0] for row in rows} == {p1}


def test_guc_spoof_without_signature_does_not_impersonate(app_conn, seed_two_users):
    _, u2, _, _ = seed_two_users
    forged = f"test-v1:{u2}:9999999999:" + ("0" * 64)
    app_conn.execute("SELECT set_config('darkmind.actor_context',%s,true)", (forged,))
    assert app_conn.execute("SELECT count(*) FROM darkmind.projects").fetchone()[0] == 0


def test_expired_actor_token_fails_closed(app_conn, seed_two_users):
    u1, _, _, _ = seed_two_users
    session_user = app_conn.execute("SELECT session_user").fetchone()[0]
    app_conn.execute(
        "SELECT set_config('darkmind.actor_context',%s,true)",
        (token(u1, session_user=session_user, ttl=-1),),
    )
    assert app_conn.execute("SELECT count(*) FROM darkmind.projects").fetchone()[0] == 0


def test_actor_token_is_bound_to_database_service_principal(app_conn, seed_two_users):
    u1, _, _, _ = seed_two_users
    app_conn.execute(
        "SELECT set_config('darkmind.actor_context',%s,true)",
        (token(u1, session_user="darkmind_worker_login"),),
    )
    assert app_conn.execute("SELECT count(*) FROM darkmind.projects").fetchone()[0] == 0


def test_cross_tenant_insert_is_rejected(app_conn, seed_two_users):
    u1, _, _, p2 = seed_two_users
    set_actor(app_conn, u1)
    with pytest.raises(psycopg.Error):
        app_conn.execute(
            "INSERT INTO darkmind.tasks(project_id,user_id,payload_json) VALUES (%s,%s,'{}'::jsonb)",
            (p2, u1),
        )


def test_runtime_cannot_read_identity_hmac_keys(app_conn, seed_two_users):
    set_actor(app_conn, seed_two_users[0])
    with pytest.raises(psycopg.Error):
        app_conn.execute("SELECT secret FROM darkmind.identity_context_keys")


def test_runtime_cannot_read_secret_ciphertext(app_conn, seed_two_users):
    set_actor(app_conn, seed_two_users[0])
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        app_conn.execute("SELECT value_encrypted FROM darkmind.secrets")
    app_conn.rollback()


def test_user_cannot_update_another_projects_row(app_conn, seed_two_users):
    u1, _, p1, p2 = seed_two_users
    set_actor(app_conn, u1)
    changed = app_conn.execute(
        "UPDATE darkmind.projects SET name='forged' WHERE id=%s RETURNING id", (p2,)
    ).fetchall()
    assert changed == []
    app_conn.rollback()


def test_audit_event_is_written_through_function_and_scoped(app_conn, seed_two_users):
    u1, _, p1, _ = seed_two_users
    set_actor(app_conn, u1)
    audit_id = app_conn.execute(
        "SELECT darkmind.write_audit_event(%s,'test.audit','test','resource-1','{}'::jsonb,'SUCCESS','req-1')",
        (p1,),
    ).fetchone()[0]
    app_conn.commit()
    set_actor(app_conn, u1)
    row = app_conn.execute(
        "SELECT action FROM darkmind.audit_log WHERE id=%s", (audit_id,)
    ).fetchone()
    assert row == ('test.audit',)


def _actor_context(conn):
    return conn.execute("SELECT current_setting('darkmind.actor_context', true)").fetchone()[0]


def test_actor_context_is_transaction_local(app_conn, seed_two_users):
    u1, _, _, _ = seed_two_users
    set_actor(app_conn, u1)
    assert _actor_context(app_conn)
    app_conn.commit()
    # COMMIT clears the transaction-local GUC (empty-string reset value).
    assert _actor_context(app_conn) in (None, "")
    set_actor(app_conn, u1)
    assert _actor_context(app_conn)
    app_conn.rollback()
    # ROLLBACK likewise discards the context set inside the aborted transaction.
    assert _actor_context(app_conn) in (None, "")
    set_actor(app_conn, u1)
    assert _actor_context(app_conn)


def test_audit_log_select_grant_keeps_user_isolation(app_conn, worker_conn, seed_two_users):
    u1, u2, p1, p2 = seed_two_users
    set_actor(app_conn, u1)
    own_id = app_conn.execute(
        "SELECT darkmind.write_audit_event(%s,'test.audit','test','own-1','{}'::jsonb,'SUCCESS',NULL)", (p1,)
    ).fetchone()[0]
    set_actor(worker_conn, u2)
    foreign_id = worker_conn.execute(
        "SELECT darkmind.write_audit_event(%s,'test.audit','test','foreign-1','{}'::jsonb,'SUCCESS',NULL)", (p2,)
    ).fetchone()[0]
    app_conn.commit()
    worker_conn.commit()

    set_actor(app_conn, u1)
    visible = {row[0] for row in app_conn.execute("SELECT id FROM darkmind.audit_log").fetchall()}
    assert own_id in visible and foreign_id not in visible
    assert app_conn.execute("SELECT count(*) FROM darkmind.audit_log WHERE user_id=%s", (u2,)).fetchone()[0] == 0

    set_actor(worker_conn, u2)
    assert worker_conn.execute("SELECT id FROM darkmind.audit_log WHERE id=%s", (foreign_id,)).fetchone()[0] == foreign_id
    assert worker_conn.execute("SELECT count(*) FROM darkmind.audit_log WHERE user_id=%s", (u1,)).fetchone()[0] == 0
    app_conn.rollback()
    worker_conn.rollback()

    # Without a signed context RLS fails closed: no rows are exposed to a contextless reader.
    assert app_conn.execute("SELECT count(*) FROM darkmind.audit_log").fetchone()[0] == 0
    assert worker_conn.execute("SELECT count(*) FROM darkmind.audit_log").fetchone()[0] == 0


def test_audit_log_stays_read_only_for_runtime(app_conn, worker_conn, seed_two_users):
    u1, _, p1, _ = seed_two_users
    set_actor(app_conn, u1)
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        app_conn.execute("INSERT INTO darkmind.audit_log(user_id,action) VALUES (%s,'forged')", (u1,))
    app_conn.rollback()
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        app_conn.execute("UPDATE darkmind.audit_log SET action='forged'")
    app_conn.rollback()
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        app_conn.execute("TRUNCATE darkmind.audit_log")
    app_conn.rollback()
    set_actor(worker_conn, u1)
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        worker_conn.execute("DELETE FROM darkmind.audit_log")
    worker_conn.rollback()
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        worker_conn.execute("TRUNCATE darkmind.audit_log")
    worker_conn.rollback()


def test_audit_log_catalog_privileges_and_force_rls(db_admin):
    row = db_admin.execute(
        "SELECT has_table_privilege('darkmind_app','darkmind.audit_log','SELECT'),"
        " has_table_privilege('darkmind_worker','darkmind.audit_log','SELECT'),"
        " has_table_privilege('darkmind_admin','darkmind.audit_log','SELECT'),"
        " has_table_privilege('darkmind_function_owner','darkmind.audit_log','SELECT'),"
        " has_table_privilege('darkmind_app','darkmind.audit_log','INSERT'),"
        " has_table_privilege('darkmind_app','darkmind.audit_log','UPDATE'),"
        " has_table_privilege('darkmind_app','darkmind.audit_log','DELETE'),"
        " has_table_privilege('darkmind_worker','darkmind.audit_log','TRUNCATE'),"
        " c.relrowsecurity, c.relforcerowsecurity"
        " FROM pg_class c WHERE c.oid='darkmind.audit_log'::regclass"
    ).fetchone()
    assert row == (True, True, True, True, False, False, False, False, True, True)


def test_malformed_actor_token_fails_closed(app_conn, seed_two_users):
    set_actor(app_conn, seed_two_users[0])
    app_conn.execute(
        "SELECT set_config('darkmind.actor_context','test-v1:not-a-uuid:not-an-epoch:bad-signature',true)"
    )
    assert app_conn.execute("SELECT count(*) FROM darkmind.projects").fetchone()[0] == 0


def test_identity_key_provisioner_has_only_column_insert_privilege(db_admin):
    rights = db_admin.execute(
        "SELECT has_column_privilege('darkmind_identity_provisioner','darkmind.identity_context_keys','key_id','INSERT'), "
        "has_column_privilege('darkmind_identity_provisioner','darkmind.identity_context_keys','secret','INSERT'), "
        "has_table_privilege('darkmind_identity_provisioner','darkmind.identity_context_keys','SELECT'), "
        "has_table_privilege('darkmind_identity_provisioner','darkmind.identity_context_keys','UPDATE'), "
        "has_table_privilege('darkmind_identity_provisioner','darkmind.identity_context_keys','DELETE')"
    ).fetchone()
    assert rights == (True, True, False, False, False)


def test_register_operation_without_actor_context_is_rejected_by_rls(app_conn, seed_two_users):
    u1, _, p1, _ = seed_two_users
    set_actor(app_conn, u1)
    task_id = app_conn.execute(
        "INSERT INTO darkmind.tasks(project_id,user_id,payload_json) VALUES (%s,%s,'{}') RETURNING id",
        (p1, u1),
    ).fetchone()[0]
    app_conn.commit()
    # The GUC is transaction-local: after COMMIT the context is gone and RLS must fail closed.
    with pytest.raises(psycopg.errors.InsufficientPrivilege, match="row-level security"):
        _register(app_conn, p1, task_id, "no-context-key", "no-context-payload")
    app_conn.rollback()


def test_multiple_attempts_reuse_one_operation_and_enforce_composite_fk(db_admin, app_conn, worker_conn, seed_two_users):
    u1, _, p1, _ = seed_two_users
    set_actor(app_conn, u1)
    task_id = app_conn.execute(
        "INSERT INTO darkmind.tasks(project_id,user_id,payload_json) VALUES (%s,%s,'{}') RETURNING id",
        (p1, u1),
    ).fetchone()[0]

    op_id, replayed, status = _register(app_conn, p1, task_id, "retry-key", "canonical-request")
    assert replayed is False and status == "REGISTERED"
    replay_id, replayed, status = _register(app_conn, p1, task_id, "retry-key", "canonical-request")
    assert replay_id == op_id and replayed is True and status == "REGISTERED"
    app_conn.commit()
    # COMMIT clears the transaction-local actor context; restore it before the next privileged call.
    set_actor(app_conn, u1)

    with pytest.raises(psycopg.errors.UniqueViolation):
        _register(app_conn, p1, task_id, "retry-key", "different-request")
    app_conn.rollback()

    # Runtime app cannot bypass the registry with direct DML.
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        app_conn.execute(
            "INSERT INTO darkmind.operations(project_id,task_id,caller_idempotency_key,request_fingerprint,tool_name) "
            "VALUES (%s,%s,%s,%s,'bypass')",
            (p1, task_id, _hash("direct-key"), _hash("direct-fp")),
        )
    app_conn.rollback()
    set_actor(worker_conn, u1)

    attempt1, number1, token1 = worker_conn.execute(
        "SELECT * FROM darkmind.claim_operation(%s,'worker-a',60)", (op_id,)
    ).fetchone()
    assert number1 == 1
    assert worker_conn.execute(
        "SELECT darkmind.finalize_operation(%s,%s,'worker-a',%s,'FAILED',NULL,'{\"retryable\":true}'::jsonb,false)",
        (op_id, attempt1, token1),
    ).fetchone()[0] is True
    assert worker_conn.execute("SELECT darkmind.requeue_operation(%s,true)", (op_id,)).fetchone()[0] is True
    worker_conn.commit()
    time.sleep(1.1)
    set_actor(worker_conn, u1)

    attempt2, number2, token2 = worker_conn.execute(
        "SELECT * FROM darkmind.claim_operation(%s,'worker-b',60)", (op_id,)
    ).fetchone()
    assert number2 == 2 and token2 > token1 and attempt2 != attempt1
    assert worker_conn.execute(
        "SELECT darkmind.finalize_operation(%s,%s,'worker-a',%s,'SUCCEEDED','{}'::jsonb,NULL,false)",
        (op_id, attempt1, token1),
    ).fetchone()[0] is False
    assert worker_conn.execute(
        "SELECT darkmind.finalize_operation(%s,%s,'worker-b',%s,'SUCCEEDED','{\"ok\":true}'::jsonb,NULL,false)",
        (op_id, attempt2, token2),
    ).fetchone()[0] is True
    assert worker_conn.execute(
        "SELECT count(*) FROM darkmind.operation_attempts WHERE operation_id=%s", (op_id,)
    ).fetchone()[0] == 2
    assert worker_conn.execute(
        "SELECT current_attempt_id,status FROM darkmind.operations WHERE operation_id=%s", (op_id,)
    ).fetchone() == (attempt2, "SUCCEEDED")

    # Create a second operation/attempt, then prove a reconciliation cannot point across operations.
    set_actor(app_conn, u1)
    op2, _, _ = _register(app_conn, p1, task_id, "second-key", "second-payload")
    app_conn.commit()
    # Clean up idempotency key left by _register so the FK check below is not blocked by UNIQUE constraint.
    db_admin.execute("DELETE FROM darkmind.idempotency_keys WHERE operation_id=%s", (op_id,))
    db_admin.commit()
    attempt_other, _, _ = worker_conn.execute(
        "SELECT * FROM darkmind.claim_operation(%s,'worker-c',60)", (op2,)
    ).fetchone()
    worker_conn.commit()
    with pytest.raises(psycopg.errors.ForeignKeyViolation):
        db_admin.execute(
            "INSERT INTO darkmind.reconciliations(operation_id,attempt_id,method) VALUES (%s,%s,'STATUS_POLL')",
            (op_id, attempt_other),
        )
    db_admin.rollback()
    with pytest.raises(psycopg.errors.ForeignKeyViolation):
        db_admin.execute(
            "INSERT INTO darkmind.idempotency_keys(project_id,idempotency_key,operation_id,request_fingerprint) VALUES (%s,%s,%s,%s)",
            (p1, _hash('wrong-caller-key'), op_id, _hash('wrong-fingerprint')),
        )
    db_admin.rollback()


def test_runtime_roles_do_not_bypass_rls(db_admin):
    rows = db_admin.execute(
        "SELECT rolname,rolsuper,rolbypassrls,rolcanlogin FROM pg_roles WHERE rolname LIKE 'darkmind_%'"
    ).fetchall()
    assert rows
    assert all(not superuser and not bypass for _, superuser, bypass, _ in rows)
    assert all(not can_login for name, _, _, can_login in rows if name in {
        "darkmind_owner", "darkmind_identity_owner", "darkmind_function_owner",
        "darkmind_app", "darkmind_worker", "darkmind_admin", "darkmind_provisioner",
        "darkmind_provision_owner", "darkmind_identity_provisioner"
    })
    assert all(can_login for name, _, _, can_login in rows if name in {
        "darkmind_runtime_login", "darkmind_worker_login", "darkmind_provisioner_login"
    })
    assert "darkmind_system" not in {row[0] for row in rows}


def test_audit_log_is_not_mutable_by_runtime(app_conn, seed_two_users):
    set_actor(app_conn, seed_two_users[0])
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        app_conn.execute("DELETE FROM darkmind.audit_log")


def test_max_attempts_prevents_another_retry(app_conn, worker_conn, db_admin, seed_two_users):
    u1, _, p1, _ = seed_two_users
    set_actor(app_conn, u1)
    task = app_conn.execute(
        "INSERT INTO darkmind.tasks(project_id,user_id,payload_json) VALUES (%s,%s,'{}') RETURNING id", (p1,u1)
    ).fetchone()[0]
    app_conn.commit()
    # COMMIT clears the transaction-local actor context; restore it before registering the operation.
    set_actor(app_conn, u1)
    op = _register(app_conn,p1,task,"max-attempts","max-attempts-payload")[0]
    app_conn.commit()
    db_admin.execute("UPDATE darkmind.operations SET max_attempts=1 WHERE operation_id=%s",(op,))
    db_admin.commit()
    set_actor(worker_conn,u1)
    attempt,_,token_value=worker_conn.execute("SELECT * FROM darkmind.claim_operation(%s,'worker-max',60)",(op,)).fetchone()
    assert worker_conn.execute(
        "SELECT darkmind.finalize_operation(%s,%s,'worker-max',%s,'FAILED',NULL,'{}'::jsonb,false)",
        (op,attempt,token_value),
    ).fetchone()[0] is True
    assert worker_conn.execute("SELECT darkmind.requeue_operation(%s,true)",(op,)).fetchone()[0] is False
    worker_conn.commit()

