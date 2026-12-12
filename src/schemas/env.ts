import { z } from "zod";

export const schema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  DATABASE_URL: z
    .string()
    .url()
    .refine(
      (u) => u.startsWith("postgres://") || u.startsWith("postgresql://"),
      {
        message: "Must be a Postgres URL",
      },
    ),
  CLIENT_ORIGIN: z.string().url(),
  SESSION_SECRET: z.string().min(32),
});
