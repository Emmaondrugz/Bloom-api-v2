import "dotenv/config.js";
import { z } from "zod";
import { schema } from "./schemas/env";

export type Env = z.infer<typeof schema>;

export const parseEnv = (raw: NodeJS.ProcessEnv): Env => {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const problems = result.error.issues.map(
      (i) => `${i.path.join(".")}: ${i.message}`,
    );
    throw new Error(`Invalid Enviroment variables:\n${problems.join("\n")}`);
  }
  return result.data;
};

const load = (): Env => {
  try {
    return parseEnv(process.env);
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
};

export const env =
  process.env.NODE_ENV === "test" ? parseEnv(process.env) : load();
