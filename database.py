import sqlite3
from datetime import datetime

DB_NAME = "ecosort.db"


def init_db():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS scans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            item_name TEXT NOT NULL,
            category TEXT NOT NULL,
            bin_color TEXT NOT NULL,
            co2_saved_kg REAL DEFAULT 0.1,
            created_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()


def add_scan(item_name: str, category: str, bin_color: str, co2_saved_kg: float = 0.1):
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO scans (item_name, category, bin_color, co2_saved_kg, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (item_name, category, bin_color, co2_saved_kg, datetime.now().strftime("%Y-%m-%d %H:%M")),
    )
    conn.commit()
    conn.close()


def get_stats():
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*), COALESCE(SUM(co2_saved_kg), 0) FROM scans")
    total_scans, total_co2 = cursor.fetchone()

    cursor.execute(
        "SELECT id, item_name, category, bin_color, co2_saved_kg, created_at FROM scans ORDER BY id DESC LIMIT 8"
    )
    rows = cursor.fetchall()
    conn.close()

    recent_scans = [
        {
            "id": r[0],
            "item_name": r[1],
            "category": r[2],
            "bin_color": r[3],
            "co2_saved_kg": round(r[4], 2),
            "created_at": r[5],
        }
        for r in rows
    ]

    return {
        "total_scans": total_scans,
        "total_co2_kg": round(total_co2, 2),
        "recent_scans": recent_scans,
    }