# 09 · Post-Jam Act V Hooks

Content designed but **not implemented** in v0.8. Preserved here so future
sessions (v1.1+) can pick up where the jam build left off.

## Act V — "The Watching Years"

After the Tower of Gr'Valdh epilogue, Rixlor sits as corner-guardian for many
years. The Act V structure walks him through *meeting the other three
corner-guardians* and *the planar journey along the Hammer-Roads* across the
10 Outer Planes (see `03_outer_planes.md`).

### Act V scene targets

| Scene | Concept | Key NPCs |
|---|---|---|
| LongReading | Old Heskild of the Kjeldari walks south and visits Rixlor; cross-cultural | Heskild |
| FourCornersScene | Rixlor meets Barozek (NW), Ozomalk (SW), Arandulia (NE) | the three other guardians |
| MarrowWorldScene | First planar walk; the Slow Queen weighs the player's choices so far | The Slow Queen |
| EyrieOfSaltScene | Second plane; the Salt-Lord asks what the player preserves | The Salt-Lord |
| AnvilGroundScene | Third plane; the Smith-Mother forges Rixlor a new ceremonial weapon | The Smith-Mother |
| DrowningSphereScene | Fourth; rivers of forgetting — challenge to remember Mehet's role | The Drowned Queen |
| LampBelowScene | Fifth; if player chose Takālu, Ghaur is HERE as guardian | Ghaur Ironbond |
| AshCourtFinal | The Five Figures summon Rixlor for the silent inquiry | The Five |

### Themes Act V needs to land

1. **Mehet's revelation.** The pre-engraved name finally explains itself.
   Mehet — a girl-scribe of Canaa — sold the overheard Firenight well-key
   phrases north to the Infernite Queen (vernacular: the Black Queen, her
   SlothMUD/DikuMUD combat short-name) to clear an Aisholm bank debt.
   **IMPLEMENTED v0.8.23:** at the siege's end the Whetstone `mystery`
   valence resolves by explicit PLAYER CHOICE — `kindness`,
   `tragic-collaborator`, or `traitor` — presented as a 3-way prompt after
   the victory transmission. The chosen mark is engraved permanently and
   surfaced (color + annotation) in the post-siege Epilogue Whetstone
   reveal. This is the one decision the entire engraving mechanic builds to.

2. **General Shandlar's defection arc.** The former Thalassan guard under young
   Captain Unai who became a Diabolan general. Pre-Diabolan friendship with
   Unai is the human cost of the larger order conflict.

3. **Vendrik Diabolos's 120-year compact.** The soul-fodder prison camp
   exchange for plane-walking energy. This is where the Diabolan order's
   moral weight gets fully shown — they are not simple villains.

4. **The Five Figures of the Ash Court.** Reserved names — kept faceless on
   purpose to preserve flexibility for v1.1+ design. The Court is what the
   Whetstone *was always for*: the names engraved on it become the witnesses
   called at the silent inquiry.
   **IMPLEMENTED v0.8.24 (AshCourtScene):** reached after a won siege. The
   Five never speak; Bargrivyek frames it; each engraved name is called and
   sorts FOR / AGAINST / WITNESS by its valence, with Mehet's chosen mark
   weighted x2. Net tally yields one of three verdicts (high / mixed /
   heavy); the Court erases nothing, so even a heavy verdict honors the
   honesty of having carried every name. Verdict flows into the final
   Epilogue coda. The Five remain unnamed for future expansion.

### Hammer-Roads ship classes (reserved)

If Act V implements planar travel, these are the four ship types:
- **Spike-Hull** — fast, lightly-armored Marrow-World runners
- **Toothed Tower** — heavy assault ship, slow but armored
- **Mountain-That-Walks** — siege-class, used by Diabolans
- **Hammer-Forge ship** — mobile foundry, the Smith-Mother's signature

### Royal Palace Thalassas connections (reserved)

The 7 princesses + 4 court ladies + Captain Unai relationships sketched
in `02_characters.md` are designed to support 2-3 Act V mini-arcs:

- **Altanne & Vendrik letters arc** — the L.A.A.A.A.M. patron exchange
- **Helmaris salon arc** — cultivated by Lord Tisthane (whose loyalties
  are ambiguous)
- **Loelia's wards arc** — the princess who notices the city wards
  weakening 6 hours before the assault
- **Unai & Tova-Mar unrequited arc** — folded into the Shandlar defection
  reveal

## Possible v0.9 patches before Act V

If we ship v1.0 to the jam and have post-deadline time before going to v1.1
(Act V), the v0.9 patch slot is for:
- **Difficulty tuning** for Battle of the Rains and Battle of the Lava
- ~~**SFX layer** over the music~~ — **DONE in v0.8.7** (procedural Web Audio,
  no MP3 assets needed). See `src/SFXManager.js` + scene call sites.
- **Save-mid-battle** support (currently saves only persist between scenes)
- **Localization scaffolding** if anyone asks (English-only at jam time)
- ~~**Mobile touch input affordances**~~ — **DONE in v0.8.7** (floating button
  overlay dispatches synthetic keydowns). See `src/TouchInput.js`.

## What NOT to do post-jam

- Don't add real-time combat (the contemplative pace is a design feature)
- Don't add procedural map generation to Firenight (the hand-laid map is part
  of the character of the city)
- Don't replace the CP437 glyph aesthetic with sprites (the visual budget
  decision was deliberate)
- Don't bring back the per-frame `setColor` style — see `07_known_crashes.md`

## What we'd happily entertain post-jam

- Pixel art for the splash screen if a real artist wants to volunteer
- Translations to languages where the archaic-English Bargrivyek voice has
  good cultural-equivalent register
- Speedrun timing display (optional toggle for the time-attack crowd)
- Extra Whetstone valences for nuanced moral outcomes

---

## Mechanics & features inspired by Ultima 1-6 and Wizardry 1-8
### — [2026-05-28 v0.8.9]

The author's preferred CRPG lineage is the late-70s through mid-90s
party-and-tile-based tradition: **Ultima 1-6** (mostly Origin/Garriott,
tile-graphics, virtues, character classes that feel like archetypes, a
world that responds to ethical choice) and **Wizardry 1-8** (Sir-Tech,
first-person grid dungeon-crawl, six-character party slots, permadeath
without resurrection-cost, class-change with attribute carryover, brutal
mapping demands). The aesthetic of the present game already echoes these
in the CP437 glyphs, the contemplative pace, and the Whetstone-as-conscience.

This section is the catalog of mechanical features that would extend the
game in the *direction* of these antecedents while staying clear of named
elements (Britannia, Lord British, Werdna, Avatar, the Eight Virtues by
name, the Wizardry-specific class names, the runes, etc.) — those names
belong to their owners. Mechanics aren't copyrightable; what we borrow is
the **structural design**, not the IP.

### Bucket A — Ultima-flavored: world-as-moral-agent

These features extend the existing Whetstone valence system, which is the
game's core Ultima-DNA already.

1. **Eight Bargrivyek-virtues mounted to existing scenes.** Bargrivyek's
   pantheon already speaks in terms of cooperation, loyalty, fortitude. We
   could formalize eight virtues — but NOT name them after the Avatar's
   ones (no Honesty/Compassion/Valor as those are recognizable to Ultima
   fans). Use the orcish vocabulary the lore already establishes:
   **Steadiness, Cooperation, Knife-Mercy, Slow-Counsel, Unflinching,
   Open-Door, Hands-On-The-Wall, Last-Out.** Each Whetstone-engraved name
   carries one virtue valence. The Ash Court's silent inquiry in Act V
   tallies them: *what virtues did Rixlor consistently uphold*?
   **IMPLEMENTED v0.9.0:** Whetstone.virtueOfValence() maps each engraving
   valence to one of the eight; virtueTally()/dominantVirtue() aggregate
   (Mehet's chosen mark weighted x2). The Ash Court renders a virtue-bar
   profile before the verdict and names the dominant virtue; the Epilogue
   keeps it ("the word the Five kept for thee was ___"). BARGRIVYEK_VIRTUES
   exported for display order. This is the v0.9 milestone.

2. **Moongate-equivalent travel: Hammer-Road waystones.** Reserved place
   names (Spike-Hull, Toothed Tower, Mountain-That-Walks, Hammer-Forge in
   09_post_jam_acts.md) are the ships. Add fixed **waystone-portals** on
   each Outer Plane — round CP437 ◯ glyphs that teleport between matched
   pairs. Lock specific pairs behind the appropriate virtue-count: e.g.
   the Anvil-Ground → Lamp-Below waystone needs three Steadiness names on
   the Whetstone.

3. **Word-of-power conversations.** Ultima 4-6 used keyword-input
   dialogue: type "WORK", "VIRTUE", "GRIEF" to unlock different NPC
   responses. Adapt by giving each significant NPC a small set of orcish
   **whetstone-words** the player can offer in conversation (selected
   from an inventory of overheard phrases, not typed). Mehet Qa'abra's
   words include WELL-KEY, SUN-DOWN, BEGGAR'S-HOUR — each unlocks a
   different facet of her true intent. The system also defends against
   the betrayal: a player who has *heard* the right Firenights phrase
   earlier in Thalassas can present it as evidence.

4. **Companions you can recruit and lose.** Ultima 4-6 let the Avatar
   recruit Iolo, Dupre, Shamino, Mariah, etc. We have analogous slots:
   Ghaur Ironbond from Mines, Tark/Drova/Kelder from the Outer Planes,
   plus post-jam Act V additions: Old Heskild the Kjeldari scholar, one
   of the three corner-guardians depending on player choice. **Cap the
   active party at four**, like late Ultima. Inactive companions wait in
   the SE Tower or the Thalassas guest-rooms.

5. **Reagent system for the "doctrine" mechanic.** Battle of Rains and
   Battle of Lava already use Fire/Water doctrine bonuses. Extend with a
   small **reagent inventory** picked up in Mines and Firenight: tinder,
   spring-water, sulfur-grit, etc. A doctrine bonus requires both the
   tactical setup AND the appropriate reagent expended that turn. Reagent
   names are functional descriptors only; no Ultima reagent names
   (mandrake, garlic, etc.) which would be too on-the-nose.

6. **The shrine-of-introspection meditation cycle.** Ultima 4's eight
   shrines required meditating with the right mantra. Adapt as **the
   eight Bargrivyek-altars** scattered across the Outer Planes: each
   altar accepts one *form of penance* (offering a reagent, kneeling
   for N turns, sharing food with an enemy NPC, declining a kill). Each
   completed altar raises one virtue valence on the Whetstone.

7. **The Day/Night cycle as ambient pressure.** Ultima 5's curfew, the
   night-only spawns. Lighter version: the Outer Plane scenes get a
   **slow ambient light cycle** (the existing palette can dim/brighten
   by 30% over a 4-minute real-time period). Certain NPCs only appear
   in their preferred phase (Tark works dawn, Mehet shows up at the
   beggar's hour). No combat balancing depends on this; purely
   atmospheric.

### Bucket B — Wizardry-flavored: dungeon discipline

These features add depth to the existing Mines and Battle scenes through
the punishing-but-fair Wizardry tradition.

8. **Grid-mapping HUD overlay (toggleable).** Wizardry 1-3 required
   graph paper. Modern players need a built-in map. Add an `M`-key
   alternative (or `Tab`) that overlays a **fog-of-war minimap** of the
   current scene, revealing only tiles Rixlor has visited. Show stairs,
   doorways, and engraved-shrine glyphs. This is in keeping with the
   contemporary kindness; the game already gives away the map structure
   visually.

9. **Permadeath with consequence, not full erasure.** Wizardry's permanent
   character loss is too brutal for a one-protagonist game like Life of
   Rixlor. Instead: companion deaths (Ghaur, Tark, Drova, Kelder, the
   corner-guardians) are **permanent within a save file** — no
   resurrection, no retcon. The Whetstone records their death-circumstance
   and their virtue-valences are subtracted from Rixlor's running tally.
   This makes save-slot reloads meaningful but not punitive at the
   protagonist level.

10. **Class-shift via promotion ladder.** Rixlor already advances Hewer →
    Spear-Sworn → Decanus → Centurion → Bashar → Supreme Bashar → Hammer.
    Wizardry let you change class with attribute carryover; here, **each
    promotion grants a new doctrine choice** (Fire / Water / Earth /
    Air / Ash / Bone / Salt / Iron), accumulating across the career. By
    Supreme Bashar Rixlor knows three doctrines; the four corner-guardian
    tier unlocks a fourth. Stats persist across promotions; the player is
    *building a kit*, not respeccing.

11. **Identify mechanic via the Whetstone scribe.** Wizardry's Boltac's
    Trading Post required identifying unknown items, with risk of curse.
    Our equivalent: the Whetstone scribe at Old Thalos (post-jam
    character) **identifies inventory items** picked up on the Outer
    Planes. Identification failure makes the item unusable but never
    cursed. No equipment ever damages Rixlor for being identified wrong;
    we don't want that flavor of cruelty.

12. **Disarm / pick-locks via die-roll skill.** Wizardry's thief checks
    against trap-find and trap-disarm. Adapt for Firenight infiltration
    scenes: certain doors in the post-jam Royal Palace mini-arcs are
    locked. Rixlor's **Knife-Mercy virtue value** rolls against the
    door's lock-difficulty. Failure makes noise (triggers a guard
    encounter); critical failure injures Rixlor for 1d6 HP and prevents
    re-attempt for 20 turns.

13. **Inn / temple resting mechanic, with aging cost.** Wizardry 1 had
    inn rest that aged characters; aged characters could fail
    resurrection. Adapt softly: **resting at the SE Tower advances Jord's
    calendar by one season.** Each season advance triggers narrative
    events (NPC moves, dies of old age, has a child). The player can rest
    freely; the world ages around them. This makes the choice of
    *when* to advance the plot a meaningful one.

14. **Six-slot party UI**, but only four active in combat. The Battle
    scenes already render named squads with HP/morale bars. Reskin the
    UI to make the **four-squad battle screen** look like a Wizardry
    party display: portrait column on left (CP437 avatar glyph), name +
    class + HP/MP, position-in-formation indicator. Front row / back row
    distinction matters: skirmishers can hit back-row enemies through
    a front-row friendly's flanking; line infantry cannot.

15. **Three-class restriction at character creation.** Wizardry classes:
    fighter / priest / thief / mage / bishop / lord / ninja / samurai.
    Adapt: at the Mines L3 graduation, Rixlor's **squad composition** is
    locked from a roster of orcish archetypes: **Hewer, Spear-Sworn,
    Skirmisher, Augur, Drum-Bearer, Quartermaster, Quiet-Hand,
    Banner-Warden.** Each squad slot has a class and an HP/atk/morale
    profile. The player picks four out of eight at the Choosing-Room
    moment. This is currently implicit; making it explicit gives the
    player a sense of *party-build* the way Wizardry did.

### Bucket C — Mechanically interesting but structurally low-cost

These can be slotted in without rewriting existing scenes.

16. **Item descriptions in mock-archaic register**, the way Ultima 5/6's
    item-look text deepened world-feel. The existing transmission-card
    voice for Bargrivyek/Takālu is the template. Even mundane reagents
    get a one-line description: "A vial of spring-water from the Tower
    of Gr'Valdh's east cistern. Cool to the hand. Belongs to a Bashar
    who has not yet had to break it."

17. **Save-slot anchor names**, taking after Wizardry's character-roster.
    Rather than "Slot 1 / Slot 2", save slots are named after their
    current chapter and a defining moment: "Mines L3 — Ghaur saved" or
    "Choosing Room — Takālu chosen, Whetstone has 8 names." This is
    half-implemented; the SAVE system records `chapter` already.

18. **Auto-mapping the Outer Planes as a Wizardry-style flat grid.**
    When (post-jam) Act V scenes ship, the planes can each be a 16×16
    Wizardry-style flat dungeon with stairs/teleporters/secret doors.
    The CP437 aesthetic already matches the genre's roots; add a small
    `dumapic`-equivalent ("**where are we**" command) that displays the
    plane name + coordinates + facing direction in the bottom-left HUD.

19. **The "ankh shrine"-equivalent at the Tower of Gr'Valdh.** A shrine
    of cooperation in the SE Tower where Rixlor goes to reflect; a
    player can spend Whetstone-virtue points to convert one valence to
    another. Limited use (twice per save?). This bakes the
    Ultima-meditation mechanic into the world without copying its
    vocabulary.

20. **End-of-game ranking screen in the Wizardry-1 final-screen
    register.** When Act V resolves, give the player a tabulated **final
    report card**: virtues upheld, companions lost, planes walked, names
    engraved, Whetstone valence balance, alignment of corner-guardians
    appointed. Title at the top: "The Account of Supreme-Bashar Rixlor
    of the Digal Clan, Tower of Gr'Valdh, SE Quadrant of Old Thalos."
    This is the Wizardry-1 victory screen energy.

### How to absorb these without IP risk

- **No proper nouns** from Ultima or Wizardry. No Britannia, no Werdna,
  no Lord British, no specific virtue names, no reagent names like
  mandrake/nightshade/garlic, no class names like Bishop/Samurai/Ninja,
  no place names like Skara Brae or Trebor.
- **Mechanics are not copyrightable.** Six-character party, class-shift
  with attribute carry, identify-via-shop, grid-mapping, virtue-tally —
  all freely usable.
- **Aesthetic homage is welcome.** The CP437 glyph aesthetic, the
  contemplative pace, the moral-weight UI flourishes — these are
  *genre conventions*. The game already lives in this genre.
- **Where the inspiration is mechanical-only** (e.g. moongate-pair
  teleports), use the orcish vocabulary that already exists: Hammer-Road
  waystones, Bargrivyek-altars, Whetstone-engraving. The reskin is
  load-bearing.

### Priority ordering (which to do first)

The 20 features above range from "tiny dialog wrapper" (#17) to "new
scene infrastructure" (#18). A reasonable post-jam ordering:

**v0.9 patches (ALL SHIPPED):** #1 (virtue formalization, v0.9.0), #8
(mapping HUD, v0.9.2), #17 (named save slots, v0.9.1). Plus, pulled forward
into the 0.9 line: #20 (end-of-game report card, v0.9.4) and #16 (examine
command surfacing item lore, v0.9.4). The v0.9 line is complete; next
milestone is v1.0 (jam submission).

**v1.0 jam ship:** keep present scope; do NOT add these for the jam,
only document them in this roadmap.

**v1.1 (Act V launch) — SHIPPED:** the DoaE tactic system (v1.1, headline);
#15 explicit four-of-eight squad choice + #14 party roles/quirks (v1.1.2);
#10 doctrine-on-promotion ladder + #19 shrine of cooperation (v1.1.3); #16
item descriptions + #20 report card (pulled into 0.9). Remaining v1.1-tagged:
#4 companion roster, #9 permadeath consequence, #18 grid-mapped planes.

**v1.2+:** #2 (waystones), #3 (whetstone-words), #5 (reagent doctrine),
#6 (altar-cycle), #7 (day/night), #10 (class-shift on promotion), #11
(identify), #12 (lock-pick), #13 (inn-rest aging), #14 (party UI
six-slot), #19 (shrine convert).

