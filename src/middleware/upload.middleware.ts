import multer from "multer";

import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { AppError } from "../utils/AppError";

// =====================================
// FILE VALIDATION CONFIGURATION
// =====================================

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

// =====================================
// MULTER CONFIGURATION
// =====================================

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 0,
    parts: 2,
  },

  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      callback(
        new AppError(
          "Format gambar harus JPG, PNG, atau WEBP.",
          400
        )
      );

      return;
    }

    callback(null, true);
  },
});

// =====================================
// RECEIVE SINGLE IMAGE
// =====================================

export const uploadSingleImage =
  upload.single("image");

// =====================================
// DETECT IMAGE FILE SIGNATURE
// =====================================

function detectImageMimeType(
  buffer: Buffer
): string | null {
  // JPEG signature
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  // PNG signature
  const pngSignature = Buffer.from([
    0x89,
    0x50,
    0x4e,
    0x47,
    0x0d,
    0x0a,
    0x1a,
    0x0a,
  ]);

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(pngSignature)
  ) {
    return "image/png";
  }

  // WEBP signature
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

// =====================================
// VALIDATE IMAGE CONTENT
// =====================================

export function validateImageFile(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const file = req.file;

  if (!file) {
    next(
      new AppError(
        "Pilih gambar terlebih dahulu.",
        400
      )
    );

    return;
  }

  if (!file.buffer || file.buffer.length === 0) {
    next(
      new AppError(
        "File gambar kosong atau tidak valid.",
        400
      )
    );

    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    next(
      new AppError(
        "Ukuran gambar maksimal 2 MB.",
        413
      )
    );

    return;
  }

  const detectedMimeType =
    detectImageMimeType(file.buffer);

  if (
    !detectedMimeType ||
    !ALLOWED_MIME_TYPES.has(detectedMimeType)
  ) {
    next(
      new AppError(
        "Isi file bukan format gambar yang diizinkan.",
        400
      )
    );

    return;
  }

  if (detectedMimeType !== file.mimetype) {
    next(
      new AppError(
        "Tipe file tidak sesuai dengan isi gambar.",
        400
      )
    );

    return;
  }

  next();
}