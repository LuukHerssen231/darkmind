# DM-DOC-002 — README Migration Inventory Correction

## Summary

**Status**: README.md CORRECTED — 5 migrations now documented, upgrade warning preserved.

---

## 1. Findings

### 1.1 Actual Migration Files (5 total)

| # | File | SHA-256 (from MANIFEST) |
|---|------|-------------------------|
| 1 | `migrations/001_core_schema.sql` | 59174ac012c5fb842d0ce261e959aba45f3d9c1dbb7bfe87bee9655216a9b19d |
| 2 | `migrations/002_security_rls.sql` | da5df2f9d2e433122c362580d895d5752dc38e615f735752adee084196a73add |
| 3 | `migrations/003_operation_lifecycle.sql` | 53dcaa9cc1a4b31c5e8ad6b001cef4b7e4797515f16e922d8c31058e95929bfe |
| 4 | `migrations/004_memory_and_outbox.sql` | eea31f1ee70da44c1b32330076dbb4c3db91211431f646cf1a65df380c78d8cd |
| 5 | `migrations/005_audit_log_read.sql` | ee96dc74b4ea1ccd3cbca9993e905782572efc74fd878fe3712a358be2e2347e |

### 1.2 README.md Before Correction

**Outdated references found**:
- Line 31: *"applies all **four** migrations to an isolated PostgreSQL 17 container"*
- No migration inventory table
- Migration 005 (`audit_log_read.sql`) not mentioned

### 1.3 Migration 005 Purpose

```sql
-- 005_audit_log_read.sql
GRANT SELECT ON darkmind.audit_log TO darkmind_app, darkmind_worker;
```
- Adds **base SELECT privilege** on `audit_log` for runtime principals
- Row visibility **still governed by RLS** (policies `audit_user_events`, `audit_function_events`)
- **No mutation grants** — INSERT/UPDATE/DELETE/TRUNCATE remain revoked (per 002)

---

## 2. Changes Applied

### 2.1 Added Migration Inventory Table (lines 15–25)

New section "## Migrations (5 — fresh-install baseline)" with table listing all 5 migrations in execution order with accurate purposes.

### 2.2 Corrected Count (line 43)

Changed: *"applies all **four** migrations"* → *"applies all **five** migrations"*

### 2.3 Preserved Warnings (unchanged)

- Line 13: **NOT APPROVED FOR PRODUCTION** — unchanged
- Line 58: *"This is a **fresh-install baseline only**. It does not upgrade an existing DARKMIND database."* — unchanged
- Line 58: *"Never edit a migration that has already been applied; create a new numbered migration and test both fresh install and upgrade paths."* — unchanged

---

## 3. Verification

### 3.1 README.md — Post-Correction Check

| Check | Result |
|-------|--------|
| Migration count = 5 everywhere | ✅ PASS |
| All 5 files from `migrations/` listed | ✅ PASS |
| Order matches `scripts/migrate.py` (sorted glob) | ✅ PASS |
| Purposes match actual SQL content | ✅ PASS |
| Upgrade warning preserved | ✅ PASS |
| Production status unchanged | ✅ PASS |
| No stale "4 migrations" references | ✅ PASS |

### 3.2 SHA-256

Фактические хеши изменённых файлов хранятся отдельно в `DM_DOC_002_HASHES.sha256` (пересчитываются после каждой правки; самоссылочный хеш внутри отчёта не используется, так как любая правка отчёта его инвалидирует).

---

## 4. Diff Summary

```diff
@@ -10,7 +10,30 @@
 - `RELEASE_STATUS.md` — exact verification state and limitations.
 
 **NOT APPROVED FOR PRODUCTION.** The package is not production-ready until the PostgreSQL 17 test stack has actually completed successfully and the evidence is recorded.
 
+## Migrations (5 — fresh-install baseline)
+
+| # | File | Purpose |
+|---|------|---------|
+| 1 | `001_core_schema.sql` | Roles, extensions (pgcrypto, pgvector in `extensions` schema), `darkmind` schema, PostgreSQL 17 / pgvector ≥ 0.5.0 preflight, baseline grants |
+| 2 | `002_security_rls.sql` | Signed actor context verifier `current_user_id()` (HMAC-SHA256 bound to `session_user`), `FORCE ROW LEVEL SECURITY` on all tenant tables |
+| 3 | `003_operation_lifecycle.sql` | Task/operation/attempt/reconciliation lifecycle, state transition triggers, `provision_user()`, least-privilege provisioning roles |
+| 4 | `004_memory_and_outbox.sql` | pgvector consistency triggers, `vector_sync_outbox` table with RLS, memory↔vectors cross-table invariants |
+| 5 | `005_audit_log_read.sql` | `GRANT SELECT ON darkmind.audit_log TO darkmind_app, darkmind_worker` — read-only base privilege; RLS policies enforce user isolation |
+
+Migrations run in the order above via `scripts/migrate.py` (checksum-ledger, advisory lock, immutable once applied).
+
 ## Runtime verification (fresh disposable database only)
 
 ...
 
-The `migrate` service runs the static contract scanner and applies all four migrations to an isolated PostgreSQL 17 container.
+The `migrate` service runs the static contract scanner and applies all five migrations to an isolated PostgreSQL 17 container.
```

---

## 5. Remaining Limitations

1. **Upgrade path** — still NOT TESTED (Scenario B never executed). README correctly warns: *"It does not upgrade an existing DARKMIND database."*
2. **Production readiness** — still NOT APPROVED (pen test, load test, backup test, runbooks, monitoring all missing).
3. **RELEASE_STATUS.md** — still lists 4 migrations in "Included in this package" (line 9). This document was not modified per DM-DOC-001 scope (only README targeted here). If full alignment needed, RELEASE_STATUS.md would require separate update.
4. **DATA_ARCHITECTURE.md** — references migration 005 (line 9), consistent.

---

## 6. Conclusion

**DM-DOC-002: README CORRECTION COMPLETE**

README.md now accurately reflects:
- 5 migrations (not 4)
- Correct execution order and purposes
- Fresh-install baseline only
- Upgrade path explicitly NOT supported/verified

**SHA-256**: актуальные хеши — в `DM_DOC_002_HASHES.sha256`.

No code, SQL, tests, or database changes made. Only documentation corrected.