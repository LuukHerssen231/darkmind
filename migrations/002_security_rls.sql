-- Signed actor context: a custom GUC is transport only; HMAC is the trust proof.
GRANT CREATE ON SCHEMA darkmind TO darkmind_identity_owner;
SET ROLE darkmind_identity_owner;
CREATE OR REPLACE FUNCTION darkmind.current_user_id()
RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, extensions
AS $fn$
DECLARE
  v_ctx text;
  v_parts text[];
  v_user_id uuid;
  v_exp bigint;
  v_now bigint;
  v_secret bytea;
  v_expected text;
  v_message text;
BEGIN
  v_ctx := current_setting('darkmind.actor_context', true);
  IF v_ctx IS NULL OR length(v_ctx) > 512 THEN RETURN NULL; END IF;
  v_parts := string_to_array(v_ctx, ':');
  IF coalesce(array_length(v_parts, 1),0) <> 4
     OR v_parts[1] !~ '^[a-zA-Z0-9_-]{1,32}$'
     OR v_parts[4] !~ '^[0-9a-fA-F]{64}$' THEN RETURN NULL; END IF;
  BEGIN
    v_user_id := v_parts[2]::uuid;
    v_exp := v_parts[3]::bigint;
  EXCEPTION WHEN others THEN RETURN NULL;
  END;
  v_now := extract(epoch FROM statement_timestamp())::bigint;
  IF v_exp <= v_now OR v_exp > v_now + 600 THEN RETURN NULL; END IF;

  SELECT k.secret INTO v_secret
    FROM darkmind.identity_context_keys AS k
   WHERE k.key_id = v_parts[1]
     AND k.enabled
     AND k.not_before <= statement_timestamp()
     AND (k.not_after IS NULL OR k.not_after > statement_timestamp());
  IF v_secret IS NULL THEN RETURN NULL; END IF;

  -- Bind the key ID, user, expiry and authenticated DB service principal.
  v_message := v_parts[1] || '|' || v_user_id::text || '|' || v_exp::text || '|' || session_user::text;
  v_expected := encode(extensions.hmac(convert_to(v_message, 'UTF8'), v_secret, 'sha256'), 'hex');
  IF v_expected <> lower(v_parts[4]) THEN RETURN NULL; END IF;
  RETURN v_user_id;
END
$fn$;
RESET ROLE;
SET ROLE darkmind_owner;
REVOKE CREATE ON SCHEMA darkmind FROM darkmind_identity_owner;
RESET ROLE;
REVOKE ALL ON FUNCTION darkmind.current_user_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.current_user_id() TO darkmind_app, darkmind_worker, darkmind_admin, darkmind_function_owner;

-- All tenant-owned tables are FORCE RLS. No global worker/system policy exists.
ALTER TABLE darkmind.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.users FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.projects FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.tasks FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.task_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.task_steps FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.operations FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.operation_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.operation_attempts FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.idempotency_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.idempotency_keys FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.reconciliations ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.reconciliations FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.agents_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.agents_config FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.memory_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.memory_metadata FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.project_vectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.project_vectors FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.secrets FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.providers FORCE ROW LEVEL SECURITY;
ALTER TABLE darkmind.audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.audit_log FORCE ROW LEVEL SECURITY;

CREATE POLICY users_self ON darkmind.users FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (id = darkmind.current_user_id()) WITH CHECK (id = darkmind.current_user_id());
CREATE POLICY users_provision ON darkmind.users FOR INSERT TO darkmind_provision_owner WITH CHECK (true);
CREATE POLICY projects_owner ON darkmind.projects FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (owner_id = darkmind.current_user_id()) WITH CHECK (owner_id = darkmind.current_user_id());
CREATE POLICY tasks_owner ON darkmind.tasks FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (user_id = darkmind.current_user_id() AND EXISTS (
    SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (user_id = darkmind.current_user_id() AND EXISTS (
    SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()));
CREATE POLICY task_steps_owner ON darkmind.task_steps FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (EXISTS (SELECT 1 FROM darkmind.tasks t WHERE t.id=task_steps.task_id
    AND t.project_id=task_steps.project_id AND t.user_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.tasks t WHERE t.id=task_steps.task_id
    AND t.project_id=task_steps.project_id AND t.user_id=darkmind.current_user_id()));
CREATE POLICY operations_owner ON darkmind.operations FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()));
CREATE POLICY attempts_owner ON darkmind.operation_attempts FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (EXISTS (SELECT 1 FROM darkmind.operations o JOIN darkmind.projects p ON p.id=o.project_id
    WHERE o.operation_id=operation_attempts.operation_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.operations o JOIN darkmind.projects p ON p.id=o.project_id
    WHERE o.operation_id=operation_attempts.operation_id AND p.owner_id=darkmind.current_user_id()));
