import { NextResponse } from "next/server";
import db from "../../../lib/db";
import { getStudent } from "../../../lib/auth";

export async function POST(request) {
  const student = getStudent(request);

  if (!student) {
    return NextResponse.json(
      { message: "Please login first" },
      { status: 401 }
    );
  }

  const { courseId } = await request.json();

  const course = db.prepare(
    "SELECT id FROM courses WHERE id = ?"
  ).get(courseId);

  if (!course) {
    return NextResponse.json(
      { message: "Course not found" },
      { status: 404 }
    );
  }

  const result = db.prepare(`
    INSERT OR IGNORE INTO enrollments
    (student_id, course_id, progress)
    VALUES (?, ?, 0)
  `).run(student.id, courseId);

  return NextResponse.json({
    message: result.changes
      ? "Enrollment successful"
      : "Already enrolled"
  });
}

export async function GET(request) {
  const student = getStudent(request);

  if (!student) {
    return NextResponse.json(
      { message: "Please login first" },
      { status: 401 }
    );
  }

  const courses = db.prepare(`
    SELECT courses.*, enrollments.progress
    FROM enrollments
    JOIN courses ON courses.id = enrollments.course_id
    WHERE enrollments.student_id = ?
  `).all(student.id);

  return NextResponse.json(courses);
}