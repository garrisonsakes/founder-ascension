CREATE TABLE IF NOT EXISTS instantly_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  sending_domain TEXT NOT NULL,
  daily_limit INTEGER DEFAULT 40,
  warmup_status TEXT DEFAULT 'warming',
  warmup_reputation REAL,
  is_active BOOLEAN DEFAULT true,
  instantly_account_id TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
