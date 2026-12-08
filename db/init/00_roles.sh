#!/bin/bash
set -euo pipefail
: "${DARKMIND_RUNTIME_PASSWORD:?DARKMIND_RUNTIME_PASSWORD is required for test-only app login}"
: "${DARKMIND_WORKER_PASSWORD:?DARKMIND_WORKER_PASSWORD is required for test-only worker login}"
: "${DARKMIND_PROVISIONER_PASSWORD:?DARKMIND_PROVISIONER_PASSWORD is required for test-only provisioner login}"
psql -v ON_ERROR_STOP=1 -v runtime_password="$DARKMIND_RUNTIME_PASSWORD" -v worker_password="$DARKMIND_WORKER_PASSWORD" -v provisioner_password="$DARKMIND_PROVISIONER_PASSWORD" --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='darkmind_app') THEN CREATE ROLE darkmind_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='darkmind_worker') THEN CREATE ROLE darkmind_worker NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='darkmind_provisioner') THEN CREATE ROLE darkmind_provisioner NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS; END IF;
END
$$;
SELECT format('CREATE ROLE darkmind_runtime_login LOGIN PASSWORD %L IN ROLE darkmind_app NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS', :'runtime_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='darkmind_runtime_login')\gexec
SELECT format('CREATE ROLE darkmind_worker_login LOGIN PASSWORD %L IN ROLE darkmind_worker NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS', :'worker_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='darkmind_worker_login')\gexec
SELECT format('CREATE ROLE darkmind_provisioner_login LOGIN PASSWORD %L IN ROLE darkmind_provisioner NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS', :'provisioner_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='darkmind_provisioner_login')\gexec
SQL