---

## Planet roguelike tour (v1.5+)

The MinesScene gives Rixlor a CP437 roguelike under Jord. Every planet he
visits (per the Spelljammer cinematic system in v1.3) deserves a parallel
roguelike interlude *on the surface*, so the player has 20-slot equipment
fill paths and the off-world identity gets felt beneath the boots, not
only seen from orbit. Each scene is a **biome variant** of MinesScene —
same engine, different `BIOME` config: glyph palette, color scheme,
spawn tables, level depth, descent music, and the cinematic that frames
the descent. Pulling the engine apart cleanly means new planets cost
content, not code. Visual goal: drift toward Dwarf Fortress *adventure
mode* — richer CP437 glyph vocabulary (mode 437 alt-char ranges 176-223
for shading, 196-218 for box-drawing, 219 for solid block), per-cell
foreground+background coloring, layered tint passes (base biome tint +
moisture / elevation overlays), and visible weather/atmosphere effects
that vary by plane.

| Planet / plane    | Surface roguelike concept                              | Distinctive loot                            |
|-------------------|--------------------------------------------------------|---------------------------------------------|
| **Vael** (storm-coast) | Tide-pool flats, kelp ridges, brine-soaked ruins; the storm rises and falls turn-by-turn | salt-glass blades, kelp-cord wristlets, oilskin cloaks |
| **Yshan** (sere plain) | Sheet-glass plain with vitreous cracks; reflections are real (visible mob in mirror is a real threat) | obsidian helms, silver-sand belts, glass-shard greaves |
| **Mire** (drowning) | Drowned tunnels under sea-level; pressure rises as you descend, swim-checks via Constitution | shark-tooth daggers, coral pauldrons, oilcloth gauntlets |
| **Asru** (caldera) | Magma terraces; lava-river paths shift in cooling cycles; carrying too much torch fuel risks ignition | basalt greaves, sun-iron cuirass, smoke-leather belts |
| **Cinder Ladder** (between-spheres) | Ash-stepped vertical map; each "level" is a higher rung visible from the last; gravity inverts on the 5th rung | broker's promissory rings, ash-walker boots, soot-cloth sleeves |
| **Last Door** (outermost) | The gate-causeway; one-way tiles toward the gate; what was forgotten on prior worlds returns as wraiths | door-iron shields, hinge-key amulets, void-silk cloaks |
| **Jord-return** (Tower of Gr'Valdh) | Old Thalos in ruin under the Tower; the city Rixlor remembers from boyhood, now wraith-tide-burned | the broken family sword (re-forgeable), Tower-Guardian regalia |

### Biome config schema

Each planet's roguelike scene is a `MinesScene` instance with a `biome`
parameter naming one of the above. The scene reads BIOMES[biome] for:

- `floorCh`, `wallCh`, `doorCh`, `stairsCh` — glyph overrides (e.g. Asru
  uses `≈` for magma-floor, Mire uses `~` for water-floor, Yshan uses
  `░` for fused-glass)
- `floorBg`, `floorFg`, `wallBg`, `wallFg` — base tint pair per cell type
- `weatherTick(scene, t)` — per-turn hook: Vael's storm fluctuates fog
  radius, Asru's magma-rivers re-route, Mire's pressure damages the unwary
- `enemyKinds` — biome-specific mobs (kelp-stalker, ash-wraith, brine-eel,
  glass-skull, hinge-priest, etc.)
- `lootTable` — items weighted to fill the wear slots the player is most
  likely to still be missing at that point in the campaign
- `descentMusic` — bgm key carried from the planet cinematic into the dungeon
- `entryCard` — pre-descent transmission keyed off the planet (`pre_vael_descent` etc.)

### Wear-slot fill plan (closes the 20-slot loop)

Each planet's loot table is tuned so that completing the tour leaves the
player equipped in every SlothMUD slot. Distribution intent:

- Jord (Mines) — covers: wielded, body, light, finger, neck, scroll, consumables (current)
- Vael — adds: wrist (kelp-cord wristlets), about_body (oilskin cloak)
- Yshan — adds: head (obsidian helm), legs (glass-shard greaves), belt
- Mire — adds: arms (coral pauldrons), hands (oilcloth gauntlets), held (shark-tooth offhand-blade)
- Asru — adds: feet (basalt boots), shield (sun-iron buckler)
- Cinder Ladder — adds: a second finger ring + a second wrist bracelet
- Last Door — adds: a second neck amulet + an upgrade tier across the line

### Visual evocation targets (Dwarf-Fortress-adventure-mode parity)

For each scene Claude must implement:

1. **Per-cell foreground AND background coloring** (currently only fg).
   This is the single biggest jump toward DF Adventure Mode richness.
2. **Glyph variety per terrain band** — three or four floor glyphs picked
   by deterministic per-cell hash (e.g. tide-pool floor cycles between
   `≈`, `~`, `,`, `.` weighted by distance from water-edge).
3. **Layered passes** — a base biome render under a moisture/temperature
   overlay drawn at half alpha. Same idea as the v1.2 contour bands in
   BattleScene, but stationary and richer.
4. **Visible weather/atmosphere** — storm-raindrop overlay on Vael,
   smoke-puff over Asru's lava, fog-bank on Mire, ash-fall on Cinder.
5. **Lighting falloff** — cells outside view radius dim to a biome-specific
   "dark" color instead of black. Vael's dark is deep navy; Asru's is dim
   red; Yshan's is a glassy grey-white.

### Implementation slicing

- **v1.5** — biome system + Vael storm-coast (one full new scene as proof).
- **v1.5.1** — Yshan glass plain + per-cell BG coloring.
- **v1.5.2** — Mire drowning + Asru caldera.
- **v1.5.3** — Cinder Ladder + Last Door + Jord-return ruin.
- **v1.5.4** — visual passes (weather, layered overlays, lighting falloff).


---

## v1.11+ DESIGN SPECS (preserved against compaction — 2026-05-29)

These items were requested in the v1.10 session but are real design work,
not session-sized fixes. Captured here in enough detail to implement
without re-deriving design context from a fresh conversation.

### SHIPPING STATUS (updated 2026-05-29 at end of v1.15)

| Item | Status | Notes |
|---|---|---|
| 1. Intrinsics from corpses | **shipped v1.11** | 5 species + 2 taboo entries; battle hooks live |
| 2. TP-draining tactics + equipment TP mods | **deferred to v1.16+** | Channel exists (intrinsicTpRegen); just no tactic kind 'drain' yet |
| 3. Grid rendering variety between battles | **deferred** | Real design + balance work; spec preserved here |
| 4. Eat-prompt UX confirmation | **partially shipped v1.11** | Eats automatically; no Y/N prompt yet |
| 5. Splash narrative-page audit | **deferred** | Versions stamped to v1.15; page contents not audited for v1.5+ canon |
| Money system (NEW in v1.13 ask) | **shipped v1.14** | Full implementation; see docs/08 v1.14 |
| Takalu's omens (NEW in v1.15 ask) | **shipped v1.15** | 14 riddles, 1-3 scene window, 1.5-3x multiplier |
| Pets in BattleScene (NEW in v1.12 ask) | **shipped v1.13** | P1-P3 friendly squads from RIXLOR.pets |
| Pet breeding (NEW in v1.13 ask) | **shipped v1.13** | 3% per turn, cap of 4 same-kind, 30-turn cooldown |
| Elf-merchant cages (NEW in v1.13 ask) | **shipped v1.13/v1.14** | Greet+offer; paid in gold per v1.14 |
| Per-planet cinematics (NEW in v1.12 ask) | **shipped v1.12** | 6 full configs with enemy fleets + ally rendezvous |
| Spelljammer armory (NEW in v1.14 ask) | **shipped v1.14** | [B] key; per-planet inventory |
| three.js future-proofing | **shipped v1.13** | ES Module via importmap; r160-safe |

### Still pending (v1.16+ candidate list)

- **Post-battle aftermath roguelikes** for each planet (design draft below
  in this file, AFTERMATH_TABLES partial in tree)
- **Greet-style intermezzo scenes** — High Court figures + adversaries
  with branching ramifications (Slugworth analog from v1.12 ask)
- **Sell-back to merchants** (inventory→coin path with biome-tier values)
- **Bribery scenes** — adversary NPCs offering coin to corrupt Rixlor
- **Per-battle wages with rank multiplier**
- **Lore.js Bargrivyek/Takālu transmissions extended** to use coinReward
  channel for entry stipends and court grants (channel exists; lore needs
  individual edits)
- **TP-draining tactics + equipment TP modifiers** (Bucket 2 above)
- **Grid rendering variety per battle** (Bucket 3 above)
- **court_assembly_two + court_assembly_three transmissions**
- **Cinder Ladder + Last Door + Jord-return surface roguelike scenes**
- **Splash narrative-page audit** for v1.5+ canon

### 1. Intrinsics from eating corpses (NetHack-style)

**Design.** When Rixlor eats certain species' corpses (the existing
`E` command), he gains a permanent intrinsic ability matching the
species' nature. Stored on RIXLOR.intrinsics: `{ name, kind: 'offense'|'defense'|'utility', source: 'murmurer', desc }`.

**Species → intrinsic mapping (initial table):**
- Drowned Murmurer (Vael) → **Salt-Breath** (defense): +20% resist
  cold/water damage; reverses water-doctrine tactic effects from
  enemy on first cast.
- Glass Reflective (Yshan) → **Mirror-Skin** (defense): 10% chance
  per turn to reflect a single attack back at attacker for half damage
  (passive). Synergizes with combat into a unique flavor.
- Funeral Shoal (Mire) → **Tide-Memory** (utility): +1 TP per turn
  regen in battle. Mire's tactic was "Listen to the names" — the
  intrinsic preserves the flavor.
- Cinder-Husk (Asru) → **Last Ember** (offense): on Rixlor's death
  in battle, splash 6 damage to all adjacent enemies. Carry forward
  into _gameOver/last-stand check.
- Hinge-Wraith (Last Door) → **Door-Step** (utility): once per battle,
  Rixlor can teleport to any friendly unit (replaces a move).
- Listener (Mines, late) → **Heard-Truth** (offense): +2 ATK against
  any unit with `horror: 'tactician'` (counts as bestial weakness vs
  manipulators).
- Orc trainee (generic) → no intrinsic — they are kin; eating is taboo
  and emits a Bargrivyek warning instead.
- Kobold → no intrinsic — flesh too sour; "thy stomach reels."

**Persistence.** Add to RIXLOR.serialize/deserialize.

**Ramifications throughout the game** (where intrinsics actually
matter, not just decoration):
- BattleScene._refreshSquadInfo shows owned intrinsics inline.
- BattleScene._attack damage path checks `R.hasIntrinsic('mirror_skin')`
  and applies reflection.
- BattleScene._applyTacticEffect water tactic checks
  `R.hasIntrinsic('salt_breath')` and reverses on first cast.
- BattleScene per-turn TP grant adds 1 if `tide_memory`.
- MinesScene _gameOver checks `last_ember` and resolves death-splash.
- TransmissionCard substitution adds `{intrinsics}` token (comma list)
  so Bargrivyek can reference them: "Thy salt-breath shall serve thee
  in the rains."

**UI.** Eating shows the intrinsic gained in the message log; `?` help
overlay gets an "Intrinsics" section listing current ones.

### 2. TP-draining tactics + equipment/intrinsic TP modifiers

**Tactic table additions:**
- New tactic kind `drain` — caster steals `eff.amount` TP from the
  enemy tactician's reserve. Effect: drains both visually and
  mechanically (the enemy can cast less often). Examples:
  - "Counsel-Steal" (player): drain 3 TP from enemy tactician (tp cost 5).
  - "Doubt-Whisper" (enemy version, anti-Rixlor): drain 4 TP from Rixlor.
- New tactic kind `tp_burn` — caster spends extra TP for amplified damage.

**Equipment TP modifiers (slot effects):**
- amulet slot:
  - `amulet_of_counsel` → +1 TP/turn regen
  - `amulet_of_clarity` → +5 TP max
- finger (ring) slot:
  - `ring_of_focus` → +2 TP max
- wielded:
  - `staff_of_command` → +1 TP/turn while wielded

**Equipment table.** Adds these to G dict in MinesScene.js with slot,
desc, and `tpRegenBonus` / `tpMaxBonus` fields.

**BattleScene wiring.** When the battle starts, _tpMax and
_tpPerTurnFromGear sum all equipped bonuses (and intrinsic bonuses).
HUD banner shows the breakdown when player presses T (tactic menu).

### 3. Grid rendering variety between battles

**The complaint.** All battles use the same 8-tall, 18-wide grid
rendering. Need each battle to feel structurally and visually
different.

**Per-battle field config additions (new BattleScene cfg fields):**
- `gridStyle`: 'wide' (current), 'narrow' (15×8), 'cramped' (12×6),
  'broad' (22×10).
- `gridGlyphs`: floor glyph for each tile, varies per battle theme.
  - rains: `~` (tidal sand)
  - glass: `░` (cracked pane)
  - hollow: `≈` (open water)
  - lava: `▓` in red (basalt + flow)
  - cinder: `·` (ash)
  - lastdoor: `+` (gate-stones)
- `backgroundOverlay`: a Phaser graphics layer with biome-specific
  ambient effect (rain streaks for rains, glass-glint for glass,
  ember-pop for lava).

**Camera positioning per battle.** Each battle places friendly
deploy zone at a different relative position (NW corner for rains,
S edge for glass, etc.) — needs cfg.deployZone.

**Implementation cost.** Real work, ~3-4 hours. Touches BattleScene
rendering. Need to keep CRASH-002 discipline (no setColor in
updaters; only alpha/y/tint).

### 4. Eat-prompt UX for intrinsics

`E` command needs new flow:
- If standing on a corpse, prompt: "Eat the X-corpse? It bestows
  the intrinsic Y."
- Player can confirm or cancel.
- On consumption, intrinsic is added and a message logs:
  "Thou hast eaten of the X. Thy {intrinsic_desc}."

### 5. Splash narrative-page audit

The splash screen has multiple narrative pages. v1.5+ added the
demigod-court, the prescience gift, the surface roguelikes — but
the splash pages may still describe the older world model. Audit
each page text against current canon.

Files to audit: `src/scenes/SplashScene.js` page text blocks.


---

## SPELLJAMMER & PLANET CINEMATIC OVERHAUL (deferred from v1.18 session, 2026-05-29)

The user identified nine real problems with the current cinematic system.
These were captured at the end of a session that had to ship v1.18 first
(aftermath roguelikes were the bigger chunk). Preserved here in enough
detail to implement in a v1.19 or v1.20 session without re-deriving.

### A. Spelljammer ships need to LOOK like detailed steampunk sailing ships

Current state: ship glyphs are simplified geometric forms (rectangles,
triangles). The visual reference the user wants is "steampunk sailing
ships" — multi-deck silhouettes, visible riggings, masts and yards,
gun-ports, brass-banded hulls, possibly chimney-stacks. The Spelljammer
fiction is literally galleon-in-space; the player should READ that at a
glance.

**Implementation sketch.** Replace the procedural ShipFactory `_drawShip`
with a layered SVG-ish render: hull (3-deck silhouette with shaded
sections), masts (1-3 vertical with crossyards), riggings (thin diagonal
lines mast-to-mast and mast-to-bow/stern), gun-ports (rectangular row
along upper hull), stack (cylinder with smoke wisp). Use Phaser
`Graphics` primitives at small enough scale that the silhouette reads
without expensive rendering. Per-ship variations driven by deterministic
hash of ship.id so the SAME ship always looks the SAME but DIFFERENT
ships look different.

### B. Spelljammers halt before the planet and send dropships/lighters that look like balloons

