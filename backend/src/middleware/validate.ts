import type { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";
import { AppError } from "./error.js";

export function validate(req: Request, _res: Response, next: NextFunction) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError(errors.array().map((error) => error.msg).join(", "), 422));
  }
  next();
}
