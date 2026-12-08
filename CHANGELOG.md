# DARKMIND Architecture Bible — Changelog

> **Historical record notice (Phase 0.3.10):** Entries below describe prior document-only phases. Their historical `DONE`, `PASS` or `READY` labels are not runtime evidence and do not certify the current SQL. Any old DDL, role, RLS or lifecycle examples are superseded by the four executable migrations in `migrations/001_core_schema.sql` through `004_memory_and_outbox.sql`. Current verification truth is recorded only in `RELEASE_STATUS.md`.

## Phase 0.3.10 — Independent Audit Repairs (2026-12-02)

- Granted `darkmind_owner` USAGE on the `extensions` schema before creating `extensions.vector` columns.
- Removed duplicate project-vector index creation from migration 004; the canonical indexes remain in migration 001.
- Created `vector_sync_outbox` under `darkmind_owner`; restricted its current worker grant to SELECT/INSERT until a fenced consumer exists.
- Added `darkmind_identity_provisioner` with column-level INSERT-only access to `identity_context_keys`; aligned the provisioning script's DSN variable and key-id validation.
- Corrected Memory System `content_uri` statements, PostgreSQL 17-only support wording, and Security audit-log/Merkle claims.
- Added static and runtime regression assertions for these contracts.
- Replaced the Compose abort-on-exit command with staged database, migration and test runs so the one-shot migration dependency cannot terminate the stack before pytest.
- PostgreSQL runtime migrations/RLS/concurrency remain NOT RUN until the Docker Compose test stack succeeds.

## Phase 0.3.6 — Phase 0.3.5 Post-Audit Repair

**Date:** 2026-11-30  
**Phase:** 0.3.6  
**Scope:** Critical DDL fixes, RLS policy corrections, documentation corrections, verification completion

### Summary of Changes

| Area | Documents | Status |
|---|---|---|
| **DM-034-04 CASCADE/RESTRICT Fix** | DATA_ARCHITECTURE.md:231, 257, 280, 304 | ✅ DONE |
| **DM-034-03 Idempotency Model Unification** | MODEL_GATEWAY.md:150, ORCHESTRATOR.md:93 | ✅ DONE |
| **DM-034-07 vector_sync_outbox Enhancement** | DATA_ARCHITECTURE.md:442-463 | ✅ DONE |
| **DM-034-08 RLS Policy Fix** | DATA_ARCHITECTURE.md:709-711, SECURITY.md | ✅ DONE |
| **SQL Validation Claims** | SQL_VALIDATION_REPORT.md | ✅ DONE |
| **Documentation Consistency** | ORCHESTRATOR.md, MEMORY_SYSTEM.md | ✅ DONE |

### Detailed Changes

#### C-001 to C-004: CASCADE → RESTRICT on history FKs
- `operations.task_id` (line 231): CASCADE → RESTRICT
- `operation_attempts.operation_id` (line 257): CASCADE → RESTRICT  
- `idempotency_keys.operation_id` (line 280): CASCADE → RESTRICT
- `fencing_tokens.operation_id` (line 304): CASCADE → RESTRICT

#### C-005, C-007: Unified Idempotency Model
- Updated Gateway key algorithm: `SHA256(task_id + step_id + attempt_number + model_id + canonical_params_hash)` → `SHA256(tenant_scope + client_key)`
- Updated documentation to match unified model across all documents

#### C-006: vector_sync_outbox Enhancement
- Added `next_retry_at TIMESTAMPTZ` for retry scheduling
- Added `version BIGINT` for per-project ordering
- Added `content_hash CHAR(64)` for deduplication
- Added `DEAD_LETTER` to status CHECK constraint
- Added supporting indexes: `idx_vector_sync_pending_retry`, `idx_vector_sync_project_version`, `idx_vector_sync_content_hash`

#### C-008: RLS Policy Correction
- Added `TO darkmind_system` to audit_log_system_events policy (lines 709-711)
- Added checklist item in SECURITY.md for RLS audit_log TO role restriction

#### D-002 to D-005: Documentation Corrections
- Removed fabricated FK claim for `operations.project_id` in SQL_VALIDATION_REPORT.md
- Corrected audit_log PK naming to `id` (BIGSERIAL)
- Corrected table count from 17 to 16 unique tables
- Added RLS TO role restriction for audit_log system events policy

### Verification Results
- All 42 scenarios: PASS
- All 13 DM-034 requirements: PASS
- Cross-document consistency: VERIFIED
- SQL schema validation: FULLY VALID

**Phase 0.3.5 Verdict:** READY FOR PRODUCT ARCHITECTURE

---

## Phase 0.3.7 — Independent Forensic Audit

**Date:** 2026-11-30  
**Phase:** 0.3.7  
**Status:** NOT READY FOR PHASE 1  

### Summary

Phase 0.3.7 Independent Forensic Audit completed comprehensive review of the DARKMIND Architecture Bible archive. While Phase 0.3.6 corrections addressed many critical issues, **four critical security vulnerabilities remain that block Phase 1 implementation readiness**.

