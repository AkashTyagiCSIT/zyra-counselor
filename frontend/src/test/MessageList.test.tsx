import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MessageList } from "../components/MessageList";
import { Message } from "../types";

const mockMessages: Message[] = [
  {
    id: "msg_001",
    studentId: "stu_001",
    from: "Mrs. Thompson (Math)",
    subject: "Maya missing assignments",
    preview: "Maya has not submitted the last three homework sets...",
    read: false,
    receivedAt: "2026-05-30T08:30:00Z",
  },
  {
    id: "msg_002",
    studentId: "stu_001",
    from: "Maya Patel",
    subject: "Can we meet this week?",
    preview: "Hi, I was wondering if you had any time to chat about my grades...",
    read: true,
    receivedAt: "2026-05-29T17:00:00Z",
  },
];

describe("MessageList", () => {
  it("renders messages list", () => {
    render(<MessageList messages={mockMessages} onToggleRead={vi.fn()} />);

    expect(screen.getByText("Mrs. Thompson (Math)")).toBeInTheDocument();
    expect(screen.getByText("Maya Patel")).toBeInTheDocument();
    expect(screen.getByText("Maya missing assignments")).toBeInTheDocument();
  });

  it("renders unread indicator dot for unread messages", () => {
    render(<MessageList messages={mockMessages} onToggleRead={vi.fn()} />);

    const thompsonBtn = screen.getByLabelText("Mark message from Mrs. Thompson (Math) as read");
    expect(thompsonBtn.querySelector(".unread-dot")).toBeInTheDocument();

    const patelBtn = screen.getByLabelText("Mark message from Maya Patel as unread");
    expect(patelBtn.querySelector(".unread-dot")).toBeNull();
  });

  it("calls onToggleRead when a message is clicked", () => {
    const onToggleRead = vi.fn();
    render(<MessageList messages={mockMessages} onToggleRead={onToggleRead} />);

    const patelBtn = screen.getByLabelText("Mark message from Maya Patel as unread");
    fireEvent.click(patelBtn);

    expect(onToggleRead).toHaveBeenCalledWith("msg_002", true);
  });
});
