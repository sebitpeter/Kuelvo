import { Router } from "express";

import {
  getDevelopmentUser
} from "../../services/development-user.service.js";

import {
  createApprovalSchema,
  editApprovalSchema,
  approvalDecisionSchema,
  approvalQuerySchema
} from "./approval.validation.js";

import {
  toDatabaseActionType,
  serializeApproval
} from "./approval.mapper.js";

import {
  ApprovalError,
  findApprovals,
  findApproval,
  createApproval,
  editApproval,
  approveApproval,
  cancelApproval,
  findApprovalEvents
} from "./approval.service.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const result = approvalQuerySchema.safeParse(req.query);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const approvals = await findApprovals(
      user.id,
      result.data.mode,
      result.data.status
    );

    res.json({
      success: true,
      count: approvals.length,
      data: approvals.map(serializeApproval)
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const result = createApprovalSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const approval = await createApproval(user.id, {
      ...result.data,
      actionType: toDatabaseActionType(
        result.data.actionType
      )
    });

    res.status(201).json({
      success: true,
      data: serializeApproval(approval)
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const approval = await findApproval(
      user.id,
      req.params.id
    );

    if (!approval) {
      throw new ApprovalError(404, "Approval not found.");
    }

    res.json({
      success: true,
      data: serializeApproval(approval)
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const result = editApprovalSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const approval = await editApproval(
      user.id,
      req.params.id,
      result.data.payload,
      result.data.expectedUpdatedAt
    );

    res.json({
      success: true,
      data: serializeApproval(approval)
    });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/approve", async (req, res, next) => {
  try {
    const result = approvalDecisionSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const approval = await approveApproval(
      user.id,
      req.params.id,
      result.data.expectedUpdatedAt
    );

    res.json({
      success: true,
      message: "Action approved. No action executed.",
      data: serializeApproval(approval)
    });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/cancel", async (req, res, next) => {
  try {
    const result = approvalDecisionSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const approval = await cancelApproval(
      user.id,
      req.params.id,
      result.data.expectedUpdatedAt
    );

    res.json({
      success: true,
      message: "Action cancelled.",
      data: serializeApproval(approval)
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id/events", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const events = await findApprovalEvents(
      user.id,
      req.params.id
    );

    res.json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    next(error);
  }
});

router.use((
  error: unknown,
  _req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction
) => {
  if (error instanceof ApprovalError) {
    res.status(error.statusCode).json({
      success: false,
      error: error.message
    });
    return;
  }

  next(error);
});

export default router;