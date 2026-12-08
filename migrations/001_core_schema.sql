-- DARKMIND Phase 0.3.10 — PostgreSQL 17 fresh-install baseline.
-- Applied atomically by scripts/migrate.py; do not execute as a runtime role.

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='darkmind_owner') THEN
    CREATE ROLE darkmind_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='darkmind_identity_owner') THEN
    CREATE ROLE darkmind_identity_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='darkmind_identity_provisioner') THEN
    CREATE ROLE darkmind_identity_provisioner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='darkmind_function_owner') THEN
    CREATE ROLE darkmind_function_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='darkmind_app') THEN
    CREATE ROLE darkmind_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='darkmind_worker') THEN
    CREATE ROLE darkmind_worker NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='darkmind_admin') THEN
    CREATE ROLE darkmind_admin NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='darkmind_provisioner') THEN
    CREATE ROLE darkmind_provisioner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='darkmind_provision_owner') THEN
    CREATE ROLE darkmind_provision_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
END $$;

-- Normalize pre-existing DARKMIND group roles. None may log in or bypass RLS.
ALTER ROLE darkmind_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
ALTER ROLE darkmind_identity_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
ALTER ROLE darkmind_identity_provisioner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
ALTER ROLE darkmind_function_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
ALTER ROLE darkmind_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
ALTER ROLE darkmind_worker NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
ALTER ROLE darkmind_admin NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
ALTER ROLE darkmind_provisioner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
ALTER ROLE darkmind_provision_owner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;

CREATE SCHEMA IF NOT EXISTS extensions;
REVOKE ALL ON SCHEMA extensions FROM PUBLIC;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

-- Supported baseline: PostgreSQL 17 and pgvector >= 0.5.0 (HNSW index support).
DO $$
DECLARE v_server integer := current_setting('server_version_num')::integer;
        v_vector text;
        v_vector_parts integer[];
BEGIN
  IF v_server < 170000 OR v_server >= 180000 THEN
    RAISE EXCEPTION 'DARKMIND Phase 0.3.10 requires PostgreSQL 17; found server_version_num=%', v_server;
  END IF;
  SELECT extversion INTO v_vector FROM pg_catalog.pg_extension WHERE extname='vector';
  IF v_vector IS NULL THEN RAISE EXCEPTION 'pgvector extension is required'; END IF;
  v_vector_parts := string_to_array(v_vector,'.')::integer[];
  IF v_vector_parts < ARRAY[0,5,0]::integer[] THEN
    RAISE EXCEPTION 'DARKMIND requires pgvector >= 0.5.0 for HNSW; found %', v_vector;
  END IF;
END $$;
DO $$ BEGIN
  IF (SELECT n.nspname FROM pg_extension e JOIN pg_namespace n ON n.oid=e.extnamespace WHERE e.extname='pgcrypto') <> 'extensions' THEN RAISE EXCEPTION 'pgcrypto must be installed in schema extensions'; END IF;
  IF (SELECT n.nspname FROM pg_extension e JOIN pg_namespace n ON n.oid=e.extnamespace WHERE e.extname='vector') <> 'extensions' THEN RAISE EXCEPTION 'pgvector must be installed in schema extensions'; END IF;
END $$;

CREATE SCHEMA IF NOT EXISTS darkmind AUTHORIZATION darkmind_owner;
ALTER SCHEMA darkmind OWNER TO darkmind_owner;
REVOKE ALL ON SCHEMA darkmind FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA darkmind TO darkmind_app, darkmind_worker, darkmind_admin, darkmind_provisioner, darkmind_provision_owner, darkmind_function_owner, darkmind_identity_owner, darkmind_identity_provisioner;
GRANT CREATE ON SCHEMA darkmind TO darkmind_function_owner, darkmind_identity_owner;
GRANT USAGE ON SCHEMA extensions TO darkmind_owner, darkmind_app, darkmind_worker, darkmind_admin, darkmind_identity_owner, darkmind_function_owner;

SET ROLE darkmind_owner;

CREATE TABLE darkmind.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE darkmind.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES darkmind.users(id) ON DELETE RESTRICT,
  name text NOT NULL,
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, owner_id)
);

