/**
 * Entries business rules. Calls the repository. Does not touch req or res.
 * Private kinds are visible only to their author, unless the author shared them.
 * Recipients read that same entry from the shared list. knowledge is visible to
 * every logged-in user and cannot be shared. Admin can delete any entry and
 * cannot edit someone else's text.
 */
import path from "node:path";
import type { EntryKind } from "@prisma/client";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";
import type { UserRole } from "../auth/types";
import { requireSubject } from "../subjects/service";
import { findUsersByIds } from "../users/service";
import {
  deleteEntryById,
  deleteEntryShare,
  findEntryById,
  insertEntry,
  listSharedEntries,
  listVisibleEntries,
  replaceEntryShare,
  updateEntryRecord,
} from "./repository";
import type {
  CreateEntryInput,
  EntryKindName,
  ShareEntryInput,
  ShareScopeName,
  UpdateEntryInput,
} from "./schemas";
import {
  isAllowedMime,
  MAX_UPLOAD_BYTES,
  publicUploadPath,
  removeStoredFile,
  type UploadedFile,
} from "./storage";

type EntryRecord = NonNullable<Awaited<ReturnType<typeof findEntryById>>>;

export type EntryDto = {
  id: number;
  subjectId: number;
  authorId: number;
  authorName: string;
  kind: EntryKindName;
  title: string;
  body: string | null;
  filePath: string | null;
  fileMime: string | null;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
  share: ShareDto | null;
};

export type ShareDto = {
  scope: ShareScopeName;
  recipients: { id: number; name: string }[];
};

type Content = {
  kind: EntryKind;
  title: string;
  body: string | null;
  startsAt: Date | null;
  endsAt: Date | null;
};

function toIso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

function toEntry(record: EntryRecord): EntryDto {
  return {
    id: record.id,
    subjectId: record.subjectId,
    authorId: record.authorId,
    authorName: record.author.name,
    kind: record.kind,
    title: record.title,
    body: record.body,
    filePath: record.storedName ? publicUploadPath(record.storedName) : null,
    fileMime: record.mimeType,
    startsAt: toIso(record.startsAt),
    endsAt: toIso(record.endsAt),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    share: toShare(record.share),
  };
}

