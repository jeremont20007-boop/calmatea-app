-- Migración MVP 1.0.0 (14/12/2026): acceso solo para compradores, sin Stripe/premium.
-- Idempotente: se puede correr varias veces en el SQL editor de Supabase.

-- Compradores: Jere carga acá el email de cada venta (Hotmart, Impultienda, Toolky)
create table if not exists compradores (
  email text primary key,
  plataforma text,
  alta timestamptz default now()
);
alter table compradores enable row level security;
-- sin políticas: nadie la lee desde el navegador; se carga desde el SQL editor / panel

create or replace function es_comprador()
returns boolean as $$
  select exists (
    select 1 from public.compradores
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$ language sql stable security definer set search_path = public;
grant execute on function es_comprador() to authenticated;

-- Cargar compradores (ejemplo):
-- insert into compradores (email, plataforma) values ('mama@ejemplo.com', 'hotmart') on conflict (email) do nothing;

-- Se elimina el concepto de plan / Stripe
alter table profiles drop column if exists plan;
alter table profiles drop column if exists stripe_customer_id;
alter table profiles drop column if exists stripe_subscription_id;
alter table profiles drop column if exists subscription_status;

-- Políticas RLS: todas exigen es_comprador()
-- Profiles policies
drop policy if exists "Users can view own profile" on profiles;
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = user_id and es_comprador());

drop policy if exists "Users can update own profile" on profiles;
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = user_id and es_comprador());

drop policy if exists "Users can insert own profile" on profiles;
create policy "Users can insert own profile" on profiles
  for insert with check (auth.uid() = user_id and es_comprador());

drop policy if exists "Parents can view child profiles" on profiles;
create policy "Parents can view child profiles" on profiles
  for select using (
    exists (
      select 1 from profiles p
      where p.user_id = auth.uid() and p.id = profiles.parent_id
    ) and es_comprador()
  );

-- Emotion logs policies
drop policy if exists "View own emotion logs" on emotion_logs;
create policy "View own emotion logs" on emotion_logs
  for select using (
    es_comprador() and exists (
      select 1 from profiles p
      where p.id = emotion_logs.child_id and (
        p.user_id = auth.uid() or
        exists (select 1 from profiles parent where parent.user_id = auth.uid() and parent.id = p.parent_id)
      )
    )
  );

drop policy if exists "Insert own emotion logs" on emotion_logs;
create policy "Insert own emotion logs" on emotion_logs
  for insert with check (
    es_comprador() and exists (
      select 1 from profiles p
      where p.id = child_id and p.user_id = auth.uid()
    )
  );

-- Sound sessions policies
drop policy if exists "View own sound sessions" on sound_sessions;
create policy "View own sound sessions" on sound_sessions
  for select using (
    es_comprador() and exists (
      select 1 from profiles p
      where p.id = sound_sessions.child_id and (
        p.user_id = auth.uid() or
        exists (select 1 from profiles parent where parent.user_id = auth.uid() and parent.id = p.parent_id)
      )
    )
  );

drop policy if exists "Insert own sound sessions" on sound_sessions;
create policy "Insert own sound sessions" on sound_sessions
  for insert with check (
    es_comprador() and exists (
      select 1 from profiles p
      where p.id = child_id and p.user_id = auth.uid()
    )
  );

-- Routine progress policies
drop policy if exists "View own routine progress" on routine_progress;
create policy "View own routine progress" on routine_progress
  for select using (
    es_comprador() and exists (
      select 1 from profiles p
      where p.id = routine_progress.child_id and (
        p.user_id = auth.uid() or
        exists (select 1 from profiles parent where parent.user_id = auth.uid() and parent.id = p.parent_id)
      )
    )
  );

drop policy if exists "Insert own routine progress" on routine_progress;
create policy "Insert own routine progress" on routine_progress
  for insert with check (
    es_comprador() and exists (
      select 1 from profiles p
      where p.id = child_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "Update own routine progress" on routine_progress;
create policy "Update own routine progress" on routine_progress
  for update using (
    es_comprador() and exists (
      select 1 from profiles p
      where p.id = routine_progress.child_id and p.user_id = auth.uid()
    )
  );

