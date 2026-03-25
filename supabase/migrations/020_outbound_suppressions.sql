CREATE TABLE IF NOT EXISTS outbound_suppressions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  domain TEXT,
  reason TEXT NOT NULL,
  source TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_suppressions_email ON outbound_suppressions(email);
CREATE INDEX idx_suppressions_domain ON outbound_suppressions(domain);
