import { users, type User, type PublicUser } from "./schema";
import { db } from "./client";
import { eq } from "drizzle-orm";
import { type Result } from "../result";
import type { PasswordHash } from "../auth/password";
import { type SignupError } from "../auth/signup.service";

const hasCode = (e: unknown): e is { code: unknown } =>
  typeof e === "object" && e !== null && "code" in e;

const hasCause = (e: unknown): e is { cause: unknown } =>
  typeof e === "object" && e !== null && "cause" in e;

const isUniqueViolation = (e: unknown): boolean => {
  if (hasCode(e) && e.code === "23505") return true;
  if (hasCause(e) && hasCode(e.cause) && e.cause.code === "23505") return true;
  return false;
};

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export const createUser = async (input: {
  email: string;
  passwordHash: PasswordHash;
}): Promise<Result<PublicUser, SignupError>> => {
  const email = normalizeEmail(input.email);
  try {
    const rows = await db
      .insert(users)
      .values({ email: email, passwordHash: input.passwordHash })
      .returning({
        id: users.id,
        email: users.email,
        createdAt: users.createdAt,
      });
    const row = rows[0];
    if (row === undefined) throw new Error("Inserting User failed");
    return { ok: true, value: row };
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { ok: false, error: "Email already in use" };
    }
    throw e;
  }
};

export const findUserByEmail = async (email: string): Promise<User | null> => {
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizeEmail(email)))
    .limit(1);

  return rows[0] ?? null;
};
