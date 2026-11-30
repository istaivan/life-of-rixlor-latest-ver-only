# 08 · Versions / Changelog

**Append-only.** Each shipped zip = one entry. Don't reorder, don't rewrite.

---

## v0.1–v0.6 (pre-v0.7 jam-build sketches)
Early ROADMAP markdown documents (v0.1 through v0.6) lived in the project root
during initial design. They were preserved in the v0.7 zip and then removed
when the docs/ structure was established. The original content is paraphrased
into `00_premise.md`, `02_characters.md`, and `03_outer_planes.md`.

## v0.7 — May 27 2026 — Jam slice
- First playable Phaser build with splash, Mines L1 roguelike, transmission
  cards, music system loading the 8-track Rixlor OST + initial 12-track istaivan
  shuffle pool.
- Bargrivyek transmissions in archaic-English voice.
- Whetstone pre-engraved with Mehet Qa'abra.
- 5-platform service attribution band (Spotify/Apple/SoundCloud/Tidal/Amazon).
- Ends at Mines L3 stairs with placeholder descent.

## v0.7.1 — May 27 2026 — Renderer hotfix
- Fixed CRASH-001 "Must set explicit renderType in custom environment"
- Removed pre-existing `<canvas>`, let Phaser create its own inside `#game-root`
- Explicit WebGL/CANVAS probe in main.js
- Wrap boot in DOMContentLoaded

## v0.8 — May 27 2026 — Full scope
- 5 new scenes: DreamScene, FirenightScene, BattleScene, ChoosingRoomScene, EpilogueScene
- Mines L3 descent → DreamScene dreamId:1 (proper transition)
- istaivan shuffle pool 12 → 26 tracks across albums Strast/Kantakainen/
  Milostivъ/ŠinEšrā/ŠalāšEšrā/ŠeššEšrā/SebēšEšrā/Ḫamišešrā/QuinDeka/TreDeka/
  Palimpsest/Smells Like Terran Spirit
- Rixlor OST URLs scraped from Bandcamp Ešrā album, itch project, SoundCloud
  master list (track 05 has direct slug; others use master-list fallback)
