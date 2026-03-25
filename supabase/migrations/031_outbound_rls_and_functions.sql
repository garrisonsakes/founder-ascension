-- Enable RLS on all outbound tables (service role bypasses)
ALTER TABLE outbound_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_suppressions ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_ab_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE instantly_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE instantly_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_booking_attribution ENABLE ROW LEVEL SECURITY;

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_outbound_leads_updated BEFORE UPDATE ON outbound_leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_outbound_templates_updated BEFORE UPDATE ON outbound_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_outbound_campaigns_updated BEFORE UPDATE ON outbound_campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_instantly_accounts_updated BEFORE UPDATE ON instantly_accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
