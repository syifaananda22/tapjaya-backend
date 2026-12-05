
import type { Request, Response } from "express";

// =====================================
// MODELS
// =====================================

import {
  getOrders,
  getOrderByIdentifier,
  updateOrderStatusById,
} from "../models/order.model";

// =====================================
// UTILITIES
// =====================================

import { AppError } from "../utils/AppError";
import { successResponse } from "../utils/apiResponse";

// =====================================
// VALIDATOR TYPES
// =====================================

import type {
  OrderIdentifier,
  OrderQuery,
  UpdateOrderStatusBody,
} from "../validators/order.validator";

// =====================================
// GET ALL ORDERS
// GET /api/orders
// =====================================

export async function listOrders(
  _req: Request,
  res: Response
) {
  const query =
    res.locals.validated.query as OrderQuery;

  const data = await getOrders(query);

  return successResponse(
    res,
    "Daftar pesanan berhasil diambil.",
    data
  );
}

// =====================================
// GET ORDER DETAIL
// GET /api/orders/:identifier
// =====================================

export async function getOrderDetail(
  _req: Request,
  res: Response
) {
  const { identifier } =
    res.locals.validated.params as OrderIdentifier;

  const data =
    await getOrderByIdentifier(identifier);

  if (!data) {
    throw new AppError(
      "Pesanan tidak ditemukan.",
      404
    );
  }

  return successResponse(
    res,
    "Detail pesanan berhasil diambil.",
    data
  );
}

// =====================================
// UPDATE ORDER STATUS
// PATCH /api/orders/:identifier/status
// =====================================

export async function changeOrderStatus(
  req: Request,
  res: Response
) {
  const { identifier } =
    res.locals.validated.params as OrderIdentifier;

  const { status, adminNote } =
    req.body as UpdateOrderStatusBody;

  // Memastikan pesanan tersedia.
  const existing =
    await getOrderByIdentifier(identifier);

  if (!existing) {
    throw new AppError(
      "Pesanan tidak ditemukan.",
      404
    );
  }

  // Memperbarui status berdasarkan ID unik.
  const updated =
    await updateOrderStatusById(
      existing.id,
      status,
      adminNote
    );

  if (!updated) {
    throw new AppError(
      "Status pesanan gagal diperbarui.",
      500
    );
  }

  // Mengambil data pesanan terbaru.
  const data =
    await getOrderByIdentifier(
      existing.orderNumber
    );

  if (!data) {
    throw new AppError(
      "Data pesanan terbaru tidak ditemukan.",
      404
    );
  }

  return successResponse(
    res,
    "Status pesanan berhasil diperbarui.",
    data
  );
}
