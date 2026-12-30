import { createHash } from "node:crypto";
import { prisma } from "../../config/database.js";
import { Prisma } from "../../generated/prisma/client.js";

import type {
  CreateChecklistInput
} from "./checklist.validation.js";

export class ChecklistConflictError extends Error {
  constructor() {
    super("This message ID was already used with different checklist content.");
    this.name = "ChecklistConflictError";
  }
}

export async function importChecklist(
  userId: string,
  input: CreateChecklistInput
) {
  const requestHash = createHash("sha256")
    .update(JSON.stringify({
      mode: input.mode,
      tasks: input.tasks
    }))
    .digest("hex");

  const key = {
    userId_messageId: {
      userId,
      messageId: input.messageId
    }
  };

  try {
    return await prisma.$transaction(async (tx) => {

      const existing = await tx.checklistImport.findUnique({
        where: key
      });

      if (existing) {
        if (existing.requestHash !== requestHash) {
          throw new ChecklistConflictError();
        }

        return {
          importId: existing.id,
          alreadyImported: true,
          count: existing.taskCount
        };
      }

      const record = await tx.checklistImport.create({
        data: {
          userId,
          messageId: input.messageId,
          mode: input.mode,
          requestHash,
          taskIds: [],
          taskCount: input.tasks.length
        }
      });

      const tasks = await tx.task.createManyAndReturn({
        data: input.tasks.map((title) => ({
          userId,
          title,
          mode: input.mode,
          status: "todo",
          priority: "medium"
        }))
      });

      await tx.checklistImport.update({
        where: { id: record.id },
        data: {
          taskIds: tasks.map((task) => task.id)
        }
      });

      return {
        importId: record.id,
        alreadyImported: false,
        count: tasks.length
      };
    });

  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing = await prisma.checklistImport.findUnique({
        where: key
      });

      if (existing) {
        if (existing.requestHash !== requestHash) {
          throw new ChecklistConflictError();
        }

        return {
          importId: existing.id,
          alreadyImported: true,
          count: existing.taskCount
        };
      }
    }

    throw error;
  }
}