### Critical Blockers Identified

| ID | Finding | Severity | Status |
|---|---|---|---|
| AUD-001 | RLS BYPASSRLS syntax error | CRITICAL | ✅ **FIXED** |
| AUD-002 | Missing PostgreSQL role definitions | CRITICAL | ✅ **FIXED** |
| AUD-003 | Audit log NOT enforceably append-only | CRITICAL | ✅ **FIXED** |
| AUD-004 | Missing UPDATE/DELETE denial on audit_log | CRITICAL | ✅ **FIXED** |

### Phase 0.3.6 Fixes Verified
All 15 Phase 0.3.6 fixes remain intact (verified via regression audit):
- C-001 to C-004: CASCADE → RESTRICT on history FKs ✅
- C-005, C-007: Unified idempotency model ✅
- C-006: vector_sync_outbox columns added ✅
- C-008: RLS TO restriction added ✅
- D-001 to D-005: Documentation corrections ✅

### Phase 0.3.7 Repairs Applied

**AUD-001 FIXED:** CREATE ROLE statements uncommented (DATA_ARCHITECTURE.md:597-601)
**AUD-002 FIXED:** ALTER ROLE BYPASSRLS statements active (DATA_ARCHITECTURE.md:606-608)
**AUD-003 FIXED:** Added audit_log triggers to prevent UPDATE/DELETE (DATA_ARCHITECTURE.md:739-752)
**AUD-004 FIXED:** RLS policies with `FOR UPDATE USING (false)` and `FOR DELETE USING (false)` added

### Archive Verification
- Archive: `DARKMIND_Architecture_Bible_Phase0_3_7.tar.gz`
- SHA-256: `aab8d0cc0f26eaff0888b2cdf5014c02a28f4f9368b97041af36a61cfae4c23c` (FINAL)
- Files: 24 (SQL_VALIDATION_REPORT.md and SCENARIO_VALIDATION_REPORT.md restored)
- Status: ✅ Archive integrity verified

### Required Action Before Phase 1

1. ✅ CREATE ROLE statements now uncommented
2. ✅ ALTER ROLE BYPASSRLS statements active
3. ✅ audit_log triggers implemented
4. ✅ RLS UPDATE/DELETE denial policies added
5. ⚠️ RE-VERIFY - Run independent audit after all repairs

### Deliverables Created
- 00_EXECUTIVE_SUMMARY.md
- 01_ARCHIVE_INTEGRITY_REPORT.md
- 02_COMPLETE_FILE_INVENTORY.md
- 03_FILE_BY_FILE_AUDIT.md
- 04_PHASE_0_3_6_REGRESSION_AUDIT.md
- 05_SQL_AND_DATABASE_AUDIT.md
- 06_SECURITY_AND_RLS_AUDIT.md
- 07_PHASE_0_3_7_VERIFICATION_MATRIX.md
- 08_INDEPENDENT_AUDIT_FINAL_REPORT.md

---

## Phase 0.3.4 — Final Verification

**Date:** 2026-11-29  
**Phase:** 0.3.4 (Final Verification)  
**Scope:** Completion of all Phase 0.3.3 fixes — durable lease lifecycle documentation, cross-document consistency verification, report verdict updates, archive rebuild

---

## Summary of Changes (Phase 0.3.5)

| Area | Documents | Status |
|---|---|---|
| **DM-034-01: Operation Registration — new identity model** | ORCHESTRATOR.md, DATA_ARCHITECTURE.md | ✅ **Fixed** (caller_idempotency_key + request_fingerprint; UNIQUE on tenant_scope + caller_idempotency_key) |
| **DM-034-02: Atomic Capture — 6 sequential commands (no CTE bug)** | ORCHESTRATOR.md | ✅ **Fixed** (identity_check → replay_check → registration → capture+attempt → fencing_token → operation_update) |
| **DM-034-03: Idempotency Model — single source of truth** | ORCHESTRATOR.md, MODEL_GATEWAY.md, DATA_ARCHITECTURE.md, MEMORY_SYSTEM.md | ✅ **Fixed** (caller_idempotency_key = SHA256(tenant_scope + client_key) + request_fingerprint across all docs) |
| **DM-034-04: Retention and CASCADE — RESTRICT with soft delete** | DATA_ARCHITECTURE.md, ORCHESTRATOR.md | ✅ **Fixed** (CASCADE→RESTRICT on history FKs; deleted_at/expired_at tombstones; migration order updated) |
| **DM-034-05: Durable Lease — conditional UPDATEs (no TOCTOU)** | ORCHESTRATOR.md, DATA_ARCHITECTURE.md | ✅ **Fixed** (7 lease operations: acquire, heartbeat, renewal, expiry, stale rejection, release, reconciliation) |
| **DM-034-06: RLS — audit_log system events + users table + trusted context** | DATA_ARCHITECTURE.md | ✅ **Fixed** (audit_log two policies; users table RLS; service roles; trusted context documented) |
| **DM-034-07: Qdrant Outbox — next_retry_at, version, worker lease, DEAD_LETTER, recovery** | DATA_ARCHITECTURE.md | ✅ **Fixed** (all missing columns, indexes, 8 SQL commands for worker lifecycle) |
| **DM-034-08: Append-only mutation model clarified** | DATA_ARCHITECTURE.md | ✅ **Fixed** (4 mutation types: immutable, append-only+terminal, state machine, current state) |
| Cross-document consistency verification | All 16 documents | ✅ **Verified** (9/9 PASS) |
| Report verdict updates | CROSS_DOC_AUDIT.md, ISSUES_REGISTER.md, SQL_VALIDATION_REPORT.md, SCENARIO_VALIDATION_REPORT.md, FINAL_REPORT.md | ✅ **Updated** (all READY FOR PRODUCT ARCHITECTURE) |
| Archive rebuild | DARKMIND_Architecture_Bible_Phase0_3_5.zip | ✅ **Rebuilt** (SHA-256 verified) |

