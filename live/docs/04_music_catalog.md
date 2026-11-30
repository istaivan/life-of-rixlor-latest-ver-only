# 04 · Music Catalog (canonical URL reference)

**Rule for future-Claude:** if any track URLs change, **edit `src/MusicManager.js`**
to update them, and **append a `[YYYY-MM-DD vX.Y]` note** to the update log at
the bottom of this file with what changed. Do not re-scrape from scratch — the
data below is definitive through May 27, 2026.

## Artist-identity boundary (CRITICAL CONTEXT)

The artist began making music on SoundCloud in **January 2023** and branched
to Distrokid in **May 2023**. There's a release-name boundary at track **304**
where releases transition from **"Douglas P. Stoothoff"** (pre-304) to
**"Doug Stoothoff"** (304+).

The Rixlor OST is **tracks 311–318**, so it belongs to the **Doug Stoothoff**
identity. The streaming-service artist pages diverge accordingly:

| Service | Doug Stoothoff (post-303) | Douglas P. Stoothoff (pre-304) |
|---|---|---|
| Spotify artist | `4aN8I7Zl7HuhQQC0txGPYC` | `7EuvIQRQESX9WFtwI6GqWB` |
| Tidal artist | `39373477` | `39485859` |
| Beatport artist | `1219917` | `1155579` |
| Pandora artist | `ARp3lKplV2pvtV4` | `ARjZ7nth7x9xvpg` |
| Apple Music artist | `1687430940` (unified) | `1687430940` (unified) |
| Amazon Music | `B0C4YK678Y` (unified) | `B0C4YK678Y` (unified) |
| Bandcamp | unified at `dougstoothoff.bandcamp.com` | same |

## Source-of-truth URLs (canonical)

- **Rixlor album on Spotify:** https://open.spotify.com/album/3pqMTWJF1YVP1K4gSC87sd ← single source of all 8 track IDs below
- **Artist page on SoundCloud:** https://soundcloud.com/doug-stoothoff
  - Master track list: https://soundcloud.com/doug-stoothoff/tracks
- **Artist page on Bandcamp:** https://dougstoothoff.bandcamp.com/
- **Spotify Doug Stoothoff artist:** https://open.spotify.com/artist/4aN8I7Zl7HuhQQC0txGPYC
- **Apple Music Doug Stoothoff artist:** https://music.apple.com/us/artist/doug-stoothoff/1687430940
- **Tidal Doug Stoothoff artist:** https://tidal.com/browse/artist/39373477
- **Amazon Music:** https://music.amazon.com/artists/B0C4YK678Y/douglas-p-stoothoff
- **MuseScore:** https://musescore.com/user/59934706 (bot-blocked; per-track URLs live in **comments on each score page**, not extractable via web search — must be opened manually)
- **itch.io profile:** https://exedexes1.itch.io/
- **Instagram:** https://www.instagram.com/exedexes1/ (per-tile URLs require clicking into each tile individually — not URL-extractable via web search)
- **Personal site:** https://exedexes1.com/

## Distribution status — what's where (Rixlor OST)

The Rixlor OST was **distributed via Distrokid in July 2024** to all major
streaming services. **All 4 streaming buttons (Spotify/Apple/Tidal/Amazon)
should be ENABLED, not disabled.** The earlier (now-corrected) assumption
that "it was only on Bandcamp/itch/SoundCloud" was wrong.

- **Spotify:** distributed as an **album entity** with 8 per-track IDs (wired below).
- **Apple Music:** distributed as 8 **individual singles** (Distrokid's default
  behavior for non-EP releases of the era). The unified artist page at
  `1687430940` is the safest landing URL because per-single Apple Music IDs
  haven't been individually confirmed yet — when you provide them, paste them
  into `src/MusicManager.js` and append a note to the update log below.
- **Tidal:** unified at the Doug Stoothoff artist page `39373477`.
- **Amazon Music:** unified at the artist catalog page.
- **Bandcamp:** 8 individual track pages on Ešrā album (confirmed by fetch).
- **itch.io:** Life of Rixlor + Ešrā project pages (both confirmed).
- **SoundCloud:** track 05 has a direct slug `exedexes1-05-rixlor-promotionwav`;
  others fall back to the master-list URL.

