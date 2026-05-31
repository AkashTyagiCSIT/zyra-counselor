import { Router, Request, Response, NextFunction } from "express";
import { messages } from "../data/mockData";
import { AppError } from "../middleware/errorHandler";

const router = Router();

router.patch("/:messageId/read", (req: Request, res: Response, next: NextFunction) => {
  const { read } = req.body;

  if (typeof read !== "boolean") {
    const err: AppError = new Error("read must be a boolean value");
    err.statusCode = 400;
    return next(err);
  }

  const message = messages.find((m) => m.id === req.params.messageId);

  if (!message) {
    const err: AppError = new Error("Message not found");
    err.statusCode = 404;
    return next(err);
  }

  message.read = read;

  res.json(message);
});

export default router;
