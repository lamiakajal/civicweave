export const TASK_STATUSES = ["assigned", "in_progress", "completed"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  assigned: "Assigned",
  in_progress: "In Progress",
  completed: "Completed",
};
