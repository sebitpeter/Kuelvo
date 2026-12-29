import { prisma } from "../../config/database.js";
import type { Prisma } from "../../generated/prisma/client.js";

export async function findMemories(
  userId: string,
  filters: Prisma.MemoryWhereInput = {}
) {
  return prisma.memory.findMany({
    where: {
      ...filters,
      userId
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

export async function findMemoryById(
  userId: string,
  id: string
) {
  return prisma.memory.findFirst({
    where: {
      id,
      userId
    }
  });
}

export async function createMemory(
  userId: string,
  data: Omit<
    Prisma.MemoryUncheckedCreateInput,
    "userId" | "id" | "createdAt" | "updatedAt"
  >
) {
  return prisma.memory.create({
    data: {
      ...data,
      userId
    }
  });
}

export async function updateMemory(
  userId: string,
  id: string,
  data: Prisma.MemoryUpdateInput
) {
  return prisma.memory.update({
    where: {
      id,
      userId
    },
    data
  });
}

export async function deleteMemory(
  userId: string,
  id: string
) {
  return prisma.memory.deleteMany({
    where: {
      id,
      userId
    }
  });
}