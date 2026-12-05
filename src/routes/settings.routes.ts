
import { Router } from "express";

// Middleware
import { verifyToken } from "../middleware/verifyToken";
import { authorizeRoles } from "../middleware/rbac.middleware";
import { validateRequest } from "../middleware/validateRequest";

// Controllers
import {
  getProfile,
  updateProfile,
  changePassword,
  getStore,
  updateStore,
} from "../controllers/settings.controller";

// Validators
import {
  updateProfileSchema,
  changePasswordSchema,
  updateStoreSchema,
} from "../validators/settings.validator";

const router = Router();

// Authentication dan Authorization
router.use(
  verifyToken,
  authorizeRoles("admin")
);

// =====================================
// PROFIL ADMIN
// =====================================

router.get(
  "/profile",
  getProfile
);

router.put(
  "/profile",
  validateRequest(updateProfileSchema),
  updateProfile
);

// =====================================
// PASSWORD ADMIN
// =====================================

router.put(
  "/password",
  validateRequest(changePasswordSchema),
  changePassword
);

// =====================================
// INFORMASI TOKO
// =====================================

router.get(
  "/store",
  getStore
);

router.put(
  "/store",
  validateRequest(updateStoreSchema),
  updateStore
);

export default router;
