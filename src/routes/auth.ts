import { env } from "../env";
import { validate } from "../middleware/validate";
import { signupSchema, loginSchema } from "../schemas/auth";
import { signup } from "../auth/signup.service";
import { login } from "../auth/login.service";
import { statusFor, AppError } from "../error";
import { Router } from "express";
import {
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "../auth/session.config";

export const router = Router();

router.post("/signup", validate(signupSchema), async (req, res) => {
  const result = await signup(req.body);

  if (!result.ok) throw new AppError(statusFor(result.error), result.error);
  res.status(201).json({ user: result.value });
});

router.post("/login", validate(loginSchema), async (req, res) => {
  const result = await login(req.body);
  if (!result.ok) throw new AppError(statusFor(result.error), result.error);

  const { user, token } = result.value;
  res.cookie(
    SESSION_COOKIE_NAME,
    token,
    sessionCookieOptions(env.NODE_ENV === "production"),
  );
  res.status(200).json({ user });
});
