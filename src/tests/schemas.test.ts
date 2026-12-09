import { signupSchema, loginSchema } from "../schemas/auth";
import { createStoreSchema, updateStoreSchema } from "../schemas/store";
import { describe, it, expect } from "vitest";

const signupPayload = {
  email: "abc@gmail.com",
  password: "validpassword",
};

const loginPayLoad = {
  email: "abc@gmail.com",
  password: "validpassword",
};

const storePayload = {
  name: "Maylos crotchet",
  logoUrl: "https://logoxxx.webp",
  bankCode: "8099",
  accountNumber: "8029887763",
  accountName: "Ekwere Emmanuel Emem",
};

describe("signupSchema", () => {
  it("validates data", () => {
    const result = signupSchema.safeParse(signupPayload);
    expect(result.data).toEqual(signupPayload);
    expect(result.success).toBe(true);
  });

  it("fails short passwords", () => {
    const result = signupSchema.safeParse({
      ...signupPayload,
      password: "short",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/8/);
    }
  });

  it("fails more than 73 char password length", () => {
    const result = signupSchema.safeParse({
      ...signupPayload,
      password: "x".repeat(73),
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/72/);
    }
  });

  it("set values to lowercase", () => {
    const result = signupSchema.safeParse({
      ...signupPayload,
      email: "ABC@gmail.com",
    });
    expect(result.data).toEqual(signupPayload);
  });

  it("fails bad email", () => {
    const result = signupSchema.safeParse({
      ...signupPayload,
      email: "invalid-email",
    });
    expect(result.error?.issues[0]?.message).toMatch(/email/);
  });
});

describe("loginSchema", () => {
  it("validates the data", () => {
    const result = loginSchema.safeParse(loginPayLoad);
    expect(result.success).toBe(true);
    expect(result.data).toEqual(loginPayLoad);
  });

  it("fails short passwords", () => {
    const result = loginSchema.safeParse({ ...loginPayLoad, password: "" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toMatch(/1/);
  });

  it("changes uppercase values to lowercase", () => {
    const result = loginSchema.safeParse({
      ...loginPayLoad,
      email: "ABC@gmail.com",
    });
    expect(result.success).toBe(true);
    expect(result.data).toEqual(loginPayLoad);
  });

  it("fails rejects bad emails", () => {
    const result = loginSchema.safeParse({
      ...loginPayLoad,
      email: "bad-email",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/email/);
    }
  });
});

describe("createStoreSchema", () => {
  it("passes valid data", () => {
    const result = createStoreSchema.safeParse(storePayload);
    expect(result.success).toBe(true);
    expect(result.data).toEqual(storePayload);
  });

  it("accepts payload with option values omitted", () => {
    const { logoUrl: _omit, ...rest } = storePayload;
    const result = createStoreSchema.safeParse({ ...rest });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ ...rest });
  });

  it("trims whitespace from string fields", () => {
    const results = createStoreSchema.safeParse({
      ...storePayload,
      name: " Maylos crotchet ",
    });
    expect(results.success).toBe(true);
    expect(results.data).toEqual(storePayload);
  });

  it("rejects a store name shorter than 2 chars", () => {
    const result = createStoreSchema.safeParse({ ...storePayload, name: "x" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/2/);
    }
  });

  it("rejects a store name longer than 40 chars", () => {
    const result = createStoreSchema.safeParse({
      ...storePayload,
      name: "x".repeat(41),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/40/);
    }
  });

  it("rejects an invalid logoUrl", () => {
    const result = createStoreSchema.safeParse({
      ...storePayload,
      logoUrl: "not-a-valid-url",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["logoUrl"]);
    }
  });

  it("rejects a bankCode shorter than 3 chars", () => {
    const result = createStoreSchema.safeParse({
      ...storePayload,
      bankCode: "80",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/3/);
    }
  });

  it("rejects an accountNumber with fewer than 10 digits", () => {
    const result = createStoreSchema.safeParse({
      ...storePayload,
      accountNumber: "802988776",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/10/);
    }
  });

  it("rejects an accountNumber with more than 10 digits", () => {
    const result = createStoreSchema.safeParse({
      ...storePayload,
      accountNumber: "80298877631",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/10 digits/);
    }
  });

  it("rejects an accountNumber containing letters or symbols", () => {
    const result = createStoreSchema.safeParse({
      ...storePayload,
      accountNumber: "802988776a",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/10 digits/);
    }
  });

  it("rejects an accountName shorter than 2 chars", () => {
    const result = createStoreSchema.safeParse({
      ...storePayload,
      accountName: "E",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/2/);
    }
  });

  it("strips unknown extra keys", () => {
    const result = createStoreSchema.safeParse({
      ...storePayload,
      extraHackField: "should-be-removed",
    });
    expect(result.success).toBe(true);
    expect(result.data).toEqual(storePayload);
  });
});

describe("updateStoreSchema", () => {
  it("accepts an empty object when no fields are updated", () => {
    const result = updateStoreSchema.safeParse({});
    expect(result.success).toBe(true);
    expect(result.data).toEqual({});
  });

  it("accepts updating a single field like name or bio", () => {
    const result = updateStoreSchema.safeParse({
      name: "Maylos Luxury Crochet",
      bio: "Handmade crochet pieces crafted in Lagos.",
    });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      name: "Maylos Luxury Crochet",
      bio: "Handmade crochet pieces crafted in Lagos.",
    });
  });

  it("still validates rules on provided fields", () => {
    const result = updateStoreSchema.safeParse({
      accountNumber: "12345",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["accountNumber"]);
    }
  });

  it("rejects bio longer than 200 chars", () => {
    const result = updateStoreSchema.safeParse({
      bio: "x".repeat(201),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/200/);
    }
  });
});
