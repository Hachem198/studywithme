/**
 * Last middleware. Logs the error and responds with JSON.
 * AppError uses its status code. Anything else is a 500.
 * The stack stays in the log, not in the response body.
 */
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import { logger } from "../utils/logger";
import { sendFailure } from "../utils/respond";

function isJsonParseError(err: unknown): boolean {
  return (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: number }).status === 400
  );
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    logger.error(`${err.statusCode} ${err.message}`);
    sendFailure(res, err.statusCode, err.message);
    return;
  }

  if (isJsonParseError(err)) {
    logger.error("400 Invalid JSON");
    sendFailure(res, 400, "Invalid JSON");
    return;
  }

  logger.error("unhandled error", err);
  sendFailure(res, 500, "Internal server error");
}
