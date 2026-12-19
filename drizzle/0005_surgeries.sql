CREATE TABLE surgeries (
  id TEXT PRIMARY KEY,
  cat TEXT NOT NULL,
  performed TEXT NOT NULL,
  procedure_type TEXT NOT NULL,
  total INTEGER NOT NULL,
  covered INTEGER NOT NULL,
  photo TEXT,
  bill TEXT,
  share_bill INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 0,
  edited INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX surgeries_by_date ON surgeries(published,performed);
