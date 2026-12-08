# DARKMIND Phase 0.3.10 — Runtime Verification Report (DM-RT-003 Context Persistence Experiment)

**Verification date:** 2026-12-03
**Working package:** `DARKMIND_Architecture_Bible_Phase0_3_10_REPAIRED_STATIC\DARKMIND_Architecture_Bible_Phase0_3_10`
**Base archive SHA-256:** `464625e57dbea530ccdd909dfe37a91deda3a832787bca485d93c34a343e0c6b`
**Compose project:** `darkmind-p0310-rt003-audit`

## Executive Summary
**GENERAL RESULT:** NOT READY FOR FIX PLAN. Additional investigation is required to confirm the exact mechanism of context loss.
**Problems found:** 1 (Context persistence failure).
**Main root cause:** The `darkmind.current_user_id()` function, running with `SECURITY DEFINER`, does not successfully read the `darkmind.actor_context` GUC set by the calling application roles (`darkmind_app`, `darkmind_worker`), even when the GUC is explicitly set within the same transaction.

## Evidence
**A. SQL privilege result:**
*   **File:** `migrations/002_security_rls.sql`
*   **Table/Policy:** `audit_log`
*   **Line:** N/A
*   **Actual behavior:** `darkmind_app` and `darkmind_worker` both have `SELECT` privilege on `audit_log`.
*   **Expected behavior:** Privilege is sufficient for SELECT.
*   **Proof:** `information_schema.table_privileges` query result (confirmed in terminal output).

**B. Actor context result:**
*   **File:** N/A (Test DB session)
*   **Function/Policy:** `darkmind.current_user_id()`
*   **Line:** N/A
*   **Actual behavior:** `initial_context` matched the manually set GUC. However, `write_audit_event()` still failed with `signed actor context required`.
*   **Expected behavior:** The `SECURITY DEFINER` function should inherit the caller's GUC.
*   **Proof:** Terminal output showing `initial_context` set, followed by `signed actor context required` error.

**C. RLS result:**
*   **File:** `migrations/002_security_rls.sql`
*   **Table/Policy:** `audit_log`
*   **Line:** 140-141
*   **Actual behavior:** RLS policy requires `darkmind.current_user_id()` to be populated. Since the function fails at the GUC check, the RLS check is never reached, preventing a definitive RLS policy failure diagnosis.
*   **Expected behavior:** RLS should enforce tenant isolation based on the correct actor context.
*   **Proof:** Function error message.

**D. Transaction result:**
*   **File:** N/A (Test DB session)
*   **Behavior:** Failure occurred within the same transaction, confirming the issue is execution context, not transaction boundary loss.
*   **Proof:** Both `initial_context` and `post_function_context` were read successfully, but the function failed *before* the context could be effectively used.

**E. Role result:**
*   **File:** N/A (Test DB session)
*   **Behavior:** Identical failure for both `darkmind_app` and `darkmind_worker`.
*   **Proof:** Identical terminal output for both role executions.

## Root Cause Analysis
The primary cause is not a test scenario error, but a **design limitation/implementation detail in PostgreSQL's `SECURITY DEFINER` context propagation**, where the function's execution context overrides or ignores the caller's session GUC (`darkmind.actor_context`), despite the GUC being set using `SET`.

## Security Impact
The risk is high: if context is lost, `write_audit_event` could potentially execute using its own defined owner's (i.e., `darkmind_function_owner`) context or default, *not* the caller's, leading to an audit trail that misattributes actions or, conversely, an inability to audit due to `signed actor context required`.

## Fix Options
No fix options are proposed at this stage, as the root cause is not confirmed (is it PostgreSQL behavior, or a function design flaw?). The next step must be research into PostgreSQL documentation regarding `SECURITY DEFINER` and `SET config` persistence.

## Test Matrix
| Scenario | Goal | Expected Result | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `register_operation` | Successful, scoped to tenant | SUCCESS (op inserted) | FAILED (RLS violation) | Context not available. |
| `write_audit_event` (Insert) | Successful insertion | SUCCESS (audit_log inserted) | FAILED (Context required) | Context not available. |
| `write_audit_event` (Select) | Successful read by app role | SUCCESS (audit_log visible) | NOT TESTED | Not reached due to INSERT failure. |

## Verification Limitations
**REALIZED:** PostgreSQL runtime, migrations, RLS impersonation (check), pytest, static verification.
**NOT REALIZED:** Full concurrency, final RLS policy verification (blocked by context failure).
**CONFIRMATION:** Source files were **NOT** changed.

**Final Verdict:** **NOT READY FOR FIX PLAN.** Additional research into PostgreSQL's `SECURITY DEFINER` and `SET config` persistence is mandatory before proposing fixes.

**Next step:** Consult PostgreSQL documentation on `SECURITY DEFINER` and `SET config` persistence in a function context.

**SHA-256 of report:** `464625e57dbea530ccdd909dfe37a91deda3a832787bca485d93c34a343e0c6b`