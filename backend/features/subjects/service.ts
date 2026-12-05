/**
 * Subjects business rules. Calls the repository. Does not touch req or res.
 * Any logged-in user can read. Writes are admin-only and that check lives on the router.
 */
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";
import { publicUploadPath, removeStoredFile, type UploadedFile } from "../entries/storage";
import {
  deleteSubjectById,
  findSubjectById,
  insertSubject,
  listSubjects as listSubjectRecords,
  updateSubjectById,
} from "./repository";
import type { CreateSubjectInput, UpdateSubjectInput } from "./schemas";

export type SubjectDto = {
  id: number;
  title: string;
  description: string;
  coverPath: string | null;
  createdAt: string;
  updatedAt: string;
};

type SubjectRecord = {
  id: number;
  title: string;
  description: string | null;
  coverPath: string | null;
  createdAt: Date;
  updatedAt: Date;
};

function toSubject(record: SubjectRecord): SubjectDto {
  return {
    id: record.id,
    title: record.title,
    description: record.description ?? "",
    coverPath: record.coverPath ? publicUploadPath(record.coverPath) : null,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export async function requireSubject(id: number): Promise<SubjectDto> {
  const record = await findSubjectById(id);
  if (!record) {
    throw new AppError(404, "Subject not found");
  }
  return toSubject(record);
}

export async function listSubjectCatalog(): Promise<SubjectDto[]> {
  const records = await listSubjectRecords();
  return records.map(toSubject);
}

export async function createSubject(
  input: CreateSubjectInput,
  cover: UploadedFile | null,
): Promise<SubjectDto> {
  const record = await insertSubject({
    title: input.title,
    description: input.description ?? null,
    coverPath: cover?.storedName ?? null,
  });
  logger.info(
    `subject created id=${record.id} title=${record.title.replace(/[\r\n]/g, " ")}`,
  );
  if (cover) {
    logger.info(`subject cover updated id=${record.id}`);
  }
  return toSubject(record);
}

export async function updateSubject(
  id: number,
  input: UpdateSubjectInput,
  cover: UploadedFile | null,
): Promise<SubjectDto> {
  const existing = await findSubjectById(id);
  if (!existing) {
    throw new AppError(404, "Subject not found");
  }

  const record = await updateSubjectById(id, {
    ...(input.title !== undefined ? { title: input.title } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(cover ? { coverPath: cover.storedName } : {}),
  });
  if (!record) {
    throw new AppError(404, "Subject not found");
  }

  if (cover) {
    logger.info(`subject cover updated id=${id}`);
    if (existing.coverPath && existing.coverPath !== cover.storedName) {
      await removeStoredFile(existing.coverPath);
    }
  }
  return toSubject(record);
}

export async function removeSubject(id: number): Promise<{ deleted: true }> {
  const files = await deleteSubjectById(id);
  if (!files) {
    throw new AppError(404, "Subject not found");
  }
  for (const storedName of files) {
    await removeStoredFile(storedName);
  }
  return { deleted: true };
}