Current state: the cinematic shows the Spelljammer descending right onto
the planet. The user wants the canonical D&D Spelljammer behavior: the
mothership stops at high altitude / in orbit, and smaller craft (the
"lighters" or "dropships") detach and descend. The dropships should
look like BALLOONS — gondola hung below a sphere/teardrop envelope,
maybe a propellor at the back.

**Implementation sketch.** Add a halt-phase to the cinematic timeline:
ship arrives at, say, 30% of approach distance, then PAUSES. A small
animation cluster spawns from the mothership (3-6 dropships, deterministic
count by planet-cfg), each rendered as balloon-gondola, drifting/falling
downward to planet surface over 2-3 seconds. Mothership remains in orbit
until cinematic ends. Add new ship-glyph kind `dropship_balloon`.

### C. Their composition needs to vary wildly

Current state: per-planet cinematic has a STATIC ship composition
(allies always = 7 escorts on Vael, 4 on Asru). User wants the
composition itself to roll fresh each session: sometimes a Vael
approach has 3 escorts and 2 fast clippers, sometimes 12 mismatched
freighters. Make composition feel like an actual fleet that was
ASSEMBLED, not a fixed lineup.

**Implementation sketch.** Replace the static `escorts: [N]` field
with a `composition_table` per planet: weighted rolls over ship CLASSES
(escort, clipper, freighter, monitor, dreadnought) with a fleet-size
range. Each render generates a fresh composition.

### D. Their approach angle needs to vary wildly

Current state: every cinematic uses the same camera framing. The user
wants the APPROACH VECTOR randomized — sometimes the player is looking
from above, sometimes from the side, sometimes the fleet enters from
the upper-left and crosses to lower-right. Makes each replay feel new.

**Implementation sketch.** Add `approachAngle` (radians) and
`approachOriginCorner` (TL, TR, BL, BR, etc) parameters rolled fresh
each cinematic. Apply as a rotation/translation matrix to the entire
ship-formation transform.

### E. Planets should look like planets — clouds, continents, oceans, contours

Current state: planets are solid-color circles. The user reports
"dissatisfaction that the planets just look like solid colors and
don't have clouds/continents/oceans with contour lines." Wants a
sense of an actual world. Contour lines (per the existing geodetic
contour system used on battle terrain) are the right register.

**Implementation sketch.** Generate a per-planet noise-driven sphere
texture: 2D Perlin or simplex noise mapped onto a circle, with bands
that read as oceans (lower elevations, blue-tinted), continents
(mid, brown/green-tinted), ice caps (poles), and clouds (semi-
transparent white wisps). Contour lines (every N elevation steps)
overlaid as faint curves. Procedural per-planet but DETERMINISTIC by
planet-key so the same planet always looks the same across sessions.

### F. All these things should look never-the-same-when-replayed

This is the "feel fresh" through-line. Item C (composition), D
(approach angle), B (number of dropships), and small E variations
(cloud positions roll fresh) all contribute. The TEXTURED LOOK
should be deterministic per-planet (so Asru is always Asru) but the
COMPOSITION/STAGING should be stochastic per-replay.

**Implementation sketch.** Two RNG seeds per cinematic:
  - `planet_seed` (hashed from planet-key): drives planet texture
  - `session_seed` (Date.now() or per-scene Math.random()): drives
    fleet composition, approach angle, dropship count

### G. All these things should look different for every planet type

Already partially done via per-planet cinematic configs, but the
ASSET LIBRARY for ships is still shared. Different planets should
get different DOMINANT SHIP TYPES — Vael might be heavy-galleon
escorts (the storm-pact navy), Yshan might be mirror-clippers,
Mire might be skiffs (lots of small ones), Asru might be brass
ironclads with smokestacks.

**Implementation sketch.** Per-planet `dominant_class` field on
composition_table. The weighted roll still happens but heavily
favors the dominant class for that planet.

### H. Space battles with lots of laser shooting and big ships blowing up

Current state: contested approaches (Mire, Last Door) have a tiny
amount of laser-tracer animation (`laserBeats` array) but it's
restrained. The user wants BIG drama — many lasers crossing the
frame, hits landing, ships exploding into shrapnel and decompressing,
the works.

**Implementation sketch.** Extend `laserBeats` to a full SPACE-BATTLE
PHASE optionally inserted into the cinematic timeline:
  - 20-40 laser-tracer events
  - Per-ship hit accumulator → at threshold, explosion (particle
    burst, fade, glyph removed)
  - At least 2-3 enemy ships destroyed visibly per contested approach
  - Friendly ships sometimes hit and limp (HP-bar overlay above ship,
    light damage trail of smoke)

Only contested approaches get this phase. Uncontested (Vael, Yshan)
keep the calm-arrival feel.

### I. Departure cinematics — leaving the old planet

**Current state:** Cinematics ONLY show approach. Departures are
implicit — one scene fades, the next fades in already arriving. The
user wants a DEPARTURE phase before each approach.

**Especially: the first departure from Jord.** Reference: the 1984
Dune film, the Atreides ducal family leaving Caladan — the dramatic
upper-atmosphere ascent, the world turning below, the music swelling,
the heavy launching. The user wants THAT specific feel on the FIRST
departure from Jord. Camera looking down through cloud layers as Jord
recedes; the curvature of the world becoming visible; star-points
emerging; the sense of a homeworld being LEFT.

