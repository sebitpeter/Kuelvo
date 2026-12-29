import { prisma } from "../../config/database.js";

import type {
  Prisma,
  AppMode,
  ApprovalStatus,
  ActionType
} from "../../generated/prisma/client.js";

import {
  validateActionPayload
} from "./approval.validation.js";

export class ApprovalError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
  }
}

export async function findApprovals(
  userId: string,
  mode?: AppMode,
  status?: ApprovalStatus
) {
  return prisma.approval.findMany({
    where: {
      userId,
      ...(mode ? { mode } : {}),
      ...(status ? { status } : {})
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

export async function findApproval(
  userId: string,
  id: string
) {
  return prisma.approval.findFirst({
    where: {
      id,
      userId
    }
  });
}

export async function createApproval(
  userId: string,
  data: {
    title: string;
    description: string;
    actionType: ActionType;
    mode: AppMode;
    payload: Prisma.InputJsonObject;
  }
) {
  if (
    data.actionType === "apply_patch" &&
    data.mode !== "developer"
  ) {
    throw new ApprovalError(
      400,
      "Code patches require Developer Mode."
    );
  }

  if (
    data.payload.mode !== undefined &&
    data.payload.mode !== data.mode
  ) {
    throw new ApprovalError(400, "Payload mode mismatch.");
  }

  return prisma.approval.create({
    data: {
      ...data,
      userId,
      status: "pending",
      events: {
        create: {
          eventType: "created",
          status: "pending",
          payload: data.payload
        }
      }
    }
  });
}

export async function editApproval(
  userId: string,
  id: string,
  payload: Prisma.InputJsonObject,
  expectedUpdatedAt: string
) {
  return prisma.$transaction(async (tx) => {
    const approval = await tx.approval.findFirst({
      where: { id, userId }
    });

    if (!approval) {
      throw new ApprovalError(404, "Approval not found.");
    }

    if (
      approval.status !== "pending" &&
      approval.status !== "approved"
    ) {
      throw new ApprovalError(
        409,
        "This approval cannot be edited."
      );
    }

    if (
      payload.mode !== undefined &&
      payload.mode !== approval.mode
    ) {
      throw new ApprovalError(400, "Payload mode mismatch.");
    }

    const result = await tx.approval.updateMany({
      where: {
        id,
        userId,
        status: approval.status,
        updatedAt: new Date(expectedUpdatedAt)
      },
      data: {
        payload,
        status: "pending",
        approvedAt: null,
        updatedAt: new Date(
          Math.max(Date.now(), approval.updatedAt.getTime() + 1)
        )
      }
    });

    if (result.count !== 1) {
      throw new ApprovalError(
        409,
        "Approval changed. Refresh and review it again."
      );
    }

    await tx.approvalEvent.create({
      data: {
        approvalId: id,
        eventType: "edited",
        status: "pending",
        payload
      }
    });

    return tx.approval.findUniqueOrThrow({
      where: { id }
    });
  });
}

export async function approveApproval(
  userId: string,
  id: string,
  expectedUpdatedAt: string
) {
  return prisma.$transaction(async (tx) => {
    const approval = await tx.approval.findFirst({
      where: { id, userId }
    });

    if (!approval) {
      throw new ApprovalError(404, "Approval not found.");
    }

    if (approval.status !== "pending") {
      throw new ApprovalError(
        409,
        "Only pending actions can be approved."
      );
    }

    const validation = validateActionPayload(
      approval.actionType,
      approval.payload
    );

    if (!validation.success) {
      throw new ApprovalError(
        400,
        validation.error.issues
          .map(issue =>
            `${issue.path.join(".")}: ${issue.message}`
          )
          .join("; ")
      );
    }

    const result = await tx.approval.updateMany({
      where: {
        id,
        userId,
        status: "pending",
        updatedAt: new Date(expectedUpdatedAt)
      },
      data: {
        status: "approved",
        approvedAt: new Date(),
        updatedAt: new Date(
          Math.max(Date.now(), approval.updatedAt.getTime() + 1)
        )
      }
    });

    if (result.count !== 1) {
      throw new ApprovalError(
        409,
        "Approval changed. Refresh and review it again."
      );
    }

    await tx.approvalEvent.create({
      data: {
        approvalId: id,
        eventType: "approved",
        status: "approved",
        payload: validation.data
      }
    });

    return tx.approval.findUniqueOrThrow({
      where: { id }
    });
  });
}

export async function cancelApproval(
  userId: string,
  id: string,
  expectedUpdatedAt: string
) {
  return prisma.$transaction(async (tx) => {
    const approval = await tx.approval.findFirst({
      where: { id, userId }
    });

    if (!approval) {
      throw new ApprovalError(404, "Approval not found.");
    }

    if (
      approval.status !== "pending" &&
      approval.status !== "approved"
    ) {
      throw new ApprovalError(
        409,
        "This action cannot be cancelled."
      );
    }

    const result = await tx.approval.updateMany({
      where: {
        id,
        userId,
        status: approval.status,
        updatedAt: new Date(expectedUpdatedAt)
      },
      data: {
        status: "cancelled",
        updatedAt: new Date(
          Math.max(Date.now(), approval.updatedAt.getTime() + 1)
        )
      }
    });

    if (result.count !== 1) {
      throw new ApprovalError(
        409,
        "Approval changed. Refresh and review it again."
      );
    }

    await tx.approvalEvent.create({
      data: {
        approvalId: id,
        eventType: "cancelled",
        status: "cancelled"
      }
    });

    return tx.approval.findUniqueOrThrow({
      where: { id }
    });
  });
}

export async function findApprovalEvents(
  userId: string,
  id: string
) {
  const approval = await prisma.approval.findFirst({
    where: { id, userId },
    include: {
      events: {
        orderBy: {
          createdAt: "asc"
        }
      }
    }
  });

  if (!approval) {
    throw new ApprovalError(404, "Approval not found.");
  }

  return approval.events;
}