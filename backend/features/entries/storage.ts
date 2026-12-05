/**
 * Disk location for uploaded study files. Repositories do not touch the filesystem.
 */
import fs from "node:fs";
import path from "node:path";
import { logger } from "../../utils/logger";

const MIME_EXTENSION: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export type UploadedFile = {
  storedName: string;
  originalName: string;
  mimeType: string;
  size: number;
};

export function uploadsDir(): string {
  return path.resolve(process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads"));
}

export function isAllowedMime(mime: string): boolean {
  return Object.prototype.hasOwnProperty.call(MIME_EXTENSION, mime);
}

export function extensionForMime(mime: string): string | null {
  return MIME_EXTENSION[mime] ?? null;
}

export function ensureUploadsDir(): void {
  try {
    fs.mkdirSync(uploadsDir(), { recursive: true });
  } catch (error) {
    logger.error("failed to create uploads directory", error);
    throw error;
  }
}

export function publicUploadPath(storedName: string): string {
  return `/uploads/${storedName}`;
}

export async function removeStoredFile(storedName: string): Promise<void> {
  const safeName = path.basename(storedName);
  if (safeName !== storedName || safeName.length === 0) {
    logger.error(`upload delete rejected name=${storedName}`);
    return;
  }

  try {
    await fs.promises.unlink(path.join(uploadsDir(), safeName));
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code: unknown }).code)
        : "";
    if (code === "ENOENT") return;
    logger.error(`failed to delete upload ${safeName}`, error);
  }
}
