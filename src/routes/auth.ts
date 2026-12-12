import { validate } from "../middleware/validate";
import { signupSchema, loginSchema } from "../schemas/auth";
import Router from "express";

export const router = Router();

router.post("/signup", validate(signupSchema), (req, res) => {
  const { email, password } = req.body;
  res.status(200).json({ ok: true });
});

router.post("/login", validate(loginSchema), (req, res) => {
  const { email, password } = req.body;
  res.status(200).json({ ok: true });
});