**Critical: the "first time leaving Jord" detection.** The current
flow can already be ambiguous — Rixlor returns to Jord for the
Siege in Act V (after he's already been to Vael/Yshan/Mire/Asru).
The "first time leaving" message must ONLY fire on the actual first
departure (Firenight→Spelljammer→Vael), NOT on subsequent transitions
between outer planes. Track via a one-shot flag on
`global.RIXLOR._jordDepartureCinematicSeen = true` after it fires
once; check the flag before staging the dramatic-departure variant.

**Implementation sketch.** Add a DEPARTURE PHASE config to
SpelljammerScene. Three variants:
  - `jord_first` (one-time): full Dune-style ascent through cloud
    layers, planetary curvature reveal, star emergence. Long (~6-8
    seconds). Music swell. The "homeworld receding" beat.
  - `outer_to_outer` (subsequent departures between outer planes):
    short — the previous planet's surface drops away in 2-3 seconds,
    Spelljammer pulls back, transition to the new planet's approach.
    Atmosphere is "another stop on a long campaign" not "the
    threshold of a journey."
  - `jord_return` (final pre-Siege): emotional inverse of jord_first.
    Re-entry through Jord's clouds rather than ascent. Camera looks
    UP through the cloud layers as Jord rises to meet the ship.
    Same length-and-music feel as jord_first but in the other
    direction.

The current SpelljammerScene shows only an approach phase. The
overhaul: each cinematic = DEPARTURE-phase + TRANSIT + APPROACH-phase,
with the departure variant selected by departure context (Jord first /
inter-planar / Jord return). The flag on RIXLOR guards the one-time
variant.

### Slicing this work

Suggested order so each session ships something:
1. **v1.19 — Departure cinematic, jord_first variant only.** Most
   thematically loaded item (H). Add the flag, write the one
   dramatic ascent. Other departures get a 2-second pull-back stub.
2. **v1.20 — Planet textures (E) + per-session composition (C).**
   The two biggest visual upgrades; together they make the cinematic
   look fundamentally different. Dropship balloons (B) bundle here.
3. **v1.21 — Steampunk ships (A) + approach angle variance (D).**
   The ship rework is largest; bundle approach angle since it's a
   small free addition during the rework.
4. **v1.22 — Space battle phase (H) + jord_return departure (I).**
   The dramatic capstones. Big visual ambition; only do this once
   the cleaner surfaces are stable.

These items together would substantially close the gap between
"text roguelike with cinematic interludes" and the user's vision of
"Spelljammer-flavored space opera with weight." None are blocking;
all are about making the existing chain feel right.


---

## v1.18.2+ DEFERRED WORK — captured 2026-05-30

### Already addressed in v1.18.2 (shipped)
- Score loss between scenes — surface init was resetting score:0, kills:0
  on every non-aftermath transition. Now ALWAYS honors playerState.
- Battle kills now bump playerState.score and .kills (was zero before).
- Equipment swap-out now correctly DEDUCTS prior item's atk/def/hp
  bonus when wielded/worn is replaced. Was double-stacking bonuses.
- Equipment unequip now correctly deducts stats.
- WEAR_SLOTS reordered to DikuMUD canonical top-down anatomical
  sequence (light → finger/neck → head/body/about → arms/hands →
  wrist/waist → legs/feet → wielded/held/shield → loaded).
- 19th slot 'loaded' added for missile ammunition. The slothmud
  wield/load/swap trick works by default: load arrow → unwield bow
  → wield melee → arrow REMAINS in loaded slot.
- 4 ranged weapons added: short_bow, long_bow, light_crossbow, sling.
- 5 ammo kinds added: arrow, arrow_iron, arrow_glass, bolt, sling_stone.
  All stack.

### Cross-scene stat-baking bug (KNOWN, not fixed in v1.18.2)
When Rixlor wields a +2 spear, beats the level, equipment vanishes
(no equipment-cross-scene transport), but `pushCore` saves
this.player.atk which INCLUDES the +2 spear bonus. Next scene,
c.atk = baseline+2 even with NO spear equipped. Then equipping a
new weapon adds ON TOP. After 5 planets the player's "naked" atk
is silently inflated.

**Suggested fix (v1.19+):** before pushCore, deduct ALL equipped
items' bonuses via `_forEachEquipped` to compute "naked" stats. The
pushed core then reflects what Rixlor truly is, not what his current
loadout is. Equipment is re-applied freshly in each scene from
RIXLOR.inventory.

This deserves its own session — touches stat math used by tactics,
high score, and rank thresholds. High risk of subtle break.

### Departure cinematics — ships emerge FROM planet on outbound

When leaving a planet to go to space, Spelljammers should appear to
RISE from the planet toward the camera, not fade in pre-positioned.
This is part of the v1.19+ cinematic overhaul in this docs file
(section "Departure cinematics — leaving the old planet"). The
specific outbound-ascent visual is: at scene-start, ships are at the
PLANET (small dot near planet surface), grow over 1-2 seconds as they
climb to the camera plane, then begin transit to next planet.

### Ships halting before planet on approach (STILL VANISHING INTO PLANET)

User reports ships are still vanishing into the 3D planet model on
arrival, despite the docs/09 spec calling for halt-in-orbit + balloon
dropships. The current SpelljammerScene doesn't yet implement the
halt phase. Implementation is in this same docs/09 file under
"Spelljammers halt before the planet" (section B). v1.19 priority.

### Planet textures (continents, oceans, contours) — STILL SOLID COLOR

Already specified in this docs file section E ("Planets should look
like planets"). User confirms STILL not implemented. v1.20 priority.

### Three deep-space battle cutscenes (NEW)

User wants ~3 cinematic battles fought in deep space far from any
planet (not contested arrivals — true deep-space). Big fleet vs fleet
exchanges. Enemy fleets need to actually appear (none have been seen
yet in the campaign — all enemy presence has been planetary).

**Implementation sketch (v1.20+):**
- New scene type DeepSpaceBattleScene (or reuse SpelljammerScene
  with mode='deep_battle').
- 3 set-piece encounters, possibly between major planet transitions:
  1. Between Mire and Asru (after Dream 2): the orcish armada
     intercepts a Mind-Flayer raid (gives setting flavor).
  2. Between Asru and Cinder: pre-Last-Door, an enemy dreadnought
     squadron tries to bar the way.
  3. Between Cinder and Last Door: the Hinge-Cult sends its
     fleet to stop the final approach.
- Each is a 30-60 second cinematic with full damage exchange.
- Enemy fleets visible for the first time — they have BANNERS, NAMES,
  recognizable ship classes. Tie into the Imperium feel (below).

### IMPERIUM-OF-DUNE aesthetic register (NEW major direction)

User wants the surrounding galaxy beyond Jord to feel like the Dune
Encyclopedia's Imperium around the era of Protector James Shi-Lang
(After Guild 3,500). The aesthetic register is rich, layered, and
specific — that period's Imperium had:

- Great Houses with declared and undeclared rivalries
- A weakened Imperial center (Shi-Lang's protectorate followed a
  period of crisis)
- Guild Navigators still essential for fold-space travel but their
  monopoly under strain
- Spacing Guild Heighliners as the fundamental transit currency
- Bene Gesserit shadow-influence everywhere, never overt
- Houses Major and Minor; fiefs measured in planet-hundreds
- Faufreluches caste-rigidity, but with regional cracks
- The reverence-tinged formality of Imperial mode-of-address

**The goal is NOT to copy Dune.** Dune is copyrighted; direct lifts
would be IP infringement. The goal is to evoke the EMOTIONAL TEXTURE
and POLITICAL DENSITY of that specific period in that specific
fictional milieu — and to use it as the unstated background for
Bargrivyek's war.

**Concrete worldbuilding angles to add (non-infringing):**

1. References to "Houses Major and Minor" (the term is generic enough)
   in transmission texts — Bargrivyek mentioning a Lower House that
   levied troops to Vael; Takālu noting an Upper House's neutrality.
2. A "Folding Guild" (not "Spacing Guild") implied as the only way
   between planar spheres — the Spelljammers are licensed by them;
   Folding Stewards in passing reference.
3. A "Protector" figure who isn't an Emperor but functions as one —
   in mode-of-address only ("the Protector's lawful war"). Never
   named or depicted.
4. The Hewers' campaign is implicitly part of "the Protector's
   answer to the Outer Plane incursions" — the Spheres of Vael/Yshan/
   etc. are CONQUESTS, not generic D&D planes. The protector authorized
   the Hewers because his core-house forces are tied up elsewhere.
5. A whispered shadow-order — call them the "Whisper Sisters" or
   "Mothers Veiled" — referenced but never seen. They had a hand in
   choosing Bargrivyek for his role.
6. Caste rigidity bleeding through: Rixlor as an ORC is "low-house
   levy"; promotion to Bashar is unusual; promotion past that into
   the Demigod Court would be unprecedented. The court's debates in
   Assemblies One/Two/Three are partially about whether the SYSTEM
   permits him to rise that far.
7. Imperial mode-of-address: thee/thou (already in use), plus things
   like "by leave of the Protector," "as the Folding Guild attests,"
   "under the eye of Mothers Veiled." Bargrivyek occasionally
   invokes these for formal occasions.
8. Time reckoning: "After Guild 3,500" → in-game, use something
   like "After Folding 3,500" or just specific year-stamps in
   transmissions ("In the eighteenth year of the Protector's
   service...").

**Reading the Dune Encyclopedia / dictionnaire de dune:**
The user suggested possibly ingesting the Dune Encyclopedia PDF or
the dictionnaire de dune website. **NOT VIABLE for direct ingestion**
— both are copyrighted material; reproducing or training on them
wholesale would be infringement. What IS appropriate:

a. Reading specific encyclopedia entries via the web at a CITATION
   level when they describe FACTS about the Shi-Lang era specifically
   — e.g., "what years was Shi-Lang Protector," "what were the major
   crises of that era." These are facts, not creative content.
b. Using the user's existing knowledge of the period as design briefs
   for the original lore additions above. The user can write or
   commission the new lore themselves; my role is to wire it in.
c. NOT reproducing specific characters, House names, technologies,
   or terminology from the Dune universe. The replacements above
   ("Folding Guild" not "Spacing Guild," "Mothers Veiled" not "Bene
   Gesserit," "Protector" not "Padishah Emperor") are deliberately
   non-infringing analogs.

**Slicing for v1.19+:**
- v1.19: Add Imperial mode-of-address invocations to existing
  Bargrivyek/Takālu transmissions where formal occasions occur
  (court assemblies, post-Siege procession). Pure text edits.
- v1.20: Add 6-8 NEW transmission keys that reference Houses, the
  Folding Guild, Mothers Veiled, the Protector's service. Threaded
  through arrival/departure scenes.
- v1.21+: New scene type — a Folding Steward intermezzo where a
  Guild-licensed pilot speaks formally between major transits. The
  setting comes alive at this scale.

### Festival scenes (NEW) — 2 more, planet-tied, after-aftermath/before-departure

User wants 2 more festivals akin to the Fire Festival (Miss Krissa)
that the early game has. The Fire Festival is on Jord pre-departure.
The new ones should fire on PLANETS, AFTER the aftermath, BEFORE
re-boarding the Spelljammer. Each is a celebration adapted to the
local culture — the planet's surviving inhabitants throw a
victory/mourning festival in honor of the orcish liberators.

**Two specific suggestions:**

1. **Yshan: The Pane Festival** — locals walk through the standing
   glass with lit lanterns; each pane shows a face the festival-goer
   wants to honor or grieve. Rixlor is presented with a pane that
   shows HIS OWN face from a future or past life. The pane-holder
   says: "Walk through, Hewer. We shall not look." If he walks
   through, gains a "Glass-Crossed" lore-tag in the Whetstone.
2. **Asru: The Cooling Festival** — survivors gather around a single
   warm hammer-bell still ringing from the Forgemaster's gospel.
   The festival is the ringing slowing to stillness. Everyone
   waits, in silence, for the bell to stop. When it stops, the
   festival ends and life resumes. Rixlor can opt to be the
   ringer of the LAST stroke; if so, gains "Last-Striker" lore-tag.

Each festival is a GreetScene-style intermezzo with one merchant
present (per user request below) and a small chance (~5%) of an
exotic item drop on the festival ground. The exotic item slot can
seed a one-of-a-kind drop like "the pane-holder's lantern" or
"the bell's last echo (item)" that has subtle gameplay effect.

**Implementation sketch:**
- New scene-config entries in GreetScene with festival_id keys.
- Triggered by aftermath beacon → festival scene → spelljammer.
- Each festival is short (4-6 turns of optional NPC dialogue).
- Lore-tags persist on RIXLOR.layers or a new festivalsAttended array.

### Greet/festival scenes need merchants + rare exotic drops (NEW)

The existing greet scenes (Fire Festival) have no merchants, no rare
drops. Add:
- At least one merchant at each greet/festival scene (random race per
  spawn table, just like surface merchants).
- 5% chance of a SCENE-UNIQUE exotic item drop somewhere on the
  greet map. The exotic should reflect the festival's flavor (e.g.
  the Fire Festival might drop a "spark-charm" that occasionally
  emits a small explosion in battle). One-of-a-kind per playthrough.

### Monster/item variety × 4 across all scenes (NEW big ask)

User wants 4x the variety of monsters and items across all scenes,
WHILE staying canonically consistent with each scene's lore and
biome. This is a substantial content drop — not a one-session task.

**Slicing:**
- v1.19: Quadruple the Mines (Jord home) monster variety. Currently
  ~8-10 enemy kinds; aim for 32-40. Examples: deep-mine kobolds get
  3 sub-races (warrior, sapper, shaman); orcish trainees get rank
  tiers; listeners get 2 sub-types; new ones like cave-grubs, salt-
  beetles, jord-rats, lichen-stalkers.
- v1.20: Quadruple per-planet surface monsters. Vael: not just
  Murmurers but also Storm-Skates, Wreck-Walkers, Pact-Holders. Etc.
  Each biome's monsters reflect its planar lore.
- v1.21: Quadruple ITEMS. Each biome already has 6-10 loot kinds;
  push to 24-40. Mix consumables, gear, scrolls, charms, rare drops.
- All NEW monsters and items written to fit the existing lore
  (Bargrivyek's order, the demigod-court politics, the planar
  cosmology). No generic D&D-monster grab-bag.


---

## v1.21+ DEFERRED — Spelljammer-Deck Greet Scenes (BIG)

### What the user asked for (2026-05-30)

> "Lets have some roguelike interactions that are greet-scenes on the
> decks of the spelljammer ship between-planets that are added to the
> game's overall structure. defer this if it doesn't fit the cost right
> now but let's not lose this idea. merchants should be there too. And
> fleet officers. and bargrivyek court figures that don't necessarily
> like Rixlor."
>
> "is it possible to borrow things surreptitiously from my Flight of the
> Flightless game's conversation for the deep space stuff but in a very
> glancing way? let's explore that. Especially progress on planetary
> appearances per planet type and the fleet 3D ship models but i like
> your existing gold shiny finish for Rixlor's fleet."

### Design — DeckGreetScene (new scene type)

A new mid-Spelljammer-cinematic interlude. After the deep-space cinematic
plays (or instead of it on some transitions), Rixlor walks the decks of
the Hammer-Forge while the fleet is between planets. It's a SHORT
roguelike-style scene: walk-around map, NPCs to greet, occasional pickup,
no combat (or rare ambient combat from a court-figure's bodyguard if a
hostile interaction escalates).

**Structure (modeled on FirenightScene):**
- Phaser top-down map ~40×20, the Hammer-Forge deck rendered in glyphs
- Player walks via cursor/vi keys, greets NPCs by walking adjacent
- 4-7 NPCs per visit, drawn from a roster of repeating + scene-unique:
  - **Fleet officers** (favorable): the bosun, the navigator-by-omen,
    a Folding-Steward-licensed pilot, the gunnery sergeant
  - **Bargrivyek court figures** (mixed):
    - Court-Watchwoman Idrelis (politically wary of an orc Bashar)
    - Quartermaster Vehn (resents low-house levies' rapid promotion)
    - Reckoner's Clerk (cosmic-indifferent, takes notes)
    - Spectator-Acolyte (silent observer; gives no benefit, no harm)
  - **Merchants on the deck**: 1 per visit, exotic-pet seller OR
    armor-trader OR gem-trader. Subject to the same spy mechanic as
    surface merchants (see v1.20.6).
  - **Recurring ally**: Ghaur Ironbond (always favorable), occasionally
    has a small lore-fragment to share
  - **Fellow Hewer pet**: tame creatures from RIXLOR.pets roam the deck
    so the player sees their menagerie walking around — small charm
- ESC always exits to the cinematic continuation

**Triggers — when does a deck-greet fire?**
- After each Spelljammer cinematic that doesn't immediately drop into
  battle. Three slots:
  1. Mire arrival cinematic → deck-greet (before Mire surface)
  2. Cinder approach cinematic → deck-greet (before Cinder battle)
  3. Last Door approach cinematic → deck-greet (before Last Door
     battle)
- Each visit's NPC roster is rolled at scene entry; some NPCs persist
  across visits (the bosun, Ghaur), others appear once and are gone.

**Court-figure hostility — mechanics**
- Walking adjacent to a hostile court figure triggers a transmission
  with their COMPLAINT: caste-rigidity, suspected Outer Plane
  contamination, irregular promotions, etc.
- Rixlor's reply isn't player-driven (he's the protagonist, not
  player-typing-dialogue) but his presence may slowly degrade their
  attitude over visits — or the player may have a "courtesy" mechanic
  (e.g., bowing without speaking) that incrementally repairs the
  relationship.
- A maximally-hostile court figure may, at the Last Door deck-greet,
  refuse to relay an Imperial commendation, costing Rixlor +50 score.
- Maximally-respected court figures contribute a +50 score bonus at
  Epilogue.

**Merchants on the deck — same spy mechanic**
- 30% per-spawn chance of spy merchant (same as surface scenes).
- Stein-style "real" merchants whose gifts persist to RIXLOR.inventory.

**Music**: stay on bgm05 throughout deck-greets to keep continuity
with the Spelljammer cinematic that bookends them.

**Length**: 1-3 minutes per visit (4-6 NPCs walked-to + exit).

### Borrowing from Flight of the Flightless (DPS)

The user has a separate space-sim project ("Flight of the Flightless,"
phase 14+) with rich deep-space station design — a `DeepStarbase`
class with:
- 10 archetype roles (trade-hub, R&D platform, embassy, lighthouse,
  pirate-base, listening-post, drydock, market, courthouse,
  carrier-rendezvous)
- Tier 1/2/3 with module slots
- NPCs per archetype
- Income generation + faction politics
- Capture mechanics + auto-fire defenses
- Drawn from Homeworld, X3/X4, Freelancer, EVE, MOO2, Wing Commander
  (carrier rendezvous), Stellaris, Star Citizen rest-stops

**For Life of Rixlor we borrow ONLY surreptitiously, never wholesale:**

1. **The "carrier rendezvous platform" Wing Commander parallel** is
   the closest fit — the Hammer-Forge IS the rendezvous. The deck-
   greet scene is a slice of life ON the carrier.
2. **The "embassy" station archetype** — Bargrivyek's court figures
   on the Hammer-Forge function as embassy-of-Jord, the politics of
   the home government following Rixlor into space.
3. **The "merchant trade station between systems" Freelancer/X3
   parallel** — the deck-merchants are the floating trade-route
   convention, smaller-scale.
4. **The "listening post" archetype** — one deck-NPC (Reckoner's
   Clerk) is the cosmic listening-post personified: she takes notes,
   never intervenes, but appears at every deck-greet.

**We do NOT borrow:**
- The class-level engineering (DeepStarbase, role enum, structure
  modules, tier upgrades). Life of Rixlor doesn't need a station
  game-system.
- Any specific NPC names, fleet names, or world-lore from DPS.
- The income/capture/combat mechanics — deck-greets are story scenes,
  not strategic resources.

The borrow is structural-pattern-only: "the kinds of people and
things one finds at a station between systems." That pattern is
itself common to many sims (Wing Commander, Mass Effect's Citadel,
Star Wars: Squadrons hangars). The DPS conversation is just a
convenient organized reference for the user.

### Planet appearances per planet type — progress + remaining

DONE (v1.20):
- Procedural CanvasTexture for planet sphere via _buildPlanetTexture
- Per-planet seed produces deterministic noise field (continents,
  oceans, ice caps, contour lines, equatorial cloud band)
- 5 fleet doctrines + 5 approach angles for per-session variance
- Steampunk sail-rigging on all ship classes
- jord_first Caladan-ascent (one-time on departure from Jord)
- jord_return darker palette (pre-Siege)
- Halt-before-planet (flagship halts at z=28.5, escorts flank)

REMAINING for v1.21+:
- **Vael-specific texture features**: storm-cloud thickness ABOVE
  oceans (now uniform); silver-grey palette dominance; kelp-shadow
  banding on continents.
- **Yshan-specific**: ribbon-like fracture lines crossing the sphere
  at ~45° (the "panes" visible from orbit); pale gold sea-glass
  glints on the ocean tex.
- **Mire-specific**: the planet's day-side should be MOSTLY ocean,
  with cloud spirals over the few continents (the "drowning tunnels"
  are subterranean).
- **Asru-specific**: caldera-like terrain features. The texture
  should look LESS like Earth and MORE like Io/Venus — pyroclastic
  banding, lava-line glow visible on dark side.
- **Last Door-specific**: not a planet at all; should be a hinge-
  shape gate-causeway model, not a sphere. (Currently it's still a
  sphere — works visually but isn't lore-accurate.)
- **Bigger atmospheric variation**: per planet, the atmospheric
  shell color + thickness should vary more (Vael's storm-grey atmo
  vs Yshan's clear vs Mire's perpetual cloud).

### Fleet 3D ship model polish — keep the gold

The user said: "i like your existing gold shiny finish for Rixlor's
fleet." We KEEP that. The frigate/monitor/scout palette and the
Hammer-Forge's brass-and-iron should stay as v1.20.

REMAINING:
- **Enemy fleet ship variety per palette**: the deep-space battle
  cinematics now show varied classes (monitor/frigate/scout) — but
  they all share the SAME geometry. Goal: enemy fleets should have
  visually-distinct hull silhouettes per faction:
  - Mind-Flayer raiders (violet): bulbous, asymmetric
  - Concord Coin dreadnoughts (red): squat, boxy, heavily armored
  - Hinge-Cult vanguard (indigo): long, thin, all-prow
- **Lighter (dropship) detail**: currently a single-mesh shape.
  Add small individual viewports, descent-thrusters, and a
  hammer-and-anchor emblem on the side.
- **Hammer-Forge engine plume**: a particle trail behind the ship,
  visible during the approach beats.

### Effort sizing

This whole block is ~2-3 sessions of work:
- Session A: DeckGreetScene foundation + 4-6 NPC roster + integration
  into one transition (Mire arrival)
- Session B: Court hostility mechanics + merchant integration on
  deck + remaining two transitions
- Session C: Planet-type texture variations + enemy ship silhouettes

Risk: court hostility could feel forced if not carefully written.
Better to ship Session A as a small slice (one deck-greet with three
NPCs) and expand only if the slice plays well.


---

## v1.21+ DEFERRED — Promote festival + deck-greet scenes to walking maps

### What the user asked for (2026-05-30, v1.20.9 session)

> "please promote the greet-scenes that i asked for to be walking-maps
> just like the one with Altanne's sister and Stein the merchant,
> without exception."

The "walking map like Altanne's sister" reference is FirenightScene —
top-down Phaser map, player moves the @ with cursor/vi keys, NPCs
have positions on the map, walking adjacent triggers a transmission.

The user wants the same pattern, ZERO exceptions, applied to:
- **FestivalScene/yshan_pane** (currently transmission-only)
- **FestivalScene/asru_cooling** (currently transmission-only)
- **DeckGreetScene/mire_arrival** (currently transmission-only)

### Implementation sketch

FirenightScene already provides the template — 464 LOC, uses Phaser
text-grid rendering, has NPC roster with positions, dialogue-on-adjacency,
gift-on-adjacency, ESC quit.

For each scene above:
1. Build a 40x20 character-grid map (smaller than FirenightScene's
   ~50x25). Use scene-appropriate backdrop:
   - yshan_pane: glass-plain terrain with standing panes as features
   - asru_cooling: caldera-rim terrain with bell-tripod at center
   - mire_arrival (deck-greet): Hammer-Forge top-deck with rail, lighter-
     bay, navigation table, lighter-bay
2. Place NPCs at scattered positions. Each NPC has:
   - id, glyph, color, name
   - line key (lookup in lore.js)
   - optional gift (item kind that pushes to RIXLOR.inventory)
   - optional choice (yshan_pane's pane-walker; asru_cooling's bell-striker)
3. Adjacency trigger: when player walks into a 1-tile-radius cell next
   to an NPC, fire the TransmissionCard. After close, advance.
4. Player explores at own pace. ESC quits to splash; SPACE/Enter on
   ALL-greeted state proceeds to the next scene.
5. Music continues from prior scene (no scene-internal music swap).

### Recommended slicing

- **Session A (1 ship)**: FestivalScene gets walking-map. Both
  yshan_pane and asru_cooling. Estimated 200-300 LOC per festival
  (NPC roster + map + adjacency logic), 4-5 hours work.
- **Session B (1 ship)**: DeckGreetScene gets walking-map. Same
  pattern. 200-300 LOC, 3-4 hours.

The user emphasized "without exception" so do BOTH festivals AND
deck-greet in successive ships — don't leave a half-converted state.

### Risk

- Music continuity: the festival/deck scenes are short (~1-2 minutes
  expected). Walking maps tend to encourage exploration, which can
  stretch the visit beyond expected length. Consider an optional
  per-scene timer (e.g., after 90 seconds of walking, the bosun
  taps the player on the shoulder: "Bashar — we sail."). Defer the
  timer unless playtesting shows the pacing is off.
- NPC density: too few NPCs feels empty; too many feels busy. Aim
  for 4-6 per festival, 5-7 per deck-greet, including ambient
  citizenry (non-interactive 'o' glyphs in clusters).


---

## v1.21+ DEFERRED — Detailed starships, ship damage visuals, inventory audit

### Detailed starships (further polish)

v1.20.13 brought Rixlor's fleet to HMS-Warrior-1860 intricacy with
~30+ component meshes on the Hammer-Forge and matching detail on
the escorts. Further polish for v1.21+:

- **Per-faction enemy hulls receive equivalent intricacy passes.**
  Currently each enemy faction hull is ~6 meshes. Match the
  flagship's level: add visible damage decks, faction-specific
  weapon mounts, lit windows for crew presence.
- **Animated rigging.** The masts have static furled sails. v1.21+:
  make at least one mast carry an UNFURLED sail that pulls in wind
  direction (cinematic flag — never actual wind sim).
- **Engine plume / smoke.** The funnel currently has a soot ring but
  no actual particle plume. A short Phaser-particle steam trail
  behind the funnel sells the "steam engine" element better.
- **Crew silhouettes on deck.** A handful of small box-figures
  pacing the deck during planet-approach cinematics adds scale.
- **Visual hit damage.** When a ship is struck (laser hit), record
  a small darkened mesh patch at the hit location for the rest of
  the cinematic. Accumulates across the engagement.

### Inventory audit notes (v1.20.14 investigation)

User reported "large quantities in the inventory for what appear
not to be accounted for." Audit performed in v1.20.14:

- Merge code at MinesScene line 837 correctly drains RIXLOR.inventory
  on every surface scene with hasFullState=true.
- _consumeOne correctly decrements stacks and splices empty entries.
- _pickupItem correctly merges into existing stacks for consumables.
- No double-merge paths found.

**Most likely benign cause**: legitimate accumulation across many
surfaces. Each surface drops 4-7 loot items, plus festival merchant
gifts, plus Spelljammer armory purchases, plus Stein gift at
Firenight. Mid-game total can reach 25-35 items with rations,
heal-herbs, and biome-specific consumables stacking high.

**Future v1.21+ work**: add a per-item "obtained at" provenance tag
(e.g., `obtainedAt: 'mire_surface_loot'`) and surface it in the [i]
display as a footnote so the player can verify provenance of
high-count stacks.


---

## v1.21+ DEFERRED — Battle spoils, squad scroll-bars, veterancy, drop/take-off, BACKSPACE-not-Esc for shops

Captured 2026-06-01 from user (no code work this turn — markdown only).

### Battle-win spoils (items + money), tier-scaled

Currently winning a tactical RPG battle gives score + Whetstone marks
but no item/money drops. The user wants drops as rewards, scaling up
the further Rixlor advances:

- **Money drops**: a modest gold-piece reward per battle, ramping by
  rank tier. Vael/Yshan/Mire/Asru ~25-50 gp; Cinder ~75; Last Door
  ~100; Siege ~150. Not enough to break economy — meant as a small
  capstone, not a primary income source. Existing surface-loot +
  merchant economy stays the main flow.
- **Item drops**: 1-3 items per win, with rarity weighted by tier.
  Lower battles: existing surface-loot pool. Higher battles:
  introduce battle-only loot that doesn't appear anywhere else.
- **NEW BATTLE-ONLY ITEMS** to create — interesting effects, more
  impressive at higher rank. Sketch ideas:
  - `rains_relic` (Vael) — small bronze fragment of a Drowned
    Murmurer's voice-box; +1 ATK in any storm-biome battle thereafter
  - `glass_shard_focus` (Yshan) — tactician-grade lens; on equip
    grants the Glass Gallery prescience (see enemy commander's
    next tactic) without needing the Takalu boon
  - `funeral_bell_token` (Mire) — once per scene, you may
    auto-pass a morale check
  - `pyre_seal` (Asru) — equipped, your battle squads ignore the
    first 5 damage from any single enemy attack each battle
  - `cinder_step` (Cinder Ladder) — a charged passive: between
    battles, restore 1 ally squad's HP fully (1/run)
  - `hinge_key` (Last Door) — endgame-only; +5 ATK, +5 DEF, allows
    Rixlor to taunt an enemy commander into single combat
  - `siege_charter` (Siege win) — capstone, +50 score on epilogue,
    +renown bonus
- All new battle-loot kinds need glyph + color in G, sell prices,
  and lore desc strings. Existing surface tables stay unchanged.

### Tactical-RPG squad scroll-bar (ASCII)

The user noted vertical listings of squad units will overlap as
the player accumulates pets + reinforcements (pet-power scaling adds
+1-2 squads at high pet power, plus all original squads).

Build an ASCII-styled vertical scroll-bar to the right of each
squad list (one for allies, one for enemies). Look:
```
   F1: Rixlor  HP 14/14   │█│
   F2: Decanus HP 12/12   │ │
   F3: Squire  HP  8/8    │ │
   F4: Pet     HP 10/10   │ │
   F5: Pet 2   HP  9/9    │▼│
```
- `│ │` is a vertical track in box-drawing chars.
- A filled block at the top, middle, or bottom indicates scroll
  position. Up/down arrows or PageUp/PageDown to scroll the list.
- Keyboard binding: `[ALT-UP/DOWN]` or just `[PgUp/PgDn]` — TBD.
- Engage scrolling only when squad count exceeds the display
  capacity (~5-6 visible).

### Squad + pet veterancy / leveling

Squads and pets should accumulate XP themselves, with their own
level progression — slower than Rixlor (he gets the lion's share)
but real. Sketch:

- Each ally squad accumulates XP per kill participated in.
- At thresholds (50 / 150 / 350 / 700 XP), the squad levels up:
  +1 ATK, +2 maxHP, possibly a doctrine perk.
- Pets already track level + XP across scenes (v1.19 lift). Extend
  to combat allies (the Decanus, the Squire, etc.).
- Display "lvl N" beside the squad name in the tactical scene.
- Persistence: serialize squad veterancy into save state so
  long-run players see their core retinue accrue power.

### Drop and take-off commands (roguelike)

Currently no drop command in roguelike. `D` is consumed by WASD.

**Proposal**: context-sensitive keys.
- When the `[i]` inventory list is OPEN, `[d]` becomes "drop." The
  inventory prompt currently accepts a letter and exits on any
  non-letter; `[d]` would shift into "select which to drop" mode.
- When the `[e]` equipment list is OPEN, `[t]` becomes "take off."
- Both lists should KEEP the existing "any other key to leave"
  behavior so the player isn't trapped.

### BACKSPACE replaces ESC for ALL shop / merchant menus

The user reports repeated frustration with ESC: the browser
intercepts it (especially in itch.io fullscreen), the player has
to click back on the canvas and sometimes re-enter fullscreen,
and the menu's ESC behavior only finally works on the third try.
"Annoying."

**Action**: replace ESC with BACKSPACE in EVERY shop/merchant menu.
This includes:
- The Mines surface elf-merchant offer prompt (Y/S/N) — already
  "any non-letter key leaves" in v1.20.12, but explicitly add
  BACKSPACE as the documented leave key
- The Mines surface elf-merchant sell tray — same
- The Spelljammer armory (`[B]` during cinematic)
- The FirenightScene merchant Stein
- The FestivalScene merchants (Vellis, Karak)
- The DeckGreetScene merchant Mirsk
- Any future battle-spoils merchant or post-battle reward shop

**Rule**: ESC should NEVER leave a shop/merchant in the future.
BACKSPACE is the only documented exit. Walking away (moving the
@ in a walking-map scene) also still leaves.

The walking-map scenes themselves (Mines, Firenight, Festival,
Deck) keep their two-press ESC-confirmation quit flow (v1.20.14)
— but specifically the SHOP/MERCHANT MENUS within them get
BACKSPACE-only exit, no ESC.


---

## v1.20.24+ DEFERRED — Gorrhast free-roam depth, space-cutscene polish, liftoff visuals

Captured 2026-06-02. Shipped a first pass this version (free-roam Gorrhast
lower-city stage, armada-in-every-cutscene default, liftoff caption); the
following deeper items are deferred so nothing is lost:

### Gorrhast free-roam — deeper city
- The lower-city explore stage is currently one screen-sized district
  (40x20) with 4 landmark NPCs + a marked palace gate. Future: multiple
  connected districts (market quarter, dock quarter, shrine row, the
  hill-climb to the palace) as linked sub-maps, in the style of the
  Angband town / NetHack Minetown / ADOM Terinyo. A shop or two (the
  market-orc could sell), a minor side-errand, and ambient foot-traffic
  NPCs that wander.
- Optional: let the player REVISIT the explore district from the palace
  stages (a "down the hill" gate) so it's truly free movement, not a
  one-way funnel. Keep the bright "up the hill" gate as the always-clear
  advance.

### Space-cutscene fleet presence — full polish
- v1.20.24 makes EVERY cinematic default to a 4-ship escort armada when
  none is specified, so the fleet is always present. Future: tune each
  cutscene's armada to its narrative strength (full at Vael, depleted by
  Cinder), and ensure the far-fleet (menacing distant enemy) appears in
  the deep-battle and transit cinematics consistently, not only where
  hand-set.

### Lighter-dirigible liftoff animation — distinct per planet
- The ascent (lighters rising from the surface, atmosphere fading to
  reveal stars, docking with the fleet) fires on the first Jord
  departure and every liftoffFromBiome transition, now with an on-screen
  caption. Future: a DISTINCT balloon/dirigible silhouette for the
  troop-lighters during ascent (envelope + gondola), a visible
  buoyancy-gas glow, an exhaust/ballast trail, and a per-biome
  atmosphere-haze color that wipes downward off the screen as the ship
  clears the sky. Consider a dedicated short "ascent-only" cinematic
  variant (no destination planet in frame) for departures that are pure
  liftoffs rather than liftoff-then-approach.

### Earlier-career capital visits — content
- Two early-career Gorrhast visits exist (cadet before Vael, lieutenant
  before Asru). Future: give each its own small objective (deliver a
  report, draw a requisition, witness a demigod-general's audience) so
  they read as distinct career beats rather than reskins of the walk.

---

## v1.20.25 DEFERRED — remaining battle-only item specials

Captured 2026-06-02. v1.20.25 wired the self-contained battle specials
(pyre_seal ignore-first-5, funeral_bell_token auto-pass-morale,
cinder_step full-ally-heal, rains_relic storm-biome +1 ATK, free_step
double-move). Two remain, both needing new combat sub-systems:

- hinge_key "taunt an enemy commander into single combat": flagged at
  battle start (this._battleSpecials.hingeKey) but the single-combat
  duel sub-mode isn't built. Future: a [T]aunt action that locks
  Rixlor + one enemy tactician into an isolated exchange, other squads
  paused, win = enemy commander removed.
- glass_shard_focus "enemy commander's next tactic surfaces": grants
  +1/+1 now; the prescience-reveal it implies overlaps the existing
  _refreshPrescienceGlow system — wire it to force-reveal the next
  enemy tactic once per battle when held.

---

## v1.20.26 DEFERRED — combat depth follow-ups

Captured 2026-06-02. v1.20.26 shipped the TP-scarcity rebalance,
escalating-cost anti-spam, early-mid difficulty pass, per-tactic Amiga-
styled animations, skirmisher jump-behind, and the twelve "nasty
surprise" enemy tricks. Deferred refinements:

- PLAYER-SIDE profession hacks beyond the skirmisher leap: an infantry
  "shield-wall brace" (free DEF when not moving), a "sapper" friendly
  unit that can open a breach hazard on the enemy cluster, a "herald"
  that grants a one-shot morale rally to mirror the enemy commander's.
- Make the dozen surprises VISIBLE in a bestiary/codex so players learn
  to anticipate them (currently they fire as log + flash only).
- Per-tactic animation polish: dedicated SFX per doctrine (the engine
  currently reuses clash/whetstone); a true Copper-bar gradient ramp
  (current sweep is discrete bars); a plasma field built from a
  diamond-square noise texture for the psionic/control tactics.
- Difficulty tuning knobs: expose EARLY_DIFFICULTY multipliers to a
  single balance table and playtest the rains→cinder curve; consider a
  player-selectable difficulty at New Game.
- Enemy AI: have the enemy commander prefer escalating-cost-aware
  tactic variety (mirror the player's anti-spam) and target wounded
  friendlies more intelligently.

---

## v1.20.27 DEFERRED — tactic-power curve + Thalos keep follow-ups

Captured 2026-06-02. v1.20.27 shipped the level/stage effectiveness
scaling (slower than cost — the "bone"), the late-stage cost inflation,
and the vertical Thalos-vs-Midgaard keep battle with tower-bound
guardians + reservoir TP. Deferred:

- Visual keep walls: the relief field is procedural; a hand-placed
  curtain-wall + four distinct tower tiles around the guardian corners
  would make the keep read at a glance.
- Tower-bound guardians could gain a "wall-tactic" usable only from
  their tower (e.g. Barozek drops a stone-fall on the descending host)
  to make the move-restriction feel like a strength, not just a limit.
- A reservoir mechanic where losing a tower drains some TP (the cistern
  bond breaks) — ties the spatial defense to the TP economy.
- Per-tactic power-curve playtest: confirm the rains→thalos efficiency
  slope feels right (cost rises ~1.7x by Thalos, effectiveness ~1.4x +
  rank/escalation); expose the curves to one balance table.

---

## v1.20.28 DEFERRED — Old Thalos finale follow-ups

Captured 2026-06-02. v1.20.28 added the lamia legion + lore, the
Thalosian-archer / Midgaard-pike composition with a pike reach-counter,
the Lake-Mem mill-dwarf defenders, Ugarit/Nikkal/four-sons survivors,
and the DF-style Lake Mem + watermill terrain on the Thalos field.
Deferred:

- The "92% of both sides die" outcome is currently narrated in the
  victory log + lore cards. A future pass could make it MECHANICAL: a
  scripted attrition where most squads on both sides fall by the end
  even in a win, then a survivors-tally screen.
- Lake Mem could become its own post-Thalos walking-map stage (the
  Ugarit family founding the New Thalos shore settlement, the watermill
  interior with the mill-dwarves) — a denouement location.
- Penstock/watermill mechanic: a friendly "open the sluice" action that
  floods a lane of the descending host (terrain as weapon), tying the
  Lake-Mem water to the battle.
- Lamia venom: give the lamia brood a poison-on-hit (reuse the v1.20.26
  _venom system) so they read as venomous serpents, not just fast
  skirmishers.
- A proper lamia glyph distinct from brokers_tally (both use §).

---

## v1.20.29 DEFERRED — finale climax follow-ups

Captured 2026-06-02. v1.20.29 shipped the shiny finale HUD, the Thalos
Kobayashi-Maru endless-wave structure, the Queen's Last-Stroke climax
(kills ~92% both sides), the dimensional-portal escape, and the New
Thalos desert vision (Sumerian brick + blue sky + portal effect).
Deferred:

- A dedicated standalone NewThalosScene coda (walkable Sumerian-brick
  city + the Ugarit/Nikkal/four-sons tableau at Lake Mem) as the true
  final playable beat, rather than the in-battle vision overlay + the
  existing epilogue. The vision currently hands off to EpilogueScene.
- Music sting for the Last Stroke + a distinct New-Thalos theme.
- The escapee count could scale to how many councillor/relief squads
  the player kept alive (reward good play with more survivors at New
  Thalos) without changing the inevitability of the city's fall.
- Parallax/heat-shimmer on the desert tableau; animated brick-laying.
- A toggle so a curious player can re-watch the climax from a menu.

---

## v1.20.30 CANON LOCK — three-way Thalos endstate

Captured 2026-06-02. Clarified by the author (SlothMUD canon):

- OLD THALOS — present-day RUIN, patrolled by the Infernite Queen's
  lamia brood. (Built out as the finale battlefield.)
- NEW THALOS — stays a MYSTERY. The councillors gate there, but its
  location is unrecorded and the author has not written it even on
  SlothMUD. DO NOT depict it as a built/walkable place. The finale
  shows only a brief, deliberately-indistinct portal-glimpse (sand,
  blue sky, a ghosted brick silhouette) that then closes. The earlier
  "deferred walkable New Thalos coda" idea is RETRACTED — leave it
  unwritten.
- LAKE MEM — the present-day LIVING settlement. The small Thalosian
  remnant did NOT gate away; they fell back to the lake, beat off the
  lamias, and raised crude rubble-houses on the shore (Ugarit, Nikkal,
  four sons). This is the substantive closing image (the Lake Mem coda
  tableau), and the "present day on Sloth" situation.

Remaining deferred (still fine to build later): a fully WALKABLE Lake
Mem coda scene (rubble settlement + family + held-off lamias) rather
than the current static tableau; a Lake-Mem theme sting; survivor-count
scaling of the rubble-settlement size based on how many relief squads
the player kept alive.

---

## v1.21.0 — multi-fix batch (wearables, stuck-escape, stone-to-mud wand, merchant pets, log height, late-game order, gamma shuttle)

Captured 2026-06-02. Shipped: the dug-out unique-item wearable fix; the
stuck-in-wall desperation dig (consumes a wand of sparks → wand of
stone-to-mud); the stone-to-mud wand (5-tile line dig per charge);
merchant pets restored to 1-5 with the requested rarity; temporary log
expansion for broad letter menus; the late-game order fix (file cabinet
ALWAYS precedes Gr'Valdh; redundant second Jord flight removed); and the
non-infringing gamma-class shuttle landing cutscene at the Tower.
Minor-version bump to 1.21.0 (we'd been on 1.20.x a long while).

Deferred / future:
- Stone-to-mud wand could reveal embedded treasures in the tiles it
  collapses (currently only _performTunnel does the treasure check);
  consider routing dig-wand clears through the same embedded-treasure
  logic.
- The Festival/DeckGreet stuck-guard is a minimal carve; a fuller
  version would path-check to a known landmark, not just open one
  neighbour. Low priority (authored maps rarely box the player in).
- A 3D gamma-class shuttle mesh in ShipFactory (the current cutscene is
  a 2D silhouette overlay). Would let the shuttle bank/roll in the
  three.js layer with the rest of the fleet.
- The pre-siege EpilogueScene still sits between the gamma-shuttle Jord
  landing and the Gr'Valdh/Ozomalk meeting. It reads as a reflective
  "arrived at the Tower" beat now, but if a tighter cut is wanted, the
  capstone could move entirely post-finale.

---

## v1.21.1 — merchant input crash fix + staircase-never-hidden; LARGE late-game items SPEC'D for next session

Captured 2026-06-02. Shipped this turn:
- CRITICAL merchant fix: _offerMerchantPet armed _pendingMerchantOffer
  using removed vars (e/priceGp), throwing before the offer was set —
  so NO merchant key worked and movement keys "intercepted." Fixed;
  number keys [1]-[5] buy pets, letters [A]-[F] buy goods (now case-
  insensitive), [S] sells, movement keys are swallowed in buy/sell mode,
  and only Backspace/Escape disengages.
- Staircases are never hidden: _spawnItem/_spawnCoinPile/_spawnGem now
  avoid the stairs cell (and occupied cells) via _clearCellInRoom.
- Confirmed intact from v1.21.0: dug-out unique-item wearable alias fix,
  the stone-to-mud dig wand, and the _ensureNotStuck wall-escape.
- Confirmed the late-game chain IS correctly wired in code now: Last
  Door → court_assembly_one → pre_takalu → SquadSelect → ChoosingRoom →
  post_takalu → GorrhastScene(explore→promotion→court→farewell) →
  GoingHomeScene(file cabinet + shuttle) → SpelljammerScene(jord_return,
  gamma shuttle, lands at Tower) → EpilogueScene → [S] →
  InterludeScene(pre_siege_gr_valdh = meet Ozomalk) → journey → council
  → siege. The capital + court + file cabinet all precede Gr'Valdh.

STILL TO BUILD (large; deferred with full intent captured):
1. SPELLJAMMER TRANSIT TO THE CAPITAL, BOTH TIMES. Today the Bargrivyek
   capital (Gorrhast) is reached via InterludeScene with no flight — the
   player is "arbitrarily yanked" there. Wanted: treat Gorrhast like any
   other planet — a takeoff cutscene, a SpelljammerScene transit (with a
   possible deep-space battle partway), and a landing — on BOTH the early
   first trip AND the late post-Last-Door return. Add PLANET_CINEMATICS
   entries (e.g. 'gorrhast_approach' / a 'deep_battle_*_gorrhast') and
   route the first capital arrival + the post-Takalu return through them.
2. REAL GR'VALDH AS A WALKABLE TOWER with an UP-staircase to the surface.
   Rixlor must meet Ozomalk inside, then WALK OUT WITH Ozomalk and go UP
   the stairs. Put a RED WATCHER monster right by those stairs (exactly
   like the early mines used a watcher per descent) so the exit room is
   obvious. (pre_siege_gr_valdh is currently an InterludeScene card, not
   a walkable level — needs a MinesScene-style or bespoke walkable Tower.)
3. OVERLAND DINO ISLAND RUN. After the Gr'Valdh stairs, a clearly-defined
   overland walking PATH on the Dino Island run-map, where Rixlor meets
   the Thalassas + Canaa relief forces and they travel together to Old
   Thalos. (The geography is named in pre_siege_journey's subtitle but is
   currently a text card, not a walkable path.)
4. CONFIRM the demigod-court arrival isn't stuck-in-wall. If that arrival
   is a MinesScene level, _ensureNotStuck covers it; if it's the walking
   GorrhastScene, add an equivalent spawn guard + ensure the up-staircase
   tile is never under an object.

---

## v1.21.2 — exit/spawn accessibility for the Cinder→Last Door→Gorrhast stretch

Captured 2026-06-02. Focused on "never stuck in a wall, exits always
reachable" for scene steps 8-14 + the Gorrhast capital:

- GORRHAST SPAWN TRAP FIXED. In explore mode the player spawned at
  (5,10) — which sits INSIDE the market-hall wall block {x:4,y:9,w:5,
  h:3}, so he was walled on all sides (the "completely trapped" bug).
  New _ensureGorrhastSpawnClear() relocates the player to the nearest
  passable floor via a spiral search and guarantees an open neighbour
  (carving toward the exit gate if needed). The palace-gate exit [<] was
  already reachable (its braziers are passable).
- DECKGREET spawn guard added (same logic) — steps 6 & 10.
- SURFACE EXIT CORRIDOR GUARANTEE. On surface/aftermath levels (incl.
  the Cinder aftermath, step 8), a mid-row corridor from the west-edge
  spawn to the east-edge exit beacon is force-carved, so biome terrain
  (cinder terraces / asru shield) can never wall the exit off.
- Confirmed: _ensureNotStuck (player wall-escape) + _clearCellInRoom
  (no objects on stairs) + the v1.20.22 stairs-cell floor-forcing all
  still run. Spelljammer steps (9,11,12) and the Last Door battle (13)
  are cutscenes/battle — no walking-stuck surface.

Still deferred (large, from v1.21.1 spec): Spelljammer transit to the
capital both times; a walkable Gr'Valdh Tower with up-stairs + a red
watcher by the stairs + walking out with Ozomalk; the overland Dino
Island run-path to Thalassas/Canaa → Thalos.

---

## v1.21.3 — Gorrhast-as-a-planet, PART 1 of 2 (inbound transit)  ← READ ME NEXT SESSION

### DONE this interaction (v1.21.3) — stable, parse+smoke clean:
- Added two SpelljammerScene PLANET_CINEMATICS entries:
  • `deep_battle_gorrhast` — a deep-space engagement on the home
    approach (a picket squadron challenges Rixlor; rust-red Gorrhast
    ahead).
  • `gorrhast_approach` — the capital descent cinematic (the Nail, the
    barrack-spires, planefall at the lower-city quays).
- Rewired post_takalu so the LATE return reaches the capital by TRANSIT:
  post_takalu → Spelljammer(deep_battle_gorrhast) → Spelljammer(
  gorrhast_approach) → GorrhastScene(explore→promotion→court→farewell)
  → GoingHome → Spelljammer(jord_return, gamma shuttle) → Epilogue.
  So arriving at the capital is now a real transit + space battle +
  landing, not a hard cut.

### TODO NEXT INTERACTION (v1.21.5) — finishes Gorrhast-as-a-planet (Part 2 of 2):
### NOTE: v1.21.4 was an intermission save-position fix; Gorrhast Part 2 is now v1.21.6 (v1.21.5 was a cosmetic intermission).
1. OUTBOUND TAKEOFF when LEAVING the capital. Today GoingHome cuts
   straight to the gamma-shuttle Jord landing. Add a brief takeoff/
   ascent framing as Rixlor leaves Gorrhast (a liftoffFromBiome-style
   ascent, or a short Spelljammer departure beat) so the capital has a
   transit on BOTH sides. EASIEST: set `liftoffFromBiome: 'gorrhast'` on
   the jord_return launch from GoingHome (add a 'gorrhast' palette to
   BIOME_LIFTOFF_PALETTES in SpelljammerScene), so the gamma-shuttle
   flight opens with an ascent FROM Gorrhast.
2. EARLY FIRST CAPITAL VISIT. Confirm whether there is an early-game
   first trip to the capital (user said "the early time he goes straight
   to the capital makes no sense"). Search scene chains for the first
   GorrhastScene / Bargrivyek-capital arrival before post_takalu; if one
   exists as a hard cut, route it through Spelljammer(gorrhast_approach)
   too (optionally without the deep_battle the first time). If there is
   NO early visit, note that and tell the user.
3. POLISH: give `gorrhast_approach` a distinct planet tint in the 3D
   layer if it reads too close to other rust worlds; consider a short
   "departure" cinematic key `gorrhast_departure` mirroring jord_return
   if the liftoffFromBiome approach (item 1) doesn't read strongly
   enough.
4. After both sides are transited, re-verify the FULL Lava→end chain
   once more end-to-end (parse + smoke + a manual scene-order trace) and
   update the canonical scene-order list in this doc.

(This is the 2-interaction plan the user asked for: Part 1 inbound
transit shipped here; Part 2 outbound takeoff + early-visit handling
next.)

---

## v1.21.4 — intermission: save now restores SCENE POSITION

Captured 2026-06-02. Bug: loading a save kept Rixlor's level/gear/pets
but dropped him at "the beginning" — a fresh jord underground L1 —
because _save persisted only player state (scene:'MinesScene') while
the biome / surface-or-aftermath mode / depth / onward-exit chain were
NOT saved, so MinesScene.init fell back to its defaults (biome 'jord',
surface false) every load.

Fix:
- _save now also stores: biome, surface, aftermath, depth, exitsTo,
  exitsToData (depth already rides along on player.depth).
- MinesScene.init, when this.resumed is set, applies those saved fields
  over the defaults, so load returns to the saved stage (right planet
  surface / aftermath / mines depth) with the onward exit intact.
- Saves are only made from MinesScene (F5), so this covers every
  save-able position. Battles/interludes/Gorrhast have no save point.
- Roguelike-standard: the level LAYOUT is regenerated (we don't persist
  exact tiles), but the biome/mode/depth/exit are correct — the run
  resumes at the proper stage, not the start. Old pre-v1.21.4 saves lack
  the fields and fall back to a jord level (best effort).

Gorrhast-as-a-planet Part 2 (outbound takeoff + early-visit handling)
remains the next feature task (now slated v1.21.6).

---

## v1.21.5 — cosmetic intermission
- Finale (Thalos) HUD: the four corner gems now render in distinct
  jewel tones (ruby / sapphire / topaz / emerald) instead of all gold —
  the gemPal was declared but unused. More colourful, as intended for
  the finale.
(Gorrhast-as-a-planet Part 2 is the next feature task, v1.21.6.)

---

## v1.21.7 — UNBLOCK THE ENDGAME + food/pets/wearables fixes

DONE (stable, parse+smoke clean):
- **CRITICAL: the Tower-of-Gr'Valdh force-end is fixed.** The Epilogue's
  Space/Enter always scored the run → initials/high-score screen, even
  on the PRE-SIEGE arrival, ending the game and cutting off the entire
  last third. Now Space/Enter CONTINUES: !siegeWon → pre_siege_gr_valdh
  (meet Ozomalk) → journey → council → siege; siegeWon&&!thalosWon →
  Thalos finale. The game only truly ends after thalosWon (or the
  Ash-Court report). [S]/[O] still work explicitly. Verified the
  pre_siege chain is intact through to the siege + thalos.
- **Unwearable dug-out items — REAL fix.** Root cause found: _wield()'s
  wearables filter accepted only def.slot values that were keys in
  SLOT_OF, which EXCLUDED the 5 unique tunneling items (slots wield/
  body/neck/wrist/finger) — so they never even appeared in the equip
  menu. The v1.21.0 _resolveWearSlot alias fix was necessary but not
  sufficient. Now the filter accepts those aliases too; all five can be
  selected and equipped.
- **Food far more frequent + guaranteed** in roguelike merchants: a
  miner's ration (kind 'ration', edible + persistent) is always offered,
  plus a second food ~60% of the time. Goods capped at 6 ([A]-[F]).
- **Breeding pair:** buying a pet of a species the player already owns
  (two different merchants, rare) flags both as a favorable breeding
  pair with a fond note.

STILL TODO (deferred, low budget this turn):
1. SHIP-SHOP FOOD PERSISTENCE. User reports food bought at the
   spelljammer-ship shop doesn't survive the descent. The MinesScene
   merchant ration uses kind 'ration' (persistent via this.inventory →
   RIXLOR on the surface beacon exit). Need to locate the exact "ship
   shop" (likely DeckGreetScene quartermaster_vehn or a deck merchant)
   and ensure any food it grants is kind 'ration' pushed to
   global.RIXLOR.inventory (the gift path at DeckGreetScene:410 already
   persists — confirm the quartermaster actually gifts food).
2. GREET-SCENE FOOD: let 1-2 rations be (g)ettable in most greet scenes
   (DeckGreet/Festival/town), via global.RIXLOR.inventory.push(
   {kind:'ration'}).
3. SIXTEEN RARE (g)et ITEMS for greet/festival/town scenes — be very
   stingy about whether any are even present in a session. Define a
   GREET_TRINKETS table of 16 and roll ~0-1 per applicable scene at low
   probability.
4. Gorrhast-as-a-planet Part 2 (outbound transit) still pending.

---

## v1.21.8 — generous tiered gear expansion (all wear slots)
- Added 76 new equippable items spanning EVERY wear slot: weapons,
  shields, helms, body armor, cloaks (about_body), sleeves (arms),
  gloves (hands), bracelets (wrist), belts (waist), greaves (legs),
  boots (feet), amulets (neck), rings (finger), offhand focuses (held),
  and lights. Previously thin/empty-ish slots (cloak/sleeves/gloves/
  greaves/boots had 1 each) now have a full bronze→iron→steel→star-
  metal→guardian progression.
- Each new item carries a tier (1 early → 5 late). New _tieredWearPool()
  weights drops toward the player's current band by mines depth AND by
  plane (BIOME_FLOOR: jord 1 → vael 2 → yshan/mire 3 → asru/cinder 4 →
  lastdoor/thalos 5), so loot improves logically across the whole game,
  not just with depth. Starter leather pieces fold into tier 1 and grow
  rarer once better gear is available.
- All new items use standard slots, so they flow through the existing
  _wield/_resolveWearSlot equip path (which were both fixed in 1.21.7).

Deferred from prior turns still pending: ship-shop food persistence,
(g)et rations + 16 rare trinkets in greet/festival/town scenes, Gorrhast
outbound transit.

---

## v1.21.9 — Thalos feint rationalization + vertical battle-map terrain
- The two Old-Thalos battles are now rationalized. The earlier SIEGE
  battle is framed as the Infernite Queen's FEINT — a probing wraith-
  tide she throws at the walls to measure the defence; she does NOT take
  the field (subtitle + opening log say so). The vertical THALOS finale
  opens by noting the feint was only that, and "now the Queen comes
  herself." (Done as battle subtitle + battleId-gated opening log lines;
  lore.js untouched, BT canary safe.)
- New _drawThalosTerrain() on the vertical map (under the units, gray
  1980s-arcade line-drawing idiom, depth 3):
  • The Aggrynthian road enters from the EAST edge ("to Aggrynthia →"),
    bridges the south end of Lake Mem (╪), runs west, bends once SOUTH,
    then turns WEST into the city's East Gate.
  • Old Thalos CITY WALLS — a gray box-drawn curtain (┌─┐│└┘) enclosing
    the keep/allied start zone, with an East-Gate gap + flanking towers.
  • A simple TOWN: a scriptorium (small hall) with the ziggurat (stepped
    block tiers) immediately adjacent to its east, both labelled.

Deferred still pending: ship-shop food persistence, (g)et rations + 16
rare trinkets in greet/town scenes, Gorrhast outbound transit.

---

## v1.21.10 — ship/greet food + Gorrhast-as-a-planet PART 2 COMPLETE
Food:
- Quartermaster Vehn (the ship's deck) now provisions a miner's ration
  (kind 'ration', persistent via RIXLOR.inventory) on greeting — fixes
  the "ship food vanishes on descent" complaint.
- Festival merchant ~50% also presses a miner's ration on Rixlor
  (greet-scene food), persistent.

Gorrhast Part 2 (now complete — transit on BOTH sides, BOTH visits):
- OUTBOUND takeoff: GoingHome's jord_return launch now lifts off FROM
  'gorrhast' (was 'cinder'); added a rust-red 'gorrhast' entry to
  BIOME_LIFTOFF_PALETTES. So leaving the capital reads as a takeoff
  from the Nail, and the gamma shuttle then descends to the Tower.
- EARLY first capital visit (FirenightScene) no longer hard-cuts into
  GorrhastScene — it now arrives via the gorrhast_approach descent
  cinematic first (no picket battle that early; he's just reporting in).
  Combined with v1.21.3's inbound transit on the LATE return, both
  capital visits now arrive by transit like every other world.

Net: Gorrhast is fully a planet now — inbound transit + landing on both
visits, deep-space picket battle on the late approach, and a takeoff
backdrop when leaving. Remaining deferred: 16 rare (g)et trinkets for
greet/town scenes; optional dedicated gorrhast_departure cinematic.

---

## v1.21.11 — continuous shuttle descent + 16 rare trinkets + dig-wand treasure
- SHUTTLE LANDING now reads as a physically continuous descent from
  space: added a curved planet horizon (Jord) with the Tower standing
  ON the ground, a layered atmosphere haze band the craft passes
  through, a re-entry glow that flares during atmospheric entry then
  cools, and a descent that starts small/high (far in space) and grows
  on approach. No longer a tower floating against raw space.
- 16 RARE (g)et TRINKETS (tk_*) defined in G — evocative curios with
  good resale (cp); a few carry flavour stats. global.GREET_TRINKETS +
  global.tryGrantTrinket(p) grant AT MOST ONE per session at low odds
  (~0.12). Wired into DeckGreet, Festival, and Gorrhast greetings.
  Stingy by design: most playthroughs see zero or one.
- STONE-TO-MUD WAND now reveals embedded wall treasures in the tiles it
  collapses (factored the reveal into _revealEmbeddedAt, shared with
  hand-tunneling).

Remaining deferred (big, untouched to preserve stability): walkable
Gr'Valdh Tower (stairs + red watcher + walk-out-with-Ozomalk) and the
overland Dino-Island run-path; optional dedicated gorrhast_departure
cinematic; passive carry-bonuses for trinket stat fields (currently
flavour only).

---

## v1.21.12 — WALKABLE OVERLAND DINO-ISLAND RUN (new OverlandScene)
The pre_siege_journey text card is replaced by a real walkable scene:
- NEW src/scenes/OverlandScene.js (registered in index.html, main.js
  scene list, and the smoke file list → 33/33 modules). Modeled on
  GorrhastScene's walking framework.
- The road north is now playable: Rixlor crosses Dino Island on a
  winding dirt road (44x20 map), past the DINOSAUR LAGOON (water +
  ambling saurs Y/D/d that wander the shallows), forest clumps, and
  crags, west toward Old Thalos. Greet [g] the four companions —
  Ozomalk, Barozek, Capt. Unai of Thalassas, and the Canaa contingent —
  who fall in (X/N joined counter). The bright EAST gate [<] carries the
  gathered host to the pre-siege council.
- Routing: pre_siege_gr_valdh (meet Ozomalk) → OverlandScene →
  InterludeScene(pre_siege_council) → siege. The old pre_siege_journey
  interlude is retained in data (unused fallback) so nothing is lost.
- Spawn guard + passability (water/forest/crag block; road/grass/scrub/
  reeds pass), never-stuck clearing, quit-to-title confirm, music keys.

Remaining deferred: walkable Gr'Valdh TOWER interior (stairs + red
watcher + walk-out-with-Ozomalk) — currently pre_siege_gr_valdh is still
a text card that leads INTO this overland walk; making the Tower itself
walkable is the last big structural piece.

---

## v1.21.13 — WALKABLE GR'VALDH TOWER (new GrValdhTowerScene) — last big structural piece
- NEW src/scenes/GrValdhTowerScene.js (registered: index.html, main.js
  scene list, smoke list → 34/34 modules). Walking framework like
  OverlandScene.
- The Tower of Gr'Valdh is now a walkable interior: Rixlor enters at the
  south gate, walks the lower hall + two side chambers, GREETS Ozomalk
  [g] (who falls in — required before leaving), and climbs the UP-stair
  [<] out to the surface. A RED WATCHER stands beside the stair, pulsing
  red, exactly as the very first mines marked each descent — making the
  exit unmistakable. Climbing requires Ozomalk to have joined.
- Full walkable pre-siege chain now: pre_siege_gr_valdh (intro card) →
  GrValdhTowerScene (meet Ozomalk, red-Watcher up-stair) → OverlandScene
  (Dino-Island run, gather Barozek/Unai/Canaa) → pre_siege_council →
  siege → ... → thalos finale. The capital→Gr'Valdh→Thalos march is end-
  to-end walkable.

All previously-listed big structural deferrals are now DONE. Remaining
nice-to-haves: optional dedicated gorrhast_departure cinematic; passive
carry-bonuses for trinket stat fields (currently flavour); 3D shuttle
mesh.

---

## v1.21.14 — medium laundry-list: distinct lamia glyph + lamia venom + Gorrhast departure caption
- LAMIA distinct glyph: the Queen's brood now render as 'ζ' (serpent
  coil) instead of sharing '§' with brokers_tally — in both the static
  enemies and the Kobayashi-Maru wave spawns.
- LAMIA VENOM: a lamia hit on a surviving friendly squad (or Rixlor)
  now injects venom that gnaws 2 turns, reusing the existing _venom
  upkeep. The brood finally read as venomous serpents, not just fast
  skirmishers. (Long-standing finale deferral, now done.)
- GORRHAST DEPARTURE: the liftoff caption when leaving the capital is
  now Gorrhast-specific — the gamma shuttle climbing through the Nail's
  rust-red haze, death-squad behind, Jord ahead — instead of the generic
  troop-lighter line. (Pairs with the v1.21.10 gorrhast liftoff palette.)

Remaining (lower-priority / riskier — left to protect stability):
- Trinket stat fields stay FLAVOUR (passive carry-bonuses would risk
  double-counting across scene reloads; their value is resale +
  collectibility, and descriptions say "feel").
- Mechanical 92%-attrition + survivors-tally; "open the sluice" penstock
  terrain-weapon; escapee count scaling; 3D shuttle mesh; walkable
  New-Thalos/Lake-Mem denouement. All still in this doc for later.

---

## v1.21.16 — supplemental music: bgmNN.mp3 convention + music.txt manifest
- The 26 non-OST shuffle tracks (ISTAIVAN_POOL, the "Istaivan corpus")
  were re-envisaged from their long descriptive keys to clean
  bgm01.mp3 .. bgm26.mp3 filenames (url fields set in MusicManager, in
  pool order). The 8-track Rixlor OST keeps its own bgm00_intro.mp3 ..
  bgm07_going_home.mp3 names (unchanged).
- NEW music.txt at the project root: a full manifest of all 26 tracks
  with every database field (filename, pool_key, title, artist, album,
  release_number, baseVolume, spotify/soundcloud/tidal/amazon/apple),
  so the files can be dropped into assets/music/ cleanly. Ships in both
  zips.
- Pool urls now point at real bgmNN.mp3 paths; until the files are
  added they fail silently (lazy new Audio().play().catch — non-fatal),
  exactly as before audibly. No other game changes.

---

## v1.21.17 — two difficult finale features: the Lake-Mem sluice + survivor-scaled coda
1. OPEN THE SLUICE (penstock terrain-weapon). In the Thalos finale,
   press [O] to throw the Lake-Mem watermill sluice — twice per battle.
   A flood roars down the south-draining channel (the lake column ±1,
   from the lake's foot through the bridge/road band) and batters any
   ENEMY squad caught in it for 14-22, shoving survivors one tile south,
   with a water-surge animation. Rewards letting the Midgaard host push
   down the eastern flank toward the water. Surfaced in the briefing.
2. SURVIVOR-SCALED LAKE-MEM CODA. The 92% Stroke attrition was already
   mechanical; now the friendly survivors are TALLIED
   (this._thalosSurvivorsF) and the Lake-Mem coda scales to it: extra
   survivors beyond the protected few add shore-figures (and a fourth
   rubble-house when a real remnant lives), and a closing line names how
   many of Rixlor's command reached the lake alive. A quiet reward for
   keeping squads alive into the finale. (Also fixed the coda lamias to
   the new ζ glyph.)

Remaining deferred (heavier): walkable New-Thalos/Lake-Mem denouement;
3D gamma shuttle mesh; trinket passive carry-bonuses.

---

## v1.21.18 — wishlist pass (safe subset) + heavy items deferred
DONE this pass (concrete, safe, playthrough-intact):
- #6 TRIPE rations explicitly excluded from the [E] eat list (taming
  bait only; throw with t). Was already excluded by glyph; now explicit.
- #5 SPECIES-CHARACTERISTIC merchant offerings: the 5 existing merchant
  races (elf/dwarf/halfling/gnome/tiefling) now each prepend 1-2 goods
  fitting their people — dwarves arms/armor, elves fine/arcane, halflings
  food/heal, gnomes gadgets/wands, tieflings exotic high-tier + an
  Infernite curio. Stock still capped at 6.
- #1 LAYOUT JITTER (a bunch, not drastically): Gorrhast building blocks
  shift a small random offset each run (clamped; exit + spawn guard after).
  DeckGreet ship now jitters its 3 mast columns (kept spaced, hull shape
  fixed) and scatters 3-5 gun-turrets ('T') along the gunwale per voyage —
  always a ship, rigged/armed differently each time.
- #8 LOOK [L] in all walking scenes (Gorrhast/Festival/DeckGreet/Overland/
  GrValdhTower), Angband/Moria/NetHack-style: names people, features, and
  the exit by compass direction + distance. MinesScene already had _look.

DEFERRED (heavier — need a dedicated pass, kept here so nothing is lost):
- #2 Vary the 3D spelljammer ship MODELS in cutscenes + approach angles +
  battle laser details (moderately). LEAVE TAKALU DREAM SCENES UNALTERED.
  (Real 3D/geometry work in SpelljammerScene + BattleScene laser draw.)
- #3 DOUBLE all items again (another ~tier/content expansion of G).
- #4 DOUBLE pet types + abilities (content + new ability hooks).
- #7 MERCHANT CLICK-to-select for buy/sell (and maybe drop): keyboard
  works; pointer selection in the merchant panel is still requested.
- #9 ~a dozen subtle NetHack borrows: started in spirit (look-around,
  tripe-taming, fountains/altars exist); a curated dozen still to add.

---

## v1.21.19 — #2 ship/laser variation + #4 pets doubled & given abilities + #9 NetHack rumors
DONE:
- #4 PETS DOUBLED + ABILITIES. Exotic cage roster 5→10 (added cinderling,
  tide-turtle, gloom-cat, bone-harrier, dust-moth). Every pet (10 exotic
  + 3 wild kobold/murmurer/husk) now has a characteristic ABILITY via
  global.PET_ABILITIES (looked up by kind so it survives taming/buying/
  saving): swift/scout (+DEF), keen/fierce (+ATK), tough/armored (+HP/DEF),
  venomous/ember (poison/burn on hit, reusing the venom upkeep), pack
  (+ATK per adjacent ally), regen (self-heal each upkeep). Wired in the
  pet→squad builder + _attack on-hit + the upkeep loop. Abilities shown
  in cage blurbs. No compounding (writeback uses base pet stats).
- #2 SHIP/LASER VARIATION (moderate; TAKALU DREAMS UNTOUCHED — DreamScene
  not edited). ShipFactory.decorateHull() scatters a randomized count of
  gun-turrets (+barrels) and spars along each hull per build, so the
  flagship/escorts/enemy hulls are rigged & armed differently every
  cinematic — silhouette unchanged. Laser-trade bolts now vary per shot:
  3 beam styles (thin lance / standard / heavy bolt) driving core+glow
  width, a per-shot colour jitter, and a varied spark count. (Approach
  ANGLES were already rolled per-play via _rollApproachAngle.)
- #9 NETHACK BORROWS (first dozen): a curated set of non-infringing
  "you hear / you feel / you sense" ambient rumor lines, emitted rarely
  on world tick in the mines — the classic roguelike sound/rumor idiom,
  reworded for this setting.

STILL DEFERRED (need dedicated, careful passes — NOT rushed to protect
the stable end-to-end playthrough):
- #3 DOUBLE all items again — large content expansion of G + tiers;
  doing it by halves would be dishonest as a "double." Wants its own pass.
- #7 MERCHANT CLICK-to-buy/sell/drop — the merchant input is a delicate
  state machine with a prior crash history (removed-field refs). Adding
  pointer hit-zones safely needs a focused pass with regression checks,
  not a low-budget add-on. Keyboard buy/sell works today.
- #9 remainder — more borrows (gravestone epitaphs, a prayer command,
  "strange feeling" fizzle line) beyond the first dozen.

---

## v1.21.20 — #3 item doubling + #7 merchant click-to-trade + more #9 borrows
- #3 DOUBLE ITEMS: 65 new second-variant tiered gear items added to G
  (a fresh variant for all 13 equipment slots × 5 tiers — rough/banded/
  fluted/void-iron/relic families), stats matched to the existing tier
  curve. They auto-join the spawn pool via TIERED_GEAR (which collects by
  d.tier). Tiered-item count ~76 → 141.
- #7 MERCHANT CLICK-TO-TRADE (safely): the buy offer and the sell tray
  now render a fixed-position strip of real clickable buttons (pets,
  goods, SELL, LEAVE on buy; each saleable item + DONE on sell). Click
  reuses the SAME action methods as the keyboard — extracted into
  _doMerchantBuyPet / _doMerchantBuyGood (buy) and the existing
  _sellInventoryItem (sell) — so the delicate keyboard state machine was
  NOT modified, only shared. Buttons are torn down on every exit path
  (_clearMerchantButtons) and stale refs cleared in init(). Keyboard
  trading works exactly as before.
- #9 MORE NETHACK BORROWS: gravestone epitaphs on death (random, in the
  classic idiom, reworded for this setting), atop the v1.21.19 ambient
  rumor lines.

STILL OPEN (smaller): the remaining #9 flourishes (a prayer command, the
"strange feeling" fizzle line); click-to-DROP outside the merchant; and
any deeper 3D-mesh work for #2 beyond the per-build turret/spar variation.

---

## v1.21.21 — modest batch: prayer, fizzle line, pet-ability surfacing, epitaph polish
- #9 PRAYER ([#], NetHack-accurate key): pray to Bargrivyek. Help-only by
  design (never punishes) — answers with healing + hunger ease ONLY when
  Rixlor is in real trouble (≤25% HP or hungry), with a 250-turn cooldown.
  Added to the help overlay.
- #9 "STRANGE FEELING" line: the classic NetHack fizzle line now fires at
  a genuine fizzle point (dig-wand charge spent on open air).
- #4 polish: each pet's ability is now NAMED in the battle log as the line
  forms, so the abilities added in v1.21.19 are visible in play.
- (Gravestone epitaphs shipped in v1.21.20; ambient rumors in v1.21.19 —
  the "dozen NetHack borrows" is now comfortably met.)

STILL OPEN (minor): click-to-DROP outside the shop; deeper 3D-mesh
sculpting for #2 beyond per-build turret/spar variation. Everything else
on the long wishlist is delivered.

---

## v1.21.22 — battle item supply: Rixlor's pack now fights ([I] in battle)
Carried inventory finally has TTRPG weight. In any battle, press [I] to
ISSUE SUPPLIES — a modal menu (mirroring the tactic menu) lists every
usable item in Rixlor's pack with quantities; pressing the number has an
allied unit expend one. Every usable kind is wired in BATTLE_ITEM_EFFECTS:
- wand_spark / wand_frost → an allied ranged unit looses a spark/frost
  BOLT at the nearest foe in range (frost slows). Consumes a wand CHARGE,
  so a stockpile of wands = many ranged shots (the headline request).
- heal_potion / small_flask → heal the most-wounded friendly unit.
- cure_potion / antidote_herb → purge venom (+ small heal).
- scroll_ward → shield the whole line (_warded + _dmgShield).
- scroll → steady a unit (+2 ATK); whet → sharpen (+1 ATK);
  tide_lantern → steady (+1 DEF).
- tripe_ration / rain_charm → flung to DISTRACT a foe (skips its turn).
- ember_lump / fracture_oil → thrown for SPLASH fire/oil damage (target
  + adjacent foes).
Reuses existing damage/_dmgShield/_stun/_venom mechanics; consumption
decrements charges/count directly in RIXLOR.inventory (so the post-battle
writeback already reflects it). Gear/food with no combat use is simply
excluded from the menu. [I] surfaced in the battle HUD; menu is modal
(map clicks + other keys suppressed while open).

STILL OPEN (minor): auto-use of excess items by allied AI without player
input (kept player-directed for control/safety); click-to-drop outside
shops; deeper 3D-mesh sculpting for #2.

---

## v1.21.23 — spare-gear loan to the line + battle-help/polish
- SPARE-GEAR LOAN (the requested follow-on): at battle start, worn-gear
  Rixlor carries but isn't wearing himself is tacitly lent to his soldier
  units — per slot, per availability, strongest gear first, spread round-
  robin — as temporary ATK/DEF/HP bonuses. The gear is only READ from
  RIXLOR.inventory, never removed, so it silently "returns" (it never
  left) and stays available to sell in the aftermath roguelike and beyond.
  Beasts/pets are excluded (troops wear harness, not hounds). A single
  subtle log line notes how many pieces were lent. global.ITEM_DEFS now
  exposes the item dict so BattleScene can read gear slots/stats.
- Verified battle-local safety: F-squads are rebuilt from cfg each battle
  and Rixlor's combat stats are NOT written back, so loaned gear + supply
  buffs never stack across battles; pet writeback uses base stats.
- POLISH: heal-supply ([I]) no longer wasted when everyone is at full HP
  (kept for later). Battle help overlay now lists T/J/I/q/r/O actions and
  a Quartermaster note (spare-gear loan + wand-stockpile barrage).

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; deeper 3D ship-mesh sculpting.

---

## v1.21.24 — CRITICAL: cap attacks per round (was infinite melee) + [Z] wand-zap
- THE FIX: melee was effectively infinite — the click-attack path never
  checked an action budget. Now every squad has a per-round ATTACK BUDGET
  (_atkLeft), gated in _attack: blocked when spent, decremented per blow,
  refilled each round (_resetAttacks at player-turn resume / enemy-turn
  start; turn-1 covered by lazy init AFTER rankIdx is set).
- CAPS by SPECIES then LEVEL (hard cap 4): pets strike several times —
  rare merchant exotics (moonweft/…/dustmoth) 3, wild-tamed 2; Rixlor 2;
  enemy leaders/tacticians 3, named horrors 2, skirmishers 2, line
  infantry 1; allied skirmishers 2, soldiers 1. LEVEL bonus: Rixlor's
  renown rank lifts his whole side (+1 at rank 3, +2 at rank 5; veteran
  beasts +1 at rank 4); enemies gain +1 at siege/lastdoor, +2 at the
  thalos finale.
- ENEMIES honour it too: multi-attack enemies now strike several times
  (melee while adjacent, ranged while in range) up to their budget,
  instead of one blow each — so the cap cuts BOTH ways.
- [Z] WAND-ZAP: Rixlor or any allied unit handed a wand looses a spark/
  frost bolt at the nearest foe in range — spends a wand CHARGE and one
  of the shooter's attacks (so it's neither free nor infinite). Frost
  slows. Shooter preference: selected unit → ranged ally → Rixlor → any.
- Surfaced: hit log shows "[atk left: N]" on friendly blows; the "struck
  all it can this round" message; HUD shows [Z]; help overlay gains [Z]
  and an "Attacks per round" note.

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; deeper 3D ship-mesh sculpting.

---

## v1.21.25 — anti-cheese: HP carries the wound across scenes (with dockside healing)
The long-standing cheese — Rixlor effectively full-healing at every scene
transition — is closed. HP now carries the WOUND across transitions,
pro-rated between roguelike scale and the (intentionally larger) battle
scale, with only a little heal-back on the field and a DECENT heal at the
ship/capital infirmaries.
- Fix 1 — battle → aftermath (BattleScene _proceedAfterBattle writeback):
  take how hurt Rixlor was as a fraction of his BATTLE max, apply it to
  his ROGUELIKE max (so the inflated battle pool no longer leaks into the
  roguelike), heal back only ~15% of the gap. playerState.maxhp is set to
  the roguelike max. Battle mode KEEPS its larger pool; the aftermath runs
  at roguelike scale, as wounded as the fight left him.
- Fix 2 — roguelike/battle → battle entry: F1 enters as hurt as he left
  (carried fraction from transport state, else core), applied to his
  battle max, ~15% heal-back. First battle (full HP) unaffected. PETS
  likewise carry their wound between fights with the same small heal-back.
- Fix 3 — ship & Gorrhast = fancy doctors: new RIXLOR.infirmaryHeal(frac,
  ps) heals core + transport state + every pet UP TO 90% of max (never
  reduces). Called on entering SpelljammerScene and GorrhastScene. This is
  where Rixlor and his beasts actually mend between the hard fights.
- Battle-mode maxhp inflation is RETAINED (battle uses its own larger
  pool); only the cross-scene CARRY is pro-rated and gated by heal-back.

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; deeper 3D ship-mesh sculpting.

---

## v1.21.26 — the Void Bazaar: a space pet-peddler with a weird bright ship
- NEW SHIP MESH: ShipFactory.buildVoidBazaar() — unlike any warship in the
  fleet. A glowing pink crystal core, two tilted neon rings (cyan + gold),
  a ring of bright cargo-orbs (the cages) on thin struts, crooked antennae;
  all emissive, blazing with colour. Slow-spins in the cutscene.
- APPEARS ≥3× per playthrough: flagged on all FOUR calm transit sectors
  (korven_drift, glass_reach, ash_marches, last_approach) via petBazaar:true,
  several of which occur each run. The bright ship slides in off the port
  flank; the prompt gains "[P] ✦ Void Bazaar ✦".
- 8 RARE BEASTS, DIFFERENT EACH SESSION: VOID_EXOTICS is a 16-strong pool;
  rollVoidStock() picks 8 once per session (cached on RIXLOR._voidBazaarStock)
  so the same hold shows at each visit; sold beasts don't return. These
  kinds (vx_*) appear NOWHERE else and are VERY expensive (560–1240 gp).
- FULLY WIRED into the pet system: bought beasts join RIXLOR.pets with
  _void:true + an ability; VOID_PET_ABILITIES is merged into the shared
  PET_ABILITIES so the battle squad-builder resolves their venom/burn/
  regen/pack/armor/tough/fierce exactly like any companion. _void lifts
  their per-round attack cap to the exotic tier (3 base), so they hit hard
  and often, as intended.
- Overlay modeled on the in-space armory (modal, [1–8] buy, Esc/Backspace
  to leave); paid via MONEY; purse readout; SOLD beasts greyed.

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops.

---

## v1.21.27 — the WALKABLE Lake Mem coda (canon-blessed denouement)
The long-deferred, canon-blessed closing scene is built. After the static
Lake-Mem tableau (kept as the establishing shot), SPACE now drops into a
new WALKABLE scene — LakeMemScene — the living survivor settlement and the
game's substantive final image.
- New scene (src/scenes/LakeMemScene.js, ~330 lines), registered in all 3
  places (index.html, main.js, smoke → now 35/35). Modeled on
  GrValdhTowerScene's walking framework (own grid, glyph render, movement,
  [g] greet, [L] look, [Backspace] quit).
