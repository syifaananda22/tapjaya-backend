
import { z } from "zod";

// =====================================
// VALIDASI LOGIN ADMIN
// =====================================

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email atau username wajib diisi.")
    .max(255, "Email atau username terlalu panjang."),

  password: z
    .string()
    .min(1, "Password wajib diisi.")
    .max(72, "Password terlalu panjang."),
});

// =====================================
// VALIDASI REGISTER ADMIN
// =====================================

export const registerAdminSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter.")
    .max(50, "Username maksimal 50 karakter."),

  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(255, "Email terlalu panjang."),

  password: z
    .string()
    .min(8, "Password minimal 8 karakter.")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password maksimal 72 byte."
    ),
});
