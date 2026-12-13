CREATE TABLE pledges (
  reference TEXT PRIMARY KEY, campaign TEXT NOT NULL, display_name TEXT NOT NULL,
  amount INTEGER NOT NULL, total_paise INTEGER NOT NULL, payment TEXT UNIQUE,
  confirmed_at INTEGER
);
--> statement-breakpoint
CREATE INDEX by_campaign ON pledges(campaign,confirmed_at);
