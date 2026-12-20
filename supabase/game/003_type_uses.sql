-- 003 (app 3.5.0): answers to the 3 questions before the game, one per speaker kind
-- (A portable, B desktop, C home theater): {portable: {uses: [codes], own: have|want|no, ms}, desktop: …, theater: …}.
-- Run BEFORE the 3.5.0 site goes live: the site sends type_uses, and an insert with an unknown column fails.
-- Adds a column only; no row is changed. Older rows get {}.
begin;
alter table public.game_dataset_responses add column if not exists type_uses jsonb not null default '{}'::jsonb;
alter table public.game_dataset_responses drop constraint if exists game_type_uses_size;
alter table public.game_dataset_responses add constraint game_type_uses_size check (octet_length(type_uses::text) < 2000);
commit;
