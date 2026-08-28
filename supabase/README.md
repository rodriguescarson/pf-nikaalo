# PF Nikaalo — database & migrations

Shared claims ledger for the officer/admin side. Self-hosted Supabase on the VPS
(`200.141.0.13`), currently on the **oravira** stack's `public` schema (RLS-isolated table
`pfn_claims`). Demo-grade by design; production follow-up is a dedicated stack + tightened RLS.

## Migrations
- Files live in `supabase/migrations/<UTC-timestamp>_<name>.sql`, applied in filename order.
- Applied versions are tracked in `public.pfn_schema_migrations` on the DB.
- **Add one:** create a new timestamped `.sql` (idempotent where possible).
- **Apply pending:** `bash supabase/migrate.sh` (needs SSH to the VPS). It applies only
  migrations not yet in `pfn_schema_migrations`, then records them.

## App wiring
`src/lib/supabase.ts` talks to `${PFN_SUPABASE_URL}/rest/v1/pfn_claims` with the anon key.
All calls are best-effort — a DB failure never breaks the cookie-based citizen flow.
Env (Vercel + `.env.local`, gitignored): `PFN_SUPABASE_URL`, `PFN_SUPABASE_ANON_KEY`.
