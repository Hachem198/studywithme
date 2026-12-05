/**
 * Reads a positive integer path param. Controllers use this so a bad id
 * becomes a 400 instead of a Prisma crash.
 */
import { AppError } from "./AppError";

export function readId(value: string | undefined, label: string): number {
  if (!value || !/^[1-9]\d*$/.test(value)) {
    throw new AppError(400, `Invalid ${label}`);
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id)) {
    throw new AppError(400, `Invalid ${label}`);
  }
  return id;
}
