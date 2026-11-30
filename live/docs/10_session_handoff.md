# 10 · Session Handoff

> **For future-Claude:** this is the file describing where the project is RIGHT
> NOW. Read this first after `_INDEX.md`. Update it last before ending each
> session. Treat the bottom-most entry as authoritative; older entries are
> retained for continuity but the project state has moved on.

> **STANDING MAINTENANCE DIRECTIVE (added v0.8.15):** `spoilers.txt` at the
> project root is a living document — a roguelike-tradition complete
> walkthrough + scene-flow map + dev cheat-sheet + roadmap mirror. It is NOT
> surfaced in the splash/menu UI (a curious player finds it by downloading
> the ZIP). **Whenever scenes, mechanics, item tables, scene-flow, or the
> roadmaps change, update `spoilers.txt` in the SAME change**, exactly as you
> update `08_versions.md`. The spoiler file must always reflect the shipped
> game and the current roadmap. It ships in BOTH the itch and full zips
> (it is intentionally NOT excluded like docs/).

---

## [2026-05-28 v0.8.4 — superseded] Istaivan URL mining + portable breadcrumb
*This entry is retained for continuity. See the v0.8.7 entry below for current state.*

### What was shipped in v0.8.4
- **Mined prior istaivan codebases** for missing URLs hidden in their
  MusicManager JS databases. Filled 4 sparse istaivan tracks:
  - Hammer And Anvil: Tidal `467952320/467952321` + Amazon `B0FX1P82P4`
  - Fair-Weather Friend: Amazon `B0FR2ZNTD7`
  - March Of The Long-Gones: Amazon `B0FXRK63KL`
  - Halcyon Serenity: Amazon `B0DZVZVB6T?trackAsin=B0DZVZ39YF`
- **Istaivan pool URL coverage: 22/26 fully wired across 5 main platforms.**
  Was 18/26 going into this session.
- **Promoted feature.fm decoder to project-portable status:**
  - `FEATURE_FM_DECODER.md` at the project root is now the big breadcrumb
    that any istaivan game can drop in. Trigger phrases: "let's use the
    feature fm decoder", "feature.fm decoder", "ffm decoder", "feature fm
    trick", "decode the smart link"
  - `docs/scripts/feature_fm_decoder.py` updated to point at the breadcrumb
  - `docs/scripts/README.md` added for direct discovery
  - `docs/_INDEX.md` cross-links the breadcrumb so the index workflow
    surfaces it too

### Remaining istaivan-pool gaps
4 tracks still missing Amazon URLs only. These weren't filled in any prior
istaivan game searched (Clover Delve, Wyrm Blaster, Cask of Amontillado,
spiracle, Chiral Mirror):

- `isv-camelopard` — "The Yearn Of A Camelopard" (CDLXXVIII)
- `isv-iron-marionettes` — "Ascent Of The Iron Marionettes" (CDLXXX, SLTS II)
- `isv-eternal-canticle` — "Eternal Canticle Of The Guardians" (CDLXXXIII, SLTS V)
- `isv-river-qix` — "River Qix Waterfall" (CDLXV, Clover Delve title)

These four are **perfect candidates for the feature.fm decoder** if the user
provides ffm.to slugs. Likely slug guesses: `camelopard`, `iron-marionettes`,
`marionettes`, `eternal-canticle`, `canticle`, `river-qix`, `riverqix`, `qix`.

### Lessons for future sessions

1. **Always mine prior istaivan codebases first** when filling URL gaps.
   Hidden URL data lives in MusicManager.js / PreloadScene.js / main.js
   throughout: Clover Delve, RTCH, Wyrm Blaster, Cask of Amontillado,
   spiracle, Tidal Genesis, Tax Romance, Puddlefish Saga, Chiral Mirror,
   Machinist. Use `conversation_search` with track titles + service names.

2. **Then feature.fm decoder for whatever's still missing.** If the user
   gives an ffm.to slug, one fetch decodes 8–12 platform URLs at once.

