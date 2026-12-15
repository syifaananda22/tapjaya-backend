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

import { successResponse } from "./utils/apiResponse";

// =====================================
// INITIALIZATION
// =====================================

const app = express();

// =====================================
// CORS CONFIGURATION
// =====================================

const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:62480",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean),
];

const localhostRegex =
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

app.use(
  cors({
    origin: (origin, callback) => {
      // Mengizinkan mobile native, Postman,
      // dan request tanpa origin.
      if (!origin) {
        return callback(null, true);
      }

      // Mengizinkan frontend production
      // dan localhost dengan semua port.
      if (
        allowedOrigins.includes(origin) ||
        localhostRegex.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(null, false);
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
    optionsSuccessStatus: 204,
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

const uploadDirectory = path.resolve(
  process.env.UPLOAD_DIR ||
    path.join(process.cwd(), "uploads")
);

app.use("/uploads", express.static(uploadDirectory));

// =====================================
// GENERAL ROUTES
// =====================================

app.get("/", (_req, res) => {
  return successResponse(
    res,
    "TAP JAYA Backend berjalan"
  );
});

// Health check backend
app.get("/api/health", (_req, res) => {
  return res.status(200).json({
    success: true,
    message: "TAP JAYA API berjalan",
    timestamp: new Date().toISOString(),
  });
});

// Upload gambar produk
app.use("/api/upload", uploadRoutes);

// =====================================
// WEB ADMIN API
// =====================================

app.use("/api/auth", authRoutes);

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

app.use("/api/dashboard", dashboardRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", settingsRoutes);

// =====================================
// MOBILE API
// =====================================

app.use(
  "/api/mobile/products",
  mobileProductRoutes
);

app.use(
  "/api/mobile/checkout",
  mobileCheckoutRoutes
);

app.use(
  "/api/mobile/orders",
  mobileOrderRoutes
);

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