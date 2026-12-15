
import express from "express";
import cors from "cors";
import path from "path";

// =====================================
// WEB ADMIN ROUTES
// =====================================

import authRoutes from "./routes/auth.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import orderRoutes from "./routes/order.routes";
import productRoutes from "./routes/product.routes";
import uploadRoutes from "./routes/upload.routes";
import reportRoutes from "./routes/report.routes";
import settingsRoutes from "./routes/settings.routes";

// =====================================
// MOBILE ROUTES
// =====================================

import mobileProductRoutes from "./routes/mobile/mobileProduct.routes";
import mobileCheckoutRoutes from "./routes/mobile/mobileCheckout.routes";
import mobileOrderRoutes from "./routes/mobile/mobileOrder.routes";
import mobileRecommendationRoutes from "./routes/mobile/mobileRecommendation.routes";

// =====================================
// MIDDLEWARE
// =====================================

import { verifyToken } from "./middleware/verifyToken";
import { authorizeRoles } from "./middleware/rbac.middleware";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";

// =====================================
// UTILITIES
// =====================================

import { AppError } from "./utils/AppError";
import { successResponse } from "./utils/apiResponse";

// =====================================
// INITIALIZATION
// =====================================

const app = express();

// =====================================
// CORS CONFIGURATION
// =====================================

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        process.env.FRONTEND_URL,
      ].filter(Boolean);

      const localhostRegex = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        localhostRegex.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(
        new AppError("Origin tidak diizinkan.", 403)
      );
    },
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
      "X-Admin-Setup-Key",
    ],
    credentials: true,
  })
);


// =====================================
// GLOBAL MIDDLEWARE
// =====================================

app.use(express.json({ limit: "2mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "2mb",
  })
);

// =====================================
// STATIC FILES
// =====================================

// Dipertahankan sementara untuk gambar lama.
const uploadDirectory = path.resolve(
  process.env.UPLOAD_DIR ||
    path.join(process.cwd(), "uploads")
);

app.use(
  "/uploads",
  express.static(uploadDirectory)
);

// =====================================
// GENERAL ROUTES
// =====================================

app.get("/", (_req, res) => {
  return successResponse(
    res,
    "TAP JAYA Backend berjalan"
  );
});

// Upload gambar produk
app.use("/api/upload", uploadRoutes);

// =====================================
// WEB ADMIN API
// =====================================

// Autentikasi admin
app.use("/api/auth", authRoutes);

// Verifikasi token admin
app.get(
  "/api/auth/me",
  verifyToken,
  authorizeRoles("admin"),
  (_req, res) => {
    return successResponse(
      res,
      "Token valid. Akses admin diterima."
    );
  }
);

// Dashboard
app.use("/api/dashboard", dashboardRoutes);

// Pesanan
app.use("/api/orders", orderRoutes);

// Produk
app.use("/api/products", productRoutes);

// Laporan
app.use("/api/reports", reportRoutes);

// Pengaturan
app.use("/api/settings", settingsRoutes);

// =====================================
// MOBILE API
// =====================================

// Daftar produk pelanggan
app.use(
  "/api/mobile/products",
  mobileProductRoutes
);

// Checkout pelanggan
app.use(
  "/api/mobile/checkout",
  mobileCheckoutRoutes
);

// Detail dan status pesanan
app.use(
  "/api/mobile/orders",
  mobileOrderRoutes
);

// Rekomendasi menu AI
app.use(
  "/api/mobile/recommendations",
  mobileRecommendationRoutes
);

// =====================================
// 404 HANDLER
// =====================================

app.use(notFound);

// =====================================
// CENTRALIZED ERROR HANDLER
// =====================================

app.use(errorHandler);

// =====================================
// EXPORT APP
// =====================================

export default app;
