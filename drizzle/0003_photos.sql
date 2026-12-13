CREATE TABLE cat_photos (
  id TEXT PRIMARY KEY,
  cat_id TEXT NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
  photo BLOB NOT NULL
);
--> statement-breakpoint
CREATE INDEX cat_photos_cat ON cat_photos(cat_id);
