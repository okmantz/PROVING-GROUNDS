-- Proving Grounds database. Paste into Supabase → SQL Editor → Run.
-- Row level security is on for every table.

-- ── private writing data ────────────────────────────────
create table if not exists public.records (
  user_id    uuid not null references auth.users(id) on delete cascade,
  id         text not null check (char_length(id) <= 200),
  kind       text not null check (char_length(kind) <= 40),
  data       jsonb not null check (pg_column_size(data) <= 2000000),
  updated_ms bigint not null,
  deleted    boolean not null default false,
  synced_at  timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists records_sync on public.records (user_id, synced_at);

-- An older edit from another device can never overwrite a newer one.
create or replace function public.records_guard() returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.updated_ms < old.updated_ms then return null; end if;
  new.synced_at := clock_timestamp();
  return new;
end $$;
drop trigger if exists records_guard on public.records;
create trigger records_guard before insert or update on public.records for each row execute function public.records_guard();

alter table public.records enable row level security;
drop policy if exists "own records" on public.records;
create policy "own records" on public.records for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ── public profile names (for circles) ──────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60)
);
alter table public.profiles enable row level security;
drop policy if exists "read profiles" on public.profiles;
drop policy if exists "insert own profile" on public.profiles;
drop policy if exists "update own profile" on public.profiles;
create policy "read profiles" on public.profiles for select to authenticated using (true);
create policy "insert own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- ── writing circles ─────────────────────────────────────
create table if not exists public.circles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  form text not null default 'Any form' check (char_length(form) <= 40),
  description text not null default '' check (char_length(description) <= 400),
  created_at timestamptz not null default now()
);
create table if not exists public.circle_members (
  circle_id uuid not null references public.circles(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'talk' check (kind in ('critique','sprint','talk')),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 20000),
  created_at timestamptz not null default now()
);
create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 8000),
  created_at timestamptz not null default now()
);
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target text not null check (char_length(target) <= 80),
  created_at timestamptz not null default now()
);

create or replace function public.is_member(c uuid) returns boolean
  language sql stable security definer set search_path = public as
$$ select exists (select 1 from circle_members where circle_id = c and user_id = auth.uid()) $$;
create or replace function public.owns_circle(c uuid) returns boolean
  language sql stable security definer set search_path = public as
$$ select exists (select 1 from circles where id = c and owner_id = auth.uid()) $$;

alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.posts enable row level security;
alter table public.replies enable row level security;
alter table public.reports enable row level security;

drop policy if exists "see circles" on public.circles;
drop policy if exists "start circle" on public.circles;
drop policy if exists "edit circle" on public.circles;
drop policy if exists "close circle" on public.circles;
create policy "see circles" on public.circles for select to authenticated using (true);
create policy "start circle" on public.circles for insert to authenticated with check (owner_id = auth.uid());
create policy "edit circle" on public.circles for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "close circle" on public.circles for delete to authenticated using (owner_id = auth.uid());

drop policy if exists "see members" on public.circle_members;
drop policy if exists "join" on public.circle_members;
drop policy if exists "leave or remove" on public.circle_members;
create policy "see members" on public.circle_members for select to authenticated using (true);
create policy "join" on public.circle_members for insert to authenticated with check (user_id = auth.uid());
create policy "leave or remove" on public.circle_members for delete to authenticated using (user_id = auth.uid() or public.owns_circle(circle_id));

drop policy if exists "members read posts" on public.posts;
drop policy if exists "members post" on public.posts;
drop policy if exists "delete posts" on public.posts;
create policy "members read posts" on public.posts for select to authenticated using (public.is_member(circle_id));
create policy "members post" on public.posts for insert to authenticated with check (user_id = auth.uid() and public.is_member(circle_id));
create policy "delete posts" on public.posts for delete to authenticated using (user_id = auth.uid() or public.owns_circle(circle_id));

drop policy if exists "members read replies" on public.replies;
drop policy if exists "members reply" on public.replies;
drop policy if exists "delete replies" on public.replies;
create policy "members read replies" on public.replies for select to authenticated using (exists (select 1 from public.posts p where p.id = post_id and public.is_member(p.circle_id)));
create policy "members reply" on public.replies for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.posts p where p.id = post_id and public.is_member(p.circle_id)));
create policy "delete replies" on public.replies for delete to authenticated using (user_id = auth.uid() or exists (select 1 from public.posts p where p.id = post_id and public.owns_circle(p.circle_id)));

-- Reports are write-only for users; read them in the Supabase table editor.
drop policy if exists "file report" on public.reports;
create policy "file report" on public.reports for insert to authenticated with check (reporter_id = auth.uid());

-- ── public portfolios ───────────────────────────────────
create table if not exists public.portfolios (
  user_id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9-]{3,30}$'),
  data jsonb not null check (pg_column_size(data) <= 1000000),
  published boolean not null default false
);
alter table public.portfolios enable row level security;
drop policy if exists "read published" on public.portfolios;
drop policy if exists "own portfolio" on public.portfolios;
create policy "read published" on public.portfolios for select to anon, authenticated using (published);
create policy "own portfolio" on public.portfolios for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ── delete my account ───────────────────────────────────
create or replace function public.delete_my_account() returns void
  language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ── table access (row policies above still apply) ───────
grant select, insert, update, delete on public.records, public.profiles, public.circles, public.circle_members, public.posts, public.replies, public.portfolios to authenticated;
grant insert on public.reports to authenticated;
grant select on public.portfolios to anon;
