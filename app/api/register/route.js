import { NextResponse } from "next/server";
import db from "../../../lib/db";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password || password.length < 8) {
      return NextResponse.json(
        { message: "Enter all fields and at least 8 password characters" },
        { status: 400 }
      );
    }

    const existing = db.prepare(
      "SELECT id FROM students WHERE email = ?"
    ).get(email);

    if (existing) {
      return NextResponse.json(
        { message: "Email already registered" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    db.prepare(
      "INSERT INTO students (name, email, password) VALUES (?, ?, ?)"
    ).run(name, email, hashedPassword);

    return NextResponse.json(
      { message: "Registration successful" },
      { status: 201 }
    );

  } catch (error) {
    return NextResponse.json(
      { message: "Registration failed" },
      { status: 500 }
    );
  }
}