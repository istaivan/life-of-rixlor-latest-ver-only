#!/usr/bin/env bash
# tools/battery.sh — Life of Rixlor RAM-aware 2-lane verification battery (2026-11-24 standard)
# Prints strictly monotonic (X/Y) blue lines + red [PRE-NOTE: TIME-INTENSIVE] prior warnings
# and invokes midstride gentle.py release before Lane 2 heavy Chrome CDP checks.
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
VER="$(tr -d '\r\n ' < "$ROOT/VERSION")"
OUT="${1:-$ROOT/_out/battery-v${VER}-$(date +%Y%m%d-%H%M%S)}"
mkdir -p "$OUT"
SUMMARY="$OUT/SUMMARY"
GENTLE_LOG="$OUT/GENTLE.log"
GENTLE_PY="D:/dps phaser projects/tools/gentle.py"
: > "$SUMMARY"
: > "$GENTLE_LOG"

TOTAL=3
DONE=0
OK=0
NOT=0

BLUE='\033[1;34m'
RED='\033[1;31m'
NC='\033[0m'

record_check() {
  local name="$1" rc="$2" summary_txt="$3"
  DONE=$((DONE + 1))
  if [ "$rc" -eq 0 ]; then OK=$((OK + 1)); else NOT=$((NOT + 1)); fi
  local line="${name} exit=${rc} :: ${summary_txt} (${DONE}/${TOTAL})"
  echo "$line" >> "$SUMMARY"
  printf "${BLUE}%s${NC}\n" "$line"
}

emit_prenote() {
  local next_step="$1" reason="$2" upcoming="$3"
  local line="[PRE-NOTE: TIME-INTENSIVE] ${next_step} starting next (${reason}) ... (upcoming ${upcoming}/${TOTAL})"
  echo "$line" >> "$SUMMARY"
  printf "${RED}%s${NC}\n" "$line"
}

run_midstride_release() {
  local tag="$1"
  echo "--- midstride gentle.py release ($tag) ---" >> "$GENTLE_LOG"
  python "$GENTLE_PY" release 2>&1 | tee -a "$GENTLE_LOG"
}

cd "$ROOT"

# ── Lane 1: Light Checks (bounded parallel pool) ──────────────────────────
L1_DIR="$OUT/lane1"
mkdir -p "$L1_DIR"

(
  python "$(cygpath -w "$ROOT/tools/check_music_db.py")" > "$L1_DIR/music_db.log" 2>&1
  echo $? > "$L1_DIR/music_db.rc"
) &
P1=$!

(
  node "$ROOT/tools/syntax_and_contracts.mjs" > "$L1_DIR/syntax_contracts.log" 2>&1
  echo $? > "$L1_DIR/syntax_contracts.rc"
) &
P2=$!

wait "$P1"
RC1=$(cat "$L1_DIR/music_db.rc")
S1=$(tail -n 1 "$L1_DIR/music_db.log" | tr -d '\r')
record_check "check_music_db" "$RC1" "$S1"

wait "$P2"
RC2=$(cat "$L1_DIR/syntax_contracts.rc")
S2=$(tail -n 1 "$L1_DIR/syntax_contracts.log" | tr -d '\r')
record_check "syntax_and_contracts" "$RC2" "$S2"

# ── Midstride RAM Release before Lane 2 ──────────────────────────────────
run_midstride_release "pre-lane2"

# ── Lane 2: Heavy Headless Chrome CDP Harness (serialized max=1) ─────────
emit_prenote "ui_battle_mines_harness" "headless Chrome CDP live boot + Mines/Battle/Music integration" "3"
node "$ROOT/tools/ui_battle_mines_harness.mjs" > "$OUT/ui_battle_mines_harness.log" 2>&1
RC3=$?
S3=$(tail -n 1 "$OUT/ui_battle_mines_harness.log" | tr -d '\r')
record_check "ui_battle_mines_harness" "$RC3" "$S3"

echo "BATTERY DONE ${OK} ok / ${NOT} not" | tee -a "$SUMMARY"
exit "$NOT"
