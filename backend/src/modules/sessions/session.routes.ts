import { Router } from "express";
import { Prisma } from "../../generated/prisma/client.js";

import {
  getDevelopmentUser
} from "../../services/development-user.service.js";

import {
  createSessionSchema,
  updateSessionSchema,
  sessionQuerySchema,
  latestSessionQuerySchema
} from "./session.validation.js";

import {
  createSession,
  findSessions,
  findLatestSession,
  findSession,
  updateSession,
  deleteSession
} from "./session.repository.js";

import {
  buildSessionHandoff
} from "./session.service.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const result = sessionQuerySchema.safeParse(req.query);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const sessions = await findSessions(
      user.id,
      result.data.projectName,
      result.data.limit
    );

    res.json({
      success: true,
      count: sessions.length,
      data: sessions
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const result = createSessionSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const session = await createSession(
      user.id,
      result.data
    );

    res.status(201).json({
      success: true,
      data: session
    });
  } catch (error) {
    next(error);
  }
});

router.get("/latest", async (req, res, next) => {
  try {
    const result = latestSessionQuerySchema.safeParse(req.query);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const session = await findLatestSession(
      user.id,
      result.data.projectName
    );

    res.json({
      success: true,
      data: session,
      handoff: session
        ? buildSessionHandoff(session)
        : null
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const session = await findSession(
      user.id,
      req.params.id
    );

    if (!session) {
      res.status(404).json({
        success: false,
        error: "Developer session not found."
      });
      return;
    }

    res.json({
      success: true,
      data: session
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id/handoff", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const session = await findSession(
      user.id,
      req.params.id
    );

    if (!session) {
      res.status(404).json({
        success: false,
        error: "Developer session not found."
      });
      return;
    }

    res.json({
      success: true,
      sessionId: session.id,
      handoff: buildSessionHandoff(session)
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const result = updateSessionSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const session = await updateSession(
      user.id,
      req.params.id,
      result.data
    );

    res.json({
      success: true,
      data: session
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json({
        success: false,
        error: "Developer session not found."
      });
      return;
    }

    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const result = await deleteSession(
      user.id,
      req.params.id
    );

    if (result.count === 0) {
      res.status(404).json({
        success: false,
        error: "Developer session not found."
      });
      return;
    }

    res.json({
      success: true,
      message: "Developer session deleted."
    });
  } catch (error) {
    next(error);
  }
});

export default router;