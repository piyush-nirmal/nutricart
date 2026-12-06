"""
database/database.py — SQLite persistence layer for NutriCart.
Uses Python's built-in sqlite3 module (zero external ORM dependencies).
Pre-seeds 20 everyday Indian grocery items and 7 balanced daily meals
aligned with UN SDG 3 (Good Health) and UN SDG 12 (Responsible Consumption).
"""

import os
import sqlite3
from typing import List, Dict, Any

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "nutricart.db")

# 20 nutritious everyday Indian grocery staples across supermarkets aisles
SEED_GROCERIES = [
    ("Palak / Spinach (250g)", "Fresh Produce", 30.0, 58, 7.2),
    ("Sprouted Kala Chana (250g)", "Fresh Produce", 40.0, 410, 22.0),
    ("Dahi / Curd (400g)", "Dairy & Fresh", 42.0, 240, 14.0),
    ("Banana (6 pcs)", "Fresh Produce", 45.0, 534, 6.6),
    ("Ragi Flour (500g)", "Millets & Flours", 48.0, 1640, 36.5),
    ("Soya Chunks (200g)", "Protein & Pantry", 52.0, 690, 104.0),
    ("Eggs (6 pcs)", "Dairy & Fresh", 54.0, 468, 37.8),
    ("Papaya (1 whole)", "Fresh Produce", 55.0, 180, 2.0),
    ("Moong Dal (500g)", "Pulses & Grains", 78.0, 1735, 120.0),
    ("Oats / Daliya (500g)", "Millets & Flours", 85.0, 1890, 64.0),
    ("Toor Dal (500g)", "Pulses & Grains", 92.0, 1675, 110.0),
    ("Paneer (200g)", "Dairy & Fresh", 95.0, 530, 36.0),
    ("Brown Rice (1kg)", "Pulses & Grains", 115.0, 3620, 75.0),
    ("Cold-Pressed Mustard Oil (500ml)", "Oils & Spices", 125.0, 4420, 0.0),
    ("Makhana / Fox Nuts (100g)", "Dry Fruits & Seeds", 135.0, 347, 9.7),
    ("Chia & Flax Seeds Mix (200g)", "Dry Fruits & Seeds", 145.0, 972, 34.0),
    ("Peanut Butter Natural (340g)", "Protein & Pantry", 165.0, 2040, 85.0),
    ("Almonds / Badam (250g)", "Dry Fruits & Seeds", 240.0, 1445, 52.5),
    ("Mixed Millet Combo Pack (2kg)", "Millets & Flours", 320.0, 6840, 198.0),
    ("Organic Desi Ghee (500ml)", "Dairy & Fresh", 420.0, 4480, 0.0),
]

# 7 balanced daily meals for the Circular Queue (Mon-Sun non-repeating rotation)
SEED_MEALS = [
    (
        "Moong Dal Chilla & Mint Chutney",
        420,
        22.0,
        "Soaked whole moong eliminates batter waste and cooks in 4 minutes.",
    ),
    (
        "Palak Paneer & 2 Ragi Rotis",
        540,
        28.0,
        "Blends iron-rich spinach stems directly into the gravy (zero stem waste).",
    ),
    (
        "Sprouted Kala Chana & Papaya Bowl",
        390,
        19.0,
        "No-cook protein breakfast that saves LPG/electricity fuel.",
    ),
    (
        "Curd Brown Rice & Roasted Peanuts",
        480,
        16.0,
        "Safely repurposes leftover cooked rice into a probiotic lunch.",
    ),
    (
        "Soya Bhurji & Daliya Khichdi",
        510,
        34.0,
        "High-protein plant meal with a low agricultural water footprint.",
    ),
    (
        "Masala Egg / Besan Toast & Banana",
        450,
        24.0,
        "Uses local seasonal produce and whole-grain fibre.",
    ),
    (
        "Ragi Malt, Almonds & Makhana Platter",
        410,
        15.0,
        "Drought-resilient millet evening recovery meal.",
    ),
]


def get_connection() -> sqlite3.Connection:
    """Open a connection to the SQLite database with dict-like row access."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create tables if needed and seed default Indian groceries and meals."""
    with get_connection() as conn:
        cursor = conn.cursor()

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS groceries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                aisle TEXT NOT NULL,
                price REAL NOT NULL,
                calories INTEGER NOT NULL,
                protein_g REAL NOT NULL
            )
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS meals (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL UNIQUE,
                calories INTEGER NOT NULL,
                protein_g REAL NOT NULL,
                sustainability_note TEXT NOT NULL
            )
            """
        )

        cursor.execute("SELECT COUNT(*) FROM groceries")
        if cursor.fetchone()[0] == 0:
            cursor.executemany(
                """
                INSERT INTO groceries (name, aisle, price, calories, protein_g)
                VALUES (?, ?, ?, ?, ?)
                """,
                SEED_GROCERIES,
            )

        cursor.execute("SELECT COUNT(*) FROM meals")
        if cursor.fetchone()[0] == 0:
            cursor.executemany(
                """
                INSERT INTO meals (title, calories, protein_g, sustainability_note)
                VALUES (?, ?, ?, ?)
                """,
                SEED_MEALS,
            )

        conn.commit()


def fetch_all_groceries() -> List[Dict[str, Any]]:
    """Return all grocery rows as plain Python dictionaries."""
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT id, name, aisle, price, calories, protein_g FROM groceries ORDER BY id ASC"
        ).fetchall()
        return [dict(row) for row in rows]


def fetch_all_meals() -> List[Dict[str, Any]]:
    """Return all 7 meal rows as plain Python dictionaries."""
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT id, title, calories, protein_g, sustainability_note FROM meals ORDER BY id ASC"
        ).fetchall()
        return [dict(row) for row in rows]
