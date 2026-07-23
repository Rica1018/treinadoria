-- App Personal de Treino — schema inicial (ver BRIEFING.md secao 6)
-- Uso pessoal (um unico usuario via Supabase Auth); RLS restringe tudo a auth.uid().

create table profile (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at date not null default current_date,
  altura_cm numeric,
  peso_kg numeric,
  peito_cm numeric,
  cintura_cm numeric,
  quadril_cm numeric,
  braco_cm numeric,
  coxa_cm numeric,
  panturrilha_cm numeric,
  created_at timestamptz not null default now(),
  unique (user_id, recorded_at)
);

create table objectives (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nome text not null,
  data_inicio date not null,
  data_fim date,
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  metas text,
  fases jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- Garante no maximo um objetivo ativo por usuario
create unique index objectives_one_active_per_user
  on objectives (user_id)
  where (status = 'active');

create table exercise_library (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  grupo_muscular text not null,
  equipamento text,
  tags_restricao text[] not null default '{}',
  fase_minima smallint not null default 1 check (fase_minima between 1 and 3),
  descricao text,
  created_at timestamptz not null default now()
);

create table workout_plan (
  id uuid primary key default gen_random_uuid(),
  objective_id uuid not null references objectives(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6), -- 0 = domingo
  titulo text not null,
  fase smallint not null check (fase between 1 and 3),
  duracao_min smallint,
  status text not null default 'draft' check (status in ('draft', 'approved', 'synced')),
  google_calendar_event_id text,
  created_at timestamptz not null default now()
);

create table workout_plan_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_plan_id uuid not null references workout_plan(id) on delete cascade,
  exercise_id uuid not null references exercise_library(id) on delete restrict,
  ordem smallint not null default 0,
  series smallint,
  repeticoes text,
  notas text
);

create table daily_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  data date not null,
  agua_ml integer not null default 0,
  peso_kg numeric,
  alimentacao_tags text[] not null default '{}',
  nota text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, data)
);

create table daily_log_exercises (
  id uuid primary key default gen_random_uuid(),
  daily_log_id uuid not null references daily_log(id) on delete cascade,
  workout_plan_exercise_id uuid not null references workout_plan_exercises(id) on delete cascade,
  concluido boolean not null default false,
  unique (daily_log_id, workout_plan_exercise_id)
);

create table progress_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  data date not null default current_date,
  storage_path text not null,
  nota text,
  created_at timestamptz not null default now()
);

-- Row Level Security: cada usuario so ve/edita os proprios dados.
-- exercise_library e compartilhada (banco fechado, leitura por qualquer usuario autenticado).

alter table profile enable row level security;
alter table objectives enable row level security;
alter table exercise_library enable row level security;
alter table workout_plan enable row level security;
alter table workout_plan_exercises enable row level security;
alter table daily_log enable row level security;
alter table daily_log_exercises enable row level security;
alter table progress_photos enable row level security;

create policy "own rows" on profile for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own rows" on objectives for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "read library" on exercise_library for select
  using (auth.role() = 'authenticated');

create policy "own rows via objective" on workout_plan for all
  using (exists (
    select 1 from objectives o where o.id = workout_plan.objective_id and o.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from objectives o where o.id = workout_plan.objective_id and o.user_id = auth.uid()
  ));

create policy "own rows via plan" on workout_plan_exercises for all
  using (exists (
    select 1 from workout_plan wp
    join objectives o on o.id = wp.objective_id
    where wp.id = workout_plan_exercises.workout_plan_id and o.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from workout_plan wp
    join objectives o on o.id = wp.objective_id
    where wp.id = workout_plan_exercises.workout_plan_id and o.user_id = auth.uid()
  ));

create policy "own rows" on daily_log for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own rows via log" on daily_log_exercises for all
  using (exists (
    select 1 from daily_log dl where dl.id = daily_log_exercises.daily_log_id and dl.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from daily_log dl where dl.id = daily_log_exercises.daily_log_id and dl.user_id = auth.uid()
  ));

create policy "own rows" on progress_photos for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
