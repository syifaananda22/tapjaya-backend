
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { ZodError } from "zod";
import multer from "multer";

import { AppError } from "../utils/AppError";
import { errorResponse } from "../utils/apiResponse";

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  // Custom application error
  if (error instanceof AppError) {
    errorResponse(
      res,
      error.message,
      error.statusCode,
      error.errors
    );
    return;
  }

  // Zod validation error
  if (error instanceof ZodError) {
    const errors = error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    errorResponse(
      res,
      "Validasi input gagal.",
      400,
      errors
    );
    return;
  }

  // Multer upload error
  if (error instanceof multer.MulterError) {
    const isFileTooLarge =
      error.code === "LIMIT_FILE_SIZE";

    const message = isFileTooLarge
      ? "Ukuran gambar maksimal 2 MB."
      : "Upload file tidak valid.";

    errorResponse(
      res,
      message,
      isFileTooLarge ? 413 : 400
    );
    return;
  }

  // Express body parser error
  if (typeof error === "object" && error !== null) {
    if (
      "type" in error &&
      error.type === "entity.parse.failed"
    ) {
      errorResponse(res, "Format JSON tidak valid.", 400);
      return;
    }

    if (
      "type" in error &&
      error.type === "entity.too.large"
    ) {
      errorResponse(res, "Ukuran request terlalu besar.", 413);
      return;
    }

    // Duplicate data MySQL
    if (
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      errorResponse(
        res,
        "Data sudah terdaftar.",
        409
      );
      return;
    }
  }

  // Unexpected server error
  console.error("Server error:", error);

  errorResponse(
    res,
    "Terjadi kesalahan pada server.",
    500
  );
}
