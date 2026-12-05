/**
 * Multipart upload for kind=file. Disk storage, 10MB, pdf and images only.
 * There is no replace-file route. Delete the entry and upload again.
 */
import { createUpload } from "../../utils/upload";

const ENTRY_MIMES: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export const uploadEntryFile = createUpload({
  field: "file",
  allowedMimes: ENTRY_MIMES,
  maxBytes: 10 * 1024 * 1024,
});
