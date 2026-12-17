"use strict";

// Точка входа backend CloudBackup.
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const backupsRouter = require("./routes/backups");
const { pool } = require("./db");

const app = express();
const PORT = parseInt(process.env.PORT || "3000", 10);

app.use(cors());
app.use(express.json());
app.use(morgan("tiny"));

// Базовые маршруты состояния.
app.get("/health", (req, res) =>
  res.json({ status: "ok", service: "cloudbackup-backend" }));
app.get("/api/health", (req, res) =>
  res.json({ status: "ok" }));

// API истории копий.
app.use("/api", backupsRouter);

// Раздача статического frontend (если backend запущен отдельно).
const frontendDir = path.join(__dirname, "..", "..", "frontend");
app.use(express.static(frontendDir));

// Глобальный обработчик ошибок.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "internal error" });
});

// Ожидание готовности MySQL перед запуском.
async function waitForDb(retries = 30, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      const conn = await pool.getConnection();
      await conn.ping();
      conn.release();
      return;
    } catch (e) {
      console.log(`Ожидание MySQL (${i + 1}/${retries})...`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw new Error("MySQL недоступен");
}

(async () => {
  await waitForDb();
  app.listen(PORT, () =>
    console.log(`cloudbackup-backend listening on :${PORT}`));
})();
