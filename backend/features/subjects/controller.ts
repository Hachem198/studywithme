/**
 * Subjects HTTP adapter. Reads the request, calls the service, writes the response.
 */
import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { readId } from "../../utils/params";
import { sendSuccess } from "../../utils/respond";
import { parseBody } from "../auth/schemas";
import { removeStoredFile, type UploadedFile } from "../entries/storage";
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

function uploadedCover(req: Request): UploadedFile | null {
  if (!req.file) return null;
  return {
    storedName: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  };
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
  const cover = uploadedCover(req);
  try {
    const input = parseBody(createSubjectSchema, normalizeSubjectBody(req.body));
    sendSuccess(res, await createSubject(input, cover), 201);
  } catch (error) {
    if (cover) {
      await removeStoredFile(cover.storedName);
    }
    throw error;
  }
}

export async function patchSubject(req: Request, res: Response): Promise<void> {
  currentUserId(req);
  const cover = uploadedCover(req);
  try {
    const input = parseBody(updateSubjectSchema, normalizeSubjectBody(req.body));
    sendSuccess(
      res,
      await updateSubject(readId(req.params.id, "subject id"), input, cover),
    );
  } catch (error) {
    if (cover) {
      await removeStoredFile(cover.storedName);
    }
    throw error;
  }
}

export async function deleteSubject(req: Request, res: Response): Promise<void> {
  currentUserId(req);
  sendSuccess(res, await removeSubject(readId(req.params.id, "subject id")));
}
