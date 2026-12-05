/**
 * Multipart disk upload shared by entries and subject covers.
 * A request that is not multipart skips multer, so the same route still accepts JSON.
 */
import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { ensureUploadsDir, uploadsDir } from "../features/entries/storage";
import { AppError } from "./AppError";
import { logger } from "./logger";

export type UploadOptions = {
  field: string;
  allowedMimes: Record<string, string>;
  maxBytes: number;
};

function rejectUpload(
  error: unknown,
  options: UploadOptions,
  next: NextFunction,
): void {
  if (error instanceof AppError) {
    next(error);
    return;
  }

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      const maxMb = Math.round(options.maxBytes / (1024 * 1024));
      logger.error(`upload rejected size field=${options.field}`);
      next(new AppError(400, `File exceeds ${maxMb}MB`));
      return;
    }
    logger.error(`upload rejected ${error.code} field=${options.field}`);
    next(new AppError(400, "Upload rejected"));
    return;
  }

  logger.error(`upload rejected field=${options.field}`, error);
  next(new AppError(400, "Upload rejected"));
}

export function createUpload(options: UploadOptions) {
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
        const extension = options.allowedMimes[file.mimetype] ?? "";
        cb(null, `${randomUUID()}${extension}`);
      },
    }),
    limits: { fileSize: options.maxBytes, files: 1 },
    fileFilter(_req, file, cb) {
      if (!options.allowedMimes[file.mimetype]) {
        logger.error(`upload rejected mime=${file.mimetype} field=${options.field}`);
        cb(new AppError(400, "File type not allowed"));
        return;
      }
      cb(null, true);
    },
  });

  return function handleUpload(req: Request, res: Response, next: NextFunction): void {
    const type = req.headers["content-type"] ?? "";
    if (!type.includes("multipart/form-data")) {
      next();
      return;
    }

    logger.info(`upload started field=${options.field}`);
    upload.single(options.field)(req, res, (error: unknown) => {
      if (!error) {
        if (req.file) {
          logger.info(`upload stored field=${options.field} name=${req.file.filename}`);
        }
        next();
        return;
      }
      rejectUpload(error, options, next);
    });
  };
}
