import { validate } from "../middleware/validate";
import { signupSchema, loginSchema } from "../schemas/auth";
import { signup } from "../auth/signup.service";
import { statusFor, AppError } from "../error";
import Router from "express";

export const router = Router();

router.post("/signup", validate(signupSchema), async (req, res) => {
  const created = await signup(req.body);

  if (!created.ok) throw new AppError(statusFor(created.error), created.error);
  res.status(201).json({ user: created.value });
});

router.post("/login", validate(loginSchema), (req, res) => {
  const { email, password } = req.body;
  res.status(200).json({ ok: true });
});
