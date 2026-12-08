-- Canonical task, operation, attempt, reconciliation and audit lifecycle.
-- All SECURITY DEFINER functions have a fixed search_path and a NOLOGIN owner.


CREATE OR REPLACE FUNCTION darkmind.provision_user(p_email text)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
DECLARE v_user_id uuid := gen_random_uuid();
BEGIN
  IF p_email IS NULL OR length(btrim(p_email))=0 OR length(p_email)>320 THEN
    RAISE EXCEPTION 'valid email is required' USING ERRCODE='22023';
  END IF;
  INSERT INTO darkmind.users(id,email) VALUES (v_user_id,lower(btrim(p_email)));
  RETURN v_user_id;
END
$fn$;
GRANT CREATE ON SCHEMA darkmind TO darkmind_provision_owner;
ALTER FUNCTION darkmind.provision_user(text) OWNER TO darkmind_provision_owner;
REVOKE CREATE ON SCHEMA darkmind FROM darkmind_provision_owner;
REVOKE ALL ON FUNCTION darkmind.provision_user(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.provision_user(text) TO darkmind_provisioner;

CREATE OR REPLACE FUNCTION darkmind.enforce_task_state_transition()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $fn$
DECLARE allowed boolean := false;
BEGIN
  IF TG_OP='INSERT' THEN
    IF NEW.status <> 'PENDING' OR NEW.cancel_requested OR NEW.started_at IS NOT NULL OR NEW.finished_at IS NOT NULL THEN
      RAISE EXCEPTION 'new task must start clean in PENDING' USING ERRCODE='23514';
    END IF;
    RETURN NEW;
  END IF;
  IF NEW.status = OLD.status THEN RETURN NEW; END IF;
  allowed := CASE OLD.status
    WHEN 'PENDING' THEN NEW.status IN ('ANALYZING','FAILED','CANCELLING')
    WHEN 'ANALYZING' THEN NEW.status IN ('PLANNING','FAILED','CANCELLING')
    WHEN 'PLANNING' THEN NEW.status IN ('DECOMPOSING','FAILED','CANCELLING')
    WHEN 'DECOMPOSING' THEN NEW.status IN ('ROUTING','FAILED','CANCELLING')
    WHEN 'ROUTING' THEN NEW.status IN ('IN_PROGRESS','FAILED','CANCELLING')
    WHEN 'IN_PROGRESS' THEN NEW.status IN ('REVIEWING','FAILED','CANCELLING')
    WHEN 'REVIEWING' THEN NEW.status IN ('SUCCEEDED','FAILED','CANCELLING')
    WHEN 'CANCELLING' THEN NEW.status='CANCELLED'
    ELSE false
  END;
  IF NOT allowed THEN RAISE EXCEPTION 'invalid task transition % -> %', OLD.status, NEW.status USING ERRCODE='23514'; END IF;
  IF OLD.started_at IS NULL AND NEW.status IN ('ANALYZING','PLANNING','DECOMPOSING','ROUTING','IN_PROGRESS','REVIEWING') THEN
    NEW.started_at := clock_timestamp();
  END IF;
  IF NEW.status IN ('SUCCEEDED','FAILED','CANCELLED') AND NEW.finished_at IS NULL THEN NEW.finished_at := clock_timestamp(); END IF;
  RETURN NEW;
END
$fn$;
ALTER FUNCTION darkmind.enforce_task_state_transition() OWNER TO darkmind_owner;
REVOKE ALL ON FUNCTION darkmind.enforce_task_state_transition() FROM PUBLIC;

CREATE OR REPLACE FUNCTION darkmind.enforce_task_step_state_transition()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $fn$
DECLARE allowed boolean := false;
BEGIN
  IF TG_OP='INSERT' THEN
    IF NEW.status <> 'PENDING' OR NEW.started_at IS NOT NULL OR NEW.finished_at IS NOT NULL THEN
      RAISE EXCEPTION 'new task step must start clean in PENDING' USING ERRCODE='23514';
    END IF;
    RETURN NEW;
  END IF;
  IF NEW.status = OLD.status THEN RETURN NEW; END IF;
  allowed := CASE OLD.status
    WHEN 'PENDING' THEN NEW.status IN ('RUNNING','FAILED','CANCELLED')
    WHEN 'RUNNING' THEN NEW.status IN ('WAITING_TOOL','WAITING_MODEL','WAITING_USER_CONFIRMATION','RETRYING','WAITING_RECONCILIATION','RECONCILIATION_NEEDED','COMPLETED','PARTIAL','FAILED','CANCELLED')
    WHEN 'WAITING_TOOL' THEN NEW.status IN ('RUNNING','RETRYING','WAITING_RECONCILIATION','RECONCILIATION_NEEDED','FAILED','CANCELLED')
    WHEN 'WAITING_MODEL' THEN NEW.status IN ('RUNNING','RETRYING','FAILED','CANCELLED')
    WHEN 'WAITING_USER_CONFIRMATION' THEN NEW.status IN ('RUNNING','FAILED','CANCELLED')
    WHEN 'RETRYING' THEN NEW.status IN ('RUNNING','FAILED','CANCELLED')
    WHEN 'WAITING_RECONCILIATION' THEN NEW.status IN ('RECONCILIATION_NEEDED','COMPLETED','PARTIAL','FAILED','CANCELLED')
    WHEN 'RECONCILIATION_NEEDED' THEN NEW.status IN ('WAITING_RECONCILIATION','COMPLETED','PARTIAL','FAILED','CANCELLED')
    ELSE false
  END;
  IF NOT allowed THEN RAISE EXCEPTION 'invalid task step transition % -> %', OLD.status, NEW.status USING ERRCODE='23514'; END IF;
  IF OLD.started_at IS NULL AND NEW.status='RUNNING' THEN NEW.started_at := clock_timestamp(); END IF;
  IF NEW.status IN ('COMPLETED','PARTIAL','FAILED','CANCELLED') AND NEW.finished_at IS NULL THEN NEW.finished_at := clock_timestamp(); END IF;
  RETURN NEW;
END
$fn$;
ALTER FUNCTION darkmind.enforce_task_step_state_transition() OWNER TO darkmind_owner;
REVOKE ALL ON FUNCTION darkmind.enforce_task_step_state_transition() FROM PUBLIC;

CREATE TRIGGER trg_tasks_state_transition
BEFORE INSERT OR UPDATE OF status ON darkmind.tasks
FOR EACH ROW EXECUTE FUNCTION darkmind.enforce_task_state_transition();
CREATE TRIGGER trg_task_steps_state_transition
BEFORE INSERT OR UPDATE OF status ON darkmind.task_steps
FOR EACH ROW EXECUTE FUNCTION darkmind.enforce_task_step_state_transition();

CREATE OR REPLACE FUNCTION darkmind.register_operation(
  p_project_id uuid,
  p_task_id uuid,
  p_task_step_id uuid,
  p_idempotency_key char(64),
  p_request_fingerprint char(64),
  p_tool_name text,
  p_tool_version text,
  p_tool_schema_version text
) RETURNS TABLE(operation_id uuid, replayed boolean, operation_status text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
DECLARE v_operation_id uuid; v_existing_fingerprint char(64); v_status text;
BEGIN
  IF p_idempotency_key IS NULL OR p_idempotency_key !~ '^[0-9a-f]{64}$'
     OR p_request_fingerprint IS NULL OR p_request_fingerprint !~ '^[0-9a-f]{64}$'
     OR p_tool_name IS NULL OR length(btrim(p_tool_name))=0
     OR p_tool_version IS NULL OR length(btrim(p_tool_version))=0
     OR p_tool_schema_version IS NULL OR length(btrim(p_tool_schema_version))=0 THEN
    RAISE EXCEPTION 'invalid operation registration input' USING ERRCODE='22023';
  END IF;

  INSERT INTO darkmind.operations(project_id,task_id,task_step_id,caller_idempotency_key,
    request_fingerprint,tool_name,tool_version,tool_schema_version,status)
  VALUES (p_project_id,p_task_id,p_task_step_id,p_idempotency_key,p_request_fingerprint,p_tool_name,p_tool_version,p_tool_schema_version,'CREATED')
  ON CONFLICT (project_id,caller_idempotency_key) DO NOTHING
  RETURNING darkmind.operations.operation_id INTO v_operation_id;

  IF v_operation_id IS NULL THEN
    SELECT o.operation_id,o.request_fingerprint,o.status
      INTO v_operation_id,v_existing_fingerprint,v_status
      FROM darkmind.operations o
      JOIN darkmind.idempotency_keys k ON k.operation_id=o.operation_id AND k.project_id=o.project_id
     WHERE o.project_id=p_project_id AND o.caller_idempotency_key=p_idempotency_key
     FOR UPDATE OF o;
    IF NOT FOUND THEN RAISE EXCEPTION 'idempotency registry inconsistency' USING ERRCODE='23514'; END IF;
    IF v_existing_fingerprint <> p_request_fingerprint THEN
      RAISE EXCEPTION 'idempotency key reused with different request fingerprint' USING ERRCODE='23505';
    END IF;
    UPDATE darkmind.idempotency_keys SET last_used_at=clock_timestamp()
     WHERE project_id=p_project_id AND idempotency_key=p_idempotency_key;
    RETURN QUERY SELECT v_operation_id,true,v_status;
    RETURN;
  END IF;

  INSERT INTO darkmind.idempotency_keys(project_id,idempotency_key,operation_id,request_fingerprint)
  VALUES (p_project_id,p_idempotency_key,v_operation_id,p_request_fingerprint);
  UPDATE darkmind.operations SET status='REGISTERED',updated_at=clock_timestamp()
   WHERE darkmind.operations.operation_id=v_operation_id AND status='CREATED';
  RETURN QUERY SELECT v_operation_id,false,'REGISTERED'::text;
END
$fn$;
ALTER FUNCTION darkmind.register_operation(uuid,uuid,uuid,char,char,text,text,text) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.register_operation(uuid,uuid,uuid,char,char,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.register_operation(uuid,uuid,uuid,char,char,text,text,text) TO darkmind_app,darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.claim_operation(
  p_operation_id uuid,
  p_worker_id text,
  p_lease_seconds integer DEFAULT 300
) RETURNS TABLE(attempt_id uuid, attempt_number integer, fencing_token bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
DECLARE v_op darkmind.operations%ROWTYPE; v_attempt_id uuid; v_number integer; v_token bigint;
BEGIN
  IF p_worker_id IS NULL OR length(btrim(p_worker_id))=0 OR p_lease_seconds NOT BETWEEN 1 AND 86400 THEN
    RAISE EXCEPTION 'invalid worker or lease' USING ERRCODE='22023';
  END IF;
  SELECT * INTO v_op FROM darkmind.operations o
   WHERE o.operation_id=p_operation_id AND o.status='REGISTERED'
     AND o.next_retry_at<=clock_timestamp() AND o.attempt_number<o.max_attempts
   FOR UPDATE SKIP LOCKED;
  IF NOT FOUND THEN RETURN; END IF;
  v_number := v_op.attempt_number + 1;
  v_token := v_op.fencing_token + 1;

  -- Insert the attempt first; the operation's RUNNING CHECK requires a non-NULL current_attempt_id.
  -- The composite FK is DEFERRABLE INITIALLY DEFERRED, so both writes commit atomically.
  INSERT INTO darkmind.operation_attempts(operation_id,attempt_number,status,worker_id,fencing_token)
  VALUES (p_operation_id,v_number,'RUNNING',p_worker_id,v_token)
  RETURNING darkmind.operation_attempts.attempt_id INTO v_attempt_id;

  UPDATE darkmind.operations SET status='RUNNING',attempt_number=v_number,fencing_token=v_token,
    current_attempt_id=v_attempt_id,lease_owner=p_worker_id,
    lease_expires_at=clock_timestamp()+make_interval(secs=>p_lease_seconds),
    lease_duration_sec=p_lease_seconds,finished_at=NULL,updated_at=clock_timestamp()
   WHERE darkmind.operations.operation_id=p_operation_id AND status='REGISTERED';
  IF NOT FOUND THEN RAISE EXCEPTION 'operation state changed during claim' USING ERRCODE='40001'; END IF;
  RETURN QUERY SELECT v_attempt_id,v_number,v_token;
END
$fn$;
ALTER FUNCTION darkmind.claim_operation(uuid,text,integer) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.claim_operation(uuid,text,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.claim_operation(uuid,text,integer) TO darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.heartbeat_operation(
  p_operation_id uuid,p_attempt_id uuid,p_worker_id text,p_fencing_token bigint,p_lease_seconds integer DEFAULT 300
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
BEGIN
  IF p_lease_seconds NOT BETWEEN 1 AND 86400 THEN RAISE EXCEPTION 'invalid lease duration' USING ERRCODE='22023'; END IF;
  UPDATE darkmind.operations SET lease_expires_at=clock_timestamp()+make_interval(secs=>p_lease_seconds),
    lease_duration_sec=p_lease_seconds,updated_at=clock_timestamp()
   WHERE operation_id=p_operation_id AND current_attempt_id=p_attempt_id AND lease_owner=p_worker_id
     AND fencing_token=p_fencing_token AND status='RUNNING' AND lease_expires_at>clock_timestamp();
  IF NOT FOUND THEN RETURN false; END IF;
  UPDATE darkmind.operation_attempts SET heartbeat_at=clock_timestamp()
   WHERE operation_id=p_operation_id AND attempt_id=p_attempt_id AND worker_id=p_worker_id
     AND fencing_token=p_fencing_token AND status='RUNNING';
  IF NOT FOUND THEN RAISE EXCEPTION 'operation/attempt lease mismatch' USING ERRCODE='23514'; END IF;
  RETURN true;
END
$fn$;
ALTER FUNCTION darkmind.heartbeat_operation(uuid,uuid,text,bigint,integer) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.heartbeat_operation(uuid,uuid,text,bigint,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.heartbeat_operation(uuid,uuid,text,bigint,integer) TO darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.finalize_operation(
  p_operation_id uuid,p_attempt_id uuid,p_worker_id text,p_fencing_token bigint,
  p_outcome text,p_result jsonb DEFAULT NULL,p_error jsonb DEFAULT NULL,p_cancel_confirmed boolean DEFAULT false
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
BEGIN
  IF p_outcome IS NULL OR p_outcome NOT IN ('SUCCEEDED','FAILED','TIMEOUT','CANCELLED') THEN
    RAISE EXCEPTION 'invalid operation outcome' USING ERRCODE='22023';
  END IF;
  IF p_outcome='CANCELLED' AND NOT p_cancel_confirmed THEN
    RAISE EXCEPTION 'cancellation requires provider confirmation' USING ERRCODE='23514';
  END IF;
  UPDATE darkmind.operations SET status=p_outcome,result_json=p_result,error_info=p_error,
    cancellation_confirmed=CASE WHEN p_outcome='CANCELLED' THEN true ELSE cancellation_confirmed END,
    cancelled_at=CASE WHEN p_outcome='CANCELLED' THEN clock_timestamp() ELSE cancelled_at END,
    lease_owner=NULL,lease_expires_at=NULL,finished_at=clock_timestamp(),updated_at=clock_timestamp()
   WHERE operation_id=p_operation_id AND current_attempt_id=p_attempt_id AND lease_owner=p_worker_id
     AND fencing_token=p_fencing_token AND status='RUNNING' AND lease_expires_at>clock_timestamp();
  IF NOT FOUND THEN RETURN false; END IF;
  UPDATE darkmind.operation_attempts SET status=p_outcome,result_json=p_result,error_info=p_error,finished_at=clock_timestamp()
   WHERE operation_id=p_operation_id AND attempt_id=p_attempt_id AND worker_id=p_worker_id
     AND fencing_token=p_fencing_token AND status='RUNNING';
  IF NOT FOUND THEN RAISE EXCEPTION 'operation/attempt finalization mismatch' USING ERRCODE='23514'; END IF;
  RETURN true;
END
$fn$;
ALTER FUNCTION darkmind.finalize_operation(uuid,uuid,text,bigint,text,jsonb,jsonb,boolean) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.finalize_operation(uuid,uuid,text,bigint,text,jsonb,jsonb,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.finalize_operation(uuid,uuid,text,bigint,text,jsonb,jsonb,boolean) TO darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.requeue_operation(p_operation_id uuid,p_retryable boolean)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
DECLARE v_op darkmind.operations%ROWTYPE; v_delay integer;
BEGIN
  IF NOT p_retryable THEN RETURN false; END IF;
  SELECT * INTO v_op FROM darkmind.operations WHERE operation_id=p_operation_id FOR UPDATE;
  IF NOT FOUND OR v_op.status NOT IN ('FAILED','TIMEOUT') OR v_op.attempt_number>=v_op.max_attempts THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM darkmind.reconciliations WHERE operation_id=p_operation_id AND status IN ('PENDING','PROCESSING')) THEN RETURN false; END IF;
  v_delay := LEAST(3600, power(2,GREATEST(0,v_op.attempt_number-1))::integer);
  UPDATE darkmind.operations SET status='REGISTERED',current_attempt_id=NULL,lease_owner=NULL,lease_expires_at=NULL,
    next_retry_at=clock_timestamp()+make_interval(secs=>v_delay),finished_at=NULL,updated_at=clock_timestamp()
   WHERE operation_id=p_operation_id;
  RETURN true;
END
$fn$;
ALTER FUNCTION darkmind.requeue_operation(uuid,boolean) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.requeue_operation(uuid,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.requeue_operation(uuid,boolean) TO darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.watchdog_expired_operations(p_limit integer DEFAULT 100)
RETURNS TABLE(operation_id uuid,attempt_id uuid,previous_worker_id text,previous_fencing_token bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
DECLARE v_op darkmind.operations%ROWTYPE;
BEGIN
  IF p_limit NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'invalid watchdog limit' USING ERRCODE='22023'; END IF;
  FOR v_op IN
    SELECT * FROM darkmind.operations o
     WHERE o.status='RUNNING' AND o.lease_expires_at<=clock_timestamp()
     ORDER BY o.lease_expires_at
     LIMIT p_limit
     FOR UPDATE SKIP LOCKED
  LOOP
    -- Preserve old lease owner/current attempt/token before clearing the operation lease.
    UPDATE darkmind.operation_attempts oa SET status='UNKNOWN',finished_at=clock_timestamp(),
      error_info=coalesce(oa.error_info,'{}'::jsonb)||jsonb_build_object('reason','WORKER_LEASE_EXPIRED','worker_id',v_op.lease_owner)
     WHERE oa.operation_id=v_op.operation_id AND oa.attempt_id=v_op.current_attempt_id
       AND oa.status='RUNNING' AND oa.fencing_token=v_op.fencing_token;
    IF NOT FOUND THEN RAISE EXCEPTION 'expired operation has no matching RUNNING attempt' USING ERRCODE='23514'; END IF;
    UPDATE darkmind.operations o SET status='RECONCILIATION_REQUIRED',lease_owner=NULL,lease_expires_at=NULL,
      updated_at=clock_timestamp() WHERE o.operation_id=v_op.operation_id AND o.status='RUNNING';
    IF NOT FOUND THEN RAISE EXCEPTION 'operation changed during watchdog transaction' USING ERRCODE='40001'; END IF;
    INSERT INTO darkmind.reconciliations(operation_id,attempt_id,method,external_ref)
    VALUES (v_op.operation_id,v_op.current_attempt_id,
      CASE WHEN v_op.external_ref IS NULL THEN 'STATUS_POLL' ELSE 'EXTERNAL_REF_LOOKUP' END,v_op.external_ref);
    operation_id:=v_op.operation_id;
    attempt_id:=v_op.current_attempt_id;
    previous_worker_id:=v_op.lease_owner;
    previous_fencing_token:=v_op.fencing_token;
    RETURN NEXT;
  END LOOP;
END
$fn$;
ALTER FUNCTION darkmind.watchdog_expired_operations(integer) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.watchdog_expired_operations(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.watchdog_expired_operations(integer) TO darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.claim_reconciliation(p_worker_id text,p_lease_seconds integer DEFAULT 300)
RETURNS TABLE(reconciliation_id uuid,operation_id uuid,attempt_id uuid,method text,external_ref text,attempt_number integer,lease_generation bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
DECLARE v_rec darkmind.reconciliations%ROWTYPE;
BEGIN
  IF p_worker_id IS NULL OR length(btrim(p_worker_id))=0 OR p_lease_seconds NOT BETWEEN 1 AND 3600 THEN
    RAISE EXCEPTION 'invalid reconciliation worker or lease' USING ERRCODE='22023';
  END IF;
  SELECT * INTO v_rec FROM darkmind.reconciliations r
   WHERE r.status='PENDING' OR (r.status='PROCESSING' AND r.lease_expires_at<clock_timestamp())
   ORDER BY r.started_at LIMIT 1 FOR UPDATE SKIP LOCKED;
  IF NOT FOUND THEN RETURN; END IF;
  IF v_rec.attempts>=v_rec.max_attempts THEN
    UPDATE darkmind.reconciliations r SET status='ESCALATED',lease_owner=NULL,lease_expires_at=NULL,
      finished_at=clock_timestamp(),updated_at=clock_timestamp(),
      evidence_json=coalesce(r.evidence_json,'{}'::jsonb)||jsonb_build_object('reason','MAX_RECONCILIATION_ATTEMPTS')
     WHERE r.reconciliation_id=v_rec.reconciliation_id;
    UPDATE darkmind.operations o SET status='ESCALATED_TO_USER',finished_at=clock_timestamp(),updated_at=clock_timestamp(),
      error_info=coalesce(o.error_info,'{}'::jsonb)||jsonb_build_object('reason','MAX_RECONCILIATION_ATTEMPTS')
     WHERE o.operation_id=v_rec.operation_id AND o.status='RECONCILIATION_REQUIRED';
    IF NOT FOUND THEN RAISE EXCEPTION 'operation is not awaiting reconciliation' USING ERRCODE='23514'; END IF;
    RETURN;
  END IF;
  UPDATE darkmind.reconciliations r SET status='PROCESSING',attempts=r.attempts+1,lease_owner=p_worker_id,
    lease_generation=r.lease_generation+1,lease_expires_at=clock_timestamp()+make_interval(secs=>p_lease_seconds),updated_at=clock_timestamp()
   WHERE r.reconciliation_id=v_rec.reconciliation_id
   RETURNING r.attempts,r.lease_generation
     INTO v_rec.attempts,v_rec.lease_generation;
  RETURN QUERY SELECT v_rec.reconciliation_id,v_rec.operation_id,v_rec.attempt_id,v_rec.method,v_rec.external_ref,v_rec.attempts,v_rec.lease_generation;
END
$fn$;
ALTER FUNCTION darkmind.claim_reconciliation(text,integer) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.claim_reconciliation(text,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.claim_reconciliation(text,integer) TO darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.resolve_reconciliation(
  p_reconciliation_id uuid,p_worker_id text,p_lease_generation bigint,p_outcome text,p_evidence jsonb,p_result jsonb DEFAULT NULL
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
DECLARE v_rec darkmind.reconciliations%ROWTYPE;
BEGIN
  IF p_outcome IS NULL OR p_outcome NOT IN ('SUCCEEDED','FAILED','TIMEOUT','ESCALATED') THEN
    RAISE EXCEPTION 'invalid reconciliation outcome' USING ERRCODE='22023';
  END IF;
  IF p_outcome IN ('SUCCEEDED','FAILED') AND (p_evidence IS NULL OR p_evidence='{}'::jsonb) THEN
    RAISE EXCEPTION 'evidence required for a definitive reconciliation result' USING ERRCODE='22023';
  END IF;
  SELECT * INTO v_rec FROM darkmind.reconciliations r
   WHERE r.reconciliation_id=p_reconciliation_id AND r.status='PROCESSING'
     AND r.lease_owner=p_worker_id AND r.lease_generation=p_lease_generation AND r.lease_expires_at>clock_timestamp()
   FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  PERFORM 1 FROM darkmind.operations o WHERE o.operation_id=v_rec.operation_id AND o.status='RECONCILIATION_REQUIRED' FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;

  UPDATE darkmind.reconciliations SET status=p_outcome,evidence_json=p_evidence,
    lease_owner=NULL,lease_expires_at=NULL,finished_at=clock_timestamp(),updated_at=clock_timestamp()
   WHERE reconciliation_id=p_reconciliation_id;
  IF p_outcome IN ('SUCCEEDED','FAILED') THEN
    UPDATE darkmind.operation_attempts SET status=p_outcome,
      result_json=CASE WHEN p_outcome='SUCCEEDED' THEN p_result ELSE result_json END,
      error_info=CASE WHEN p_outcome='FAILED' THEN p_evidence ELSE NULL END,
      finished_at=clock_timestamp()
     WHERE operation_id=v_rec.operation_id AND attempt_id=v_rec.attempt_id AND status='UNKNOWN';
    IF NOT FOUND THEN RAISE EXCEPTION 'reconciliation attempt is not UNKNOWN' USING ERRCODE='23514'; END IF;
    UPDATE darkmind.operations SET status=p_outcome,
      result_json=CASE WHEN p_outcome='SUCCEEDED' THEN p_result ELSE result_json END,
      error_info=CASE WHEN p_outcome='FAILED' THEN p_evidence ELSE NULL END,
      finished_at=clock_timestamp(),updated_at=clock_timestamp()
     WHERE operation_id=v_rec.operation_id AND status='RECONCILIATION_REQUIRED';
  ELSE
    UPDATE darkmind.operations SET status='ESCALATED_TO_USER',error_info=coalesce(p_evidence,'{}'::jsonb),
      finished_at=clock_timestamp(),updated_at=clock_timestamp()
     WHERE operation_id=v_rec.operation_id AND status='RECONCILIATION_REQUIRED';
  END IF;
  IF NOT FOUND THEN RAISE EXCEPTION 'operation reconciliation state changed unexpectedly' USING ERRCODE='23514'; END IF;
  RETURN true;
END
$fn$;
ALTER FUNCTION darkmind.resolve_reconciliation(uuid,text,bigint,text,jsonb,jsonb) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.resolve_reconciliation(uuid,text,bigint,text,jsonb,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.resolve_reconciliation(uuid,text,bigint,text,jsonb,jsonb) TO darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.request_task_cancellation(p_task_id uuid,p_reason text DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
DECLARE v_status text;
BEGIN
  SELECT status INTO v_status FROM darkmind.tasks WHERE id=p_task_id FOR UPDATE;
  IF NOT FOUND OR v_status IN ('SUCCEEDED','FAILED','CANCELLED') THEN RETURN false; END IF;
  IF v_status<>'CANCELLING' THEN
    UPDATE darkmind.tasks SET status='CANCELLING',cancel_requested=true,cancel_reason=p_reason,updated_at=clock_timestamp()
     WHERE id=p_task_id;
  END IF;
  RETURN true;
END
$fn$;
ALTER FUNCTION darkmind.request_task_cancellation(uuid,text) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.request_task_cancellation(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.request_task_cancellation(uuid,text) TO darkmind_app,darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.request_operation_cancellation(p_operation_id uuid,p_reason text DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
DECLARE v_op darkmind.operations%ROWTYPE;
BEGIN
  SELECT * INTO v_op FROM darkmind.operations WHERE operation_id=p_operation_id FOR UPDATE;
  IF NOT FOUND OR v_op.status IN ('SUCCEEDED','FAILED','TIMEOUT','CANCELLED','ESCALATED_TO_USER') THEN RETURN false; END IF;
  IF v_op.status IN ('CREATED','REGISTERED') THEN
    UPDATE darkmind.operations SET status='CANCELLED',cancel_requested=true,cancellation_confirmed=true,
      cancellation_reason=p_reason,cancelled_at=clock_timestamp(),finished_at=clock_timestamp(),updated_at=clock_timestamp()
     WHERE operation_id=p_operation_id;
  ELSIF v_op.status='RUNNING' THEN
    UPDATE darkmind.operations SET cancel_requested=true,cancellation_reason=p_reason,updated_at=clock_timestamp()
     WHERE operation_id=p_operation_id;
  ELSE
    RETURN false;
  END IF;
  RETURN true;
END
$fn$;
ALTER FUNCTION darkmind.request_operation_cancellation(uuid,text) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.request_operation_cancellation(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.request_operation_cancellation(uuid,text) TO darkmind_app,darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.write_audit_event(
  p_project_id uuid,p_action text,p_resource_type text DEFAULT NULL,p_resource_id text DEFAULT NULL,
  p_params jsonb DEFAULT NULL,p_result text DEFAULT NULL,p_request_id text DEFAULT NULL
) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $fn$
DECLARE v_user_id uuid; v_id bigint;
BEGIN
  v_user_id:=darkmind.current_user_id();
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'signed actor context required' USING ERRCODE='42501'; END IF;
  IF p_action IS NULL OR length(btrim(p_action))=0 THEN RAISE EXCEPTION 'audit action required' USING ERRCODE='22023'; END IF;
  IF p_project_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM darkmind.projects p WHERE p.id=p_project_id AND p.owner_id=v_user_id) THEN
    RAISE EXCEPTION 'audit project access denied' USING ERRCODE='42501';
  END IF;
  INSERT INTO darkmind.audit_log(user_id,project_id,action,resource_type,resource_id,request_id,params_json,result)
  VALUES (v_user_id,p_project_id,p_action,p_resource_type,p_resource_id,p_request_id,p_params,p_result)
  RETURNING id INTO v_id;
  RETURN v_id;
END
$fn$;
ALTER FUNCTION darkmind.write_audit_event(uuid,text,text,text,jsonb,text,text) OWNER TO darkmind_function_owner;
REVOKE ALL ON FUNCTION darkmind.write_audit_event(uuid,text,text,text,jsonb,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION darkmind.write_audit_event(uuid,text,text,text,jsonb,text,text) TO darkmind_app,darkmind_worker;

CREATE OR REPLACE FUNCTION darkmind.reject_audit_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $fn$
BEGIN
  RAISE EXCEPTION 'audit_log is append-only' USING ERRCODE='55000';
END
$fn$;
ALTER FUNCTION darkmind.reject_audit_mutation() OWNER TO darkmind_owner;
REVOKE ALL ON FUNCTION darkmind.reject_audit_mutation() FROM PUBLIC;
CREATE TRIGGER trg_audit_log_immutable BEFORE UPDATE OR DELETE ON darkmind.audit_log
FOR EACH ROW EXECUTE FUNCTION darkmind.reject_audit_mutation();

-- The lifecycle owner no longer needs schema CREATE after all functions have been assigned.
REVOKE CREATE ON SCHEMA darkmind FROM darkmind_function_owner;
