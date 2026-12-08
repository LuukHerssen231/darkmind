-- Base table privilege that lets runtime principals reach the audit SELECT policies.
-- Row visibility stays governed entirely by RLS: audit_user_events restricts
-- darkmind_app/darkmind_worker/darkmind_admin to user_id = darkmind.current_user_id(),
-- and audit_function_events restricts darkmind_function_owner likewise. This migration
-- only adds SELECT; INSERT/UPDATE/DELETE/TRUNCATE remain revoked (002_security_rls.sql).
GRANT SELECT ON darkmind.audit_log TO darkmind_app, darkmind_worker;