import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "../auth/password";

const password = "testPassword";

describe("hashPassword", () => {
  it("returns a string starting with $argon2id$", async () => {
    const hash = await hashPassword(password);
    expect(hash.slice(0, 10)).toBe("$argon2id$");
  });

  it("hashing the same password twice gives two different hashes", async () => {
    const hash1 = await hashPassword(password);
    const hash2 = await hashPassword(password);
    expect(hash1).not.toBe(hash2);
  });
});

describe("verifyPassword", () => {
  it("verifyPassword(hash, correct) is true", async () => {
    const correct = "correctpassword1234";
    const wrong = "wrongepassword1234";
    const hash = await hashPassword(correct);
    expect(await verifyPassword(hash, correct)).toBe(true);
    expect(await verifyPassword(hash, wrong)).toBe(false);
    expect(await verifyPassword("not-a-hash", "x")).toBe(false);
  });
});
