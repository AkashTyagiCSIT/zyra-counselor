import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../src/index";
import { tasks } from "../src/data/mockData";

describe("GET /students/:id/action-center", () => {
  it("returns 200 with correct shape for a valid student", async () => {
    const res = await request(app).get("/students/stu_001/action-center");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("student");
    expect(res.body).toHaveProperty("tasks");
    expect(res.body).toHaveProperty("messages");
    expect(res.body).toHaveProperty("unreadMessageCount");
    expect(res.body).toHaveProperty("urgencyLevel");
  });

  it("returns only tasks and messages belonging to the requested student", async () => {
    const res = await request(app).get("/students/stu_001/action-center");

    expect(res.status).toBe(200);
    res.body.tasks.forEach((t: { studentId: string }) => {
      expect(t.studentId).toBe("stu_001");
    });
    res.body.messages.forEach((m: { studentId: string }) => {
      expect(m.studentId).toBe("stu_001");
    });
  });

  it("returns the correct unread message count", async () => {
    const res = await request(app).get("/students/stu_001/action-center");

    expect(res.status).toBe(200);
    expect(res.body.unreadMessageCount).toBe(2);
  });

  it("returns 404 for a student that does not exist", async () => {
    const res = await request(app).get("/students/stu_999/action-center");

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error");
    expect(res.body).toHaveProperty("requestId");
  });
});

describe("PATCH /tasks/:taskId/status", () => {
  beforeEach(() => {
    const task = tasks.find((t) => t.id === "tsk_001");
    if (task) task.status = "todo";
  });

  it("updates a task status and returns the updated task", async () => {
    const res = await request(app)
      .patch("/tasks/tsk_001/status")
      .send({ status: "completed" });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("completed");
    expect(res.body.id).toBe("tsk_001");
  });

  it("returns 400 for an invalid status value", async () => {
    const res = await request(app)
      .patch("/tasks/tsk_001/status")
      .send({ status: "done" });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
    expect(res.body).toHaveProperty("requestId");
  });

  it("returns 404 for a task that does not exist", async () => {
    const res = await request(app)
      .patch("/tasks/tsk_999/status")
      .send({ status: "completed" });

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error");
    expect(res.body).toHaveProperty("requestId");
  });
});

describe("GET /students", () => {
  it("returns all students with calculated metrics", async () => {
    const res = await request(app).get("/students");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty("urgencyLevel");
    expect(res.body[0]).toHaveProperty("unreadMessageCount");
  });
});

describe("POST /students/:id/tasks", () => {
  it("creates a new task and returns it", async () => {
    const payload = {
      title: "Submit GPA transcript",
      description: "Submit to counselor office",
      priority: "high",
      dueDate: "2026-06-15",
    };

    const res = await request(app)
      .post("/students/stu_001/tasks")
      .send(payload);

    expect(res.status).toBe(201);
    expect(res.body.title).toBe(payload.title);
    expect(res.body.priority).toBe(payload.priority);
    expect(res.body.status).toBe("todo");
  });

  it("returns 400 for missing required fields", async () => {
    const res = await request(app)
      .post("/students/stu_001/tasks")
      .send({ title: "No Priority Or DueDate" });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("required");
  });
});

describe("PATCH /messages/:messageId/read", () => {
  it("updates the read status of a message", async () => {
    const res = await request(app)
      .patch("/messages/msg_001/read")
      .send({ read: true });

    expect(res.status).toBe(200);
    expect(res.body.read).toBe(true);
  });

  it("returns 400 for invalid read type", async () => {
    const res = await request(app)
      .patch("/messages/msg_001/read")
      .send({ read: "yes" });

    expect(res.status).toBe(400);
  });
});

describe("Request ID Middleware", () => {
  it("attaches X-Request-ID to all responses", async () => {
    const res = await request(app).get("/students");
    expect(res.headers).toHaveProperty("x-request-id");
  });
});

