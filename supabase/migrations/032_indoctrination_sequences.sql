-- Indoctrination sequence tracking (pre-call + post-call nurture)
CREATE TABLE IF NOT EXISTS indoctrination_sequences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES outbound_leads(id),
  sequence_type TEXT NOT NULL, -- 'pre_call' or 'post_call'
  current_step INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active', -- 'active','completed','cancelled'
  call_scheduled_at TIMESTAMPTZ, -- for pre-call timing
  call_completed_at TIMESTAMPTZ, -- for post-call timing
  next_send_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  UNIQUE(lead_id, sequence_type)
);

CREATE TABLE IF NOT EXISTS indoctrination_emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sequence_id UUID NOT NULL REFERENCES indoctrination_sequences(id),
  lead_id UUID NOT NULL REFERENCES outbound_leads(id),
  template_key TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  step_number INTEGER NOT NULL,
  sent_at TIMESTAMPTZ,
  opened_at TIMESTAMPTZ,
  status TEXT DEFAULT 'pending',
  resend_message_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_indoc_seq_status ON indoctrination_sequences(status, next_send_at);
CREATE INDEX idx_indoc_seq_lead ON indoctrination_sequences(lead_id);

ALTER TABLE indoctrination_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE indoctrination_emails ENABLE ROW LEVEL SECURITY;
