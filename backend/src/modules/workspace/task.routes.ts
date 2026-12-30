import { Router } from "express";

import { Prisma } from "../../generated/prisma/client.js";

import {
  getDevelopmentUser
} from "../../services/development-user.service.js";

import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema
} from "./task.validation.js";

import {
  findTasks,
  findTaskById,
  createTask,
  updateTask,
  deleteTask
} from "./task.repository.js";

import {
  toDatabaseStatus,
  serializeTask
} from "./task.mapper.js";

import checklistRoutes from "./checklist.routes.js";

const router = Router();

router.use("/checklist", checklistRoutes);

router.get("/", async (req, res, next) => {
  try {
    const result = taskQuerySchema.safeParse(req.query);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const {
      mode,
      status,
      priority,
      search
    } = result.data;

    const tasks = await findTasks(user.id, {
      ...(mode ? { mode } : {}),

      ...(status
        ? { status: toDatabaseStatus(status) }
        : {}),

      ...(priority ? { priority } : {}),

      ...(search ? {
        OR: [
          { title: { contains: search } },
          { description: { contains: search } }
        ]
      } : {})
    });

    res.json({
      success: true,
      count: tasks.length,
      data: tasks.map(serializeTask)
    });

  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const task = await findTaskById(
      user.id,
      req.params.id
    );

    if (!task) {
      res.status(404).json({
        success: false,
        error: "Task not found"
      });
      return;
    }

    res.json({
      success: true,
      data: serializeTask(task)
    });

  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const result = createTaskSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const {
      status,
      dueDate,
      ...data
    } = result.data;

    const task = await createTask(user.id, {
      ...data,
      status: toDatabaseStatus(status ?? "todo"),
      dueDate: dueDate ? new Date(dueDate) : null
    });

    res.status(201).json({
      success: true,
      data: serializeTask(task)
    });

  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const result = updateTaskSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const {
      status,
      dueDate,
      ...data
    } = result.data;

    const task = await updateTask(
      user.id,
      req.params.id,
      {
        ...data,

        ...(status
          ? { status: toDatabaseStatus(status) }
          : {}),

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
      data: serializeTask(task)
    });

  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json({
        success: false,
        error: "Task not found"
      });
      return;
    }

    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const result = await deleteTask(
      user.id,
      req.params.id
    );

    if (result.count === 0) {
      res.status(404).json({
        success: false,
        error: "Task not found"
      });
      return;
    }

    res.json({
      success: true,
      message: "Task deleted successfully"
    });

  } catch (error) {
    next(error);
  }
});

export default router;