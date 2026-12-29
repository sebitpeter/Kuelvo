import { prisma } from "../../config/database.js";

import type {
  CreateSessionInput,
  UpdateSessionInput
} from "./session.validation.js";

export async function createSession(
  userId: string,
  data: CreateSessionInput
) {
  return prisma.developerSession.create({
    data: {
      userId,
      ...data
    }
  });
}

export async function findSessions(
  userId: string,
  projectName?: string,
  limit = 20
) {
  return prisma.developerSession.findMany({
    where: {
      userId,
      ...(projectName ? { projectName } : {})
    },
    orderBy: [
      { updatedAt: "desc" },
      { id: "desc" }
    ],
    take: limit
  });
}

export async function findLatestSession(
  userId: string,
  projectName?: string
) {
  return prisma.developerSession.findFirst({
    where: {
      userId,
      ...(projectName ? { projectName } : {})
    },
    orderBy: [
      { updatedAt: "desc" },
      { id: "desc" }
    ]
  });
}

export async function findSession(
  userId: string,
  id: string
) {
  return prisma.developerSession.findFirst({
    where: {
      id,
      userId
    }
  });
}

export async function updateSession(
  userId: string,
  id: string,
  data: UpdateSessionInput
) {
  return prisma.developerSession.update({
    where: {
      id,
      userId
    },
    data
  });
}

export async function deleteSession(
  userId: string,
  id: string
) {
  return prisma.developerSession.deleteMany({
    where: {
      id,
      userId
    }
  });
}