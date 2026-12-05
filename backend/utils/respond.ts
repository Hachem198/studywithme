/**
 * Writes the shared response envelope and ends the request.
 * Controllers call this instead of res.json so every route uses the same shape.
 * Success: { success: true, data }. Failure: { success: false, message }.
 */
import type { Response } from "express";

export function sendSuccess<T>(res: Response, data: T, statusCode = 200): void {
  res.status(statusCode).json({ success: true, data });
}

export function sendFailure(res: Response, statusCode: number, message: string): void {
  res.status(statusCode).json({ success: false, message });
}
