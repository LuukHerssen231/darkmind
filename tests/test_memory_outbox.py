import pytest
psycopg = pytest.importorskip("psycopg")


def _vector_literal(dimensions=1536):
    return "[" + ",".join(["0"] * dimensions) + "]"


def test_ready_memory_requires_matching_vector(worker_conn, seed_two_users):
    user_id, _, project_id, _ = seed_two_users
    from conftest import set_actor
    set_actor(worker_conn, user_id)
    metadata_id = worker_conn.execute(
        "INSERT INTO darkmind.memory_metadata(project_id,source_type,source_id,content_uri,content_hash,embedding_model,embedding_status) "
        "VALUES (%s,'test','source-1','artifact://source-1',%s,'test-embed-v1','PENDING') RETURNING id",
        (project_id, "a" * 64),
    ).fetchone()[0]
    worker_conn.execute(
        "INSERT INTO darkmind.project_vectors(memory_metadata_id,project_id,vector,embedding_model,embedding_dimensions,content_hash) "
        "VALUES (%s,%s,%s::extensions.vector,'test-embed-v1',1536,%s)",
        (metadata_id, project_id, _vector_literal(), "a" * 64),
    )
    worker_conn.execute("UPDATE darkmind.memory_metadata SET embedding_status='READY' WHERE id=%s", (metadata_id,))
    worker_conn.commit()
    set_actor(worker_conn, user_id)
    assert worker_conn.execute(
        "SELECT embedding_status FROM darkmind.memory_metadata WHERE id=%s", (metadata_id,)
    ).fetchone()[0] == "READY"


def test_outbox_event_key_is_generated_and_deduped(worker_conn, seed_two_users):
    user_id, _, project_id, _ = seed_two_users
    from conftest import set_actor
    import uuid
    set_actor(worker_conn, user_id)
    vector_id = uuid.uuid4()
    row = worker_conn.execute(
        "INSERT INTO darkmind.vector_sync_outbox(project_id,vector_point_id,operation,version) "
        "VALUES (%s,%s,'UPSERT',1) RETURNING event_key,status,next_retry_at,lease_generation",
        (project_id, vector_id),
    ).fetchone()
    assert row[0] is not None and row[1] == 'PENDING' and row[2] is not None and row[3] == 0
    with pytest.raises(psycopg.errors.UniqueViolation):
        worker_conn.execute(
            "INSERT INTO darkmind.vector_sync_outbox(project_id,vector_point_id,operation,version) "
            "VALUES (%s,%s,'UPSERT',1)",
            (project_id, vector_id),
        )
    worker_conn.rollback()


def test_ready_memory_rejects_mismatched_vector_hash(worker_conn, seed_two_users):
    user_id, _, project_id, _ = seed_two_users
    from conftest import set_actor
    set_actor(worker_conn, user_id)
    metadata_id = worker_conn.execute(
        "INSERT INTO darkmind.memory_metadata(project_id,source_type,source_id,content_uri,content_hash,embedding_model,embedding_status) "
        "VALUES (%s,'test','source-bad','artifact://source-bad',%s,'test-embed-v1','PENDING') RETURNING id",
        (project_id, "b" * 64),
    ).fetchone()[0]
    worker_conn.execute(
        "INSERT INTO darkmind.project_vectors(memory_metadata_id,project_id,vector,embedding_model,embedding_dimensions,content_hash) "
        "VALUES (%s,%s,%s::extensions.vector,'test-embed-v1',1536,%s)",
        (metadata_id, project_id, _vector_literal(), "c" * 64),
    )
    worker_conn.execute("UPDATE darkmind.memory_metadata SET embedding_status='READY' WHERE id=%s", (metadata_id,))
    with pytest.raises(psycopg.errors.CheckViolation):
        worker_conn.commit()
    worker_conn.rollback()


def test_outbox_processing_requires_live_lease(worker_conn, seed_two_users):
    user_id, _, project_id, _ = seed_two_users
    from conftest import set_actor
    import uuid
    set_actor(worker_conn, user_id)
    with pytest.raises(psycopg.errors.CheckViolation):
        worker_conn.execute(
            "INSERT INTO darkmind.vector_sync_outbox(project_id,vector_point_id,operation,version,status) "
            "VALUES (%s,%s,'UPSERT',2,'PROCESSING')",
            (project_id, uuid.uuid4()),
        )
    worker_conn.rollback()


def test_outbox_is_owned_by_darkmind_owner_and_worker_cannot_mutate_or_delete(worker_conn, db_admin, seed_two_users):
    owner = db_admin.execute(
        "SELECT pg_catalog.pg_get_userbyid(c.relowner) FROM pg_catalog.pg_class c WHERE c.oid='darkmind.vector_sync_outbox'::regclass"
    ).fetchone()[0]
    assert owner == 'darkmind_owner'
    user_id, _, project_id, _ = seed_two_users
    from conftest import set_actor
    import uuid
    set_actor(worker_conn, user_id)
    event_id = worker_conn.execute(
        "INSERT INTO darkmind.vector_sync_outbox(project_id,vector_point_id,operation,version) "
        "VALUES (%s,%s,'UPSERT',9) RETURNING id", (project_id, uuid.uuid4())
    ).fetchone()[0]
    worker_conn.commit()
    set_actor(worker_conn, user_id)
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        worker_conn.execute("UPDATE darkmind.vector_sync_outbox SET status='COMPLETED' WHERE id=%s", (event_id,))
    worker_conn.rollback()
    set_actor(worker_conn, user_id)
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        worker_conn.execute("DELETE FROM darkmind.vector_sync_outbox WHERE id=%s", (event_id,))
    worker_conn.rollback()
