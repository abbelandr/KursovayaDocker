package ru.mirea.cloudbackup

// Вспомогательные функции для формирования идентификаторов копий.
object BackupUtils {
    fun generateBackupId(date: String, seq: Int): String {
        return "bk-${date}-${seq.toString().padStart(2, '0')}"
    }
}
