CREATE TABLE weekly_market_votes (
  week TEXT NOT NULL,
  voter TEXT NOT NULL,
  choice TEXT NOT NULL CHECK (choice IN ('higher', 'lower', 'flat')),
  PRIMARY KEY (week, voter)
) WITHOUT ROWID;

CREATE TABLE weekly_market_results (
  week TEXT PRIMARY KEY,
  start_day TEXT NOT NULL,
  start_paise INTEGER NOT NULL,
  end_day TEXT NOT NULL,
  end_paise INTEGER NOT NULL
);
