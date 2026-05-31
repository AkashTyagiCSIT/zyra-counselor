import { Request, Response, NextFunction } from "express";

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  res.on("finish", () => {
    const ms = Date.now() - start;
    const reqId = (req as any).id ?? "N/A";
    console.log(`[${req.method}] ${req.path} → ${res.statusCode} (req_id=${reqId}) in ${ms}ms`);
  });

  next();
}
