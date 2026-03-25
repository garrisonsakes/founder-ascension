CREATE TABLE IF NOT EXISTS instantly_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outbound_campaign_id UUID NOT NULL REFERENCES outbound_campaigns(id),
  instantly_campaign_id TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  last_synced_at TIMESTAMPTZ,
  sync_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);
