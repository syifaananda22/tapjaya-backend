import "dotenv/config";
import { randomUUID } from "crypto";
import { getCloudinary } from "./cloudinary";

async function testCloudinary() {
  console.log("=====================================");
  console.log("TEST UPLOAD CLOUDINARY TAP JAYA");
  console.log("=====================================");

  try {
    const cloudinary = getCloudinary();

    // 1. Pengujian koneksi
    const ping = await cloudinary.api.ping();

    console.log("Koneksi:", ping.status);

    // 2. Gambar PNG kecil untuk pengujian
    const testImage =
      "data:image/png;base64," +
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB" +
      "CAQAAAC1HAwCAAAAC0lEQVR42mP8/x8A" +
      "AwMCAO+jRZkAAAAASUVORK5CYII=";

    // 3. Pengujian upload langsung
    const result = await cloudinary.uploader.upload(
      testImage,
      {
        resource_type: "image",
        folder:
          process.env.CLOUDINARY_FOLDER ||
          "tapjaya/products",
        public_id: `test-${randomUUID()}`,
        overwrite: false,
        timeout: 60000,
      }
    );

    console.log("-------------------------------------");
    console.log("UPLOAD CLOUDINARY BERHASIL!");
    console.log("Public ID:", result.public_id);
    console.log("URL:", result.secure_url);
    console.log("Format:", result.format);
    console.log("Bytes:", result.bytes);

  } catch (error: unknown) {
    console.error("-------------------------------------");
    console.error("PENGUJIAN CLOUDINARY GAGAL!");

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
      "HTTP Code:",
      err?.http_code ??
        err?.error?.http_code ??
        "Tidak tersedia"
    );

    console.error(
      "Message:",
      err?.message ??
        err?.error?.message ??
        "Tidak tersedia"
    );

    console.error(
      "Error Code:",
      err?.code ?? "Tidak tersedia"
    );

    process.exitCode = 1;
  }

  console.log("=====================================");
}

testCloudinary();