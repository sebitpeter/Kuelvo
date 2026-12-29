import { prisma } from "../../config/database.js";

import type {
  MessageRole
} from "../../generated/prisma/client.js";

export async function findMessages(
  userId: string,
  conversationId: string,
  limit = 50
) {
  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      userId
    },

    include: {
      messages: {
        orderBy: [
          { createdAt: "desc" },
          { id: "desc" }
        ],
        take: limit
      }
    }
  });

  if (!conversation) {
    return null;
  }

  return conversation.messages.reverse();
}

export async function createMessage(
  userId: string,
  conversationId: string,
  role: MessageRole,
  content: string
) {
  return prisma.$transaction(async (tx) => {
    const conversation = await tx.conversation.findFirst({
      where: {
        id: conversationId,
        userId
      }
    });

    if (!conversation) {
      return null;
    }

    const message = await tx.message.create({
      data: {
        conversationId,
        role,
        content
      }
    });

    await tx.conversation.update({
      where: {
        id: conversationId,
        userId
      },

      data: {
        updatedAt: new Date()
      }
    });

    return message;
  });
}