- The shore: rubble-houses with doorways, a long mountain-fed lake (NE),
  a reed fringe, a dark treeline. Ugarit (keeps the water) and Nikkal
  (keeps the spear) are greetable with canon-true lines; their four sons
  play by the reeds; the Infernite lamia-brood (ζ) is held at bay in the
  treeline and comes no nearer (blocks, never attacks).
- SURVIVOR-SCALED: thalosSurvivors is passed from the finale; extra
  survivor figures line the shore and extra rubble-houses appear when
  many of Rixlor's command lived (good play → a fuller settlement).
- Rest at the HEARTH (✺, always reachable in the open center) to close
  the long road: a quiet closing card, then on to the epilogue
  (EpilogueScene thalosWon → ReportCard/HighScore/Splash) exactly as
  before. Routing: thalos cfg.nextScene = 'LakeMemScene'; LakeMemScene
  forwards {siegeWon, thalosWon, branch} to the epilogue.
- CANON respected: New Thalos remains a mystery (only the brief portal-
  glimpse in the climax); Old Thalos is the lamia-ruin; Lake Mem is the
  living present day — now actually walkable.

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; a dedicated Lake-Mem music sting.

---

## v1.21.28 — QA pass on the two new features (soft-lock guard + void-pet fallback)
Modest hardening of v1.21.26/27, no new scope:
- LAKE MEM soft-lock guard: new _clearExitCell() nudges any family member
  or survivor figure off the hearth (exit) tile and its near neighbours at
  setup, so the player can ALWAYS step onto the hearth to close the game —
  no chance of a figure blocking the only exit.