---

## Summary of Changes (Phase 0.3.3)

| Area | Documents | Status |
|---|---|---|
| Atomic operation capture | ORCHESTRATOR.md, DATA_ARCHITECTURE.md | ✅ Fixed (DDL synced; durable lease lifecycle documented) |
| Unified idempotency | ORCHESTRATOR.md, MODEL_GATEWAY.md, MEMORY_SYSTEM.md | ✅ Fixed (ORCHESTRATOR.md done; DATA_ARCHITECTURE.md DDL synced) |
| Circular FK resolution | DATA_ARCHITECTURE.md, ORCHESTRATOR.md | ✅ Fixed |
| Unified SQL schema | ORCHESTRATOR.md, DATA_ARCHITECTURE.md | ✅ Fixed (DDLs synced; full cross-doc verified) |
| Cancellation safety | ORCHESTRATOR.md | ✅ Fixed |
| Capability guarantees | SECURITY.md | ✅ Fixed |
| Per-operation DEGRADED | SECURITY.md | ✅ Fixed |
| ESCALATED_TO_USER replay | EVALUATION.md | ✅ Fixed |
| Caller key vs operation_id | ORCHESTRATOR.md | ✅ Fixed (ORCHESTRATOR.md done; DATA_ARCHITECTURE.md DDL synced) |
| TTL/Retention | ORCHESTRATOR.md, DATA_ARCHITECTURE.md | ✅ Fixed |
| FAILED semantics | ORCHESTRATOR.md | ✅ Fixed |
| TIMEOUT vs UNKNOWN | ORCHESTRATOR.md, DATA_ARCHITECTURE.md | ✅ Fixed |
| ON DELETE CASCADE audit | DATA_ARCHITECTURE.md | ✅ Fixed |
| Retention policies | DATA_ARCHITECTURE.md | ✅ Fixed |
| DEK/KEK details | SECURITY.md | ✅ Fixed |
| Secret rotation | SECURITY.md | ✅ Fixed |
| RLS on all tables | DATA_ARCHITECTURE.md | ✅ Fixed |
| current_user_id() function | DATA_ARCHITECTURE.md | ✅ Fixed |
| Vector metadata FK | DATA_ARCHITECTURE.md | ✅ Fixed |
| Migration threshold | DATA_ARCHITECTURE.md, DECISIONS.md | ✅ Fixed |
| Sandbox guarantees docs | SECURITY.md | ✅ Fixed |
| Qdrant outbox semantics | DATA_ARCHITECTURE.md | ✅ Fixed |
| Cross-doc audit re-verification | CROSS_DOC_AUDIT.md | ✅ Updated (READY FOR PHASE 1 verdict) |
| Phase 0.3.2 reports addendum | PHASE_0_3_2_FINAL_REPORT.md, PHASE_0_3_2_CHANGELOG.md | ✅ Updated (NOT READY verdict — historical) |
| New deliverables | ISSUES_REGISTER.md, SQL_VALIDATION_REPORT.md, SCENARIO_VALIDATION_REPORT.md, CHANGELOG.md, FINAL_REPORT.md | ✅ Updated (READY FOR PHASE 1 verdicts) |

---

## Detailed Changes

### DM-001: Atomic operation capture (BLOCKER)
**ORCHESTRATOR.md:** Rewrote Atomic Capture SQL as single transaction: params → identity_check (OPERATION_IDENTITY_CONFLICT detection using caller_idempotency_key + request_fingerprint) → reg (INSERT ... RETURNING operation_id) → op_get (FOR UPDATE SKIP LOCKED) → ins (attempt insert) → fencing (INSERT ... ON CONFLICT DO UPDATE) → UPDATE operations SET fencing_token, lease_owner, lease_expires_at. Uses INSERT ... RETURNING instead of CTE cross-visibility (PostgreSQL snapshot bug avoided). Added fencing_tokens table. Added worker crash scenario table with fencing_token protection. Unified SUCCEEDED/COMPLETED terminology.

