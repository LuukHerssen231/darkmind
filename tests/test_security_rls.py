import pytest
psycopg = pytest.importorskip("psycopg")
from conftest import set_actor, token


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
    # A token signed for the worker login cannot be replayed on the app login.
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
