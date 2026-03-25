-- Idempotency table for webhook deduplication
CREATE TABLE IF NOT EXISTS webhook_idempotency (
  event_id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_webhook_idempotency_source ON webhook_idempotency (source);
CREATE INDEX idx_webhook_idempotency_created ON webhook_idempotency (created_at);

-- Auto-cleanup old entries (> 7 days) via scheduled job
COMMENT ON TABLE webhook_idempotency IS 'Webhook deduplication — stores event IDs to prevent duplicate processing';
