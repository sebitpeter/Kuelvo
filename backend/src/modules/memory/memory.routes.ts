import { Router } from "express";
import { Prisma } from "../../generated/prisma/client.js";

import {
  getDevelopmentUser
} from "../../services/development-user.service.js";

import {
  createMemorySchema,
  updateMemorySchema,
  memoryQuerySchema
} from "./memory.validation.js";

import {
  findMemories,
  findMemoryById,
  createMemory,
  updateMemory,
  deleteMemory
} from "./memory.repository.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const result = memoryQuerySchema.safeParse(req.query);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const { mode, type, search } = result.data;

    const memories = await findMemories(user.id, {
      ...(mode ? { mode } : {}),
      ...(type ? { type } : {}),
      ...(search ? {
        OR: [
          { title: { contains: search } },
          { content: { contains: search } }
        ]
      } : {})
    });

    res.json({
      success: true,
      count: memories.length,
      data: memories
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const memory = await findMemoryById(
      user.id,
      req.params.id
    );

    if (!memory) {
      res.status(404).json({
        success: false,
        error: "Memory not found"
      });
      return;
    }

    res.json({
      success: true,
      data: memory
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const result = createMemorySchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const { dueDate, ...data } = result.data;

    const memory = await createMemory(user.id, {
      ...data,
      dueDate: dueDate ? new Date(dueDate) : null
    });

    res.status(201).json({
      success: true,
      data: memory
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const result = updateMemorySchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const { dueDate, ...data } = result.data;

    const memory = await updateMemory(
      user.id,
      req.params.id,
      {
        ...data,
        ...(dueDate !== undefined
          ? {
              dueDate: dueDate
                ? new Date(dueDate)
                : null
            }
          : {})
      }
    );

    res.json({
      success: true,
      data: memory
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json({
        success: false,
        error: "Memory not found"
      });
      return;
    }

    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const result = await deleteMemory(
      user.id,
      req.params.id
    );

    if (result.count === 0) {
      res.status(404).json({
        success: false,
        error: "Memory not found"
      });
      return;
    }

    res.json({
      success: true,
      message: "Memory deleted successfully"
    });
  } catch (error) {
    next(error);
  }
});

export default router;