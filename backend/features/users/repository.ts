/**
 * User directory persistence. This is the only users file that talks to the database.
 */
import { prisma } from "../../db/client";

const nameSelect = { id: true, name: true } as const;

export async function listUserNameRecords() {
  return prisma.user.findMany({
    select: nameSelect,
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
}

export async function findUserNameRecordsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  return prisma.user.findMany({
    where: { id: { in: ids } },
    select: nameSelect,
  });
}
