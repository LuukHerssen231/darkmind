# DARKMIND — Repository Inventory (Phase 0.3.10)

This inventory is generated for the clean current working set. Historical audit reports, old validation reports and superseded SQL copies are excluded.

## Architecture documents
`AGENT_SYSTEM.md`, `CHANGELOG.md`, `DATA_ARCHITECTURE.md`, `DECISIONS.md`, `EVALUATION.md`, `MCP_AND_SKILLS.md`, `MEMORY.md`, `MEMORY_SYSTEM.md`, `MODEL_GATEWAY.md`, `ORCHESTRATOR.md`, `ROADMAP.md`, `SECURITY.md`, `SYSTEM_ARCHITECTURE.md`, `TECH_STACK.md`, `VISION.md`, `README.md`, `RELEASE_STATUS.md`, `REPOSITORY_INVENTORY.md`.

## Executable database package
- `migrations/001_core_schema.sql` — roles, extensions, core schema, constraints and indexes.
- `migrations/002_security_rls.sql` — signed actor verifier, RLS policies and grants.
- `migrations/003_operation_lifecycle.sql` — task transition guards, least-privilege user provisioning, Operation Registry, lease/fencing, watchdog, reconciliation, cancellation and audit functions.
- `migrations/004_memory_and_outbox.sql` — deferred vector consistency and Outbox schema.
- `scripts/migrate.py` — advisory-lock + checksum-enforcing transactional migration runner.
- `scripts/provision_identity_key.py` — HMAC key insertion through the dedicated INSERT-only `darkmind_identity_provisioner` database group; login credential is deployment-managed.
- `scripts/provision_user.py` — calls the narrowly granted user-provisioning function.
- `db/init/00_roles.sh` — test-only `darkmind_runtime_login`, `darkmind_worker_login` and `darkmind_provisioner_login` bootstrap.
- `docker-compose.test.yml` — isolated PostgreSQL 17 + pgvector test environment.
- `tests/` — RLS identity, tenant isolation, FK consistency, multiple attempts, concurrent idempotency/claim/watchdog-finalizer race, reconciliation fencing, user provisioning, PostgreSQL/extension version, memory consistency and Outbox tests.
- `scripts/verify_static.py` — deterministic static cross-contract checks.
- `requirements-test.txt` — test dependencies.

## Single-source rules
- Executable SQL exists only in versioned `migrations/` and test SQL statements.
- Architecture docs describe contracts and point to migrations; they must not contain competing DDL copies.
- An applied migration is immutable; subsequent changes require a new migration.
- Before release, regenerate the manifest from the exact archive contents and verify every listed file; do not infer files from this inventory.

## Verification status
The test harness is included. Runtime status is `NOT RUN` until all four migrations and Docker Compose tests run on PostgreSQL 17 + pgvector and the output is captured.
