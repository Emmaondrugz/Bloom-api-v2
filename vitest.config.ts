import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    fileParallelism: false,
    setupFiles: ["./src/tests/setup.ts"],
    env: {
      PORT: "4000",
      NODE_ENV: "test",
      DATABASE_URL:
        "postgresql://postgres:leunamme5002$@localhost:5432/bloom_test",
      CLIENT_ORIGIN: "https://localhost:300",
      SESSION_SECRET: "test-secret-key-that-is-at-least-32-chars",
    },
  },
});
