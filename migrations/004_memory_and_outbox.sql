-- pgvector consistency and Phase 2+ vector sync outbox schema.
-- Keep the tenant table under the dedicated NOLOGIN owner, not the migration login.

SET ROLE darkmind_owner;
CREATE TABLE darkmind.vector_sync_outbox (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_key uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  project_id uuid NOT NULL REFERENCES darkmind.projects(id) ON DELETE CASCADE,
  vector_point_id uuid NOT NULL,
  operation text NOT NULL CHECK (operation IN ('UPSERT','DELETE')),
  version bigint NOT NULL CHECK (version >= 0),
  payload_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PROCESSING','COMPLETED','DEAD_LETTER')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  max_attempts integer NOT NULL DEFAULT 10 CHECK (max_attempts > 0),
  lease_owner text,
  lease_expires_at timestamptz,
  lease_generation bigint NOT NULL DEFAULT 0 CHECK (lease_generation >= 0),
  next_retry_at timestamptz NOT NULL DEFAULT now(),
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  UNIQUE (project_id, vector_point_id, version, operation),
  CHECK ((status='PROCESSING' AND lease_owner IS NOT NULL AND lease_expires_at IS NOT NULL AND lease_generation > 0)
      OR (status<>'PROCESSING' AND lease_owner IS NULL AND lease_expires_at IS NULL))
);
CREATE INDEX idx_vector_outbox_pending ON darkmind.vector_sync_outbox(status,next_retry_at)
  WHERE status IN ('PENDING','PROCESSING');
CREATE INDEX idx_vector_outbox_project_version ON darkmind.vector_sync_outbox(project_id,version);
RESET ROLE;

ALTER TABLE darkmind.vector_sync_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE darkmind.vector_sync_outbox FORCE ROW LEVEL SECURITY;
CREATE POLICY vector_outbox_owner ON darkmind.vector_sync_outbox FOR ALL TO darkmind_app,darkmind_worker
  USING (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=project_id AND p.owner_id=darkmind.current_user_id()));

GRANT SELECT ON darkmind.vector_sync_outbox TO darkmind_app;
GRANT SELECT,INSERT ON darkmind.vector_sync_outbox TO darkmind_worker;
GRANT USAGE,SELECT ON SEQUENCE darkmind.vector_sync_outbox_id_seq TO darkmind_worker;
REVOKE ALL ON SEQUENCE darkmind.vector_sync_outbox_id_seq FROM PUBLIC;

-- Deferred cross-table invariant: READY metadata must have one matching vector.
-- Trigger function for memory_metadata table.
CREATE OR REPLACE FUNCTION darkmind.assert_memory_metadata_vector_consistency()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $fn$
DECLARE v_metadata_id uuid; v_project_id uuid;
BEGIN
  v_metadata_id := CASE WHEN TG_OP='DELETE' THEN OLD.id ELSE NEW.id END;
  v_project_id := CASE WHEN TG_OP='DELETE' THEN OLD.project_id ELSE NEW.project_id END;

  IF EXISTS (
    SELECT 1 FROM darkmind.memory_metadata m
     WHERE m.id=v_metadata_id AND m.project_id=v_project_id AND m.embedding_status='READY'
       AND NOT EXISTS (
         SELECT 1 FROM darkmind.project_vectors v
          WHERE v.memory_metadata_id=m.id AND v.project_id=m.project_id
            AND v.embedding_model=m.embedding_model
            AND v.embedding_dimensions=m.embedding_dimensions
            AND v.content_hash=m.content_hash
       )
  ) THEN
    RAISE EXCEPTION 'READY memory metadata requires a matching project vector' USING ERRCODE='23514';
  END IF;
  RETURN NULL;
END
$fn$;
ALTER FUNCTION darkmind.assert_memory_metadata_vector_consistency() OWNER TO darkmind_owner;
REVOKE ALL ON FUNCTION darkmind.assert_memory_metadata_vector_consistency() FROM PUBLIC;

-- Trigger function for project_vectors table.
CREATE OR REPLACE FUNCTION darkmind.assert_project_vectors_metadata_consistency()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $fn$
DECLARE v_metadata_id uuid; v_project_id uuid;
BEGIN
  v_metadata_id := CASE WHEN TG_OP='DELETE' THEN OLD.memory_metadata_id ELSE NEW.memory_metadata_id END;
  v_project_id := CASE WHEN TG_OP='DELETE' THEN OLD.project_id ELSE NEW.project_id END;

  IF EXISTS (
    SELECT 1 FROM darkmind.memory_metadata m
     WHERE m.id=v_metadata_id AND m.project_id=v_project_id AND m.embedding_status='READY'
       AND NOT EXISTS (
         SELECT 1 FROM darkmind.project_vectors v
          WHERE v.memory_metadata_id=m.id AND v.project_id=m.project_id
            AND v.embedding_model=m.embedding_model
            AND v.embedding_dimensions=m.embedding_dimensions
            AND v.content_hash=m.content_hash
       )
  ) THEN
    RAISE EXCEPTION 'READY memory metadata requires a matching project vector' USING ERRCODE='23514';
  END IF;

  IF TG_OP='UPDATE'
     AND (OLD.memory_metadata_id IS DISTINCT FROM NEW.memory_metadata_id OR OLD.project_id IS DISTINCT FROM NEW.project_id) THEN
    IF EXISTS (
      SELECT 1 FROM darkmind.memory_metadata m
       WHERE m.id=OLD.memory_metadata_id AND m.project_id=OLD.project_id AND m.embedding_status='READY'
         AND NOT EXISTS (
           SELECT 1 FROM darkmind.project_vectors v WHERE v.memory_metadata_id=m.id AND v.project_id=m.project_id
             AND v.embedding_model=m.embedding_model AND v.embedding_dimensions=m.embedding_dimensions AND v.content_hash=m.content_hash
         )
    ) THEN
      RAISE EXCEPTION 'updating vector link would orphan READY metadata' USING ERRCODE='23514';
    END IF;
  END IF;
  RETURN NULL;
END
$fn$;
ALTER FUNCTION darkmind.assert_project_vectors_metadata_consistency() OWNER TO darkmind_owner;
REVOKE ALL ON FUNCTION darkmind.assert_project_vectors_metadata_consistency() FROM PUBLIC;

CREATE CONSTRAINT TRIGGER trg_memory_metadata_vector_consistency
AFTER INSERT OR UPDATE OR DELETE ON darkmind.memory_metadata
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
EXECUTE FUNCTION darkmind.assert_memory_metadata_vector_consistency();
CREATE CONSTRAINT TRIGGER trg_project_vectors_metadata_consistency
AFTER INSERT OR UPDATE OR DELETE ON darkmind.project_vectors
DEFERRABLE INITIALLY DEFERRED FOR EACH ROW
EXECUTE FUNCTION darkmind.assert_project_vectors_metadata_consistency();

-- Revoke PostgreSQL's default PUBLIC EXECUTE on every application function after the full schema chain.
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA darkmind FROM PUBLIC;
