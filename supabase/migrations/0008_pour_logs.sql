-- House Pour: Pour Log (Cocktail Tasting Notes — Public Society Feed & Private Journal)

create table if not exists public.pour_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  rating smallint null check (rating is null or rating between 1 and 5),
  bottles_used text[] not null default '{}',
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for foreign keys, owner journal, recipe detail lookups, and public feed
create index if not exists pour_logs_user_created_idx
  on public.pour_logs (user_id, created_at desc);

create index if not exists pour_logs_recipe_created_idx
  on public.pour_logs (recipe_id, created_at desc);

create index if not exists pour_logs_public_created_idx
  on public.pour_logs (created_at desc)
  where is_public = true;

-- Keep updated_at current
drop trigger if exists pour_logs_set_updated_at on public.pour_logs;
create trigger pour_logs_set_updated_at
  before update on public.pour_logs
  for each row execute function private.set_updated_at();

-- Explicit Data API grants (RLS enforces row-level access)
grant select on public.pour_logs to anon;
grant select, insert, update, delete on public.pour_logs to authenticated;

-- Strict Row Level Security
alter table public.pour_logs enable row level security;

drop policy if exists pour_logs_select on public.pour_logs;
create policy pour_logs_select on public.pour_logs
  for select
  to anon, authenticated
  using (
    user_id = (select auth.uid())
    or (
      is_public = true
      and exists (
        select 1
        from public.recipes r
        where r.id = pour_logs.recipe_id
          and r.is_public = true
      )
    )
  );

drop policy if exists pour_logs_insert on public.pour_logs;
create policy pour_logs_insert on public.pour_logs
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.recipes r
      where r.id = pour_logs.recipe_id
        and (
          r.is_public = true
          or (r.author_id = (select auth.uid()) and pour_logs.is_public = false)
        )
    )
  );

drop policy if exists pour_logs_update on public.pour_logs;
create policy pour_logs_update on public.pour_logs
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.recipes r
      where r.id = pour_logs.recipe_id
        and (
          r.is_public = true
          or (r.author_id = (select auth.uid()) and pour_logs.is_public = false)
        )
    )
  );

drop policy if exists pour_logs_delete on public.pour_logs;
create policy pour_logs_delete on public.pour_logs
  for delete
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
  );

-- Allow reading display_name for authors of public pour_logs as well as public recipes
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select
  to anon, authenticated
  using (
    id = (select auth.uid())
    or exists (
      select 1
      from public.recipes r
      where r.author_id = profiles.id
        and r.is_public = true
    )
    or exists (
      select 1
      from public.pour_logs pl
      where pl.user_id = profiles.id
        and pl.is_public = true
    )
  );
