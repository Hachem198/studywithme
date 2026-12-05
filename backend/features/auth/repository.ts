/**
 * Auth persistence. This is the only auth file that talks to the database.
 * No Express types in this file.
 */
import { Prisma, type User as UserRecord } from "@prisma/client";
import { prisma } from "../../db/client";
import type { PublicUser, UserRole } from "./types";

export function toPublicUser(record: UserRecord): PublicUser {
  return {
    id: record.id,
    email: record.email,
    name: record.name,
    role: record.role,
    createdAt: record.createdAt.toISOString(),
  };
}

export function isUniqueConflict(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export async function findUserRecordByEmail(email: string): Promise<UserRecord | null> {
  return prisma.user.findUnique({ where: { email } });
}

export async function findUserRecordById(id: number): Promise<UserRecord | null> {
  return prisma.user.findUnique({ where: { id } });
}

export async function findUserAuthById(
  id: number,
): Promise<{ id: number; role: UserRole } | null> {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
}

export async function createUserRecord(data: {
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
}): Promise<UserRecord> {
  return prisma.user.create({ data });
}
