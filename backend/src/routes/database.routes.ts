import { Router } from "express";
import { prisma } from "../config/database.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const startedAt = Date.now();

    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      database: "SQLite",
      orm: "Prisma",
      status: "connected",
      latency: `${Date.now() - startedAt}ms`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(503).json({
      success: false,
      database: "SQLite",
      status: "disconnected"
    });
  }
});

export default router;