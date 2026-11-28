import Database from "better-sqlite3";

const db = new Database("courses.db");

db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT UNIQUE NOT NULL,
    description TEXT,
    duration TEXT
  );

  CREATE TABLE IF NOT EXISTS enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    progress INTEGER DEFAULT 0
      CHECK(progress BETWEEN 0 AND 100),
    UNIQUE(student_id, course_id),
    FOREIGN KEY(student_id) REFERENCES students(id),
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  INSERT OR IGNORE INTO courses
  (title, description, duration)
  VALUES
  ('Python Programming', 'Learn Python basics', '4 Weeks'),
  ('Java Programming', 'Learn Java programming', '6 Weeks'),
  ('Web Development', 'Learn HTML, CSS and JavaScript', '8 Weeks'),
  ('Database Management', 'Learn SQL and databases', '5 Weeks'),
  ('Cloud Computing', 'Learn cloud fundamentals', '6 Weeks'),
  ('Artificial Intelligence', 'Introduction to AI', '8 Weeks');
`);

export default db;