## Rixlor OST (8 tracks)

### bgm00 — Intro (release #311)
- File: `assets/music/bgm00_intro.mp3`
- Spotify: https://open.spotify.com/track/6nlbgzkwGCQoIvfgCFnVh1
- Bandcamp: https://dougstoothoff.bandcamp.com/track/life-of-rixlor-introduction-3
- itch.io: https://exedexes1.itch.io/life-of-rixlor
- SoundCloud: master list
- Apple/Tidal/Amazon: artist-level fallback (per-track IDs not yet confirmed)
- Used in: SplashScene, FirenightScene

### bgm01 — Meeting Takālu / Learning the Fire Tactic (release #312)
- File: `assets/music/bgm01_meeting_takalu.mp3`
- Spotify: https://open.spotify.com/track/42qUsQ2gPyKEd3i5LncCqP
- Bandcamp: https://dougstoothoff.bandcamp.com/track/life-of-rixlor-meeting-tak-lu-learning-the-fire-tactic-3
- itch.io: https://exedexes1.itch.io/life-of-rixlor
- SoundCloud: master list
- Apple/Tidal/Amazon: artist-level fallback
- Used in: DreamScene dreamId:1

### bgm02 — Battle of the Rains (release #313)
- File: `assets/music/bgm02_rains.mp3`
- Spotify: https://open.spotify.com/track/1N7agPsWn3e9qpOuQgh5s3
- Bandcamp: https://dougstoothoff.bandcamp.com/track/life-of-rixlor-battle-of-the-rains-3
- itch.io: https://exedexes1.itch.io/life-of-rixlor
- SoundCloud: master list
- Apple/Tidal/Amazon: artist-level fallback
- Used in: BattleScene battleId:'rains'

### bgm03 — Battle of the Lava (release #314)
- File: `assets/music/bgm03_lava.mp3`
- Spotify: https://open.spotify.com/track/1IF54AVv4JRMERz26pKmOF
- Bandcamp: https://dougstoothoff.bandcamp.com/track/life-of-rixlor-battle-of-the-lava-3
- itch.io: https://exedexes1.itch.io/life-of-rixlor
- SoundCloud: master list
- Apple/Tidal/Amazon: artist-level fallback
- Used in: BattleScene battleId:'lava'

### bgm04 — Learning the Water Tactic (release #315)
- File: `assets/music/bgm04_water.mp3`
- Spotify: https://open.spotify.com/track/5vowPiwFBoQA7ezZMfHN5v
- Bandcamp: https://dougstoothoff.bandcamp.com/track/life-of-rixlor-learning-the-water-tactic-3
- itch.io: https://exedexes1.itch.io/life-of-rixlor
- SoundCloud: master list
- Apple/Tidal/Amazon: artist-level fallback
- Used in: DreamScene dreamId:2

### bgm05 — Climbing The Martial Ladder (release #316)
- File: `assets/music/bgm05_martial_ladder.mp3`
- Spotify: https://open.spotify.com/track/1oCuanbPYUE0oQP9s2b1Iu
- Bandcamp: https://dougstoothoff.bandcamp.com/track/life-of-rixlor-climbing-the-martial-ladder-3
- itch.io: https://exedexes1.itch.io/life-of-rixlor
- **SoundCloud (direct slug):** https://soundcloud.com/doug-stoothoff/exedexes1-05-rixlor-promotionwav
- Apple/Tidal/Amazon: artist-level fallback
- Used in: future Act V montage (reserved)

### bgm06 — Demigods Don't Need Counselors (release #317)
- File: `assets/music/bgm06_demigods.mp3`
- Spotify: https://open.spotify.com/track/6H4oQRqVrgKCtRNSnMMdI5
- Bandcamp: https://dougstoothoff.bandcamp.com/track/life-of-rixlor-demigods-dont-need-counselors-3
- itch.io: https://exedexes1.itch.io/life-of-rixlor
- SoundCloud: master list
- Apple/Tidal/Amazon: artist-level fallback
- Used in: ChoosingRoomScene

