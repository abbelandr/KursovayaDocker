"use strict";

// Подключение к MySQL и пул соединений.
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "db",
  port: parseInt(process.env.DB_PORT || "3306", 10),
  user: process.env.DB_USER || "cb_user",
  password: process.env.DB_PASSWORD || "secret",
  database: process.env.DB_NAME || "cloudbackup",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function withConnection(fn) {
  const conn = await pool.getConnection();
  try {
    return await fn(conn);
  } finally {
    conn.release();
  }
}

module.exports = { pool, withConnection };
