import os
import re
import psycopg

DSN=os.environ.get("DARKMIND_IDENTITY_PROVISION_DSN")
KEY_ID=os.environ.get("DARKMIND_ACTOR_KEY_ID", "v1")
KEY_HEX=os.environ.get("DARKMIND_ACTOR_HMAC_KEY_HEX")
if not DSN or not KEY_HEX:
    raise SystemExit("Set DARKMIND_IDENTITY_PROVISION_DSN (a login member of darkmind_identity_provisioner) and DARKMIND_ACTOR_HMAC_KEY_HEX via secret manager environment injection.")
if not re.fullmatch(r"[A-Za-z0-9_-]{1,32}", KEY_ID):
    raise SystemExit("DARKMIND_ACTOR_KEY_ID must match [A-Za-z0-9_-]{1,32}")
try:
    secret=bytes.fromhex(KEY_HEX)
except ValueError as exc:
    raise SystemExit("DARKMIND_ACTOR_HMAC_KEY_HEX must be valid hex") from exc
if len(secret) < 32:
    raise SystemExit("Actor HMAC key must contain at least 32 bytes")
with psycopg.connect(DSN) as conn:
    conn.execute("INSERT INTO darkmind.identity_context_keys(key_id,secret) VALUES (%s,%s)",(KEY_ID,secret))
print(f"Provisioned identity verification key id={KEY_ID}; secret value was not printed.")
