#!/usr/bin/env python3
"""package_rixlor_zips.py — Keep-forever itch.io + FULL zip packager for Life of Rixlor."""
import hashlib
import os
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE = os.path.join(ROOT, "live")
VER = open(os.path.join(ROOT, "VERSION"), encoding="utf-8").read().strip()

ITCH_ZIP = os.path.join(ROOT, f"life_of_rixlor_v{VER}-itch.zip")
FULL_ZIP = os.path.join(ROOT, f"life_of_rixlor_v{VER}_FULL.zip")


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def build_itch_zip(out_path):
    # itch.io HTML5 upload: index.html at zip root, exclude docs/spoilers/scratch
    count = 0
    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for dirpath, dirnames, filenames in os.walk(LIVE):
            rel_dir = os.path.relpath(dirpath, LIVE)
            if rel_dir.startswith("docs") or "__pycache__" in rel_dir:
                dirnames[:] = []
                continue
            for fn in sorted(filenames):
                if fn == ".DS_Store":
                    continue
                full = os.path.join(dirpath, fn)
                arc = fn if rel_dir == "." else os.path.join(rel_dir, fn).replace("\\", "/")
                zf.write(full, arc)
                count += 1
    return count


def build_full_zip(out_path):
    # Full archive: live/ tree + root docs/tools/VERSION/ROADMAP/AGENTS/BATCH_NOTE
    count = 0
    prefix = f"life_of_rixlor_v{VER}_FULL"
    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        # Entire live/ tree (including docs/ and spoilers.txt)
        for dirpath, dirnames, filenames in os.walk(LIVE):
            if "__pycache__" in dirpath:
                dirnames[:] = []
                continue
            rel_dir = os.path.relpath(dirpath, LIVE)
            for fn in sorted(filenames):
                full = os.path.join(dirpath, fn)
                arc = os.path.join(prefix, "live", fn if rel_dir == "." else os.path.join(rel_dir, fn)).replace("\\", "/")
                zf.write(full, arc)
                count += 1
        # Root metadata & tools
        for top in ("VERSION", "ROADMAP.md", "AGENTS.md", f"BATCH_NOTE_v{VER}.md"):
            fp = os.path.join(ROOT, top)
            if os.path.exists(fp):
                zf.write(fp, f"{prefix}/{top}")
                count += 1
        tools_dir = os.path.join(ROOT, "tools")
        for fn in sorted(os.listdir(tools_dir)):
            fp = os.path.join(tools_dir, fn)
            if os.path.isfile(fp):
                zf.write(fp, f"{prefix}/tools/{fn}")
                count += 1
    return count


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    if mode in ("all", "itch"):
        n = build_itch_zip(ITCH_ZIP)
        mb = os.path.getsize(ITCH_ZIP) / 1048576
        print(f"ITCH_ZIP OK :: {os.path.basename(ITCH_ZIP)} files={n} size={mb:.2f} MB sha256={sha256_file(ITCH_ZIP)[:16]}")
    if mode in ("all", "full"):
        n = build_full_zip(FULL_ZIP)
        mb = os.path.getsize(FULL_ZIP) / 1048576
        print(f"FULL_ZIP OK :: {os.path.basename(FULL_ZIP)} files={n} size={mb:.2f} MB sha256={sha256_file(FULL_ZIP)[:16]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
