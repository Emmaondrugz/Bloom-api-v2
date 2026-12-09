import express, { type ErrorRequestHandler } from "express";
import { router as authRouter } from "./routes/auth";
import { router as storeRouter } from "./routes/store";

const middleware: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") {
    res.status(400).json({ error: "Bad request" });
    return;
  }
  if (error.type === "entity.too.large") {
    res.status(413).json({ error: "Payload too large" });
    return;
  }

  console.error(error);
  res.status(500).json({ error: "Internal server error" });
};

export const createApp = () => {
  const app = express();
  app.disable("x-powered-by");

  app.use(express.json({ limit: "10kb" }));
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // routes
  app.use("/api/auth", authRouter);
  app.use("/api/store", storeRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });
  app.use(middleware);

  return app;
};
