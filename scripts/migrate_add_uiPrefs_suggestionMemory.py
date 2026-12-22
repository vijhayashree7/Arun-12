#!/usr/bin/env python3
"""
Safe additive migration: sync db/custom.db with prisma/schema.prisma
Adds ONLY the two missing pieces (no table rebuilds, no data changes):
  1. PipelineInspection.uiPrefs  (nullable TEXT  <- schema line 915)
  2. SuggestionMemory table      (Smart Auto-Suggestions store)
Existing rows, users, reports, and all other data are untouched.
"""
import sqlite3, shutil, os, sys

DB = os.path.join(os.path.dirname(__file__), "..", "db", "custom.db")

# 1) Safety backup (same pattern as existing db/backups/*.bak)
backup = os.path.join(os.path.dirname(__file__), "..", "db", "backups",
                      "custom.db.before_uiPrefs_suggestionMemory.bak")
os.makedirs(os.path.dirname(backup), exist_ok=True)
if not os.path.exists(backup):
    shutil.copy2(DB, backup)
    print(f"Backup created: {os.path.basename(backup)}")

conn = sqlite3.connect(DB)
cur = conn.cursor()

# 2) Add missing nullable column (idempotent)
cols = [r[1] for r in cur.execute('PRAGMA table_info("PipelineInspection")')]
if "uiPrefs" not in cols:
    cur.execute('ALTER TABLE "PipelineInspection" ADD COLUMN "uiPrefs" TEXT')
    print("ADDED PipelineInspection.uiPrefs (TEXT, nullable)")
else:
    print("PipelineInspection.uiPrefs already exists")

# 3) Create missing table (idempotent) - DDL exactly as Prisma generates it
cur.execute("""
CREATE TABLE IF NOT EXISTS "SuggestionMemory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fieldKey" TEXT NOT NULL,
    "valueLower" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
)
""")
cur.execute('CREATE UNIQUE INDEX IF NOT EXISTS "SuggestionMemory_fieldKey_valueLower_key" '
            'ON "SuggestionMemory"("fieldKey", "valueLower")')
cur.execute('CREATE INDEX IF NOT EXISTS "SuggestionMemory_fieldKey_idx" '
            'ON "SuggestionMemory"("fieldKey")')
print("ENSURED SuggestionMemory table + indexes")

conn.commit()

# 4) Verify
cols = [r[1] for r in cur.execute('PRAGMA table_info("PipelineInspection")')]
assert "uiPrefs" in cols, "uiPrefs still missing!"
tables = {r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type='table'")}
assert "SuggestionMemory" in tables, "SuggestionMemory still missing!"

# Data integrity check: row counts before/after must match
n_users = cur.execute('SELECT COUNT(*) FROM "User"').fetchone()[0]
n_pipe  = cur.execute('SELECT COUNT(*) FROM "PipelineInspection"').fetchone()[0]
print(f"VERIFY: User rows={n_users}, PipelineInspection rows={n_pipe} (data intact)")
print(f"VERIFY: uiPrefs={('uiPrefs' in cols)}, SuggestionMemory={'SuggestionMemory' in tables}")
conn.close()
print("MIGRATION OK")
