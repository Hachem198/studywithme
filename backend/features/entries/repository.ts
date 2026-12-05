/**
 * Entries persistence. This is the only entries file that talks to the database.
 */
import type { EntryKind } from "@prisma/client";
import { prisma } from "../../db/client";

const authorSelect = { id: true, name: true } as const;

const entryInclude = {
  author: { select: authorSelect },
} as const;

export async function listVisibleEntries(subjectId: number, userId: number) {
  return prisma.entry.findMany({
    where: {
      subjectId,
      OR: [{ authorId: userId, kind: { not: "knowledge" } }, { kind: "knowledge" }],
    },
    include: entryInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

export async function findEntryById(id: number) {
  return prisma.entry.findUnique({
    where: { id },
    include: entryInclude,
  });
}

export type NewEntry = {
  subjectId: number;
  authorId: number;
  kind: EntryKind;
  title: string;
  body: string | null;
  startsAt: Date | null;
  endsAt: Date | null;
  storedName: string | null;
  originalName: string | null;
  mimeType: string | null;
  fileSize: number | null;
};

export async function insertEntry(data: NewEntry) {
  return prisma.entry.create({ data, include: entryInclude });
}

export type EntryPatch = {
  title: string;
  body: string | null;
  startsAt: Date | null;
  endsAt: Date | null;
};

export async function updateEntryRecord(id: number, data: EntryPatch) {
  const existing = await prisma.entry.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return null;
  return prisma.entry.update({ where: { id }, data, include: entryInclude });
}

export async function deleteEntryById(id: number): Promise<boolean> {
  const existing = await prisma.entry.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return false;
  await prisma.entry.delete({ where: { id } });
  return true;
}
