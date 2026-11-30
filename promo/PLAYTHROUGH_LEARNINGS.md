# Playthrough Learnings — Life of Rixlor (`v1.22.01`)

## Reconnaissance Summary
- **Primary Sources Read:** `life_of_rixlor_v1.22.01_full_A/itch_page.md`, `index.html`, `src/main.js`, `src/MusicManager.js`, `src/scenes/MinesScene.js`, `BattleScene.js`, `DreamScene.js`, `SpelljammerScene.js`, `GrValdhTowerScene.js`, `ChoosingRoomScene.js`, `AshCourtScene.js`, `ReportCardScene.js`, `SplashScene.js`, `HighScoreScene.js`.
- **Secondary Sources:** 6-page persistent Splash Deck (`TITLE`, `CONTROLS`, `STORY`, `HIGH SCORES`, `CREDITS`, `LOAD GAME`) + Top-20 High Score Hall (`HighScoreScene`).
- **Music Display System:** Bottom-right `#np-band` (`#np-title`, `#np-rel`, `#np-artist`, 7 streaming links including Bandcamp & itch.io!) backed by `window.MUSIC` with 8 canonical *Life of Rixlor* OST tracks (`bgm00_intro.mp3`..`bgm07_going_home.mp3`) + 26 Istaivan corpus MP3s (`bgm01.mp3`..`bgm26.mp3`) = **34 real MP3s**.
  - Added `#np-band` & `#np-title` to `D:\DPS Playthrough Utility\lib\cdp.mjs` default Music HUD selectors!
- **Multi-Genre Phaser Architecture:** Native `1280×720` Phaser 3 canvas (`window.game = new Phaser.Game(config)`), clean `init(data)` hooks across all 20 scenes, and direct tactical/roguelike APIs (`MinesScene._tryMove`, `_openDoor`, `_pickup`, `BattleScene._select`, `_moveSquad`, `_attack`, `_endPlayerTurn`, `_openSluice`, `SplashScene._switchToPage`).

## Roadmap Feedback Deferral Candidates (Non-Blocking Observations for Future Patches)
1. **Expose `window.MUSIC.lockTrack(key)`:** Allows trailers and attract demos to lock the `#np-band` attribution card cleanly without monkey-patching `playKey`/`_playTrack`.
2. **Optional Battle Auto-Advance Highlight:** Showing a brief arrow trail when squad moves/attacks execute makes turn-based tactical maneuvers even more readable in fast-paced promo footage.


## Take 2 Visual-Gate Upgrade & Verification (2026-11-23, Utility v0.19)
- **Visual Inspection Catch on `take 1` (Kept Forever, Ledger #21):** `TransmissionCard.js` closes via `card._close()` (bound to `B`/`T` on `window`, NOT `.dismiss()` or `Space`), AND `MinesScene.js` stores its card on `this.transmissionCard` (while all other scenes use `this.tCard`).
- **Keep-Forever `take 2` Fix (Ledger #22, `VERIFIED PASS`):** Unified `window.__rixDismissCard(window.__rixActiveScene())` across both `.tCard` and `.transmissionCard`, added active Fire-Tactic Dream solver (`DreamScene` organically cleared into `FirenightScene`), seeded late-campaign `RIXLOR` (`Supreme Bashar ★ · Renown 610 · Fields won 5`) + `WHETSTONE` virtues for the Ash Court / `ReportCardScene`, and opened on clean Page 0 `TITLE` (`v1.22.01`).
- **Verified Receipt:** `25.57 MB` 16:9 (`300.0 s`, PASS), `27.56 MB` 4:3 (`300.0 s`, PASS), `90` total store art images (`45` fresh `take 2`, `PACK PASS`), `mines=243`, `batAct=86`, `turns=17`, `cardsClosed=24`, `#np-band` `12/12`, `0` real console errors.