CREATE POLICY idempotency_owner ON darkmind.idempotency_keys FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (EXISTS (SELECT 1 FROM darkmind.operations o JOIN darkmind.projects p ON p.id=o.project_id
    WHERE o.operation_id=idempotency_keys.operation_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.operations o JOIN darkmind.projects p ON p.id=o.project_id
    WHERE o.operation_id=idempotency_keys.operation_id AND p.owner_id=darkmind.current_user_id()));
CREATE POLICY reconciliations_owner ON darkmind.reconciliations FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (EXISTS (SELECT 1 FROM darkmind.operations o JOIN darkmind.projects p ON p.id=o.project_id
    WHERE o.operation_id=reconciliations.operation_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.operations o JOIN darkmind.projects p ON p.id=o.project_id
    WHERE o.operation_id=reconciliations.operation_id AND p.owner_id=darkmind.current_user_id()));
CREATE POLICY agents_owner ON darkmind.agents_config FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()));
CREATE POLICY memory_owner ON darkmind.memory_metadata FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()));
CREATE POLICY vectors_owner ON darkmind.project_vectors FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()));
CREATE POLICY secrets_owner ON darkmind.secrets FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()));
CREATE POLICY providers_owner ON darkmind.providers FOR ALL TO darkmind_app, darkmind_worker, darkmind_function_owner
  USING (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()));
CREATE POLICY audit_user_events ON darkmind.audit_log FOR SELECT TO darkmind_app, darkmind_worker, darkmind_admin
  USING (user_id=darkmind.current_user_id());
CREATE POLICY audit_function_events ON darkmind.audit_log FOR SELECT TO darkmind_function_owner
  USING (user_id=darkmind.current_user_id());
CREATE POLICY audit_function_insert ON darkmind.audit_log FOR INSERT TO darkmind_function_owner
  WITH CHECK (user_id=darkmind.current_user_id() AND (project_id IS NULL OR EXISTS (
    SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id())));

-- Default-deny PUBLIC and expose only the minimum grants required by each runtime.
REVOKE ALL ON ALL TABLES IN SCHEMA darkmind FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA darkmind FROM PUBLIC;
REVOKE ALL ON darkmind.identity_context_keys FROM PUBLIC, darkmind_app, darkmind_worker, darkmind_admin, darkmind_function_owner, darkmind_identity_provisioner;
GRANT INSERT (key_id, secret) ON darkmind.identity_context_keys TO darkmind_identity_provisioner;

GRANT SELECT, UPDATE ON darkmind.users TO darkmind_app;
GRANT SELECT ON darkmind.users TO darkmind_worker, darkmind_function_owner;
GRANT INSERT ON darkmind.users TO darkmind_provision_owner;
GRANT SELECT, INSERT, UPDATE ON darkmind.projects, darkmind.agents_config, darkmind.providers,
  darkmind.memory_metadata TO darkmind_app;
GRANT SELECT ON darkmind.project_vectors TO darkmind_app;
GRANT SELECT ON darkmind.projects, darkmind.agents_config, darkmind.providers TO darkmind_worker;
GRANT SELECT, INSERT, UPDATE ON darkmind.memory_metadata TO darkmind_worker;
GRANT SELECT ON darkmind.providers, darkmind.project_vectors TO darkmind_worker;
GRANT SELECT, INSERT, UPDATE, DELETE ON darkmind.project_vectors TO darkmind_worker;
GRANT SELECT, INSERT ON darkmind.tasks, darkmind.task_steps TO darkmind_app;
GRANT SELECT, INSERT, UPDATE ON darkmind.tasks, darkmind.task_steps TO darkmind_worker;
GRANT SELECT ON darkmind.operations, darkmind.operation_attempts, darkmind.idempotency_keys, darkmind.reconciliations TO darkmind_app, darkmind_worker;
GRANT SELECT ON darkmind.projects TO darkmind_function_owner;
GRANT SELECT, INSERT, UPDATE ON darkmind.tasks, darkmind.task_steps, darkmind.operations,
  darkmind.operation_attempts, darkmind.idempotency_keys, darkmind.reconciliations TO darkmind_function_owner;
GRANT SELECT ON darkmind.audit_log TO darkmind_admin, darkmind_function_owner;
GRANT INSERT ON darkmind.audit_log TO darkmind_function_owner;
GRANT USAGE, SELECT ON SEQUENCE darkmind.audit_log_id_seq TO darkmind_function_owner;
GRANT SELECT (id, project_id, key_name, key_version, created_at, rotated_at, revoked_at) ON darkmind.secrets TO darkmind_app, darkmind_worker;
GRANT INSERT (project_id, key_name, value_encrypted, key_version) ON darkmind.secrets TO darkmind_app;
GRANT UPDATE (value_encrypted, key_version, rotated_at, revoked_at) ON darkmind.secrets TO darkmind_app;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON darkmind.audit_log FROM darkmind_app, darkmind_worker, darkmind_admin;
REVOKE UPDATE, DELETE, TRUNCATE ON darkmind.audit_log FROM darkmind_function_owner;
