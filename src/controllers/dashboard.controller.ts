
import type { Request, Response } from "express";

import {
  getDashboardData,
} from "../models/dashboard.model";

import type {
  DashboardQuery,
} from "../validators/dashboard.validator";

import { successResponse } from "../utils/apiResponse";

// =====================================
// GET /api/dashboard
// =====================================

export async function getDashboardSummary(
  _req: Request,
  res: Response
) {
  const {
    period,
    startDate,
    endDate,
  } = res.locals.validated.query as DashboardQuery;

  const dateRange =
    startDate && endDate
      ? {
          startDate,
          endDate,
        }
      : undefined;

  const data = await getDashboardData(
    period,
    dateRange
  );

  return successResponse(
    res,
    "Data dashboard berhasil diambil.",
    data
  );
}
