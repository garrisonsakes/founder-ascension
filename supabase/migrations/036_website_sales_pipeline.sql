-- Aggregate pipeline metrics for the website sales system
create table if not exists website_sales_metrics (
  id uuid primary key default gen_random_uuid(),
  period_date date not null unique,

  -- Scraping
  prospects_scraped integer default 0,
  prospects_qualified integer default 0,

  -- Website generation
  sites_generated integer default 0,
  site_previews_viewed integer default 0,

  -- Email outreach
  emails_sent integer default 0,
  emails_opened integer default 0,
  emails_replied integer default 0,

  -- Voice calls
  calls_initiated integer default 0,
  calls_answered integer default 0,
  calls_interested integer default 0,
  calls_voicemail integer default 0,

  -- Conversions
  deals_pitched integer default 0,
  deals_won integer default 0,
  revenue_closed integer default 0, -- in cents

  created_at timestamptz not null default now()
);

create index if not exists idx_website_sales_metrics_date on website_sales_metrics(period_date desc);

-- Prospect pipeline stages view
create or replace view prospect_pipeline_summary as
select
  status,
  affordability_tier,
  count(*) as count,
  avg(affordability_score) as avg_score,
  sum(estimated_deal_value_low) as total_pipeline_low,
  sum(estimated_deal_value_high) as total_pipeline_high
from gmaps_prospects
group by status, affordability_tier;
