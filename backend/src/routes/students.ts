import { Router, Request, Response, NextFunction } from "express";
import { students, tasks, messages } from "../data/mockData";
import { ActionCenterResponse, UrgencyLevel } from "../types";
import { AppError } from "../middleware/errorHandler";

const router = Router();

function computeUrgencyLevel(
  studentTasks: ReturnType<typeof tasks.filter>,
  unreadCount: number
): UrgencyLevel {
  const today = new Date();
  const hasOverdueTasks = studentTasks.some(
    (t) => t.status !== "completed" && new Date(t.dueDate) < today
  );
  const hasUrgentOpenTasks = studentTasks.some(
    (t) => t.status !== "completed" && t.priority === "urgent"
  );

  if (hasOverdueTasks || (hasUrgentOpenTasks && unreadCount >= 2)) return "high";
  if (hasUrgentOpenTasks || unreadCount >= 2) return "medium";
  return "low";
}

// Retrieve roster of all students with summary metrics
router.get("/", (req: Request, res: Response) => {
  const summary = students.map((student) => {
    const studentTasks = tasks.filter((t) => t.studentId === student.id);
    const studentMessages = messages.filter((m) => m.studentId === student.id);
    const unreadMessageCount = studentMessages.filter((m) => !m.read).length;
    const urgencyLevel = computeUrgencyLevel(studentTasks, unreadMessageCount);

    return {
      ...student,
      urgencyLevel,
      unreadMessageCount,
      openTaskCount: studentTasks.filter((t) => t.status !== "completed").length,
    };
  });
  res.json(summary);
});

router.get("/:id/action-center", (req: Request, res: Response, next: NextFunction) => {
  const student = students.find((s) => s.id === req.params.id);

  if (!student) {
    const err: AppError = new Error("Student not found");
    err.statusCode = 404;
    return next(err);
  }

  const studentTasks = tasks.filter((t) => t.studentId === student.id);
  const studentMessages = messages.filter((m) => m.studentId === student.id);
  const unreadMessageCount = studentMessages.filter((m) => !m.read).length;
  const urgencyLevel = computeUrgencyLevel(studentTasks, unreadMessageCount);

  const response: ActionCenterResponse = {
    student,
    tasks: studentTasks,
    messages: studentMessages,
    unreadMessageCount,
    urgencyLevel,
  };

  res.json(response);
});

// Add a new task for a student
router.post("/:id/tasks", (req: Request, res: Response, next: NextFunction) => {
  const student = students.find((s) => s.id === req.params.id);

  if (!student) {
    const err: AppError = new Error("Student not found");
    err.statusCode = 404;
    return next(err);
  }

  const { title, description, priority, dueDate } = req.body;

  if (!title || !priority || !dueDate) {
    const err: AppError = new Error("title, priority, and dueDate are required");
    err.statusCode = 400;
    return next(err);
  }

  const validPriorities = ["urgent", "high", "medium", "low"];
  if (!validPriorities.includes(priority)) {
    const err: AppError = new Error(`priority must be one of: ${validPriorities.join(", ")}`);
    err.statusCode = 400;
    return next(err);
  }

  const newTask = {
    id: `tsk_${String(tasks.length + 1).padStart(3, "0")}`,
    studentId: student.id,
    title,
    description: description || "",
    status: "todo" as const,
    priority: priority as any,
    dueDate,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

// Server-Sent Events (SSE) stream for real-time notification warnings
router.get("/:id/stream", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // Send initial message
  res.write("data: " + JSON.stringify({ type: "connected", message: "Connected to real-time stream" }) + "\n\n");

  const pingInterval = setInterval(() => {
    res.write("data: " + JSON.stringify({ type: "ping" }) + "\n\n");
  }, 10000);

  const mockMessages = [
    "New email received from algebra teacher regarding missed assignments.",
    "Parent sent a query regarding college recommendation status.",
    "Weekly behavioral progress report updated for current student.",
    "Guidance Counselor meeting alert: transcript request is pending review."
  ];

  const eventInterval = setInterval(() => {
    const randomMsg = mockMessages[Math.floor(Math.random() * mockMessages.length)];
    res.write("data: " + JSON.stringify({ type: "notification", message: randomMsg }) + "\n\n");
  }, 25000);

  req.on("close", () => {
    clearInterval(pingInterval);
    clearInterval(eventInterval);
  });
});

export default router;

