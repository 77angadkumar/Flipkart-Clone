import type { NextFunction, Request, Response } from "express";
import { logger } from "../utils/logger.js";

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function notFound(req: Request, _res: Response, next: NextFunction) {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
}

export function errorHandler(error: Error | AppError, _req: Request, res: Response, _next: NextFunction) {
  const statusCode = "statusCode" in error ? error.statusCode : 500;
  logger.error(error.message, { error });
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Something went wrong" : error.message
  });
}
