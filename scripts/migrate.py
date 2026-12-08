from __future__ import annotations
import hashlib
import os
from pathlib import Path
import psycopg

ROOT = Path(__file__).resolve().parents[1]
MIGRATIONS = ROOT / "migrations"
DSN = os.environ.get("DARKMIND_MIGRATION_DSN") or os.environ.get("DATABASE_URL")
if not DSN:
    raise SystemExit("Set DARKMIND_MIGRATION_DSN to a PostgreSQL migration principal with CREATEROLE, CREATE on the database and required extension-install privileges.")

LOCK_A, LOCK_B = 824600271, 1
with psycopg.connect(DSN, autocommit=True) as conn:
    conn.execute("SELECT pg_advisory_lock(%s,%s)", (LOCK_A, LOCK_B))
    try:
        conn.execute("CREATE SCHEMA IF NOT EXISTS darkmind_meta AUTHORIZATION CURRENT_USER")
        conn.execute("REVOKE ALL ON SCHEMA darkmind_meta FROM PUBLIC")
        conn.execute("CREATE TABLE IF NOT EXISTS darkmind_meta.schema_migrations (version text PRIMARY KEY, checksum_sha256 text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())")
        conn.execute("REVOKE ALL ON ALL TABLES IN SCHEMA darkmind_meta FROM PUBLIC")
        paths = sorted(MIGRATIONS.glob("*.sql"))
        if not paths:
            raise SystemExit("No migration files found")
        for path in paths:
            sql = path.read_text(encoding="utf-8")
            digest = hashlib.sha256(sql.encode("utf-8")).hexdigest()
            prior = conn.execute("SELECT checksum_sha256 FROM darkmind_meta.schema_migrations WHERE version=%s", (path.name,)).fetchone()
            if prior:
                if prior[0] != digest:
                    raise SystemExit(f"Checksum mismatch for applied migration {path.name}; create a new migration, never edit an applied migration.")
                print(f"SKIP {path.name} (checksum matches)")
                continue
            with conn.transaction():
                conn.execute(sql, prepare=False)
                conn.execute("INSERT INTO darkmind_meta.schema_migrations(version, checksum_sha256) VALUES (%s,%s)", (path.name, digest))
            print(f"APPLIED {path.name} sha256={digest}")
        rows = conn.execute("SELECT version, checksum_sha256, applied_at FROM darkmind_meta.schema_migrations ORDER BY version").fetchall()
        for row in rows:
            print("MIGRATION", *row)
    finally:
        conn.execute("SELECT pg_advisory_unlock(%s,%s)", (LOCK_A, LOCK_B))