- VOID-PET fallback wired: VOID_PET_ABILITIES is now exposed globally, so
  the BattleScene squad-builder's fallback resolves a rare bazaar beast's
  ability (venom/burn/regen/pack/etc.) even when no bazaar cinematic ran
  this session to merge it into PET_ABILITIES (e.g. a save loaded straight
  into a fight). Verified: 16 abilities exposed.
- Confirmed TransmissionCard.onClose is honoured (the hearth closing-card →
  epilogue hand-off cannot hang).

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; a dedicated Lake-Mem music sting; pet
placement wraps past 6 companions (cosmetic only, cost makes it rare).

---

## v1.21.29 — narrative/temporal audit + multi-screen Overland route
A deep pass on text logic and consistency (dialogue left alone where it was
already fine), plus the Overland route rebuilt to canon.
- SPELLJAMMER banner: the fixed "Rixlor and his line leave Jord" subtitle
  showed on EVERY cutscene (reading as leaving home over and over). Now
  stage-appropriate per leg via a STAGE_SUB map keyed on planetId; the
  leave-Jord line is reserved for the one genuine first departure;
  jord_return reads as a homecoming, not a departure.
- GHAUR deck dialogue no longer repeats verbatim across both arrivals.
  Added deck_ghaur_2 (the Last-Door visit): no re-gifted flask (he finished
  it "three planets back"), the mother-thread carries forward. DeckGreet
  now uses a <key>_2 variant on the lastdoor_arrival when one exists.
