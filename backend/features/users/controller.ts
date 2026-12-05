/**
 * Users HTTP adapter. Reads the request, calls the service, writes the response.
 */
import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { sendSuccess } from "../../utils/respond";
import { listUsers } from "./service";

export async function getUsers(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }
  sendSuccess(res, await listUsers());
}
