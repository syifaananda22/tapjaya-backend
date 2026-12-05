
import type { Request, Response } from "express";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  findAdminByIdentifier,
  createAdmin,
} from "../models/admin.model";

import { AppError } from "../utils/AppError";
import { successResponse } from "../utils/apiResponse";

// =====================================
// LOGIN ADMIN
// =====================================

export async function loginAdmin(
  req: Request,
  res: Response
): Promise<void> {
  const { email, password } = req.body;

  const identifier = email.trim().toLowerCase();

  const admin = await findAdminByIdentifier(
    identifier
  );

  if (
    !admin ||
    !(await bcrypt.compare(
      password,
      admin.passwordHash
    ))
  ) {
    throw new AppError(
      "Email/username atau password salah.",
      401
    );
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new AppError(
      "Konfigurasi server belum lengkap.",
      500
    );
  }

  const token = jwt.sign(
    {
      sub: String(admin.id),
      role: "admin",
    },
    secret,
    {
      expiresIn: "1h",
      algorithm: "HS256",
    }
  );

  const data = {
    token,
    tokenType: "Bearer",
    expiresIn: 3600,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
    },
  };

  // Kompatibilitas sementara dengan frontend lama.
  res.status(200).json({
    success: true,
    message: "Login berhasil.",
    data,
    ...data,
  });
}

// =====================================
// REGISTER ADMIN
// =====================================

export async function registerAdmin(
  req: Request,
  res: Response
): Promise<void> {
  const setupKey = process.env.ADMIN_SETUP_KEY;

  if (
    !setupKey ||
    req.header("x-admin-setup-key") !== setupKey
  ) {
    throw new AppError(
      "Tidak diizinkan menambah admin.",
      403
    );
  }

  const { username, email, password } = req.body;

  const normalizedUsername =
    username.trim().toLowerCase();

  const normalizedEmail =
    email.trim().toLowerCase();

  const passwordHash = await bcrypt.hash(
    password,
    10
  );

  const admin = await createAdmin(
    normalizedUsername,
    normalizedEmail,
    passwordHash
  );

  successResponse(
    res,
    "Admin berhasil ditambahkan.",
    {
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
      },
    },
    201
  );
}
