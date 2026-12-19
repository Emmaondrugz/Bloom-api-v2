import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { db, pool } from "../db/client";
import { users } from "../db/schema";
import { createUser, findUserByEmail } from "../db/users.repo";
import { hashPassword } from "../auth/password";

beforeEach(async () => {
  await db.delete(users);
});

afterAll(async () => {
  await pool.end();
});

const userPayload = {
  email: "abc@gmail.com",
  passwordHash: await hashPassword("hash"),
};

describe("createUser", () => {
  it("creates a user with a new email", async () => {
    const res = await createUser(userPayload);

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.email).toBe("abc@gmail.com");
      expect(res.value.id).toBeTypeOf("string");
    }
  });

  it("does not return passwordHash", async () => {
    const res = await createUser(userPayload);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value).not.toHaveProperty("passwordHash");
    }
  });

  it("lowercase and trims the email", async () => {
    const res = await createUser({
      ...userPayload,
      email: " ABC@gmail.com ",
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.email).toBe("abc@gmail.com");
    }
  });

  it("rejects a duplicate email", async () => {
    const res1 = await createUser(userPayload);
    const res2 = await createUser(userPayload);

    expect(res2.ok).toBe(false);
    if (!res2.ok) {
      expect(res2.error).toBe("Email already in use");
    }
  });

  it("rejects the same email in different casing", async () => {
    const res1 = await createUser(userPayload);
    const res2 = await createUser({
      ...userPayload,
      email: userPayload.email.toUpperCase(),
    });

    expect(res2.ok).toBe(false);
    if (!res2.ok) {
      expect(res2.error).toBe("Email already in use");
    }
  });
});

describe("findUserByEmail", () => {
  it("finds an existing user", async () => {
    const res1 = await createUser(userPayload);
    const res2 = await findUserByEmail(userPayload.email.toUpperCase());

    expect(res1.ok).toBe(true);
    expect(res2?.email).toBe(userPayload.email);
  });

  it("finds it in different casing", async () => {
    const res1 = await createUser(userPayload);
    const res2 = await findUserByEmail("ABC@GMAIL.COM");

    expect(res1.ok).toBe(true);
    expect(res2).not.toBe(null);
  });

  it("returns null for an known email", async () => {
    const res = await findUserByEmail("nobdoy@gmail.com");
    expect(res).toBe(null);
  });
});