- EPILOGUE: the tower-assignment coda (Ghaur guarding the southern well of
  Old Thalos) was printed in EVERY epilogue state — so it repeated across
  the pre-siege/siege-won/thalos-won visits AND was temporally false after
  Old Thalos fell. Now each state has its own coherent close: pre-siege
  keeps the assignment; siege-won bridges (the feint held, the real blow is
  ahead); thalos-won reflects the fall + the Lake Mem remnant + Ghaur's
  last stand. No more Ghaur-twice.
- BARGRIVYEK aftermath: the post-battle surface scene was replaying the
  PRE-battle arrival transmission ("walk to the beacon, then the battle
  begins") AFTER the battle. Aftermath now plays a post-battle line
  (field won → extract); the arrival line only plays pre-battle.
- OVERLAND rebuilt MULTI-SCREEN (92×60 logical map, 54×22 player-centred
  scrolling viewport) and conformed to the canon march: E to the
  intersection N of Thalassas → N past the Dinosaur Lagoon → up the
  mountains → E through Midgaard → S → W across the Aggrynthian Expanse
  and Lake Mem → SW to the east gate of Old Thalos. Named landmarks
  (Thalassas, Midgaard, the lakes, Old Thalos ruin-walls), region-entry
  labels as you cross each leg, companions repositioned along the route
  (Ozomalk W start, Barozek at the crossroads, Unai by Thalassas, Canaa on
  the Aggrynthian return). Movement/greet/exit/look unchanged (world
  coords); only rendering became a scrolling window.

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; a dedicated Lake-Mem music sting.

---

## v1.21.30 — Dino-Island detail on the overland route (grounded in SlothMUD's Island)
Pulled authentic geography from SlothMUD's "Island" (the lore basis for the
setting — Thalassas, Gr'Valdh, Sess'Inek, the Thalassian Savanna, the
Saurian Frontier, the Native Village, Galavan settlers vs natives, the
Moors of Gr'Valdh) and wove it into the late-game overland leg.
- MAP: a WEST SPUR off the lagoon road. A short way WEST of the Dinosaur
  Lagoon stand the ORC-MINES (a Galavan-era working the warbands later
  took over — '#' works + a passable '+' adit); WEST of those, the NATIVE
  VILLAGE of the Island's first folk ('\u2302' huts). The spur is laid
  after the lagoon so it stays clear, and the landmark blots skip the road
  — both are reachable, no soft-lock.
- LABELS renamed to authentic Island names: "the Thalassian Savanna, east
  of Gr'Valdh", "the savanna crossroads, north of Thalassas", "the orc-
  mines, a short way west of the lagoon", "the Native Village of the Island
  folk", "the Dinosaur Lagoon, edge of the Saurian Frontier".
- LOOK [L] now names the three nearest landmarks (lagoon / orc-mines /
  Native Village / Thalassas / Midgaard / Old Thalos gate) by direction.
- DIALOGUE (the late-game scenes): Ozomalk (Lizardman of Sess'Inek) now
  speaks to the Native Village and his jungle homeland both in the Gr'Valdh
  Tower meeting and on the march; Barozek notes the orc-mines and the
  saurs at the lagoon. Intro card lists the western locales.
- Relative positions match the brief exactly: orc-mines a short way west
  of the lagoon, Native Village west of the mines.
- (SlothMUD details used as world-structure/place-names, paraphrased into
  original dialogue — no source text reproduced.)

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; a dedicated Lake-Mem music sting.

---

## v1.21.31 — geography fix: the Moors of Gr'Valdh are the first leg
Per the clarification: the Tower of Gr'Valdh stands at the NORTH EDGE of
the Moors, and the Moors are the EASTERN route from the Tower to the
intersection just north of Thalassas. Folded into the overland mod:
- The first (western) leg is now THE MOORS OF GR'VALDH — a chilly, windy,
  prehistoric expanse with ruins ('#') of the cursed Gr'Valdhic
  civilisation scattered through the start, and a Tower marker ('\u2302')
  at the moors' north edge (added to the landmark registry).
- Region label 1 renamed to "the Moors of Gr'Valdh (the road east from the
  Tower)"; the savanna crossroads remains the SECOND region.
- Intro card, opening line, and the route summaries now lead with the
  moors: east from the Tower across the Moors of Gr'Valdh to the savanna
  crossroads north of Thalassas, then north to the lagoon, etc.
- DIALOGUE updated: Ozomalk's Tower preview frames the moors as the eastern
  route from the keep he stands at the north edge of; Barozek's march
  summary starts "East from the Tower across the Moors of Gr'Valdh… to the
  savanna crossroads." Ruin block-feedback made context-neutral (the '#'
  glyph now serves moor ruins, orc-mine works, and Old Thalos walls).
