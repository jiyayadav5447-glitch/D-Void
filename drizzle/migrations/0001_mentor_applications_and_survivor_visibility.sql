create table public.mentor_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  story text not null,
  focus text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (user_id)
);

grant select, insert on public.mentor_applications to authenticated;
grant all on public.mentor_applications to service_role;

alter table public.mentor_applications enable row level security;

create policy "Users can submit their own application"
  on public.mentor_applications for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can read their own application"
  on public.mentor_applications for select to authenticated
  using (auth.uid() = user_id);

create policy "Signed-in users can see verified survivors"
  on public.profiles for select to authenticated
  using (badge = 'survivor');