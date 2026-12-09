import "dotenv/config.js";
import { env } from "./env";
import { createApp } from "./app";

const PORT = env.PORT;
const app = createApp();

app.listen(PORT, () => {
  console.log(`API is running on https://localhost:${PORT}`);
});

const box: Array<string> = ["string", "strings"];
