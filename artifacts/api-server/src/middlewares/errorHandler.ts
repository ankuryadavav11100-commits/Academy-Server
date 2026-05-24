import type { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import { logger } from "../lib/logger.js";

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const error = err instanceof Error ? err : new Error(String(err));
  logger.error({ err: error, method: req.method, url: req.url }, "Unhandled error");

  const status = (err as { status?: number; statusCode?: number }).status ??
    (err as { status?: number; statusCode?: number }).statusCode ??
    500;

  res.status(status).json({
    success: false,
    message: process.env["NODE_ENV"] === "production" ? "Internal server error" : error.message,
    ...(process.env["NODE_ENV"] !== "production" && { stack: error.stack }),
  });
};
