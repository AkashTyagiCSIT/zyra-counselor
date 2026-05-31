import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useActionCenter } from "./hooks/useActionCenter";
import { useRealTime } from "./hooks/useRealTime";
import { StudentSidebar } from "./components/StudentSidebar";
import { StudentProfile } from "./components/StudentProfile";
import { TaskList } from "./components/TaskList";
import { MessageList } from "./components/MessageList";
import { AddTaskModal } from "./components/AddTaskModal";
import { TaskStatus, TaskPriority } from "./types";
import "./index.css";

const queryClient = new QueryClient();

function ActionCenter() {
  const [activeStudentId, setActiveStudentId] = useState("stu_001");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { query, studentsQuery, updateStatus, addTask, toggleRead } = useActionCenter(activeStudentId);
  const { notifications, clearNotification } = useRealTime(activeStudentId);

  const studentsLoading = studentsQuery.isLoading;
  const studentsError = studentsQuery.isError;
  const dataLoading = query.isLoading;
  const dataError = query.isError;

  function handleStatusChange(taskId: string, status: TaskStatus) {
    updateStatus.mutate({ taskId, status });
  }

  function handleAddTask(task: { title: string; description: string; priority: TaskPriority; dueDate: string }) {
    addTask.mutate(task);
  }

  function handleToggleRead(messageId: string, currentRead: boolean) {
    toggleRead.mutate({ messageId, read: !currentRead });
  }

  if (studentsLoading) {
    return (
      <div className="status-screen">
        <div className="spinner" role="status" aria-label="Loading" />
        <p>Loading counselor roster...</p>
      </div>
    );
  }

  if (studentsError) {
    return (
      <div className="status-screen error">
        <p>Failed to load student roster.</p>
        <button onClick={() => studentsQuery.refetch()}>Retry</button>
      </div>
    );
  }

  const students = studentsQuery.data ?? [];

  return (
    <main className="page">
      <header className="page-header">
        <h1>Counselor Student Action Center</h1>
        <button
          className="btn btn-primary"
          onClick={() => setIsModalOpen(true)}
          disabled={dataLoading || dataError}
        >
          + Add Task
        </button>
      </header>

      <div className="layout">
        <StudentSidebar
          students={students}
          activeId={activeStudentId}
          onSelect={setActiveStudentId}
        />

        {dataLoading ? (
          <div className="status-screen">
            <div className="spinner" />
            <p>Loading student data...</p>
          </div>
        ) : dataError ? (
          <div className="status-screen error">
            <p>Failed to load action center for this student.</p>
            <button onClick={() => query.refetch()}>Retry</button>
          </div>
        ) : (
          <>
            <div className="column-left">
              <StudentProfile
                student={query.data!.student}
                urgencyLevel={query.data!.urgencyLevel}
                unreadMessageCount={query.data!.unreadMessageCount}
              />
              <TaskList
                tasks={query.data!.tasks}
                onStatusChange={handleStatusChange}
              />
            </div>

            <div className="column-right">
              <MessageList
                messages={query.data!.messages}
                onToggleRead={handleToggleRead}
              />
            </div>

          </>
        )}
      </div>

      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddTask}
        isPending={addTask.isPending}
      />

      <div className="toast-container" aria-live="polite">
        {notifications.map((notif) => (
          <div key={notif.id} className="toast">
            <div className="toast-content">
              <div className="toast-header">
                <span className="toast-title">Real-Time Alert</span>
                <span className="toast-time">{notif.timestamp}</span>
              </div>
              <p className="toast-text">{notif.message}</p>
            </div>
            <button
              className="toast-close"
              onClick={() => clearNotification(notif.id)}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ActionCenter />
    </QueryClientProvider>
  );
}
