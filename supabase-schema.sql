create table if not exists public.vucar_los_state (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.vucar_los_state enable row level security;

drop policy if exists "vucar_los_state_read" on public.vucar_los_state;
drop policy if exists "vucar_los_state_write" on public.vucar_los_state;
drop policy if exists "vucar_los_state_update" on public.vucar_los_state;

create policy "vucar_los_state_read"
on public.vucar_los_state
for select
to anon
using (true);

create policy "vucar_los_state_write"
on public.vucar_los_state
for insert
to anon
with check (true);

create policy "vucar_los_state_update"
on public.vucar_los_state
for update
to anon
using (true)
with check (true);
