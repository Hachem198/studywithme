/**
 * Runs after the routes. Unknown paths become a 404 AppError.
 */
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, `No route for ${req.method} ${req.path}`));
}
