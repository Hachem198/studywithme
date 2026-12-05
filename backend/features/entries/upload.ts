/**
 * Multipart upload for kind=file. Disk storage, 10MB, pdf and images only.
 * There is no replace-file route. Delete the entry and upload again.
 */
import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";
import {
  ensureUploadsDir,
  extensionForMime,
  isAllowedMime,
  MAX_UPLOAD_BYTES,
  uploadsDir,
} from "./storage";

const upload = multer({
  storage: multer.diskStorage({
    destination(_req, _file, cb) {
      try {
        ensureUploadsDir();
        cb(null, uploadsDir());
      } catch (error) {
        cb(error instanceof Error ? error : new Error("Uploads directory unavailable"), "");
      }
    },
    filename(_req, file, cb) {
      const extension = extensionForMime(file.mimetype) ?? "";
      cb(null, `${randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter(_req, file, cb) {
    if (!isAllowedMime(file.mimetype)) {
      logger.error(`upload rejected mime=${file.mimetype}`);
      cb(new AppError(400, "File type not allowed"));
      return;
    }
    cb(null, true);
  },
});

function rejectUpload(error: unknown, next: NextFunction): void {
  if (error instanceof AppError) {
    next(error);
    return;
  }

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      logger.error("upload rejected size");
      next(new AppError(400, "File exceeds 10MB"));
      return;
    }
    logger.error(`upload rejected ${error.code}`);
    next(new AppError(400, "Upload rejected"));
    return;
  }

  logger.error("upload rejected", error);
  next(new AppError(400, "Upload rejected"));
}

export function uploadEntryFile(req: Request, res: Response, next: NextFunction): void {
  const type = req.headers["content-type"] ?? "";
  if (!type.includes("multipart/form-data")) {
    next();
    return;
  }

  upload.single("file")(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }
    rejectUpload(error, next);
  });
}
