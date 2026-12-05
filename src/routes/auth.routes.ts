
import { Router } from "express";

// Controllers
import {
  loginAdmin,
  registerAdmin,
} from "../controllers/auth.controller";

// Middleware
import {
  validateRequest,
} from "../middleware/validateRequest";

// Validators
import {
  loginSchema,
  registerAdminSchema,
} from "../validators/auth.validator";

const router = Router();

// POST /api/auth/login
router.post(
  "/login",
  validateRequest(loginSchema),
  loginAdmin
);

// POST /api/auth/admins
router.post(
  "/admins",
  validateRequest(registerAdminSchema),
  registerAdmin
);

export default router;
