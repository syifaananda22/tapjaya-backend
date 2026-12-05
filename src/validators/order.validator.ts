
import { z } from "zod";

// =====================================
// VALID ORDER STATUSES
// =====================================

const orderStatusSchema = z.enum([
  "Menunggu",
  "Diproses",
  "Siap",
  "Selesai",
]);

// =====================================
// DATE VALIDATION
// =====================================

const dateSchema = z.string().refine(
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
  "Tanggal tidak valid. Gunakan format YYYY-MM-DD."
);

// =====================================
// ORDER IDENTIFIER VALIDATION
// =====================================

export const orderIdentifierSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(
      1,
      "Nomor pesanan wajib diisi."
    )
    .max(
      100,
      "Nomor pesanan terlalu panjang."
    )
    .refine(
      (value) =>
        value.replace(/^#/, "").trim().length > 0,
      "Nomor pesanan tidak valid."
    ),
});

// =====================================
// ORDER QUERY VALIDATION
// =====================================

export const orderQuerySchema = z
  .object({
    search: z
      .string()
      .trim()
      .max(
        255,
        "Pencarian terlalu panjang."
      )
      .optional(),

    status: z
      .union([
        orderStatusSchema,
        z.literal(""),
      ])
      .optional(),

    startDate: dateSchema.optional(),

    endDate: dateSchema.optional(),
  })
  .superRefine((data, ctx) => {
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

// =====================================
// UPDATE ORDER STATUS VALIDATION
// =====================================

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,

  adminNote: z
    .string()
    .trim()
    .max(
      1000,
      "Catatan admin maksimal 1000 karakter."
    )
    .optional(),
});

// =====================================
// TYPES
// =====================================

export type OrderIdentifier = z.infer<
  typeof orderIdentifierSchema
>;

export type OrderQuery = z.infer<
  typeof orderQuerySchema
>;

export type UpdateOrderStatusBody = z.infer<
  typeof updateOrderStatusSchema
>;
