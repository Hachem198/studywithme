/**
 * Auth HTTP adapter. Reads the request, calls the service, writes the response.
 * No database access in this file.
 */
import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { sendSuccess } from "../../utils/respond";
import { loginSchema, parseBody, registerSchema } from "./schemas";
import { getMe, login as loginUser, register as registerUser } from "./service";

export async function register(req: Request, res: Response): Promise<void> {
  const input = parseBody(registerSchema, req.body);
  sendSuccess(res, await registerUser(input), 201);
}

export async function login(req: Request, res: Response): Promise<void> {
  const input = parseBody(loginSchema, req.body);
  sendSuccess(res, await loginUser(input));
}

export async function me(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }
  sendSuccess(res, await getMe(req.user.id));
}
