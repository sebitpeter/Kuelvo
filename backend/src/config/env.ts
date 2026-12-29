import "dotenv/config";
import { z } from "zod";

const environmentSchema = z.object({
  NODE_ENV: z.enum([
    "development",
    "production",
    "test"
  ]).default("development"),

  PORT: z.coerce.number()
    .int()
    .min(1)
    .max(65535)
    .default(4000),

  HOST: z.string().default("127.0.0.1"),

  FRONTEND_URL: z.string()
    .url()
    .default("http://localhost:3000"),

  DATABASE_URL: z.string()
    .min(1)
    .default("file:./dev.db")
});

const result = environmentSchema.safeParse(process.env);

if (!result.success) {
  console.error(
    "Invalid environment configuration:",
    result.error.issues
  );

  process.exit(1);
}

export const env = result.data;
