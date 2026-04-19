-- Google Maps scraped prospects pipeline
create table if not exists gmaps_prospects (
  id uuid primary key default gen_random_uuid(),

  -- Business identity
  place_id text unique not null,
  name text not null,
  category text,
  categories text[] default '{}',

  -- Location
  address text,
  city text,
  state text,
  zip text,
  country text default 'US',
  lat double precision,
  lng double precision,

  -- Contact
  phone text,
  email text,
  owner_name text,

  -- Google Maps signals
  rating double precision,
  review_count integer default 0,
  price_level integer, -- 1-4
  is_permanently_closed boolean default false,
  has_website boolean default false, -- must be false to qualify
  google_maps_url text,
  photo_url text,

  -- Affordability scoring
  affordability_score integer default 0, -- 0-100
  affordability_tier text, -- 'tier1' ($10k-$20k), 'tier2' ($5k-$10k), 'tier3' ($3k-$5k)
  estimated_deal_value_low integer,
  estimated_deal_value_high integer,

  -- Pipeline status
  status text not null default 'scraped',
  -- scraped → site_building → site_ready → emailed → called → pitched → won | lost | no_contact

  -- Outreach tracking
  email_campaign_id text,
  email_sequence_id text,
  last_emailed_at timestamptz,
  email_opens integer default 0,
  email_replies integer default 0,

  call_id uuid, -- references voice_calls.id
  last_called_at timestamptz,
  call_outcome text, -- 'answered', 'voicemail', 'no_answer', 'callback_requested', 'interested', 'not_interested'

  -- Website
  website_id uuid, -- references prospect_websites.id
  preview_url text,

  -- AI voice agent upsell flag
  voice_agent_upsell boolean default false,

  -- Notes
  notes text,
  scraped_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_gmaps_prospects_status on gmaps_prospects(status);
create index if not exists idx_gmaps_prospects_city_state on gmaps_prospects(city, state);
create index if not exists idx_gmaps_prospects_category on gmaps_prospects(category);
create index if not exists idx_gmaps_prospects_affordability on gmaps_prospects(affordability_score desc);
create index if not exists idx_gmaps_prospects_tier on gmaps_prospects(affordability_tier);
create index if not exists idx_gmaps_prospects_created on gmaps_prospects(created_at desc);

-- Auto-update updated_at
create or replace function update_gmaps_prospect_timestamp()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_gmaps_prospects_updated_at
  before update on gmaps_prospects
  for each row execute function update_gmaps_prospect_timestamp();

-- Scrape job tracking
create table if not exists gmaps_scrape_jobs (
  id uuid primary key default gen_random_uuid(),
  search_query text not null,
  city text,
  state text,
  category text,
  status text not null default 'pending', -- pending | running | completed | failed
  total_found integer default 0,
  qualified integer default 0,
  disqualified integer default 0,
  error text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_gmaps_scrape_jobs_status on gmaps_scrape_jobs(status);
create index if not exists idx_gmaps_scrape_jobs_created on gmaps_scrape_jobs(created_at desc);
