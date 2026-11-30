#!/usr/bin/env bash
# tools/ship.sh — Life of Rixlor keep-forever release packager with (X/Y) streaming + red PRIOR-DISPLAY pre-notes
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
VER="$(tr -d '\r\n ' < "$ROOT/VERSION")"
OUT="$ROOT/_out/ship-v${VER}"
mkdir -p "$OUT"
STATUS="$OUT/SHIP_STATUS.txt"
: > "$STATUS"

SHIP_TOTAL=5
SHIP_DONE=0
BLUE='\033[1;34m'
RED='\033[1;31m'
NC='\033[0m'

ts() { date +%H:%M:%S; }

step_done() {
  local name="$1" rc="$2" note="${3:-}"
  SHIP_DONE=$((SHIP_DONE + 1))
  local line="[$(ts)] ${name} exit=${rc}${note:+ :: $note} (${SHIP_DONE}/${SHIP_TOTAL})"
  echo "$line" >> "$STATUS"
  printf "${BLUE}%s${NC}\n" "$line"
  if [ "$rc" -ne 0 ]; then
    echo "SHIP FAILED at ${name}" >> "$STATUS"
    exit "$rc"
  fi
}

prenote() {
  local next_step="$1" reason="$2" upcoming="$3"
  local line="[PRE-NOTE: TIME-INTENSIVE] ${next_step} starting next (${reason}) ... (upcoming ${upcoming}/${SHIP_TOTAL})"
  echo "$line" >> "$STATUS"
  printf "${RED}%s${NC}\n" "$line"
}

cd "$ROOT"

# 1/5 Preflight (verify untouched keep-forever baseline + live tree)
if [ -f "$ROOT/life_of_rixlor_v1.22.01_full_A.zip" ] && [ -f "$ROOT/live/index.html" ]; then
  step_done "preflight" 0 "v${VER} live/ ready; v1.22.01 keep-forever intact"
else
  step_done "preflight" 1 "missing live/index.html or keep-forever baseline"
fi

# 2/5 Quick music + syntax gate
python "$(cygpath -w "$ROOT/tools/check_music_db.py")" > "$OUT/music.log" 2>&1 && node "$ROOT/tools/syntax_and_contracts.mjs" > "$OUT/contracts.log" 2>&1
step_done "gate" $? "34/34 music + 36 JS + WASM + contracts"

# 3/5 Build itch.io HTML5 zip (time-intensive ~240 MB deflate)
prenote "itch_zip" "compressing ~245 MB live/ HTML5 bundle" "3"
python "$(cygpath -w "$ROOT/tools/package_rixlor_zips.py")" itch > "$OUT/itch_zip.log" 2>&1
step_done "itch_zip" $? "$(tail -n 1 "$OUT/itch_zip.log" | tr -d '\r')"

# 4/5 Build FULL archive zip (time-intensive ~246 MB deflate)
prenote "full_zip" "compressing ~246 MB FULL keep-forever archive" "4"
python "$(cygpath -w "$ROOT/tools/package_rixlor_zips.py")" full > "$OUT/full_zip.log" 2>&1
step_done "full_zip" $? "$(tail -n 1 "$OUT/full_zip.log" | tr -d '\r')"

# 5/5 SHA-256 receipt
{
  echo "# Life of Rixlor v${VER} Release Receipt ($(date -Iseconds))"
  cat "$OUT/itch_zip.log"
  cat "$OUT/full_zip.log"
} > "$OUT/RECEIPT_v${VER}.txt"
step_done "receipt" 0 "_out/ship-v${VER}/RECEIPT_v${VER}.txt"

echo "SHIP DONE v${VER} (${SHIP_DONE}/${SHIP_TOTAL})" | tee -a "$STATUS"
