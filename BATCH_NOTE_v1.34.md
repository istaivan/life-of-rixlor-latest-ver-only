# BATCH NOTE — Life of Rixlor v1.34 (2026-11-24)

**Version arithmetic:** `v1.22.01` → **`v1.34`** (`+0.12` = `0.01 × 12` substantive systems/bugfixes & modernization items).
**Baseline preserved keep-forever:** `life_of_rixlor_v1.22.01_full_A/`, `life_of_rixlor_v1.22.01_full_A.zip`, `promo/v1.22.01/` remain completely untouched.

## Forensic Findings & Fixes (Promised-but-Unwired Gaps & Short-Sightedness Bugs)

1. **Music DB Misindexing & Runtime Crash (`src/MusicManager.js`, `src/main.js`, `src/scenes/HighScoreScene.js`):**
   - `isv-halcyon-serenity` (`bgm11.mp3`) carried release `CCXXXIX` (239 = Platypus!) and wrong album `Palimpsest of Fallen Hegemony` → fixed to release **`391`** (`cat 0961`), album **`SamāššEšrā`**.
   - Four Istaivan tracks (`isv-camelopard`, `isv-iron-marionettes`, `isv-eternal-canticle`, `isv-river-qix`) had blank Amazon URLs and stale album names → all 34 tracks cross-indexed 100% against `DPS_MUSIC_MASTER.txt`.
   - `isv-hell-locked` had a truncated Apple Music URL (`?i=1722`) → fixed to `?i=1722991006&app=music&ls=1`.
   - All 8 Rixlor OST tracks (`bgm00`–`bgm07`) upgraded from generic artist pages to exact per-track SoundCloud, Tidal, Amazon, Apple Music, and Bandcamp URLs.
   - Added `toggleMute()` alias on `MusicManager` — fixing an uncaught `TypeError` when pressing `N` in `GrValdhTowerScene`, `OverlandScene`, and `LakeMemScene`.
   - Added atomic `setTrackLock()`/`clearTrackLock()` (respected by `HighScoreScene._playSlowedBgm06()`) and global volume/mute shortcuts in `main.js`.

2. **Friendly Ranged Squads Could Never Shoot (`src/scenes/BattleScene.js`):**
   - `BattleScene._onPointer()` required `this._adjacent(sel, here)` even for friendly ranged squads (`sel.ranged`, e.g., Thalosian Archers `F5`/`F6`/`F7` with `range: 6`). Fixed to allow ranged fire up to `sel.range || 4` with arrow-volley tracer VFX.

3. **Promised `[F]` Fire / `[W]` Water Stances Never Wired (`src/scenes/BattleScene.js`):**
   - `HelpOverlay.js` documented `[F] declare Fire stance` and `[W] declare Water stance`, but `_onKey()` ignored both. Wired `_setSquadStance('fire' | 'water')` with HUD tag `[F]`/`[W]` and combat integration.

4. **Promised `hinge_key` Single-Combat Taunt Never Wired (`src/scenes/BattleScene.js`, `src/HelpOverlay.js`):**
   - `this._battleSpecials.hingeKey = true` was flagged at battle start (deferred in `docs/09_post_jam_acts.md` L1522). Wired `[H]` single-combat challenge (pulls enemy commander toward Rixlor, locks target for 2 turns, grants Rixlor +4 ATK / +3 DEF duelist brace).

5. **Tactic Economy & Effect Bugs (`src/TacticSystem.js`, `src/scenes/BattleScene.js`):**
   - `TacticSystem.castable()` checked unscaled base `t.tp` instead of `fullCost(t, already, battleId)`, listing unaffordable tactics on repeat casts and late battles.
   - `Unbinding` (`dispel`) cleared `_tacticEnemyTacticsSealed = false` even when cast by the player (unsealing enemy tactics!). Now strips friendly debuffs (`_venom`/`_stun`/`_turncoat`) and enemy buffs (`_ironskin`/`_berserk`).
   - `dwarf_anvil` set `_dwarfAnvilTurns = 2` without ever decrementing it (permanent invulnerability-half). Now expires cleanly after 2 turns.
   - `Doubled-Edge` (`empower`) could exponentially double-stack; now picks un-empowered allies first.
   - `_battleQuaff()` `antidote_herb`/`cure_potion` now clears `_venom = 0`; `tiefling_pact` guards self-damage death.

6. **Promised DoaE II Doctrine Succession (`src/scenes/BattleScene.js`):**
   - Wired Arandulia the Elf-Maia (`F4` in `siege`/`thalos`) to carry Takālu's teaching forward (+2 TP/turn & automatic *Knit-Ranks* mend every 2 turns).

7. **`CRASH-002` Hardening & Broken `_moveSquad()` Tween (`src/scenes/BattleScene.js`):**
   - Replaced the `thalos` 320ms `title.setColor()` repeating timer with GPU alpha/scale shimmer; switched `_bob()` cycling to WebGL GPU `setTint()`.
   - Fixed `_moveSquad()` (and enemy movement) where an instant snap after `tweens.add` slid unit labels directly onto unit glyphs.

8. **Battlefield & Roguelike Combat Clarity (`src/scenes/BattleScene.js`, `src/scenes/MinesScene.js`):**
   - Added micro-HP bars beneath every battle squad glyph and crisp CP437 floating damage/status/level popups in both `BattleScene` and `MinesScene`.

9. **Missing `cinder` & `lastdoor` Biomes (`src/scenes/MinesScene.js`):**
   - Post-Cinder aftermath silently fell back to Jord stone walls because `BIOMES` only covered `jord..asru`. Added full `cinder` and `lastdoor` biome palettes, `SURFACE_TABLES`, horror glyphs (`§`, `Σ`), and dedicated map generators.

10. **Unwired `scroll_recall`, `salt_breath`/`last_ember` Intrinsics & Equipment `maxhp` Leak (`src/scenes/MinesScene.js`, `src/scenes/BattleScene.js`):**
    - Wired `def.recall` in `_read()` (folds Rixlor safely beside stairs/beacon).
    - Wired `salt_breath` (-30% water/Mire/Vael damage + first water tactic reversal) and `last_ember` (fire splash at `<= 25%` HP) across `MinesScene` and `BattleScene`.
    - Fixed symmetric `def.maxhp` / `max_hp_bonus` / tunneling-special apply & deduct in `_wield()`, `_equipFromInventory()`, and `_unequipSlot()`.

11. **Persistent `MONEY` Save/Load & Listener Cleanup (`src/scenes/MinesScene.js`, `src/scenes/SplashScene.js`, `src/TransmissionCard.js`, `src/scenes/HighScoreScene.js`):**
    - Wired `MONEY.serialize()` / `MoneyManager.deserialize()` into save/load (previously coin purse vanished on reload!).
    - Fixed `TransmissionCard` & `HighScoreScene` `window` keydown listener leaks on scene `shutdown`, fixed mid-stream fast-forward footer update, and added `TransmissionCard.revealAll()`.

12. **2026-11-24 Modernization & 8-Minute Combat-Heavy Playthrough Suite:**
    - Added `VERSION`, `AGENTS.md`, `ROADMAP.md`, `tools/check_music_db.py`, `tools/syntax_and_contracts.mjs`, `tools/ui_battle_mines_harness.mjs`, 2-lane `tools/battery.sh`, `tools/ship.sh`, and an 8-minute (`480 s`) combat-heavy `tools/record_take.mjs` + `/promo/v1.34/`.
