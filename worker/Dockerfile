# Образ worker резервного копирования на базе restic + cron.
FROM alpine:3.20

RUN apk add --no-cache \
      curl \
      ca-certificates \
      tzdata \
      supercronic \
      bash \
      && \
    # Установка restic (статический бинарник).
    RESTIC_VERSION=0.16.4 && \
    wget -qO /tmp/restic.bz2 \
      https://github.com/restic/restic/releases/download/v${RESTIC_VERSION}/restic_${RESTIC_VERSION}_linux_amd64.bz2 && \
    bunzip2 /tmp/restic.bz2 && \
    mv /tmp/restic /usr/local/bin/restic && \
    chmod +x /usr/local/bin/restic && \
    restic version

WORKDIR /app
COPY entrypoint.sh /app/entrypoint.sh
COPY backup.sh      /app/backup.sh
COPY crontab.tpl    /app/crontab.tpl
RUN chmod +x /app/entrypoint.sh /app/backup.sh

ENV BACKUP_TARGET=/backups \
    RESTIC_PASSWORD=changeme \
    BACKUP_SOURCES=/data \
    CRON_SCHEDULE="0 3 * * *" \
    BACKEND_URL=http://backend:3000

ENTRYPOINT ["/app/entrypoint.sh"]
