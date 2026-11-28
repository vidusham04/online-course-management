import { NextResponse } from "next/server";
import db from "../../../lib/db";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Enter email and password" },
        { status: 400 }
      );
    }

    const student = db.prepare(
      "SELECT * FROM students WHERE email = ?"
    ).get(email);

    if (!student || !(await bcrypt.compare(password, student.password))) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        student_id INTEGER NOT NULL,
        expires INTEGER NOT NULL,
        FOREIGN KEY(student_id) REFERENCES students(id)
      )
    `);

    const token = randomBytes(32).toString("hex");

    db.prepare(
      "INSERT INTO sessions VALUES (?, ?, ?)"
    ).run(token, student.id, Date.now() + 86400000);

    const response = NextResponse.json({
      message: "Login successful",
      student: {
        id: student.id,
        name: student.name,
        email: student.email
      }
    });

    response.cookies.set("session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 86400,
      path: "/"
    });

    return response;

  } catch (error) {
    return NextResponse.json(
      { message: "Login failed" },
      { status: 500 }
    );
  }
}