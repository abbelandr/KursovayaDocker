#!/usr/bin/env bash
# Остановка и удаление всех контейнеров и стеков проекта.
set -e
docker stack rm cloudbackup 2>/dev/null || true
docker stack rm cicd         2>/dev/null || true
docker compose down          2>/dev/null || true
echo "==> Все сервисы остановлены."
