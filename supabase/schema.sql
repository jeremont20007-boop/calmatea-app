-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table
create table if not exists profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  full_name text not null default '',
  avatar_url text,
  role text not null default 'parent' check (role in ('child', 'parent', 'admin')),
  favorite_sound text check (favorite_sound in ('rain', 'ocean', 'white_noise', 'brown_noise', 'forest')),
  parent_id uuid references profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Emotion logs
create table if not exists emotion_logs (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid references profiles(id) on delete cascade not null,
  emotion text not null check (emotion in ('calm', 'happy', 'anxious', 'sad', 'angry', 'tired')),
  note text,
  sound_played text check (sound_played in ('rain', 'ocean', 'white_noise', 'brown_noise', 'forest')),
  created_at timestamptz default now()
);

-- Sound sessions
create table if not exists sound_sessions (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid references profiles(id) on delete cascade not null,
  sound_category text not null check (sound_category in ('rain', 'ocean', 'white_noise', 'brown_noise', 'forest')),
  duration_seconds integer not null default 0,
  triggered_by text not null default 'manual' check (triggered_by in ('manual', 'emergency')),
  created_at timestamptz default now()
);

-- Routine progress
create table if not exists routine_progress (
  id uuid primary key default uuid_generate_v4(),
  child_id uuid references profiles(id) on delete cascade not null,
  routine_type text not null check (routine_type in ('morning', 'school', 'bath', 'sleep')),
  completed_steps integer[] not null default '{}',
  completed_at timestamptz,
  created_at timestamptz default now()
);

-- Compradores: Jere carga acá el email de cada venta (Hotmart, Impultienda, Toolky), siempre en minúsculas
create table if not exists compradores (
  email text primary key check (email = lower(email)),
  plataforma text,
  alta timestamptz default now()
);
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

-- RLS Policies
alter table profiles enable row level security;
alter table emotion_logs enable row level security;
alter table sound_sessions enable row level security;
alter table routine_progress enable row level security;

-- Profiles policies
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = user_id and es_comprador());

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = user_id and es_comprador())
  with check (auth.uid() = user_id and es_comprador());

create policy "Users can insert own profile" on profiles
  for insert with check (auth.uid() = user_id and es_comprador());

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
create policy "View own emotion logs" on emotion_logs
  for select using (
    es_comprador() and (
      child_id = mi_perfil_id() or
      child_id in (select id from profiles where parent_id = mi_perfil_id())
    )
  );

create policy "Insert own emotion logs" on emotion_logs
  for insert with check (es_comprador() and child_id = mi_perfil_id());

-- Sound sessions policies
create policy "View own sound sessions" on sound_sessions
  for select using (
    es_comprador() and (
      child_id = mi_perfil_id() or
      child_id in (select id from profiles where parent_id = mi_perfil_id())
    )
  );

create policy "Insert own sound sessions" on sound_sessions
  for insert with check (es_comprador() and child_id = mi_perfil_id());

-- Routine progress policies
create policy "View own routine progress" on routine_progress
  for select using (
    es_comprador() and (
      child_id = mi_perfil_id() or
      child_id in (select id from profiles where parent_id = mi_perfil_id())
    )
  );

create policy "Insert own routine progress" on routine_progress
  for insert with check (es_comprador() and child_id = mi_perfil_id());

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

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Updated_at trigger
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on profiles
  for each row execute procedure update_updated_at();
