import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { AppError } from "../utils/AppError";

export function notFound(
  _req: Request,
  _res: Response,
  next: NextFunction
): void {
  next(
    new AppError(
      "Endpoint tidak ditemukan.",
      404
    )
  );
}
