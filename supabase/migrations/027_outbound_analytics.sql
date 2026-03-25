CREATE TABLE IF NOT EXISTS outbound_analytics (
  id BIGSERIAL PRIMARY KEY,
  period_date DATE NOT NULL,
  period_type TEXT NOT NULL DEFAULT 'daily',
  emails_sent INTEGER DEFAULT 0,
  emails_opened INTEGER DEFAULT 0,
  emails_replied INTEGER DEFAULT 0,
  positive_replies INTEGER DEFAULT 0,
  emails_bounced INTEGER DEFAULT 0,
  emails_unsubscribed INTEGER DEFAULT 0,
  calls_booked INTEGER DEFAULT 0,
  new_leads INTEGER DEFAULT 0,
  sequences_started INTEGER DEFAULT 0,
  sequences_completed INTEGER DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(period_date, period_type)
);
