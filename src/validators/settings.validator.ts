
import { z } from "zod";

// =====================================
// VALIDASI PROFIL ADMIN
// =====================================

export const updateProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Username wajib diisi.")
    .max(50, "Username maksimal 50 karakter."),

  email: z
    .string()
    .trim()
    .email("Email tidak valid.")
    .transform((value) => value.toLowerCase()),
});

// =====================================
// VALIDASI UBAH PASSWORD
// =====================================

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Password lama wajib diisi."),

    newPassword: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .refine(
        (value) => Buffer.byteLength(value, "utf8") <= 72,
        "Password maksimal 72 byte."
      ),

    confirmPassword: z
      .string()
      .min(1, "Konfirmasi password wajib diisi."),
  })
  .refine(
    (data) => data.newPassword === data.confirmPassword,
    {
      message: "Konfirmasi password tidak cocok.",
      path: ["confirmPassword"],
    }
  )
  .refine(
    (data) => data.currentPassword !== data.newPassword,
    {
      message: "Password baru harus berbeda dari password lama.",
      path: ["newPassword"],
    }
  );

// =====================================
// VALIDASI INFORMASI TOKO
// =====================================

export const updateStoreSchema = z.object({
  storeName: z
    .string()
    .trim()
    .min(1, "Nama toko wajib diisi.")
    .max(150, "Nama toko maksimal 150 karakter."),

  address: z
    .string()
    .trim()
    .nullish(),

  phone: z
    .string()
    .trim()
    .max(30, "Nomor telepon maksimal 30 karakter.")
    .nullish(),

  logo: z
    .string()
    .trim()
    .max(255, "Path logo maksimal 255 karakter.")
    .nullish(),
});
