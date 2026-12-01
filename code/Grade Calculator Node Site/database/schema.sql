-- AI (Claude Opus 5.5) created this schema.sql file for the Course Grade Calculator project,
-- including the sample data at the bottom.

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

-- Sample data (AI-generated)
-- Only inserted while user_version is 0 (a brand-new database), then user_version is set to 1,
-- so the samples are added once and deleted samples don't come back.
-- To reseed, delete database/data/grades.db and restart the app.
-- Rules followed: each course's subsection weights total 100, dropped < max grade count,
-- grades per subsection <= max grade count (0 = no limit), and score <= max score.

INSERT INTO course (id, name, course_id, semester)
SELECT * FROM (VALUES
  (1, 'Software Engineering', 'CS4420',   'Fall 2026'),
  (2, 'Database Systems',     'CS3300',   'Fall 2026'),
  (3, 'Technical Writing',    'ENGL3110', 'Spring 2026')
) WHERE (SELECT user_version FROM pragma_user_version) = 0;

-- (id, course_id, name, weight, max_grade_count, dropped_grade_count)
INSERT INTO subsection (id, course_id, name, weight, max_grade_count, dropped_grade_count)
SELECT * FROM (VALUES
  (1, 1, 'Homework',      30, 5,  1),
  (2, 1, 'Projects',      30, 3,  0),
  (3, 1, 'Exams',         40, 2,  0),
  (4, 2, 'Quizzes',       20, 10, 2),
  (5, 2, 'Labs',          30, 0,  0),
  (6, 2, 'Midterm',       20, 1,  0),
  (7, 2, 'Final Exam',    30, 1,  0),
  (8, 3, 'Essays',        60, 4,  0),
  (9, 3, 'Participation', 40, 0,  0)
) WHERE (SELECT user_version FROM pragma_user_version) = 0;

-- (subsection_id, name, max_score, score)
INSERT INTO grade (subsection_id, name, max_score, score)
SELECT * FROM (VALUES
  (1, 'Homework 1',   10,  9),
  (1, 'Homework 2',   10,  7),
  (1, 'Homework 3',   10,  10),
  (2, 'Project 1',    100, 88),
  (3, 'Exam 1',       100, 82),
  (4, 'Quiz 1',       10,  8),
  (4, 'Quiz 2',       10,  6),
  (4, 'Quiz 3',       10,  10),
  (4, 'Quiz 4',       10,  9),
  (5, 'Lab 1',        20,  18),
  (5, 'Lab 2',        20,  20),
  (6, 'Midterm',      100, 79),
  (8, 'Essay 1',      50,  45),
  (8, 'Essay 2',      50,  41),
  (8, 'Essay 3',      50,  47),
  (8, 'Essay 4',      50,  44),
  (9, 'Week 1-8',     100, 95)
) WHERE (SELECT user_version FROM pragma_user_version) = 0;

PRAGMA user_version = 1;