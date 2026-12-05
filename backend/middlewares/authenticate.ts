/**
 * Protects private routes. Reads "Authorization: Bearer <token>", verifies it,
 * then loads id and role from the database. The token subject is the user id
 * only. Never trust a user id or a role sent in the body or the URL.
 */
import type { NextFunction, Request, Response } from "express";
import { findUserAuthById } from "../features/auth/repository";
import { verifyAccessToken } from "../features/auth/token";
import type { UserRole } from "../features/auth/types";
import { AppError } from "../utils/AppError";

declare global {
  namespace Express {
    interface Request {
      user?: { id: number; role: UserRole };
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next(new AppError(401, "Authentication required"));
    return;
  }

  let userId: number;
  try {
    userId = verifyAccessToken(header.slice("Bearer ".length));
  } catch {
    next(new AppError(401, "Invalid or expired token"));
    return;
  }

  findUserAuthById(userId)
    .then((user) => {
      if (!user) {
        next(new AppError(401, "Invalid or expired token"));
        return;
      }
      req.user = { id: user.id, role: user.role };
      next();
    })
    .catch(next);
}
