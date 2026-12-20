-- Full schema for the dataset project (verdict-dataset). Same as migrations 001 + 002 + 003 run in order.

-- MBTI x Product preference dataset (Verdict CE69-30)
-- One row per finished response. Anonymous: no name, email or phone is stored.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.mbti_dataset_responses (
  id                   uuid primary key default gen_random_uuid(),
  created_at           timestamptz not null default now(),
  respondent_id        uuid not null,                -- random id kept in the visitor's browser
  consent_version      text not null,
  consent_at           timestamptz not null,
  mbti_type            text not null check (mbti_type ~ '^[EI][SN][TF][JP]$'),
  axis_scores          jsonb not null,               -- {"E":67,"S":33,...} percent per pole
  quiz_answers         jsonb not null,               -- [{q, axis, choice, pole}]
  product_picks        jsonb not null,               -- [{round, kind, shown, picked, ms}]
  speaker_type         text,                         -- portable | smart | bookshelf | party
  speaker_style        text,                         -- minimal | retro | rugged | rgb
  speaker_sound        text,                         -- bass | balanced | vocal | surround
  speaker_price        text,                         -- budget | mid | upper | premium
  speaker_feature      text,                         -- waterproof | battery | assistant | multiroom
  speaker_use          text,                         -- room | outdoor | party | desk
  speaker_in_mixed     smallint not null default 0,  -- times a speaker won a mixed-category round
  mixed_rounds         smallint not null default 0,
  age_range            text,                         -- optional
  device               text check (device in ('mobile','tablet','desktop')),
  duration_sec         integer check (duration_sec between 0 and 86400),
  app_version          text not null,
  constraint mbti_resp_size check (
    octet_length(quiz_answers::text) < 8000 and
    octet_length(product_picks::text) < 16000 and
    octet_length(axis_scores::text) < 500)
);

create index if not exists mbti_dataset_responses_created_idx on public.mbti_dataset_responses (created_at desc);
create index if not exists mbti_dataset_responses_type_idx on public.mbti_dataset_responses (mbti_type);

-- Visitors may only add a row. Nobody can read rows through the public API.
alter table public.mbti_dataset_responses enable row level security;
revoke all on public.mbti_dataset_responses from anon, authenticated;
grant insert on public.mbti_dataset_responses to anon, authenticated;

drop policy if exists "visitors insert own response" on public.mbti_dataset_responses;
create policy "visitors insert own response" on public.mbti_dataset_responses
  for insert to anon, authenticated
  with check (created_at > now() - interval '5 minutes' and consent_at <= now() + interval '5 minutes');

-- Admin password for the export page: stored only as a SHA-256 hash, in a table nobody can read via the API.
create table if not exists public.mbti_dataset_admin (
  id         int primary key default 1 check (id = 1),
  key_hash   text not null,
  updated_at timestamptz not null default now()
);
alter table public.mbti_dataset_admin enable row level security;
revoke all on public.mbti_dataset_admin from anon, authenticated;

-- Run once in the Supabase SQL editor:  select public.mbti_dataset_set_admin_key('your-password');
create or replace function public.mbti_dataset_set_admin_key(p_key text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if length(coalesce(p_key,'')) < 8 then raise exception 'admin key must be at least 8 characters'; end if;
  insert into public.mbti_dataset_admin (id, key_hash) values (1, encode(extensions.digest(p_key, 'sha256'), 'hex'))
  on conflict (id) do update set key_hash = excluded.key_hash, updated_at = now();
end $$;
revoke all on function public.mbti_dataset_set_admin_key(text) from public, anon, authenticated;

create or replace function public.mbti_dataset_check_key(p_key text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.mbti_dataset_admin a
                 where a.key_hash = encode(extensions.digest(coalesce(p_key,''), 'sha256'), 'hex'));
$$;
revoke all on function public.mbti_dataset_check_key(text) from public, anon, authenticated;

-- Export for the admin page: returns every row only when the password matches.
create or replace function public.mbti_dataset_export(p_key text)
returns setof public.mbti_dataset_responses
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.mbti_dataset_check_key(p_key) then
    raise exception 'invalid admin key' using errcode = '28000';
  end if;
  return query select * from public.mbti_dataset_responses r order by r.created_at desc;
end $$;
revoke all on function public.mbti_dataset_export(text) from public;
grant execute on function public.mbti_dataset_export(text) to anon, authenticated;

-- Public, aggregate-only count so the landing page can show how many people took part.
create or replace function public.mbti_dataset_count()
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.mbti_dataset_responses;
$$;
revoke all on function public.mbti_dataset_count() from public;
grant execute on function public.mbti_dataset_count() to anon, authenticated;

-- Like / Not Like labels for fine-tuning (implicit: picked speaker = Yes, shown but not picked = No)
alter table public.mbti_dataset_responses
  add column if not exists speaker_labels jsonb not null default '[]'::jsonb,   -- [{round, item, label:"Yes"|"No", attrs:{...}}]
  add column if not exists catalog_version text;

alter table public.mbti_dataset_responses drop constraint if exists mbti_resp_labels_size;
alter table public.mbti_dataset_responses add constraint mbti_resp_labels_size
  check (octet_length(speaker_labels::text) < 24000);

-- Quality flags per response. Nothing is dropped; flags let the dataset be filtered.
alter table public.mbti_dataset_responses
  add column if not exists attention_passed boolean,
  add column if not exists median_pick_ms integer,
  add column if not exists fast_rounds smallint,
  add column if not exists none_rounds smallint,
  add column if not exists quality_flags text[] not null default '{}',
  add column if not exists quality_ok boolean;

alter table public.mbti_dataset_responses
  add constraint mbti_resp_quality_flags_size check (cardinality(quality_flags) <= 8),
  add constraint mbti_resp_quality_nums check (
    (median_pick_ms is null or median_pick_ms between 0 and 3600000)
    and (fast_rounds is null or fast_rounds between 0 and 50)
    and (none_rounds is null or none_rounds between 0 and 50));
