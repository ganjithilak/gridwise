-- Gridwise: cloud copy of each learner's progress, product analytics events, and
-- self-service account deletion. Every table has row level security on, so the
-- publishable key shipped in the app can only reach a learner's own rows.

-- One copy of progress per account. `data` is the app's ProgressData (src/progress/saved.ts).
-- `rev` goes up on every write; the app only writes if it is unchanged since it read,
-- so two phones syncing at once cannot overwrite each other (src/cloud/sync.ts).
create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null,
  rev        integer     not null default 1,
  reset_at   timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

create policy "Read own progress" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Create own progress" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own progress" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Product analytics. Write-only from the app: no one can read events back through the API.
-- Signed-out learners send events too, tied only to an anonymous install ID.
create table if not exists public.events (
  id          uuid primary key,
  name        text        not null check (name in (
                'lesson_start', 'lesson_complete',
                'paywall_view', 'purchase_start', 'purchase_complete', 'purchase_fail', 'purchase_restore',
                'sign_in', 'sign_out')),
  props       jsonb       not null default '{}'::jsonb,
  at          timestamptz not null,
  received_at timestamptz not null default now(),
  user_id     uuid references auth.users (id) on delete set null,
  device_id   text        not null check (char_length(device_id) <= 64),
  platform    text        check (char_length(platform) <= 16),
  app_version text        check (char_length(app_version) <= 32)
);

create index if not exists events_name_at on public.events (name, at desc);
create index if not exists events_user on public.events (user_id) where user_id is not null;

alter table public.events enable row level security;

create policy "Send own events" on public.events
  for insert to anon, authenticated
  with check (user_id is null or (select auth.uid()) = user_id);

-- Lets a signed-in learner delete their own account (App Store guideline 5.1.1(v)).
-- Progress goes with it (cascade); past analytics events are kept without the account ID.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
