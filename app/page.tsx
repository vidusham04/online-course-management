"use client";

import { useState, useEffect } from "react";

type Course = {
  id: number;
  title: string;
  description: string;
  duration: string;
  progress?: number;
};

export default function Home() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [student, setStudent] = useState("");
  const [message, setMessage] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolled, setEnrolled] = useState<Course[]>([]);

  async function loadCourses() {
    const res = await fetch("/api/courses");
    if (res.ok) setCourses(await res.json());
  }

  async function loadEnrolled() {
    const res = await fetch("/api/enroll");
    if (res.ok) setEnrolled(await res.json());
  }

  useEffect(() => {
    loadCourses();
  }, []);

  async function authenticate() {
    const res = await fetch(`/api/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    setMessage(data.message);

    if (res.ok && mode === "register") {
      setMode("login");
    }

    if (res.ok && mode === "login") {
      setStudent(data.student.name);
      setMessage("");
      setPassword("");
      loadEnrolled();
    }
  }

  async function enrollCourse(courseId: number) {
    const res = await fetch("/api/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId }),
    });

    const data = await res.json();
    setMessage(data.message);
    loadEnrolled();
  }

  async function updateProgress(
    courseId: number,
    progress: number
  ) {
    const res = await fetch("/api/progress", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, progress }),
    });

    const data = await res.json();
    setMessage(data.message);
    loadEnrolled();
  }

  return (
    <main>
      <header>
        <h1>LearnHub</h1>
        <p>Online Course Management System</p>
      </header>

      {!student ? (
        <div className="auth-card">
          <h2>
            {mode === "login"
              ? "Student Login"
              : "Student Registration"}
          </h2>

          {mode === "register" && (
            <input
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button onClick={authenticate}>
            {mode === "login" ? "Login" : "Register"}
          </button>

          <p>{message}</p>

          <button
            className="secondary"
            onClick={() => {
              setMode(
                mode === "login" ? "register" : "login"
              );
              setMessage("");
            }}
          >
            {mode === "login"
              ? "New Student? Register"
              : "Already Registered? Login"}
          </button>
        </div>
      ) : (
        <div className="container">
          <h2>Welcome, {student}!</h2>
          <p>Student Dashboard</p>

          <div className="stats">
            <div className="stat">
              <h3>{courses.length}</h3>
              <p>Available Courses</p>
            </div>

            <div className="stat">
              <h3>{enrolled.length}</h3>
              <p>Enrolled Courses</p>
            </div>

            <div className="stat">
              <h3>
                {enrolled.filter(
                  (c) => c.progress === 100
                ).length}
              </h3>
              <p>Completed Courses</p>
            </div>
          </div>

          <p className="message">{message}</p>

          <h2>Available Courses</h2>

          <div className="course-grid">
            {courses.map((course) => (
              <div className="course-card" key={course.id}>
                <h3>{course.title}</h3>
                <p>{course.description}</p>
                <p>Duration: {course.duration}</p>

                <button
                  disabled={enrolled.some(
                    (c) => c.id === course.id
                  )}
                  onClick={() => enrollCourse(course.id)}
                >
                  {enrolled.some((c) => c.id === course.id)
                    ? "Enrolled"
                    : "Enroll Now"}
                </button>
              </div>
            ))}
          </div>

          <h2>My Enrolled Courses</h2>

          {enrolled.length === 0 && (
            <p>No courses enrolled yet.</p>
          )}

          <div className="course-grid">
            {enrolled.map((course) => (
              <div className="course-card" key={course.id}>
                <h3>{course.title}</h3>
                <p>Progress: {course.progress}%</p>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${course.progress ?? 0}%`,
                    }}
                  />
                </div>

                <button
                  disabled={course.progress === 100}
                  onClick={() =>
                    updateProgress(
                      course.id,
                      Math.min(
                        100,
                        (course.progress ?? 0) + 25
                      )
                    )
                  }
                >
                  {course.progress === 100
                    ? "Completed"
                    : "Update Progress +25%"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <footer>
        Online Course Management System | LearnHub
      </footer>
    </main>
  );
}