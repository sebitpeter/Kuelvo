import { Router } from "express";
import { Prisma } from "../../generated/prisma/client.js";

import {
  getDevelopmentUser
} from "../../services/development-user.service.js";

import {
  createConversationSchema,
  updateConversationSchema,
  conversationQuerySchema,
  createMessageSchema,
  messageQuerySchema
} from "./chat.validation.js";

import {
  findConversations,
  findConversationById,
  createConversation,
  updateConversation,
  deleteConversation
} from "./conversation.repository.js";

import {
  findMessages,
  createMessage
} from "./message.repository.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const result = conversationQuerySchema.safeParse(req.query);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const conversations = await findConversations(
      user.id,
      result.data.mode
    );

    res.json({
      success: true,
      count: conversations.length,
      data: conversations
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const result = createConversationSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const conversation = await createConversation(
      user.id,
      result.data.title,
      result.data.mode
    );

    res.status(201).json({
      success: true,
      data: conversation
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const conversation = await findConversationById(
      user.id,
      req.params.id
    );

    if (!conversation) {
      res.status(404).json({
        success: false,
        error: "Conversation not found"
      });
      return;
    }

    res.json({
      success: true,
      data: conversation
    });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const result = updateConversationSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const conversation = await updateConversation(
      user.id,
      req.params.id,
      result.data.title
    );

    res.json({
      success: true,
      data: conversation
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      res.status(404).json({
        success: false,
        error: "Conversation not found"
      });
      return;
    }

    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const user = await getDevelopmentUser();

    const result = await deleteConversation(
      user.id,
      req.params.id
    );

    if (result.count === 0) {
      res.status(404).json({
        success: false,
        error: "Conversation not found"
      });
      return;
    }

    res.json({
      success: true,
      message: "Conversation deleted successfully"
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id/messages", async (req, res, next) => {
  try {
    const result = messageQuerySchema.safeParse(req.query);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const messages = await findMessages(
      user.id,
      req.params.id,
      result.data.limit
    );

    if (messages === null) {
      res.status(404).json({
        success: false,
        error: "Conversation not found"
      });
      return;
    }

    res.json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/messages", async (req, res, next) => {
  try {
    const result = createMessageSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const message = await createMessage(
      user.id,
      req.params.id,
      "user",
      result.data.content
    );

    if (!message) {
      res.status(404).json({
        success: false,
        error: "Conversation not found"
      });
      return;
    }

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    next(error);
  }
});

export default router;