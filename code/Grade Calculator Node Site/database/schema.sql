-- AI (Claude Opus 5.5) created this schema.sql file for the Course Grade Calculator project.

-- Course Grade Calculator schema (SQLite)
-- Runs on every startup; IF NOT EXISTS leaves existing tables and data untouched.
-- Only raw inputs are stored. Averages and end grades are computed in the model classes.

CREATE TABLE IF NOT EXISTS course (
  id        INTEGER PRIMARY KEY,
  name      TEXT NOT NULL CHECK (name <> ''),
  course_id TEXT NOT NULL CHECK (course_id <> ''),
  semester  TEXT NOT NULL CHECK (semester <> ''),
  UNIQUE (course_id, semester)
) STRICT;

CREATE TABLE IF NOT EXISTS subsection (
  id                  INTEGER PRIMARY KEY,
  course_id           INTEGER NOT NULL REFERENCES course(id) ON DELETE CASCADE,
  name                TEXT NOT NULL CHECK (name <> ''),
  weight              INTEGER NOT NULL CHECK (weight BETWEEN 0 AND 100),
  max_grade_count     INTEGER NOT NULL CHECK (max_grade_count >= 0),
  dropped_grade_count INTEGER NOT NULL CHECK (dropped_grade_count >= 0),
  CHECK (max_grade_count = 0 OR dropped_grade_count < max_grade_count)
) STRICT;

CREATE TABLE IF NOT EXISTS grade (
  id            INTEGER PRIMARY KEY,
  subsection_id INTEGER NOT NULL REFERENCES subsection(id) ON DELETE CASCADE,
  name          TEXT NOT NULL CHECK (name <> ''),
  max_score     INTEGER NOT NULL CHECK (max_score > 0),
  score         REAL NOT NULL CHECK (score >= 0 AND score <= max_score)
) STRICT;

CREATE INDEX IF NOT EXISTS idx_subsection_course ON subsection(course_id);
CREATE INDEX IF NOT EXISTS idx_grade_subsection ON grade(subsection_id);