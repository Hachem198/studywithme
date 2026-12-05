/**
 * Optional cover image on subject create and update. Images only, 5MB.
 */
import { createUpload } from "../../utils/upload";

const COVER_MIMES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export const uploadSubjectCover = createUpload({
  field: "cover",
  allowedMimes: COVER_MIMES,
  maxBytes: 5 * 1024 * 1024,
});
