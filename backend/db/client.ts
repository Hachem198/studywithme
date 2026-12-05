/**
 * One Prisma client for the process. Repositories import `prisma` from here.
 * Prisma 6 reads DATABASE_URL from the schema. No driver adapter.
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { logger } from "../utils/logger";

function createClient(): PrismaClient {
  if (!process.env.DATABASE_URL) {
    logger.error("DATABASE_URL is missing");
    throw new Error("DATABASE_URL is missing");
  }

  logger.info("creating postgres client");
  return new PrismaClient();
}

export const prisma = createClient();

export async function connectDatabase(): Promise<void> {
  logger.info("connecting to postgres");
  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    logger.info("postgres connected");
  } catch (error) {
    logger.error("postgres connection failed", error);
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  logger.info("disconnecting from postgres");
  try {
    await prisma.$disconnect();
    logger.info("postgres disconnected");
  } catch (error) {
    logger.error("postgres disconnect failed", error);
    throw error;
  }
}
