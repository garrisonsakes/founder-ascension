CREATE TABLE IF NOT EXISTS outbound_booking_attribution (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES outbound_leads(id),
  campaign_id UUID REFERENCES outbound_campaigns(id),
  sequence_id UUID REFERENCES outbound_sequences(id),
  email_id UUID REFERENCES outbound_emails(id),
  template_id UUID REFERENCES outbound_templates(id),
  ab_variant TEXT,
  step_number INTEGER,
  booked_at TIMESTAMPTZ DEFAULT now(),
  ghl_appointment_id TEXT,
  ghl_tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}'
);

CREATE INDEX idx_booking_attr_lead ON outbound_booking_attribution(lead_id);
CREATE INDEX idx_booking_attr_campaign ON outbound_booking_attribution(campaign_id);
