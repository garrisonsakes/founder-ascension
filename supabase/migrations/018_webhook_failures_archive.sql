-- Archive table for resolved webhook failures (mirrors webhook_failures schema)
CREATE TABLE IF NOT EXISTS webhook_failures_archive (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  payload JSONB,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  next_retry_at TIMESTAMPTZ,
  resolved BOOLEAN DEFAULT true,
  resolved_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ
);

CREATE INDEX idx_wfa_archived ON webhook_failures_archive (archived_at);
CREATE INDEX idx_wfa_event_type ON webhook_failures_archive (event_type);

COMMENT ON TABLE webhook_failures_archive IS 'Long-term archive of resolved webhook failures — pruned from active table after 30 days';
