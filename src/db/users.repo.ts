import { db } from "./client";
import type { PublicUser, User } from "./schema";
import type { Result } from "../result";

export const createUser = async (input: {
  email: string;
  passwordHash: string;
}): Promise<Result<PublicUser, "EMAIL_TAKEN">> => {
  throw new Error("not implemented");
};

export const findUserByEmail = async (email: string): Promise<User | null> => {
  throw new Error("not implemented");
};
