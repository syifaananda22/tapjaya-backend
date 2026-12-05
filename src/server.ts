
import "dotenv/config";
import app from "./app";

// =====================================
// SERVER CONFIGURATION
// =====================================

const PORT = Number(process.env.PORT || 5000);

// =====================================
// START SERVER
// =====================================

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log("----------------------------------");
  console.log("TAP JAYA BACKEND BERJALAN");
  console.log("----------------------------------");

  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Upload: http://localhost:${PORT}/uploads`);

  console.log(
    `Products: http://localhost:${PORT}/api/mobile/products`
  );

  console.log(
    `Checkout: http://localhost:${PORT}/api/mobile/checkout`
  );

  console.log(
    `Orders: http://localhost:${PORT}/api/mobile/orders`
  );

  console.log(
    `Recommendations: http://localhost:${PORT}/api/mobile/recommendations`
  );

  console.log("----------------------------------");
});

// =====================================
// GRACEFUL SHUTDOWN
// =====================================

process.on("SIGINT", () => {
  console.log("\nMenutup TAP JAYA Backend...");

  server.close(() => {
    console.log("Server berhasil dihentikan.");
    process.exit(0);
  });
});

process.on("SIGTERM", () => {
  console.log("\nTAP JAYA Backend menerima SIGTERM.");

  server.close(() => {
    console.log("Server berhasil dihentikan.");
    process.exit(0);
  });
});
