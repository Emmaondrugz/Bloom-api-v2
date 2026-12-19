import { type Result } from "../result";
import { createUser, findUserByEmail } from "../db/users.repo";
import { type PublicUser } from "../db/schema";
import { hashPassword } from "./password";

export type SignupError = "Email already in use" | "Password is too weak";

export async function signup(input: {
  email: string;
  password: string;
}): Promise<Result<PublicUser, SignupError>> {
  const email = input.email.trim().toLowerCase();
  const existing = await findUserByEmail(email);

  if (existing) return { ok: false, error: "Email already in use" };
  const passwordHash = await hashPassword(input.password);

  return await createUser({ email: email, passwordHash: passwordHash });
}
