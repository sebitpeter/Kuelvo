import { prisma } from "../../config/database.js";

import type {
  AppMode
} from "../../generated/prisma/client.js";

export async function findConversations(
  userId: string,
  mode?: AppMode
) {
  return prisma.conversation.findMany({
    where: {
      userId,
      ...(mode ? { mode } : {})
    },

    include: {
      _count: {
        select: {
          messages: true
        }
      }
    },

    orderBy: {
      updatedAt: "desc"
    }
  });
}

export async function findConversationById(
  userId: string,
  id: string
) {
  return prisma.conversation.findFirst({
    where: {
      id,
      userId
    }
  });
}

export async function createConversation(
  userId: string,
  title: string,
  mode: AppMode
) {
  return prisma.conversation.create({
    data: {
      userId,
      title,
      mode
    }
  });
}

export async function updateConversation(
  userId: string,
  id: string,
  title: string
) {
  return prisma.conversation.update({
    where: {
      id,
      userId
    },

    data: {
      title
    }
  });
}

export async function deleteConversation(
  userId: string,
  id: string
) {
  return prisma.conversation.deleteMany({
    where: {
      id,
      userId
    }
  });
}