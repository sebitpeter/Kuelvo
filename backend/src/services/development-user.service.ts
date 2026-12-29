import { prisma } from "../config/database.js";
import { env } from "../config/env.js";

export async function getDevelopmentUser() {
  if (env.NODE_ENV !== "development") {
    throw new Error(
      "Development user access is disabled."
    );
  }

  return prisma.user.upsert({
    where: {
      email: "developer@kuelvo.local"
    },

    update: {},

    create: {
      email: "developer@kuelvo.local",
      name: "Kuelvo Developer",
      preferredMode: "developer"
    }
  });
}