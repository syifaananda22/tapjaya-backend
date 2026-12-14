import bcrypt from "bcryptjs";
import pool from "./database";
import { findAdminByIdentifier } from "../models/admin.model";

async function testLogin() {
  try {
    const email = "admin@tapjaya.com";
    const password = process.env.TEST_ADMIN_PASSWORD;

    if (!password) {
      console.log("Password pengujian belum dimasukkan.");
      return;
    }

    const admin = await findAdminByIdentifier(email);

    if (!admin) {
      console.log("ADMIN TIDAK DITEMUKAN");
      return;
    }

    console.log("ADMIN DITEMUKAN");
    console.log("ID:", admin.id);
    console.log("Username:", admin.username);
    console.log("Email:", admin.email);
    console.log("Panjang hash:", admin.passwordHash.length);

    const isMatch = await bcrypt.compare(
      password,
      admin.passwordHash
    );

    console.log("JWT tersedia:", Boolean(process.env.JWT_SECRET));

    if (isMatch) {
      console.log("PASSWORD COCOK");
      console.log("VALIDASI LOGIN BERHASIL");
    } else {
      console.log("PASSWORD TIDAK COCOK");
    }
  } catch (error) {
    console.error("PENGUJIAN LOGIN GAGAL:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

testLogin();