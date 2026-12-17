"use strict";

// Маршруты API истории резервных копий.
const express = require("express");
const repo = require("../repository");

const router = express.Router();

const JENKINS_TOKEN = process.env.JENKINS_API_TOKEN || "";

// Простая проверка токена для запросов на изменение статуса.
function checkJenkinsToken(req, res, next) {
  const token = req.header("X-Jenkins-Token");
  if (!JENKINS_TOKEN) return next(); // если токен не задан, пропускаем (dev-режим)
  if (token !== JENKINS_TOKEN) {
    return res.status(403).json({ error: "invalid jenkins token" });
  }
  next();
}

// GET /api/backups — список последних копий
router.get("/backups", async (req, res, next) => {
  try {
    const rows = await repo.listBackups();
    res.json(rows);
  } catch (e) { next(e); }
});

// GET /api/backups/:id — одна запись
router.get("/backups/:id", async (req, res, next) => {
  try {
    const row = await repo.getBackupById(req.params.id);
    if (!row) return res.status(404).json({ error: "not found" });
    res.json(row);
  } catch (e) { next(e); }
});

// POST /api/backups — регистрация новой копии
router.post("/backups", async (req, res, next) => {
  try {
    const { backup_id, source, target, commit_sha } = req.body || {};
    if (!backup_id || !source || !target) {
      return res.status(400).json({ error: "missing fields" });
    }
    const row = await repo.createBackup({ backup_id, source, target, commit_sha });
    res.status(201).json(row);
  } catch (e) { next(e); }
});

// PATCH /api/backups/:id/status — обновление статуса
router.patch("/backups/:id/status", checkJenkinsToken, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!["running", "passed", "failed"].includes(status)) {
      return res.status(400).json({ error: "invalid status" });
    }
    const row = await repo.updateStatus(req.params.id, status);
    if (!row) return res.status(404).json({ error: "not found" });
    res.json(row);
  } catch (e) { next(e); }
});

module.exports = router;
