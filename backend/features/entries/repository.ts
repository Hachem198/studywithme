/**
 * Entries persistence. This is the only entries file that talks to the database.
 */
import type { EntryKind, ShareScope } from "@prisma/client";
import { prisma } from "../../db/client";

const authorSelect = { id: true, name: true } as const;

const entryInclude = {
  author: { select: authorSelect },
  share: {
    include: {
      recipients: {
        include: { user: { select: authorSelect } },
      },
    },
  },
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

export async function listSharedEntries(subjectId: number, userId: number) {
  return prisma.entry.findMany({
    where: {
      subjectId,
      authorId: { not: userId },
      share: {
        OR: [{ scope: "everyone" }, { recipients: { some: { userId } } }],
      },
    },
    include: entryInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

export async function replaceEntryShare(entryId: number, scope: ShareScope, userIds: number[]) {
  return prisma.$transaction(async (tx) => {
    const share = await tx.entryShare.upsert({
      where: { entryId },
      create: { entryId, scope },
      update: { scope },
    });
    await tx.entryShareRecipient.deleteMany({ where: { shareId: share.id } });
    if (userIds.length > 0) {
      await tx.entryShareRecipient.createMany({
        data: userIds.map((userId) => ({ shareId: share.id, userId })),
      });
    }
    return tx.entry.findUnique({ where: { id: entryId }, include: entryInclude });
  });
}

export async function deleteEntryShare(entryId: number): Promise<boolean> {
  const existing = await prisma.entryShare.findUnique({
    where: { entryId },
    select: { id: true },
  });
  if (!existing) return false;
  await prisma.entryShare.delete({ where: { entryId } });
  return true;
}
