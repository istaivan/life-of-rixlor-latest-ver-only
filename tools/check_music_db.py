#!/usr/bin/env python3
"""check_music_db.py — Life of Rixlor v1.34 Master Music DB 34/34 cross-index gate."""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE = os.path.join(ROOT, "live")
MM_PATH = os.path.join(LIVE, "src", "MusicManager.js")
MASTER_PATH = r"D:\Dps phaser projects\DPS_MUSIC_MASTER.txt"


def parse_tracks(js_text):
    tracks = []
    # Match each track object literal starting with { key: '...'
    for m in re.finditer(r"\{\s*key:\s*'([^']+)'(.*?)\n\s*baseVolume:", js_text, re.S):
        key = m.group(1)
        body = m.group(2)
        obj = {"key": key}
        for field in ("url", "title_label", "artist", "album", "release_number", "catalogue",
                      "spotify", "apple", "soundcloud", "tidal", "amazon", "bandcamp", "itch"):
            fm = re.search(rf"\b{field}\s*:\s*(['\"])(.*?)\1", body)
            if fm:
                obj[field] = fm.group(2)
        tracks.append(obj)
    return tracks


def load_master_by_rel_and_cat():
    by_rel_cat = {}
    by_rel = {}
    with open(MASTER_PATH, encoding="utf-8", errors="replace") as f:
        for ln in f:
            cols = ln.rstrip("\n").split("\t")
            if len(cols) < 12:
                continue
            rel = cols[0].strip()
            cat = cols[1].strip()
            var = cols[2].strip()
            title = cols[3].strip()
            album = cols[4].strip()
            spot = cols[7].strip()
            sc = cols[8].strip()
            tidal = cols[9].strip()
            amz = cols[10].strip()
            apple = cols[11].strip()
            bc = cols[13].strip() if len(cols) > 13 else ""
            row = {
                "rel": rel, "cat": cat + var, "title": title, "album": album,
                "spotify": spot, "soundcloud": sc, "tidal": tidal,
                "amazon": amz, "apple": apple, "bandcamp": bc,
            }
            if rel and cat:
                k = (rel, cat + var)
                # Prefer rows with streaming links
                if k not in by_rel_cat or (spot and not by_rel_cat[k]["spotify"]):
                    by_rel_cat[k] = row
            if rel:
                by_rel.setdefault(rel, []).append(row)
    return by_rel_cat, by_rel


def main():
    errors = []
    if not os.path.exists(MM_PATH):
        print(f"FAIL missing {MM_PATH}")
        return 1
    if not os.path.exists(MASTER_PATH):
        print(f"FAIL missing {MASTER_PATH}")
        return 1

    with open(MM_PATH, encoding="utf-8") as f:
        js = f.read()

    tracks = parse_tracks(js)
    if len(tracks) != 34:
        errors.append(f"Expected 34 tracks in MusicManager.js, found {len(tracks)}")

    by_rel_cat, by_rel = load_master_by_rel_and_cat()

    seen_urls = set()
    for t in tracks:
        key = t["key"]
        url = t.get("url", "")
        full_mp3 = os.path.join(LIVE, url.replace("/", os.sep))
        if not url or not os.path.exists(full_mp3) or os.path.getsize(full_mp3) < 10_000:
            errors.append(f"{key}: missing/tiny mp3 {url}")
        if url in seen_urls:
            errors.append(f"{key}: duplicate mp3 url {url}")
        seen_urls.add(url)

        rel = t.get("release_number", "")
        cat = t.get("catalogue", "")
        if not rel or not cat:
            errors.append(f"{key}: missing release_number ({rel}) or catalogue ({cat})")
            continue

        mrow = by_rel_cat.get((rel, cat))
        if not mrow:
            errors.append(f"{key}: (rel={rel}, cat={cat}) not found in DPS_MUSIC_MASTER.txt")
            continue

        # Check no broken/truncated Apple URL or generic artist page where track link exists
        for svc in ("spotify", "soundcloud", "tidal", "amazon", "apple"):
            val = t.get(svc, "")
            mval = mrow.get(svc, "")
            if mval and not val:
                errors.append(f"{key}: blank {svc} URL (master has {mval})")
            if svc == "apple" and val and "?i=" in val:
                iid = val.split("?i=")[1].split("&")[0]
                if len(iid) < 8:
                    errors.append(f"{key}: truncated Apple track id {val}")
            if svc in ("apple", "tidal", "amazon") and ("/artist/" in val or "/artists/" in val):
                if mval:
                    errors.append(f"{key}: generic artist link on {svc} when track link exists")

        # Specific regression guard for Halcyon Serenity (was wrongly 239 / Platypus)
        if key == "isv-halcyon-serenity" and rel != "391":
            errors.append(f"{key}: release_number must be 391 (got {rel})")

    # Also verify toggleMute and setTrackLock exist in MusicManager.js
    for req_fn in ("toggleMute(", "setTrackLock(", "clearTrackLock(", "isTrackLocked("):
        if req_fn not in js:
            errors.append(f"MusicManager.js missing required method {req_fn}")

    if errors:
        for e in errors:
            print("FAIL:", e)
        print(f"MUSIC_DB_AUDIT FAIL ({len(errors)} error(s) across {len(tracks)} tracks)")
        return 1

    print(f"MUSIC_DB_AUDIT PASS ({len(tracks)}/34 tracks verified 1:1 against DPS_MUSIC_MASTER.txt + all MP3s present)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
