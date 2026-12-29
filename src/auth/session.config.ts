import { type CookieOptions } from "express";

export const SESSION_COOKIE_NAME = "sid";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const baseCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_TTL_MS,
} as const satisfies CookieOptions;

export const sessionCookieOptions = (isProduction: boolean) => ({
  ...baseCookieOptions,
  secure: isProduction,
});
