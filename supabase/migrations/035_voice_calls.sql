-- AI voice call records (Bland.ai)
create table if not exists voice_calls (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid not null references gmaps_prospects(id) on delete cascade,

  -- Bland.ai identifiers
  bland_call_id text unique,
  pathway_id text,

  -- Call config
  phone_number text not null,
  business_name text,
  business_category text,
  preview_url text,
  script_variant text, -- 'website_pitch' | 'website_pitch_upsell'
  include_voice_agent_upsell boolean default false,

  -- Call outcome (populated by webhook)
  status text not null default 'scheduled',
  -- scheduled | initiated | in_progress | completed | failed | no_answer | voicemail | busy

  duration_seconds integer,
  outcome text, -- interested | callback_requested | not_interested | voicemail | no_answer | wrong_number
  outcome_notes text,
  transcript text,
  recording_url text,
  sentiment text, -- positive | neutral | negative

  -- Follow-up
  callback_requested_at timestamptz,
  callback_scheduled_for timestamptz,
  follow_up_email_sent boolean default false,
  voice_agent_demo_requested boolean default false,

  -- Timestamps
  scheduled_at timestamptz,
  initiated_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_voice_calls_prospect on voice_calls(prospect_id);
create index if not exists idx_voice_calls_status on voice_calls(status);
create index if not exists idx_voice_calls_bland_id on voice_calls(bland_call_id);
create index if not exists idx_voice_calls_outcome on voice_calls(outcome);
create index if not exists idx_voice_calls_created on voice_calls(created_at desc);

create or replace function update_voice_call_timestamp()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_voice_calls_updated_at
  before update on voice_calls
  for each row execute function update_voice_call_timestamp();
