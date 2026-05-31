import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchActionCenter, updateTaskStatus, fetchStudents, createTask, toggleMessageRead } from "../api/client";
import { useTaskUpdateStore } from "../store/taskStore";
import { ActionCenterData, TaskStatus, TaskPriority } from "../types";

export function useActionCenter(studentId: string) {
  const queryClient = useQueryClient();
  const { markUpdating, unmarkUpdating } = useTaskUpdateStore();

  const studentsQuery = useQuery({
    queryKey: ["students"],
    queryFn: fetchStudents,
  });

  const query = useQuery({
    queryKey: ["actionCenter", studentId],
    queryFn: () => fetchActionCenter(studentId),
    enabled: !!studentId,
  });

  const updateStatus = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      updateTaskStatus(taskId, status),

    onMutate: async ({ taskId, status }) => {
      markUpdating(taskId);

      await queryClient.cancelQueries({ queryKey: ["actionCenter", studentId] });

      const previous = queryClient.getQueryData<ActionCenterData>([
        "actionCenter",
        studentId,
      ]);

      queryClient.setQueryData<ActionCenterData>(
        ["actionCenter", studentId],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            tasks: old.tasks.map((t) =>
              t.id === taskId ? { ...t, status } : t
            ),
          };
        }
      );

      return { previous };
    },

    onError: (_err, { taskId }, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["actionCenter", studentId], context.previous);
      }
      unmarkUpdating(taskId);
    },

    onSuccess: (_data, { taskId }) => {
      unmarkUpdating(taskId);
      queryClient.invalidateQueries({ queryKey: ["actionCenter", studentId] });
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });

  const addTask = useMutation({
    mutationFn: (task: { title: string; description: string; priority: TaskPriority; dueDate: string }) =>
      createTask(studentId, task),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["actionCenter", studentId] });
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });

  const toggleRead = useMutation({
    mutationFn: ({ messageId, read }: { messageId: string; read: boolean }) =>
      toggleMessageRead(messageId, read),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["actionCenter", studentId] });
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });

  return { query, studentsQuery, updateStatus, addTask, toggleRead };
}
