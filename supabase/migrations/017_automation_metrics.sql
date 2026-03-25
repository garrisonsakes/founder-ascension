-- Aggregated automation metrics (hourly/daily rollup)
CREATE TABLE IF NOT EXISTS automation_metrics (
  id BIGSERIAL PRIMARY KEY,
  source TEXT NOT NULL,
  event_type TEXT NOT NULL,
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  success_count INTEGER NOT NULL DEFAULT 0,
  error_count INTEGER NOT NULL DEFAULT 0,
  avg_duration_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_automation_metrics_source ON automation_metrics (source);
CREATE INDEX idx_automation_metrics_period ON automation_metrics (period_start, period_end);

COMMENT ON TABLE automation_metrics IS 'Hourly/daily rollup of pipeline metrics for analytics dashboard';
