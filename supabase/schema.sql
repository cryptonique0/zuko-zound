create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  format text not null check (format in ('single','ep','album')),
  notes text not null default '' check (char_length(notes) <= 2000),
  created_at timestamptz not null default now()
);

create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  project_id uuid references public.projects on delete set null,
  prompt text not null,
  instrumental boolean not null default false,
  task_id text,
  status text not null default 'pending' check (status in ('pending','ready','failed')),
  audio_path text,
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;
alter table public.tracks enable row level security;

create policy "own projects" on public.projects for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
-- Users may only read tracks. The server writes them.
create policy "read own tracks" on public.tracks for select to authenticated
  using (user_id = auth.uid());

-- Supabase no longer grants API access to new tables automatically.
grant select, insert, update, delete on public.projects to authenticated;
grant select on public.tracks to authenticated;
grant select, insert, update, delete on public.projects, public.tracks to service_role;

-- Count and insert in one locked step, so limits cannot be raced.
create function public.reserve_track(p_user uuid, p_project uuid, p_prompt text,
  p_instrumental boolean, p_user_limit int, p_total_limit int)
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext('reserve_track'));
  if not exists (select 1 from projects where id = p_project and user_id = p_user) then
    raise exception 'PROJECT_NOT_FOUND';
  end if;
  if (select count(*) from tracks where user_id = p_user and status <> 'failed'
      and created_at > now() - interval '24 hours') >= p_user_limit then
    raise exception 'USER_LIMIT';
  end if;
  if (select count(*) from tracks where status <> 'failed'
      and created_at > now() - interval '24 hours') >= p_total_limit then
    raise exception 'TOTAL_LIMIT';
  end if;
  insert into tracks (user_id, project_id, prompt, instrumental)
  values (p_user, p_project, p_prompt, p_instrumental) returning id into new_id;
  return new_id;
end $$;
revoke execute on function public.reserve_track from public, anon, authenticated;
grant execute on function public.reserve_track to service_role;

-- Private bucket for finished songs
insert into storage.buckets (id, name, public) values ('songs','songs',false)
on conflict (id) do nothing;
