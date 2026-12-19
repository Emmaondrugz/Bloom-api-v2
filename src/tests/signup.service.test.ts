import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { AppError } from "../error";
import { signup } from "../auth/signup.service";
import { db, pool } from "../db/client";
import { users } from "../db/schema";
import { hashPassword } from "../auth/password";
import { findUserByEmail } from "../db/users.repo";

beforeEach(async () => {
  await db.delete(users);
});

afterAll(async () => {
  await pool.end();
});

const payload = {
  email: "abc@gmail.com",
  password: "valid123",
};

describe("signup", () => {
  it("returns 201 for valid signup", async () => {
    const response = await signup(payload);
    expect(response.ok).toBe(true);
    if (response.ok) expect(response.value).toEqual({ ...response.value });
  });

  it("the stored passwordHash is not the plain password and starts with $argon2", async () => {
    const response = await signup(payload);
    expect(response.ok).toBe(true);

    if (response.ok) {
      const user = await findUserByEmail(response.value.email);
      expect(user?.passwordHash).not.toBe(payload.password);
      expect(user?.passwordHash.slice(0, 7)).toBe("$argon2");
    }
  });

  it("returns {ok: false, error: 'Email already in use'} when signup with same email twice", async () => {
    const user1 = await signup(payload);
    const user2 = await signup(payload);
    expect(user2.ok).toBe(false);
    if (!user2.ok) expect(user2.error).toBe("Email already in use");
  });
});
