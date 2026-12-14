-- Migración MVP 1.0.0 (14/12/2026): acceso solo para compradores, sin Stripe/premium, sin recursión de RLS,
-- consentimiento y borrado de cuenta. Idempotente: se puede correr varias veces en el SQL editor de Supabase.
-- Antes de correrla, si hubo suscriptores, respaldar:
--   create table profiles_bak as select id, plan, stripe_customer_id, stripe_subscription_id, subscription_status from profiles;

-- Compradores: Jere carga acá el email de cada venta (Hotmart, Impultienda, Toolky), siempre en minúsculas
create table if not exists compradores (
  email text primary key,
  plataforma text,
  alta timestamptz default now()
);
update compradores set email = lower(email) where email <> lower(email);
do $$ begin
  alter table compradores add constraint compradores_email_minusculas check (email = lower(email));
exception when duplicate_object then null; end $$;
alter table compradores enable row level security;
-- sin políticas: nadie la lee desde el navegador; se carga desde el SQL editor / panel

create or replace function es_comprador()
returns boolean as $$
  select exists (
    select 1 from public.compradores
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$ language sql stable security definer set search_path = public;
revoke execute on function es_comprador() from public, anon;
grant execute on function es_comprador() to authenticated;

-- id del perfil propio sin pasar por la RLS (evita la recursión de políticas sobre profiles)
create or replace function mi_perfil_id() returns uuid
language sql stable security definer set search_path = public
as $$ select id from public.profiles where user_id = auth.uid() $$;
revoke execute on function mi_perfil_id() from public, anon;
grant execute on function mi_perfil_id() to authenticated;

-- Borra los datos y la cuenta de quien la llama (logs, perfil y usuario de auth)
create or replace function borrar_mi_cuenta() returns void
language plpgsql security definer set search_path = public
as $$
declare pid uuid := mi_perfil_id();
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  delete from public.emotion_logs where child_id = pid;
  delete from public.sound_sessions where child_id = pid;
  delete from public.routine_progress where child_id = pid;
  delete from public.profiles where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;
revoke execute on function borrar_mi_cuenta() from public, anon;
grant execute on function borrar_mi_cuenta() to authenticated;

-- Cargar compradores (ejemplo, el email siempre en minúsculas):
-- insert into compradores (email, plataforma) values ('mama@ejemplo.com', 'hotmart') on conflict (email) do nothing;

-- Se elimina el concepto de plan / Stripe
alter table profiles drop column if exists plan;
alter table profiles drop column if exists stripe_customer_id;
alter table profiles drop column if exists stripe_subscription_id;
alter table profiles drop column if exists subscription_status;

-- Políticas RLS: todas exigen es_comprador() y no consultan profiles de forma recursiva
-- Profiles policies
drop policy if exists "Users can view own profile" on profiles;
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = user_id and es_comprador());

drop policy if exists "Users can update own profile" on profiles;
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = user_id and es_comprador())
  with check (auth.uid() = user_id and es_comprador());

drop policy if exists "Users can insert own profile" on profiles;
create policy "Users can insert own profile" on profiles
  for insert with check (auth.uid() = user_id and es_comprador());

drop policy if exists "Parents can view child profiles" on profiles;
create policy "Parents can view child profiles" on profiles
  for select using (parent_id = mi_perfil_id() and es_comprador());

-- El usuario no puede cambiarse role, parent_id ni user_id (desde el SQL editor, auth.uid() es null y sí puede)
create or replace function proteger_perfil() returns trigger
language plpgsql set search_path = public
as $$
begin
  if auth.uid() is not null and (
    new.role is distinct from old.role or
    new.parent_id is distinct from old.parent_id or
    new.user_id is distinct from old.user_id
  ) then
    raise exception 'No se pueden modificar role, parent_id ni user_id';
  end if;
  return new;
end;
$$;
drop trigger if exists profiles_proteger on profiles;
create trigger profiles_proteger before update on profiles
  for each row execute procedure proteger_perfil();

-- Emotion logs policies
drop policy if exists "View own emotion logs" on emotion_logs;
create policy "View own emotion logs" on emotion_logs
  for select using (
    es_comprador() and (
      child_id = mi_perfil_id() or
      child_id in (select id from profiles where parent_id = mi_perfil_id())
    )
  );

drop policy if exists "Insert own emotion logs" on emotion_logs;
create policy "Insert own emotion logs" on emotion_logs
  for insert with check (es_comprador() and child_id = mi_perfil_id());

-- Sound sessions policies
drop policy if exists "View own sound sessions" on sound_sessions;
create policy "View own sound sessions" on sound_sessions
  for select using (
    es_comprador() and (
      child_id = mi_perfil_id() or
      child_id in (select id from profiles where parent_id = mi_perfil_id())
    )
  );

drop policy if exists "Insert own sound sessions" on sound_sessions;
create policy "Insert own sound sessions" on sound_sessions
  for insert with check (es_comprador() and child_id = mi_perfil_id());

-- Routine progress policies
drop policy if exists "View own routine progress" on routine_progress;
create policy "View own routine progress" on routine_progress
  for select using (
    es_comprador() and (
      child_id = mi_perfil_id() or
      child_id in (select id from profiles where parent_id = mi_perfil_id())
    )
  );

drop policy if exists "Insert own routine progress" on routine_progress;
create policy "Insert own routine progress" on routine_progress
  for insert with check (es_comprador() and child_id = mi_perfil_id());

drop policy if exists "Update own routine progress" on routine_progress;
create policy "Update own routine progress" on routine_progress
  for update using (es_comprador() and child_id = mi_perfil_id())
  with check (es_comprador() and child_id = mi_perfil_id());

-- Function to auto-create profile on signup (el rol siempre es 'parent', no se toma del cliente)
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (user_id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'parent'
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

