-- Pipeline event logging — tracks every step of webhook processing
CREATE TABLE IF NOT EXISTS automation_events (
  id BIGSERIAL PRIMARY KEY,
  event_id TEXT NOT NULL,
  step TEXT NOT NULL,
  node_id TEXT NOT NULL,
  duration_ms INTEGER,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_automation_events_event ON automation_events (event_id);
CREATE INDEX idx_automation_events_node ON automation_events (node_id);
CREATE INDEX idx_automation_events_step ON automation_events (step);
CREATE INDEX idx_automation_events_created ON automation_events (created_at);

COMMENT ON TABLE automation_events IS 'Step-by-step audit trail for the automation pipeline';
