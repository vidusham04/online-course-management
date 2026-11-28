import { NextResponse } from "next/server";
import db from "../../../lib/db";
import { getStudent } from "../../../lib/auth";

export async function PUT(request) {
  const student = getStudent(request);

  if (!student) {
    return NextResponse.json(
      { message: "Please login first" },
      { status: 401 }
    );
  }

  const { courseId, progress } = await request.json();

  if (!Number.isInteger(progress) ||
      progress < 0 || progress > 100) {
    return NextResponse.json(
      { message: "Invalid progress" },
      { status: 400 }
    );
  }

  const result = db.prepare(`
    UPDATE enrollments
    SET progress = ?
    WHERE student_id = ? AND course_id = ?
  `).run(progress, student.id, courseId);

  if (!result.changes) {
    return NextResponse.json(
      { message: "Enrollment not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Progress updated successfully"
  });
}