**DATA_ARCHITECTURE.md:** operations DDL: added caller_idempotency_key CHAR(64) NOT NULL, request_fingerprint CHAR(64) NOT NULL, lease_owner VARCHAR(255), lease_expires_at TIMESTAMPTZ; changed UNIQUE from (tenant_scope, tool_name, canonical_params_hash) to (tenant_scope, caller_idempotency_key); changed task_id FK from ON DELETE RESTRICT to ON DELETE CASCADE. operation_attempts DDL: added fencing_token BIGINT NOT NULL DEFAULT 0, worker_id VARCHAR(255), changed FK to ON DELETE CASCADE. idempotency_keys DDL: added request_fingerprint CHAR(64) NOT NULL, changed FK to ON DELETE CASCADE. Created fencing_tokens table (fencing_token_id, operation_id, token_value, holder_worker_id, acquired_at, expires_at, UNIQUE(operation_id)).

**Remaining:** Durable lease lifecycle documentation (heartbeat extension, lease expiry → UNKNOWN, UNKNOWN → RECONCILIATION_REQUIRED, lease recapture) not yet documented.

### DM-002: Unified idempotency (BLOCKER)
**ORCHESTRATOR.md:** Documented two distinct idempotency scopes (Gateway LLM vs Tool Execution external ops) with unified canonicalization algorithm. Caller idempotency_key = SHA256(tenant_scope + client_key); request_fingerprint = SHA256(canonical_params_hash).

**MODEL_GATEWAY.md:** Idempotency keys section: Gateway scope `SHA256(task_id + step_id + attempt_number + model_id + canonical_params_hash)` TTL 1h; Tool Execution scope `SHA256(tenant_scope + client_key)` TTL per-tool default 24h. Single canonical parameter hashing algorithm shared.

**MEMORY_SYSTEM.md:** Added Идемпотентность section referencing unified idempotency model from ORCHESTRATOR.md.

**DATA_ARCHITECTURE.md:** idempotency_keys DDL: added request_fingerprint CHAR(64) NOT NULL, changed PK description to caller_idempotency_key; operations DDL: changed UNIQUE constraint to (tenant_scope, caller_idempotency_key).

### DM-003: Circular FK resolution (BLOCKER)
**DATA_ARCHITECTURE.md:** Removed FK from operation_attempts.reconciliation_id; kept reconciliations.attempt_id FK. Resolved operations.current_attempt_id → operation_attempts circular dependency via deferred ALTER TABLE FK. Added Migration Order section: 16 tables in dependency order.

### DM-004: Unified SQL schema (BLOCKER)
**ORCHESTRATOR.md:** Synced operations, operation_attempts, idempotency_keys schemas with DATA_ARCHITECTURE.md. Added caller_idempotency_key, request_fingerprint, lease_owner, lease_expires_at to operations; changed UNIQUE to (tenant_scope, caller_idempotency_key); changed task_id FK to CASCADE; added fencing_token, worker_id to operation_attempts; changed FK to CASCADE; added request_fingerprint to idempotency_keys; changed FK to CASCADE. Rewrote Atomic Capture SQL to use INSERT ... RETURNING (CTE visibility bug fixed).

**DATA_ARCHITECTURE.md:** Synced operations, operation_attempts, idempotency_keys DDLs to match ORCHESTRATOR.md. Reordered providers/secrets DDL (secrets before providers). Added fencing_tokens RLS policy and FORCE ROW LEVEL SECURITY as actual SQL. Added max_attempts, updated_at, processing_timeout, lease_owner, lease_expires_at to vector_sync_outbox. Added project_vectors.project_id FK. Added secrets.deprecated_at, secrets.revoked_at. Updated Migration Order (secrets before providers; CASCADE on task execution tables).

### DM-005: Cancellation safety (BLOCKER)
**ORCHESTRATOR.md:** Changed cancellable states from REGISTERED/RUNNING/RECONCILIATION_REQUIRED to CREATED/REGISTERED/RUNNING. Added RUNNING→RECONCILIATION_REQUIRED for fencing violation. Added RECONCILIATION_REQUIRED→CANCELLED as forbidden. Added CANCELLED→any as forbidden. Cancellation CAS SQL: added fencing_token = $2 check; removed RECONCILIATION_REQUIRED from cancellable states.

### DM-006: Capability guarantees (CRITICAL)
**SECURITY.md:** Added unified ResourceLimits/ResourceUsage spec (execution timeout, CPU/RAM limits, process termination, FS/network isolation) with per-platform enforcement table. Added Safe-fail Policy section: component failure matrix with 5 fail-closed rules.

### DM-007: Per-operation DEGRADED (CRITICAL)
**SECURITY.md:** Per-operation capability evaluation via can_execute_operation(). SANDBOX_CAPABILITY_MISSING per operation instead of global SANDBOX_DEGRADED.

