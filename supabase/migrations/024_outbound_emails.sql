CREATE TABLE IF NOT EXISTS outbound_emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sequence_id UUID REFERENCES outbound_sequences(id),
  campaign_id UUID NOT NULL REFERENCES outbound_campaigns(id),
  lead_id UUID NOT NULL REFERENCES outbound_leads(id),
  template_id UUID REFERENCES outbound_templates(id),
  ab_test_id UUID,
  ab_variant TEXT,
  step_number INTEGER NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  instantly_email_id TEXT,
  sent_at TIMESTAMPTZ,
  opened_at TIMESTAMPTZ,
  clicked_at TIMESTAMPTZ,
  replied_at TIMESTAMPTZ,
  bounced_at TIMESTAMPTZ,
  unsubscribed_at TIMESTAMPTZ,
  status TEXT DEFAULT 'pending',
  error TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_emails_campaign ON outbound_emails(campaign_id);
CREATE INDEX idx_emails_lead ON outbound_emails(lead_id);
CREATE INDEX idx_emails_status ON outbound_emails(status);
CREATE INDEX idx_emails_sent ON outbound_emails(sent_at);
