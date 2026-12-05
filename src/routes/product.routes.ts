
import { Router } from "express";

// =====================================
// MIDDLEWARE
// =====================================

import { verifyToken } from "../middleware/verifyToken";
import { authorizeRoles } from "../middleware/rbac.middleware";
import { validateRequest } from "../middleware/validateRequest";

// =====================================
// CONTROLLERS
// =====================================

import {
  listProducts,
  getProduct,
  addProduct,
  editProduct,
  changeProductStatus,
  removeProduct,
} from "../controllers/product.controller";

// =====================================
// VALIDATORS
// =====================================

import {
  productIdSchema,
  productBodySchema,
  productStatusSchema,
  productQuerySchema,
} from "../validators/product.validator";

const router = Router();

// =====================================
// AUTHENTICATION & AUTHORIZATION
// =====================================

router.use(
  verifyToken,
  authorizeRoles("admin")
);

// =====================================
// GET ALL PRODUCTS
// =====================================

router.get(
  "/",
  validateRequest(
    productQuerySchema,
    "query"
  ),
  listProducts
);

// =====================================
// GET PRODUCT DETAIL
// =====================================

router.get(
  "/:id",
  validateRequest(
    productIdSchema,
    "params"
  ),
  getProduct
);

// =====================================
// CREATE PRODUCT
// =====================================

router.post(
  "/",
  validateRequest(productBodySchema),
  addProduct
);

// =====================================
// UPDATE PRODUCT
// =====================================

router.put(
  "/:id",
  validateRequest(
    productIdSchema,
    "params"
  ),
  validateRequest(productBodySchema),
  editProduct
);

// =====================================
// UPDATE PRODUCT STATUS
// =====================================

router.patch(
  "/:id/status",
  validateRequest(
    productIdSchema,
    "params"
  ),
  validateRequest(productStatusSchema),
  changeProductStatus
);

// =====================================
// SOFT DELETE PRODUCT
// =====================================

router.delete(
  "/:id",
  validateRequest(
    productIdSchema,
    "params"
  ),
  removeProduct
);

export default router;
