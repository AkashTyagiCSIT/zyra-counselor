import { useState } from "react";
import { StudentSummary } from "../types";

interface Props {
  students: StudentSummary[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function StudentSidebar({ students, activeId, onSelect }: Props) {
  const [search, setSearch] = useState("");

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside className="sidebar" aria-label="Student Roster">
      <div className="sidebar-search-container">
        <input
          type="text"
          className="search-input"
          placeholder="Filter students..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Filter students by name"
        />
      </div>

      <ul className="student-list" role="list">
        {filtered.map((student) => {
          const isActive = student.id === activeId;
          const urgencyClass = `status-dot status-${student.urgencyLevel}`;

          return (
            <li key={student.id}>
              <button
                className={`student-btn ${isActive ? "student-btn-active" : ""}`}
                onClick={() => onSelect(student.id)}
                aria-current={isActive ? "true" : "false"}
              >
                <div className="student-btn-left">
                  <div className="student-avatar-small">
                    {student.name.charAt(0)}
                  </div>
                  <div className="student-btn-info">
                    <span className="student-btn-name">{student.name}</span>
                    <span className="student-btn-meta">
                      Grade {student.grade} · {student.openTaskCount} {student.openTaskCount === 1 ? "task" : "tasks"}
                    </span>
                  </div>
                </div>

                <div className="student-btn-right">
                  <span className={urgencyClass} title={`${student.urgencyLevel} urgency`} />
                  {student.unreadMessageCount > 0 && (
                    <span className="sidebar-msg-badge" aria-label={`${student.unreadMessageCount} unread messages`}>
                      {student.unreadMessageCount}
                    </span>
                  )}
                </div>
              </button>
            </li>
          );
        })}

        {filtered.length === 0 && (
          <p className="empty-state sidebar-empty">No students found.</p>
        )}
      </ul>
    </aside>
  );
}
