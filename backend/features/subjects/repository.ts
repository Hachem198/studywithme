/**
 * Subjects persistence. This is the only subjects file that talks to the database.
 */
import { prisma } from "../../db/client";

export async function listSubjects() {
  return prisma.subject.findMany({
    orderBy: [{ title: "asc" }, { id: "asc" }],
  });
}

export async function findSubjectById(id: number) {
  return prisma.subject.findUnique({ where: { id } });
}

export async function insertSubject(data: {
  title: string;
  description: string | null;
  coverPath?: string | null;
}) {
  return prisma.subject.create({ data });
}

export async function updateSubjectById(
  id: number,
  data: { title?: string; description?: string | null; coverPath?: string | null },
) {
  const existing = await prisma.subject.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return null;
  return prisma.subject.update({ where: { id }, data });
}

export async function deleteSubjectById(id: number): Promise<string[] | null> {
  return prisma.$transaction(async (tx) => {
    const subject = await tx.subject.findUnique({
      where: { id },
      include: { entries: { select: { storedName: true } } },
    });
    if (!subject) return null;

    const files = subject.entries
      .map((entry) => entry.storedName)
      .filter((name): name is string => name !== null);
    if (subject.coverPath) {
      files.push(subject.coverPath);
    }

    await tx.subject.delete({ where: { id } });
    return files;
  });
}
