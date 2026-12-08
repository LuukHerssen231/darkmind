import uuid
import pytest
psycopg = pytest.importorskip("psycopg")

def test_provisioner_can_only_create_user_rows(provisioner_conn, db_admin):
    email=f"provisioned-{uuid.uuid4()}@test.invalid"
    user_id=provisioner_conn.execute("SELECT darkmind.provision_user(%s)",(email,)).fetchone()[0]
    assert user_id is not None
    provisioner_conn.commit()
    assert db_admin.execute("SELECT count(*) FROM darkmind.users WHERE id=%s",(user_id,)).fetchone()[0] == 1
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        provisioner_conn.execute("SELECT * FROM darkmind.users")
    provisioner_conn.rollback()
