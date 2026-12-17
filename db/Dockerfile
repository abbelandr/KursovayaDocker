FROM mariadb:11.4

# Кодировка по умолчанию — utf8mb4 (корректные русские буквы).
RUN { \
      echo "[mysqld]"; \
      echo "character-set-server=utf8mb4"; \
      echo "collation-server=utf8mb4_unicode_ci"; \
      echo "[client]"; \
      echo "default-character-set=utf8mb4"; \
    } > /etc/mysql/conf.d/charset.cnf

# Схема БД создаётся автоматически при первом старте контейнера.
COPY init.sql /docker-entrypoint-initdb.d/init.sql

EXPOSE 3306
