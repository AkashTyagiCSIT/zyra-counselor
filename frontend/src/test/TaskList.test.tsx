import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TaskList } from "../components/TaskList";
import { Task } from "../types";

const mockTasks: Task[] = [
  {
    id: "tsk_001",
    studentId: "stu_001",
    title: "Submit FAFSA application",
    description: "Deadline is approaching. Student has not started the form.",
    status: "todo",
    priority: "urgent",
    dueDate: "2026-06-05",
    createdAt: "2026-05-13T14:00:00Z",
    updatedAt: "2026-05-13T14:00:00Z",
  },
  {
    id: "tsk_002",
    studentId: "stu_001",
    title: "Meet with math tutor",
    description: "Failing algebra — tutoring sessions must begin immediately.",
    status: "completed",
    priority: "high",
    dueDate: "2026-06-01",
    createdAt: "2026-05-21T09:00:00Z",
    updatedAt: "2026-05-30T16:30:00Z",
  },
];

describe("TaskList", () => {
  it("renders all tasks", () => {
    render(<TaskList tasks={mockTasks} onStatusChange={vi.fn()} />);

    expect(screen.getByText("Submit FAFSA application")).toBeInTheDocument();
    expect(screen.getByText("Meet with math tutor")).toBeInTheDocument();
  });

  it("shows the priority badge for each task", () => {
    render(<TaskList tasks={mockTasks} onStatusChange={vi.fn()} />);

    expect(screen.getByText("urgent")).toBeInTheDocument();
    expect(screen.getByText("high")).toBeInTheDocument();
  });

  it("calls onStatusChange with the correct args when status is changed", () => {
    const onStatusChange = vi.fn();
    render(<TaskList tasks={mockTasks} onStatusChange={onStatusChange} />);

    const select = screen.getByLabelText("Update status for Submit FAFSA application");
    fireEvent.change(select, { target: { value: "in_progress" } });

    expect(onStatusChange).toHaveBeenCalledWith("tsk_001", "in_progress");
  });

  it("applies completed styling to finished tasks", () => {
    render(<TaskList tasks={mockTasks} onStatusChange={vi.fn()} />);

    const completedItem = screen.getByLabelText("Meet with math tutor");
    expect(completedItem).toHaveClass("task-completed");
  });

  it("shows empty state when no tasks are provided", () => {
    render(<TaskList tasks={[]} onStatusChange={vi.fn()} />);
    expect(screen.getByText("No tasks assigned.")).toBeInTheDocument();
  });
});
