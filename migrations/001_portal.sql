CREATE TABLE IF NOT EXISTS portal_workspace (
  id TEXT PRIMARY KEY,
  payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS exam_attempts (
  id TEXT PRIMARY KEY,
  exam_id TEXT NOT NULL,
  exam_title TEXT NOT NULL,
  course_code TEXT NOT NULL,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  group_name TEXT NOT NULL,
  started_at TEXT NOT NULL,
  deadline TEXT NOT NULL,
  status TEXT NOT NULL,
  question_snapshot TEXT NOT NULL,
  submitted_at TEXT,
  reason TEXT,
  result TEXT,
  manual_marks TEXT,
  UNIQUE (exam_id, student_id)
);
CREATE TABLE IF NOT EXISTS exam_answers (
  attempt_id TEXT NOT NULL REFERENCES exam_attempts(id),
  question_id TEXT NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (attempt_id, question_id)
);
CREATE TABLE IF NOT EXISTS exam_attempt_details (
  attempt_id TEXT PRIMARY KEY REFERENCES exam_attempts(id),
  assessment_type TEXT NOT NULL
);
