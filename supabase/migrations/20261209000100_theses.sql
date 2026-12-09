-- Modelo de tesis: una tesis por posición, su historial, su línea de eventos y las
-- propuestas del agente. Todo con RLS y permisos explícitos (nada se concede por defecto).

create type public.thesis_status as enum ('open', 'closed');
create type public.event_kind as enum ('note', 'alert', 'market', 'agent');
create type public.proposal_status as enum ('pending', 'approved', 'rejected', 'expired');

-- Tesis -----------------------------------------------------------------------------------
create table public.theses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  symbol text not null check (symbol ~ '^[A-Z0-9.\-]{1,15}$'),
  title text not null check (char_length(title) between 1 and 120),
  body text not null default '' check (char_length(body) <= 10000),
  exit_conditions text not null default '' check (char_length(exit_conditions) <= 2000),
  status public.thesis_status not null default 'open',
  review_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Permite que las tablas hijas garanticen que el dueño de la fila es el de la tesis.
  unique (id, user_id)
);

create index theses_user_status_idx on public.theses (user_id, status, updated_at desc);

-- Historial: una fila por cada versión del texto; solo la escribe el sistema ----------------
create table public.thesis_revisions (
  id uuid primary key default gen_random_uuid(),
  thesis_id uuid not null,
  user_id uuid not null,
  body text not null,
  exit_conditions text not null default '',
  created_at timestamptz not null default now(),
  foreign key (thesis_id, user_id) references public.theses (id, user_id) on delete cascade
);

create index thesis_revisions_thesis_idx on public.thesis_revisions (thesis_id, created_at desc);

-- Línea de eventos de cada tesis ------------------------------------------------------------
create table public.thesis_events (
  id uuid primary key default gen_random_uuid(),
  thesis_id uuid not null,
  user_id uuid not null default auth.uid(),
  kind public.event_kind not null,
  message text not null check (char_length(message) between 1 and 500),
  created_at timestamptz not null default now(),
  foreign key (thesis_id, user_id) references public.theses (id, user_id) on delete cascade
);

create index thesis_events_thesis_idx on public.thesis_events (thesis_id, created_at desc);

-- Propuestas del agente: las crea el sistema y las decide el usuario -------------------------
create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  thesis_id uuid not null,
  user_id uuid not null,
  action text not null check (char_length(action) between 1 and 200),
  rationale text not null default '' check (char_length(rationale) <= 2000),
  status public.proposal_status not null default 'pending',
  expires_at timestamptz,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (thesis_id, user_id) references public.theses (id, user_id) on delete cascade
);

create index proposals_user_status_idx on public.proposals (user_id, status, created_at desc);
create index proposals_thesis_idx on public.proposals (thesis_id);

-- Funciones de disparador ------------------------------------------------------------------
create function public.record_thesis_revision()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT'
     or new.body is distinct from old.body
     or new.exit_conditions is distinct from old.exit_conditions then
    insert into public.thesis_revisions (thesis_id, user_id, body, exit_conditions)
    values (new.id, new.user_id, new.body, new.exit_conditions);
  end if;
  return new;
end;
$$;

create function public.stamp_proposal_decision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    new.decided_at = now();
  end if;
  return new;
end;
$$;

revoke execute on function public.record_thesis_revision() from public, anon, authenticated;
revoke execute on function public.stamp_proposal_decision() from public, anon, authenticated;

create trigger theses_touch_updated_at
  before update on public.theses
  for each row execute function public.touch_updated_at();

create trigger theses_record_revision
  after insert or update on public.theses
  for each row execute function public.record_thesis_revision();

create trigger proposals_stamp_decision
  before update on public.proposals
  for each row execute function public.stamp_proposal_decision();

-- Seguridad por filas -----------------------------------------------------------------------
alter table public.theses enable row level security;
alter table public.thesis_revisions enable row level security;
alter table public.thesis_events enable row level security;
alter table public.proposals enable row level security;

revoke all on public.theses, public.thesis_revisions, public.thesis_events, public.proposals
  from anon, authenticated;

grant select, delete on public.theses to authenticated;
grant insert (symbol, title, body, exit_conditions, review_at) on public.theses to authenticated;
grant update (symbol, title, body, exit_conditions, status, review_at) on public.theses to authenticated;
grant select on public.thesis_revisions to authenticated;
grant select on public.thesis_events to authenticated;
grant insert (thesis_id, kind, message) on public.thesis_events to authenticated;
grant select on public.proposals to authenticated;
grant update (status) on public.proposals to authenticated;

create policy "ver mis tesis" on public.theses
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear mis tesis" on public.theses
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "editar mis tesis" on public.theses
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "borrar mis tesis" on public.theses
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "ver mi historial" on public.thesis_revisions
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "ver mis eventos" on public.thesis_events
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "anotar mis notas" on public.thesis_events
  for insert to authenticated
  with check ((select auth.uid()) = user_id and kind = 'note');

create policy "ver mis propuestas" on public.proposals
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "decidir mis propuestas pendientes" on public.proposals
  for update to authenticated
  using ((select auth.uid()) = user_id and status = 'pending')
  with check ((select auth.uid()) = user_id and status in ('approved', 'rejected'));
