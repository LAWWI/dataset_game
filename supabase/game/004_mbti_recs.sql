-- 004 (app 3.6.0): the personality profile is back (12 items), and the answers to the in-game recommendation cards.
-- Run BEFORE the 3.6.0 site goes live: the site sends these fields, and an insert with an unknown column fails.
-- Adds columns only; no row is changed. Older rows get null / {} / [].
begin;
alter table public.game_dataset_responses
  add column if not exists mbti_type    text check (mbti_type is null or mbti_type ~ '^[EI][SN][TF][JP]$'),
  add column if not exists axis_scores  jsonb not null default '{}'::jsonb,   -- {E: 0-100, I: …, S, N, T, F, J, P}
  add column if not exists quiz_answers jsonb not null default '[]'::jsonb,   -- [{q, axis, value 1-5, left, lean, ms}]
  add column if not exists rec_feedback jsonb not null default '[]'::jsonb;   -- [{item, basis: similar|random, from, answer: yes|no, placed, ms, t}]
alter table public.game_dataset_responses drop constraint if exists game_mbti_recs_size;
alter table public.game_dataset_responses add constraint game_mbti_recs_size check (
  octet_length(axis_scores::text) < 500 and
  octet_length(quiz_answers::text) < 4000 and
  octet_length(rec_feedback::text) < 3000);
commit;