- Route order is now: Tower (N edge of moors) → E across the Moors →
  crossroads N of Thalassas → N to the lagoon (orc-mines/Native Village a
  short way west) → mountains → Midgaard → S → W across Aggrynthia & Lake
  Mem → SW to Old Thalos.

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; a dedicated Lake-Mem music sting.

---

## v1.21.32 — Island geography depth, bazaar economy/sell, skirmisher reciprocity
GEOGRAPHY (OverlandScene), grounded in SlothMUD's Island:
- The Jungles of Sess'Inek now sit WEST of the moors (Ozomalk's homeland);
  dense forest hugs the western edge, with a landmark + region label.
- RAINBOW VALLEY placed NORTH of the lagoon (lush forest between it and
  the mountains); the Saurian Frontier opens SOUTH out of the valley's
  south end (i.e. the lagoon), per the wiki ("south of the lush Rainbow
  Valley… Saurian Frontier").
- THE FORSAKEN SWAMP placed EAST of the lagoon (boggy wetland).
- Region labels, the look command, and Ozomalk/Barozek dialogue updated to
  name all four in their proper relation to the lagoon.

VOID BAZAAR (SpelljammerScene):
- Rare-pet prices cut to 40% of the listed gp (VOID_PRICE_MULT) so a full
  dungeon-clear can realistically afford one rare beast.
- SELL fully enabled with the same click ability as the roguelike: a [S]
  sell view lists the player's carried goods (priced via the shared
  global SELL_PRICE_GP exposed from MinesScene), clickable or [a–l] to
  sell; [B] back to the beasts. Buy entries are now clickable too.

BATTLE — "REGAIN BEARINGS" (BattleScene), reciprocal:
- Skirmishers/pets that jump into a formation no longer strike with
  impunity. The disoriented defender now has a campaign-scaling chance to
  recover and counter at 75% power (small in the first battle, ~0.5 by the
  last, +0.15 in the last two — capped 0.7).
- Symmetric: player attacks and enemy attacks both route through _attack,
  so player skirmishers face growing risk late-game AND the player's line
  reacts better to enemy infiltration each battle. The enemy deep-jump
  surprise also now eats a player counter when the target survives.
- Pets can now make the jump-behind too (not just light-foot skirmishers).

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; a dedicated Lake-Mem music sting.

---

## v1.21.33 — tactical-insert battle backdrops (Rains & Lava)
Two uploaded painted battle maps wired in as the backdrops for their
battles, with their long axis horizontal (to fill the wide 36×22 grid):
- Rotated each portrait PNG 90° clockwise to landscape and saved to
  assets/art/ (battlemap_rains.jpg 896×600, battlemap_lava.jpg 893×596).
- Preloaded in BootScene as 'battlemap_rains' / 'battlemap_lava'.
- Tagged the rains and lava BATTLE_CFG with battleMapKey.
- _buildGridGfx lays the insert under the field at depth 1, sized to
  cover the logical grid rect EXACTLY (gridX,gridY .. +MAP_W*TILE,
  +MAP_H*TILE) so the tactical cells align to the art bounds. Where an
  insert is present it suppresses the procedural topo overlay (band
  fills, contour lines, sparse terrain glyphs — the art carries its own
  relief), adds a thin 24% black scrim for glyph legibility, and renders
  the logical gridlines slightly brighter (white @18%) so cells stay
  readable. Units (depth 10–11) sit well above the scrim.
- Other battles (no battleMapKey) keep the Strachey contour rendering
  unchanged.

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; a dedicated Lake-Mem music sting; tactical
inserts for the remaining battles when art is supplied.

---

## v1.21.34 — four more tactical inserts (Glass, Hollow/Mire, Cinder, Last Door)
Mapped the four uploaded maps to their battles by title/theme:
- BattleOfGlass → glass (BATTLE OF THE GLASS MARCHES, Yshan)
- BattleOfTheMire → hollow (BATTLE OF THE HOLLOW TIDE, Sphere of Mire)
- BattleOfCinderLadder → cinder (BATTLE OF THE CINDER LADDER)
- BattleOfFinalDoor → lastdoor (BATTLE OF THE LAST DOOR)
Each portrait PNG rotated 90° CW to landscape (893×596) into assets/art/
(battlemap_glass/hollow/cinder/lastdoor.jpg), preloaded in BootScene,
and the cfgs tagged with battleMapKey. The generic insert path added in
v1.21.33 handles them with no further code change — art under the field
covering the grid rect, procedural topo suppressed, thin scrim + faint
gridlines for legibility. All six off-world battles now have painted
maps; the siege and Thalos finale keep their bespoke procedural terrain
(no art supplied, and Thalos draws its own city layout).

STILL OPEN (minor): auto-use of clear-excess consumables by allied AI;
click-to-drop outside shops; a dedicated Lake-Mem music sting; inserts
for the siege/Thalos finale if art is supplied.

---

## v1.21.35 — allied auto-use of clear-excess consumables (the long-deferred item)
The "auto-use of clear-excess consumables by allied AI" item, deferred
since the v1.21.29 audit, is now implemented in BattleScene.
- New _alliedAutoConsume() runs at the end of each player turn (in
  _endPlayerTurn, before _runEnemyTurn). A quartermaster pass spends the
  SURPLUS of healing/cure consumables — anything in RIXLOR.inventory above
  a kept RESERVE (2 charges) — on allies who need it, so potions don't go
  to waste and the player needn't micromanage every heal.
- Priorities: cure a venomed ally first (highest value), else heal the
  most-wounded ally below 55% HP. Cheapest item first (small_flask before
  heal_potion; antidote before cure_potion) so big potions aren't
  squandered on a scratch. Capped at MAX_PER_ROUND (2) — a gentle drip,
  never a dump.
- Only heal/cure are auto-spent; wands, scrolls, oils, distractions etc.
  are always left to the player's [I] judgement. Reuses _battleItemEffects
  amounts and _battleConsumeKind so it stays in lockstep with the manual
  supply menu. Logged inline ("⚕ Quartermaster: …"); HelpOverlay [I] note
  updated.

STILL OPEN (minor): click-to-drop outside shops; a dedicated Lake-Mem
music sting; tactical inserts for the siege/Thalos finale if art supplied.

---

## v1.21.36 — Rixlor can eat tripe rations (enabled at last)
The eat menu (_eat in MinesScene) had explicitly excluded tripe rations
(v1.21.18 reserved them as throw-only taming bait), and the predicate also
required a ',' food glyph — tripe is '%' — so it was doubly blocked. The
effect code in _applyConsumable already handled tripe (11 + 1d8 satiety,
no HP). Fix:
- _eat predicate now includes any 'consumable'-slot item whose glyph is
  ',' OR is the tripe ration ('%'), removing the old return-false block.
- Tripe remains fully throwable (t) to tame creatures; eating is just an
  additional option.
- Desc updated to note it can be eaten (E) or thrown (t).
Result: standing on no corpse, pressing E lists the tripe ration; eating
it grants 11 + 1d8 satiety, consumes one, and passes the turn — exactly
like any other inferior food.

STILL OPEN (minor): click-to-drop outside shops; a dedicated Lake-Mem
music sting; tactical inserts for the siege/Thalos finale if art supplied.

---

## v1.22.00 — milestone consolidation + small misc fixes
Rolling the 1.21.x line up to the v1.22.00 milestone. The jam build is
feature-complete and stable: painted tactical inserts on all six off-world
battles, the reciprocal "regain bearings" skirmisher mechanic, the
40%-priced Void Bazaar with full buy/sell, allied quartermaster auto-use
of surplus healing, eatable tripe rations, the multi-screen overland
march with the full Island geography, and the narrative/temporal audit.

Small misc fixes this turn:
- spoilers.txt: demoted two ancient stray "(THIS RELEASE)" markers
  (v1.15.1, v1.16) that were never cleared — now exactly one current
  marker.
- BattleScene: the corner planet label is now legible over a painted
  tactical insert (small dark chip + light text) instead of the dim
  terrain-tint that vanished on the art.
- SpelljammerScene: the Void Bazaar prompt now reads "[P] ✦ Void Bazaar
  (buy/sell) ✦" so the sell function is discoverable from the deck.

STILL OPEN (minor, post-jam): click-to-drop outside shops; a dedicated
Lake-Mem music sting; tactical inserts for the siege/Thalos finale if art
is supplied.
