import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import request from "supertest";
import { createApp } from "../app";
import * as usersRepo from "../db/users.repo";
import { db } from "../db/client";
import { users } from "../db/schema";

const app = createApp();
const signupUrl = "/api/auth/signup";
const loginUrl = "/api/auth/login";
const payload = {
  email: "abc@gmail.com",
  password: "validpassword1234",
};

beforeEach(async () => {
  await db.delete(users);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /api/auth/signup", () => {
  it("returns 201 with id and email and omits password and hash", async () => {
    const res = await request(app).post(signupUrl).send(payload);

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({
      id: expect.any(String),
      email: payload.email,
      createdAt: expect.any(String),
    });
    expect(res.body.user).not.toHaveProperty("password");
    expect(res.body.user).not.toHaveProperty("passwordHash");
  });

  it("returns 409 for signing up with a duplicate email", async () => {
    const first = await request(app).post(signupUrl).send(payload);
    expect(first.ok).toBe(true);

    const second = await request(app).post(signupUrl).send(payload);

    expect(second.status).toBe(409);
    expect(second.body).toEqual({ error: "Email already in use" });
  });

  it("treats a duplicate email as case-insensitive", async () => {
    await request(app).post(signupUrl).send(payload);

    const res = await request(app)
      .post(signupUrl)
      .send({
        ...payload,
        email: "ABC@GMAIL.COM",
      });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: "Email already in use" });
  });

  it("normalizes the email before creating the user", async () => {
    const res = await request(app)
      .post(signupUrl)
      .send({ ...payload, email: "  ABC@Gmail.com  " });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("abc@gmail.com");
  });

  it("returns 400 when the email is missing or invalid", async () => {
    const missingEmail = await request(app).post(signupUrl).send({
      password: payload.password,
    });
    const invalidEmail = await request(app)
      .post(signupUrl)
      .send({
        ...payload,
        email: "invalid-email",
      });

    expect(missingEmail.status).toBe(400);
    expect(missingEmail.body.error).toBe("Validation Failed");
    expect(missingEmail.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: "email" })]),
    );
    expect(invalidEmail.status).toBe(400);
    expect(invalidEmail.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: "email" })]),
    );
  });

  it("returns 400 when the password is missing, wrong, too short, or too long", async () => {
    const missingPassword = await request(app).post(signupUrl).send({
      email: payload.email,
    });
    const wrongType = await request(app)
      .post(signupUrl)
      .send({
        ...payload,
        password: 12345678,
      });
    const tooShort = await request(app)
      .post(signupUrl)
      .send({
        ...payload,
        password: "short",
      });
    const tooLong = await request(app)
      .post(signupUrl)
      .send({
        ...payload,
        password: "x".repeat(73),
      });

    for (const res of [missingPassword, wrongType, tooShort, tooLong]) {
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Validation Failed");
      expect(res.body.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ path: "password" })]),
      );
    }
  });

  it("accepts the 8-character minimum and 72-character maximum passwords", async () => {
    const minimum = await request(app)
      .post(signupUrl)
      .send({
        ...payload,
        email: "minimum@gmail.com",
        password: "12345678",
      });
    const maximum = await request(app)
      .post(signupUrl)
      .send({
        ...payload,
        email: "maximum@gmail.com",
        password: "x".repeat(72),
      });

    expect(minimum.status).toBe(201);
    expect(maximum.status).toBe(201);
  });

  it("strips unknown fields from the signup payload", async () => {
    const res = await request(app)
      .post(signupUrl)
      .send({
        ...payload,
        role: "admin",
      });

    expect(res.status).toBe(201);
    expect(res.body.user).not.toHaveProperty("role");
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await request(app)
      .post(signupUrl)
      .set("Content-Type", "application/json")
      .send('{"email":');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Bad request" });
  });

  it("returns 400 when an unsupported content type is used", async () => {
    const res = await request(app)
      .post(signupUrl)
      .set("Content-Type", "text/plain")
      .send("not json");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation Failed");
  });

  it("returns 413 when the JSON payload exceeds 10kb", async () => {
    const res = await request(app)
      .post(signupUrl)
      .send({
        ...payload,
        large: "x".repeat(11 * 1024),
      });

    expect(res.status).toBe(413);
    expect(res.body).toEqual({ error: "Payload too large" });
  });

  it("returns 500 and hides unexpected database errors", async () => {
    vi.spyOn(usersRepo, "findUserByEmail").mockRejectedValueOnce(
      new Error("database unavailable"),
    );
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    const res = await request(app).post(signupUrl).send(payload);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Internal server error" });
  });
});

describe("POST /api/auth/login", () => {
  it("returns 200 for valid login data", async () => {
    const created = await request(app).post(signupUrl).send(payload);
    const res = await request(app).post(loginUrl).send(payload);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(payload.email);
  });

  it("normalizes the login email", async () => {
    const created = await request(app).post(signupUrl).send(payload);
    const res = await request(app)
      .post(loginUrl)
      .send({
        ...payload,
        email: "  ABC@GMAIL.COM ",
      });

    expect(res.status).toBe(200);
  });

  it("returns 400 when the email is missing or invalid", async () => {
    const missingEmail = await request(app).post(loginUrl).send({
      password: payload.password,
    });
    const invalidEmail = await request(app)
      .post(loginUrl)
      .send({
        ...payload,
        email: "invalid-email",
      });

    expect(missingEmail.status).toBe(400);
    expect(missingEmail.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: "email" })]),
    );
    expect(invalidEmail.status).toBe(400);
    expect(invalidEmail.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: "email" })]),
    );
  });

  it("returns 400 when the password is missing, empty, or wrong", async () => {
    const missingPassword = await request(app).post(loginUrl).send({
      email: payload.email,
    });
    const emptyPassword = await request(app)
      .post(loginUrl)
      .send({
        ...payload,
        password: "",
      });
    const wrongType = await request(app)
      .post(loginUrl)
      .send({
        ...payload,
        password: 1234,
      });

    for (const res of [missingPassword, emptyPassword, wrongType]) {
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Validation Failed");
      expect(res.body.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ path: "password" })]),
      );
    }
  });

  it("strips unknown fields from the login payload", async () => {
    const created = await request(app).post(signupUrl).send(payload);
    const res = await request(app)
      .post(loginUrl)
      .send({
        ...payload,
        role: "admin",
      });

    expect(res.status).toBe(200);
    expect(res.body.user.role).toBeUndefined();
  });
});
