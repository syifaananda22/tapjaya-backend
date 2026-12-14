import { Router } from "express";

import {
  verifyToken,
} from "../middleware/verifyToken";

import {
  authorizeRoles,
} from "../middleware/rbac.middleware";

import {
  uploadSingleImage,
  validateImageFile,
} from "../middleware/upload.middleware";

import {
  uploadProductImageController,
} from "../controllers/upload.controller";

const router = Router();

// =====================================
// UPLOAD PRODUCT IMAGE
// =====================================

router.post(
  "/products",

  verifyToken,

  authorizeRoles("admin"),

  uploadSingleImage,

  validateImageFile,

  uploadProductImageController
);

export default router;