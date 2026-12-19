import { hashPassword } from "./password";
import { createUser, findUserByEmail } from "../db/users.repo";
import { type PublicUser } from "../db/schema";
import { type Result } from "../result";

export type SignupError = "Email already in use" | "Password is too weak";

export const signup = async (input: {
  email: string;
  password: string;
}): Promise<Result<PublicUser, SignupError>> => {
  const email = input.email.trim().toLowerCase();

  const exist = await findUserByEmail(email);
  if (exist) return { ok: false, error: "Email already in use" };

  const password = await hashPassword(input.password);
  return await createUser({ email: email, passwordHash: password });
};
