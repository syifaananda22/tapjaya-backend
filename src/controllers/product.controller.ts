
import type { Request, Response } from "express";

import * as Product from "../models/product.model";

import { AppError } from "../utils/AppError";
import { successResponse } from "../utils/apiResponse";

import type {
  ProductId,
  ProductBody,
  ProductStatus,
  ProductQuery,
} from "../validators/product.validator";

// =====================================
// GET /api/products
// =====================================

export async function listProducts(
  _req: Request,
  res: Response
) {
  const query =
    res.locals.validated.query as ProductQuery;

  const data = await Product.getProducts(query);

  return successResponse(
    res,
    "Daftar produk berhasil diambil.",
    data
  );
}

// =====================================
// GET /api/products/:id
// =====================================

export async function getProduct(
  _req: Request,
  res: Response
) {
  const { id } =
    res.locals.validated.params as ProductId;

  const data = await Product.getProductById(id);

  if (!data) {
    throw new AppError(
      "Produk tidak ditemukan.",
      404
    );
  }

  return successResponse(
    res,
    "Detail produk berhasil diambil.",
    data
  );
}

// =====================================
// POST /api/products
// =====================================

export async function addProduct(
  req: Request,
  res: Response
) {
  const body = req.body as ProductBody;

  const data = await Product.createProduct(body);

  if (!data) {
    throw new AppError(
      "Gagal mengambil produk yang baru dibuat.",
      500
    );
  }

  return successResponse(
    res,
    "Produk berhasil ditambahkan.",
    data,
    201
  );
}

// =====================================
// PUT /api/products/:id
// =====================================

export async function editProduct(
  req: Request,
  res: Response
) {
  const { id } =
    res.locals.validated.params as ProductId;

  const body = req.body as ProductBody;

  const data = await Product.updateProduct(
    id,
    body
  );

  if (!data) {
    throw new AppError(
      "Produk tidak ditemukan.",
      404
    );
  }

  return successResponse(
    res,
    "Produk berhasil diperbarui.",
    data
  );
}

// =====================================
// PATCH /api/products/:id/status
// =====================================

export async function changeProductStatus(
  req: Request,
  res: Response
) {
  const { id } =
    res.locals.validated.params as ProductId;

  const { is_active } =
    req.body as ProductStatus;

  const updated =
    await Product.setProductStatus(
      id,
      is_active
    );

  if (!updated) {
    throw new AppError(
      "Produk tidak ditemukan.",
      404
    );
  }

  return successResponse(
    res,
    "Status produk berhasil diperbarui."
  );
}

// =====================================
// DELETE /api/products/:id
// =====================================

export async function removeProduct(
  _req: Request,
  res: Response
) {
  const { id } =
    res.locals.validated.params as ProductId;

  // Soft delete:
  // Produk dinonaktifkan, bukan dihapus
  // secara permanen dari database.

  const deleted =
    await Product.setProductStatus(
      id,
      false
    );

  if (!deleted) {
    throw new AppError(
      "Produk tidak ditemukan.",
      404
    );
  }

  return successResponse(
    res,
    "Produk berhasil dinonaktifkan."
  );
}
