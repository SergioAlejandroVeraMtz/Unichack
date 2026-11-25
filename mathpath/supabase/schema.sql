-- MathPath: esquema opcional de persistencia en Supabase.
-- Ejecuta este archivo en el SQL Editor de tu proyecto Supabase.
--
-- Para el MVP del hackathon cada navegador se identifica con un UUID anónimo
-- (profiles.id) generado en el cliente. NO hay autenticación: las políticas RLS
-- de abajo son abiertas para la llave anónima. Antes de producción, cámbialas por
-- políticas basadas en auth.uid().

create table if not exists public.profiles (
  id uuid primary key,
  level text check (level in ('basico', 'intermedio', 'avanzado')),
  diagnostic_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.error_streaks (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  category text not null,
  count integer not null default 1 check (count >= 0),
  last_seen timestamptz not null default now(),
  last_example text,
  unique (profile_id, category)
);

create table if not exists public.practice_logs (
  id text primary key,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  mode text not null check (mode in ('tutor', 'practica', 'examen')),
  problem_statement text not null,
  topic_label text,
  created_at timestamptz not null default now()
);

create index if not exists error_streaks_profile_idx
  on public.error_streaks (profile_id, count desc);
create index if not exists practice_logs_profile_idx
  on public.practice_logs (profile_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.error_streaks enable row level security;
alter table public.practice_logs enable row level security;

-- Políticas abiertas para el MVP (ver nota arriba).
drop policy if exists "mvp_all_profiles" on public.profiles;
create policy "mvp_all_profiles" on public.profiles
  for all to anon using (true) with check (true);

drop policy if exists "mvp_all_error_streaks" on public.error_streaks;
create policy "mvp_all_error_streaks" on public.error_streaks
  for all to anon using (true) with check (true);

drop policy if exists "mvp_all_practice_logs" on public.practice_logs;
create policy "mvp_all_practice_logs" on public.practice_logs
  for all to anon using (true) with check (true);