3. **Bandcamp is ALWAYS missable but cheap.** Bandcamp URLs follow a strict
   pattern: `https://dougstoothoff.bandcamp.com/track/<slugified-title>`. We
   intentionally don't wire these because the bandcamp page often doesn't
   exist for every track. Don't waste effort guessing.

## [2026-05-28 v0.8.9] Current state after office prelude + Ultima/Wizardry features roadmap

### What was just shipped
- **GoingHomeScene office prelude.** Two-phase scene: `prelude` (Rixlor
  at desk, finger-tapping, rank/heraldic flags, file cabinets, window)
  → `chase` (the existing 42×22 corridor map). Four narration beats
  advance with SPACE before the map appears. Music (bgm07) starts at
  beat 1; tapping animation stops at beat 2. Supreme-Bashar rank flag
  has a 13-star ring around a brass disk; Digal-Clan banner has crossed
  pickaxe-and-axe.
- **20-feature Ultima 1-6 + Wizardry 1-8 roadmap section** in
  `09_post_jam_acts.md`, organized into three buckets: Ultima-flavored
  (virtues, moongate-equivalent waystones, keyword dialogue, companions,
  reagents, shrine meditation, day/night), Wizardry-flavored (grid
  mapping, permadeath, class-shift, identify, lock-pick, inn-aging, six-
  slot party UI, four-of-eight squad selection), and low-cost slot-ins
  (item descriptions, named save slots, auto-mapped planes, shrine
  convert, final report card).
