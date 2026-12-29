import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { sessions, users, type PublicUser } from "../db/schema";
import { db, pool } from "../db/client";
import { createUser } from "../db/users.repo";
import { hashPassword } from "../auth/password";
import { AppError, statusFor } from "../error";
import { login } from "../auth/login.service";
import { findSessionByToken } from "../db/session.repo";

let user: PublicUser;

const signupPayload = {
  email: "a@b.com",
  passwordHash: await hashPassword("correct-password"),
};

const makeUser = async (): Promise<PublicUser> => {
  const created = await createUser(signupPayload);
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

describe("Login", () => {
  it("correct credentials return the user and a token", async () => {
    const loggedIn = await login({
      email: user.email,
      password: "correct-password",
    });

    expect(loggedIn.ok).toBe(true);
    if (loggedIn.ok) {
      expect(typeof loggedIn.value.token).toBe("string");
      expect(loggedIn.value.user.email).toBe("a@b.com");
    }
  });

  it("the returned user has no passwordHash key", async () => {
    const loggedIn = await login({
      email: user.email,
      password: "correct-password",
    });

    expect(loggedIn.ok).toBe(true);
    if (loggedIn.ok) {
      expect(loggedIn.value.user).not.toHaveProperty("passwordHash");
    }
  });

  it("a session exists for the returned token and belongs to the user", async () => {
    const loggedIn = await login({
      email: user.email,
      password: "correct-password",
    });

    expect(loggedIn.ok).toBe(true);
    if (loggedIn.ok) {
      const session = await findSessionByToken(loggedIn.value.token);
      expect(session).not.toBeNull();
      expect(session?.user_id).toBe(user.id);
    }
  });

  it("wrong password returns Invalid Credentials", async () => {
    await expect(
      login({ email: user.email, password: "wrong-password" }),
    ).resolves.toEqual({ ok: false, error: "Invalid Credentials" });
  });

  it("unknown email returns the same result as wrong credentials", async () => {
    const wrongPassword = await login({
      email: user.email,
      password: "wrong-password",
    });
    const unknownEmail = await login({
      email: "unknown@example.com",
      password: "correct-password",
    });

    expect(unknownEmail).toEqual(wrongPassword);
    expect(unknownEmail).toEqual({
      ok: false,
      error: "Invalid Credentials",
    });
  });

  it("normalizes email casing and surrounding spaces", async () => {
    const loggedIn = await login({
      email: "  A@B.COM ",
      password: "correct-password",
    });

    expect(loggedIn.ok).toBe(true);
    if (loggedIn.ok) expect(loggedIn.value.user.email).toBe("a@b.com");
  });

  it("wrong password does not create a session", async () => {
    const loggedIn = await login({
      email: user.email,
      password: "wrong-password",
    });
    const rows = await db.select().from(sessions);

    expect(loggedIn).toEqual({
      ok: false,
      error: "Invalid Credentials",
    });
    expect(rows).toHaveLength(0);
  });
});
