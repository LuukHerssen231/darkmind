# DARKMIND — Release Status (Phase 0.3.10)

**Package type:** Clean architecture + executable database baseline + automated test harness.
**Production status:** NOT APPROVED.
**Migration scope:** fresh-install baseline only; an upgrade path from an existing deployed schema is not yet provided.

## Included in this package
- Reconciled canonical task, step, operation, attempt and reconciliation state contracts.
- Five ordered PostgreSQL 17 migrations; migration preflight enforces PostgreSQL 17 and pgvector >= 0.5.0 (HNSW support): core schema, signed identity/RLS, lifecycle functions/triggers, memory consistency + Outbox schema, audit_log SELECT grant for runtime principals.
- Explicit role separation, signed actor context verifier, FORCE RLS and grants, including a separate INSERT-only identity-key provisioning group.
- Composite FKs preventing cross-operation attempt/reconciliation links and mismatched idempotency fingerprints.
- Multiple attempts per logical operation, one current attempt pointer.
- Transactional advisory-lock migration runner with applied-file SHA-256 immutability check.
- Least-privilege user provisioning function and separate provisioner login.
- Docker Compose test harness and pytest tests.

## Verification truth table
Synchronized with `DM_VERIFY_003_FINAL_REPORT.md` (clean-install run, Compose project `darkmind-verify-clean`, PostgreSQL 17 + pgvector). Full suite result: **62 passed, 0 failed, 0 skipped**. Only rows with direct evidence are marked PASS.

| Check | Status | Evidence / source |
|---|---|---|
| Archive and manifest integrity | PASS after final packaging | `MANIFEST.sha256` regenerated after DM-IMPL-001 and re-synchronized after DM-DOC-001/002/003 documentation edits; SHA-256 recomputed for changed files |
| Static source consistency | PASS | `scripts/verify_static.py` → `STATIC VALIDATION: PASS`; full `pytest` run: 62 passed (incl. 10 static-contract tests), no runtime tests skipped — psycopg available in the test container. Supersedes the older "12 passed, 8 skipped" static-only note |
| SQL syntax/parser validation | PASS (clean install) | All 5 migrations parsed and applied by PostgreSQL 17 without errors: `APPLIED 001…005` in migration runner output (DM-VERIFY-003 §2) |
| PostgreSQL 17 migration execution | PASS (clean install only) | Fresh-volume Compose run: 5/5 APPLIED, ledger `darkmind_meta.schema_migrations` = 5 rows with matching SHA-256 (DM-VERIFY-003 §2, §5) |
| pgvector extension/catalog checks | PARTIAL | `pg_extension` name/version verified by `test_supported_postgresql_and_extension_versions` (PASS). Separate type/opclass query output NOT captured; HNSW index `USING hnsw (vector extensions.vector_cosine_ops)` created successfully in 001, which requires the opclass to exist |
| PostgreSQL major + pgcrypto/pgvector extension versions | PASS | `test_supported_postgresql_and_extension_versions` (PASS): `server_version_num` in [170000, 180000), `pg_extension` contains `vector` >= 0.5.0 and `pgcrypto`; migration 001 preflight also enforced this at apply time |
| RLS isolation, forged/expired/wrong-session token, secret and audit tests | PASS (clean install) | Runtime pytest against live DB: `test_security_rls.py` 13/13 + `test_operations.py` 20/20, incl. forged/expired/wrong-session/malformed tokens, cross-tenant rejection, secret ciphertext denial, audit write/SELECT isolation; runtime ACL/RLS catalog checks in DM-VERIFY-003 §5 |
| Least-privilege user provisioning | PASS | `test_provisioner_can_only_create_user_rows` (PASS): provisioner login creates a user via `darkmind.provision_user`, direct `SELECT * FROM darkmind.users` raises `InsufficientPrivilege` |
| Concurrent idempotency registration | PASS (single test run) | `test_concurrent_idempotency_registration_creates_one_operation` (PASS) — two-connection race, exactly one operation created |
| Concurrent operation claim (`SKIP LOCKED`) | PASS (single test run) | `test_concurrent_claim_grants_only_one_attempt` (PASS) — two-connection race, only one attempt granted |
| Concurrent watchdog/finalizer race | PASS (single test run) | `test_watchdog_and_finalizer_race_has_one_consistent_winner` (PASS) — finalization or reconciliation wins atomically. Note: single-run evidence, not a repeated stress campaign |
| Retry/reconciliation | PASS (pytest scope); failure-injection expansion NOT RUN | `test_max_attempts_prevents_another_retry`, `test_multiple_attempts_reuse_one_operation_and_enforce_composite_fk`, `test_watchdog.py` 4/4 (bounded attempts, retry readiness, watchdog, successful reconciliation). Broader failure-injection expansion not performed |
| Memory/vector deferred consistency | PASS | Commit-time trigger tests: `test_ready_memory_requires_matching_vector`, `test_ready_memory_rejects_mismatched_vector_hash` (both PASS) |
| Reconciliation lease fencing | PASS | `test_reconciliation_lease_generation_rejects_stale_resolver` (PASS): stale generation rejected after lease reclaim |
| Outbox event key/status constraints | DB constraints PASS; consumer NOT IMPLEMENTED (unchanged) | `test_outbox_event_key_is_generated_and_deduped`, `test_outbox_processing_requires_live_lease`, `test_outbox_is_owned_by_darkmind_owner_and_worker_cannot_mutate_or_delete` (all PASS). Worker remains SELECT/INSERT only; fenced consumer integration tests still pending |
| Upgrade path (001–004 → 005) | NOT RUN / NOT TESTED | Scenario B never executed; only fresh install verified. Preparation steps in `DM_VERIFY_002_DOCKER_RUNTIME_PREPARATION.md` are a plan, not evidence |
| Performance/load testing | NOT RUN | No latency/throughput measurements captured |
| Backup/restore | NOT RUN | No backup/PITR/restore test performed |
| Auth Broker token issuance/key rotation | NOT IMPLEMENTED | Production signer, secret-manager integration, overlap/disable workflow and revocation tests; key insertion has a separate INSERT-only DB group |
| Provider credential retrieval | NOT IMPLEMENTED | Secret Broker/KMS scoped read path and negative access tests |
| Provisioning audit trail | NOT IMPLEMENTED | Dedicated immutable provisioning audit record and abuse-control tests |
| Production security review | NOT APPROVED | Secrets provisioning, TLS, pool binding, grants and threat-model review; see `DM_PRODUCTION_GATE_REVIEW.md` |

Runtime evidence above refers to the DM-VERIFY-003 clean-install run only; it does not cover upgrade, performance, backup/restore or production security gates. Phase 1 remains blocked until all release gates are satisfied.
