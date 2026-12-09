import { type RequestHandler } from "express";
import { z, ZodType } from "zod";

export const validate = <T extends ZodType>(
  schema: T,
): RequestHandler<Record<string, string>, unknown, z.output<T>> => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      }));

      res.status(400).json({ error: "Validation Failed", details });
      return;
    }
    req.body = result.data;
    next();
  };
};
