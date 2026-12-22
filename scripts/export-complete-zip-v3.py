#!/usr/bin/env python3
"""
v3 — Export the COMPLETE, CURRENT ArunTech application (project root /home/z/my-project/Arun-11)
into /home/z/my-project/download/ArunTech_Complete_Application_Latest.zip

Fixes vs previous exports: the old scripts pointed at STALE roots (Arun-5, apps/Arun-8),
which is why the delivered ZIP was missing files/data. This script walks the ACTUAL
current workspace and includes EVERYTHING required to run locally:

  included: all source, configs, lockfiles, prisma schema+migrations, db/ (live DB
            snapshotted consistently with VACUUM INTO + backups + approved-pdfs),
            storage/ (photos, drawings, certificates, logos, pdfs, tank-rla),
            upload/ (reference material), public/, assets/, docs/, examples/,
            mini-services/, tests/, scripts/, README.md, .env.example, .env
            (placeholder-only, identical to .env.example — no secrets)
  excluded: node_modules, .next, .git (history lives on GitHub), *.log,
            tsconfig.tsbuildinfo, *.pid, .DS_Store, sqlite -wal/-shm sidecars,
            skills/ (per .gitignore)

NO data is scrubbed, reset or replaced — the staged DB is a byte-consistent snapshot
of the live database (existing accounts, reports and history preserved as-is).

Validation performed before the link is provided:
  1. ZIP CRC integrity (zipfile.testzip)
  2. exact entry-set equality vs the staged tree (no missing/extra entries)
  3. key-path presence checks (configs, lockfiles, prisma, db, storage, public…)
  4. all report modules present (form views + API routes + report categories)
  5. staged-DB sanity (row counts, uiPrefs column, SuggestionMemory table)
  6. storage/upload/db file counts vs the live tree
  7. extract-and-diff equivalence spot check (sha256) on sampled files
"""
import hashlib
import os
import shutil
import sqlite3
import sys
import zipfile
from pathlib import Path

SRC   = Path("/home/z/my-project/Arun-11")
STAGE = Path("/tmp/aruntech-staging-v3/ArunTech")
OUT   = Path("/home/z/my-project/download/ArunTech_Complete_Application_Latest.zip")

EXCLUDE_DIRS  = {"node_modules", ".next", ".git", "skills", ".turbo", ".vercel",
                 "__pycache__", ".pytest_cache"}
EXCLUDE_FILES = {"tsconfig.tsbuildinfo", ".DS_Store"}
EXCLUDE_SUFFIXES = (".log", ".pid", "-wal", "-shm")

def excluded(name: str) -> bool:
    return name in EXCLUDE_FILES or name.endswith(EXCLUDE_SUFFIXES)

def copy_tree() -> dict:
    stats = {"files": 0, "dirs": 0, "bytes": 0, "skipped": []}
    if STAGE.parent.exists():
        shutil.rmtree(STAGE.parent)
    STAGE.mkdir(parents=True)
    for root, dirs, files in os.walk(SRC):
        rel = Path(root).relative_to(SRC)
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        (STAGE / rel).mkdir(parents=True, exist_ok=True)
        stats["dirs"] += 1
        for f in files:
            if excluded(f):
                continue
            s, d = Path(root) / f, STAGE / rel / f
            try:
                shutil.copy2(s, d)
                stats["files"] += 1
                stats["bytes"] += s.stat().st_size
            except (OSError, PermissionError) as e:
                stats["skipped"].append(f"{s} ({e})")
    return stats

