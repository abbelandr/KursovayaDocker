#!/usr/bin/env bash
# Точка входа worker: инициализация restic-репозитория и запуск cron.
set -e

echo "==> Worker CloudBackup запускается..."
echo "    BACKUP_TARGET=${BACKUP_TARGET}"
echo "    BACKUP_SOURCES=${BACKUP_SOURCES}"
echo "    CRON_SCHEDULE=${CRON_SCHEDULE}"

# Инициализация репозитория restic, если он ещё не существует.
if [ ! -d "${BACKUP_TARGET}/config" ]; then
    echo "==> Инициализация restic-репозитория в ${BACKUP_TARGET}"
    restic --repo "${BACKUP_TARGET}" init
else
    echo "==> restic-репозиторий уже существует."
fi

# Генерация файла cron из шаблона.
sed "s|__SCHEDULE__|${CRON_SCHEDULE}|g; s|__BACKUP_SH__|/app/backup.sh|g" \
    /app/crontab.tpl > /tmp/crontab

echo "==> Расписание cron:"
cat /tmp/crontab

# Запуск supercronic (не требует root, не падает при ошибках задания).
exec supercronic /tmp/crontab
