
import { Router } from "express";

// =====================================
// MIDDLEWARE
// =====================================

import {
  verifyToken,
} from "../middleware/verifyToken";

import {
  authorizeRoles,
} from "../middleware/rbac.middleware";

import {
  validateRequest,
} from "../middleware/validateRequest";

// =====================================
// CONTROLLERS
// =====================================

import {
  overview,
} from "../controllers/report.controller";

// =====================================
// VALIDATORS
// =====================================

import {
  reportQuerySchema,
} from "../validators/report.validator";

const router = Router();

// =====================================
// AUTHENTICATION & AUTHORIZATION
// =====================================

// Seluruh endpoint laporan hanya
// dapat diakses oleh admin.

router.use(
  verifyToken,
  authorizeRoles("admin")
);

// =====================================
// GET REPORT OVERVIEW
// =====================================

router.get(
  "/overview",
  validateRequest(
    reportQuerySchema,
    "query"
  ),
  overview
);

export default router;
