import { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";

export interface AppError extends Error {
  statusCode?: number;
}

export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const requestId = (req as any).id ?? randomUUID();
  const statusCode = err.statusCode ?? 500;

  console.error(`[ERROR] requestId=${requestId} ${err.message}`);

  res.status(statusCode).json({
    error: err.message ?? "Internal server error",
    requestId,
  });
}
