/**
 * Creates the signed access token (JWT). The subject is the user id only.
 */
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is missing");
  }
  return secret;
}

export function signAccessToken(userId: number): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "7d") as SignOptions["expiresIn"];

  return jwt.sign({}, getSecret(), {
    algorithm: "HS256",
    subject: String(userId),
    expiresIn,
  });
}

export function verifyAccessToken(token: string): number {
  const payload = jwt.verify(token, getSecret(), { algorithms: ["HS256"] });
  const subject = typeof payload === "string" ? undefined : payload.sub;
  const userId = Number(subject);

  if (!subject || !Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid token subject");
  }
  return userId;
}
