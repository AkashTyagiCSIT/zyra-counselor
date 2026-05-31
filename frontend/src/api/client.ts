import { ActionCenterData, Task, TaskStatus, StudentSummary, Message, TaskPriority } from "../types";

const BASE = "/";

export async function fetchStudents(): Promise<StudentSummary[]> {
  const res = await fetch(`${BASE}students`);
  if (!res.ok) throw new Error(`Failed to load students: ${res.status}`);
  return res.json();
}

export async function fetchActionCenter(studentId: string): Promise<ActionCenterData> {
  const res = await fetch(`${BASE}students/${studentId}/action-center`);
  if (!res.ok) throw new Error(`Failed to load action center: ${res.status}`);
  return res.json();
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus
): Promise<Task> {
  const res = await fetch(`${BASE}tasks/${taskId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(`Failed to update task: ${res.status}`);
  return res.json();
}

export async function createTask(
  studentId: string,
  task: { title: string; description: string; priority: TaskPriority; dueDate: string }
): Promise<Task> {
  const res = await fetch(`${BASE}students/${studentId}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });
  if (!res.ok) throw new Error(`Failed to create task: ${res.status}`);
  return res.json();
}

export async function toggleMessageRead(
  messageId: string,
  read: boolean
): Promise<Message> {
  const res = await fetch(`${BASE}messages/${messageId}/read`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ read }),
  });
  if (!res.ok) throw new Error(`Failed to update message: ${res.status}`);
  return res.json();
}
