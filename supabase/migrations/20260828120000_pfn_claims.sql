-- PF Nikaalo — shared claims ledger (self-hosted Supabase, oravira stack, public schema).
-- Idempotent so it is safe to re-apply.
create table if not exists public.pfn_claims (
  id           text primary key,
  uan          text not null,
  member_name  text,
  forms        text[],
  amount       numeric,
  submitted_at date,
  intent       text,
  status       text not null default 'SUBMITTED',
  officer_note text,
  updated_at   timestamptz default now(),
  created_at   timestamptz default now()
);

alter table public.pfn_claims enable row level security;

-- Demo-grade policies (mock data). Tighten to service-role writes + scoped reads for production.
drop policy if exists pfn_read   on public.pfn_claims;
drop policy if exists pfn_write  on public.pfn_claims;
drop policy if exists pfn_update on public.pfn_claims;
create policy pfn_read   on public.pfn_claims for select using (true);
create policy pfn_write  on public.pfn_claims for insert with check (true);
create policy pfn_update on public.pfn_claims for update using (true) with check (true);

grant select, insert, update on public.pfn_claims to anon, authenticated;
