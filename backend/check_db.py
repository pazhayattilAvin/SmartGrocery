import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import sys

try:
    conn = psycopg2.connect(
        host="localhost", port=5432,
        dbname="postgres", user="postgres", password="12345"
    )
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cur = conn.cursor()
    cur.execute("SELECT datname FROM pg_database WHERE datname = 'smart_grocery'")
    exists = cur.fetchone()
    if exists:
        print("[OK] Database 'smart_grocery' already exists.")
    else:
        cur.execute("CREATE DATABASE smart_grocery")
        print("[OK] Database 'smart_grocery' CREATED.")
    cur.close()
    conn.close()
except Exception as e:
    print(f"[ERROR] {e}")
    print("  Make sure PostgreSQL is running on port 5432 with password 12345")
    sys.exit(1)
