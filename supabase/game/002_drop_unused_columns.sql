-- 002 (app 3.3.0): drop the columns the game no longer records.
-- mbti_type, axis_scores, quiz_answers: the personality items, removed in 3.2.0.
-- budget_thb: the spending limit, removed in 3.2.0 (spent_thb stays: the total of what is in the home).
-- attention_passed: the quiz's attention-check question; the game never had one, so it was always empty.
-- Run AFTER the 3.3.0 site is live, so no open page still sends these fields.
-- This deletes those columns' values in every row. All game rows so far have them empty or null.
begin;
alter table public.game_dataset_responses drop constraint if exists game_resp_size;
alter table public.game_dataset_responses
  drop column if exists mbti_type,
  drop column if exists axis_scores,
  drop column if exists quiz_answers,
  drop column if exists budget_thb,
  drop column if exists attention_passed;
alter table public.game_dataset_responses add constraint game_resp_size check (
  octet_length(product_picks::text) < 16000 and
  octet_length(placed::text) < 2000 and
  octet_length(speaker_labels::text) < 24000);
commit;
