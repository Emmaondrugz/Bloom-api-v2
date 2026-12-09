import request from "supertest";
import { createApp } from "../app";
import { describe, it, expect } from "vitest";

const app = createApp();

describe("app", () => {
  it("route returns 200 on Health check", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("return a 404 for unkown routes", async () => {
    const res = await request(app).get("/unkown_route");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Not found" });
  });

  it("returns 400 for Bad request", async () => {
    const res = await request(app)
      .post("/health")
      .set("Content-type", "application/json")
      .send("{Bad json");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Bad request" });
  });

  it("does not expose x-powered-by", async () => {
    const res = await request(app).get("/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
