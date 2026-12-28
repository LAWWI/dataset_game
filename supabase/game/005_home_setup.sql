-- 005 (app 3.14.0): the home the player set up in the pixel-art game (from 3.13.0), and the home's
-- Comfort / Harmony / Luxury score at the end. Neither was stored before.
-- Run BEFORE the 3.14.0 site goes live: the site sends these fields, and an insert with an unknown column fails.
-- Adds columns only; no row is changed. Older rows get {}.
begin;
alter table public.game_dataset_responses
  add column if not exists home_setup jsonb not null default '{}'::jsonb,  -- {home_type, theme, palette, mood, lights_on, item_colors: {spot: hex}}
  add column if not exists home_stats jsonb not null default '{}'::jsonb;  -- {comfort, harmony, luxury, synergy_bonus, vibe}
alter table public.game_dataset_responses drop constraint if exists game_home_setup_size;
alter table public.game_dataset_responses add constraint game_home_setup_size check (
  octet_length(home_setup::text) < 3000 and
  octet_length(home_stats::text) < 500);
commit;
