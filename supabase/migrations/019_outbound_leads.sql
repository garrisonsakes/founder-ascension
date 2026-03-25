CREATE TABLE IF NOT EXISTS outbound_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  company TEXT,
  title TEXT,
  linkedin_url TEXT,
  domain TEXT,
  revenue_tier TEXT,
  industry TEXT,
  employee_count INTEGER,
  icp_score INTEGER DEFAULT 0,
  engagement_score INTEGER DEFAULT 0,
  intent_score INTEGER DEFAULT 0,
  composite_score INTEGER DEFAULT 0,
  enrichment_data JSONB DEFAULT '{}',
  tech_stack TEXT[] DEFAULT '{}',
  recent_funding JSONB,
  segment TEXT,
  tags TEXT[] DEFAULT '{}',
  source TEXT NOT NULL,
  import_id UUID,
  apollo_id TEXT,
  clay_id TEXT,
  close_lead_id TEXT,
  ghl_contact_id TEXT,
  status TEXT DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(email)
);

CREATE INDEX idx_outbound_leads_status ON outbound_leads(status);
CREATE INDEX idx_outbound_leads_score ON outbound_leads(composite_score DESC);
CREATE INDEX idx_outbound_leads_source ON outbound_leads(source);
CREATE INDEX idx_outbound_leads_created ON outbound_leads(created_at);
CREATE INDEX idx_outbound_leads_segment ON outbound_leads(segment);
