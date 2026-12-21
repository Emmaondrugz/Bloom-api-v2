import { describe, beforeEach, afterAll, it, expect } from "vitest";
import { pool, db } from "../db/client";
import { sessions, users } from "../db/schema";
import { createUser } from "../db/users.repo";
import { hashPassword } from "../auth/password";
import { type PublicUser } from "../db/schema";
import {
  createSession,
  deleteSession,
  findSessionByToken,
  hashToken,
} from "../db/session.repo";
import { statusFor, AppError } from "../error";

let user: PublicUser;

const makeUser = async (): Promise<PublicUser> => {
  const created = await createUser({
    email: "abc@gmail.com",
    passwordHash: await hashPassword("validpassword"),
  });
  if (!created.ok) throw new AppError(statusFor(created.error), created.error);
  return created.value;
};

beforeEach(async () => {
  await db.delete(sessions);
  await db.delete(users);
  user = await makeUser();
});

afterAll(async () => {
  await pool.end();
});

describe("session repo", () => {
  it("createSession returns a high-entropy token and expiry", async () => {
    const before = Date.now();
    const result = await createSession(user.id);
    const after = Date.now();

    expect(typeof result.token).toBe("string");
    expect(result.token).toHaveLength(43);
    expect(result.expiresAt).toBeInstanceOf(Date);
    expect(result.expiresAt.getTime()).toBeGreaterThanOrEqual(
      before + 7 * 24 * 60 * 60 * 1000,
    );
    expect(result.expiresAt.getTime()).toBeLessThanOrEqual(
      after + 7 * 24 * 60 * 60 * 1000,
    );
  });

  it("DB row id differs from raw token and equals hashToken(token)", async () => {
    const result = await createSession(user.id);
    const row = await findSessionByToken(result.token);

    expect(row).not.toBeNull();
    expect(row?.id).not.toBe(result.token);
    expect(row?.id).toBe(hashToken(result.token));
    expect(row?.id).toMatch(/^[a-f0-9]{64}$/);
  });

  it("findSessionByToken returns the session with the right userId", async () => {
    const result = await createSession(user.id);
    const session = await findSessionByToken(result.token);

    expect(session?.id).toBe(hashToken(result.token));
    expect(session?.user_id).toBe(user.id);
  });

  it("findSessionByToken('nonsense') returns null", async () => {
    expect(await findSessionByToken("nonsense")).toBe(null);
  });

  it("createSession produces unique tokens and session rows", async () => {
    const first = await createSession(user.id);
    const second = await createSession(user.id);

    expect(first.token).not.toBe(second.token);
    expect(hashToken(first.token)).not.toBe(hashToken(second.token));
    expect(await findSessionByToken(first.token)).not.toBeNull();
    expect(await findSessionByToken(second.token)).not.toBeNull();
  });

  it("an expired session returns null", async () => {
    const expired = new Date(Date.now() - 10_000);
    await db.insert(sessions).values({
      id: hashToken("old"),
      user_id: user.id,
      expiresAt: expired,
    });
    const session = await findSessionByToken("old");

    expect(session).toBe(null);
  });

  it("deleteSession removes the session so later finds return null", async () => {
    const result = await createSession(user.id);
    await deleteSession(result.token);
    const session = await findSessionByToken(result.token);

    expect(session).toBe(null);
  });

  it("deleting a random token is idempotent and does not remove another session", async () => {
    const result = await createSession(user.id);

    await expect(deleteSession("definitely-not-a-session")).resolves.toBeUndefined();
    await expect(deleteSession("definitely-not-a-session")).resolves.toBeUndefined();

    expect(await findSessionByToken(result.token)).not.toBeNull();
  });

  it("a user's token does not grant access to another user's session", async () => {
    const other = await createUser({
      email: "other@gmail.com",
      passwordHash: await hashPassword("validpassword"),
    });
    if (!other.ok) throw new AppError(statusFor(other.error), other.error);

    const first = await createSession(user.id);
    const second = await createSession(other.value.id);

    expect(await findSessionByToken(first.token)).toMatchObject({
      user_id: user.id,
    });
    expect(await findSessionByToken(second.token)).toMatchObject({
      user_id: other.value.id,
    });
  });
});
