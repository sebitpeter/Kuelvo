import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client.js";
import { env } from "./env.js";

const databasePath = resolve(
  process.cwd(),
  env.DATABASE_URL.replace(/^file:/, "")
);

if (!existsSync(databasePath)) {
  throw new Error(
    `Database not found: ${databasePath}. Run Prisma migrations first.`
  );
}

const adapter = new PrismaBetterSqlite3({
  url: `file:${databasePath.replace(/\\/g, "/")}`
});

export const prisma = new PrismaClient({
  adapter
});

export async function connectDatabase() {
  await prisma.$connect();

  await prisma.$queryRaw`SELECT 1`;

  console.log("SQLite database connected successfully.");
}

export async function disconnectDatabase() {
  await prisma.$disconnect();

  console.log("Database connection closed.");
}