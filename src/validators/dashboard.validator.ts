
import { z } from "zod";

// =====================================
// VALIDASI FORMAT TANGGAL
// =====================================

const dateSchema = z
  .string()
  .refine(
    (value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(
        `${value}T00:00:00.000Z`
      );

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    },
    "Format tanggal tidak valid. Gunakan YYYY-MM-DD."
  );

// =====================================
// VALIDASI QUERY DASHBOARD
// =====================================

export const dashboardQuerySchema = z
  .object({
    period: z
      .enum([
        "7hari",
        "1bulan",
        "6bulan",
        "1tahun",
      ])
      .default("1bulan"),

    startDate: dateSchema.optional(),

    endDate: dateSchema.optional(),
  })
  .superRefine((data, ctx) => {
    const hasStart = data.startDate !== undefined;
    const hasEnd = data.endDate !== undefined;

    if (hasStart !== hasEnd) {
      ctx.addIssue({
        code: "custom",
        message:
          "Tanggal mulai dan tanggal akhir harus diisi bersamaan.",
        path: [
          hasStart ? "endDate" : "startDate",
        ],
      });
    }

    if (
      data.startDate &&
      data.endDate &&
      data.startDate > data.endDate
    ) {
      ctx.addIssue({
        code: "custom",
        message:
          "Tanggal mulai tidak boleh melebihi tanggal akhir.",
        path: ["startDate"],
      });
    }
  });

export type DashboardQuery = z.infer<
  typeof dashboardQuerySchema
>;
