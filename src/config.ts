import { z } from "zod";

export const schema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  CLIENT_ORIGIN: z.string().url(),
  SESSION_SECRET: z.string().min(32),
});
