import { SESSION_TTL_MS } from "../auth/session.config";
import { db } from "./client";
import { eq, and, gt } from "drizzle-orm";
import { sessions, type Session } from "./schema";
import crypto from "node:crypto";

export const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const createSession = async (
  userId: string,
): Promise<{ token: string; expiresAt: Date }> => {
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db
    .insert(sessions)
    .values({ id: hashToken(token), user_id: userId, expiresAt: expiresAt });

  return { token, expiresAt };
};

export const findSessionByToken = async (
  token: string,
): Promise<Session | null> => {
  const rows = await db
    .select()
    .from(sessions)
    .where(
      and(
        eq(sessions.id, hashToken(token)),
        gt(sessions.expiresAt, new Date()),
      ),
    )
    .limit(1);

  return rows[0] ?? null;
};

export const deleteSession = async (token: string): Promise<void> => {
  await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  return;
};
