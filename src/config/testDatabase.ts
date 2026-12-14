import pool from "./database";

async function testDatabase() {
  try {
    const [connection] = await pool.query(`
      SELECT
        DATABASE() AS database_name,
        VERSION() AS server_version
    `);

    console.log("KONEKSI DATABASE BERHASIL");
    console.table(connection);

    const [admins] = await pool.query(`
      SELECT id, username, email
      FROM admins
    `);

    console.log("DATA ADMIN:");
    console.table(admins);

  } catch (error) {
    console.error("KONEKSI DATABASE GAGAL:");
    console.error(error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

testDatabase();