import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  sessionCookieOptions,
} from "../auth/session.config";
import { describe, it, expect } from "vitest";

describe("session cookies", () => {
  it("the cookie name is 'sid' ", () => {
    expect(SESSION_COOKIE_NAME).toBe("sid");
  });
  it("SESSION_TTL_MS equals 7 days in milliseconds", () => {
    expect(SESSION_TTL_MS).toBe(7 * 24 * 60 * 60 * 1000);
  });
  it("sets httpOnly, sameSite lax and maxAge to SESSION_TTL_MS", () => {
    const opts = sessionCookieOptions(false);
    expect(opts.httpOnly).toBe(true);
    expect(opts.sameSite).toBe("lax");
    expect(opts.maxAge).toBe(SESSION_TTL_MS);
  });
  it("sets secure flag based on the argument", () => {
    expect(sessionCookieOptions(false).secure).toBe(false);
    expect(sessionCookieOptions(true).secure).toBe(true);
  });
});
