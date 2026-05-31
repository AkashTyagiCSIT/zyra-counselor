import { Student, UrgencyLevel } from "../types";

const urgencyConfig: Record<UrgencyLevel, { label: string; className: string }> = {
  high: { label: "High urgency", className: "badge badge-urgent" },
  medium: { label: "Medium urgency", className: "badge badge-high" },
  low: { label: "Low urgency", className: "badge badge-low" },
};

interface Props {
  student: Student;
  urgencyLevel: UrgencyLevel;
  unreadMessageCount: number;
}

export function StudentProfile({ student, urgencyLevel, unreadMessageCount }: Props) {
  const urgency = urgencyConfig[urgencyLevel];

  return (
    <div className="card">
      <div className="profile-header">
        <div className="avatar">{student.name.charAt(0)}</div>
        <div>
          <h2 className="student-name">{student.name}</h2>
          <p className="student-meta">
            Grade {student.grade} &middot; GPA {student.gpa.toFixed(1)} &middot;{" "}
            {student.email}
          </p>
        </div>
      </div>

      <div className="badge-row">
        <span className={urgency.className}>{urgency.label}</span>
        <span
          className={`badge ${student.enrollmentStatus === "at_risk" ? "badge-urgent" : "badge-low"}`}
        >
          {student.enrollmentStatus === "at_risk" ? "At risk" : "Active"}
        </span>
        {unreadMessageCount > 0 && (
          <span className="badge badge-messages">
            {unreadMessageCount} unread {unreadMessageCount === 1 ? "message" : "messages"}
          </span>
        )}
      </div>
    </div>
  );
}
