import { create } from "zustand";

interface TaskUpdateStore {
  updatingTaskIds: Set<string>;
  markUpdating: (taskId: string) => void;
  unmarkUpdating: (taskId: string) => void;
}

export const useTaskUpdateStore = create<TaskUpdateStore>((set) => ({
  updatingTaskIds: new Set(),

  markUpdating: (taskId) =>
    set((state) => ({
      updatingTaskIds: new Set([...state.updatingTaskIds, taskId]),
    })),

  unmarkUpdating: (taskId) =>
    set((state) => {
      const next = new Set(state.updatingTaskIds);
      next.delete(taskId);
      return { updatingTaskIds: next };
    }),
}));