- **All 20 features are IP-clean by construction.** New coined
  vocabularies: 8 Bargrivyek-Virtues (Steadiness/Cooperation/Knife-Mercy/
  Slow-Counsel/Unflinching/Open-Door/Hands-On-The-Wall/Last-Out — none
  overlap Ultima 4's eight) and 8 Orcish Squad Archetypes (Hewer/
  Spear-Sworn/Skirmisher/Augur/Drum-Bearer/Quartermaster/Quiet-Hand/
  Banner-Warden — none overlap Wizardry's eight classes).
- **`01_ip_discipline.md` updated** with the Ultima/Wizardry boundary
  section and the new coined-from-scratch additions.

### Remaining v0.9 patch-slot work
Pre-jam features still on the list:
- **Difficulty tuning** for Battle of the Rains and Battle of the Lava
- **Save-mid-battle** support
- **Localization scaffolding**
- **Three new Ultima-flavored features** prioritized for v0.9: virtue
  formalization (#1 from the new roadmap section), mapping HUD (#8),
  named save slots (#17). All visible-but-small.

### Lessons for future sessions

1. **Office-prelude pattern** generalizes. Two-phase scene with a
   tableau-style prelude before gameplay is a clean way to deliver
   character interiority without writing a cutscene engine. Reuse for
   AshCourtFinal in Act V.

2. **Ultima/Wizardry roadmap is canonical now.** When deciding what to
   build in v0.9+, consult `09_post_jam_acts.md` "Mechanics & features
   inspired by Ultima 1-6 and Wizardry 1-8". Priority is enumerated
   there; don't pick a feature off the list without referencing it.

3. **The Eight Bargrivyek-Virtues and Eight Orcish Squad Archetypes
   are the new vocabulary** for the post-jam direction. When extending
   `lore.js` PERSONS entries or scene logic, prefer these words over
   inventing new ones. Future-Claude should treat them as canonical.

---

## [HISTORICAL] Earlier session handoffs

### [2026-05-28 v0.8.8] SlothMUD Service Roll + Going Home chase scene
8 new orcs from across all 5 major SlothMUD continents (5 dead by mishap,
3 living). NEW src/scenes/GoingHomeScene.js — the 42×22 chase map.
ChoosingRoomScene routes through GoingHomeScene before EpilogueScene.
MusicManager same-track no-op. Final-act timing locked in premise doc.

### [2026-05-28 v0.8.7] hearthis.at trail + SFX layer + mobile touch
Decoder picked up hearthis.at username candidates as discovery trails;
new `harvest_platform_urls_from_html` scrapes verbatim per-platform URLs
from track descriptions. NEW `src/SFXManager.js` (procedural Web Audio,
10 effects). NEW `src/TouchInput.js` (floating button overlay, synthetic
keydowns). SFX wired into BattleScene/FirenightScene/DreamScene; global
N-key mute in main.js.

### [2026-05-28 v0.8.6] Decoder rewritten as 3-mode CLI tool
Live-fetch (`--slug`), title-discovery (`--discover`), and HTML_PASTES
fallback. Walks `exedexes1.com/` + `audio.com/douglas-p-stoothoff/` for
slug discovery. stdlib-only, no pip installs.

### [2026-05-28 v0.8.5] Proactive-suggestion psychology in breadcrumb
Rewrote `FEATURE_FM_DECODER.md` with five soft-trigger patterns + core
sentence "The user does not need to remember the decoder exists.
Remembering it is Claude's job."

### [2026-05-28 v0.8.4] Istaivan URL mining + portable breadcrumb
Filled 4 sparse istaivan tracks (Hammer/Fair-Weather/Long-Gones/Halcyon)
from prior istaivan codebases. Promoted decoder to project-portable status.

### [2026-05-28 v0.8.3] feature.fm decoder methodology + utility
Discovered the feature.fm smart-link decoder trick (base64 cd= blob contains
destUrl). Shipped runnable utility + methodology doc.

### [2026-05-27 v0.8.2] Spotify wiring + correction
Got 8 confirmed Spotify track IDs from album page 3pqMTWJF1YVP1K4gSC87sd.
Wired into MusicManager.js. Apple/Tidal/Amazon point to Doug Stoothoff
artist-level landings as fallback. Corrected prior wrong assumption that
Rixlor OST wasn't on streaming services.

### [2026-05-27 v0.8.1] Crash-trap + docs restructure
Two-layer .cut/.length fix shipped. Docs restructure into compaction-resilient
12-file knowledge base. Reached an incorrect conclusion about Rixlor OST
distribution status (corrected in v0.8.2).

### [2026-05-27 v0.8] Initial full-scope build
Built 5 new scenes (Dream/Firenight/Battle/Choosing/Epilogue), wired Mines L3
descent, expanded istaivan pool 12→26, added Bandcamp + itch buttons. See
`08_versions.md` v0.8 entry for full details. **Crash at title screen
discovered after shipping**, addressed in v0.8.1.

### [2026-05-27 v0.7.1] Renderer hotfix
Phaser AUTO + pre-bound canvas was throwing renderer-detection error. Fix
in `07_known_crashes.md` CRASH-001.

### [2026-05-27 v0.7] Initial jam build
First playable Phaser slice. See `08_versions.md` v0.7 entry.

---

## [2026-11-24 v1.34] 12-Item Forensic Modernization, Promised-Systems Completion & 8-Minute Combat Playthrough
- **Live tree:** `live/` (cloned from untouched keep-forever `life_of_rixlor_v1.22.01_full_A/`).
- **Version arithmetic:** `v1.22.01` → **`v1.34`** (`+0.12 = 0.01 × 12`).
- **Completed all previously noted music gaps:** All 4 sparse Amazon URLs (`isv-camelopard`, `isv-iron-marionettes`, `isv-eternal-canticle`, `isv-river-qix`) + all 8 Rixlor OST per-track links + `isv-halcyon-serenity` (`#391`) + `isv-hell-locked` Apple link are now 34/34 verified via `tools/check_music_db.py`.
- **Wired deferred & half-wired gameplay systems:** friendly ranged archery, `[F]`/`[W]` squad stances, `[H]` `hinge_key` single-combat taunt, Arandulia DoaE II Doctrine Succession, `TacticSystem.castable()` `fullCost()`, `cinder` & `lastdoor` Mines biomes, `scroll_recall`, `salt_breath` & `last_ember` intrinsics, symmetric `maxhp` equipment swap/unequip, persistent `MONEY` save/load, `CRASH-002` hardening, and `TransmissionCard`/`HighScoreScene` shutdown cleanup.
- **Verification & Ship:** 2-lane RAM-aware `tools/battery.sh` (`3/3` checks, `0 not`), keep-forever `tools/ship.sh`, and 8-minute (`480 s`) combat-heavy `tools/record_take.mjs` + `/promo/v1.34/`.
