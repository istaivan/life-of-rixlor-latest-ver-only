# AGENTS — working on Life of Rixlor

Read `ROADMAP.md` first (the HANDOFF CARD and standing rules), then `live/docs/10_session_handoff.md` and `live/docs/07_known_crashes.md`.

- **Keep-forever rule:** Never delete, overwrite, or move prior versioned zips (`life_of_rixlor_v1.22.01_full_A.zip`, etc.), `life_of_rixlor_v1.22.01_full_A/`, or prior `promo/v<OLD>/` directories.
- **Live source tree:** `live/` is the canonical 2026-11-24 source tree (with `live/index.html`, `live/src/`, `live/assets/`).
- **Version bump rule:** Bump `VERSION`, `live/index.html`, `live/src/scenes/SplashScene.js`, `live/spoilers.txt` (mandatory in the SAME change!), `live/docs/08_versions.md`, and `ROADMAP.md` by `0.01 × magnitude` and state the arithmetic explicitly.
- **CRASH-002 discipline:** Never call `Text.setColor()` / `setFill()` on repeating timers or `onUpdate` tweens (use GPU `setTint()` on WebGL or `alpha`/`scale` pulses instead). Always clean up `window` event listeners on scene `shutdown`/`destroy`.
- **Music canon:** All 34 tracks (8 Rixlor OST + 26 Istaivan corpus) must cross-index 100% cleanly against `D:/Dps phaser projects/DPS_MUSIC_MASTER.txt` (`python tools/check_music_db.py`).
- **Verification & ship:** Run `tools/battery.sh` (`0 not`) and `tools/ship.sh` through `python "D:/dps phaser projects/tools/gentle.py" run --preset test --release`; relay every `GENTLE-RELEASE RAM before X GB available -> after Y GB available` line verbatim in chat.
