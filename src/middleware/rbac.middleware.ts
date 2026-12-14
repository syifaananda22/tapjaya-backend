import type {} from "../types/express";
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { AppError } from "../utils/AppError";

export function authorizeRoles(
  ...allowedRoles: string[]
) {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      next(
        new AppError(
          "Pengguna belum terautentikasi.",
          401
        )
      );
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          "Anda tidak memiliki hak akses.",
          403
        )
      );
      return;
    }

    next();
  };
}
