-- Auto-generated websites for Google Maps prospects
create table if not exists prospect_websites (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid not null references gmaps_prospects(id) on delete cascade,

  -- Generated content
  html text not null,
  business_name text not null,
  business_category text,
  tagline text,
  services text[] default '{}',
  color_scheme text default 'professional', -- professional | warm | bold | modern

  -- Generation metadata
  generated_by text default 'claude-sonnet-4-6',
  generation_prompt text,
  generation_tokens_used integer,

  -- Delivery
  preview_url text, -- /preview/[id]
  is_published boolean default false,
  custom_domain text,

  -- Engagement tracking
  preview_views integer default 0,
  last_viewed_at timestamptz,

  -- Status
  status text not null default 'generated', -- generating | generated | delivered | claimed

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_prospect_websites_prospect on prospect_websites(prospect_id);
create index if not exists idx_prospect_websites_status on prospect_websites(status);
create index if not exists idx_prospect_websites_created on prospect_websites(created_at desc);

create or replace function update_prospect_website_timestamp()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_prospect_websites_updated_at
  before update on prospect_websites
  for each row execute function update_prospect_website_timestamp();
