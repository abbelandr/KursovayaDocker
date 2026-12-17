#!/usr/bin/env bash
# Один запуск резервного копирования: копирование источников в restic-репозиторий
# и регистрация результата в backend (MySQL).
set -e

BACKUP_ID="bk-$(date +%Y%m%d)-$(printf '%02d' $((RANDOM % 100)))"
START_TS=$(date +%s)
STATUS="passed"

echo "==> Запуск копирования ${BACKUP_ID}"

# Регистрируем запуск в backend.
PAYLOAD="{\"backup_id\":\"${BACKUP_ID}\",\"source\":\"${BACKUP_SOURCES}\",\"target\":\"${BACKUP_TARGET}\",\"commit_sha\":\"worker-$(date +%s)\"}"
RESP=$(curl -s -X POST "${BACKEND_URL}/api/backups" \
    -H "Content-Type: application/json" \
    -d "${PAYLOAD}" 2>/dev/null || echo "{}")
RECORD_ID=$(echo "${RESP}" | sed -n 's/.*"id":\([0-9]*\).*/\1/p')
echo "    Запись в MySQL: id=${RECORD_ID}, status=running"

# Сами копии.
IFS=',' read -ra SRC_LIST <<< "${BACKUP_SOURCES}"
for src in "${SRC_LIST[@]}"; do
    echo "    Копирование ${src} → ${BACKUP_TARGET}"
    if ! restic --repo "${BACKUP_TARGET}" backup "${src}" \
          --tag "${BACKUP_ID}" --tag automated; then
        STATUS="failed"
    fi
done

DURATION=$(( $(date +%s) - START_TS ))

# Обновляем статус записи.
curl -s -X PATCH "${BACKEND_URL}/api/backups/${RECORD_ID}/status" \
    -H "Content-Type: application/json" \
    -d "{\"status\":\"${STATUS}\"}" >/dev/null 2>&1 || true

echo "==> Копирование ${BACKUP_ID}: ${STATUS} (длительность ${DURATION} с)"
