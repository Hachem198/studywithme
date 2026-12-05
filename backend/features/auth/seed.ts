/**
 * Creates the admin account on startup when ADMIN_EMAIL is not already an admin.
 * Missing or invalid env stops the process. Nobody can promote themselves.
 */
import { z } from "zod";
import { logger } from "../../utils/logger";
import { ensureAdmin } from "./service";

const adminEnvSchema = z.object({
  email: z
    .string("ADMIN_EMAIL is required")
    .trim()
    .toLowerCase()
    .pipe(z.email("ADMIN_EMAIL is invalid")),
  name: z
    .string("ADMIN_NAME is required")
    .trim()
    .min(2, "ADMIN_NAME must be at least 2 characters")
    .max(60, "ADMIN_NAME is too long"),
  password: z
    .string("ADMIN_PASSWORD is required")
    .min(8, "ADMIN_PASSWORD must be at least 8 characters")
    .max(128, "ADMIN_PASSWORD is too long"),
});

export async function seedAdminIfMissing(): Promise<void> {
  const parsed = adminEnvSchema.safeParse({
    email: process.env.ADMIN_EMAIL,
    name: process.env.ADMIN_NAME,
    password: process.env.ADMIN_PASSWORD,
  });
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid admin configuration";
    logger.error(`admin seed failed: ${message}`);
    throw new Error(message);
  }

  await ensureAdmin(parsed.data);
}
