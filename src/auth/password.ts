import argon2 from "argon2";

export type PasswordHash = string & { readonly __brand: "PasswordHash" };

export const hashPassword = async (password: string): Promise<PasswordHash> => {
  const hash = await argon2.hash(password);
  return hash as PasswordHash;
};

export const verifyPassword = async (
  hash: string,
  password: string,
): Promise<boolean> => {
  try {
    return await argon2.verify(hash, password);
  } catch (e) {
    return false;
  }
};