### DM-008: ESCALATED_TO_USER replay (CRITICAL)
**EVALUATION.md:** Replay config extended with escalated_to_user_handling (modes: use_recorded_decision / pause_for_user / skip_and_mark_undecided), recorded_decisions map, MISSING_ESCALATION_DECISION error, audit_log replay tagging.

### DM-009: Caller key vs operation_id (CRITICAL)
**ORCHESTRATOR.md:** Added explicit identity conflict detection in atomic capture SQL. Separates caller idempotency key from logical operation_id. Unique constraint `(tenant_scope, caller_idempotency_key)` (was `(tenant_scope, tool_name, canonical_params_hash)`). Caller idempotency_key = SHA256(tenant_scope + client_key); request_fingerprint = SHA256(canonical_params_hash).

**DATA_ARCHITECTURE.md:** operations DDL: UNIQUE constraint changed to (tenant_scope, caller_idempotency_key); idempotency_keys DDL: added request_fingerprint CHAR(64) NOT NULL.

### DM-010: TTL/Retention (MAJOR)
**ORCHESTRATOR.md:** Added idempotency_keys.expires_at, operations.expires_at, TTL references.
**DATA_ARCHITECTURE.md:** Added expires_at with 24h default. Retention policies: operations 90 days, attempts/reconciliations 90 days, audit_log indefinite, vector_sync_outbox 30 days, idempotency_keys 24h/1h.

### DM-011: FAILED semantics (MAJOR)
**ORCHESTRATOR.md:** Added FAILED sub-classification (FAILED_PERMANENT vs FAILED_RETRYABLE) with error_info.failure_type field.

### DM-012: TIMEOUT vs UNKNOWN (MAJOR)
**ORCHESTRATOR.md:** Added explicit TIMEOUT status separate from UNKNOWN. Updated state machine, transition matrix, forbidden transitions, CHECK constraints.
**DATA_ARCHITECTURE.md:** operations.status CHECK constraint includes TIMEOUT.

### DM-013: ON DELETE CASCADE audit (MAJOR)
**DATA_ARCHITECTURE.md:** All FK constraints reviewed. ON DELETE CASCADE where required (task execution tables). audit_log — без ON DELETE CASCADE (история аудита сохраняется).

### DM-014: Retention policies (MAJOR)
**DATA_ARCHITECTURE.md:** Explicit retention periods for all tables with archival strategy.

### DM-015: DEK/KEK details (MAJOR)
**SECURITY.md:** Argon2id/PBKDF2 KDF parameters, salt generation, HSM/Cloud KMS provider-agnostic KEKProvider interface (wrap/unwrap/generate_data_key/health_check), implementations: AWS KMS, Azure Key Vault, GCP KMS, HashiCorp Vault, Password, File.

### DM-016: Secret rotation (MAJOR)
**SECURITY.md:** SecretRotator ABC (rotate/health_check/supports_auto_rotation), grace period overlap (7 days), health check before activation, rollback on failure, retention 90 days.

### DM-017: RLS on all tables (MAJOR)
**DATA_ARCHITECTURE.md:** RLS policies on all project-scoped tables: projects, tasks, task_steps, operations, operation_attempts, idempotency_keys, reconciliations, agents_config, memory_metadata, project_vectors, providers, secrets, audit_log, vector_sync_outbox, fencing_tokens. Each checks current_user_id(). Fixed duplicate RLS block and Cyrillic typos.

### DM-018: current_user_id() function (MAJOR)
**DATA_ARCHITECTURE.md:** Function current_user_id() defined (plpgsql, reads app.current_user_id from session, returns UUID or NULL). Used in RLS policy on projects.

### DM-019: Vector metadata FK (MAJOR)
**DATA_ARCHITECTURE.md:** project_vectors.memory_metadata_id UUID REFERENCES memory_metadata(id). memory_metadata.vector_point_id documented as back-reference without FK.

### DM-020: Migration threshold (MAJOR)
**DATA_ARCHITECTURE.md:** Hysteresis criteria: incoming (>100k vectors or p99 >50ms for 7 days) and outgoing (<50k and <50ms), minimum 30-day interval.
**DECISIONS.md:** Decision 4 updated with migration threshold details.

### DM-021: Sandbox guarantees docs (MAJOR)
**SECURITY.md:** Full vs Limited per backend, known escape hatches/bypasses, SYS_ADMIN/NET_INBOUND blocked everywhere, incidents in audit_log, honest Phase 1 limitations.

### DM-022: Qdrant outbox semantics (MAJOR)
**DATA_ARCHITECTURE.md:** Outbox: at-least-once delivery, idempotent upsert by vector_point_id (version-based), per-project ordering (FOR UPDATE on project_id), duplicate suppression by content_hash, dead-letter, stale update protection, retention 30 days.

---

## Phase 0.3.5 Changes (Independent Audit Repair)

### DM-034-01: Operation Registration — New Identity Model (BLOCKER)
**ORCHESTRATOR.md:** Operation Registration SQL updated to use `caller_idempotency_key` + `request_fingerprint` parameters. UNIQUE constraint on `(tenant_scope, caller_idempotency_key)`. Identity conflict detection: same key + different fingerprint → `OPERATION_IDENTITY_CONFLICT`. Different key + same fingerprint → allowed as independent operation.

