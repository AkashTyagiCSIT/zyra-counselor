import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { StudentSidebar } from "../components/StudentSidebar";
import { StudentSummary } from "../types";

const mockStudents: StudentSummary[] = [
  {
    id: "stu_001",
    name: "Maya Patel",
    email: "maya.patel@school.edu",
    grade: 11,
    gpa: 3.2,
    counselorId: "csl_001",
    enrollmentStatus: "at_risk",
    urgencyLevel: "high",
    unreadMessageCount: 2,
    openTaskCount: 3,
  },
  {
    id: "stu_002",
    name: "Jordan Lee",
    email: "jordan.lee@school.edu",
    grade: 12,
    gpa: 3.8,
    counselorId: "csl_001",
    enrollmentStatus: "active",
    urgencyLevel: "low",
    unreadMessageCount: 0,
    openTaskCount: 1,
  },
];

describe("StudentSidebar", () => {
  it("renders all students and search filter", () => {
    render(<StudentSidebar students={mockStudents} activeId="stu_001" onSelect={vi.fn()} />);

    expect(screen.getByPlaceholderText("Filter students...")).toBeInTheDocument();
    expect(screen.getByText("Maya Patel")).toBeInTheDocument();
    expect(screen.getByText("Jordan Lee")).toBeInTheDocument();
  });

  it("filters students by search input", () => {
    render(<StudentSidebar students={mockStudents} activeId="stu_001" onSelect={vi.fn()} />);

    const searchInput = screen.getByPlaceholderText("Filter students...");
    fireEvent.change(searchInput, { target: { value: "Jordan" } });

    expect(screen.queryByText("Maya Patel")).not.toBeInTheDocument();
    expect(screen.getByText("Jordan Lee")).toBeInTheDocument();
  });

  it("triggers onSelect callback when clicking on a student button", () => {
    const onSelect = vi.fn();
    render(<StudentSidebar students={mockStudents} activeId="stu_001" onSelect={onSelect} />);

    const jordanBtn = screen.getByText("Jordan Lee");
    fireEvent.click(jordanBtn);

    expect(onSelect).toHaveBeenCalledWith("stu_002");
  });
});