### bgm07 — Going Home (release #318)
- File: `assets/music/bgm07_going_home.mp3`
- Spotify: https://open.spotify.com/track/4n8uHiZO2MkUQXD0W5gIP3
- Bandcamp: https://dougstoothoff.bandcamp.com/track/life-of-rixlor-going-home-3
- itch.io: https://exedexes1.itch.io/life-of-rixlor
- SoundCloud: master list
- Apple/Tidal/Amazon: artist-level fallback
- Used in: EpilogueScene

## Istaivan shuffle pool (26 tracks)

These play during gameplay (Mines, Firenight crowd background) when shuffle is enabled.
All 26 have full 5-platform URLs because they post-date the May 2023 Distrokid pivot.

See `src/MusicManager.js` `ISTAIVAN_POOL` for the canonical wired-in URL data. The track list:

- `isv-ferromagnetic-frolic` — Ferromagnetic Frolic — Release CDLXXVI — Wyrm Blaster title
- `isv-inclining-mistakes` — Inclining To Outlive Mistakes — CVI — Wyrm Blaster hi-score
- `isv-hammer-and-anvil` — Hammer And Anvil — Smells Like Terran Spirit IV
- `isv-camelopard` — The Yearn Of A Camelopard — CDLXXVIII
- `isv-fairweather` — Fair-Weather Friend — CDLXVI — Clover Delve
- `isv-long-gones` — March Of The Long-Gones — CDLXXIV — Clover Delve
- `isv-iron-marionettes` — Ascent Of The Iron Marionettes — Smells Like Terran Spirit II
- `isv-eternal-canticle` — Eternal Canticle Of The Guardians — Smells Like Terran Spirit V
- `isv-river-qix` — River Qix Waterfall — CDLXV — Clover Delve title
- `isv-platypus` — Platypus (Alpha Remaster) — Strastьnъ / Strastĭnŭ
- `isv-halcyon-serenity` — Halcyon Serenity — Palimpsest of Fallen Hegemony
- `isv-harmless` — See, But I'm Harmless — Strastьnъ / Strastĭnŭ
- `isv-rumbling-cave` — Rumbling Cave — ŠeššEšrā
- `isv-death-snail` — Inexorable Death-Snail — ŠinEšrā
- `isv-death-knight-intro` — The Death Knight Intro — ŠalāšEšrā
- `isv-aubergine` — Wandering The Aubergine Threads Of Madness — ŠalāšEšrā
- `isv-palisandbox` — Palisandbox — ŠalāšEšrā
- `isv-gomboc` — Waiting For The Righting Of The Gömböc — Ḫamišešrā
- `isv-heros-fall` — The Hero's Fall — SebēšEšrā
- `isv-moments-acoustic` — Moments Before Disaster (Acoustic) — ŠeššEšrā
- `isv-dwarvenhome` — Dwarvenhome Buddy Castle — Kantakainen
- `isv-stratospheric` — Stratospheric Starkness — Milostivъ / Milostivŭ
- `isv-not-good` — Oh That's Really Not Good — Strastьnъ / Strastĭnŭ
- `isv-dark-forest` — Dark Forest Walk — QuinDeka
- `isv-radiant-reverie` — Radiant Reverie — QuinDeka
- `isv-hell-locked` — Hell Is Locked From The Inside — TreDeka

## Service-button color map (CSS in index.html)

| Service | Border color | Source |
|---|---|---|
| Spotify | #1DB954 | brand |
| Apple Music | #FA243C | brand |
| SoundCloud | #ff5500 | brand |
| Tidal | #00FFFF | brand |
| Amazon Music | #FF9900 | brand |
| Bandcamp | #629aa9 | brand |
| itch.io | #fa5c5c | brand |

## Where the OST physically lives

- The 8 MP3s ship inside the zip at `assets/music/bgm00_intro.mp3` etc.
- The 8 album-art JPEGs ship at `assets/art/art00_intro.jpg` etc.
- Original sources: `/mnt/user-data/uploads/rixlor_OST_primary.7z` and
  `/mnt/user-data/uploads/rixlor_OST_trackArts.7z` (extracted during initial
  setup, may not be present in fresh container sessions).