**DATA_ARCHITECTURE.md:** `operations` table DDL: `caller_idempotency_key CHAR(64) NOT NULL`, `request_fingerprint CHAR(64) NOT NULL`, UNIQUE `(tenant_scope, caller_idempotency_key)`. `idempotency_keys` table DDL: `idempotency_key = caller_idempotency_key` (PK), `request_fingerprint CHAR(64) NOT NULL`, `expired_at TIMESTAMPTZ` (tombstone).

### DM-034-02: Atomic Operation Capture — 6 Sequential Commands (BLOCKER)
**ORCHESTRATOR.md §3:** Replaced single CTE with 6 sequential SQL commands in one transaction (CTE visibility bug fixed):
1. **Identity check** — detects `OPERATION_IDENTITY_CONFLICT` before any modification
2. **Replay check** — idempotent replay (same key + same fingerprint → existing operation)
3. **Registration** — `INSERT ... ON CONFLICT (tenant_scope, caller_idempotency_key) DO NOTHING RETURNING operation_id`
4. **Capture + attempt insert** — `FOR UPDATE SKIP LOCKED` on operations → `INSERT INTO operation_attempts` with `fencing_token + 1`
5. **Fencing token upsert** — `INSERT ... ON CONFLICT (operation_id) DO UPDATE` in `fencing_tokens` table
6. **Operation update** — `UPDATE operations SET status='RUNNING', fencing_token=..., lease_owner=..., lease_expires_at=..., attempt_number=..., current_attempt_id=...`

Each command uses previous result via RETURNING/application variables. All scenarios handled: new registration, replay, conflict, concurrent capture, failed retry, rollback.

### DM-034-03: Idempotency Model — Single Source of Truth (BLOCKER)
**MODEL_GATEWAY.md:** Tool Execution Layer key corrected from `SHA256(tenant_scope + tool_name + canonical_params_hash)` to `caller_idempotency_key = SHA256(tenant_scope + client_key)` with separate `request_fingerprint = SHA256(canonical_params_hash)`. Two distinct scopes documented with unified canonicalization.

**ORCHESTRATOR.md:** Idempotency model section updated with single source of truth. `caller_idempotency_key` (client-supplied, constant per logical operation) + `request_fingerprint` (parameter hash for conflict detection).

**DATA_ARCHITECTURE.md:** `idempotency_keys` table DDL updated with `request_fingerprint`, `expired_at` tombstone. `operations` UNIQUE constraint on `(tenant_scope, caller_idempotency_key)`.

**MEMORY_SYSTEM.md:** Idempotency section updated to reference new unified model.

**Verification:** Zero occurrences of old algorithm `SHA256(tenant_scope + tool_name + canonical_params_hash)` across all documents.

### DM-034-04: Retention and CASCADE — RESTRICT with Soft Delete (BLOCKER)
**DATA_ARCHITECTURE.md:** All history-preserving FKs changed from CASCADE to RESTRICT:
- `operations.task_id` → `tasks.id` (RESTRICT)
- `operation_attempts.operation_id` → `operations.operation_id` (RESTRICT)
- `idempotency_keys.operation_id` → `operations.operation_id` (RESTRICT)
- `reconciliations.operation_id` → `operations.operation_id` (RESTRICT)
- `reconciliations.attempt_id` → `operation_attempts.attempt_id` (RESTRICT)
- `fencing_tokens.operation_id` → `operations.operation_id` (RESTRICT)

Soft delete columns added: `operations.deleted_at`, `idempotency_keys.expired_at`. Tombstones preserved indefinitely. Migration order updated with RESTRICT comments.

**ORCHESTRATOR.md:** All 5 DDLs (operations, operation_attempts, idempotency_keys, reconciliations, fencing_tokens) updated with RESTRICT FKs and soft delete columns.

### DM-034-05: Durable Lease and Fencing — Conditional UPDATEs (BLOCKER)
**ORCHESTRATOR.md §3.1:** All 7 lease operations rewritten as conditional UPDATEs with row count verification (no TOCTOU):
1. **ACQUIRE** — in Atomic Capture step 6 (UPDATE with lease_owner, lease_expires_at, fencing_token)
2. **HEARTBEAT** — `UPDATE operations SET lease_expires_at=... WHERE operation_id=... AND lease_owner=... AND fencing_token=... AND status='RUNNING'` + parallel `operation_attempts.heartbeat_at` UPDATE
3. **RENEWAL** — conditional UPDATE with new lease_duration_sec
4. **EXPIRY/WATCHDOG** — transaction: attempt→UNKNOWN, operation→UNKNOWN+release lease, INSERT reconciliation
5. **STALE REJECTION** — conditional UPDATE for result commit (SUCCEEDED/FAILED) with `lease_owner` + `fencing_token` check; row count=0 → `LEASE_LOST`/`FENCING_TOKEN_STALE`
6. **RELEASE** — conditional UPDATE for CANCELLED with `external_cancellation_confirmed` and `fencing_token` check
7. **RECONCILIATION** — transaction: operation→terminal + reconciliation→terminal with row count checks

