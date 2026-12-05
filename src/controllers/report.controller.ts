
import type {
  Request,
  Response,
} from "express";

// =====================================
// MODELS
// =====================================

import {
  getOverview,
} from "../models/report.model";

// =====================================
// UTILITIES
// =====================================

import {
  successResponse,
} from "../utils/apiResponse";

// =====================================
// VALIDATOR TYPES
// =====================================

import type {
  ReportQuery,
} from "../validators/report.validator";

// =====================================
// GET REPORT OVERVIEW
// GET /api/reports/overview
// =====================================

export async function overview(
  _req: Request,
  res: Response
) {
  // Mengambil query yang sudah divalidasi.
  const { period } =
    res.locals.validated.query as ReportQuery;

  // Mengambil data laporan penjualan.
  const data = await getOverview(period);

  // Mengirim response standar.
  return successResponse(
    res,
    "Data laporan berhasil diambil.",
    data
  );
}