---

## Update log

### [2026-05-27 v0.8] Initial population
- Scraped Bandcamp album Ešrā for 8 Rixlor track URLs
- 26 istaivan shuffle pool URLs gathered from prior conversation_search across
  spiracle (28-track build), Cask of Amontillado music DB, Clover Delve, RTCH.

### [2026-05-27 v0.8.1] Incorrect early conclusion (later corrected)
- Wrongly concluded that the Rixlor OST was not distributed to streaming services
- This was based on (a) Bandcamp track descriptions not linking to Spotify/Apple/etc.,
  (b) Apple search not surfacing the singles, and (c) skipping the obvious step of
  asking the user for the Spotify album URL
- **The artist corrected this with the Spotify album URL.**

### [2026-05-27 v0.8.2] Spotify track IDs wired
- Fetched https://open.spotify.com/album/3pqMTWJF1YVP1K4gSC87sd directly
- Extracted all 8 per-track Spotify IDs:
  - bgm00 → 6nlbgzkwGCQoIvfgCFnVh1
  - bgm01 → 42qUsQ2gPyKEd3i5LncCqP
  - bgm02 → 1N7agPsWn3e9qpOuQgh5s3
  - bgm03 → 1IF54AVv4JRMERz26pKmOF
  - bgm04 → 5vowPiwFBoQA7ezZMfHN5v
  - bgm05 → 1oCuanbPYUE0oQP9s2b1Iu
  - bgm06 → 6H4oQRqVrgKCtRNSnMMdI5
  - bgm07 → 4n8uHiZO2MkUQXD0W5gIP3
- Wired Apple Music + Tidal + Amazon to **artist-level landing pages** (Doug
  identity) as fallback. These pages WILL land the user on the right artist
  but not the exact track. Improvement target: confirm per-track IDs and
  replace the artist-level fallbacks.
- Updated displayed artist string from "Douglas P. Stoothoff" to
  "Doug Stoothoff" to match what streaming services actually show (since
  Rixlor falls into the post-304 Doug identity).
- Updated release numbers from "OST 00–07" to actual catalog numbers 311–318.

### [Future task] Per-track Apple/Tidal/Amazon IDs
When per-track IDs become available, replace the artist-level fallback URLs in
`src/MusicManager.js` RIXLOR_OST entries' `apple`, `tidal`, and `amazon` fields.
Three known sources:

1. **feature.fm smart links** (RECOMMENDED — see `docs/scripts/feature_fm_decoder.py`)
   The artist heavily uses ffm.to/<slug> pages on both sides of the 304 name split.
   ONE fetch of an ffm.to page yields ALL platform URLs at once via base64-decoded
   `destUrl` fields inside each button's href `cd=` query param. The decoder script
   has full instructions. **Untested slug candidates for Rixlor:** `rixlor`,
   `life-of-rixlor`, `lifeofrixlor`, `esra`, `lor`. Try in that order.

2. **MuseScore score comments** — bot-blocked from direct fetch, but you can paste
   the comments text into the conversation; per-track URLs commonly appear there.

3. **Instagram tile descriptions** — require per-tile click to view; not URL-extractable
   from a search. Paste tile body text into the conversation.

URL pattern templates from confirmed istaivan tracks (use as substitution targets):
- Apple: `https://music.apple.com/us/album/<slug>/<albumId>?i=<trackId>`
- Tidal track: `http://www.tidal.com/track/<trackId>`
- Tidal album: `http://www.tidal.com/album/<albumId>`
- Amazon track: `https://music.amazon.com/albums/<albumAsin>/?trackAsin=<trackAsin>`
- Amazon album: `https://music.amazon.com/albums/<albumAsin>`
- Beatport release: `https://www.beatport.com/release/<slug>/<releaseId>`
- Deezer album: `https://www.deezer.com/album/<albumId>`
- Pandora: `https://www.pandora.com/artist/doug-stoothoff/<slug>/<slug>/<trackToken>`