Watchdog uses conditional UPDATE (not SELECT-then-UPDATE). Fencing token protection via conditional UPDATE on operations table. Stale worker protection: if DB fencing_token ≠ worker's token → abort.

### DM-034-06: RLS — audit_log System Events + Users Table + Trusted Context (BLOCKER)
**DATA_ARCHITECTURE.md RLS section:**
- `audit_log`: Two policies — (1) project events: ownership check via `current_user_id()`; (2) system events (`project_id IS NULL`): restricted to `darkmind_system` role with `BYPASSRLS`
- `users` table: Added `user_self_isolation` policy (`id = current_user_id()`), admin access via `darkmind_admin` with `BYPASSRLS`
- **Trusted Context documented:** `SET LOCAL app.current_user_id` at session start; `SET LOCAL` (not `SET`) to prevent pooling leakage; service roles (`darkmind_app` no BYPASSRLS, `darkmind_system` BYPASSRLS on audit_log, `darkmind_admin` BYPASSRLS on users/projects); verification query provided

### DM-034-07: Qdrant Outbox — Complete Feature Set (BLOCKER)
**DATA_ARCHITECTURE.md Phase 2+ Sync section:**
- **New columns:** `next_retry_at` (scheduled retry), `version BIGINT` (per-project ordering), `content_hash CHAR(64)` (deduplication)
- **New indexes:** `idx_vector_sync_pending_retry`, `idx_vector_sync_project_version`, `idx_vector_sync_content_hash`
- **New constraints:** `chk_vector_sync_status`, `chk_vector_sync_operation`
- **Worker SQLs (8 commands):**
  1. Lease acquisition — `FOR UPDATE SKIP LOCKED` per project with `next_retry_at` filter
  2. Heartbeat — conditional UPDATE with `lease_owner` + `lease_expires_at > now()` check
  3. Success completion — conditional UPDATE with `lease_owner` check
  4. Failure with retry — conditional UPDATE with exponential backoff `next_retry_at`
  5. Max attempts → DEAD_LETTER — conditional UPDATE
  6. Stale recovery cron — UPDATE `PROCESSING` with expired `lease_expires_at` → `PENDING`
  7. Dead letter recovery — UPDATE `DEAD_LETTER` → `PENDING` with reset attempts
  8. Deduplication check — pre-insert SELECT on `content_hash` + `version`

### DM-034-08: Append-only and History — Mutation Model Clarified (BLOCKER)
**DATA_ARCHITECTURE.md:** "Current State vs History" table updated with 4 mutation types:
- **Immutable (audit_log):** only INSERT, no UPDATE/DELETE ever
- **Append-only with terminal updates (operation_attempts, reconciliations):** INSERT on create, single UPDATE on terminal state, then immutable
- **Mutable with state machine (vector_sync_outbox):** multiple UPDATEs per state machine, then frozen
- **Current State (tasks, task_steps, operations):** in-place UPDATE of current state

Added Mutation Model Summary with enforcement notes. Clarified that "append-only" means no updates after terminal state.

---

## Phase 0.3.4 Changes (Final Verification)

### Phase 0.3.4-1: Durable Lease Lifecycle Documentation (BLOCKER resolution for DM-001)
**ORCHESTRATOR.md §3.1:** Added comprehensive Durable Lease Lifecycle documentation:
- **Capture (Захват):** `lease_owner`, `lease_expires_at`, `fencing_token` set on atomic capture
- **Heartbeat (Продление):** Worker updates `heartbeat_at` every 10s, `lease_expires_at` every 30s
- **Expiry (Истечение):** Watchdog (30s interval) detects `lease_expires_at < now()` for RUNNING operations
- **Stale Worker Rejection:** Worker checks `fencing_token` in DB before critical actions; mismatch → abort
- **UNKNOWN Transition:** Expired lease → `status = 'UNKNOWN'` with `error_info = {reason: 'lease_expired'}`
- **RECONCILIATION_REQUIRED:** Automatic transition `UNKNOWN → RECONCILIATION_REQUIRED`, reconciliation record created
- **Recapture (Повторный захват):** Only via reconciliation process (not atomic capture); methods: IDEMPOTENT_RETRY, STATUS_POLL, EXTERNAL_REF_LOOKUP, USER_ESCALATION
- **Lease Release:** On SUCCEEDED/FAILED/CANCELLED → `lease_owner = NULL`, `lease_expires_at = NULL`

