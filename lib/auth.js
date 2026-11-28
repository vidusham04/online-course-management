import db from "./db";

export function getStudent(request) {
  const token = request.cookies.get("session")?.value;

  if (!token) return null;

  return db.prepare(`
    SELECT students.id, students.name, students.email
    FROM sessions
    JOIN students ON students.id = sessions.student_id
    WHERE sessions.token = ? AND sessions.expires > ?
  `).get(token, Date.now());
}