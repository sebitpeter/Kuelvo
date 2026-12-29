import express from "express";
import type {
  Request,
  Response,
  NextFunction
} from "express";

import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { env } from "./config/env.js";
import healthRoutes from "./routes/health.routes.js";
import databaseRoutes from "./routes/database.routes.js";
import memoryRoutes from "./modules/memory/memory.routes.js";
import taskRoutes from "./modules/workspace/task.routes.js";
import conversationRoutes from "./modules/chat/conversation.routes.js";
import approvalRoutes from "./modules/approvals/approval.routes.js";
import sessionRoutes from "./modules/sessions/session.routes.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin: env.FRONTEND_URL,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS"
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization"
    ]
  })
);

app.use(express.json({ limit: "1mb" }));

app.use(morgan(
  env.NODE_ENV === "production"
    ? "combined"
    : "dev"
));

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: "Too many requests. Please try again later."
    }
  })
);

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Welcome to the Kuelvo API",
    health: "/api/v1/health"
  });
});

app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/database/health", databaseRoutes);
app.use("/api/v1/memories", memoryRoutes);
app.use("/api/v1/tasks", taskRoutes);
app.use("/api/v1/conversations", conversationRoutes);
app.use("/api/v1/approvals", approvalRoutes);
app.use("/api/v1/sessions", sessionRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found"
  });
});

app.use((
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  console.error(error);

  const status =
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    error.status === 400
      ? 400
      : 500;

  res.status(status).json({
    success: false,
    error: status === 400
      ? "Invalid request"
      : "Internal server error"
  });
});

export default app;
