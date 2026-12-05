/**
 * After authenticate. Blocks the route unless the user loaded from the
 * database has the required role. Register never grants admin.
 */
import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../features/auth/types";
import { AppError } from "../utils/AppError";

export function requireRole(role: UserRole) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, "Authentication required"));
      return;
    }
    if (req.user.role !== role) {
      next(new AppError(403, "Admin only"));
      return;
    }
    next();
  };
}
