#!/usr/bin/env python3
"""Compare prisma/schema.prisma against the actual SQLite database (db/custom.db).
Reports: missing columns, missing tables, extra DB columns (informational)."""
import re, sqlite3, sys

SCHEMA = "prisma/schema.prisma"
DB = "db/custom.db"

def parse_schema(path):
    models = {}
    cur = None
    with open(path) as f:
        for line in f:
            s = line.strip()
            m = re.match(r"^(model|enum)\s+(\w+)\s*\{", s)
            if m:
                cur = (m.group(1), m.group(2))
                if m.group(1) == "model":
                    models[m.group(2)] = {}
                continue
            if s == "}":
                cur = None
                continue
            if cur and cur[0] == "model":
                # attribute lines: name Type modifiers  (skip comments/@-attributes)
                m2 = re.match(r"^(\w+)\s+\??[\w\[\]]+", s)
                if m2 and not s.startswith("//") and not s.startswith("@@"):
                    models[cur[1]][m2.group(1)] = s
    return models

def sqlite_tables(conn):
    return {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}

def sqlite_cols(conn, table):
    return {r[1] for r in conn.execute(f'PRAGMA table_info("{table}")')}

def model_to_table(name):
    # Prisma default mapping is model name as-is (no @@map present in this schema)
    return name

models = parse_schema(SCHEMA)
conn = sqlite3.connect(DB)
tables = sqlite_tables(conn)

missing_cols = []   # (table, column)
missing_tables = [] # (model, table)
extra_cols = []     # (table, column) informational

for model, fields in models.items():
    table = model_to_table(model)
    if table not in tables:
        missing_tables.append((model, table))
        continue
    db_cols = sqlite_cols(conn, table)
    for field in fields:
        if field not in db_cols:
            missing_cols.append((table, field))
    for c in db_cols:
        if c not in fields:
            extra_cols.append((table, c))

print(f"Models in schema: {len(models)}")
print(f"Tables in DB: {len(tables)}")
print(f"\n== MISSING TABLES ({len(missing_tables)}) ==")
for m, t in missing_tables: print(f"  {t}")
print(f"\n== MISSING COLUMNS ({len(missing_cols)}) ==")
for t, c in missing_cols: print(f"  {t}.{c}")
print(f"\n== EXTRA DB COLUMNS not in schema ({len(extra_cols)}) [informational] ==")
for t, c in extra_cols: print(f"  {t}.{c}")
conn.close()
