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
