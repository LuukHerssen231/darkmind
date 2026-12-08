import os
import sys
import psycopg

DSN = os.environ.get("DARKMIND_PROVISIONER_DSN")
if not DSN:
    raise SystemExit("Set DARKMIND_PROVISIONER_DSN; this principal can execute only darkmind.provision_user().")
if len(sys.argv) != 2:
    raise SystemExit("Usage: python scripts/provision_user.py user@example.com")
email = sys.argv[1]
with psycopg.connect(DSN) as conn:
    user_id = conn.execute("SELECT darkmind.provision_user(%s)", (email,)).fetchone()[0]
print(user_id)
