import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { createApp } from "../app";
import { db, pool } from "../db/client";
import { users } from "../db/schema";

const app = createApp();

beforeEach(async () => {
  await db.delete(users);
});

const signupPayload = {
  email: "abc@gmail.com",
  password: "validpassword",
};

const loginPayload = {
  email: "abc@gmail.com",
  password: "validpassword",
};

const storePayload = {
  name: "Maylos crotchet",
  logoUrl: "https://valid-logo.webp",
  bankCode: "8928",
  accountName: "Ekwere Emmanuel",
  accountNumber: "8029886673",
};

const signup_url = "/api/auth/signup";
const login_url = "/api/auth/login";
const store_url = "/api/store/create-store";

describe("POST /api/auth/signup", () => {
  it("succeeds with valid signup data", async () => {
    const res = await request(app).post(signup_url).send(signupPayload);
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(signupPayload.email);
  });

  it("normalizes uppercase email to lowercase", async () => {
    const res = await request(app)
      .post(signup_url)
      .send({ ...signupPayload, email: "ABC@gmail.com" });
    expect(res.status).toBe(201);
  });

  it("fails with 400 when data is invalid", async () => {
    const res = await request(app)
      .post(signup_url)
      .send({ ...signupPayload, password: 123 });
    expect(res.body.error).toBe("Validation Failed");
    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: "password" })]),
    );
  });

  it("strips unknown extra fields", async () => {
    const res = await request(app)
      .post(signup_url)
      .send({ ...signupPayload, role: "admin" });
    expect(res.status).toBe(201);
    expect(res.body.admin).toBeUndefined();
  });
});

describe("POST /api/auth/login", () => {
  it("succeeds with valid login data", async () => {
    const created = await request(app).post(signup_url).send(signupPayload);
    const res = await request(app).post(login_url).send(loginPayload);
    expect(res.status).toBe(200);
  });

  it("fails with 400 when password is empty", async () => {
    const res = await request(app)
      .post(login_url)
      .send({ ...loginPayload, password: "" });

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: "password" })]),
    );
  });
});

describe("POST /api/auth/create_store", () => {
  it("succeeds with valid store data", async () => {
    const res = await request(app).post(store_url).send(storePayload);
    expect(res.status).toBe(200);
  });

  it("succeed when optional logoUrl is omitted", async () => {
    const { logoUrl: _omit, ...payload } = storePayload;
    const res = await request(app).post(store_url).send(payload);
    expect(res.status).toBe(200);
  });

  it("fails with 400 when bank account number not 10 digits", async () => {
    const res = await request(app)
      .post(store_url)
      .send({ ...storePayload, accountNumber: "5".repeat(9) });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation Failed");
    expect(res.body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: "accountNumber" }),
      ]),
    );
  });

  it("strips unknown extra fields", async () => {
    const res = await request(app)
      .post(store_url)
      .send({ ...storePayload, hack: "maliciouse payload" });
    expect(res.status).toBe(200);
    expect(res.body.hack).toBeUndefined();
  });
});

describe("Global Error Handling", async () => {
  it("returns 400 Bad request on broken JSON syntax", async () => {
    const res = await request(app)
      .post(signup_url)
      .set("Content-Type", "application/json")
      .send('{"email":');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Bad request" });
  });

  it("returns 400 on wrong Content-Type", async () => {
    const res = await request(app)
      .post(signup_url)
      .set("Content-Type", "text/plain")
      .send("{email: 'abc@gmail.com', password: 'validpassword'}");
    expect(res.status).toBe(400);
  });
});
