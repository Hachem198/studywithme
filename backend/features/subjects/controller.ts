/**
 * Subjects HTTP adapter. Reads the request, calls the service, writes the response.
 */
import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { readId } from "../../utils/params";
import { sendSuccess } from "../../utils/respond";
import { parseBody } from "../auth/schemas";
import {
  createSubjectSchema,
  normalizeSubjectBody,
  updateSubjectSchema,
} from "./schemas";
import {
  createSubject,
  listSubjectCatalog,
  removeSubject,
  requireSubject,
  updateSubject,
} from "./service";

function currentUserId(req: Request): number {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }
  return req.user.id;
}

export async function listSubjects(req: Request, res: Response): Promise<void> {
  currentUserId(req);
  sendSuccess(res, await listSubjectCatalog());
}

export async function getSubject(req: Request, res: Response): Promise<void> {
  currentUserId(req);
  sendSuccess(res, await requireSubject(readId(req.params.id, "subject id")));
}

export async function postSubject(req: Request, res: Response): Promise<void> {
  currentUserId(req);
  const input = parseBody(createSubjectSchema, normalizeSubjectBody(req.body));
  sendSuccess(res, await createSubject(input), 201);
}

export async function patchSubject(req: Request, res: Response): Promise<void> {
  currentUserId(req);
  const input = parseBody(updateSubjectSchema, normalizeSubjectBody(req.body));
  sendSuccess(res, await updateSubject(readId(req.params.id, "subject id"), input));
}

export async function deleteSubject(req: Request, res: Response): Promise<void> {
  currentUserId(req);
  sendSuccess(res, await removeSubject(readId(req.params.id, "subject id")));
}
