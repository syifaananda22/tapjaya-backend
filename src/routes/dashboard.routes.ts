
import { Router } from "express";

// Middleware
import { verifyToken } from "../middleware/verifyToken";
import { authorizeRoles } from "../middleware/rbac.middleware";
import { validateRequest } from "../middleware/validateRequest";

// Controller
import {
  getDashboardSummary,
} from "../controllers/dashboard.controller";

// Validator
import {
  dashboardQuerySchema,
} from "../validators/dashboard.validator";

const router = Router();

// Authentication dan Authorization
router.use(
  verifyToken,
  authorizeRoles("admin")
);

// Dashboard
router.get(
  "/",
  validateRequest(
    dashboardQuerySchema,
    "query"
  ),
  getDashboardSummary
);

export default router;
