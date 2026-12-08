from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
MIG = ROOT / "migrations"


def test_normative_docs_have_no_unsigned_identity_or_obsolete_system_role():
    files = [ROOT / name for name in ("DATA_ARCHITECTURE.md", "SECURITY.md", "ORCHESTRATOR.md")]
    text = "\n".join(path.read_text() for path in files)
    assert not re.search(r"SET\s+LOCAL\s+app\.current_user_id\s*=", text, re.I)
    assert not re.search(r"GRANT[^\n]*\bdarkmind_system\b|TO\s+darkmind_system", text, re.I)
    assert "darkmind.actor_context" in text
    assert "session_user" in text


def test_attempts_and_composite_relationships_allow_retry_without_cross_linking():
    ddl = (MIG / "001_core_schema.sql").read_text()
    attempts = ddl.split("CREATE TABLE darkmind.operation_attempts", 1)[1].split("CREATE TABLE darkmind.idempotency_keys", 1)[0]
    assert not re.search(r"operation_id\s+uuid\s+NOT NULL\s+UNIQUE", attempts, re.I)
    assert "UNIQUE (operation_id, attempt_number)" in attempts
    assert "UNIQUE (operation_id, attempt_id)" in attempts
    assert "UNIQUE (operation_id, caller_idempotency_key)" in ddl
    assert "FOREIGN KEY (operation_id, current_attempt_id)" in ddl
    assert "FOREIGN KEY (operation_id, attempt_id)" in ddl
    assert "FOREIGN KEY (task_step_id, task_id, project_id)" in ddl
    assert "FOREIGN KEY (operation_id, project_id, idempotency_key, request_fingerprint)" in ddl
    assert "max_attempts integer NOT NULL DEFAULT 3" in ddl
    assert "next_retry_at timestamptz NOT NULL DEFAULT now()" in ddl


def test_running_operation_requires_attempt_and_complete_lease():
    ddl = (MIG / "001_core_schema.sql").read_text()
    assert "current_attempt_id IS NOT NULL AND lease_owner IS NOT NULL AND lease_expires_at IS NOT NULL" in ddl
    lifecycle = (MIG / "003_operation_lifecycle.sql").read_text()
    claim = lifecycle.split("FUNCTION darkmind.claim_operation", 1)[1].split("FUNCTION darkmind.heartbeat_operation", 1)[0]
    assert claim.index("INSERT INTO darkmind.operation_attempts") < claim.index("UPDATE darkmind.operations SET status='RUNNING'")


def test_runtime_roles_never_bypass_rls_and_lifecycle_dml_is_function_only():
    ddl = (MIG / "001_core_schema.sql").read_text()
    rls = (MIG / "002_security_rls.sql").read_text()
    assert ddl.count("NOBYPASSRLS") >= 8
    assert not re.search(r"^\s*(?:ALTER|CREATE)\s+ROLE[^;]*\bBYPASSRLS\b", ddl, re.I | re.M)
    assert "FORCE ROW LEVEL SECURITY" in rls
    assert not re.search(r"GRANT\s+(?:ALL|INSERT|UPDATE|DELETE)[^;]*ON\s+darkmind\.(?:operations|operation_attempts|idempotency_keys|reconciliations)[^;]*TO\s+darkmind_(?:app|worker)", rls, re.I)
    assert "GRANT EXECUTE ON FUNCTION darkmind.claim_operation" in (MIG / "003_operation_lifecycle.sql").read_text()


def test_signed_actor_verifier_binds_hmac_to_session_user():
    rls = (MIG / "002_security_rls.sql").read_text()
    assert "darkmind.actor_context" in rls
    assert "session_user" in rls
    assert re.search(r"extensions\.hmac\(convert_to\(v_message,\s*'UTF8'\),\s*v_secret,\s*'sha256'\)", rls)
    assert "SET search_path = pg_catalog, extensions" in rls
    assert "REVOKE ALL ON FUNCTION darkmind.current_user_id() FROM PUBLIC" in rls


def test_task_state_guards_and_operation_lifecycle_functions_exist():
    lifecycle = (MIG / "003_operation_lifecycle.sql").read_text()
    for name in (
        "register_operation", "claim_operation", "heartbeat_operation", "finalize_operation",
        "requeue_operation", "watchdog_expired_operations", "claim_reconciliation",
        "resolve_reconciliation", "request_task_cancellation", "request_operation_cancellation",
        "write_audit_event", "provision_user",
    ):
        assert f"FUNCTION darkmind.{name}" in lifecycle
    assert "FOR UPDATE SKIP LOCKED" in lifecycle
    assert "v_op.lease_owner" in lifecycle
    assert "lease_generation=r.lease_generation+1" in lifecycle
    assert "v_op.attempt_number>=v_op.max_attempts" in lifecycle
    assert "next_retry_at<=clock_timestamp()" in lifecycle
    assert "r.lease_generation=p_lease_generation" in lifecycle


