/**
 * Input rules for subjects (zod). The client sends title, not name.
 */
import { z } from "zod";

const title = z
  .string("Title is required")
  .trim()
  .min(1, "Title is required")
  .max(120, "Title is too long");

const description = z
  .string()
  .trim()
  .max(2000, "Description is too long")
  .nullable()
  .optional();

export const createSubjectSchema = z.object({
  title,
  description,
});

export const updateSubjectSchema = z
  .object({
    title: title.optional(),
    description,
  })
  .refine((value) => value.title !== undefined || value.description !== undefined, {
    message: "No fields to update",
  });

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;

export function normalizeSubjectBody(body: unknown): unknown {
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  const source = body as Record<string, unknown>;
  const next: Record<string, unknown> = { ...source };
  if (typeof next.title === "string") next.title = next.title.trim();
  if (typeof next.description === "string") {
    const trimmed = next.description.trim();
    next.description = trimmed === "" ? null : trimmed;
  }
  return next;
}