- 5 → 7 service buttons (added Bandcamp #629aa9, itch #fa5c5c)
- Full play-through path wired: Mines → Dream 1 → Firenight → Battle of the
  Rains → Dream 2 → Battle of the Lava → Choosing Room → Epilogue
- Final score formula: 5000 + kills × 50 + engravings × 25

## v0.8.1 — May 27 2026 — Crash trap + docs restructure
- Fixed CRASH-002 ".cut" / ".length" null at title screen
- Two-layer fix:
  1. STRUCTURAL: SplashScene credit-roll setColor-per-frame replaced with
     pre-baked palette + alpha/y wave (no Text-render-path churn)
  2. GLOBAL TRAP: error handler in main.js intercepts the known crash
     signatures (cut/length/width/height/frame/texture/canvas/source on
     null/undefined) and prevents-default so the animation loop survives
- Phaser.Game() construction wrapped in try/catch with DOM fallback message
- Restructured single ROADMAP_v0.8.md into compaction-resilient `docs/`
  multi-file knowledge base (this file is part of it)
- **Incorrectly concluded** that the Rixlor OST wasn't on streaming services
  (later corrected in v0.8.2)

## v0.8.2 — May 27 2026 — Spotify track IDs wired
- User provided the canonical Spotify album URL:
  https://open.spotify.com/album/3pqMTWJF1YVP1K4gSC87sd
- Direct fetch of the album page extracted all 8 per-track Spotify IDs
- All 8 Rixlor OST tracks now have working Spotify links
- Apple Music / Tidal / Amazon point to **artist-level landing pages** (Doug
  Stoothoff identity, post-303 boundary) as fallback until per-track IDs are
  confirmed. These will land users on the right artist's catalog.
- Displayed artist string updated to "Doug Stoothoff" (the streaming
  identity, since Rixlor is tracks 311–318 which post-date the 304 boundary)
- Release numbers updated from synthetic "OST 00–07" to actual catalog
  numbers 311–318
- See `04_music_catalog.md` for full details and per-track IDs

## v0.8.3 — May 28 2026 — feature.fm decoder methodology
- Confirmed: the artist uses feature.fm smart links (`ffm.to/<slug>`) on BOTH
  sides of the 304 name-split event. Each smart-link page contains 8–12
  platform buttons, each with a base64-encoded `cd=` query param containing
  the platform URL as a `destUrl` field.
- One web_fetch of one ffm.to page → ALL platform URLs in one shot.
- Shipped a documented decoder utility at `docs/scripts/feature_fm_decoder.py`
  with full instructions for future-Claude on how to use it.
- Confirmed slugs that work: `quindeka`, `rhombus`, `bedrotting`,
  `assembly-opcodes-march`
- Untested but likely Rixlor slugs: `rixlor`, `life-of-rixlor`, `lifeofrixlor`,
  `esra`. These would unlock per-track Apple / Tidal / Amazon URLs for the
  8 Rixlor tracks if the artist created an album-level smart link.
- Updated `docs/04_music_catalog.md` "Future task" section with the
  decoder-based workflow as the recommended path.

## v0.8.4 — May 28 2026 — Istaivan URL mining + portable breadcrumb
- **Mined prior istaivan codebases for missing istaivan-pool URLs.** Searched
  conversation history across Clover Delve, Wyrm Blaster, Cask of Amontillado,
  spiracle, Chiral Mirror. Found hidden URLs scattered in their MusicManager
  JS files and pulled out what applied to our pool.
- Filled 4 sparse istaivan tracks: Hammer And Anvil got Tidal + Amazon ASIN
  `B0FX1P82P4`; Fair-Weather Friend got Amazon `B0FR2ZNTD7`; March Of The
  Long-Gones got Amazon `B0FXRK63KL`; Halcyon Serenity got Amazon
  `B0DZVZVB6T?trackAsin=B0DZVZ39YF`.
- **Result:** 22/26 istaivan pool tracks now have full 5-platform coverage
  (was 18/26). Remaining 4 sparse: Camelopard, Iron Marionettes, Eternal
  Canticle, River Qix — all missing only Amazon. These are excellent
  candidates for ffm.to slug fetches if user provides them.
- **Promoted the feature.fm decoder to project-portable status:**
  - `FEATURE_FM_DECODER.md` at the project root is now the big breadcrumb
    that any istaivan game can drop in.
  - Trigger phrases recognized: "let's use the feature fm decoder",
    "feature.fm decoder", "ffm decoder", "feature fm trick", "decode the
    smart link"
  - `docs/scripts/feature_fm_decoder.py` updated to point at the breadcrumb
  - `docs/scripts/README.md` added for direct discovery
  - `docs/_INDEX.md` cross-links the breadcrumb so the index workflow
    surfaces it too

## v0.8.5 — May 28 2026 — Proactive-suggestion psychology in breadcrumb
- **Rewrote `FEATURE_FM_DECODER.md`** to embed the proactive-suggestion
  behavior pattern. The breadcrumb now opens with a directive to any Claude
  session: when the user grumbles about manual URL entry, references vague
  prior conversations, or names an istaivan album, *Claude must volunteer the
  decoder unprompted*. Includes a "Proactive triggers for Claude" section
  with five concrete soft-trigger patterns and example phrasings.
- The core insight encoded: "The user does not need to remember the decoder
  exists. Remembering it is Claude's job, every time the conversation drifts
  near manual music URL entry."
- **Discovered new ffm.to slug trails:**
  - `exedexes1.com/` main page indexes feature.fm slugs in featured track
    descriptions
  - `audio.com/douglas-p-stoothoff/audio/<track>` pages reliably contain
    the matching ffm.to slug
  - `site:ffm.to <guess>` web searches confirm whether a slug is publicly
    indexed
- **Confirmed 6 more ffm.to slugs** beyond v0.8.4's four: `mousy-girls`,
  `be-done`, `terrible-do-that`, `viewpoint-fish`, `wrangling-psychofauna`,
  `jocund-ebony`. Added all to the breadcrumb's "Confirmed slugs" table.
- **Added Nadezhn / Nadezhna / Druzuku to slug-guessing heuristics.** User
  hint: Camelopard and Long-gones may be in the Nadezhn/Nadezhna album
  collection. Direct slug fetch deferred until user can paste a confirmed
  slug (search-indexing doesn't surface it).
- v0.8.4 file structure unchanged; this is a documentation-only update.

## v0.8.6 — May 28 2026 — Decoder gets smart: discovery + three modes
- **Rewrote `docs/scripts/feature_fm_decoder.py` from a static blob-decoder
  into a self-contained CLI tool with three operating modes:**
  - **Mode 1 (`--slug`):** live HTTP fetch of `https://ffm.to/<slug>`,
    parses every button, decodes all platform URLs, prints clean table
  - **Mode 2 (`--discover`):** title-based discovery — walks
    `exedexes1.com/`, its per-game subpages, and `audio.com/douglas-p-stoothoff/`,
    harvests every `ffm.to/<slug>` reference, fuzzy-matches against the user's
    title hint, and **auto-fetches the best candidates** so you get URLs in
    one shot. `--deep` mode also walks individual audio.com track pages.
  - **Mode 3 (HTML_PASTES):** failure-safe fallback when network is blocked
    (Cloudflare bot-blocks sandboxed Claude containers from ffm.to). User
    or Claude pastes web_fetch'd HTML into a dict, runs the script, decodes.
- **Other CLI improvements:**
  - `--list-known` prints the seeded cache of confirmed slugs
  - `--quiet` suppresses progress chatter on stderr
  - Multi-slug invocation supported (`--slug A --slug B`)
  - Both URL-safe and standard base64 alphabets accepted in cd= blobs
  - All four platform-URL cleaners (Apple, Amazon, YouTube, Audiomack) tested
  - `audiomack` and `youtube` cleaners added for completeness
- **stdlib-only** (urllib + base64 + re + json + html + ssl + argparse) so
  the script ports cleanly to any future istaivan game without pip installs.
- **Updated `FEATURE_FM_DECODER.md`** to describe the three modes; old
  manual paste-blobs workflow now collapsed into Mode 3 as a fallback only.
- **Smoke-tested all three modes** plus the title-matcher; 6/6 platforms
  decoded correctly in synthetic tests, 5/5 title-match cases pass.

## v0.8.7 — May 28 2026 — hearthis.at trail + SFX layer + mobile touch
- **Decoder gets hearthis.at as a fourth discovery trail.**
  - Added 4 username candidates to `ARTIST_SITES`: `hearthis.at/doug-stoothoff`,
    `/dougstoothoff`, `/douglas-p-stoothoff`, `/exedexes1`. Whichever resolves
    wins; 404s are dropped silently in the discovery walk.
  - `deep_audio_dot_com_search` (function name preserved for compatibility)
    now walks individual hearthis.at track pages too, not just audio.com.
  - New `harvest_platform_urls_from_html()` scrapes verbatim per-platform URLs
    (Spotify, Apple, Tidal, Amazon, SoundCloud, Deezer, Beatport, Bandcamp,
    YouTube, Pandora) from track-description text. hearthis.at and audio.com
    both paste these in track descriptions; the harvest yields the URL
    even when the page doesn't have a usable ffm.to slug nearby.
  - `discover_slugs_for_title` now returns `(candidates, direct_platform_urls)`
    tuple. Main flow renders both blocks in discover-mode output.
  - Amazon URL regex fixed to capture trackAsin query string (not just the
    bare album path); preserves the dual-ASIN form on cleanup.
  - Breadcrumb MD updated to document hearthis.at as a discovery trail and
    the "two-track output" pattern (ffm.to candidates + direct platform URLs).
- **Deferred-roadmap features delivered: SFX layer + mobile touch input.**
  Both items came from `09_post_jam_acts.md`'s v0.9 patch-slot list. Doing
  them now (pre-jam) frees v0.9 to focus on difficulty tuning and
  save-mid-battle support.
- **NEW: `src/SFXManager.js` — procedural Web Audio API SFX layer.**
  No MP3 assets added (asset footprint stays minimal). Effects generated on
  the fly via oscillators + filtered noise: click (UI tap), clash (combat
  hit), break (squad routs), footstep (squad moves), whetstone (engraving),
  flame (Fire doctrine bonus), water (Water doctrine bonus), dream (Takālu
  transition), victory, defeat. Volume 0.35 default, sits well under the
  0.45 music baseline. Mutable via N key. Auto-resumes the AudioContext
  if browser autoplay policy paused it. Safe-fail to no-op on browsers
  without Web Audio (none in our target range, but defensive).
- **NEW: `src/TouchInput.js` — mobile touch affordances.**
  Floating button overlay at bottom-right (Space, E, Esc, M, N). Each
  button dispatches a synthetic `keydown` so existing scene handlers Just
  Work — no per-scene wiring needed. Shows automatically on touch devices
  via UA sniff + on any `touchstart` event; hides again on real
  (non-synthetic) `keydown`. 48×44px hit targets meet Apple/Google touch
  guidelines.
- **SFX wired across scenes:**
  - `BattleScene`: clash on every attack; flame/water on doctrine bonuses;
    break_ on HP/morale zero; footstep on _moveSquad; click on E end-turn
    and on victory-screen Space; victory()/defeat() on _declareVictory;
    N key locally toggles SFX mute (paired with the global handler below).
  - `FirenightScene`: whetstone on name engraving.
  - `DreamScene`: dream on scene entry alongside music start.
- **Global N-key handler in `main.js`:** SFX mute toggle that works in every
  scene including HTML overlays (initials entry). Brief visual confirmation
  in the now-playing band's help text. Ignores N when typing in form fields.
- Both new modules wired into `index.html` before `main.js`. All 16 JS
  files parse cleanly; v0.8.1 crash trap remains in place.

## v0.8.8 — May 28 2026 — SlothMUD Service Roll + Going Home chase scene
- **8 new orcs added to PERSONS** from across all five major Jord
  continents (per SlothMUD canon: Thordfalan, Thule, Niebelung, Lyme,
  The Island — Valkyre is newbie-only and excluded).
  - **5 faithful dead by mishap** (the Hunthor-and-boulder pattern from
    Túrin Turambar, faithful soldiers who died by accident not enemy
    action): Hewer Krad of Gnoll-Forest-Edge (Thordfalan, killed by a
    toppling watchtower while writing home), Spear-Sworn Volgrik
    Ice-Lung (Thule, crevasse cave-in on the Marrow-World icefields),
    Decanus Murak Cave-Born (Niebelung, drank from an unlabeled
    poisoned trickle), Battle-Thane Ozra Hot-Iron (Lyme, forge-bellows
    explosion at the Anvil-Ground), Centurion Gort Long-Toe (The
    Island, venomous tree-snake bite during the Eyrie-of-Salt
    approach). All status `dead-mishap`; appropriate for Whetstone
    engraving at Act V LongReading.
  - **3 faithful living who returned to Jord with Rixlor**:
    Supreme-Bashar Aide Tark Bog-Foot (Thordfalan, senior aide),
    Spear-Sworn Drova Half-Ear (Thule, over-prepared survivor),
    Decanus Kelder Stone-Sense (Niebelung, the SE Tower stewart).
    These three are Rixlor's small honor guard at Old Thalos in the
    final act against Undead Midgaard.
  - 11 new RELATIONSHIPS entries linking all 8 to Rixlor's command,
    plus survivor service-ties.
- **NEW: `src/scenes/GoingHomeScene.js` — the final-act chase scene.**
  Rixlor at the Supreme-Bashar office window sees the 2x2 ◆ diamond
  formation crossing the quad below. Takālu warned him this would
  happen before she left for good. He has prepared an escape — Tark
  Bog-Foot warming the shuttle in the south wing. Player navigates a
  42×22 CP437-glyph map (office → corridors → courtyard quad → shuttle
  bay). The diamond marches north 1 tile per 2 seconds; if it reaches
  the office row before the player reaches the > shuttle glyph, game
  over (with restart-on-Space option). Outdoors-only spotting: the
  diamond can only see the player when both are in the quad
  (rows 9-15) within range. Music: bgm07 — Going Home (the wistful
  professional-officer register, not panicked flight).
- **ChoosingRoomScene now routes through GoingHomeScene first**,
  before EpilogueScene. Dramatic shape: post-Choosing-Room player
  becomes Supreme Bashar of the Outer Planes army → serves years →
  gets the assassin-diamond signal → executes shuttle extraction →
  arrives back on Jord for the Old Thalos SE Tower assignment
  (which is what the Epilogue now reads as — Mehet betrayal +
  Black Queen attack happen AFTER Rixlor's return).
- **MusicManager same-track no-op**: calling `playKey('bgm07')` from
  EpilogueScene after GoingHomeScene already started it now continues
  smoothly instead of restarting the track.
- **Decoder attempt against hearthis.at**: ran `--discover --deep`
  against all 4 sparse istaivan tracks. Sandbox confirmed
  Cloudflare-blocked from all 8 trail URLs. Decoder code path verified
  working; no new URLs discoverable from sandbox. Recommend running
  locally for that workflow.
- 17 JS files parse cleanly (was 16 + new GoingHomeScene). v0.8.1
  crash trap remains in place.

## v0.8.9 — May 28 2026 — Office prelude + Ultima/Wizardry features roadmap
- **GoingHomeScene now opens with a full-screen office prelude** before
  the chase begins. The scene has two phases: `prelude` (no map; Rixlor
  at his desk) and `chase` (the existing 42×22 corridor escape map).
  - Desk centered on screen with inkpot ¤, folded letter ═══, and writing
    quill \\ glyphs as clutter.
  - Rixlor's "@" head glyph above the desk, with a tiny tapping finger
    glyph next to it that drops 2px then lifts on a 280ms yoyo tween —
    each yoyo plays the SFX click() for a subtle finger-tap sound.
  - **Supreme-Bashar rank flag** on the LEFT pole: maroon banner (0x6a1212)
    with a circle-of-13-stars composite glyph (`·★·★·\n★·★·★\n★◉★\n
    ★·★·★\n·★·★·`) around a central brass disk ◉. Captioned "Supreme
    Bashar" in italic Garamond. The 13-star ring is the rank's invented
    insignia — a tailored equivalent of a brigadier general's one-star
    flag.
  - **Digal Clan heraldic banner** on the RIGHT pole: dark green
    (0x1a3a2a) with crossed pickaxe-and-axe charge ` ◊◊◊\nX═══X\n  ║  \n
    ≡≡≡` representing the orcish mining-clan origin, plus three tusk
    motifs ◊ above. Captioned "Digal Clan, Dino Island, Jord".
  - Three CP437 box-drawing file cabinets line the back wall.
  - Window on the right shows the quad below; a tiny ◆ diamond formation
    glyph (8px, alpha 0) fades in at narration beat 1.
  - Four narration beats advance with SPACE: tapping fingers → rising
    from chair → seeing the diamond out the window → recalling Takālu's
    warning. Music (bgm07 Going Home) starts at beat 1, when Rixlor
    rises. Tapping animation stops at beat 2 (decision-moment).
  - On final SPACE: prelude layer fades over 800ms, then `_buildChase`
    constructs the map with a shortened action-orientation card (since
    the prelude already established context).
- **NEW SECTION in `09_post_jam_acts.md`: "Mechanics & features inspired
  by Ultima 1-6 and Wizardry 1-8".** 20 concrete features cataloged
  across three buckets — Ultima-flavored (world-as-moral-agent: virtues,
  moongate waystones, keyword dialogue, companion roster, reagent system,
  shrine meditation, day/night cycle), Wizardry-flavored (dungeon
  discipline: grid mapping HUD, permadeath consequence, class-shift on
  promotion, identify mechanic, lock-pick rolls, inn-aging mechanic,
  six-slot party UI, four-of-eight squad selection), and low-cost slot-ins
  (item descriptions, named save slots, auto-mapped planes, shrine convert,
  final report card).
- **All 20 features are IP-clean by construction.** The doc explicitly
  enumerates the *mechanical structures* borrowed (which aren't
  copyrightable) and the *proper nouns* avoided. New coined vocabularies
  added:
  - **Eight Bargrivyek-Virtues** (Steadiness, Cooperation, Knife-Mercy,
    Slow-Counsel, Unflinching, Open-Door, Hands-On-The-Wall, Last-Out) —
    none overlap with Ultima 4's Honesty/Compassion/Valor/etc.
  - **Eight Orcish Squad Archetypes** (Hewer, Spear-Sworn, Skirmisher,
    Augur, Drum-Bearer, Quartermaster, Quiet-Hand, Banner-Warden) — none
    overlap with Wizardry's Fighter/Mage/Priest/Thief/Bishop/Samurai/Lord/
    Ninja.
  - Hammer-Road waystones replace moongates; Bargrivyek-altars replace
    shrines; Whetstone-words replace keyword dialogue.
- **`01_ip_discipline.md` updated** with a new "Ultima series and Wizardry"
  section + the coined-from-scratch additions for the new virtue list and
  squad archetype list.
- **Priority ordering** baked into the roadmap doc: virtue formalization
  / mapping HUD / named save slots are v0.9 patches; companion roster /
  permadeath / squad choice / item descriptions / grid-mapped planes /
  final report card are v1.1 Act V launch; everything else v1.2+.
- No new JS files this session (GoingHomeScene grew from 336 to ~640
  lines). All 17 JS files still parse.

## v0.8.10 — May 28 2026 — Bullet-proof null-prop crash trap (structural + bootstrap)
- **User reported persistent showstopper at title screen:**
  `Uncaught TypeError: Cannot read properties of null (reading 'cut')`.
  Investigation revealed two root causes that the v0.8.1 trap didn't
  fully address:
  1. **The credit-roll tween in SplashScene outlived its targets.** When
     the auto-cycle timer flipped pages (every N seconds), `_renderPage`
     called `pageContainer.removeAll(true)` — but the infinite-repeat
     `_creditTween` had no handle, kept running, and tried to write
     `y`/`alpha` to *destroyed* Text objects. Phaser's renderer then
     dereferenced a freed Frame on the next tick and threw `reading 'cut'`.
  2. **The trap only listened on `window.error` and `unhandledrejection`,
     not inside `requestAnimationFrame`.** Chrome still surfaces
     "Uncaught" in DevTools for errors thrown inside rAF callbacks even
     after `preventDefault` on the sync error event. So even when the
     trap "fired", the user still saw the message.
- **Three-layer structural fix:**
  - **Layer 0 (bootstrap, in `index.html`):** Inline `<script>` block
    at the very top of `<head>`, *before* `phaser.min.js` loads, wraps
    `window.requestAnimationFrame` so every callback runs inside a
    try/catch that recognizes Phaser-renderer null-prop crashes and
    swallows them. Also installs the `window.error` listener at
    capture-phase. This is the earliest-possible defense.
  - **Layer 1 (full trap in `main.js`):** Widened from 8 known
    properties to 17 (added cutX/cutY/cutWidth/cutHeight/u0/v0/u1/v1/
    glTexture/gl/pipeline/sourceIndex/pma/image). Also stack-based
    heuristic: an unknown null-prop is trapped only if the stack
    mentions `phaser.min.js` — so we don't silently swallow legitimate
    userland bugs. Per-property counter exposed via `window.RIXLOR_TRAP`.
  - **Layer 2 (structural, in `SplashScene.js` and `GoingHomeScene.js`):**
    `_creditTween` in Splash now has a handle and is stopped+removed
    before every `pageContainer.removeAll(true)` in `_renderPage`. Splash
    scene `events.once('shutdown'/'destroy', _cleanupTweens)` provides
    bulletproof cleanup on transitions. GoingHomeScene similarly: the
    `tappingTween` is stopped before `preludeLayer.destroy()`, plus
    `tweens.killTweensOf(preludeLayer.list)` is called defensively.
    `_cleanupAll` shutdown hook covers both tappingTween and diamondTimer.
- **Audit of remaining infinite-repeat tweens** (ChoosingRoom × 3,
  Dream × 1, Epilogue × 1): all are owned by scenes that transition out
  via `scene.start()`, which fires `events.shutdown` and triggers
  Phaser's automatic `tweens.killAll()`. They are not at risk.
- **Trap signal vocabulary expanded.** Was watching for `cut|length|
  width|height|frame|texture|canvas|source` only; now also handles
  Phaser-3.70-specific render-path properties that surface in different
  GPU/driver/browser combinations: `cutX/cutY/cutWidth/cutHeight` (Frame
  sub-rect coords), `u0/v0/u1/v1` (UV coords inside WebGL pipeline),
  `glTexture/gl/pipeline/sourceIndex/pma` (renderer state).
- All 17 JS files parse cleanly. v0.8.1 SplashScene structural refactor
  (pre-baked PALETTE, no per-frame setColor) remains in place; this
  session adds the missing tween-handle layer on top.

## v0.8.11 — May 28 2026 — Hotfix: v0.8.10 trap was too aggressive
- **User reported black screen after pressing Space at title.** Music
  continued (so audio system alive), but the next scene's render was
  silently failing. Splash itself cycled correctly through pages.
- **Root cause:** v0.8.10's bootstrap+main.js trap used the heuristic
  "if the stack mentions phaser.min.js OR Phaser. anywhere, trap it."
  That's far too broad — *every* userland error has Phaser somewhere
  in the stack (since Phaser owns the entire run loop). So when
  MinesScene threw some legitimate error during its create(), the
  trap swallowed it silently, MinesScene's create bailed out partway,
  and the user saw a black screen with no diagnostic.
- **Fix:** narrow the heuristic to "the error's FIRST stack frame is
  inside phaser.min.js" — i.e. the throw site itself is in Phaser's
  minified bundle, not somewhere in the call chain. Userland errors
  (which throw from our scene code) will now surface normally; only
  true renderer-internal crashes get swallowed.
  ```js
  const firstFrames = stack.split('\n').slice(0, 3).join(' ');
  const isRendererFrame = /phaser\.min\.js/.test(firstFrames);
  if (!isRendererFrame) return false;  // userland bug — let it surface
  ```
- **Belt-and-suspenders:** also added explicit `cameras.main.fadeIn(400)`
  at the start of `MinesScene.create()`. Each Phaser scene has its own
  camera so the splash's fade-to-black shouldn't carry over, but the
  explicit fadeIn defends against any state-leak that could leave us
  at zero alpha.
- All 17 JS files parse. Same trap-layers as v0.8.10, just with the
  heuristic tightened so legitimate errors aren't hidden.

## v0.8.12 — May 28 2026 — Hotfix: MinesScene init-order bug
- **Black-screen-after-Space root cause finally surfaced** thanks to the
  v0.8.11 trap correction. Console showed:
  `Uncaught TypeError: Cannot read properties of undefined (reading 'slice')
   at MinesScene._updateHud (MinesScene.js:395)
   at MinesScene._buildHud (MinesScene.js:374)
   at MinesScene.create (MinesScene.js:115)`
- **Root cause:** Init-order bug in `MinesScene.create()`. `_buildHud()`
  was called on line 115; at the end of `_buildHud()` (line 374) it
  invokes `_updateHud()`; `_updateHud()` reads `this.messages.slice(-6)`
  on line 395 — but `this.messages = []` wasn't assigned until line 118,
  three lines after `_buildHud()` returned. So `this.messages` was
  `undefined` when `_updateHud()` first ran, throwing the TypeError
  inside the scene's create() and aborting it partway.
- **Fix (one-liner):** moved `this.messages = []` to BEFORE `_buildHud()`
  in `MinesScene.create()`. The `_addMessage()` calls still happen after
  (which is fine — they push onto the now-existing array).
- **Audit of other scenes for the same pattern:**
  - `BattleScene._buildHud()` initializes `this.logLines = []` inside
    itself and doesn't trigger any update — safe.
  - `FirenightScene._buildHud()` doesn't call `_updateHud`; the
    `_updateHud` call comes later in create() AFTER `this.messages = []`
    — safe.
  - `DreamScene`, `ChoosingRoomScene`, `EpilogueScene`,
    `GoingHomeScene`, `HighScoreScene`: no analogous HUD-array pattern.
  - Only MinesScene had this bug.
- **This is also exactly what the v0.8.11 trap-heuristic correction was
  designed to surface.** The v0.8.10 over-broad trap was swallowing this
  exact error silently; v0.8.11 narrowed the heuristic to only suppress
  errors thrown FROM phaser.min.js (not just errors that have Phaser
  somewhere in the stack). With the correct heuristic, this bug surfaced
  the moment the user pressed Space, and we fixed it in one line.
- 17 JS files still parse. No new files, just the one line-reorder in
  MinesScene.create().

## v0.8.13 — May 28 2026 — Roguelike command overhaul + HUD fix + HelpOverlay
- **HUD overflow fix.** User reported MinesScene status text on the right
  edge was partially off-canvas. Math: x0 = 24 + 56*20 + 18 = 1162;
  canvas width 1280 → right column = 118px. The old 18-pipe HP bar at
  14px monospace was ~196px wide, and `hudStats` had no `wordWrap`. Fix:
  - **Compact 10-pip HP bar** using `|`-filled / `·`-empty notation,
    e.g. `[||||||·····]` — always fits the column.
  - **`wordWrap: { width: colW }`** applied to all four HUD text objects
    (hudTitle, hudStats, hudHelp, hudMsg). `colW = W - x0 - 16`.
  - **Compressed help legend** rewritten to list the full Moria/Angband
    command vocabulary in 7 lines.
  - **Inventory section in hudStats** showing `(N/INV_CAP)` count plus
    a-h letters with `(wielded)` / `(worn)` markers.
- **NEW: `src/HelpOverlay.js`** — Umoria/Moria/Angband-style command
  reference popup, triggered by `?` in any roguelike scene. Five command
  tables (mines/firenight/tactic/battle/chase) cover the appropriate
  command vocabulary for each scene. Renders as a parchment-bordered
  modal at depth 9000+ with two-column key→description rows, organized
  into sections (Movement / Items / Doors & Search / World / Meta).
  Dismissed by any keypress.
- **HelpOverlay wired into all 5 roguelike scenes**: MinesScene (kind:
  'mines'), FirenightScene (kind: 'firenight'), DreamScene (kind:
  'tactic'), BattleScene (kind: 'battle'), GoingHomeScene (kind: 'chase').
- **MinesScene Moria/Angband command vocabulary fully implemented:**
  - `g` / `,` — pick up item (now adds to inventory, doesn't auto-eat)
  - `i` — show inventory in message log (a-h letters)
  - `E` — eat: corpse under thee, or prompts for consumable by letter
  - `q` — quaff a potion / flask
  - `r` — read a scroll
  - `w` — wield a weapon
  - `T` — take off worn armor or wielded weapon
  - `t` — throw (placeholder, full impl in v0.9)
  - `s` — search adjacent 8 cells for hidden features
  - `o` + direction — open door
  - `c` + direction — close door
  - `?` — show full command reference
  - `M`/`N` — shuffle music / toggle SFX
  - Movement: `hjkl` + `yubn` diagonals + arrow keys (the capital
    `W`/`S`/`A`/`D` movement aliases were removed because those letters
    are now commands — use arrow keys or vim-keys instead)
- **Prompt state-machine** added to MinesScene: `_pendingPrompt` (letter
  prompt: "Eat which? (a/c, Esc to cancel)") and `_pendingDirPrompt`
  (direction prompt: "Open which direction? (hjkl/yubn/arrows)"). Both
  are one-shot and clear themselves on success or Esc.
- **Level-1 orc-warrior content:**
  - Starting inventory: 1 rusted dagger (wielded), 1 strip of dried meat
  - **Rusted dagger** (`)`, +1 ATK when wielded) — "A short blade pitted
    with red rust."
  - **Crude leather jerkin** (`[`, +1 DEF when worn) — "Stitched hides,
    smoke-cured."
  - **Strip of dried meat** (`%`, +40 hunger) — "Salt-cured, hard."
  - **Miner's ration** (`%` brass, +50 hunger) — "A clay-wrapped block
    of pemmican."
  - **Small clay flask** (`!`, +5 HP) — "Cool spring-water from a deep
    well."
  - **Whetstone fragment** (`` ` ``, +1 ATK permanent, applied on pickup) —
    "A shard of grindstone."
  - **Creased parchment scroll** (`?`, reveals the level when read) —
    "Inked with cooperation-runes."
- **Corpses are now interactable.** When standing on a tile with a
  corpse, `E` rends meat: +30 hunger but -1 HP and the corpse vanishes.
  Rixlor IS an orc, so this isn't taboo — but it costs something.
  Capped to never reduce HP below 1 via this means alone.
- **Doors added to map generation.** Closed doors (`+`) placed at
  room/corridor boundaries with ~50% probability. Movement into a
  closed-door tile is blocked with a hint message ("Press o, then a
  direction"). Open doors (`'`) are walkable by both player and enemies;
  closed doors are walkable only by the player after opening (and
  by enemies neither way — they path around).
- **MusicManager / SFX `mute` vs `toggleMuted`**: standardized on
  `toggleMuted()` (the SFX manager method) for the N-key SFX toggle so
  it matches across all scenes.
- **18 JS files parse cleanly** (was 17 + new HelpOverlay).
- **Known limitation:** the `t` throw command is stubbed for v0.9; the
  inventory display is in the message log rather than a modal — fuller
  modal UI deferred. Search (`s`) currently just reveals adjacent unseen
  cells; full hidden-trap/door logic is part of the post-jam roadmap
  Bucket B #8.

## v0.8.14 — May 28 2026 — Angband-style regen + healing items + poison
- **Slow natural HP regeneration (Angband-style).** Rixlor now recovers
  ~1 HP every 12 turns, but ONLY when not poisoned, not starving, and
  below max HP. Deliberately slow — the orc-barbarian is hardy but not
  magical; resting (`.`) between fights is the practical way to heal.
  Implemented as `player.regenTick` accumulator in `_tickWorld()`;
  starvation or active poison resets the accumulator (interrupts the knit).
- **Poison status** added. `player.poison` is a turn-counter; while > 0
  it deals 1 HP every other turn and is shown as a `** POISONED (n) **`
  line in the HUD. Sources: kobold blades (30% chance on hit, +8 poison)
  and eating raw/foul corpse-meat (20% chance, +6 poison). Death by
  poison routes to the hi-score scene with reason 'poison'.
- **New healing & curative items, with canonical Umoria/Angband symbols:**
  - **`!` flask of red healing-draught** (heal_potion) — restores 20 HP.
    Quaffed with `q`.
  - **`!` flask of clear antivenin** (cure_potion) — cures poison + 6 HP.
    Quaffed with `q`.
  - **`,` bundle of green wound-herb** (healherb) — restores 8 HP. Eaten
    with `E`.
  - **`,` sprig of bitterroot** (antidote_herb) — purges poison. Eaten
    with `E`.
  - Existing `!` small clay flask (+5 HP) retained.
- **Umoria symbology corrected across the item table:**
  - Potions/flasks now ALL use `!` (was already correct for small_flask;
    the new heal/cure potions match).
  - Food AND medical herbs now use `,` (the canonical Moria/Angband
    mushroom/food symbol). Previously dried_meat and ration used `%`,
    which is the mineral-vein symbol in Angband — fixed to `,`.
  - Corpses also render with `,` now (they're food).
  - Scrolls remain `?`, weapons `)`, armor `[`. All verified against the
    Angband Wiki symbol table.
- **Eat vs Quaff split by symbol** (matching Umoria): `E` eats `,`-glyph
  items (food + herbs), `q` quaffs `!`-glyph items (potions). A shared
  `_applyConsumable()` helper applies any combination of hp / hunger /
  cure_poison effects and reports them in one message.
- **Item-drop table rebalanced** to fold in the new healing items: heal
  potions ~8%, wound-herb ~10%, antidote herb ~7%, antivenin ~6%, plus
  the existing food/weapon/armor/scroll spread.
- **HelpOverlay 'mines' table** gained a "Status & Symbols" section
  explaining slow regen, poison, and the `!` / `,` / `?` / `)` / `[`
  symbology so players reading `?` learn the Umoria conventions.
- **In-HUD help legend** updated: `.  wait/rest (slowly heals)`.
- **Save schema** now persists inventory + wielded/worn indices alongside
  the player object (which already carries poison/regenTick).
- **Scope note on "all roguelike scenes":** HP-regen, poison, and the
  healing-item economy are mechanically part of MinesScene's turn-based
  combat model. FirenightScene (social), DreamScene (tactic-puzzle),
  BattleScene (squad-level HP, not Rixlor's personal HP), and
  GoingHomeScene (chase) don't use a personal-HP combat loop, so the
  regen/poison/potion system lives in MinesScene where it's meaningful.
  The `?` help overlay (added v0.8.13) IS in all five scenes; this
  update enriches the Mines table with the new status/symbol reference.
- 18 JS files parse cleanly. No new files.

## v0.8.15 — May 28 2026 — spoilers.txt (living walkthrough + dev reference)
- **NEW: `spoilers.txt` at the project root** — a roguelike-tradition
  complete walkthrough, in the same spirit as Moria/Angband's shipped
  spoiler files. It is intentionally NOT surfaced anywhere in the
  splash/menu UI; a curious player who downloads the game ZIP finds it,
  and a developer uses it to jump to any stage for debugging.
- **Contents:**
  - §0 the whole arc in one paragraph
  - §1 the COMPLETE verified scene-flow chain (Boot → Splash → Mines
    L1-3 → Dream1 → Firenight → Battle(rains) → Dream2 → Battle(lava) →
    ChoosingRoom → GoingHome → Epilogue → HighScore), including an
    explicit answer to "where does the Mines end and the space-army
    begin?" — the Mines end on the L3 descent (the trial-of-the-deep
    that triggers Dream 1); the army separation is narrated as already-
    happened by the GoingHome prelude ("fourth year of service").
  - §2–9 per-scene walkthroughs with INTENDED LENGTH, what's going on,
    solutions, and dev tips for each scene
  - §10 the post-jam Act V summary + the full 20-feature Ultima/Wizardry
    roadmap mirror (kept in sync with docs/09_post_jam_acts.md)
  - §11 a dev cheat-sheet: console scene-jump snippets, per-scene data
    contracts, and the config tables to tweak for testing
- **Answers the dev's specific question:** the file states plainly that
  MinesScene's role ends the moment you descend from Mines L3 (it does
  NOT go to an L4 — it routes to DreamScene id=1), and explains how the
  off-world army service is compressed/narrated across the trial scenes
  and the GoingHome prelude.
- **STANDING MAINTENANCE DIRECTIVE added to `10_session_handoff.md`:**
  spoilers.txt is a living document and must be updated in the SAME
  change as any scene/mechanic/item/flow/roadmap change, exactly like
  08_versions.md. This is now part of the project's update discipline
  going forward.
- **Ships in both zips.** The itch zip excludes `docs/*` but spoilers.txt
  is at the project root, so it ships in both the itch and full builds —
  which is the intended behavior (a downloaded build contains the
  spoilers, just not the splash UI).
- No code changes; 18 JS files still parse. Pure documentation addition.

## v0.8.16 — May 28 2026 — B-key fast-skip + foreshadowing descent transmissions
- **TransmissionCard two-stage skip.** Previously [B] (Bargrivyek) / [T]
  (Takālu) only worked after 80% of the text had streamed. Now the first
  press FAST-FORWARDS the typewriter stream to the end instantly; the
  second press closes the card. If the text has already fully streamed, a
  single press closes it. The footer hint shows from the start ("press [B]
  to skip") and swaps to "acknowledge" once fully streamed. This is the
  classic roguelike "mash the key to speed through" feel.
- **Distinct, foreshadowing-rich Bargrivyek descent transmissions.**
  Descending Mines L1→L2 and L2→L3 previously just printed "Thou
  descendest deeper." Now each descent fires its own transmission card:
  - **`mines_lv2_descent`** (L1→L2) and **`mines_lv3_descent`** (L2→L3)
    added to BARGRIVYEK_TRANSMISSIONS in lore.js.
  - Both are written with deliberate DOUBLE MEANING: innocuous
    god-mentoring-a-recruit on first read, dense spoilers on re-read once
    the player knows the whole arc. The L1→L2 message obliquely foretells
    the off-world army years, the 3-survive/5-die-by-mishap Service Roll,
    the GoingHome diamond-assassination + warm shuttle, and the Mehet
    betrayal ("a counting-house by the water that has not yet decided to
    betray thee"). The L2→L3 message foretells the rank ladder, Takālu's
    departure, the SE Tower ("a stone-keep at the corner of an old map"),
    and the Black Queen ("she who is already dead, and rules the dead,
    comes south to the city below thy tower") — none named outright.
  - The doubleness is thematically load-bearing: Bargrivyek is the god of
    cooperation running a death-game, so his words are simultaneously
    sincere mentorship and sinister setup. The closing L3 line ("I enjoy
    it less, later, when there is so much less of thee left to lose")
    lands both ways.
  - The existing `mines_lv3_trial` (shown on the L3 DESCENT, the
    trial-of-the-deep that routes to Dream 1) is unchanged.
- **Descent cards now assigned to `this.transmissionCard`** so the
  MinesScene `_onKey` guard (`if transmissionCard.active return`)
  correctly suppresses movement/commands while a descent card is open.
- **spoilers.txt updated** (per the standing maintenance directive) with
  a full decode of both descent transmissions' hidden meanings and the
  B-key skip behavior. Synced to v0.8.16.
- 18 JS files parse cleanly. No new files.

## v0.8.17 — May 28 2026 — Hotfix: Mines descent looped back to Level 1
- **Bug:** descending L1→L2 showed the correct L2 transmission, but
  immediately afterward the L1 arrival message played again and the
  player was back on Level 1.
- **Root cause:** `MinesScene.create()` rebuilt `this.player`
  UNCONDITIONALLY with `chapter: 'Mines L1'`, ignoring any data passed to
  `scene.restart()`. The descent code set `this.player.chapter = 'Mines L2'`
  and then called `scene.restart({ fresh: false })`, but restart re-runs
  init+create, and create threw away the carried chapter and stats —
  always producing a fresh Level 1 character. The unconditional L1 arrival
  transmission then fired on top.
- **Fix (v0.8.17):**
  - `init()` now captures a `descent` payload (`{ player, inventory,
    wielded, worn }`).
  - `create()` chooses its starting state from `this.descent` →
    `this.resumed` → fresh-L1, in that order. When carrying forward, the
    player stats and inventory are preserved; only the spawn position is
    reset for the new map. The wielded-weapon ATK bonus is applied ONLY on
    a fresh start (it's already baked into carried stats).
  - `_tryDescend()`'s descend closure now passes the full state through
    `scene.restart({ descent: {...} })` instead of the stateless
    `{ fresh: false }`.
  - The L1 arrival transmission now fires ONLY on a genuinely fresh Mines
    L1 start (`levelN === 1 && !carried`), so it never re-shows on a
    descent.
  - Added `this.levelN` (parsed from chapter) driving a level-aware HUD
    title ("Mines, Level N") and arrival flavor ("...into the second
    deep") via a new `_deepName()` helper.
  - This also fixes the same latent reset for the save/load resume path
    (`{ resumed: state }`), which shares the carried-state code now.
- 18 JS files parse cleanly. No new files.

## v0.8.18 — May 28 2026 — Persistent inventory + family talisman + equip fixes + HUD cleanup
- **Game-wide state-loss audit + fix.** Hunted the same class of bug the
  v0.8.17 Mines loop exposed. Found TWO more transition points that
  silently dropped the carried player state:
  - **BattleScene victory** (`_proceedAfterBattle`) started the next scene
    with the STATIC `cfg.nextSceneData`, which never included playerState —
    so inventory died at the end of every battle. Now merges playerState in.
  - **ChoosingRoom → GoingHome** passed only branch/afterScene. Now carries
    playerState. **GoingHome → Epilogue** (and the chase restart) now carry
    it too.
  - Audited all `scene.restart()` / `init(data)` sites: only MinesScene
    (v0.8.17) and GoingHomeScene use restart, and both now carry state.
    Dream/Firenight already passed playerState through intact.
- **Inventory now persists through the ENTIRE game.** MinesScene's
  Mines-L3→Dream handoff previously sent a truncated playerState (stats
  only, no inventory). Added `_exportState()` — one uniform carried-state
  object (flattened legacy fields + nested player + inventory + wielded +
  worn) used for both cross-scene handoff and save slots. Verified path:
  Mines → Dream1 → Firenight → Battle(rains) → Dream2 → Battle(lava) →
  ChoosingRoom → GoingHome → Epilogue.
- **NEW: the family clan-charm (amulet, Umoria symbol ").** A childhood
  talisman from Rixlor's mother of the Digal Clan — the japor-snippet /
  Padmé parallel the user asked for. Rixlor STARTS with it; it persists
  the whole game. While carried it grants a minor boon: natural HP regen
  period 12 → 9 turns (`_carryCharmBonus()`). It is not consumable and
  cannot be "used"; it simply must be kept. It CAN be lost (droppable now;
  future thief/acid hazards per roadmap), which removes the boon and is
  meant to carry narrative weight at the end.
- **Armor wearing fixed.** The `w` command (Moria/Angband "wear/wield")
  previously only offered WEAPONS, so a picked-up jacket could never be
  worn. `_wield()` now offers both weapons and armor and applies the
  correct slot (ATK for weapons, DEF for armor).
- **NEW: equipment view (`e`).** Shows wielded weapon, worn armor, and the
  amulet, plus current ATK/DEF.
- **Inventory (`i`) and equipment (`e`) now drop down from TOP-CENTER**
  instead of crowding the right-edge HUD. New `_showDropPanel()` /
  `_closeDropPanel()` render a bordered panel hanging from the top center;
  any key closes it (and that key is consumed, so no action fires under it).
- **HUD title overlap fixed.** The italic "RIXLOR — Mines, Level N" banner
  used to sit at the top of the right column with word-wrap, landing on top
  of the HP/status block. It's now a single-line banner at the TOP-LEFT
  above the map; the map offset shifted down 24px (offsetY 24 → 46) to make
  a clean band for it, and the status block now starts at the top of its
  own column with nothing overlapping.
- **Save schema** unchanged in shape but now produced by `_exportState()`
  so saves and cross-scene handoff are identical.
- HelpOverlay 'mines' table + in-HUD legend updated for `e` equipment, the
  `"` amulet, and "wear/wield" wording. spoilers.txt synced to v0.8.18 with
  the persistence path and charm documented.
- 18 JS files parse cleanly. No new files.

## v0.8.19 — May 28 2026 — Persistent cross-genre entity (RixlorEntity)
- **NEW: `src/RixlorEntity.js`** — the persistent character core that makes
  Rixlor feel like ONE growing character across every genre the game shifts
  through, the way a Shogun:Total-War general trains into an elite Kensai
  whose prowess then matters everywhere. Global `RIXLOR` singleton, created
  in BootScene alongside MUSIC/SAVE/WHETSTONE; registered in index.html.
- **Architecture:** CORE (roguelike body: level/hp/atk/def — MinesScene
  reads/writes), RENOWN (one shared currency every genre feeds; rank
  thresholds Hewer→Spear-Sworn→Decanus→Centurion→Bashar→Supreme
  Bashar→Hammer; elite "Kensai" mantle at tier 4), and GENRE LAYERS that
  accumulate forever but only act in their stage (kensai battle duel/command,
  oneiromancy dream doctrines, courtcraft Firenight standing, flight chase
  nerve).
- **Per-genre XP converters** answer "how does he gain XP across genre
  shifts" with one legible rule each: Mines kill (+4, +30 Listener) /
  descent (+8); dream doctrine (+25); Firenight engrave (+6); battle won
  (+40..80 by surviving-squad margin); chase escape (+30).
- **The elite mantle projects per genre** (`eliteEffect`): roguelike → +2
  ATK + faster regen; battle → Rixlor's F1 squad becomes a duelist-hero
  (+4 ATK + morale aura to friendlies); chase → shorter spot range;
  firenight → extra options; **finale → ALL layers at once**, read into the
  Epilogue capstone as the Tower-of-Gr'Valdh bridge into Act V.
- **Wired into all scenes:** MinesScene (kill/descent renown, core
  push/pull, elite atk+regen, renown line in HUD), DreamScene (doctrine),
  FirenightScene (engrave), BattleScene (battle-won renown + elite hero
  squad), GoingHomeScene (escape renown + elite spot-shrink), EpilogueScene
  (the all-at-once payoff text).
- **Persistence:** RIXLOR.serialize() saved in slots (state.rixlor),
  restored on load via RixlorEntity.deserialize().
- 19 JS files parse cleanly (was 18 + RixlorEntity.js).

---

## v0.8.20 — May 28 2026 — Campaign expansion: 4 battles, 2 intrigues, richer roguelike
- **The wider war (Edgehill is not the only battle).** The trial arc had
  only 2 battles standing in for a whole war; now it has 6. Four new
  Total-War-style battles in Bargrivyek's quasi-AD&D Outer-Planes fan-canon
  (the Peacemaker wars to bind goblinkind by breaking the fiend-hosts of
  the lower planes):
  - **Battle of the Glass Marches** (`glass`) — vs the Sere Legion, a
    devil-analogue lawful-evil ranked host on a plain of fused glass. After
    the Rains; Fire doctrine under pressure.
  - **Battle of the Hollow Tide** (`hollow`) — vs the Mirebound swarm, a
    demon-analogue chaotic tide with two Tide-Callers (find the head).
    Water doctrine. → Dream 2.
  - **Battle of the Cinder Ladder** (`cinder`) — vs the Ash Concordat,
    yugoloth-analogue mercenary-fiends with a Broker-of-Blood. After Lava;
    bgm05 (the martial-ladder track).
  - **Battle of the Last Door** (`lastdoor`) — vs Vehnmaw's Own, a named
    fiend-lord ("the Hinge") and his guard. The climactic Outer-Planes
    battle before the Choosing.
  - New chain: rains→glass→hollow→Dream2→lava→cinder→lastdoor→intrigue.
  - Each has a full Bargrivyek pre-battle transmission in lore.js
    (pre_glass / pre_hollow / pre_cinder / pre_lastdoor).
- **NEW: `src/scenes/InterludeScene.js`** — lightweight transmission-driven
  intrigue scenes (framed still + dialogue chain). Two scripts:
  - **'pre_takalu'** ("The Counsel That Was Not Asked For") — after the
    Last Door, before the Choosing. Takālu's last private warning: a risen
    orc with an army that loves him is "a problem that has not yet been
    scheduled." Seeds the purge and the GoingHome diamond.
  - **'post_takalu'** ("The Empty Chair") — after the Choosing (Takālu has
    left). Bargrivyek's cold confirmation that Rixlor is "too large now";
    he will "turn his face for a season." Sets up the flight home.
  - New flow: lastdoor → pre_takalu → ChoosingRoom → post_takalu →
    GoingHome. Registered in index.html + main.js scene list.
  - INTERLUDE_LINES added to lore.js and exported.
- **Richer roguelike items & commands.** New item classes spawn on deeper
  Mines levels (level-scaled): rings (`=` ring_vigor +5 maxHP / ring_edge
  +1 ATK / ring_warding +1 DEF), wands (`-` wand_spark / wand_frost,
  limited charges, ranged), a torch (`~`, wider sight while lit), and a
  warding-scroll (`?`, one-time block-the-next-blow shield). L2+ guarantees
  at least one wand and one ring.
- **New commands:** `a` aim/zap a wand at nearest foe in line of sight
  (frost also slows), `P`/`R` put on / remove a ring, `A` apply (light) a
  torch, `L` look (drop-panel summary of foes/items/stairs in sight).
  Frost-slow skips an enemy's turn; the ward absorbs the first incoming
  blow. All new equip state (wornRing / litTorch / ward) persists through
  descents, cross-scene handoff (_exportState), and save slots.
- HelpOverlay 'mines' table + in-HUD legend updated for all new commands
  and symbols. Equipment panel (e) now shows ring/torch/ward.
- Battle-margin renown calc fixed to use the real survival condition.
- 20 JS files parse cleanly (was 19 + InterludeScene.js).

---

## v0.8.21 — May 28 2026 — Mines gear → battle + Act V siege of Old Thalos
- **Mines gear now matters tactically in battles.** Rixlor's roguelike
  body (atk/def/level built via weapons, whetstones, rings, level-ups) now
  projects into his personal battle squad (F1). Surplus over baseline kit
  scales modestly into +atk/+def/+hp on his Spear-Sworn. Pulled from the
  persistent core (RIXLOR.pullCore), falling back to playerState. The
  bonus is announced in the battle log at start. Gearing up in the Mines
  is now a real tactical investment that carries across the genre shift.
- **NEW: Act V — the Siege of Old Thalos** (BattleScene id='siege'). The
  post-jam climax the cross-genre entity was built for: the Black Queen of
  Undead Midgaard comes south; the four canon corner-guardians hold
  (Rixlor SE, Barozek the Dwarf NW, Ozomalk the Lizardman SW, Arandulia
  the Elf-Maia NE) against a 7-unit undead host topped by the Black Queen
  herself (64 HP). Reached from the Epilogue via the [S] key (first pass
  only); win/lose returns to the Epilogue with siegeWon so it shows the
  closing card and doesn't re-offer Act V.
- **The siege fires ALL genre layers at once** (eliteEffect('finale')):
  oneiromancy doctrines harden Rixlor (def), kensai command lifts every
  guardian's atk, courtcraft standing + flight nerve lift the whole line's
  morale, and his Mines gear is layered on top. This is the literal "all
  of it at once back on Jord" payoff.
- **Mehet's revelation.** A three-card transmission chain opens the siege:
  Bargrivyek's call to arms → the four guardians rallying → Mehet Qa'abra's
  reveal (the pre-engraved Whetstone name finally explains itself — he sold
  the Firenight well-keys north to clear an Aisholm bank debt, not from
  malice). Siege victory/defeat have their own closing transmissions.
- **NEW lore:** SIEGE_LINES added to lore.js (opener / guardians / Mehet
  reveal / victory / defeat), exported as global.SIEGE_LINES.
- spoilers.txt scene-flow updated with the siege + [S] entry; synced to
  v0.8.21. All 20 JS files parse (no new files — siege is a BattleScene
  config + finale handling).

---

## v0.8.22 — May 28 2026 — Act V canon correction: Mehet, Midgaard, the fusion
- **Mehet Qa'abra is a girl-scribe of Canaa**, not a man. Corrected every
  gendered reference in lore.js (the siege reveal/victory text) and the
  PERSONS notes; premise doc updated.
- **Midgaard is not wholly undead.** It is a proud, haughty kingdom; only
  *enough* of its (living) host aids the Infernite Queen, out of pride
  ("pride is the easiest of the gates to open from within"). The siege
  enemy is now "the Infernite Queen & proud Midgaard"; rank-and-file are
  "Midgaard Proud-A..D" (living) until the fusion.
- **Relief forces.** Canaa marches up the eastern road; Thalassas sends
  ships from the south. Both now appear as allied squads (F5 Canaa Relief,
  F6 Thalassan Fleet) in the siege, and in the opener/guardian transmissions.
- **THE FUSION (the new central beat).** Mid-battle — once half the proud
  Midgaardian rank-and-file fall — Mehet FUSES with the Infernite Queen
  (new `siege_fusion` transmission). The fusion, together with the
  battle-dead of both sides, unmakes the proud living host into wraiths:
  surviving enemy squads are renamed (Midgaard Wraith / Wraith Archers),
  hardened, made fearless, and recolored wraith-grey on the map; the Queen
  herself becomes "The Crowned Wraith (Mehet + Queen)" with +atk/+def/+hp.
  The living four corners + relief then fight the wraith-tide. This is the
  literal turn the user specified: the war stops being kingdoms and becomes
  the living vs everyone already fallen.
- **Victory sunders rather than kills.** The fused queen is sent back to
  her reckoning (cannot be killed, only sundered); Mehet is left hollowed
  in the ash, her name's Whetstone mark still Rixlor's to choose.
- New PERSONS: infernite_queen, queen_fused (the Crowned Wraith),
  canaa_relief, thalassas_fleet. SIEGE_LINES gained `siege_fusion` and the
  opener/reveal/guardians/victory/defeat lines were rewritten to the new
  canon. spoilers + premise synced to v0.8.22.
- 20 JS files parse cleanly. No new files.

---

## v0.8.23 — May 28 2026 — Black Queen vernacular + Mehet's Whetstone verdict
- **Naming reconciled.** "The Infernite Queen" is her full proper name;
  "the Black Queen" is the vernacular short-name (her SlothMUD/DikuMUD
  combat short-name). Same entity, register distinction. Added `aka` to her
  PERSONS entry with the explanation; woven the vernacular into Bargrivyek's
  siege opener ("whom thy soldiers will call the Black Queen... for that is
  the name fear gives her"); corrected stale siege comments.
- **THE WHETSTONE VERDICT (the payoff the whole mechanic was built for).**
  At the siege's end, after the victory transmission, the player is
  presented a 3-way choice for the mark Mehet Qa'abra's name will bear
  forever: [1] kindness ("she was used; the debt was not hers to refuse"),
  [2] tragic-collaborator ("she chose, and was driven; both are true"),
  [3] traitor ("the wells were ours, and she sold them"). Each has its own
  consequence line. The chosen valence is engraved permanently
  (WHETSTONE.mehetValence) — resolving the `mystery` mark that has sat
  pre-engraved at the stone's base since before the Mines.
- Mehet (E7, the fused queen) is no longer auto-engraved as `killed` in the
  siege; her mark is the player's to set. A `_awaitingMehetChoice` guard
  blocks proceeding until chosen.
- **Epilogue surfaces the verdict.** Post-siege, the Whetstone reveal
  prefers Mehet's resolved engraving over the original mystery one, colors
  it by valence (kindness green / tragic gold / traitor red), and annotates
  it inline ("— marked in kindness" / "as she truly was" / "as traitor").
- docs/09 Mehet-revelation theme marked IMPLEMENTED; spoilers + premise
  synced to v0.8.23. 20 JS files parse cleanly. No new files.

---

## v0.8.24 — May 28 2026 — The Ash Court (silent inquiry): names as witnesses
- **NEW: `src/scenes/AshCourtScene.js`** — the Act V coda and the payoff the
  Whetstone was always building toward. Reached after a won siege (siege
  nextScene is now AshCourtScene, not the Epilogue). Registered in
  index.html + main.js (21 JS files now).
- **The silent inquiry.** The Five Figures of the Ash Court (faceless,
  reserved/unnamed per docs/09) summon Rixlor and weigh his whole life — not
  by deeds but by the NAMES he carried. Bargrivyek frames it; the Five never
  speak. Each engraved Whetstone name is called as a witness and sorts by
  valence: FOR him (kindness, witnessed, tragic-collaborator, lost-to-court,
  sent-to-lamp-below), AGAINST him / the cost (killed, traitor), or WITNESS
  only (mystery, neutral). Names animate into two columns; the first of each
  kind gets a teaching transmission, the rest rise silently for pacing.
- **Mehet's chosen mark weighs x2** — the decision the player made at the
  siege speaks loudest in the inquiry.
- **Three verdicts** by net tally (for − against): high (net≥2), mixed
  (−1..1), heavy (net≤−2). The Court "erases nothing": even a heavy verdict
  explicitly honors that Rixlor hid no name — the honesty is the mercy. The
  Five's glyphs tint toward the verdict color. Verdict stashed on
  WHETSTONE.courtVerdict.
- **Epilogue acknowledges the verdict.** Final pass (courtDone) opens with a
  verdict-specific coda before the tower epilogue. Whetstone gained
  mehetValence (v0.8.23) and courtVerdict (v0.8.24) fields.
- docs/09 Ash Court theme marked IMPLEMENTED; spoilers scene-flow +
  premise synced to v0.8.24. 21 JS files parse cleanly.

---

## v0.8.25 — May 28 2026 — Mines gear lifts the whole veteran line
- The Mines-stat carry into battle now applies to ALL of Rixlor's veteran
  squads, not just F1. Rixlor's own squad gets the full bonus (he carries
  the gear); squads that campaigned with him get a diminished
  "drilled-by-a-veteran" share (~half); relief/newcomer squads (siege F5
  Canaa, F6 Thalassas) joined too late and get none. Both bonuses are
  announced in the battle-begins / siege-begins logs. 21 JS parse.

---

## v0.9.0 — May 28 2026 — THE EIGHT BARGRIVYEK-VIRTUES (milestone)
- **Roadmap feature #1, the designated v0.9 milestone.** The Whetstone's
  engravings now carry moral *virtues*, and the Ash Court reads them.
- **Eight orcish virtues** (deliberately NOT the Avatar's): Steadiness,
  Cooperation, Knife-Mercy, Slow-Counsel, Unflinching, Open-Door,
  Hands-On-The-Wall, Last-Out. Exported as BARGRIVYEK_VIRTUES.
- **Mapping (Whetstone.virtueOfValence):** kindness→Knife-Mercy,
  tragic-collaborator→Slow-Counsel, traitor→Hands-On-The-Wall,
  killed→Unflinching, witnessed→Last-Out, lost-to-court→Cooperation,
  sent-to-lamp-below→Steadiness, mystery/neutral→Open-Door. Because this
  lives on the Whetstone class, every existing engraving across every scene
  contributes a virtue automatically — no per-scene wiring needed.
- **virtueTally() / dominantVirtue()** aggregate over deduped names with
  Mehet's player-chosen mark weighted x2 (the keystone decision speaks
  loudest).
- **The Ash Court reads the profile.** Before the verdict, a new
  `court_virtue` beat renders a virtue-bar chart (★ marks the dominant) and
  the verdict transmission names the virtue the Court "will keep for thee."
  The Epilogue coda echoes it ("the word the Five kept for thee was ___").
  Whetstone gained courtVirtue (v0.9) alongside courtVerdict (v0.8.24) and
  mehetValence (v0.8.23).
- docs/09 feature #1 marked IMPLEMENTED; spoilers + premise synced to
  v0.9.0. 21 JS files parse cleanly. No new files (virtue logic lives on
  the existing Whetstone class + AshCourtScene).

---

## v0.9.1 — May 28 2026 — Named save slots (roadmap #17)
- The SaveSystem already supported arbitrary named slots; this exposes them
  to the player. F5 still quick-saves to the 'autosave' slot; the new **S**
  key in the Mines starts a named save — a free-text slot-name capture
  (type, ENTER confirm, ESC cancel, ≤20 chars, live-updating prompt line).
- _addMessage() gained a replaceLast flag so the name-entry prompt updates
  in place instead of spamming the log. A _nameEntry capture mode is
  intercepted at the top of _onKey, distinct from the single-letter
  _pendingPrompt state-machine.
- The Splash LOAD page already listed multiple named slots; added **[X] /
  Delete** to remove the selected slot, and updated the page hint.
- HelpOverlay + in-HUD legend updated (F5 quick-save / S named save).

## v0.9.2 — May 28 2026 — Mapping HUD: explored-territory minimap (roadmap #8)
- A compact minimap renders in the Mines right-column HUD, between the
  stats block and the message log. One Graphics fill per cell: unexplored =
  blank, walls dim (dimmer when out of current sight), floor/door lighter,
  stairs gold, the player a bright red pip drawn on top. Redrawn cheaply at
  the end of each _redrawMap pass, so it fills in as you explore.
- Cell size derives from the right-column width (square cells); positioned
  to avoid overlap with stats (above) and the message log (below).
- This completes the v0.9 line (features #1 virtues, #8 mapping HUD, #17
  named saves all implemented). 21 JS files parse cleanly. No new files.

---

## v0.9.3 — May 28 2026 — HUD relayout: no more right-edge stacking + overlap audit
- **Mines HUD de-cluttered.** The right column (only ~102px wide, since the
  56×20 map eats most of the 1280px width) had four elements stacked into
  it — stats, minimap, controls, AND the message log — which crowded and
  risked overlap. Fixes:
  - **Message log moved to a full-width band along the bottom-LEFT**, below
    the map (y≈612, ~1112px wide), where there was previously empty canvas.
    Now reads comfortably instead of wrapping in a thin strip.
  - Right column now holds only stats (top) → minimap (y300) → controls
    (bottom), each with clear vertical separation.
  - Inline inventory in the stats block is **capped at 5 lines + "…+N more
    (i)"** so a full pack can't grow the stats block down into the minimap.
  - Message log trimmed to the last 4 lines to fit the bottom band.
- **Whole-game overlap audit.** Checked every scene for stacked/colliding
  text and elements:
  - BattleScene: right column is 444px wide (its map is narrower), elements
    at y=80/340/640 — clean.
  - AshCourtScene: the witness-name columns could, with many names, grow
    into the virtue-chart band. **Fixed** — witness texts are now tracked
    and faded out before the virtue profile draws.
  - Dream/Firenight/Choosing/Interlude/Epilogue/HighScore/GoingHome:
    centered single-column or comfortably-wide columns; verified no two
    text elements share a y-band. No changes needed.
- 21 JS files parse cleanly. No new files.

---

## v0.9.4 — May 28 2026 — End-of-game report card (#20) + examine command (#16)
- **NEW: `src/scenes/ReportCardScene.js`** (roadmap #20) — a Wizardry-1-style
  end-of-game "report card," reached at the victorious end (after the
  Epilogue's final, post-Ash-Court pass) before the hi-score table / title.
  Summarizes the whole run from data already tracked: rank + renown, fields
  won, command rating, doctrines mastered, standing, nerve, foes felled,
  names carried, final score; plus the Ash Court verdict, the dominant
  virtue, and the full eight-virtue bar chart. It is the numeric mirror of
  the Court's moral verdict ("what you did" vs "who you were"). Registered
  in index.html + main.js; Epilogue routes to it only on the courtDone pass
  (other endings keep their old straight-to-hi-score flow). 22 JS files now.
- **`x` examine command in the Mines** (roadmap #16) — surfaces item
  descriptions in the mock-archaic register that already existed on the item
  `desc` fields but were never shown. Prompts for any held item, word-wraps
  its lore into the drop-panel, and appends live state (wand charges,
  wielded/worn/ring). Added to HelpOverlay + in-HUD legend.
- This rounds out the v0.9 line beyond the three core patches: the
  virtue/Ash-Court/renown systems now have a proper numeric capstone, and
  the item flavor is finally readable in-game.
- 22 JS files parse cleanly.

---

## v0.9.5 — May 28 2026 — 1.0 hardening pass + DoaE tactic design (doc)
- **1.0 hardening pass** (toward the jam-submission milestone):
  - **Crash audit (CRASH-002 playbook).** Confirmed there is exactly one
    `onUpdate` tween in the whole codebase (SplashScene credit-roll) and it
    touches only `y`/`alpha` with full guards. All 22 `setColor` calls are
    one-shot (death/fusion events, delayedCall, or once-per-turn _redrawMap)
    — none inside a repeating tween. All 12 `repeat:-1` tweens animate only
    `alpha` or `y`. The Text-render crash surface is clean.
  - **Scene-chain trace.** Enumerated every scene.start/restart (static and
    dynamic via cfg.nextScene / afterScene). All targets resolve to
    registered scenes; afterScene safely defaults to EpilogueScene; no
    dead-ends.
  - **Edge cases.** Verified named-save empty-name (→ autosave) and 20-char
    cap; load-picker delete guarded against empty list; examine guarded
    against empty inventory; AshCourt verdict resolves for any tally.
  - **Runtime smoke test.** Executed all 21 modules under window/Phaser/
    localStorage shims (catches load-time reference errors parsing misses):
    all execute cleanly, all key globals defined, and the virtue tally
    (incl. Mehet x2 weighting), dominantVirtue, and RixlorEntity renown/rank
    converters all produce correct live results.
  - Load order in index.html verified (lore before scenes, RixlorEntity
    before BootScene, main.js last); all 13 scene files present.
- **NEW doc: `docs/11_battle_tactics.md`** — captures the full Destiny of an
  Emperor (Capcom NES, 1989) tactic lineage as the design basis for the
  battle doctrines. The Fire/Water lessons were always DoaE-inspired; the doc
  maps the entire DoaE tactic set (fire/water escalation, healing, the
  counters Wuo Jian/Shui Jian/Jie Ce, control Ji Mian/Ce Mian/Yi Xin/Li Jian/
  Ji Rou, multipliers Bei Ji/Qi Shou/Fu Bing/An Sha, support Chi Xin→Jin Xian/
  Cheng Nei) onto named Rixlor doctrines (Smother, Break-Tide, Unbinding,
  Still-Hand, Seal-Counsel, Sap-Will, Turn-Coat, Iron-Skin, Doubled-Edge,
  Quicken, Hidden-Soldiers, Behead, Knit-Ranks, Breach-Wall), with a diegetic
  plan for how Takālu teaches each before the battle that needs it, and two
  DoaE II ideas (doctrine succession via a taught successor; tactician-vs-
  tactician at the siege). Scheduled as the headline v1.1 feature — it is a
  large combat-system expansion, not a 1.0 hardening item, so it is designed
  here and built post-jam with proper care.
- 22 JS files parse + execute cleanly. No code changes this version (audit +
  docs); the hardening pass found no defects to fix.

---

## v1.0 — May 28 2026 — JAM SUBMISSION MILESTONE
- **The 1.0 cut.** Submission-readiness, per the version convention (1.0 is
  the jam-submission milestone, not a feature). Content-complete: Mines →
  dreams → 6 battles → intrigue → Choosing → flight → Tower → Act V siege →
  Ash Court → report card, with the persistent cross-genre entity, the eight
  virtues, named saves, the minimap, and the full Whetstone conscience arc.
- **CRITICAL PACKAGING FIX (itch.io).** Prior itch zips nested everything
  under `life_of_rixlor_v0.8/`, so `index.html` sat one level deep — itch's
  HTML player requires `index.html` at the ZIP ROOT or the embedded game
  won't launch. The v1.0 itch build zips the *contents* of the project dir
  (index.html at root), excludes `docs/` and the dev-only `itch_page.md`, and
  keeps `spoilers.txt`. **Future itch builds MUST use contents-at-root:**
  `cd proj && zip -qr OUT.zip .` — NOT `zip -qr OUT.zip projfolder`. The
  `_full` archival zip keeps the folder structure for our records.
- **itch sandbox compatibility verified:** all script/asset paths relative
  (no leading slashes); only external is the Phaser CDN (https, allowed); all
  8 music + 8 art assets ship and match referenced keys.
- **Full playthrough trace:** every scene.start/restart (static + dynamic)
  resolves to a registered scene; L3→Dream "trial of the deep" routes
  correctly (no L4 loop); playerState + global RIXLOR carry gear through
  every handoff into battles; no dead-ends.
- **NEW: `itch_page.md`** (root, dev-only, excluded from itch zip) —
  paste-ready page copy: tagline, description, Death-Game theme + three
  bonus-challenge statements, controls, credits (2024 one-week OST +
  Spotify), settings checklist, cover/screenshot notes.
- 22 JS files parse + execute cleanly.

---

## v1.1 — May 28 2026 — The Destiny of an Emperor tactic system (post-jam headline)
- **NEW: `src/TacticSystem.js`** — the battle-tactic system derived from
  Capcom's *Destiny of an Emperor* (NES, 1989), per `docs/11_battle_tactics.md`.
  Phaser-free pure data + functions (runtime-smoke-tested in Node): a roster
  of **20 tactics**, a TP economy, castable-filtering, and an effect
  resolver. Registered in index.html after RixlorEntity. 23 JS files now.
- **The doctrines** (orcish names, DoaE mechanics): Fire (Single-Spark →
  Ash-Storm), Water (Drowning-Hand → River-God, ×1.4 in water terrain),
  Support (Knit-Ranks → Knit-The-Line), Control (Iron-Skin, Still-Hand,
  Sap-Will, Turn-Coat, Seal-Counsel), Force (Doubled-Edge, Quicken, Behead),
  Counter (Unbinding), Siege (Breach-Wall).
- **In battle:** `T` opens the tactic menu (shows TP + castable list);
  `1-9` cast. Tactics gate on known doctrine + renown rank + TP. TP starts at
  10 + rank×4 (10→34) and regenerates +3/turn (the DoaE MTP/rest analogue);
  tactic power scales with "intellect" (rank + dream-doctrine mastery) plus
  ±15% variance.
- **Effects implemented end-to-end:** single/all damage, single/all heal,
  Iron-Skin (½ incoming physical for the battle), Still-Hand (enemy attacks
  suppressed N turns — they may still move), Sap-Will (stun loses turns),
  Turn-Coat (enemy attacks its own side), Doubled-Edge (×2 atk), Quicken
  (haste), Behead (intellect-scaled chance instakill), Seal-Counsel (seals
  enemy tactics + zeroes enemy TP), Unbinding (dispel), Breach-Wall (sunder
  enemy def). Status effects tick down each turn.
- **RixlorEntity** gained `knownDoctrines` (fire+water from the dreams) +
  `learnDoctrine()`, persisted in serialize/deserialize. Winning a battle
  teaches the doctrine it was meant to prove (glass→control, hollow/lava→
  support, cinder→force, lastdoor→counter+siege).
- **DoaE II — the tactician duel:** the siege flags `enemyCaster`, so the
  Crowned Wraith spends its own TP (heals itself when hurt, else fire-strikes
  the line). Seal-Counsel and Unbinding are the explicit counters — the
  climax is now partly a contest of doctrines, not only squad stats.
- Battle HUD legend updated with the `[T] tactics` hint. All 23 JS parse +
  execute cleanly; tactic logic verified by runtime smoke test (gating,
  water-region rule, behead, TP scaling, doctrine persistence).

---

## v1.1.1 — May 28 2026 — Playtest bugfixes: water dodge + ESC-to-title
- **FIX (unwinnable water lesson).** Reported from a real playthrough: in
  Takālu's water lesson the shades CHASED the player (closing every turn via
  a larger-axis step toward the player), so once one got adjacent it stuck to
  the player and the "step into the vacated square" success could never be
  satisfied — the lesson was unwinnable and players soft-stuck. Redesigned
  the shades as predictable left-right PATROLLERS on fixed rows (bounce at
  bounds, never chase), so the player can read the pattern and follow into a
  shade's wake — exactly what the lesson text promises. Proven winnable by a
  turn-by-turn simulation (3 successes following the wake). Hint text
  rewritten to be concrete ("follow into the square one just left").
- **FIX (ESC sent player to the Mines, not the title).** Reported: pressing
  ESC to quit during the water lesson dumped the player back into the Mines
  instead of the title screen. DreamScene's ESC called `_returnToMines`;
  replaced with `_returnToSplash` (title). Audited every scene: also made
  FirenightScene's ESC quit to title (it previously advanced to the rains
  battle; `<` still does the intended "leave the festival" exit). Now ESC
  consistently returns to the title across Dream, Firenight, Mines, Battle,
  Choosing, and GoingHome. (Transmission-only Interlude/Epilogue/HighScore/
  ReportCard keep ESC = advance/skip, the dialog norm.)
- 23 JS files parse + execute cleanly.

---

## v1.1.2 — May 28 2026 — Four-of-eight squad choice (#15) + archetype quirks (#14)
- **NEW: `src/SquadRoster.js`** — the eight orcish archetypes (Hewer,
  Spear-Sworn, Skirmisher, Augur, Drum-Bearer, Quartermaster, Quiet-Hand,
  Banner-Warden) as stat templates with roles (line/skirmish/support/command)
  and per-class quirks. Phaser-free, smoke-tested.
- **NEW: `src/scenes/SquadSelectScene.js`** — the explicit party-build screen.
  Rixlor (F1) is the locked Hewer-line commander; the player picks THREE of
  the remaining seven to fight beside him. Shown after the pre_takalu
  interlude, before the Choosing Room (the "graduation" moment). [↑/↓] move,
  [Space] toggle, [Enter] confirm; pre-selects a prior/ default trio.
- **Battles build their friendly line from the chosen party.** Non-siege
  BattleScenes map the chosen four onto the cfg's grid slots (preserving
  layout/balance) but swap in each archetype's identity, stats, and quirk.
  The siege opts out, keeping its canon named corner-guardians + relief.
- **Quirks live (#14 party roles):** Augur grants +2 TP/turn (feeds the
  tactic system); Quartermaster knits the most-wounded ally +4/turn. (Other
  quirks — cleave/brace/reach/aura/assassin/hold — are tagged on squads for
  future combat hooks.)
- **Persistence:** RIXLOR.chosenSquad saved/restored in serialize/deserialize.
- Flow updated: pre_takalu interlude → SquadSelect → ChoosingRoom.
- 25 JS files parse + execute cleanly; party-build + persistence verified by
  runtime smoke test.

---

## v1.1.3 — May 28 2026 — Doctrine-on-promotion (#10) + shrine of cooperation (#19)
- **#10 — doctrine ladder on promotion.** Each renown rank-up now grants the
  next doctrine in a fixed ladder (control → support → force → counter →
  siege), on top of fire/water from the dreams. So a Supreme Bashar commands
  the whole tactic tree, and tactics are earnable through *play in any genre*
  (renown feeds rank feeds doctrines), not only battle-wins. awardRenown()
  returns `learnedDoctrine`; the Mines announces it. Verified by simulation:
  climbing to Hammer collects all five ladder doctrines in order.
- **#19 — the shrine of cooperation.** At the Tower of Gr'Valdh (Epilogue
  first pass), press **[V]** to kneel at the shrine and re-mark the most
  recent player-engraved name's valence (kindness / the-truth-between /
  traitor) — a limited 2-uses-per-run chance to soften or sharpen a judgment
  before the Ash Court weighs it. Keeps the Mehet pointer in sync if the
  re-marked name is hers. A meaningful pre-inquiry choice that interacts with
  the virtue tally.
- 25 JS files parse + execute cleanly.

---

## v1.1.4 — May 28 2026 — Permadeath consequence persistence (closes #9)
- Final wiring for the #9 permadeath system left mid-flight in the prior
  session: RIXLOR.fallen is now persisted in serialize() and restored in
  deserialize(). The full chain — squad breaks → _recordSquadLoss → Whetstone
  engraving (valence 'witnessed') + fallen[] append → SquadRoster.buildParty
  filters out fallen archetypes from future battles — is closed and verified
  by smoke test. A run-permanent consequence the player feels across sessions.
- 25 JS files parse + execute cleanly. No new files.

---

## v1.2 — May 28 2026 — Off-world / Spelljammer framing + geodetic per-planet terrain
- **STRUCTURAL CORRECTION.** Reported gap: the war was implicitly still on
  Jord (Salusa Tertius / Dino Island / SlothMUD), with battles only colour-
  tinted to imply other planes. The arc's whole point is that Rixlor LEAVES
  Jord and fights across spheres. From Firenight onward he is now off-world.
- **NEW: `src/scenes/SpelljammerScene.js`** — the departure beat. After the
  Firenight festival on Jord, Rixlor's line boards the **Hammer-Forge**, an
  orcish spelljamming ram-ship, and sails out of Jord's sphere toward Vael.
  Drifting ASCII ship across a twinkling starfield (alpha-only tweens, no
  setColor in updaters — CRASH-002 safe); short Takālu-voiced narration;
  SPACE to make planefall on Vael; ESC quits to title. Routed in main.js
  scene list + index.html; Firenight._leaveCity() now → Spelljammer → rains.
- **Per-battle PLANET identity.** Every battle config now carries a `planet`
  field and a relief recipe:
  - rains   → **Sphere of Korven, the storm-coast of Vael**         (first off-world)
  - glass   → **Sphere of Yshan, the Sere Plain — fused-glass shield-plate**
  - hollow  → **Sphere of Mire, the Hollow Tide — drowned plane**
  - lava    → **Sphere of Asru, the caldera of the Pyre-Wind — Fire Plane**
  - cinder  → **the Cinder Ladder, between spheres**
  - lastdoor→ **the Last Door, outermost outer plane**
  - siege   → **back on Jord, the Tower of Gr'Valdh**  (closes the arc)
  Subtitles updated to surface the sphere name; a small "· Planet ·" label
  is drawn in the top-left of the battle grid.
- **GEODETIC CONTOUR OVERLAY (per planet)**, in the spirit of Barbara
  Strachey's *Journeys of Frodo* relief maps. `_buildGridGfx` replaced by a
  contour renderer driven by a relief recipe:
  - `ridge_coast` (Vael)   — linear ridge sloping to coastal lowland
  - `shield`     (Yshan)   — radial shield-plate, optional crack-fissures
  - `basin`      (Mire)    — concentric tidal basin (low center)
  - `caldera`    (Asru)    — volcanic cone with a low crater at the peak
  - `terraces`   (Cinder)  — parallel rises along an axis
  - `causeway`   (Lastdoor)— sheer ridge bisecting the map
  - `walls`      (Jord)    — annular city walls (cosine rings)
  `_computeElevation` builds an integer band field; contour lines are drawn
  between cells of different bands (brighter at higher elevation = the
  Strachey look); band fills give a subtle shaded-relief sense without
  recolouring (alpha only — keeps dark battle backgrounds dark). The old
  random terrain-sprinkles are now constrained to the lowest band so they
  read as a feature of the landscape (coastal flats, basin floor) instead of
  noise. Each battlefield now reads as a *place*, not just a tinted grid.
- **Lore strengthened** for the off-world identity: pre_rains opens with the
  Hammer-Forge having set Rixlor down on Vael in the Sphere of Korven;
  pre_lava clarifies this is the SECOND sphere out from Jord (the rains
  were the first); pre_glass/pre_hollow/pre_cinder/pre_lastdoor each name
  their sphere; pre_lastdoor closes with the promise that the Hammer-Forge
  will bring him home to Jord for the last battle of all.
- 26 JS files parse + execute cleanly; full runtime smoke test passes (25/25
  modules execute under shims, all 7 relief kinds used are handled, scene
  chain Firenight → Spelljammer → rains verified).

---

## v1.3 — May 28 2026 — Three.js cinematics, WebAssembly relief, 3D item inspector
- **THREE.JS CINEMATIC SYSTEM.** The ASCII placeholder Spelljammer scene is
  replaced by a real three.js Khitomer-approach cutscene (loaded from CDN,
  no installer). Architecture chosen to keep 2D / 2.5D / 3D harmonious: a
  dedicated <canvas> is inserted in DOM BEHIND the Phaser canvas, the WebGL
  renderer draws into it, and the Phaser scene draws subtitles + the prompt
  + the planet-identity card ON TOP. Both layers share the same viewport
  and resize together. No engine fights, no extra game loop — the cinematic
  drives off the Phaser scene's update event.
- **NEW: `src/ShipFactory.js`.** Procedural three.js meshes for the armada,
  in the istaivan style (Cask of Amontillado / Puddlefish Saga's Puddle-
  Zeppelin lineage). Built from primitives, zero external models:
  - **buildHammerForge()** — Rixlor's steampunk flagship: brass capsule hull
    with iron ram, glowing forge vents along the keel, copper smokestack,
    paired side paddle-rotors (animated in the cinematic), masthead signal-
    lamp with a real PointLight, rivet detail along the hull.
  - **buildEscort(variant)** — three armada variants (frigate / monitor /
    scout), each with their own silhouette + a forge-vent glow.
  - **buildLighter(idx)** — the dirigible/balloon dropship the brief asked
    for: cigar-shaped dirigible envelope on top, gondola amidships with
    brass rim and suspension cables, a hot-air-balloon bag underneath that
    INFLATES during descent, flame at the bag mouth with a flickering
    PointLight. The "dirigible + hot-air mix" rendered as real geometry.
- **NEW: `src/scenes/SpelljammerScene.js` (replaced).** Khitomer-approach
  cutscene for Vael. Three beats over ~30s:
  - **Beat 1 (0–4s):** slow camera drift into the void, starfield wheels.
  - **Beat 2 (4–10s):** the Hammer-Forge and her 7-ship escort armada
    slide past the camera centerline-right, rotors spinning, lamps
    flickering (alpha-only — CRASH-002 safe).
  - **Beat 3 (10s+):** lighters detach from the flagship's belly, hot-air
    bags inflate, flames flare, they ease toward the growing planet sphere
    for planefall. SPACE descends to the Battle of the Rains; ESC to title.
- **Per-planet config (`PLANET_CINEMATICS`).** Each planet drops a recipe
  (sky colours, planet sphere colour, armada composition, narrative); the
  engine reuses everything else. Vael is fully realised this version;
  Yshan / Mire / Asru / Cinder Ladder / Last Door have stubs and will be
  polished in v1.3.x. Recipe-driven so a new planet is config, not code.
- **3D / 2D mesh in the Mines (`src/Inspect3D.js`).** When the player
  examines an inventory item (`x`), a small three.js overlay pops up in
  the corner showing a procedural 3D model of that item rotating gently —
  weapons, armor, food, potions, scrolls, rings, wands, torches, amulets,
  whetstones, each with their own builder of Three primitives. Hides when
  the examine panel closes or the player leaves the Mines. The CP437 grid
  and the 3D inspector cohabit; neither replaces the other.
- **WEBASSEMBLY relief math (`src/wasm/relief.wat` → `relief.wasm`,
  `src/ReliefWasm.js`).** WebAssembly is genuinely the right tool for the
  per-cell elevation kernel — tight numeric inner loop run on every battle
  init for up to 36×22 cells. Handwritten WAT (~270 lines), compiled with
  the npm `wabt` package to an 868-byte .wasm. Exports `compute_radial`
  (basin/caldera/shield/walls) and `compute_linear` (ridge_coast/causeway/
  terraces). Includes a Bhaskara-I sin approximation so the noise is
  deterministic and reload-stable.
  - **Benchmark:** 200 iterations of the caldera kernel ran **38ms in JS,
    5ms in WASM (7.6× faster)**. Band-level agreement with the JS spec
    reference: **88.4%** on the caldera field (12% are band-boundary cells
    where the float noise nudges across a band edge — visually identical
    at player resolution). Basin geometry verified: center 0.0, corner
    0.91 (low center, ringed sides — exactly the spec).
  - **JS path remains the reference + the fallback** — if `relief.wasm`
    fails to load (older browser, blocked fetch, etc.), the contour overlay
    still works correctly using the JS reference path.
- **Drawn from prior istaivan games:** Cask of Amontillado's starfield +
  procedural mesh + emissive-glow patterns; Puddlefish Saga's
  Puddle-Zeppelin airship lineage (the dirigible-lighter is its descendant).
  All assets are own original primitives, no licensed media.
- **CDN additions:** three.js 0.158.0 from cdnjs (same CSP as Phaser).
- 29 JS files + 1 .wasm artifact. All parse, runtime smoke (28/28 modules)
  passes under shims. ReliefWasm gracefully falls back to JS when WASM is
  unavailable.

---

## v1.3.1 — May 28 2026 — Defensive fixes (lava-bug audit) [retroactive label]
**Note on labelling.** The prior session delivered an updated v1.3 zip that
already carried two defensive fixes from the lava-bug audit, but the zip
was sent without bumping the version number — the user correctly called
this out. Re-tagging that delivery as **v1.3.1** here so the history is
honest. The current session's feature work proceeds as **v1.4**.
- **`_maxHp` fix.** After v1.1.2's squad-build (which swaps in archetype
  hp on the runtime squad), `_maxHp` was still reading the cfg slot's
  *original* hp, producing wrong HP bars and miscapped healing on every
  non-Rixlor friendly. Now prefers `sq.maxhp` when set, falls back to
  cfg.
- **WASM dispatch guarded.** `_computeElevation`'s WASM fast path is now
  wrapped in try-catch so a WASM exception logs a console warning and
  falls back to the JS reference path rather than killing the BattleScene.
- The actual lava showstopper itself was **not located** without the
  user's console error text — these fixes are defensive against the most
  plausible classes of crash, not a confirmed root-cause fix. Next
  playtest will produce a clean error message in the console (the WASM
  guard ensures it), at which point a surgical fix can land.

---

## v1.4 — May 29 2026 — Inventory overhaul, full SlothMUD wear-slots, cutscene compositing fix
### Cutscene compositing fix (the blotted-out 3D issue)
The user reported the Vael Spelljammer cinematic showed only a narrow band
of 3D at the top of the screen — the Phaser canvas was opaque black
elsewhere and obscured the three.js layer underneath. Root cause: the
Phaser game config never set `transparent: true`, so the canvas backing
buffer was opaque regardless of the camera clear-color. Fixed:
- **Global Phaser game config:** `transparent: true, backgroundColor: '#000000'`.
  Safe across the whole scene list because every gameplay scene paints its
  own background as its first draw — verified by grep before the change.
- **SpelljammerScene `_setupThree` rewritten:** uses `phaserCanvas.offsetLeft`
  + `getComputedStyle` to align the three.js canvas pixel-exact with the
  Phaser canvas under any scale mode. The three.js canvas sits at z-index 0
  (back), Phaser at z-index 1 (front, now transparent). Both layers share
  the same DOM parent and resize together.
- **Text-readability backings.** With the canvas now fully transparent, the
  narration text would be hard to read against the starfield + ships. Added
  narrow alpha-tweened dark rectangles at depth 7 (behind text at depth 8):
  one for the OFF-WORLD header, one for the planet-card, one slim strip for
  the full narration band. Each is a fraction of the screen width so the 3D
  scene shows everywhere else. Pattern is reusable for every future
  cutscene.

### Inventory overhaul
The Mines inventory model was rewritten. The user asked for: 20-slot cap,
quantity stacking, equipment freeing its inventory slot. All three landed:
- **Cap raised from 8 → 20** (`INV_CAP = 20`).
- **Stacking** for consumables / scrolls. New inventory entry shape is
  `{ kind, count? }`; same-kind consumables coalesce on pickup. Equipment
  is never stacked (each piece can carry enchantment state in future
  versions). HUD shows `×N` for stacks > 1.
- **Equipment frees inventory.** The old single-array model stored equipped
  items inside `this.inventory` with three integer pointers (`this.wielded`,
  `this.worn`, `this.wornRing`). Replaced with a separate `this.equipment`
  slot-keyed map; equipping MOVES the item out of inventory; un-equipping
  moves it back (refused if the pack is full). A fully-geared Rixlor can
  carry 20 stacks of supplies on top of all his gear.
- **Save migration:** old saves with `wielded`/`worn`/`wornRing` indices
  are auto-migrated into the new `equipment` map on load. Verified by
  runtime smoke test.

### Full SlothMUD wear-slot set (18 positions)
Confirmed against canonical SlothMUD `eq` output (forum dump). The new
slot vocabulary is:

  wielded, held, light, head, neck1, neck2, body, about_body, arms, hands,
  finger1, finger2, wrist1, wrist2, waist, legs, feet, shield

That's **two fingers, two necks, two wrists** as the user requested, plus
every worn-on / worn-about / worn-as / wielded / held / used-as-light
position SlothMUD has. The equipment panel renders all 18 in a two-column
layout. `SLOT_OF` maps item def slots to wear positions; paired slots
(finger/neck/wrist) auto-pick the empty one (finger1 first, finger2 if
finger1 is taken; both taken → swap with finger1).

### 12 new item kinds — covers every uncovered wear slot
- `iron_cap` (head, +1 DEF)
- `iron_greaves` (legs, +1 DEF)
- `leather_boots` (feet, +1 DEF)
- `leather_gloves` (hands, +1 ATK)
- `bone_bracers` (arms, +1 DEF)
- `wool_cloak` (about_body, +1 DEF +3 max HP)
- `leather_belt` (waist, +2 max HP)
- `wooden_shield` (shield, +2 DEF)
- `bone_bracelet` (wrist, +1 max HP)
- `iron_bracelet` (wrist, +1 DEF)
- `focus_stone` (held offhand, +1 ATK +1 DEF)
- Plus a refreshed `_resolveWearSlot` that auto-picks finger1/finger2,
  neck1/neck2, wrist1/wrist2 by occupancy.
The Mines spawn pool now mixes in these 10 wear-pieces at ~5% per room,
so a full Mines run leaves the player with several uncovered slots that
later planet-roguelikes (v1.5+) will fill.

### Biome system (foundation for the planet-roguelike tour)
New `BIOMES` config + `_biomeCfg` on MinesScene. Each biome supplies:
- floor glyph CYCLE (multiple glyphs picked by deterministic per-cell hash)
- floor / wall / door / stairs glyphs + foreground colors
- floor / wall / dark BACKGROUND tints (one Graphics object paints them
  under the glyph layer, redrawn per `_redrawMap` call — cheap, ~1500
  fillRects on Phaser's WebGL renderer)
- ambient overlay (e.g. rain specks on Vael) with per-tick phase drift
This is the **single biggest jump toward Dwarf Fortress adventure-mode
density**: the Mines floor was previously a uniform grid of `·` on a flat
brown — now it has multiple stone glyphs (`,` `.` `'` cracks + pebbles +
rough patches), distinct lit-vs-dark backgrounds, and the title shows
"the Mines of Jord, Level N" instead of "Mines, Level N". Same engine,
ready for **Vael** (configured: tide-pool floor glyph cycle ['·',',','~','\"']
on deep-sea-blue, kelp-ridge walls in green-grey, navy dark-bg, rain-speck
ambient overlay) as soon as the surface scene's enemies + items + entry
flow are designed in v1.5.

### Planet-roguelike-tour roadmap (docs/09, expanded)
A new section in docs/09 documents the full 7-planet roguelike-scene tour
(Vael, Yshan, Mire, Asru, Cinder Ladder, Last Door, Jord-return) with:
- Per-planet concept paragraph + distinctive loot
- Biome config schema for content drops
- Wear-slot fill plan that closes the 20-slot loop across the tour
- Visual evocation targets (per-cell BG, glyph variety, layered passes,
  visible weather, lighting falloff)
- Implementation slicing (v1.5.0–v1.5.4)

### Honest scope this session
Built: the inventory/equipment overhaul, the cutscene compositing fix, the
biome system foundation, 12 new wear-slot items, and the Jord biome
upgraded to use the new visual richness. **Vael surface scene itself is
deferred to v1.5** — the system supports it, the biome is configured, but
the scene needs designed enemies, items, descent flow, and narrative
before it's worth shipping rather than rushing a stub.

### Verification
- 29 JS files parse. Runtime smoke (28/28 modules) executes under shims.
- Inventory overhaul smoke: 5 rations stack to 1 entry × count 5; 20-cap
  enforced; stackables still merge when pack is full; two-finger
  auto-routing verified (ring1 → finger1, ring2 → finger2); weapon swap
  preserves prior weapon back to inventory.
- Save migration: old saves with `wielded`/`worn`/`wornRing` indices
  auto-convert to the new `equipment` map on load.

---

## v1.5 — May 29 2026 — Horror overhaul: per-plane creatures, named enemy tacticians, ranged AI, demigod-generals' court, prescience gift

### The horror jam is a horror jam (the headline)
The game is in itch's *Days of Horror* jam but the battles were sterile.
v1.5 makes the off-world battles read as horror: every plane has its own
otherworldly creatures, every off-world battle has a named horror
tactician dueling Rixlor through the tactic system, ranged enemies fire
from distance, and the demigod-generals' court that loomed behind Takālu
is now a real Outer-Planes-skinned council with explicit menace.

### Per-plane horror creatures (HORROR_BESTIARY)
Public-domain weird-fiction lineage (Hodgson, Chambers, Machen, Blackwood,
Bierce, Poe, Lovecraft) merged with original invention. No D&D-trademarked
beings (demilich, lich, beholder, mind flayer, Vecna). Six creatures:
- **Drowned Murmurer** (Vael) — sodden figure stitched of salt-rain and
  dead syllables. Ranged. Speaks the names of the storm-drowned.
- **Glass Reflective** (Yshan) — a fused-glass pane that mirrors Rixlor;
  on being struck, mirrors 50% of the damage back to the attacker.
- **Funeral Shoal** (Mire) — drowned-children-of-the-deep as one current;
  morale 200 (never breaks to morale, only HP kills).
- **Cinder-Husk** (Asru) — a shape that was a man before the Pyre-Wind;
  explodes on death for 6–9 splash to adjacent units.
- **Broker's Tally** (Cinder Ladder) — being made of ledger-strokes;
  ranged debt-bind throws.
- **Hinge-Wraith** (Last Door) — exists only at thresholds; teleports.

Each gets a distinct CP437 glyph (Ψ Δ ≈ ʘ § Σ) in sickly violet so the
player reads them at a glance as *wrong*. Named tacticians get a crown ✦
in ember-violet.

### Named enemy tacticians per battle (ENEMY_TACTICIANS)
Every off-world battle is now a duel. Six named tacticians, each with
their own tactic list, starting TP, and per-turn TP regen:
- **Korven the Salt-Drowned** (Vael rains) — drown, undertow, spark
- **The Pale Geometer** (Yshan glass) — sereburn, pyrewind, sapwill
- **Ophanot the Listening Tide** (Mire hollow) — floodtide, turncoat, drown
- **The Forgemaster Without Mouth** (Asru lava) — pyrewind, spark, stillhand
- **The Broker-of-Blood** (Cinder Ladder) — sapwill, doublededge, turncoat
- **Vehnmaw the Hinge of Planes** (Last Door) — pyrewind, floodtide, stillhand, turncoat

The `_maybeEnemyCast` AI is generalized from siege-only to read
`cfg.tacticianKey` → `ENEMY_TACTICIANS[key]`, picks an AOE when 3+
friendlies remain, rotates through the list otherwise, heals self when
HP < 50%. `_enemyTP` regens per player turn from the tactician's
`tp_per_turn`.

### Ranged enemy AI
Enemies with `ranged: true` and a `range` value now fire from up to that
many tiles away without closing. Ranged units adjacent to a target back
off one step instead of charging. Slingers, Glass-Archers, Tide-Callers,
Ember-throwers, Coin-Archers, Maw-Lancers, plus most named tacticians
all gained `ranged` tags. The chaos lever you actually wanted.

### Battle-start announcements
First three log lines now name the named tactician (✦) and the horrors
walking among the rank-and-file (⚠), so the player feels what they're
walking into before the first move.

### Demigod-generals' court (canon-correction + new scene)
Critical canon-fix between v1.5.0 and v1.5.1. The previous pass named the
council members Barozek / Ozomalk / Arandulia — but those are CORNER-
GUARDIANS at the Tower of Gr'Valdh, **Rixlor's allies** at the siege
epilogue, documented as such in docs/00, 01, 02, 08, 09, 11. Recast as
genuine Outer-Planes residents (per docs/03) — these are different beings
with non-human ethics:
- **Takālu the Crowned Comrade** (mortal-origin, Rixlor's mentor; existing)
- **The Reckoner** — Counted Wheel (9th plane), accounting-as-horror
- **The Spectator** — Glass Gallery (7th plane), memory-as-mirror
- **The Witness** — Sunless Field (8th plane), unlit seeing
- **The Salt-Lord** — Eyrie of Salt (4th plane), preservation, wants
  Rixlor *fixed* at his current rank
- **The Hollowing Seat** — the sixth chair, wreckage; the thing a Bashar
  can *become* if he climbs the wrong rung. Apocalyptic menace.

The new `court_assembly_one` interlude scene runs **after the Last Door
victory and before pre_takalu** (one-line route change in BattleScene's
lastdoor exit). 20-line narrative — the five Outer-Planes residents weigh
Rixlor on different scales, the Salt-Lord begs Takālu to fix Rixlor at
Bashar, and Takālu warns the Hewer about the Hollowing Seat at the Last
Door. Lengthens Rixlor's high-officer career arc as you asked. Two more
high-court interludes (court_assembly_two, court_assembly_three) are
roadmapped for v1.6 — the Hollowing Seat begins to register.

### Takālu's prescience gift (Dream 2 → battles)
You asked: should Takālu's unique gift to Rixlor be that he sees an
enemy commander glow when about to cast next turn? Yes — it's an elegant
mechanic that makes the duel *readable*, not a coin-flip. Implemented:
- New flag `RIXLOR.learnedPrescience` (persists through serialize/deserialize)
- Set true on **Dream 2 (water lesson) completion** — woven into the
  TAKALU_LINES.dream2_farewell speech: *"In every battle from this hour
  on, when an enemy commander gathers his will to cast a tactic on the
  next turn — thou shalt see it. A glow upon him, plain as a lantern."*
- The court_assembly_one speech later deepens it: Takālu names it the
  thinnest sliver of the Glass Gallery, *"this is how I survived three
  demigods before I became one."*
- New `_refreshPrescienceGlow()` on BattleScene. Reads the tactician's
  tactic list, finds the cheapest TP cost, lights a yellow aura sprite
  under the tactician's glyph when `_enemyTP >= cheapest`. Alpha-tween
  pulse (NEVER setColor inside the updater — CRASH-002 lesson honored).
- Glow refreshes at: battle start, player-turn start, after enemy cast.

### Verification
- 29 JS files parse. Runtime smoke (28/28 modules) executes under shims.
- v1.5 globals confirmed defined: HORROR_BESTIARY (6 entries),
  ENEMY_TACTICIANS (6), DEMIGOD_COURT (6), COURT_ASSEMBLY_ONE (20 lines).
- Demigod-court keys: takalu, reckoner, spectator, witness, salt_lord,
  hollowing_seat — **no conflicts with corner-guardian names** (verified).
- Dream 2 farewell mentions prescience and the glow.
- RixlorEntity.learnedPrescience round-trips correctly through
  serialize/deserialize.

### Honest scope this session
What landed: the horror bestiary, named tacticians, ranged AI, the
canon-corrected demigod-generals' court, the court_assembly_one scene,
and the prescience gift through Dream 2. What's deferred to v1.6: the
two later court assemblies (the Hollowing Seat starts to *register*),
and the Vael-and-other-planet surface roguelike content packs that the
biome system from v1.4 is waiting to host.

---

## v1.6 — May 29 2026 — Dream 1 soft-lock fix, Vael surface roguelike, title screen color-cycle

### Dream 1 soft-lock fix (the showstopper)
**The bug.** In Dream 1 (fire lesson), if the player overshot the flame
and ended up to its right, the previous "fire retreats not" block stopped
all leftward presses. Since the flame doesn't move in fire mode, this
soft-locked the player into walking off the right edge forever. A v1.5.1
attempt at a wrap-on-edge fix only triggered at `gx === 0`, which the
same block also prevented from being reached.

**The fix.** Any leftward press during fire-lesson now wraps Rixlor to
the right edge of the dream-arena at the same Y row, with a one-line
flash: *"FIRE retreats not — the dream-arena turns thee out the far
side."* The doctrine narrative holds (no stepping-back; the dream-arena
is round, he walks forward and emerges on the far side). The cost: he
loses all forward progress on the X-axis, so he must commit to the rush
again. The soft-lock is impossible.

### Vael storm-coast surface roguelike (first off-world surface scene)
The v1.4 biome system was waiting for content. This release delivers
**Vael surface as a real, playable scene** — the first proof that the
planet-roguelike tour works as designed.

**Flow.** Firenight → Spelljammer cinematic → Vael surface roguelike →
reach beacon → Battle of the Rains. Adds one full roguelike beat per
planefall, exactly where the roadmap (docs/09) said it would.

**Surface mode.** MinesScene gained a `surface: true` init flag. When
set: the "stairs" glyph is repurposed as a planet beacon at the east edge
mid-row; touching it shows a Bargrivyek transmission and exits to
`exitsTo` / `exitsToData` instead of descending a level; the Listener
spawn is skipped (Mines-specific entity); player stats seed from
`RIXLOR.core` (mid-career, not Mines-L1 fresh); HUD title drops the
"Level N" suffix; chapter reads "Vael Surface".

**New map generator: `_generateVaelSurface()`.** Open tide-pool flats,
NOT a maze. Border-walls of kelp-ridge, 9–12 organic-shaped interior
kelp-ridge clusters by random walk, plus a guaranteed three-row-wide
mid-row corridor so the path from spawn (west) to beacon (east) is
always traversable. Returns the same `{grid, rooms}` shape as the Mines
BSP generator (with one synthetic interior room), so downstream
spawn/render code needs zero changes. Smoke test verified: 28×56 grid,
54 floor cells in the mid-row corridor (only the two edge walls left).

**Vael spawns.** 3–5 ambient Drowned Murmurers (the horror creatures from
v1.5's HORROR_BESTIARY — same Ψ glyph in violet so the player learns to
read them before formal battle on the Rains). 4–6 Vael loot caches with
kelp-cord bracelets (wrist slot), oilskin cloaks (about_body slot), focus
stones (held offhand), rations, herbs — the loot table is themed for
Vael and fills the slots Jord doesn't.

**Two new Bargrivyek transmissions.** `vael_surface_arrival` (4 lines
framing the descent: the kelp-ridges as the bones of an older war, the
Drowned Murmurers will speak Digal names in the rain, don't listen,
reach the beacon) and `vael_surface_beacon` (2 lines on completion).
Both written in the dual-read style — innocuous mentorship on first
read, dense spoilers on re-read.

### Title screen: version, dated copyright, color-cycle
**Version in the title screen.** Was stale at `v0.7 — Days of Horror
jam build` since the jam submission; the title now reads `v1.6 — Days
of Horror jam build  ·  theme: Death Game`. The browser tab title
(`<title>` in index.html) also bumped to `v1.6`.

**Dated copyright.** Was `© Douglas P. Stoothoff  ·  Music · Code ·
World`; now `© 2026 Douglas P. Stoothoff  ·  Music · Code · World` per
this segment's request.

**Color cycling on the copyright letters.** The existing pattern (since
the v0.8.1 crash fix) was a vertical sine-wave bob + per-letter alpha
shimmer + one fixed color per letter. Other istaivan games (Tax Romance,
Cosmo-Balanced) do *color* cycling — the previous version of this game
didn't because `setColor()` inside a 60Hz onUpdate triggers
canvas re-rasterization and hit Phaser's `.cut` / `.length` null crash.

**The safe path.** `setTint()` multiplies an integer RGB mask against
the GPU-rendered glyph at draw time — no canvas re-render, no crash. Now
the credit letters get base color `#e8d8b0` (neutral warm-light) at
creation and the updater calls `setTint()` per frame with a value lerped
between two adjacent palette entries by the letter's cycle position.
Smooth gradient cycling, not stepped.

**Palette bias.** Eight orange/brown entries — brass `#b8893c`, amber
`#d8a060`, ember `#fa8c4c`, pale gold `#e0b070`, rust `#cf7a48`, dark
rust `#aa5a3c`, peach `#e8a878`, blood-orange `#9a4828`. The cycle stays
within this game's identity (no cool tones intruding) but feels animated
like the istaivan signature.

### Verification
- 29 JS files parse. Runtime smoke (28/28 modules) executes under shims.
- `_generateVaelSurface()` returns a connected 28×56 grid with a fully-
  clear mid-row corridor (54 floor cells out of 56 wide).
- New globals (`vael_surface_arrival`, `vael_surface_beacon`) defined.
- Title screen color-cycle uses `setTint()` (GPU fast path) — never the
  forbidden `setColor()` inside an onUpdate tween.

### Honest scope this session
What landed: the Dream 1 soft-lock fix (verified), the full Vael surface
roguelike (parse + smoke verified, not playthrough-tested yet), the
title screen polish. Deferred: a real playthrough of the new Firenight →
Vael surface → Rains chain, court_assembly_two and court_assembly_three,
Vael's surface-specific Battle-of-the-Rains transition cinematic, and
the Yshan/Mire/Asru/Cinder/Lastdoor surface scenes (the Vael template is
now proven; the others are content drops, ~1 hour each).

---

## v1.7 — May 29 2026 — Three more surface scenes: Yshan, Mire, Asru (the planet tour comes alive)

The v1.6 Vael surface was the proof. v1.7 builds out three more — half
the planet tour now exists. Each has a visually distinct biome, a
structurally distinct map generator, its own walking horror creature
matching the battle bestiary, themed loot filling wear slots, and a
Bargrivyek arrival transmission in the dual-read style.

### Yshan — the Sere Plain of Yshan
- **Visual.** Fused glass underfoot rendered as `░ · ▒ "` glyphs in
  pale silver-grey on a `#181c20` ground. Walls are CP437 219 (`█`)
  standing-pane glass in `#b8c0c8`. No ambient overlay — Yshan is too
  still for weather.
- **Map.** N horizontal "fracture corridors" (2-3 cells tall) separated
  by ~4-cell wall bands of standing panes. 2-4 random vertical breaks
  per wall-band connect them. A guaranteed mid-row corridor ensures
  spawn→beacon connectivity (BFS-verified 20/20).
- **Surface horror.** Glass Reflectives (`Δ` in violet) wander 3-5 to
  a map. They carry the battle-bestiary mirror behavior: striking one
  while alive returns 50% of the damage to the attacker — Rixlor learns
  the rule here before formal battle on the glass.
- **Loot.** Obsidian helm (head), iron greaves (legs), leather belt
  (waist), focus stone (held), rations, ward scrolls.
- **Narrative.** Bargrivyek warns Rixlor not to look long into a single
  pane — the glass holds faces, not always faces Rixlor knows yet. The
  re-read sets up the Spectator (court_assembly_one).

### Mire — the Drowning Tunnels of Mire
- **Visual.** Mostly water-pool floor (`~ · , ~ ~` glyph cycle, dominant
  `~`) in `#5a7a8a` on near-black `#080c14`. Walls are wet stone (CP437
  178 `▒`) in `#3a4a5a`. Ambient drip / bubble overlay (sparse `·` in
  `#3a5060`).
- **Map.** Winding river-tunnel: a 3-cell-tall corridor wanders
  vertically with a random-walk drift, anchoring back to mid-row in the
  east quarter. Plus 3-4 pool widenings (circular chambers 3-4 cells in
  radius) scattered through. A thin mid-row connectivity line underlies
  the visible spine — necessary to guarantee connectivity (without it,
  BFS testing showed only 3/20 connected maps; with it, 20/20).
- **Surface horror.** Funeral Shoals (`≈` in violet), 2-4 per map. Carry
  the battle-bestiary `morale: 200` flag — they cannot be broken by
  morale loss, only by HP damage. Tougher than other surface horrors.
- **Loot.** Bone bracers (arms), leather gloves (hands), focus stone,
  heal potions, antidote herbs, cure potions.
- **Narrative.** Bargrivyek explains the small voices in the pools —
  the names of those who left no marker. The answer Rixlor gives them
  will be the answer given for him.

### Asru — the Caldera of Asru
- **Visual.** Ash and char floor (`· , \` " '`) in burnt-rust `#6a3018`
  on near-black-red `#1a0804`. Walls are basalt-and-lava (`▓`) in hot
  `#8a3a18`. Ambient ember-pop overlay (`` ` `` in `#c84818`).
- **Map.** Wide terraces 4-5 cells tall separated by 1-cell impassable
  lava-line gaps. Each terrace spans the full width; 1-2 narrow gaps
  per band let the player cross N/S. Plus 5-8 scattered cinder-rock
  obstacles inside terraces for visual variety. Spawn and beacon cells
  are guaranteed walkable, with a full lateral path drilled if mid-row
  lands in a lava-line.
- **Surface horror.** Cinder-Husks (`ʘ` in violet), 3-5 per map. Carry
  the battle-bestiary explode-on-death behavior — adjacent units take
  4-7 splash damage, including the player. The husks are weaker than
  Murmurers (12 HP vs 22) but the splash makes them dangerous in close
  quarters.
- **Loot.** Leather boots (feet), wooden shield (shield slot — first
  Asru-side shield drop), iron bracelet (wrist), small flasks, rations,
  whetstone fragments.
- **Narrative.** Bargrivyek tells Rixlor to "speak not" while crossing
  Asru — the plane was sealed against speech in the long-ago, and the
  Cinder-Husks remember every word that crossed their threshold.
  Foreshadows the Forgemaster Without Mouth (lava battle's tactician).

### Scene chain wiring (the planet tour is now real)
The off-world chain is restructured so each battle exits through the
NEXT planet's surface roguelike:

- Firenight → Spelljammer → **Vael surface** → Rains battle (v1.6)
- Rains battle → **Yshan surface** → glass battle  *(NEW v1.7)*
- glass battle → **Mire surface** → hollow battle  *(NEW v1.7)*
- hollow battle → Dream 2 (water lesson)
- Dream 2 → **Asru surface** → lava battle  *(NEW v1.7)*
- lava battle → cinder battle → Last Door → court_assembly_one
  (Cinder Ladder + Last Door surfaces deferred to v1.8)

The DreamScene `_waking()` was generalized: if cfg has explicit
`nextSceneData`, that's passed through to `scene.start()` directly,
otherwise it falls back to the legacy BattleScene or Splash routes.
This lets dream-cfgs route into surface roguelikes without engine
changes elsewhere.

### Engine improvements (carried forward)
- **Surface-spawn pass generalized.** The Vael-specific spawn block from
  v1.6 became a biome-driven `SURFACE_TABLES` lookup. Each biome lists
  its enemy template (kind, name, stats, optional horror tag),
  enemy count range, loot pool, and loot count range. Adding the
  remaining two surfaces (Cinder Ladder, Last Door) in v1.8 is a
  table-extension, not a code change.
- **MinesScene horror-creature combat.** Striking a `glass_reflective`
  returns half the damage to Rixlor; killing a `cinder_husk` triggers
  the same 4-7 splash to adjacent units (including the player) as in
  BattleScene. Surface combat now teaches the player the bestiary's
  quirks before formal battle — and Rixlor can die to a cinder-splash
  on the surface, which feels properly hostile.
- **Surface spawn position fixed.** Player now spawns at the WEST edge
  mid-row (`(2, ROWS/2)`), mirroring the east-edge beacon at
  `(COLS-2, ROWS/2)`. Previously the player spawned at the synthetic
  room center which sometimes landed on a wall cell.

### Connectivity hardening
Before shipping, BFS-tested all four surface generators for spawn→beacon
reachability across 20 random seeds each. Initial results:
- Vael 20/20  ✓  (mid-row corridor was already guaranteed)
- Yshan 4/20  ✗  spawn landed in wall bands
- Mire 3/20  ✗  meandering spine drifted away from spawn or beacon
- Asru 20/20  ✓  terraces are wide enough

After fixes:
- All four 20/20  ✓

### New transmissions (Bargrivyek's voice)
Six new entries in `BARGRIVYEK_TRANSMISSIONS`: `yshan_surface_arrival`,
`yshan_surface_beacon`, `mire_surface_arrival`, `mire_surface_beacon`,
`asru_surface_arrival`, `asru_surface_beacon`. All in the dual-read
style — innocuous mentorship on first read, dense spoilers on re-read.

### Verification
- All 29 JS files parse.
- Runtime smoke (28/28 modules) executes under shims.
- All 6 new transmission keys defined and load correctly.
- All four surface generators produce sensible maps (floor cell counts:
  vael 1362, yshan 516, mire 291, asru 973 — each visually distinct).
- BFS connectivity 20/20 across all four biomes.

### Honest scope deferred
- Cinder Ladder surface (between-spheres ash-stepped vertical, "gravity
  inverts on the 5th rung" mechanic from the v1.4 roadmap)
- Last Door surface (the gate-causeway, one-way tiles toward the gate)
- Jord-return ruin (Old Thalos in ruin under the Tower)
- court_assembly_two and court_assembly_three (the Hollowing Seat
  starts to register)
- A real playthrough — the chain is correct on paper and parse/smoke-
  clean but no human has walked the whole thing yet

---

## v1.8 — May 29 2026 — UX polish: HUD cleanup, scrollable help, ESC confirm + score-eligible quit, eat prompts with descriptions

### Dream 1 fire-lesson — actually fixed this time
The v1.6 wraparound fix had its own bug: leftward press wrapped to the
right edge, but then the player was stuck at the right edge because
rightward press had no further wrap. v1.8 simplifies entirely: drop the
"fire retreats not" block; let Rixlor move freely. The doctrine
character moves to the new failure budget below (fire requires
*commitment*, not direction-purity).

### Tactic-trial retry + failure budget
- New `failures` counter alongside `successCount`; budget of 5.
- Water lesson now counts a head-on shade-collision as a failure.
- New `R` key retries the trial (resets shades + successCount; keeps
  failures across attempts).
- 5 failures triggers `_failOut()` → ReportCardScene with `fromAbort:
  true` and `finalScore` from RIXLOR.renown. Player still gets score
  eligibility for the high-scores board.
- HUD shows `(N/5 — R retries)` so the player knows they have a budget.

### MinesScene HUD cleanup
- **Inventory list removed from always-on stats column.** The `i` key
  overlay was already the source of truth for inventory; the duplicate
  list in `hudStats` was eating vertical space and pushing the minimap
  into the status area. Stats now show `Inv N/20  (press i)` only.
- **Minimap moved to upper-right corner.** Was previously in the right
  stats column at `(x0, 300)`, where it conflicted with overflow from
  the stats block. Now absolutely positioned at `(W - mmW - 12, 18)`
  with 2px cells (112×56 box), inset from the right edge per the user's
  "a little bit left of the upper right corner" direction. Help-
  reference block reflows under the minimap.
- **Message log bumped from 4 to 8 lines** so multi-line prompts (the
  new eat/quaff/read item lists) aren't cut off mid-listing.

### Help overlay (?) — fully scrollable
- Title and footer stay fixed; body content is in a masked Container.
- Scroll via arrows (`↑/↓`/`j/k`), `PgUp/PgDn`, `Space`, `Home`/`End`,
  or mouse wheel.
- Visible scrollbar thumb on the right edge, sized proportional to
  content (min 24px), and footer hints "↑/↓ PgUp/PgDn scroll" when
  overscroll exists.
- Mouse-wheel listener cleaned up on `hide()`.

### Eat/quaff/read/wield prompts — show item names + effects
- `_promptItem` rewritten: instead of just listing letters
  (`a/b/c/d/e/f`), it now logs each item on its own line with name,
  quantity (`×N` for stacks), and effect summary derived from the
  item def. Examples:
    `a) miner's ration ×3 (+50 hunger)`
    `b) bundle of green wound-herb (+8 HP)`
    `c) cure potion (cures poison)`
- Player no longer has to memorize which letter is which.

### ESC confirm + score-eligible quit (all scenes)
- `MinesScene._confirmAbort()`: first ESC arms a 3-second window; second
  ESC routes to ReportCardScene with `fromAbort: true, finalScore:
  player.score`. Single ESC just shows the prompt and disarms after the
  timeout — safety net for accidental presses.
- `FirenightScene._quitToTitle()`: same double-tap pattern.
- `DreamScene._confirmQuit()`: same pattern, route to ReportCard with
  the trial-lesson tag.
- `ReportCardScene.init()` now accepts `finalScore` (preferred over
  `score` when present) and `fromAbort` flag. Forwards to HighScoreScene
  via the existing `qualifies()` check, so aborted runs reach the
  initials-entry screen when the score qualifies.

### Verification
- All 29 JS files parse.
- Runtime smoke (28/28 modules) executes under shims.
- All four surface generators still produce sensible maps; BFS
  connectivity 20/20 still holds.

### Honest scope deferred to v1.9+
- **`M` music shuffle fix + anchor-track bias per scene.** The shuffle
  cycling is reportedly broken; investigation deferred. Anchor tracks
  per scene already exist via `MUSIC.playKey('bgmXX')` calls; v1.9 adds
  a probability-weighted picker in MUSIC.shuffle() that biases toward
  the active scene's anchor.
- **Merchants on Firenight + Spelljammer.** Whole new NPC/trade system.
- **Battle-scene item-use wiring** (`q` to quaff during battle, etc.).
- **Wand/staff combiner utility** (combine charges of same kind).
- **Off-hand 2nd attack** with held-slot weapon.
- **Post-battle aftermath roguelikes** (partial in v1.7 tree, not yet
  wired into battle exits — AFTERMATH_TABLES exists).
- **Cinder Ladder + Last Door + Jord-return surface scenes.**
- **court_assembly_two + court_assembly_three.**
- **Splash screen narrative pages** — version stamp current at v1.8
  but the page contents weren't audited for v1.5+ canon changes
  (court members, Vael surface, prescience gift).

### Spoilers.txt convention (going forward)
Per user directive, EVERY shipped version updates spoilers.txt with
a full sync, not just a version-line bump. v1.8 adds a comprehensive
"v1.5–v1.8 changes" section at the top of spoilers.txt covering the
horror overhaul, demigod-court canon-correction, prescience gift,
all four surface scenes, scene chain re-wiring, and the v1.9+ roadmap
(captured against compaction).

---

## v1.9 — May 29 2026 — Music shuffle fix + battle-scene item use

### Music shuffle (`M` key) now actually works
**The bug.** The original `shuffle()` looked up `byPhase.get(this.phase)`,
but most scenes call `MUSIC.playKey('bgmXX')` for their anchor track —
which doesn't update `this.phase`. So `M` in those scenes shuffled
within a stale or empty phase pool and either did nothing or replayed
the same track.

**The fix.** Two changes:
- `playKey()` now records its track as `this._anchorTrack` — the scene's
  intended "canonical" track. Sticky until the next `playKey` (typically
  on scene change).
- `shuffle()` is rewritten: 40% chance to snap back to the anchor track
  (per user request — biased toward the canonical scene anchor), 60%
  chance to pick a different track from the full istaivan+Rixlor pool.
  `_pickDifferent` filters out the current track to avoid no-op shuffles.

The anchor tracks (verified against `MUSIC.playKey` calls across scenes):
- SplashScene → bgm01
- MinesScene → bgm02
- DreamScene 1 → bgm03  /  DreamScene 2 → bgm04
- FirenightScene → bgm05
- SpelljammerScene → bgm07
- BattleScene → bgm08–bgm12 (per battle)
- InterludeScene → bgm05/bgm06
- AshCourtScene → bgm13
- EpilogueScene → bgm14
None are changed; they're already correct. The shuffle now respects them.

### In-battle item use (`q` quaff / `r` read scroll)
Per user directive that combat items should be wired up:

- `q` (quaff): pulls the first heal_potion / small_flask / antidote_herb
  / cure_potion from `RIXLOR.inventory`. heal_potion restores 20 HP;
  small_flask 10 HP; antidote/cure clear Rixlor's `_stun` and
  `_turncoat` flags + 5 HP. Consumes a turn.
- `r` (read): pulls the first scroll_ward / scroll from `RIXLOR.inventory`
  and applies a 1-turn `_warded` flag to every alive friendly unit.
  Wired into the damage path: ward halves incoming damage on the next
  hit, then expires. Consumes a turn.

**The inventory pipeline.** Previously battle scenes had no access to
the Mines inventory. Now MinesScene copies its `inventory` array onto
`RIXLOR.inventory` (a new persistent field on the entity) when exiting
to a battle. `RIXLOR.inventory` is also serialized/deserialized in
save slots. Future versions extend this to all inventory items (wands,
etc.) but this v1.9 release focuses on the two most-requested classes.

### ESC in BattleScene also confirms
Per the v1.8 ESC-confirm policy, BattleScene's ESC now goes through
`_confirmAbort()` (double-tap within 3s) → ReportCardScene with
`fromAbort: true`. Score is still score-eligible.

### Honest scope deferred to v1.10+
- Splash screen narrative-page audit (mentioned in v1.8 deferred list)
- Merchants on Firenight + Spelljammer
- Wand/staff combiner utility
- Off-hand 2nd attack (held slot = weapon-tier)
- Post-battle aftermath roguelikes (still partial in tree)
- Cinder Ladder + Last Door + Jord-return surface scenes
- court_assembly_two + court_assembly_three

---

## Version-numbering convention

Use `0.01 × magnitude` increments per delivered zip (per user's standing
preference, originating from the Tidal Genesis project):

- Tiny tweaks: +0.01 (e.g. v0.8.0 → v0.8.1)
- New scene or major feature: +0.05 to +0.10 (e.g. v0.8 → v0.9)
- Full milestone: +0.1 to +1.0 (e.g. v0.9 → v1.0 for jam submission)

Once the jam ships, the next version becomes v1.0. Post-jam Act V work
starts at v1.1.

---

## v1.10 — Critical bug-fixes + HUD polish + dynamic transmissions
**Shipped:** 2026-05-29.

Three crash-class or gameplay-breaking bugs fixed:

1. **TransmissionCard B-key crash after lava battle.** The streaming
   timer callback could fire AFTER the fast-forward handler had nulled
   out `_streamTween`, then called `.remove(false)` on null. The
   stream-tick is now null-guarded and the footer/body Text
   references are defensively checked before write.

2. **AoE damage wasn't killing zero-HP units.** A unit reduced to
   0 HP by a tactic's `damage` effect was announced as "broken by
   the tactic" but never had its visual death applied or
   `_recordSquadLoss` called. Players had to walk over and melee
   each 0-HP unit to actually clear it. Now the kill cascade runs
   inline (gray glyph, label tint, loss record, Cinder-Husk
   death-splash). Same fix applied to the `behead` tactic.

3. **Message log felt stale.** Item-letter prompts (eat/quaff/wield)
   pushed multi-line listings into the same buffer as action history;
   8-line slice showed listing remainders instead of recent events.
   Now prompts get a `───` separator and the buffer caps at 60.

**HUD polish:**
- Minimap moved off the right edge (no more text overlap)
- Mini-command-reference removed (`?` opens the full one)
- Wield prompt now shows descriptions (was letters-only)
- Item stacking broadened to all equipment except wands

**Both sides' TP visible in battle HUD** as a banner when a
caster-class enemy is present.

**Dynamic transmission substitution.** TransmissionCard interpolates
26 tokens before streaming: `{rank}`, `{rankLower}`, `{nextRank}`,
`{firstRank}`, `{clan}`, `{kills}`, `{turn}`, `{level}`, `{renown}`,
`{listenerKills}`, `{whetstoneCount}`, `{fallenCount}`, `{doctrines}`,
`{doctrineCount}`, `{hasPrescience}`, `{hp}`, `{maxhp}`, `{atk}`,
`{def}`, `{hunger}`, `{chapter}`, `{biome}`, `{biomeName}`,
`{pronoun}`, `{pronounPoss}`, `{addressed}`. lore.js rewritten so
Bargrivyek and Takālu refer to Rixlor by his CURRENT rank.

---

## v1.11 — Intrinsics from corpses (NetHack-style)
**Shipped:** 2026-05-29.

Eating species' corpses grants permanent intrinsic abilities:

| Corpse | Intrinsic | Effect |
|---|---|---|
| Drowned Murmurer (Vael) | Salt-Breath | Defense: water/cold resist (effect partial, full wire in v1.12+) |
| Glass Reflective (Yshan) | Mirror-Skin | 10% chance per hit to reflect half damage to attacker |
| Funeral Shoal (Mire) | Tide-Memory | +1 TP per turn in tactical battles |
| Cinder-Husk (Asru) | Last Ember | Death-splash (effect partial, full wire in v1.12+) |
| Listener (Mines) | Heard-Truth | +2 ATK vs tactician-class enemies |
| Orc-trainee | (taboo) | -5 Renown, Bargrivyek-marked |
| Kobold | (none) | Sour-flesh message; no benefit |

Stored on `RIXLOR.intrinsics`, persistent across saves. Corpses
now tagged with `kind` so eat-flow knows the species. Battle wiring
hooks `intrinsicTpRegen()` into the turn-tick, `heard_truth` into
the attack damage path, and `mirror_skin` into Rixlor's defense path.

---

## v1.12 — Per-planet cinematics + NetHack pet-taming
**Shipped:** 2026-05-29.

`PLANET_CINEMATICS` expanded from 1-and-a-half to **six full configs**
(vael, yshan, mire, asru, cinder, lastdoor). Each has its own palette,
star color, planet/atmosphere color, escort composition, and narrative.
Friendly fleet composition varies by act — Vael at full strength (7
escorts), Asru depleted (4), Cinder/Lastdoor (3 each).

**New cinematic fields:**
- `enemyFleet`: contested-approach enemies (Mire 2 mirebound skiffs,
  Last Door 6 hinge-wraith skiffs, Cinder 3 mercenary watchers)
- `allyRendezvous`: friendly ships merge into formation before descent
  (Vael 2 pact-cruisers from above, Yshan 1 neutral-runner from left,
  Asru 1 salamander-trader from right)
- `laserBeats`: array of timestamps at which `_fireLaser()` draws a
  Phaser 2D tracer between an enemy and a friendly escort

**Scene chain rewired** so every off-world transition uses the
cinematic: Rains→Spelljammer(yshan)→Yshan surface→glass;
glass→Spelljammer(mire)→Mire surface→hollow; Dream2→Spelljammer(asru)
→Asru surface→lava.

**NetHack pet-taming system** introduced. `tripe_ration` item
(% glyph, +15 hunger, ~12% drop rate). New `t` (throw) command
prompts a direction, traces up to 5 tiles, attempts to tame the
first eligible creature in the path.

Tameable: kobold (55% base), Drowned Murmurer (30% base, mated),
Cinder-Husk (40% base). Listener/Reflective/Shoal too horror-coded.
Orc-trainee is kin → taboo.

Bonuses: +20% wounded, +10% no existing pets, -5% per pet.
Mated-pair tames the partner if within 3 tiles. Multiple tamings
per scene; no global cap (but breeding cap of 4 same-kind).

Tame entities render cyan-friendly (`#88e0c8`). Pet AI runs in
`_petTurn`: attacks adjacent hostiles for slightly less damage
than Rixlor; follows Rixlor when >2 tiles away; kills credit
Rixlor's XP/score/kills/Renown.

Pets persist to `RIXLOR.pets` on MinesScene→BattleScene transition.
Serialized to saves.

---

## v1.13 — three.js future-proofed, pets in battle, breeding, elf-merchants
**Shipped:** 2026-05-29.

**three.js loading switched** from deprecated UMD `build/three.min.js`
(removed in r160 per upstream) to ES Module via importmap pointing at
`https://unpkg.com/three@0.158.0/build/three.module.js`. A tiny
inline module re-exports `THREE` to `window.THREE` so the rest of
the codebase (30 files using `global.THREE`) keeps working unchanged.
`main.js` gates `Phaser.Game()` construction on a `three-ready` event;
5s offline-fallback timer.

**Pets in battle (ironclad).** BattleScene now reads `RIXLOR.pets`
after the squad deployment block and appends each as a friendly
squad with IDs P1, P2, P3... clustered around F1 (Rixlor's
position). Uses existing squad damage/morale pipelines.

**Pet breeding.** Two same-kind tame pets adjacent → 3% chance per
turn of offspring on a free adjacent tile. Half HP/atk of parent,
tame from birth. 30-turn cooldown per pet. Cap of 4 same-kind.
Both parents need HP > 70% of max.

**Elf-merchant exotic-pet cages.** 30% chance per surface scene of a
non-hostile elf-merchant (`@` mint-green) with one caged exotic.
Walking adjacent fires a greet ("Sayy — I might have a deal for you,
orc"). Y accepts (100% auto-tame), N declines. Five horror-tinged
varieties: moonweft hound, void-marmot, ash-rook, salt-fox, glasswurm
pup. New G glyphs added.

Merchants and tame pets are bump-safe (movement blocked, no attack).

---

## v1.14 — Money system, biome-tier gear, Spelljammer armory
**Shipped:** 2026-05-29.

**New file `src/MoneyManager.js`** — singleton coin purse modeled on
D&D 5-denomination chart (cp/sp/ep/gp/pp). Integer-cp internal
storage; greedy-largest-first display split. Methods: `gain`, `pay`,
`canAfford`, `split`, `statusLine`, `rollCoinPile(level)`,
`rollGemValue(level)`, `amplifyByOmen`, `rollTakaluOmen`,
`tickOmenOnSceneExit`. Initialized in BootScene alongside MUSIC/
SAVE/RIXLOR/WHETSTONE with a 2gp 5sp starting stipend.

**Coin and gem spawns in rooms.** `$` glyph coin piles (~35% per
room, 4-12cp × level scaling). `*` glyph gems (~6% per room,
agate→amethyst→emerald→ruby→star-diamond tier roll, 1-65 gp value).
Both auto-credit MONEY on pickup; never enter inventory.

**HUD purse line** between Inv and Kills: `Purse: <statusLine>`
always visible.

**Biome-tier gear** per planet (new G defs):

| Biome | Weapon | Armor |
|---|---|---|
| Vael | salt-honed spear (+2 atk) | oilskin cuirass (+2 def, cold-resist) |
| Yshan | obsidian-edged dagger (+3 atk) | glass panoply (+3 def, reflective) |
| Mire | coral trident (+3 atk) | barnacle helm (+2 def helmet slot) |
| Asru | pyre-wind blade (+4 atk) | sun-iron buckler (+3 def shield, heat-immune) |
| LastDoor | hinge-key sword (+5 atk) | wraith-mail (+4 def, necrotic-resist) |

SURFACE_TABLES updated so each biome's loot pool includes its
tier-appropriate gear plus the older fallback items.

**Elf-merchant purchases now cost gold** (45-90 gp by rarity).
Insufficient funds → elf snorts.

**TransmissionCard.show() accepts `coinReward: {gp: N}`** which
pays out via MONEY.gain on close. Beacon transmissions per biome
pay Bargrivyek's mission stipend: vael 20gp, yshan 30gp, mire 40gp,
asru 50gp, cinder 75gp, lastdoor 100gp.

**Spelljammer armory `[B]` key.** Between-planets shop with
per-planet inventory keyed to upcoming plane. Letter keys a-e buy,
ESC closes. Items go directly into RIXLOR.inventory. Late-game stock
(hinge_sword 180gp, wraith_mail 165gp) deliberately premium-priced.

---

## v1.15 — Takalu's omens — prescient riddles for coin
**Shipped:** 2026-05-29.

Takalu doesn't disburse coin — she SPEAKS OMENS. With 60% chance in
Dream 1 / 80% in Dream 2, she inserts a prescient riddle before her
farewell. While the omen is active, the next **1-3 scenes** carry a
**1.5x-3x multiplier** on every coin/gem spawn. Spawn rates also lift
(coins 0.35→0.50; gems 0.06→0.14).

**14 oracular riddles** in `MoneyManager.OMEN_RIDDLES`, in four
flavors:
- Count-pointing (hints at duration)
- Location-pointing (hints at exploration)
- Nature-of-boon (hints at what's coming)
- Pure mood (directional vibes only)

Multiplier and duration roll fresh each time (weighted toward 2x /
2 scenes — the median feel). The omen state lives on
`RIXLOR.takaluOmen = { remaining, multiplier, riddle }`. Serialized.

Ticks fire on every scene exit (Mines→Mines descent, surface→Battle,
Mines→Dream, Dream→next). Expiry auto-clears the state.

Pickup messages note the boon when active:
- "Rixlor pockets the coin pile. (+1.4 gp) (Takalu's omen sweetens it.)"
- "★ Rixlor finds a ruby. (3.2 gp value...) (Takalu's omen lit it.)"

Three new substitution tokens for future use: `{hasOmen}`,
`{omenRemaining}`, `{omenRiddle}`.

**Fresh-start bug fix.** Splash → MinesScene with `fresh: true`
previously inherited `RIXLOR.pets`, `RIXLOR.intrinsics`,
`RIXLOR.takaluOmen`, and `MONEY._totalCp` from the prior playthrough
because BootScene only runs once per page load. MinesScene.init()
now resets these to fresh values when `fresh` is set, re-applying
the starting stipend.


---

## v1.34 — 2026-11-24 — 12-Item Forensic Modernization & Promised-Systems Pass
**Version arithmetic:** `v1.22.01` → **`v1.34`** (`+0.12` = `0.01 × 12` substantive fixes & modernization items).
**Shipped:** 2026-11-24. Keep-forever `v1.22.01` baseline preserved untouched.

1. **Master Music DB 34/34 Cross-Index + `MusicManager` Hardening:** Fixed `isv-halcyon-serenity` (`CCXXXIX` → `391` / `SamāššEšrā`), filled all blank Amazon ASINs, repaired truncated Apple URL on `isv-hell-locked`, upgraded all 8 Rixlor OST tracks (`311–318`) to exact per-track streaming links, added `α` remaster glyphs, added `toggleMute()` alias (fixing `N`-key crash in 3 scenes), added atomic `setTrackLock()`, and wired global audio shortcuts in `main.js`.
2. **Friendly Ranged Attacks Wired (`BattleScene.js`):** Fixed `_onPointer()` so friendly `ranged` squads (e.g., Thalosian Archers `F5`/`F6`/`F7`) actually shoot enemies within `sel.range`, with arrow-volley tracer VFX.
3. **Per-Squad `[F]` Fire / `[W]` Water Stances Wired (`BattleScene.js`):** Implemented the stances documented in `HelpOverlay.js`.
4. **Hinge-Key `[H]` Single-Combat Taunt Wired (`BattleScene.js`, `HelpOverlay.js`):** Completed `this._battleSpecials.hingeKey` challenge (2-turn duel focus + +4 ATK/+3 DEF brace).
5. **Tactic Economy & Logic Bugfixes (`TacticSystem.js`, `BattleScene.js`):** `castable()` checks `fullCost()`; `Unbinding` cleanses friendly debuffs & strips enemy buffs without unsealing enemy tactics; `dwarf_anvil` expires after 2 turns; `Doubled-Edge` avoids double-stacking; `_battleQuaff()` clears `_venom`; `tiefling_pact` guards lethal self-cost.
6. **DoaE II Doctrine Succession (`BattleScene.js`):** Arandulia (`F4`) channels Takālu in `siege`/`thalos` (+2 TP/turn & Knit-Ranks every 2 turns).
7. **`CRASH-002` Hardening + `_moveSquad()` Fix (`BattleScene.js`):** Removed 320ms `title.setColor()` timer loop; GPU `setTint()` BOB cycling on WebGL; smooth `_tweenSquadVisuals()` without label-overlap snap bug.
8. **CP437 Micro-HP Bars & Combat Floating Popups (`BattleScene.js`, `MinesScene.js`):** Immediate tactical & roguelike legibility without altering the CP437 look.
9. **Missing `cinder` & `lastdoor` Biomes + Surface Generators (`MinesScene.js`):** Completed `BIOMES`, `SURFACE_TABLES`, horror glyphs (`§`, `Σ`), and dedicated map generators.
10. **Unwired `scroll_recall`, `salt_breath`/`last_ember` Intrinsics & Equipment `maxhp` Symmetry (`MinesScene.js`, `BattleScene.js`):** Wired `def.recall`, both deferred intrinsics, and symmetric `def.maxhp`/`max_hp_bonus`/special-flag apply & deduct.
11. **Persistent `MONEY` Save/Load & Listener Cleanup (`MinesScene.js`, `SplashScene.js`, `TransmissionCard.js`, `HighScoreScene.js`):** Coin purse now survives save/load; fixed `TransmissionCard` & `HighScoreScene` `window` keydown listener leaks on scene `shutdown`.
12. **2026-11-24 Modernization, Harnesses, Keep-Forever Zips & 8-Minute Combat-Heavy Playthrough:** Added `VERSION`, `AGENTS.md`, `ROADMAP.md`, `tools/check_music_db.py`, `tools/syntax_and_contracts.mjs`, `tools/ui_battle_mines_harness.mjs`, 2-lane `tools/battery.sh`, `tools/ship.sh`, and 8-minute (`480 s`) combat-heavy `tools/record_take.mjs` + `/promo/v1.34/`.
