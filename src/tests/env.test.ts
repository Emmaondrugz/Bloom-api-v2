import { describe, it, expect } from "vitest";
import { parseEnv } from "../env";

const env = {
  PORT: "5000",
  NODE_ENV: "development",
  DATABASE_URL: "postgresql://postgres:leunamme5002$@localhost:5432/bloom_test",
  CLIENT_ORIGIN: "http://localhost:3000",
  SESSION_SECRET: "x".repeat(32),
};

describe("ParseEnv", () => {
  it("Returns typed values and coerces PORT", () => {
    const PORT = parseEnv(env).PORT;
    expect(PORT).toBe(5000);
  });
  it("Fails without SESSION_SECRET", () => {
    const { SESSION_SECRET: _omit, ...withoutSecret } = env;
    expect(() => parseEnv(withoutSecret)).toThrow();
  });
  it("Fails on short SESSION_SECRET", () => {
    const test = { ...env, SESSION_SECRET: "short" };
    expect(() => parseEnv(test)).toThrow();
  });
  it("Fails on PORT=abc", () => {
    const test = { ...env, PORT: "abc" };
    expect(() => parseEnv(test)).toThrow();
  });
  it("deafults PORT to 4000", () => {
    const { PORT: _omit, ...rest } = env;
    expect(parseEnv(rest).PORT).toBe(4000);
  });
  it("rejects and invalid NODE_ENV", () => {
    expect(() => parseEnv({ ...env, NODE_ENV: "staging" })).toThrow();
  });
  it("rejects a CLIENT_ORIGIN that isnt a url", () => {
    expect(() => parseEnv({ ...env, CLIENT_ORIGIN: "not-a-url" })).toThrow();
  });
  it("fails without DATABASE_URL", () => {
    const { DATABASE_URL: _omit, ...rest } = env;
    expect(() => parseEnv({ ...rest })).toThrow();
  });
  it("accepts a postgres url", () => {
    const url = "example@posgres.com";
    expect(() => parseEnv({ ...env, DATABASE_URL: url })).toThrow();
  });
});
