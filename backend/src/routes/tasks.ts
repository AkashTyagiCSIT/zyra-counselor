import { Router, Request, Response, NextFunction } from "express";
import { tasks } from "../data/mockData";
import { TaskStatus, UpdateTaskStatusBody } from "../types";
import { AppError } from "../middleware/errorHandler";

const router = Router();

const VALID_STATUSES: TaskStatus[] = ["todo", "in_progress", "completed"];

router.patch("/:taskId/status", (req: Request, res: Response, next: NextFunction) => {
  const { status } = req.body as UpdateTaskStatusBody;

  if (!status || !VALID_STATUSES.includes(status)) {
    const err: AppError = new Error(
      `status must be one of: ${VALID_STATUSES.join(", ")}`
    );
    err.statusCode = 400;
    return next(err);
  }

  const task = tasks.find((t) => t.id === req.params.taskId);

  if (!task) {
    const err: AppError = new Error("Task not found");
    err.statusCode = 404;
    return next(err);
  }

  task.status = status;
  task.updatedAt = new Date().toISOString();

  res.json(task);
});

export default router;