-- HMAC keys are provisioned out-of-band by the trusted auth broker.
CREATE TABLE darkmind.identity_context_keys (
  key_id text PRIMARY KEY CHECK (key_id ~ '^[a-zA-Z0-9_-]{1,32}$'),
  secret bytea NOT NULL CHECK (octet_length(secret) >= 32),
  not_before timestamptz NOT NULL DEFAULT now(),
  not_after timestamptz,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (not_after IS NULL OR not_after > not_before)
);

CREATE TABLE darkmind.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES darkmind.projects(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN
    ('PENDING','ANALYZING','PLANNING','DECOMPOSING','ROUTING','IN_PROGRESS','REVIEWING','SUCCEEDED','FAILED','CANCELLING','CANCELLED')),
  payload_json jsonb NOT NULL,
  result_json jsonb,
  budget_tokens bigint CHECK (budget_tokens IS NULL OR budget_tokens >= 0),
  budget_cost_usd numeric(12,4) CHECK (budget_cost_usd IS NULL OR budget_cost_usd >= 0),
  cancel_requested boolean NOT NULL DEFAULT false,
  cancel_reason text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  UNIQUE (id, project_id),
  FOREIGN KEY (project_id, user_id) REFERENCES darkmind.projects(id, owner_id) ON DELETE RESTRICT
);

CREATE TABLE darkmind.task_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL,
  project_id uuid NOT NULL,
  step_number integer NOT NULL CHECK (step_number > 0),
  agent_type text NOT NULL,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN
    ('PENDING','RUNNING','WAITING_TOOL','WAITING_MODEL','WAITING_USER_CONFIRMATION','RETRYING','WAITING_RECONCILIATION','RECONCILIATION_NEEDED','COMPLETED','PARTIAL','FAILED','CANCELLED')),
  input_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  output_json jsonb,
  error_json jsonb,
  heartbeat_at timestamptz,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (task_id, step_number),
  UNIQUE (id, project_id),
  UNIQUE (id, task_id, project_id),
  FOREIGN KEY (task_id, project_id) REFERENCES darkmind.tasks(id, project_id) ON DELETE RESTRICT
);

