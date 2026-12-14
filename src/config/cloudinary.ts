import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";

import { AppError } from "../utils/AppError";

// =====================================
// CLOUDINARY CONFIGURATION
// =====================================

export function getCloudinary() {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME;

  const apiKey =
    process.env.CLOUDINARY_API_KEY;

  const apiSecret =
    process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new AppError(
      "Konfigurasi Cloudinary belum lengkap.",
      500
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}