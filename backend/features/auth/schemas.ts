/**
 * Input rules for auth requests (zod). Cleans and validates what the client sends.
 * Role is not accepted. Register always creates a user.
 */
import { z } from "zod";
import { AppError } from "../../utils/AppError";

const email = z
  .string("Email is required")
  .trim()
  .toLowerCase()
  .pipe(z.email("Invalid email"));

export const registerSchema = z.object({
  name: z
    .string("Name is required")
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name is too long"),
  email,
  password: z
    .string("Password is required")
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
});

export const loginSchema = z.object({
  email,
  password: z.string("Password is required").min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body ?? {});
  if (!result.success) {
    throw new AppError(400, result.error.issues[0]?.message ?? "Invalid request");
  }
  return result.data;
}
