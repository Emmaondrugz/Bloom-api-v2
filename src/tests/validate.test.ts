import { describe, it, expect } from "vitest";
import request from "supertest";
import express from "express";
import { z } from "zod";
import { validate } from "../middleware/validate";

const schema = z.object({
  email: z.string(),
  password: z.string().min(8),
});

const user = { email: "abc@gmail.com", password: "longenough" };

const makeApp = () => {
  const app = express();
  app.use(express.json());
  app.post("/t", validate(schema), (req, res) => {
    res.json({ received: req.body });
  });
  return app;
};

describe("validate", () => {
  it("passes a body through", async () => {
    const res = await request(makeApp()).post("/t").send(user);
    expect(res.status).toBe(200);
    expect(res.body.received).toEqual(user);
  });

  it("rejects a missing field", async () => {
    const res = await request(makeApp()).post("/t").send({
      email: "abc@gmail.com",
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation Failed");
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: "password" })]),
    );
  });

  it("rejects a wrong type", async () => {
    const res = await request(makeApp())
      .post("/t")
      .send({ email: "abc@gmail.com", password: 1234 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation Failed");
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: "password" })]),
    );
  });

  it("strips unknown keys", async () => {
    const res = await request(makeApp())
      .post("/t")
      .send({ ...user, admin: true });
    expect(res.status).toBe(200);
    expect(res.body.received.admin).toBeUndefined();
  });

  it("rejects a missing body with 400", async () => {
    const res = await request(makeApp()).post("/t");
    expect(res.status).toBe(400);
  });

  it("does not echo submitted values", async () => {
    const res = await request(makeApp())
      .post("/t")
      .send({ email: "abc@gmail.com", password: "2short" });

    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).not.toContain("2short");
  });
});
