import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "./error.js";

type TokenPayload = { id: string };

export async function protect(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : req.cookies?.token;
  if (!token) return next(new AppError("Authentication required", 401));

  const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
  const user = await User.findById(decoded.id);
  if (!user) return next(new AppError("User no longer exists", 401));
  req.user = user as typeof req.user;
  next();
}

export function authorize(...roles: Array<"admin" | "user">) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role as "admin" | "user")) {
      return next(new AppError("You do not have permission for this action", 403));
    }
    next();
  };
}
