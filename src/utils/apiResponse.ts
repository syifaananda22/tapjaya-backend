
import type { Response } from "express";

export function successResponse<T>(
  res: Response,
  message: string,
  data?: T,
  statusCode: number = 200
) {
  return res.status(statusCode).json({
    success: true,
    message,
    data: data ?? null,
  });
}

export function errorResponse(
  res: Response,
  message: string,
  statusCode: number = 500,
  errors?: unknown
) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors: errors ?? null,
  });
}
