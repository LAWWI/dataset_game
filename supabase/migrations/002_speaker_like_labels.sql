-- Like / Not Like labels for fine-tuning (implicit: picked speaker = Yes, shown but not picked = No)
alter table public.mbti_dataset_responses
  add column if not exists speaker_labels jsonb not null default '[]'::jsonb,   -- [{round, item, label:"Yes"|"No", attrs:{...}}]
  add column if not exists catalog_version text;

alter table public.mbti_dataset_responses drop constraint if exists mbti_resp_labels_size;
alter table public.mbti_dataset_responses add constraint mbti_resp_labels_size
  check (octet_length(speaker_labels::text) < 24000);
