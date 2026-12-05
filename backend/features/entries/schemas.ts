/**
 * Input rules for entries (zod). Kind rules that depend on each other are
 * enforced again in the service. Dates accept YYYY-MM-DD or an ISO datetime.
 */
import { z } from "zod";

export const entryKinds = ["note", "file", "reminder", "session", "knowledge"] as const;
export type EntryKindName = (typeof entryKinds)[number];

const dateInput = z.string().refine((value) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  return !Number.isNaN(new Date(value).getTime());
}, "Invalid date");

const title = z
  .string("Title is required")
  .trim()
  .min(1, "Title is required")
  .max(120, "Title is too long");
const body = z.string().trim().max(20000, "Body is too long").nullable().optional();

export const createEntrySchema = z.object({
  kind: z.enum(entryKinds, "Invalid kind"),
  title,
  body,
  startsAt: dateInput.nullish(),
  endsAt: dateInput.nullish(),
});

export const updateEntrySchema = z
  .object({
    title: title.optional(),
    body,
    startsAt: dateInput.nullable().optional(),
    endsAt: dateInput.nullable().optional(),
  })
  .refine(
    (value) =>
      value.title !== undefined ||
      value.body !== undefined ||
      value.startsAt !== undefined ||
      value.endsAt !== undefined,
    { message: "No fields to update" },
  );

export type CreateEntryInput = z.infer<typeof createEntrySchema>;
export type UpdateEntryInput = z.infer<typeof updateEntrySchema>;

const NULLABLE_KEYS = new Set(["body", "startsAt", "endsAt"]);

export function normalizeEntryBody(body: unknown, mode: "create" | "update"): unknown {
  if (!body || typeof body !== "object" || Array.isArray(body)) return {};
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body as Record<string, unknown>)) {
    if (typeof value !== "string") {
      next[key] = value;
      continue;
    }
    const trimmed = value.trim();
    if (trimmed === "") {
      if (key === "title") {
        next[key] = "";
        continue;
      }
      if (mode === "update" && NULLABLE_KEYS.has(key)) next[key] = null;
      continue;
    }
    next[key] = trimmed;
  }
  return next;
}
