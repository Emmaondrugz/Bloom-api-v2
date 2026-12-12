import "dotenv/config";

if (!process.env.DATABASE_URL?.endsWith("/bloom_test")) {
  throw new Error("Refusing to run tests: DATABASE_URL is not bloom_test");
}
