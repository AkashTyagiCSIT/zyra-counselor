import { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";

export function requestId(req: Request, res: Response, next: NextFunction) {
  const id = req.header("X-Request-ID") || randomUUID();
  (req as any).id = id;
  res.setHeader("X-Request-ID", id);
  next();
}
