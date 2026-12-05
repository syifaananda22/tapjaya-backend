
import { z } from "zod";

// =====================================
// REPORT PERIOD VALIDATION
// =====================================

export const reportPeriodSchema = z.enum([
  "today",
  "week",
  "month",
  "sixMonths",
  "year",
]);

// =====================================
// REPORT QUERY VALIDATION
// =====================================

export const reportQuerySchema = z.object({
  period: reportPeriodSchema,
});

// =====================================
// TYPES
// =====================================

export type ReportPeriod = z.infer<
  typeof reportPeriodSchema
>;

export type ReportQuery = z.infer<
  typeof reportQuerySchema
>;
