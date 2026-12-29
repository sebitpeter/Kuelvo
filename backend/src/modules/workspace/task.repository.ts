import { prisma } from "../../config/database.js";

import type {
  Prisma
} from "../../generated/prisma/client.js";

export async function findTasks(
  userId: string,
  filters: Prisma.TaskWhereInput = {}
) {
  return prisma.task.findMany({
    where: {
      ...filters,
      userId
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

export async function findTaskById(
  userId: string,
  id: string
) {
  return prisma.task.findFirst({
    where: {
      id,
      userId
    }
  });
}

export async function createTask(
  userId: string,
  data: Omit<
    Prisma.TaskUncheckedCreateInput,
    "id" | "userId" | "createdAt" | "updatedAt"
  >
) {
  return prisma.task.create({
    data: {
      ...data,
      userId
    }
  });
}

export async function updateTask(
  userId: string,
  id: string,
  data: Prisma.TaskUpdateInput
) {
  return prisma.task.update({
    where: {
      id,
      userId
    },
    data
  });
}

export async function deleteTask(
  userId: string,
  id: string
) {
  return prisma.task.deleteMany({
    where: {
      id,
      userId
    }
  });
}