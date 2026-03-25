CREATE TABLE IF NOT EXISTS outbound_sequences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES outbound_leads(id),
  campaign_id UUID NOT NULL REFERENCES outbound_campaigns(id),
  current_step INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active',
  next_send_at TIMESTAMPTZ,
  enrolled_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  exit_reason TEXT,
  metadata JSONB DEFAULT '{}',
  UNIQUE(lead_id, campaign_id)
);

CREATE INDEX idx_sequences_active ON outbound_sequences(status, next_send_at) WHERE status = 'active';
CREATE INDEX idx_sequences_lead ON outbound_sequences(lead_id);
CREATE INDEX idx_sequences_campaign ON outbound_sequences(campaign_id);
