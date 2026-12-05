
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
  listOrders,
  getOrderDetail,
  changeOrderStatus,
} from "../controllers/order.controller";

// =====================================
// VALIDATORS
// =====================================

import {
  orderIdentifierSchema,
  orderQuerySchema,
  updateOrderStatusSchema,
} from "../validators/order.validator";

const router = Router();

// =====================================
// AUTHENTICATION & AUTHORIZATION
// =====================================

router.use(
  verifyToken,
  authorizeRoles("admin")
);

// =====================================
// GET ALL ORDERS
// =====================================

router.get(
  "/",
  validateRequest(
    orderQuerySchema,
    "query"
  ),
  listOrders
);

// =====================================
// GET ORDER DETAIL
// =====================================

router.get(
  "/:identifier",
  validateRequest(
    orderIdentifierSchema,
    "params"
  ),
  getOrderDetail
);

// =====================================
// UPDATE ORDER STATUS
// =====================================

router.patch(
  "/:identifier/status",
  validateRequest(
    orderIdentifierSchema,
    "params"
  ),
  validateRequest(
    updateOrderStatusSchema,
    "body"
  ),
  changeOrderStatus
);

export default router;
