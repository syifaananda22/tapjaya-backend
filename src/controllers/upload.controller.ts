import type {
  Request,
  Response,
} from "express";

import {
  uploadProductImage,
} from "../services/cloudinary.service";

import { AppError } from "../utils/AppError";

// =====================================
// UPLOAD PRODUCT IMAGE CONTROLLER
// =====================================

export async function uploadProductImageController(
  req: Request,
  res: Response
) {
  if (!req.file) {
    throw new AppError(
      "Pilih gambar terlebih dahulu.",
      400
    );
  }

  const result = await uploadProductImage(
    req.file.buffer
  );

  return res.status(201).json({
    success: true,
    message: "Gambar berhasil diupload.",
    data: result,

    // Kompatibilitas dengan frontend lama
    image: result.image,
  });
}