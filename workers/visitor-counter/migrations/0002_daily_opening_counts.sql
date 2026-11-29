CREATE TABLE visit_day_openings (
  ist_day TEXT PRIMARY KEY,
  tracked_at_midnight INTEGER NOT NULL CHECK (tracked_at_midnight >= 0)
);

-- Capture the total immediately before the first counted visit of each India day.
CREATE TRIGGER capture_visit_day_opening
BEFORE UPDATE OF total ON site_visits
WHEN NEW.total > OLD.total
BEGIN
  INSERT INTO visit_day_openings (ist_day, tracked_at_midnight)
  VALUES (date('now', '+330 minutes'), OLD.total)
  ON CONFLICT(ist_day) DO NOTHING;
END;
