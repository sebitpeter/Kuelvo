import { Router } from "express";

import {
  getDevelopmentUser
} from "../../services/development-user.service.js";

import {
  createChecklistSchema
} from "./checklist.validation.js";

import {
  importChecklist,
  ChecklistConflictError
} from "./checklist.repository.js";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const result = createChecklistSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        error: "Invalid checklist request",
        errors: result.error.issues
      });
      return;
    }

    const user = await getDevelopmentUser();

    const imported = await importChecklist(
      user.id,
      result.data
    );

    res.status(imported.alreadyImported ? 200 : 201).json({
      success: true,
      message: imported.alreadyImported
        ? "Checklist already saved"
        : "Checklist saved successfully",
      data: imported
    });

  } catch (error) {
    if (error instanceof ChecklistConflictError) {
      res.status(409).json({
        success: false,
        error: error.message
      });
      return;
    }

    next(error);
  }
});

export default router;