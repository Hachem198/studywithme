/**
 * Auth business rules. Calls the repository. Does not touch req or res.
 * Register always stores role user. Admin is created only by ensureAdmin.
 */
import bcrypt from "bcrypt";
import { AppError } from "../../utils/AppError";
import { logger } from "../../utils/logger";
import {
  createUserRecord,
  findUserRecordByEmail,
  findUserRecordById,
  isUniqueConflict,
  toPublicUser,
} from "./repository";
import type { LoginInput, RegisterInput } from "./schemas";
import { signAccessToken } from "./token";
import type { PublicUser } from "./types";

export type AuthResult = {
  accessToken: string;
  user: PublicUser;
};

const SALT_ROUNDS = 10;

export async function register(input: RegisterInput): Promise<AuthResult> {
  const existing = await findUserRecordByEmail(input.email);
  if (existing) {
    throw new AppError(409, "Email already in use");
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  try {
    const record = await createUserRecord({
      name: input.name,
      email: input.email,
      passwordHash,
      role: "user",
    });
    return { accessToken: signAccessToken(record.id), user: toPublicUser(record) };
  } catch (error) {
    if (isUniqueConflict(error)) {
      throw new AppError(409, "Email already in use");
    }
    throw error;
  }
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const record = await findUserRecordByEmail(input.email);
  const passwordOk =
    record !== null && (await bcrypt.compare(input.password, record.passwordHash));

  if (!record || !passwordOk) {
    logger.error(`login failed for ${input.email}`);
    throw new AppError(401, "Invalid email or password");
  }

  return { accessToken: signAccessToken(record.id), user: toPublicUser(record) };
}

export async function getMe(userId: number): Promise<PublicUser> {
  const record = await findUserRecordById(userId);
  if (!record) {
    throw new AppError(401, "Invalid or expired token");
  }
  return toPublicUser(record);
}

export async function ensureAdmin(input: {
  email: string;
  name: string;
  password: string;
}): Promise<void> {
  const existing = await findUserRecordByEmail(input.email);
  if (existing?.role === "admin") {
    logger.info(`admin already present email=${input.email}`);
    return;
  }
  if (existing) {
    logger.error(`admin seed failed: ${input.email} already exists as ${existing.role}`);
    throw new Error("Admin email already used by a non-admin");
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  try {
    await createUserRecord({
      email: input.email,
      name: input.name,
      passwordHash,
      role: "admin",
    });
  } catch (error) {
    if (!isUniqueConflict(error)) {
      logger.error("admin seed failed", error);
      throw error;
    }
    const again = await findUserRecordByEmail(input.email);
    if (again?.role === "admin") {
      logger.info(`admin already present email=${input.email}`);
      return;
    }
    logger.error(`admin seed failed: ${input.email} already exists`);
    throw new Error("Admin email already used");
  }

  logger.info(`admin seeded email=${input.email}`);
}
