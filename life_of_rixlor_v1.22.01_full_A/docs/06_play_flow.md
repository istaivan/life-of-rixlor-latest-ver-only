# 06 · Play Flow

The full v0.8 play-through path. Music keys in [brackets].

```
[bgm00] SplashScene
   │
   │ player presses SPACE/Enter on title page
   ▼
[shuffle: istaivan] MinesScene L1
   │
   │ player explores, kills, levels up, descends > stairs
   ▼
[shuffle] MinesScene L2
   │
   │ player descends > stairs
   ▼
[shuffle] MinesScene L3 — the "trial of the deep"
   │
   │ player descends > stairs
   │ → fires bargrivyek.mines_lv3_trial transmission
   ▼
[bgm01] DreamScene dreamId:1 — Takālu's first dream
   │   Lesson: Fire tactic. Advance into shades, no retreat. 3 successes.
   │
   │ on success
   ▼
[bgm00] FirenightScene — Thalassas under festival amnesty
   │   Player meets 5 NPCs (Krissa, Onnyk, Tova-Mar, Helmaris, Unai).
   │   Krissa engraves on Whetstone with kindness valence.
   │
   │ player walks off the south edge < or talks to all 5
   ▼
[bgm02] BattleScene battleId:'rains' — Battle of the Rains
   │   4 friendly squads vs 5 Thalassan militia. Fire doctrine active.
   │   On victory, enemies engrave on Whetstone with killed valence.
   │
   │ on victory
   ▼
[bgm04] DreamScene dreamId:2 — Takālu's second dream
   │   Lesson: Water tactic. Slip into squares enemies just vacated. 3 successes.
   │
   │ on success
   ▼
[bgm03] BattleScene battleId:'lava' — Battle of the Lava
   │   4 friendly squads vs 6 Canaa fire-cultists. Water doctrine active.
   │
   │ on victory → bargrivyek.post_lava_altanne transmission
   ▼
[bgm06] ChoosingRoomScene — the binary climax
   │   Sequenced: Bargrivyek.choosing_room → choosing_marrow_aside
   │             → Takālu.choosing_ghaur → choosing_takalu_speaks → silence
   │   Player presses ← (Takālu) or → (Ghaur).
   │   The unchosen one engraves on Whetstone with valence:
   │     ← Takālu  → engraves Ghaur with sent-to-lamp-below
   │     → Ghaur   → engraves Takālu with lost-to-court
   │
   │ choice irreversible
   ▼
[bgm07] EpilogueScene branch:'ghaur' or 'takalu'
   │   Streaming text reveal. Then Whetstone scroll: 6 names including
   │   Mehet Qa'abra in mystery-cyan. Final capstone:
   │     "The court does not yet know that this was Takālu's design."
   │
   │ player presses SPACE
   ▼
   if (score qualifies) → HighScoreScene → SplashScene
   else                 → SplashScene directly
```

## Music transition triggers

| Trigger | New track | Notes |
|---|---|---|
| Game boot | bgm00 (Splash) | title sequence |
| Player presses SPACE on splash | shuffle from istaivan | Mines exploration |
| Mines L3 descent | bgm01 (Dream 1) | crossfade |
| Dream 1 complete | bgm00 (Firenight) | re-uses splash music as social-tier theme |
| Firenight exit (south) | bgm02 (Rains) | combat onset |
| BoR victory | bgm04 (Dream 2) | crossfade |
| Dream 2 complete | bgm03 (Lava) | combat onset |
| BoL victory | bgm06 (Choosing Room) | crossfade |
| Choosing decision | bgm07 (Epilogue) | crossfade |
| HighScore → Splash | bgm00 (Splash) | loop closes |

## Player input cheatsheet by scene

### MinesScene
- **h/j/k/l** or **arrows / WASD**: move
- **y/u/b/n**: diagonals
- **.**: wait
- **g**: get item
- **>**: descend stairs
- **F5**: save
- **ESC**: quit to splash
- **M**: shuffle music

### FirenightScene
- **arrows / WASD / hjkl**: move
- **y/u/b/n**: diagonals
- **g** or **,**: talk to nearest NPC
- **<**: leave city (south edge)
- **M**: shuffle music

### DreamScene
- **arrows / WASD / hjkl**: move
- **ESC**: return to Mines
- **M**: shuffle music

### BattleScene
- **mouse click squad**: select friendly squad
- **mouse click empty tile**: move selected squad there (if in range)
- **mouse click enemy**: attack if adjacent
- **E**: end turn
- **SPACE** (after victory/defeat): proceed
- **M**: shuffle music
- **ESC**: quit to splash

### ChoosingRoomScene
- **←** (or A/H): choose Takālu
- **→** (or D/L): choose Ghaur
- **M**: shuffle music

### EpilogueScene
- **SPACE/Enter/ESC**: continue to HighScore or Splash

## What the player will experience

A complete play-through is about **30–45 minutes** on first run. The Mines
section is the most variable (depends on roguelike luck and exploration style).
The Firenight is paced for ~5 minutes of social wandering. Battles are
~5–8 minutes each. The Choosing Room is ~2 minutes. Epilogue is ~3 minutes.
