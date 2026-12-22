-- House Pour: Initial Schema, Constraints, Indexes, Triggers & Strict RLS

create schema if not exists private;
revoke all on schema private from public;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Bartender' check (char_length(trim(display_name)) between 1 and 60),
  is_admin boolean not null default false,
  default_unit text not null default 'oz' check (default_unit in ('oz', 'ml')),
  default_export_prompt text not null default 'Make me a unique cocktail using any of these ingredients:',
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  slug text not null check (char_length(trim(slug)) between 1 and 90),
  parent_id uuid null references public.tags (id) on delete set null,
  category_group text not null check (
    category_group in (
      'spirits',
      'liqueurs_amari_vermouths',
      'bitters',
      'syrups',
      'fresh_prep',
      'infusions',
      'pantry_mixers'
    )
  ),
  created_at timestamptz not null default now()
);

create table if not exists public.bar_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  section text not null check (section in ('bottles', 'fresh', 'infusion')),
  in_stock boolean not null default true,
  abv numeric(5, 2) null check (abv is null or (abv >= 0 and abv <= 100)),
  notes text null,
  made_date date null,
  tag_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid null references public.profiles (id) on delete cascade,
  forked_from_id uuid null references public.recipes (id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 120),
  style_tags text[] not null default '{}',
  glassware text null,
  ice text null,
  instructions text not null default '',
  creator_note text null,
  is_public boolean not null default false,
  is_curated boolean not null default false,
  is_favorite_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint recipes_author_or_curated_check check (
    author_id is not null or (is_curated = true and is_public = true)
  )
);

create table if not exists public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  amount numeric(8, 3) null check (amount is null or amount >= 0),
  unit text not null default 'oz',
  tag_id uuid null references public.tags (id) on delete set null,
  exact_item_name text null,
  is_exact_required boolean not null default false,
  substitute_tag_ids uuid[] not null default '{}',
  is_optional_garnish boolean not null default false,
  sort_order integer not null default 0
);

create table if not exists public.user_recipe_meta (
  user_id uuid not null references auth.users (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  is_favorite boolean not null default false,
  private_rating smallint null check (private_rating is null or private_rating between 1 and 5),
  private_notes text null,
  updated_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

create table if not exists public.shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tag_id uuid null references public.tags (id) on delete set null,
  custom_label text not null check (char_length(trim(custom_label)) between 1 and 120),
  checked boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. INDEXES (Foreign Keys, RLS Predicates & Array Lookups)
-- ============================================================================

create unique index if not exists tags_global_slug_uidx
  on public.tags (slug)
  where user_id is null;

create unique index if not exists tags_user_slug_uidx
  on public.tags (user_id, slug)
  where user_id is not null;

create index if not exists tags_user_id_idx on public.tags (user_id);
create index if not exists tags_parent_id_idx on public.tags (parent_id);
create index if not exists tags_category_group_idx on public.tags (category_group);

create index if not exists bar_items_user_section_stock_idx
  on public.bar_items (user_id, section, in_stock);
create index if not exists bar_items_tag_ids_gin_idx
  on public.bar_items using gin (tag_ids);

create index if not exists recipes_author_id_idx on public.recipes (author_id);
create index if not exists recipes_forked_from_id_idx on public.recipes (forked_from_id);
create index if not exists recipes_public_curated_idx
  on public.recipes (is_curated, created_at desc)
  where is_public = true;
create index if not exists recipes_style_tags_gin_idx
  on public.recipes using gin (style_tags);

create index if not exists recipe_ingredients_recipe_sort_idx
  on public.recipe_ingredients (recipe_id, sort_order);
create index if not exists recipe_ingredients_tag_id_idx
  on public.recipe_ingredients (tag_id);
create index if not exists recipe_ingredients_sub_tags_gin_idx
  on public.recipe_ingredients using gin (substitute_tag_ids);

create index if not exists user_recipe_meta_recipe_id_idx
  on public.user_recipe_meta (recipe_id);

create index if not exists shopping_list_user_checked_idx
  on public.shopping_list_items (user_id, checked);
create index if not exists shopping_list_tag_id_idx
  on public.shopping_list_items (tag_id);

-- ============================================================================
-- 3. PRIVATE HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = (select auth.uid())),
    false
  );
$$;

grant usage on schema private to authenticated, anon;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Bartender'
  );
  insert into public.profiles (id, display_name)
  values (new.id, left(v_name, 60))
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function private.prevent_admin_escalation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_admin is distinct from old.is_admin
     and current_user in ('authenticated', 'anon') then
    raise exception 'Cannot modify is_admin privilege';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_admin_escalation on public.profiles;
create trigger profiles_prevent_admin_escalation
  before update on public.profiles
  for each row execute function private.prevent_admin_escalation();

create or replace function private.prevent_tag_cycle()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_curr uuid;
  v_depth integer := 0;
begin
  if new.parent_id is null then
    return new;
  end if;

  if new.parent_id = new.id then
    raise exception 'Tag cannot be its own parent';
  end if;

  v_curr := new.parent_id;
  while v_curr is not null and v_depth < 32 loop
    if v_curr = new.id then
      raise exception 'Circular tag hierarchy detected';
    end if;
    select t.parent_id into v_curr from public.tags t where t.id = v_curr;
    v_depth := v_depth + 1;
  end loop;

  return new;
end;
$$;

drop trigger if exists tags_prevent_cycle on public.tags;
create trigger tags_prevent_cycle
  before insert or update of parent_id on public.tags
  for each row execute function private.prevent_tag_cycle();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

