"""Create demo users (password for all: demo1234). Safe to run repeatedly."""
import os
os.environ["POCKETBOLT_NO_AUTOAPP"] = "1"

from werkzeug.security import generate_password_hash  # noqa: E402

import db  # noqa: E402
import ledger  # noqa: E402
from app import create_app  # noqa: E402

DEMO = [
    ("denzel", "Denzel Haywood", "denzel@demo.pocketbolt.test", "5550100001"),
    ("maya", "Maya Brooks", "maya@demo.pocketbolt.test", "5550100002"),
    ("jordan", "Jordan Reyes", "jordan@demo.pocketbolt.test", "5550100003"),
]


def seed(db_path):
    conn = db.connect(db_path)
    ids = {}
    for username, name, email, phone in DEMO:
        row = conn.execute("SELECT id FROM users WHERE username=?", (username,)).fetchone()
        if row:
            ids[username] = row["id"]
            continue
        with ledger.atomic(conn):
            uid = conn.execute(
                "INSERT INTO users(username, display_name, email, phone, password_hash) VALUES(?,?,?,?,?)",
                (username, name, email, phone, generate_password_hash("demo1234")),
            ).lastrowid
        ids[username] = uid
        print(f"created zero-balance demo account ${username}")
    conn.close()


if __name__ == "__main__":
    app = create_app()
    seed(app.config["DB_PATH"])
    print("Demo logins: denzel / maya / jordan  (password demo1234)")