def snapshot_db() -> None:
    """Consistent SQLite copy while the dev server may be writing (VACUUM INTO)."""
    live = SRC / "db" / "custom.db"
    target = STAGE / "db" / "custom.db"
    if target.exists():
        target.unlink()  # plain copy already staged by the walk — replace with consistent snapshot
    src = sqlite3.connect(f"file:{live}?mode=ro", uri=True)
    src.execute("VACUUM INTO ?", (str(target),))
    src.close()
    # sanity: snapshot opens and has the expected tables
    c = sqlite3.connect(target)
    n_users = c.execute("SELECT COUNT(*) FROM User").fetchone()[0]
    n_pipe  = c.execute("SELECT COUNT(*) FROM PipelineInspection").fetchone()[0]
    cols = [r[1] for r in c.execute("PRAGMA table_info(PipelineInspection)")]
    tables = {r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    c.close()
    assert n_users > 0 and n_pipe > 0, "snapshot has no data!"
    assert "uiPrefs" in cols, "uiPrefs missing from snapshot!"
    assert "SuggestionMemory" in tables, "SuggestionMemory missing from snapshot!"
    print(f"  DB snapshot: User={n_users}, PipelineInspection={n_pipe}, "
          f"uiPrefs OK, SuggestionMemory OK")

def write_inventory() -> tuple[int, int]:
    files, dirs = 0, 0
    lines = ["ArunTech_Complete_Application_Latest.zip — complete file inventory",
             "(auto-generated from the staged export tree; node_modules/.next/.git/logs excluded)", ""]
    for root, dnames, fnames in os.walk(STAGE):
        rel = Path(root).relative_to(STAGE)
        dnames.sort()
        if fnames:
            lines.append(f"[dir] {rel}/")
            dirs += 1
        for f in sorted(fnames):
            p = Path(root) / f
            lines.append(f"      {rel}/{f}  ({p.stat().st_size:,} B)")
            files += 1
    (STAGE / "FILE_INVENTORY.txt").write_text("\n".join(lines) + "\n")
    return files, dirs

def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()

def validate_zip() -> dict:
    res = {}
    # 1. CRC integrity
    with zipfile.ZipFile(OUT) as z:
        bad = z.testzip()
        assert bad is None, f"corrupt entry: {bad}"
        names = set(z.namelist())
        res["zip_entries"] = len(names)
        res["zip_bytes"] = OUT.stat().st_size
        # 2. entry-set equality vs staged tree
        staged = set()
        for root, dirs, files in os.walk(STAGE):
            rel = Path(root).relative_to(STAGE.parent)
            staged.add(f"{rel.as_posix()}/")
            for f in files:
                staged.add(f"{(Path(root) / f).relative_to(STAGE.parent).as_posix()}")
        missing = staged - names
        extra = names - staged
        assert not missing, f"missing from ZIP: {sorted(missing)[:10]}"
        assert not extra, f"extra in ZIP: {sorted(extra)[:10]}"
        # 3. key paths
        key_paths = [
            "ArunTech/package.json", "ArunTech/package-lock.json", "ArunTech/bun.lock",
            "ArunTech/tsconfig.json", "ArunTech/next.config.ts", "ArunTech/tailwind.config.ts",
            "ArunTech/postcss.config.mjs", "ArunTech/components.json",
            "ArunTech/eslint.config.mjs", "ArunTech/README.md", "ArunTech/.env.example",
            "ArunTech/.env", "ArunTech/.gitignore", "ArunTech/FILE_INVENTORY.txt",
            "ArunTech/db/custom.db", "ArunTech/db/backups/", "ArunTech/db/approved-pdfs/",
            "ArunTech/prisma/schema.prisma", "ArunTech/prisma/migrations/0001_initial_schema.sql",
            "ArunTech/public/aruntech-logo.png", "ArunTech/public/pdf.worker.min.mjs",
            "ArunTech/docs/restore-procedure.md",
            "ArunTech/storage/photos/", "ArunTech/storage/drawings/",
            "ArunTech/storage/certificates/", "ArunTech/storage/logos/",
            "ArunTech/storage/pdfs/", "ArunTech/storage/tank-rla/",
            "ArunTech/upload/", "ArunTech/src/app/", "ArunTech/src/components/",
            "ArunTech/src/lib/",
        ]
        for k in key_paths:
            assert k in names, f"key path missing: {k}"
        res["key_paths_ok"] = len(key_paths)
        # 4. report modules: views + api routes + categories
        views = [n for n in names if n.startswith("ArunTech/src/components/views/") and n.endswith("report-form-view.tsx")]
        api_dirs = {n.split("/")[4] for n in names
                    if n.startswith("ArunTech/src/app/api/") and n.count("/") >= 5}
        cats = [n for n in names if "src/lib/report-categories" in n]
        expected_views = ["borescope", "ect", "hardness", "hosescope", "metro",
                          "pipeline", "rfet", "rla", "ut-gov", "vbt"]
        for v in expected_views:
            assert any(v in x for x in views), f"report view missing: {v}"
        for a in ["pipeline-inspections", "metro-inspections", "vbt", "ect", "rfet",
                  "hardness", "ut-gov", "borescope", "hosescope" if "hosescope" in api_dirs else "hose-scope",
                  "rla", "tank-rla", "equipment", "clients", "plants", "users", "auth",
                  "employee-summary", "admin-summary", "report-suggestions"]:
            assert a in api_dirs, f"api route missing: {a}"
        res["report_views"] = len(views)
        res["api_route_dirs"] = len(api_dirs)
        res["report_categories_file"] = bool(cats)
        # 5. staged DB inside ZIP
        with z.open("ArunTech/db/custom.db") as f, open("/tmp/zipdb-check.db", "wb") as o:
            shutil.copyfileobj(f, o)
        c = sqlite3.connect("/tmp/zipdb-check.db")
        res["db_users"] = c.execute("SELECT COUNT(*) FROM User").fetchone()[0]
        res["db_reports"] = c.execute("SELECT COUNT(*) FROM PipelineInspection").fetchone()[0]
        res["db_tables"] = c.execute("SELECT COUNT(*) FROM sqlite_master WHERE type='table'").fetchone()[0]
        c.close()
        # 7. extract + sha256 equivalence on sampled files
        exdir = Path("/tmp/aruntech-zip-verify")
        if exdir.exists():
            shutil.rmtree(exdir)
        exdir.mkdir(parents=True)
        samples = ["ArunTech/package.json", "ArunTech/db/custom.db",
                   "ArunTech/prisma/schema.prisma", "ArunTech/README.md",
                   "ArunTech/src/lib/db.ts"]
        with zipfile.ZipFile(OUT) as z2:
            for s in samples:
                z2.extract(s, exdir)
        for s in samples:
            a, b = sha256(STAGE.parent / s), sha256(exdir / s)
            assert a == b, f"sha mismatch after extract: {s}"
        res["sha_samples_ok"] = len(samples)
        shutil.rmtree(exdir)
    # 6. storage/upload counts live vs staged
    def count_under(base: Path) -> int:
        return sum(len(fs) for _, _, fs in os.walk(base))
    for d in ["storage", "upload", "db/backups", "db/approved-pdfs", "public", "assets"]:
        live_n, stage_n = count_under(SRC / d), count_under(STAGE / d)
        assert live_n == stage_n, f"{d}: live={live_n} staged={stage_n}"
        res[f"n_{d.replace('/', '_')}"] = live_n
    return res

def main():
    print("── 1. staging complete project tree from CURRENT root:", SRC)
    st = copy_tree()
    for s in st["skipped"]:
        print("  !!", s)
    print(f"  staged files={st['files']}, dirs={st['dirs']}, bytes={st['bytes']:,}")
    assert not st["skipped"], "some files could not be copied"

    print("── 2. consistent live-DB snapshot (VACUUM INTO, no scrubbing)")
    snapshot_db()

    print("── 3. regenerating FILE_INVENTORY.txt")
    files, dirs = write_inventory()
    print(f"  inventory: {files} files, {dirs} dirs")

    print("── 4. building ZIP:", OUT)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    if OUT.exists():
        OUT.unlink()
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        z.write(STAGE, "ArunTech/")  # root folder entry
        for root, dirs, files in os.walk(STAGE):
            rel = Path(root).relative_to(STAGE.parent)
            if STAGE != Path(root):
                z.write(Path(root), f"{rel.as_posix()}/")
            for f in sorted(files):
                z.write(Path(root) / f, f"{(Path(root) / f).relative_to(STAGE.parent).as_posix()}")

    print("── 5. validating ZIP")
    res = validate_zip()
    print(f"  ZIP entries={res['zip_entries']}, size={res['zip_bytes']:,} B "
          f"({res['zip_bytes']/1024/1024:.1f} MB)")
    print(f"  key paths OK: {res['key_paths_ok']} | report views: {res['report_views']} "
          f"| api dirs: {res['api_route_dirs']} | categories file: {res['report_categories_file']}")
    print(f"  ZIP DB: users={res['db_users']}, reports={res['db_reports']}, tables={res['db_tables']}")
    print(f"  counts live==staged: storage={res['n_storage']}, upload={res['n_upload']}, "
          f"backups={res['n_db_backups']}, approved-pdfs={res['n_db_approved-pdfs']}, "
          f"public={res['n_public']}, assets={res['n_assets']}")
    print(f"  extract sha256 spot-checks OK: {res['sha_samples_ok']}")
    print("EXPORT OK")

if __name__ == "__main__":
    main()