CREATE TABLE darkmind.operations (
  operation_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES darkmind.projects(id) ON DELETE RESTRICT,
  task_id uuid NOT NULL,
  task_step_id uuid,
  caller_idempotency_key char(64) NOT NULL CHECK (caller_idempotency_key ~ '^[0-9a-f]{64}$'),
  request_fingerprint char(64) NOT NULL CHECK (request_fingerprint ~ '^[0-9a-f]{64}$'),
  tool_name text NOT NULL,
  tool_version text NOT NULL,
  tool_schema_version text NOT NULL,
  status text NOT NULL DEFAULT 'CREATED' CHECK (status IN
    ('CREATED','REGISTERED','RUNNING','SUCCEEDED','FAILED','TIMEOUT','RECONCILIATION_REQUIRED','ESCALATED_TO_USER','CANCELLED')),
  current_attempt_id uuid,
  attempt_number integer NOT NULL DEFAULT 0 CHECK (attempt_number >= 0),
  max_attempts integer NOT NULL DEFAULT 3 CHECK (max_attempts BETWEEN 1 AND 10),
  next_retry_at timestamptz NOT NULL DEFAULT now(),
  external_ref text,
  result_json jsonb,
  error_info jsonb,
  cancel_requested boolean NOT NULL DEFAULT false,
  cancellation_confirmed boolean NOT NULL DEFAULT false,
  cancellation_reason text,
  cancelled_at timestamptz,
  lease_owner text,
  lease_expires_at timestamptz,
  lease_duration_sec integer NOT NULL DEFAULT 300 CHECK (lease_duration_sec BETWEEN 1 AND 86400),
  fencing_token bigint NOT NULL DEFAULT 0 CHECK (fencing_token >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  UNIQUE (project_id, caller_idempotency_key),
  UNIQUE (operation_id, project_id),
  UNIQUE (operation_id, task_id),
  UNIQUE (operation_id, project_id, caller_idempotency_key, request_fingerprint),
  UNIQUE (project_id, caller_idempotency_key, operation_id),
  UNIQUE (operation_id, caller_idempotency_key),
  FOREIGN KEY (task_id, project_id) REFERENCES darkmind.tasks(id, project_id) ON DELETE RESTRICT,
  FOREIGN KEY (task_step_id, task_id, project_id) REFERENCES darkmind.task_steps(id, task_id, project_id) ON DELETE RESTRICT,
  CHECK ((status='RUNNING' AND current_attempt_id IS NOT NULL AND lease_owner IS NOT NULL AND lease_expires_at IS NOT NULL)
      OR (status<>'RUNNING' AND lease_owner IS NULL AND lease_expires_at IS NULL))
);

CREATE TABLE darkmind.operation_attempts (
  attempt_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operation_id uuid NOT NULL REFERENCES darkmind.operations(operation_id) ON DELETE RESTRICT,
  attempt_number integer NOT NULL CHECK (attempt_number > 0),
  status text NOT NULL CHECK (status IN ('RUNNING','SUCCEEDED','FAILED','TIMEOUT','UNKNOWN','CANCELLED')),
  worker_id text NOT NULL,
  fencing_token bigint NOT NULL CHECK (fencing_token > 0),
  started_at timestamptz NOT NULL DEFAULT now(),
  heartbeat_at timestamptz,
  finished_at timestamptz,
  result_json jsonb,
  error_info jsonb,
  UNIQUE (operation_id, attempt_number),
  UNIQUE (operation_id, attempt_id)
);

ALTER TABLE darkmind.operations ADD CONSTRAINT fk_operations_current_attempt
  FOREIGN KEY (operation_id, current_attempt_id)
  REFERENCES darkmind.operation_attempts(operation_id, attempt_id)
  DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE darkmind.idempotency_keys (
  project_id uuid NOT NULL,
  idempotency_key char(64) NOT NULL CHECK (idempotency_key ~ '^[0-9a-f]{64}$'),
  operation_id uuid NOT NULL UNIQUE,
  request_fingerprint char(64) NOT NULL CHECK (request_fingerprint ~ '^[0-9a-f]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  PRIMARY KEY (project_id, idempotency_key),
  FOREIGN KEY (operation_id, project_id) REFERENCES darkmind.operations(operation_id, project_id) ON DELETE RESTRICT,
  FOREIGN KEY (operation_id, idempotency_key) REFERENCES darkmind.operations(operation_id, caller_idempotency_key) ON DELETE RESTRICT,
  FOREIGN KEY (operation_id, project_id, idempotency_key, request_fingerprint) REFERENCES darkmind.operations(operation_id, project_id, caller_idempotency_key, request_fingerprint) ON DELETE RESTRICT
);

CREATE TABLE darkmind.reconciliations (
  reconciliation_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operation_id uuid NOT NULL,
  attempt_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PROCESSING','SUCCEEDED','FAILED','TIMEOUT','ESCALATED')),
  method text NOT NULL CHECK (method IN ('IDEMPOTENT_RETRY','STATUS_POLL','EXTERNAL_REF_LOOKUP','USER_ESCALATION')),
  external_ref text,
  evidence_json jsonb,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  max_attempts integer NOT NULL DEFAULT 5 CHECK (max_attempts > 0),
  lease_owner text,
  lease_expires_at timestamptz,
  lease_generation bigint NOT NULL DEFAULT 0 CHECK (lease_generation >= 0),
  started_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  UNIQUE (operation_id, attempt_id),
  FOREIGN KEY (operation_id, attempt_id) REFERENCES darkmind.operation_attempts(operation_id, attempt_id) ON DELETE RESTRICT,
  CHECK ((status='PROCESSING' AND lease_owner IS NOT NULL AND lease_expires_at IS NOT NULL AND lease_generation > 0)
      OR (status<>'PROCESSING' AND lease_owner IS NULL AND lease_expires_at IS NULL))
);
CREATE UNIQUE INDEX uq_reconciliation_one_active_per_operation
  ON darkmind.reconciliations(operation_id) WHERE status IN ('PENDING','PROCESSING');

CREATE TABLE darkmind.agents_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES darkmind.projects(id) ON DELETE CASCADE,
  agent_type text NOT NULL,
  config_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  permissions_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, agent_type)
);

