
import { z } from "zod";

// =====================================
// BATAS HARGA PRODUK
// =====================================

const MIN_PRICE = 10000;
const MAX_PRICE = 100000000;

// =====================================
// NORMALISASI INPUT ANGKA
// =====================================

// Mendukung input number maupun string angka
// dari frontend, tetapi menolak string kosong.

function normalizeNumber(value: unknown) {
  if (
    typeof value === "string" &&
    value.trim() !== ""
  ) {
    return Number(value);
  }

  return value;
}

// =====================================
// VALIDASI ID PRODUK
// =====================================

export const productIdSchema = z.object({
  id: z.preprocess(
    normalizeNumber,
    z
      .number()
      .int("ID produk harus bilangan bulat.")
      .positive("ID produk tidak valid.")
      .max(Number.MAX_SAFE_INTEGER)
  ),
});

// =====================================
// VALIDASI TAMBAH DAN EDIT PRODUK
// =====================================

export const productBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama produk wajib diisi."),

  category: z
    .string()
    .trim()
    .min(1, "Kategori wajib diisi."),

  price: z.preprocess(
    normalizeNumber,
    z
      .number()
      .int("Harga harus berupa bilangan bulat.")
      .min(
        MIN_PRICE,
        "Harga minimal Rp10.000."
      )
      .max(
        MAX_PRICE,
        "Harga maksimal Rp100.000.000."
      )
  ),

  stock: z.preprocess(
    normalizeNumber,
    z
      .number()
      .int("Stok harus berupa bilangan bulat.")
      .min(0, "Stok minimal 0.")
      .max(Number.MAX_SAFE_INTEGER)
  ),

  image: z
    .string()
    .trim()
    .nullable()
    .optional(),

  is_active: z
    .boolean()
    .optional(),
});

// =====================================
// VALIDASI STATUS PRODUK
// =====================================

export const productStatusSchema = z.object({
  is_active: z.boolean(),
});

// =====================================
// VALIDASI FILTER PRODUK
// =====================================

export const productQuerySchema = z.object({
  search: z
    .string()
    .trim()
    .optional(),

  category: z
    .string()
    .trim()
    .optional(),

  status: z
    .enum([
      "active",
      "inactive",
      "all",
      "",
    ])
    .optional(),
});

// =====================================
// TYPES
// =====================================

export type ProductId = z.infer<
  typeof productIdSchema
>;

export type ProductBody = z.infer<
  typeof productBodySchema
>;

export type ProductStatus = z.infer<
  typeof productStatusSchema
>;

export type ProductQuery = z.infer<
  typeof productQuerySchema
>;
