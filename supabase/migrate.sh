#!/usr/bin/env bash
# Apply pending PF Nikaalo migrations to the self-hosted Supabase (oravira stack) on the VPS.
# Requires SSH access to the VPS. Usage: bash supabase/migrate.sh
set -euo pipefail
HOST="${PFN_VPS_HOST:-root@200.141.0.13}"
DBC="${PFN_DB_CONTAINER:-oravira-supabase-db}"
DIR="$(cd "$(dirname "$0")/migrations" && pwd)"
remote(){ ssh "$HOST" "docker exec -i $DBC psql -U postgres -v ON_ERROR_STOP=1 -qtA"; }
echo "create table if not exists public.pfn_schema_migrations(version text primary key, applied_at timestamptz default now());" | remote >/dev/null
applied="$(echo "select version from public.pfn_schema_migrations;" | remote)"
for f in "$DIR"/*.sql; do
  v="$(basename "$f" .sql)"
  if printf '%s\n' "$applied" | grep -qx "$v"; then echo "= skip  $v"; continue; fi
  echo "+ apply $v"
  { cat "$f"; printf "\ninsert into public.pfn_schema_migrations(version) values ('%s') on conflict do nothing;\n" "$v"; } | remote >/dev/null
done
echo "migrations up to date."
