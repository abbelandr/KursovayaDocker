-- Схема базы данных CloudBackup.
-- Выполняется автоматически при первом запуске контейнера db.

CREATE DATABASE IF NOT EXISTS cloudbackup
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE cloudbackup;

-- Таблица истории резервных копий.
CREATE TABLE IF NOT EXISTS backup_history (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  backup_id     VARCHAR(64)  NOT NULL,
  source        VARCHAR(512) NOT NULL,
  target        VARCHAR(512) NOT NULL,
  status        ENUM('running','passed','failed') NOT NULL DEFAULT 'running',
  size_bytes    BIGINT       NULL,
  duration_sec  INT          NULL,
  commit_sha    VARCHAR(64)  NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_backup_id (backup_id),
  INDEX idx_status     (status),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
