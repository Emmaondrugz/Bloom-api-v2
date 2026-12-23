import { type PublicUser } from "../db/schema";
import { findUserByEmail } from "../db/users.repo";
import { hashPassword, verifyPassword } from "./password";
import type { Result } from "../result";
import { createSession } from "../db/session.repo";

export type LoginError = "Invalid Credentials";

let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword("dummy-password"));

export const login = async (input: {
  email: string;
  password: string;
}): Promise<
  Result<{ user: PublicUser; token: string; expiresAt: Date }, LoginError>
> => {
  const email = input.email.trim().toLowerCase();

  const user = await findUserByEmail(email);
  if (!user) {
    const password = await verifyPassword(await getDummyHash(), input.password);
    return { ok: false, error: "Invalid Credentials" };
  }

  const password = await verifyPassword(user.passwordHash, input.password);
  if (!password) return { ok: false, error: "Invalid Credentials" };

  const session = await createSession(user.id);
  const { passwordHash: __omit, ...publicUser } = user;

  return {
    ok: true,
    value: {
      user: publicUser,
      token: session.token,
      expiresAt: session.expiresAt,
    },
  };
};
