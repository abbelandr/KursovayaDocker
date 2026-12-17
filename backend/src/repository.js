"use strict";

// Репозиторий истории резервных копий (CRUD-операции над таблицей backup_history).
const { withConnection } = require("./db");

async function listBackups() {
  return withConnection((conn) =>
    conn.execute(
      "SELECT id, backup_id, source, target, status, size_bytes, " +
      "duration_sec, commit_sha, created_at " +
      "FROM backup_history ORDER BY id DESC LIMIT 100"
    )
  ).then(([rows]) => rows);
}

async function getBackupById(id) {
  return withConnection(async (conn) => {
    const [rows] = await conn.execute(
      "SELECT id, backup_id, source, target, status, size_bytes, " +
      "duration_sec, commit_sha, created_at " +
      "FROM backup_history WHERE id = ?",
      [id]
    );
    return rows[0] || null;
  });
}

async function createBackup({ backup_id, source, target, commit_sha }) {
  return withConnection(async (conn) => {
    const [res] = await conn.execute(
      "INSERT INTO backup_history " +
      "(backup_id, source, target, status, commit_sha) " +
      "VALUES (?, ?, ?, 'running', ?)",
      [backup_id, source, target, commit_sha || null]
    );
    return getBackupById(res.insertId);
  });
}

async function updateStatus(id, status) {
  return withConnection(async (conn) => {
    await conn.execute(
      "UPDATE backup_history SET status = ? WHERE id = ?",
      [status, id]
    );
    return getBackupById(id);
  });
}

module.exports = {
  listBackups,
  getBackupById,
  createBackup,
  updateStatus,
};
