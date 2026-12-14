import { randomUUID } from "crypto";

import { getCloudinary } from "../config/cloudinary";
import { AppError } from "../utils/AppError";

// =====================================
// CLOUDINARY UPLOAD RESULT
// =====================================

export interface CloudinaryUploadResult {
  image: string;
  public_id: string;
  format: string;
  bytes: number;
}

// =====================================
// DETECT IMAGE MIME TYPE
// =====================================

function detectImageMimeType(buffer: Buffer): string {
  // JPEG / JPG
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  // PNG
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([
        0x89, 0x50, 0x4e, 0x47,
        0x0d, 0x0a, 0x1a, 0x0a,
      ])
    )
  ) {
    return "image/png";
  }

  // WEBP
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  throw new AppError(
    "Format gambar tidak valid.",
    400
  );
}

// =====================================
// UPLOAD PRODUCT IMAGE
// =====================================

export async function uploadProductImage(
  buffer: Buffer
): Promise<CloudinaryUploadResult> {
  const cloudinary = getCloudinary();

  const folder =
    process.env.CLOUDINARY_FOLDER ||
    "tapjaya/products";

  if (!buffer || buffer.length === 0) {
    throw new AppError(
      "File gambar kosong.",
      400
    );
  }

  // Deteksi format asli gambar
  const mimeType = detectImageMimeType(buffer);

  // Konversi buffer menjadi Base64 Data URI
  const base64Image =
    `data:${mimeType};base64,${buffer.toString("base64")}`;

  console.log(
    "[CLOUDINARY] Format gambar:",
    mimeType
  );

  console.log(
    "[CLOUDINARY] Ukuran gambar:",
    buffer.length,
    "bytes"
  );

  try {
    // Upload langsung ke Cloudinary
    const result = await cloudinary.uploader.upload(
      base64Image,
      {
        resource_type: "image",
        folder,
        public_id: randomUUID(),
        overwrite: false,
        timeout: 60000,
      }
    );

    console.log(
      "[CLOUDINARY] Upload berhasil:",
      result.public_id
    );

    return {
      image: result.secure_url,
      public_id: result.public_id,
      format: result.format,
      bytes: result.bytes,
    };

  } catch (error: unknown) {
    const err = error as {
      message?: string;
      http_code?: number;
      code?: string;
      error?: {
        message?: string;
        http_code?: number;
      };
    };

    console.error(
      "[CLOUDINARY] Upload gagal."
    );

    console.error(
      "[CLOUDINARY] HTTP Code:",
      err?.http_code ??
        err?.error?.http_code ??
        "Tidak tersedia"
    );

    console.error(
      "[CLOUDINARY] Message:",
      err?.message ??
        err?.error?.message ??
        "Tidak tersedia"
    );

    console.error(
      "[CLOUDINARY] Error Code:",
      err?.code ?? "Tidak tersedia"
    );

    throw new AppError(
      "Gagal mengunggah gambar ke Cloudinary.",
      502
    );
  }
}