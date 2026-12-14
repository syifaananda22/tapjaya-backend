import type {} from "../types/express";
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError";

export function verifyToken(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    next(
      new AppError("Token tidak tersedia.", 401)
    );
    return;
  }

  const token = authorization.slice(7).trim();
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    next(
      new AppError(
        "Konfigurasi server belum lengkap.",
        500
      )
    );
    return;
  }

  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      !/^\d+$/.test(payload.sub) ||
      typeof payload.role !== "string" ||
      !payload.role.trim()
    ) {
      next(
        new AppError("Payload token tidak valid.", 401)
      );
      return;
    }

    const userId = Number(payload.sub);

    if (
      !Number.isSafeInteger(userId) ||
      userId <= 0
    ) {
      next(
        new AppError("ID pengguna tidak valid.", 401)
      );
      return;
    }

    req.user = {
      id: userId,
      role: payload.role,
    };

    next();
  } catch {
    next(
      new AppError(
        "Token tidak valid atau sudah kedaluwarsa.",
        401
      )
    );
  }
}
