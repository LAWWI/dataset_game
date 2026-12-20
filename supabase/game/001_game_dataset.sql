-- Room-decorating game dataset (app 3.x, repo LAWWI/dataset_game). Run once on the game's own Supabase project.
-- One row per finished game. Anonymous: no name, email or phone is stored.
-- The quiz rows (app 1.x–2.7.0) stay in the old project's mbti_dataset_responses and are not touched by this file.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.game_dataset_responses (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  respondent_id     uuid not null,                 -- random id kept in the visitor's browser
  consent_version   text not null,
  consent_at        timestamptz not null,
  -- short personality profile (8 two-sided items before the game)
  mbti_type         text check (mbti_type is null or mbti_type ~ '^[EI][SN][TF][JP]$'),
  axis_scores       jsonb not null default '{}'::jsonb,
  quiz_answers      jsonb not null default '[]'::jsonb,
  -- the game: one entry per shop visit, what is left at each spot, one label per speaker seen
  product_picks     jsonb not null,               -- [{round: spot, kind: "shop", activity: room, shown, picked, views:[{item,ms}], ms, t, brand?, removed?}]
  placed            jsonb not null default '{}'::jsonb,  -- {spot: item}
  speaker_labels    jsonb not null default '[]'::jsonb,  -- [{round, kind, item, label, basis, ms, brand, room, position, viewed, views, kept}]
  speaker_type      text,                         -- the speaker on the TV stand, else any speaker left in the home
  speaker_style     text,
  speaker_sound     text,
  speaker_price     text,
  speaker_feature   text,
  speaker_use       text,
  catalog_version   text,
  budget_thb        integer check (budget_thb between 0 and 1000000),
  spent_thb         integer check (spent_thb between 0 and 1000000),
  shop_visits       smallint check (shop_visits between 0 and 1000),
  speakers_viewed   smallint check (speakers_viewed between 0 and 1000),
  speakers_bought   smallint check (speakers_bought between 0 and 1000),
  age_range         text,
  device            text check (device in ('mobile','tablet','desktop')),
  duration_sec      integer check (duration_sec between 0 and 86400),
  attention_passed  boolean,
  median_pick_ms    integer check (median_pick_ms is null or median_pick_ms between 0 and 3600000),
  fast_rounds       smallint check (fast_rounds is null or fast_rounds between 0 and 50),
  none_rounds       smallint check (none_rounds is null or none_rounds between 0 and 50),
  quality_flags     text[] not null default '{}' check (cardinality(quality_flags) <= 8),
  quality_ok        boolean,
  app_version       text not null,
  constraint game_resp_size check (
    octet_length(quiz_answers::text) < 4000 and
    octet_length(product_picks::text) < 16000 and
    octet_length(placed::text) < 2000 and
    octet_length(speaker_labels::text) < 24000 and
    octet_length(axis_scores::text) < 500)
);

create index if not exists game_dataset_responses_created_idx on public.game_dataset_responses (created_at desc);

-- Visitors may only add a row. Nobody can read rows through the public API.
alter table public.game_dataset_responses enable row level security;
revoke all on public.game_dataset_responses from anon, authenticated;
grant insert on public.game_dataset_responses to anon, authenticated;

drop policy if exists "visitors insert own game" on public.game_dataset_responses;
create policy "visitors insert own game" on public.game_dataset_responses
  for insert to anon, authenticated
  with check (created_at > now() - interval '5 minutes' and consent_at <= now() + interval '5 minutes');

-- Admin password for the export page: stored only as a SHA-256 hash, in a table nobody can read via the API.
create table if not exists public.game_dataset_admin (
  id         int primary key default 1 check (id = 1),
  key_hash   text not null,
  updated_at timestamptz not null default now()
);
alter table public.game_dataset_admin enable row level security;
revoke all on public.game_dataset_admin from anon, authenticated;

-- Run once in the Supabase SQL editor:  select public.game_dataset_set_admin_key('your-password');
create or replace function public.game_dataset_set_admin_key(p_key text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if length(coalesce(p_key,'')) < 8 then raise exception 'admin key must be at least 8 characters'; end if;
  insert into public.game_dataset_admin (id, key_hash) values (1, encode(extensions.digest(p_key, 'sha256'), 'hex'))
  on conflict (id) do update set key_hash = excluded.key_hash, updated_at = now();
end $$;
revoke all on function public.game_dataset_set_admin_key(text) from public, anon, authenticated;

create or replace function public.game_dataset_check_key(p_key text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.game_dataset_admin a
                 where a.key_hash = encode(extensions.digest(coalesce(p_key,''), 'sha256'), 'hex'));
$$;
revoke all on function public.game_dataset_check_key(text) from public, anon, authenticated;

-- Export for the admin page: returns every row only when the password matches.
create or replace function public.game_dataset_export(p_key text)
returns setof public.game_dataset_responses
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.game_dataset_check_key(p_key) then
    raise exception 'invalid admin key' using errcode = '28000';
  end if;
  return query select * from public.game_dataset_responses r order by r.created_at desc;
end $$;
revoke all on function public.game_dataset_export(text) from public;
grant execute on function public.game_dataset_export(text) to anon, authenticated;

-- Public, aggregate-only count so the landing page can show how many people played.
create or replace function public.game_dataset_count()
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.game_dataset_responses;
$$;
revoke all on function public.game_dataset_count() from public;
grant execute on function public.game_dataset_count() to anon, authenticated;
