# 05 · Code Architecture

## File tree

```
life_of_rixlor_v0.8/
├── index.html                     ← Phaser host, music attribution band, 7 service buttons
├── assets/
│   ├── art/                       ← 8 OST cover JPEGs (art00_intro.jpg → art07_going_home.jpg)
│   └── music/                     ← 8 OST MP3s (bgm00_intro.mp3 → bgm07_going_home.mp3)
├── docs/                          ← this knowledge base (see _INDEX.md)
└── src/
    ├── main.js                    ← Phaser bootstrap + crash trap (v0.8.1)
    ├── MusicManager.js            ← 8 Rixlor OST + 26 istaivan, 7-service display, shuffle
    ├── SaveSystem.js              ← localStorage persistence + high-score qualification
    ├── TransmissionCard.js        ← Bargrivyek/Takālu dialogue modal
    ├── lore.js                    ← PERSONS dict + lines + Whetstone class
    └── scenes/
        ├── BootScene.js           ← asset preload + singleton bootstrap
        ├── SplashScene.js         ← title art, save/continue, jam credit
        ├── MinesScene.js          ← CP437 roguelike L1–L3, L3-stair-descent → DreamScene
        ├── DreamScene.js          ← Takālu tutorial dreams (Fire & Water)
        ├── FirenightScene.js      ← Thalassas city walk under amnesty
        ├── BattleScene.js         ← Tactical squad combat (Rains + Lava configs)
        ├── ChoosingRoomScene.js   ← Bonus #3 binary choice
        ├── EpilogueScene.js       ← Tower of Gr'Valdh + Whetstone scroll
        └── HighScoreScene.js      ← leaderboard entry
```

## Phaser scene registry (in main.js)

```
[BootScene, SplashScene, MinesScene, DreamScene, FirenightScene,
 BattleScene, ChoosingRoomScene, EpilogueScene, HighScoreScene]
```

## Global singletons (created by BootScene)

| Global | Class | Lives on |
|---|---|---|
| `window.MUSIC` | `MusicManager` | window |
| `window.SAVE` | `SaveSystem` | window |
| `window.WHETSTONE` | `Whetstone` | window |
| `window.BARGRIVYEK_TRANSMISSIONS` | dict | window (from lore.js) |
| `window.TAKALU_LINES` | dict | window (from lore.js) |
| `window.PERSONS` | dict | window (from lore.js) |
| `window.RELATIONSHIPS` | dict | window (from lore.js) |

## MusicManager API

- `MUSIC.playKey(key)` — switches to the track with that key
- `MUSIC.shuffle()` — picks a random track from the current pool (M key)
- `MUSIC.resumeIfNeeded()` — unlock AudioContext after first user gesture
- `MUSIC.setMuted(bool)` — toggle global mute
- `MUSIC.tracks` — array of all known track objects (Rixlor + istaivan)

## Whetstone API (lore.js)

- `WHETSTONE.engraved` — array of `{name, when, by_player, valence, note?}`
- `WHETSTONE.add(personKey, valence)` — uses PERSONS dict
- `WHETSTONE.countKills()` — returns number of `valence: 'killed'` entries
- `WHETSTONE.sample(n)` — random sample of n entries

## Scene-to-scene transitions

The full graph is in `06_play_flow.md`. Brief:

```
BootScene → SplashScene (auto)
SplashScene → MinesScene (player presses SPACE/Enter)
MinesScene L1 → MinesScene L2 → MinesScene L3 (player descends >)
MinesScene L3 → DreamScene dreamId:1 (descent at L3)
DreamScene dreamId:1 → FirenightScene
FirenightScene → BattleScene battleId:'rains'
BattleScene battleId:'rains' → DreamScene dreamId:2
DreamScene dreamId:2 → BattleScene battleId:'lava'
BattleScene battleId:'lava' → ChoosingRoomScene
ChoosingRoomScene → EpilogueScene branch:'ghaur'|'takalu'
EpilogueScene → HighScoreScene (if qualifying) → SplashScene
```

## Asset budget

- All 8 music tracks ≈ 30 MB
- All 8 art tiles ≈ 8 MB
- Total zip ≈ 38 MB

itch.io HTML5 game upload limit is 1 GB, so we are well under budget.

## Defensive coding patterns we use

1. **Always check `.active` before touching a Phaser game object in a tween:**
   ```js
   if (ch && ch.active) { ch.alpha = ...; }
   ```
2. **Never call `setColor`/`setFill`/`setTint` from a 60Hz onUpdate.** Use
   `alpha`, `scale`, `x`, `y`, `rotation` instead. (See `07_known_crashes.md`.)
3. **One-shot tween properties only when in repeat loops.** Repeating tweens that
   touch the Text-render path accumulate frame churn.
4. **Self-destructing physics overlaps.** Any `physics.add.overlap(a, b, cb)`
   should `cb` itself destroy the overlap with the third argument, to avoid
   collider accumulation that causes `.length on null` crashes.
5. **Wrap `Phaser.Game()` construction in try/catch** with a DOM fallback message.

## Browser compatibility floor

- Chrome 90+ ✓
- Firefox 88+ ✓
- Safari 14+ ✓ (with first-gesture AudioContext unlock)
- Edge 90+ ✓
- Mobile: works in modern mobile Chrome/Safari with virtual keyboard or touch
