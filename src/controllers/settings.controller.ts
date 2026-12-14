import type {} from "../types/express";
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";

import * as Settings from "../models/settings.model";

import { AppError } from "../utils/AppError";
import { successResponse } from "../utils/apiResponse";

// =====================================
// MENGAMBIL ID ADMIN DARI MIDDLEWARE
// =====================================

function getAdminId(req: Request): number {
  if (!req.user) {
    throw new AppError("Akses ditolak.", 401);
  }

  return req.user.id;
}

// =====================================
// GET /api/settings/profile
// =====================================

export async function getProfile(
  req: Request,
  res: Response
) {
  const id = getAdminId(req);

  const data = await Settings.getAdminProfile(id);

  if (!data) {
    throw new AppError(
      "Admin tidak ditemukan.",
      404
    );
  }

  return successResponse(
    res,
    "Profil berhasil diambil.",
    data
  );
}

// =====================================
// PUT /api/settings/profile
// =====================================

export async function updateProfile(
  req: Request,
  res: Response
) {
  const id = getAdminId(req);

  const { username, email } = req.body;

  const updated = await Settings.updateAdminProfile(
    id,
    username,
    email
  );

  if (!updated) {
    throw new AppError(
      "Admin tidak ditemukan.",
      404
    );
  }

  const data = await Settings.getAdminProfile(id);

  return successResponse(
    res,
    "Profil berhasil diperbarui.",
    data
  );
}

// =====================================
// PUT /api/settings/password
// =====================================

export async function changePassword(
  req: Request,
  res: Response
) {
  const id = getAdminId(req);

  const {
    currentPassword,
    newPassword,
  } = req.body;

  const admin = await Settings.findAdminById(id);

  if (!admin) {
    throw new AppError(
      "Admin tidak ditemukan.",
      404
    );
  }

  const valid = await bcrypt.compare(
    currentPassword,
    String(admin.password_hash)
  );

  if (!valid) {
    throw new AppError(
      "Password lama salah.",
      400
    );
  }

  const passwordHash = await bcrypt.hash(
    newPassword,
    10
  );

  const updated = await Settings.updatePassword(
    id,
    passwordHash
  );

  if (!updated) {
    throw new AppError(
      "Admin tidak ditemukan.",
      404
    );
  }

  return successResponse(
    res,
    "Password berhasil diperbarui."
  );
}

// =====================================
// GET /api/settings/store
// =====================================

export async function getStore(
  _req: Request,
  res: Response
) {
  const data = await Settings.getStoreSettings();

  if (!data) {
    throw new AppError(
      "Informasi toko tidak ditemukan.",
      404
    );
  }

  return successResponse(
    res,
    "Informasi toko berhasil diambil.",
    data
  );
}

// =====================================
// PUT /api/settings/store
// =====================================

export async function updateStore(
  req: Request,
  res: Response
) {
  const {
    storeName,
    address,
    phone,
    logo,
  } = req.body;

  const updated = await Settings.updateStoreSettings({
    storeName,
    address: address ?? null,
    phone: phone ?? null,
    logo: logo ?? null,
  });

  if (!updated) {
    throw new AppError(
      "Pengaturan toko tidak ditemukan.",
      404
    );
  }

  const data = await Settings.getStoreSettings();

  return successResponse(
    res,
    "Informasi toko berhasil diperbarui.",
    data
  );
}