def test_memory_and_outbox_contracts_are_explicit_and_fenced():
    core = (MIG / "001_core_schema.sql").read_text()
    memory = (MIG / "004_memory_and_outbox.sql").read_text()
    assert "content_uri text NOT NULL" in core
    assert "embedding_model text NOT NULL" in core
    assert "trg_memory_metadata_vector_consistency" in memory
    assert "trg_project_vectors_metadata_consistency" in memory
    assert "event_key uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE" in memory
    assert "next_retry_at timestamptz NOT NULL DEFAULT now()" in memory
    assert "USING hnsw (vector extensions.vector_cosine_ops)" in core
    assert "vector_sync_outbox(status,next_retry_at)" in memory
    assert "lease_generation bigint NOT NULL DEFAULT 0" in memory
    assert "'PENDING','PROCESSING','COMPLETED','DEAD_LETTER'" in memory
    assert "REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA darkmind FROM PUBLIC" in memory


def test_docs_inventory_and_migration_runner_match_actual_package():
    data = (ROOT / "DATA_ARCHITECTURE.md").read_text()
    for name in sorted(path.name for path in MIG.glob("*.sql")):
        assert f"migrations/{name}" in data
    inventory = (ROOT / "REPOSITORY_INVENTORY.md").read_text()
    for path in (ROOT / "scripts/migrate.py", ROOT / "scripts/verify_static.py", ROOT / "scripts/provision_user.py", ROOT / "scripts/provision_identity_key.py", ROOT / "docker-compose.test.yml"):
        assert path.exists()
        assert path.relative_to(ROOT).as_posix() in inventory
    runner = (ROOT / "scripts/migrate.py").read_text()
    assert "pg_advisory_lock" in runner
    assert "checksum_sha256" in runner
    assert "NOT APPROVED FOR PRODUCTION" in (ROOT / "README.md").read_text()


def test_migration_chain_has_unique_indexes_and_correct_extension_owner_access():
    all_sql = "\n".join(path.read_text() for path in sorted(MIG.glob("*.sql")))
    names = re.findall(r"CREATE\s+(?:UNIQUE\s+)?INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z_][A-Za-z0-9_]*)", all_sql, re.I)
    assert len(names) == len({name.lower() for name in names})
    core = (MIG / "001_core_schema.sql").read_text()
    assert re.search(r"GRANT\s+USAGE\s+ON\s+SCHEMA\s+extensions\s+TO\s+[^;]*\bdarkmind_owner\b", core, re.I)


def test_outbox_is_created_by_table_owner_and_not_directly_mutable_by_worker():
    memory = (MIG / "004_memory_and_outbox.sql").read_text()
    create_pos = memory.index("CREATE TABLE darkmind.vector_sync_outbox")
    assert memory.rfind("SET ROLE darkmind_owner", 0, create_pos) >= 0
    assert memory.find("RESET ROLE", create_pos) > create_pos
    assert "GRANT SELECT,INSERT ON darkmind.vector_sync_outbox TO darkmind_worker" in memory
    assert not re.search(r"GRANT[^;]*(?:UPDATE|DELETE)[^;]*ON darkmind\.vector_sync_outbox", memory, re.I)


def test_identity_key_provisioner_is_column_insert_only_and_script_contract_matches():
    rls = (MIG / "002_security_rls.sql").read_text()
    script = (ROOT / "scripts/provision_identity_key.py").read_text()
    assert "GRANT INSERT (key_id, secret) ON darkmind.identity_context_keys TO darkmind_identity_provisioner" in rls
    assert "DARKMIND_IDENTITY_PROVISION_DSN" in script
    assert "DARKMIND_MIGRATION_DSN" not in script
    assert r'[A-Za-z0-9_-]{1,32}' in script


def test_readme_uses_staged_compose_jobs_without_abort_on_dependency_exit():
    readme = (ROOT / "README.md").read_text()
    commands = "\n".join(line for line in readme.splitlines() if line.strip().startswith("docker compose"))
    assert "--abort-on-container-exit" not in commands
    assert "--exit-code-from tests" not in commands
    assert "run --no-deps migrate" in commands
    assert "run --no-deps tests" in commands
