import os
import time
import uuid
import hmac
import hashlib

import pytest

ADMIN = os.environ.get("DARKMIND_ADMIN_DSN")
APP = os.environ.get("DARKMIND_APP_DSN")
WORKER = os.environ.get("DARKMIND_WORKER_DSN")
PROVISIONER = os.environ.get("DARKMIND_PROVISIONER_DSN")
KEY = bytes.fromhex(os.environ.get("DARKMIND_TEST_HMAC_KEY", "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"))
KEY_ID = "test-v1"


def token(user_id, session_user, ttl=300):
    exp = int(time.time()) + ttl
    message = f"{KEY_ID}|{user_id}|{exp}|{session_user}".encode()
    sig = hmac.new(KEY, message, hashlib.sha256).hexdigest()
    return f"{KEY_ID}:{user_id}:{exp}:{sig}"


@pytest.fixture
def db_admin():
    psycopg = pytest.importorskip("psycopg")
    if not ADMIN: pytest.skip("DARKMIND_ADMIN_DSN is not configured")
    with psycopg.connect(ADMIN) as conn:
        yield conn


@pytest.fixture
def seed_two_users(db_admin):
    db_admin.execute(
        "INSERT INTO darkmind.identity_context_keys(key_id,secret) VALUES (%s,%s) "
        "ON CONFLICT(key_id) DO UPDATE SET secret=excluded.secret,enabled=true,not_before=now(),not_after=NULL",
        (KEY_ID, KEY),
    )
    u1, u2, p1, p2 = [uuid.uuid4() for _ in range(4)]
    db_admin.execute(
        "INSERT INTO darkmind.users(id,email) VALUES (%s,%s),(%s,%s)",
        (u1, f"{u1}@test.invalid", u2, f"{u2}@test.invalid"),
    )
    db_admin.execute(
        "INSERT INTO darkmind.projects(id,owner_id,name) VALUES (%s,%s,'A'),(%s,%s,'B')",
        (p1, u1, p2, u2),
    )
    db_admin.commit()
    return u1, u2, p1, p2


@pytest.fixture
def app_conn():
    psycopg = pytest.importorskip("psycopg")
    if not APP: pytest.skip("DARKMIND_APP_DSN is not configured")
    with psycopg.connect(APP) as conn:
        yield conn


@pytest.fixture
def worker_conn():
    psycopg = pytest.importorskip("psycopg")
    if not WORKER: pytest.skip("DARKMIND_WORKER_DSN is not configured")
    with psycopg.connect(WORKER) as conn:
        yield conn



def set_actor(conn, user_id):
    session_user = conn.execute("SELECT session_user").fetchone()[0]
    signed_context = token(user_id, session_user=session_user)
    conn.execute("SELECT set_config('darkmind.actor_context',%s,true)", (signed_context,))


@pytest.fixture
def provisioner_conn():
    psycopg = pytest.importorskip("psycopg")
    if not PROVISIONER: pytest.skip("DARKMIND_PROVISIONER_DSN is not configured")
    with psycopg.connect(PROVISIONER) as conn:
        yield conn