function toShare(share: EntryRecord["share"]): ShareDto | null {
  if (!share) return null;
  const recipients = share.recipients
    .map((row) => ({ id: row.user.id, name: row.user.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { scope: share.scope, recipients };
}

function parseDate(value: string): Date {
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00.000Z` : value;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    throw new AppError(400, "Invalid date");
  }
  return date;
}

function assertEntryContent(entry: Content): void {
  if ((entry.kind === "note" || entry.kind === "knowledge") && !entry.body) {
    throw new AppError(400, "Body is required");
  }
  if (entry.kind === "reminder" && !entry.startsAt) {
    throw new AppError(400, "Reminder date is required");
  }
  if (entry.kind === "session") {
    if (!entry.endsAt) {
      throw new AppError(400, "End date is required");
    }
    if (entry.startsAt && entry.startsAt > entry.endsAt) {
      throw new AppError(400, "Start date must be before end date");
    }
  }
  if (entry.kind === "reminder" && entry.endsAt) {
    throw new AppError(400, "End date is only allowed for sessions");
  }
  if (entry.kind !== "reminder" && entry.kind !== "session" && (entry.startsAt || entry.endsAt)) {
    throw new AppError(400, "Dates are only allowed for reminders and sessions");
  }
}

function sanitizeOriginalName(name: string): string {
  const base = path.basename(name).slice(0, 200);
  return base || "file";
}

export async function listEntries(userId: number, subjectId: number): Promise<EntryDto[]> {
  await requireSubject(subjectId);
  const records = await listVisibleEntries(subjectId, userId);
  return records.map(toEntry);
}

export async function listShared(userId: number, subjectId: number): Promise<EntryDto[]> {
  await requireSubject(subjectId);
  const records = await listSharedEntries(subjectId, userId);
  logger.info(`shared listed subject=${subjectId} user=${userId} count=${records.length}`);
  return records.map(toEntry);
}

export async function createEntry(
  userId: number,
  subjectId: number,
  input: CreateEntryInput,
  file: UploadedFile | null,
): Promise<EntryDto> {
  await requireSubject(subjectId);

  if (input.kind === "file") {
    if (!file) {
      logger.error("upload rejected missing file");
      throw new AppError(400, "File is required");
    }
    if (!isAllowedMime(file.mimeType)) {
      logger.error(`upload rejected mime=${file.mimeType}`);
      throw new AppError(400, "File type not allowed");
    }
    if (file.size <= 0) {
      logger.error("upload rejected empty file");
      throw new AppError(400, "File is empty");
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      logger.error("upload rejected size");
      throw new AppError(400, "File exceeds 10MB");
    }
  } else if (file) {
    logger.error("upload rejected unexpected file");
    throw new AppError(400, "File is only allowed when kind is file");
  }

  const content: Content = {
    kind: input.kind,
    title: input.title,
    body: input.body ?? null,
    startsAt: input.startsAt ? parseDate(input.startsAt) : null,
    endsAt: input.endsAt ? parseDate(input.endsAt) : null,
  };
  assertEntryContent(content);

  const record = await insertEntry({
    subjectId,
    authorId: userId,
    kind: content.kind,
    title: content.title,
    body: content.body,
    startsAt: content.startsAt,
    endsAt: content.endsAt,
    storedName: file?.storedName ?? null,
    originalName: file ? sanitizeOriginalName(file.originalName) : null,
    mimeType: file?.mimeType ?? null,
    fileSize: file?.size ?? null,
  });
  return toEntry(record);
}

export async function updateEntry(
  userId: number,
  id: number,
  input: UpdateEntryInput,
): Promise<EntryDto> {
  const existing = await findEntryById(id);
  if (!existing) {
    throw new AppError(404, "Entry not found");
  }
  if (existing.authorId !== userId) {
    throw new AppError(403, "You can only edit your own entries");
  }

  const content: Content = {
    kind: existing.kind,
    title: input.title ?? existing.title,
    body: input.body === undefined ? existing.body : input.body,
    startsAt:
      input.startsAt === undefined
        ? existing.startsAt
        : input.startsAt
          ? parseDate(input.startsAt)
          : null,
    endsAt:
      input.endsAt === undefined ? existing.endsAt : input.endsAt ? parseDate(input.endsAt) : null,
  };
  assertEntryContent(content);

  const record = await updateEntryRecord(id, {
    title: content.title,
    body: content.body,
    startsAt: content.startsAt,
    endsAt: content.endsAt,
  });
  if (!record) {
    throw new AppError(404, "Entry not found");
  }
  return toEntry(record);
}

export async function removeEntry(
  userId: number,
  role: UserRole,
  id: number,
): Promise<{ deleted: true }> {
  const existing = await findEntryById(id);
  if (!existing) {
    throw new AppError(404, "Entry not found");
  }
  if (existing.authorId !== userId && role !== "admin") {
    throw new AppError(403, "You can only delete your own entries");
  }

  const removed = await deleteEntryById(id);
  if (!removed) {
    throw new AppError(404, "Entry not found");
  }
  if (existing.storedName) {
    await removeStoredFile(existing.storedName);
  }
  return { deleted: true };
}

export async function shareEntry(
  userId: number,
  id: number,
  input: ShareEntryInput,
): Promise<EntryDto> {
  const existing = await findEntryById(id);
  if (!existing) {
    throw new AppError(404, "Entry not found");
  }
  if (existing.authorId !== userId) {
    logger.error(`share rejected entry=${id} user=${userId} not author`);
    throw new AppError(403, "You can only share your own entries");
  }
  if (existing.kind === "knowledge") {
    logger.error(`share rejected entry=${id} kind=knowledge`);
    throw new AppError(400, "Class board posts are already visible to everyone");
  }

  const recipientIds = input.scope === "everyone" ? [] : [...new Set(input.userIds ?? [])];
  if (recipientIds.includes(userId)) {
    logger.error(`share rejected entry=${id} includes author`);
    throw new AppError(400, "You cannot share an entry with yourself");
  }
  if (input.scope === "group" && recipientIds.length < 2) {
    logger.error(`share rejected entry=${id} group too small`);
    throw new AppError(400, "Pick at least two people");
  }
  if (recipientIds.length > 0) {
    const found = await findUsersByIds(recipientIds);
    if (found.length !== recipientIds.length) {
      logger.error(`share rejected entry=${id} unknown recipient`);
      throw new AppError(400, "Unknown user");
    }
  }

  const record = await replaceEntryShare(id, input.scope, recipientIds);
  if (!record) {
    throw new AppError(404, "Entry not found");
  }
  logger.info(
    `share entry=${id} scope=${input.scope} recipients=${recipientIds.length} by user=${userId}`,
  );
  return toEntry(record);
}

export async function unshareEntry(userId: number, id: number): Promise<{ deleted: true }> {
  const existing = await findEntryById(id);
  if (!existing) {
    throw new AppError(404, "Entry not found");
  }
  if (existing.authorId !== userId) {
    logger.error(`unshare rejected entry=${id} user=${userId} not author`);
    throw new AppError(403, "You can only unshare your own entries");
  }
  const removed = await deleteEntryShare(id);
  if (!removed) {
    logger.error(`unshare rejected entry=${id} nothing shared`);
    throw new AppError(404, "Entry is not shared");
  }
  logger.info(`unshare entry=${id} by user=${userId}`);
  return { deleted: true };
}
