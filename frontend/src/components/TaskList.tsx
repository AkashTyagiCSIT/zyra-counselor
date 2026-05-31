import { Task, TaskStatus, TaskPriority } from "../types";
import { useTaskUpdateStore } from "../store/taskStore";

const priorityClass: Record<TaskPriority, string> = {
  urgent: "badge badge-urgent",
  high: "badge badge-high",
  medium: "badge badge-medium",
  low: "badge badge-low",
};

const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "To do" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
];

interface Props {
  tasks: Task[];
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export function TaskList({ tasks, onStatusChange }: Props) {
  const updatingTaskIds = useTaskUpdateStore((s) => s.updatingTaskIds);

  if (tasks.length === 0) {
    return <p className="empty-state">No tasks assigned.</p>;
  }

  return (
    <div className="card">
      <h3 className="section-title">Tasks</h3>
      <ul className="task-list" role="list">
        {tasks.map((task) => {
          const isUpdating = updatingTaskIds.has(task.id);
          const isOverdue =
            task.status !== "completed" && new Date(task.dueDate) < new Date();

          return (
            <li
              key={task.id}
              className={`task-item ${task.status === "completed" ? "task-completed" : ""}`}
              aria-label={task.title}
            >
              <div className="task-top">
                <span className="task-title">{task.title}</span>
                <span className={priorityClass[task.priority]}>{task.priority}</span>
              </div>

              <p className="task-description">{task.description}</p>

              <div className="task-bottom">
                <span className={`task-due ${isOverdue ? "task-overdue" : ""}`}>
                  Due {new Date(task.dueDate).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                  {isOverdue && " · Overdue"}
                </span>

                <select
                  className="status-select"
                  value={task.status}
                  disabled={isUpdating}
                  aria-label={`Update status for ${task.title}`}
                  onChange={(e) =>
                    onStatusChange(task.id, e.target.value as TaskStatus)
                  }
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
