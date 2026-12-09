import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: {
      PORT: "4000",
      NODE_ENV: "test",
      CLIENT_ORIGIN: "https://localhost:300",
      SESSION_SECRET: "test-secret-key-that-is-at-least-32-chars",
    },
  },
});
