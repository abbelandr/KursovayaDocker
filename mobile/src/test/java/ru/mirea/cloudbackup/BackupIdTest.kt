// Простой unit-тест демонстрационного Android-приложения.
package ru.mirea.cloudbackup

import org.junit.Test
import org.junit.Assert.assertEquals

class BackupIdTest {
    @Test
    fun backupId_hasCorrectLength() {
        val id = BackupUtils.generateBackupId("20261211", 42)
        // Формат: bk-YYYYMMDD-NN
        assertEquals(15, id.length)
        assertEquals("bk-", id.substring(0, 3))
    }

    @Test
    fun backupId_startsCorrectly() {
        val id = BackupUtils.generateBackupId("20261211", 7)
        assertEquals("bk-20261211-07", id)
    }
}