drop trigger if exists bar_items_set_updated_at on public.bar_items;
create trigger bar_items_set_updated_at
  before update on public.bar_items
  for each row execute function private.set_updated_at();

drop trigger if exists recipes_set_updated_at on public.recipes;
create trigger recipes_set_updated_at
  before update on public.recipes
  for each row execute function private.set_updated_at();

drop trigger if exists user_recipe_meta_set_updated_at on public.user_recipe_meta;
create trigger user_recipe_meta_set_updated_at
  before update on public.user_recipe_meta
  for each row execute function private.set_updated_at();

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.tags enable row level security;
alter table public.bar_items enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.user_recipe_meta enable row level security;
alter table public.shopping_list_items enable row level security;

-- PROFILES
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
  );

drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles
  for insert
  to authenticated
  with check (
    id = (select auth.uid())
    and is_admin = false
  );

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- TAGS
drop policy if exists tags_select on public.tags;
create policy tags_select on public.tags
  for select
  to anon, authenticated
  using (
    user_id is null
    or user_id = (select auth.uid())
    or exists (
      select 1
      from public.recipe_ingredients ri
      join public.recipes r on r.id = ri.recipe_id
      where r.is_public = true
        and (ri.tag_id = tags.id or tags.id = any (ri.substitute_tag_ids))
    )
  );

drop policy if exists tags_insert on public.tags;
create policy tags_insert on public.tags
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists tags_update on public.tags;
create policy tags_update on public.tags
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists tags_delete on public.tags;
create policy tags_delete on public.tags
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- BAR ITEMS (Strictly Owner-Only)
drop policy if exists bar_items_select on public.bar_items;
create policy bar_items_select on public.bar_items
  for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists bar_items_insert on public.bar_items;
create policy bar_items_insert on public.bar_items
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists bar_items_update on public.bar_items;
create policy bar_items_update on public.bar_items
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists bar_items_delete on public.bar_items;
create policy bar_items_delete on public.bar_items
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- RECIPES
drop policy if exists recipes_select on public.recipes;
create policy recipes_select on public.recipes
  for select
  to anon, authenticated
  using (
    is_public = true
    or author_id = (select auth.uid())
  );

drop policy if exists recipes_insert on public.recipes;
create policy recipes_insert on public.recipes
  for insert
  to authenticated
  with check (
    author_id = (select auth.uid())
    and (is_curated = false or (select private.is_admin()))
  );

drop policy if exists recipes_update on public.recipes;
create policy recipes_update on public.recipes
  for update
  to authenticated
  using (
    author_id = (select auth.uid())
    or (select private.is_admin())
  )
  with check (
    (
      author_id = (select auth.uid())
      and (is_curated = false or (select private.is_admin()))
    )
    or (select private.is_admin())
  );

drop policy if exists recipes_delete on public.recipes;
create policy recipes_delete on public.recipes
  for delete
  to authenticated
  using (
    author_id = (select auth.uid())
    or (select private.is_admin())
  );

-- RECIPE INGREDIENTS
drop policy if exists recipe_ingredients_select on public.recipe_ingredients;
create policy recipe_ingredients_select on public.recipe_ingredients
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.recipes r
      where r.id = recipe_ingredients.recipe_id
        and (r.is_public = true or r.author_id = (select auth.uid()))
    )
  );

drop policy if exists recipe_ingredients_insert on public.recipe_ingredients;
create policy recipe_ingredients_insert on public.recipe_ingredients
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.recipes r
      where r.id = recipe_ingredients.recipe_id
        and (r.author_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

drop policy if exists recipe_ingredients_update on public.recipe_ingredients;
create policy recipe_ingredients_update on public.recipe_ingredients
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.recipes r
      where r.id = recipe_ingredients.recipe_id
        and (r.author_id = (select auth.uid()) or (select private.is_admin()))
    )
  )
  with check (
    exists (
      select 1
      from public.recipes r
      where r.id = recipe_ingredients.recipe_id
        and (r.author_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

drop policy if exists recipe_ingredients_delete on public.recipe_ingredients;
create policy recipe_ingredients_delete on public.recipe_ingredients
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.recipes r
      where r.id = recipe_ingredients.recipe_id
        and (r.author_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

-- USER RECIPE META (Strictly Owner-Only)
drop policy if exists user_recipe_meta_select on public.user_recipe_meta;
create policy user_recipe_meta_select on public.user_recipe_meta
  for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists user_recipe_meta_insert on public.user_recipe_meta;
create policy user_recipe_meta_insert on public.user_recipe_meta
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists user_recipe_meta_update on public.user_recipe_meta;
create policy user_recipe_meta_update on public.user_recipe_meta
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists user_recipe_meta_delete on public.user_recipe_meta;
create policy user_recipe_meta_delete on public.user_recipe_meta
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- SHOPPING LIST ITEMS (Strictly Owner-Only)
drop policy if exists shopping_list_select on public.shopping_list_items;
create policy shopping_list_select on public.shopping_list_items
  for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists shopping_list_insert on public.shopping_list_items;
create policy shopping_list_insert on public.shopping_list_items
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists shopping_list_update on public.shopping_list_items;
create policy shopping_list_update on public.shopping_list_items
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists shopping_list_delete on public.shopping_list_items;
create policy shopping_list_delete on public.shopping_list_items
  for delete
  to authenticated
  using (user_id = (select auth.uid()));