CREATE TABLE darkmind.memory_metadata (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES darkmind.projects(id) ON DELETE CASCADE,
  source_type text NOT NULL,
  source_id text NOT NULL,
  content_uri text NOT NULL,
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  content_hash char(64) NOT NULL CHECK (content_hash ~ '^[0-9a-f]{64}$'),
  embedding_model text NOT NULL,
  embedding_dimensions integer NOT NULL DEFAULT 1536 CHECK (embedding_dimensions = 1536),
  embedding_status text NOT NULL DEFAULT 'PENDING' CHECK (embedding_status IN ('PENDING','READY','FAILED')),
  embedding_error text,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, source_type, source_id, version),
  UNIQUE (id, project_id)
);

CREATE TABLE darkmind.project_vectors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  memory_metadata_id uuid NOT NULL,
  project_id uuid NOT NULL,
  vector extensions.vector(1536) NOT NULL,
  embedding_model text NOT NULL,
  embedding_dimensions integer NOT NULL DEFAULT 1536 CHECK (embedding_dimensions = 1536),
  content_hash char(64) NOT NULL CHECK (content_hash ~ '^[0-9a-f]{64}$'),
  content_text text,
  metadata_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (memory_metadata_id),
  FOREIGN KEY (memory_metadata_id, project_id) REFERENCES darkmind.memory_metadata(id, project_id) ON DELETE CASCADE
);
CREATE INDEX idx_project_vectors_project ON darkmind.project_vectors(project_id);
CREATE INDEX idx_project_vectors_hnsw ON darkmind.project_vectors USING hnsw (vector extensions.vector_cosine_ops);

CREATE TABLE darkmind.secrets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES darkmind.projects(id) ON DELETE CASCADE,
  key_name text NOT NULL,
  value_encrypted bytea NOT NULL,
  key_version integer NOT NULL DEFAULT 1 CHECK (key_version > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  rotated_at timestamptz,
  revoked_at timestamptz,
  UNIQUE (project_id, key_name, key_version),
  UNIQUE (id, project_id)
);

CREATE TABLE darkmind.providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES darkmind.projects(id) ON DELETE CASCADE,
  provider_name text NOT NULL,
  model_id text NOT NULL,
  api_endpoint text NOT NULL,
  secret_id uuid,
  capabilities text[] NOT NULL DEFAULT ARRAY[]::text[],
  context_window integer CHECK (context_window IS NULL OR context_window > 0),
  max_output_tokens integer CHECK (max_output_tokens IS NULL OR max_output_tokens > 0),
  cost_per_1k_input numeric(12,8),
  cost_per_1k_output numeric(12,8),
  enabled boolean NOT NULL DEFAULT true,
  priority integer NOT NULL DEFAULT 100,
  rate_limit_rpm integer,
  rate_limit_tpm integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, provider_name, model_id),
  FOREIGN KEY (secret_id, project_id) REFERENCES darkmind.secrets(id, project_id) ON DELETE RESTRICT
);

CREATE TABLE darkmind.audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES darkmind.users(id) ON DELETE RESTRICT,
  project_id uuid REFERENCES darkmind.projects(id) ON DELETE RESTRICT,
  action text NOT NULL,
  resource_type text,
  resource_id text,
  request_id text,
  params_json jsonb,
  result text,
  ip inet,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_tasks_project_status ON darkmind.tasks(project_id, status);
CREATE INDEX idx_task_steps_task_status ON darkmind.task_steps(task_id, status);
CREATE INDEX idx_operations_project_status ON darkmind.operations(project_id, status);
CREATE INDEX idx_operations_lease_expiry ON darkmind.operations(lease_expires_at) WHERE status='RUNNING';
CREATE INDEX idx_attempts_operation ON darkmind.operation_attempts(operation_id, attempt_number DESC);
CREATE INDEX idx_reconciliations_operation ON darkmind.reconciliations(operation_id, started_at DESC);
CREATE INDEX idx_memory_metadata_project ON darkmind.memory_metadata(project_id) WHERE deleted_at IS NULL;

RESET ROLE;
ALTER TABLE darkmind.identity_context_keys OWNER TO darkmind_identity_owner;
