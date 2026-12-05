/**
 * Entries HTTP adapter. Reads the request, calls the service, writes the response.
 * A rejected create deletes the file multer already wrote.
 */
import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { readId } from "../../utils/params";
import { sendSuccess } from "../../utils/respond";
import { parseBody } from "../auth/schemas";
import type { UserRole } from "../auth/types";
import {
  createEntrySchema,
  normalizeEntryBody,
  shareEntrySchema,
  updateEntrySchema,
} from "./schemas";
import { removeStoredFile, type UploadedFile } from "./storage";
import {
  createEntry as createEntryForSubject,
  listEntries as listEntriesForSubject,
  listShared as listSharedForSubject,
  removeEntry,
  shareEntry,
  unshareEntry,
  updateEntry as updateEntryForAuthor,
} from "./service";

function currentUser(req: Request): { id: number; role: UserRole } {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }
  return req.user;
}

function uploadedFile(req: Request): UploadedFile | null {
  if (!req.file) return null;
  return {
    storedName: req.file.filename,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  };
}

export async function listSubjectEntries(req: Request, res: Response): Promise<void> {
  const user = currentUser(req);
  const subjectId = readId(req.params.subjectId, "subject id");
  sendSuccess(res, await listEntriesForSubject(user.id, subjectId));
}

export async function postSubjectEntry(req: Request, res: Response): Promise<void> {
  const user = currentUser(req);
  const subjectId = readId(req.params.subjectId, "subject id");
  const file = uploadedFile(req);

  try {
    const input = parseBody(createEntrySchema, normalizeEntryBody(req.body, "create"));
    const entry = await createEntryForSubject(user.id, subjectId, input, file);
    sendSuccess(res, entry, 201);
  } catch (error) {
    if (file) {
      await removeStoredFile(file.storedName);
    }
    throw error;
  }
}

export async function patchEntry(req: Request, res: Response): Promise<void> {
  const user = currentUser(req);
  const input = parseBody(updateEntrySchema, normalizeEntryBody(req.body, "update"));
  sendSuccess(
    res,
    await updateEntryForAuthor(user.id, readId(req.params.id, "entry id"), input),
  );
}

export async function deleteEntry(req: Request, res: Response): Promise<void> {
  const user = currentUser(req);
  sendSuccess(
    res,
    await removeEntry(user.id, user.role, readId(req.params.id, "entry id")),
  );
}

export async function listSubjectShared(req: Request, res: Response): Promise<void> {
  const user = currentUser(req);
  const subjectId = readId(req.params.subjectId, "subject id");
  sendSuccess(res, await listSharedForSubject(user.id, subjectId));
}

export async function putEntryShare(req: Request, res: Response): Promise<void> {
  const user = currentUser(req);
  const input = parseBody(shareEntrySchema, req.body);
  sendSuccess(res, await shareEntry(user.id, readId(req.params.id, "entry id"), input));
}

export async function deleteEntryShare(req: Request, res: Response): Promise<void> {
  const user = currentUser(req);
  sendSuccess(res, await unshareEntry(user.id, readId(req.params.id, "entry id")));
}