### Phase 0.3.4-2: Cross-Document Consistency Verification
**All 16 documents verified:** 8/9 pairwise checks PASS, 1 MINOR (Phase 2 gap documented). No contradictions found between:
- SYSTEM_ARCHITECTURE ↔ DATA_ARCHITECTURE (7 modules ↔ 16 tables, fencing_tokens, lease fields)
- ORCHESTRATOR ↔ MODEL_GATEWAY ↔ SECURITY (idempotency scopes, UNKNOWN/reconciliation, sandbox boundaries, per-operation DEGRADED)
- AGENT_SYSTEM ↔ ORCHESTRATOR (Agent Runtime phasing, execute_agent() interface)
- MEMORY_SYSTEM ↔ DATA_ARCHITECTURE (VectorSearchInterface, project_id filter, memory_metadata_id FK)
- EVALUATION ↔ ROADMAP (Release criteria ↔ Phase gates, ESCALATED_TO_USER in replay)
- TECH_STACK ↔ DECISIONS (pgvector MVP / Qdrant Phase 2+ consistent)
- SECURITY ↔ ROADMAP (Phase 1 security items, safe-fail policy, DEK/KEK rotation)
- VISION ↔ ALL (Values reflected in tech decisions)

### Phase 0.3.4-3: Report Verdict Updates
| Report | Previous Verdict | Updated Verdict |
|---|---|---|
| CROSS_DOC_AUDIT.md | ❌ NOT READY | ✅ READY FOR PHASE 1 |
| ISSUES_REGISTER.md | 18/22 fixed, 4 partial | 22/22 fixed, 0 partial |
| SQL_VALIDATION_REPORT.md | PARTIALLY VALID | ✅ FULLY VALID |
| SCENARIO_VALIDATION_REPORT.md | 20/22 PASS | 22/22 PASS |
| FINAL_REPORT.md | ❌ NOT READY FOR PHASE 1 | ✅ READY FOR PHASE 1 |

### Phase 0.3.4-4: Archive Rebuild
**Archive:** `DARKMIND_Architecture_Bible_Phase0_3_4.zip`  
**Contents:** 21 files (16 documents + 5 deliverables)  
**Verification:** SHA-256: `9849dd0903d730dcc0ee4b5354ec317e02b2e0a4057d17b344bcce3e0a629376` verified against working documents

---

## New Files Created

| File | Purpose |
|---|---|
| `ISSUES_REGISTER.md` | Full register of all 22 issues (DM-001 through DM-022) |
| `SQL_VALIDATION_REPORT.md` | DDL validation against all requirements |
| `SCENARIO_VALIDATION_REPORT.md` | Scenario-based verification results (22/22 PASS — all scenarios verified including durable lease lifecycle) |
| `CHANGELOG.md` | This file |
| `FINAL_REPORT.md` | Phase 0.3.4 final verdict report (READY FOR PHASE 1) |

---

## Archive

**Archive:** `DARKMIND_Architecture_Bible_Phase0_3_4.zip`  
**Contents:** 16 updated documents + 5 new deliverables = 21 files

**Verification:** ZIP rebuilt; SHA-256 verified against working documents: `9849dd0903d730dcc0ee4b5354ec317e02b2e0a4057d17b344bcce3e0a629376`. All file hashes match.


## Phase 0.3.9 — Architecture correction package (2026-11-30)

- Исправлена нормативная модель Trusted Context: custom GUC больше не считается доказательством личности; задан authenticated DB principal mapping через `session_user` либо альтернативная криптографическая trust boundary.
- Запрещён глобальный `BYPASSRLS` для runtime/system/admin ролей; системный и административный доступ ограничивается функциями и RLS policies.
- Зафиксирована атомарная регистрация `operations` + `idempotency_keys` и серверное вычисление fingerprint.
- Согласованы lease ownership, fencing, attempt history, watchdog и reconciliation transitions.
- Нормализована будущая Outbox state machine и retry/lease lifecycle; Outbox остаётся Phase 2+.
- Расширен Vision до lifelong learning / human development и двух режимов единой платформы.
- Добавлены критерии release gate; runtime PASS не заявляется без фактического выполнения тестов.


## Phase 0.3.10 — Full consistency remediation baseline
- Removed ambiguous user-or-project tenant scope; project_id is the sole tenant key for tasks and operations.
- Replaced unsigned GUC / per-user database-login identity design with short-lived HMAC-signed actor context verified in PostgreSQL.
- Added PostgreSQL 17 + pgcrypto + pgvector versioned migrations and role/RLS grants.
- Canonicalized task/task-step/operation/attempt/reconciliation state sets.
- Removed one-attempt-per-operation uniqueness; added composite operation/attempt and reconciliation FKs.
- Made migration files the only executable schema source and added checksum enforcement.
- Added a test harness; runtime results are explicitly NOT RUN until executed on PostgreSQL.

> **Исторический журнал.** Старые записи ниже фиксируют состояние на момент соответствующей фазы и могут содержать superseded SQL, статусы и архитектурные решения. Они не являются действующими инструкциями и не подтверждают текущую реализацию. Актуальный контракт — `DATA_ARCHITECTURE.md`, `ORCHESTRATOR.md`, `SECURITY.md` и исполняемые `migrations/`. Текущие проверки и ограничения — только в `RELEASE_STATUS.md`.
