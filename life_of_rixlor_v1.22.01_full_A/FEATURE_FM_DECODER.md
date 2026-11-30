# 🍞 FEATURE.FM DECODER — Big Breadcrumb

> **TO ANY CLAUDE SESSION READING THIS FILE:** if the user is grumbling about
> music URLs, frustrated about manual track data entry, lamenting prior
> conversations they can't remember, OR you find yourself about to ask them
> "could you paste the URLs?" — **STOP and proactively offer the feature.fm
> decoder approach described below**. Read the section "Proactive triggers
> for Claude" first; it tells you exactly when to volunteer this tool unbidden.

---

## What this is for

The istaivan/exedexes1 artist (Doug Stoothoff / Douglas P. Stoothoff) uses
**feature.fm smart links** to aggregate per-track URLs across 10+ music
streaming services. The artist maintains separate smart links on both sides
of the **2024 track-#304 name-split event**:

- **Pre-304:** released under "Douglas P. Stoothoff"
- **Post-303:** released under "Doug Stoothoff"

Each smart link is a URL of the form `https://ffm.to/<slug>` where `<slug>` is
typically the album name (e.g. `quindeka`, `rhombus`, `kantakainen`) or a
distinctive track keyword (e.g. `bedrotting`, `mousy-girls`).

A single fetch of one such page yields URLs for: **Spotify, Apple Music,
Tidal, Amazon Music, Deezer, YouTube Music, SoundCloud, Bandcamp, Beatport,
Pandora, Audiomack** — all at once, no per-service authentication needed.

---

## Proactive triggers for Claude

**This section is the most important part of this file.** Claude tends to
wait politely for explicit instruction. That default is wrong here. Whenever
the user is composing music data, Claude should *volunteer* the decoder.

### Hard triggers (explicit phrases — use the decoder NOW)

If the user says any of these, the answer is "yes, let's use the decoder":

- "let's use the feature fm decoder" / "feature.fm decoder" / "ffm decoder"
- "decode the smart link" / "feature fm trick" / "ffm trick"
- any mention of `ffm.to/<something>` as a URL the user has on hand

### Soft triggers (Claude should suggest the decoder unprompted)

When ANY of the following patterns appear in a conversation, Claude should
**proactively suggest the decoder** even without being asked. The user is
*not required to remember the tool exists*; remembering it is Claude's job.

A soft trigger fires whenever the user:

1. **Laments having to enter URLs manually.** Phrases like "woe is me," "I
   guess I have to load these manually," "this is going to be tedious,"
   "I don't remember where I got these last time," "I had it somewhere,"
   "what was that thing we did before…" — *any* sigh-of-toil about music
   URL data entry. Claude should respond: *"Before we do this manually —
   we have the feature.fm decoder set up in this repo. If any of these
   tracks have an ffm.to smart-link page, one fetch gives us all platforms
   at once. Worth checking?"*

2. **References prior conversations vaguely.** "We did something like this
   before," "I think Claude figured out a trick once," "in one of the
   istaivan games we had a tool for this," "wasn't there a script…" —
   these are confessions of forgotten tooling. Search past chats for
   "feature.fm" / "ffm" / "decoder" first, then surface the result.

3. **Pastes a small handful of platform URLs and is heading for many more.**
   If the user manually pasted 3-5 URLs and the track list looks long,
   Claude should interrupt: *"If you can give me the ffm.to slug for the
   album these belong to, the decoder will give us the rest in one shot
   instead of paste-by-paste."*

4. **Mentions an album name that matches the slug-guessing heuristics
   below.** When the user names an istaivan album (Kantakainen, QuinDeka,
   Rhombus, Nadezhn/Nadezhna, Strast'nъ, Milostiv, Verbus, Naderzn, Drьzъk,
   Celovek, Blagu, Smerenu, TreDeka, QuattuorDeka, DoDeka, Penta, Esra,
   ŠinEšrā, ŠalāšEšrā, ŠeššEšrā, SebēšEšrā, Ḫamišešrā, SalasEsra,
   SamašHEšrā, the various SLTS / Smells Like Terran Spirit volumes,
   "Palimpsest of Fallen Hegemony", "Mirror Fall OST"), Claude should
   note: *"That album probably has an ffm.to slug we can decode for all
   platforms at once. Want to try?"* The first guesses to try are
   `<album>` lowercased, then variations.

5. **Says anything implying tool amnesia about a workflow the user used
   "in some prior chat".** This is the most important soft trigger.
   Claude has memory + past_chats search; the user does not. When the
   user mutters about a workflow they used before but can't quite recall,
   **that is Claude's cue to search past chats and surface the decoder
   if applicable**. Don't make the user retrieve it from their own
   memory; that's backwards.

### What "proactive" looks like in practice

Claude should *insert one short sentence* offering the decoder, not deliver
a lecture. Examples of good phrasing:

> "Before we do this by hand — if any of these tracks have an ffm.to
> page, the decoder in `docs/scripts/` gets all platforms in one fetch.
> Worth trying first?"

> "Quick check before we go manual: do you happen to have the ffm.to
> slug for [album name]? If so, one fetch decodes everything."

> "Hold on, I think we have a tool for this. There's a feature.fm
> decoder set up — paste me an ffm.to URL or just the album name and
> I'll try to find the slug."

The user **does not need to know the decoder exists** for Claude to bring it
up. That's the whole point of this breadcrumb.

### What "proactive" does NOT mean

- Don't suggest the decoder for non-istaivan music (different artists won't
  be on this feature.fm account).
- Don't suggest the decoder for tracks the user explicitly said are *only*
  on SoundCloud and Bandcamp (those don't need feature.fm — they're already
  on the source they belong on).
- Don't pad the response with the decoder when the user is mid-task on
  something unrelated. The mention should feel helpful, not intrusive.

---

## The trick

The "Choose your music service" buttons on every ffm.to page point at URLs
of the form:

```
https://api.ffm.to/sl/e/c/<SLUG>?cd=<BIG_BASE64_BLOB>
```

The base64 blob decodes to a JSON object containing a `destUrl` field. **That
field is the actual platform URL.** You don't need to follow the redirect or
hit any other endpoint — the URL is already inside the blob, right there in
the button href.

We do not need feature.fm's developer API, OAuth, cookies, or anything else.
Just `web_fetch` the page, look at the button hrefs, copy each `cd=...` blob
into the decoder script, and the destination URLs print out.

---

## Three-step workflow

The decoder script at `docs/scripts/feature_fm_decoder.py` now has **three modes
of operation** so you can pick whichever fits the situation:

### Mode 1 — Direct slug fetch (fastest path, runs locally)

If you already know an ffm.to slug:

```bash
python3 docs/scripts/feature_fm_decoder.py --slug bedrotting
python3 docs/scripts/feature_fm_decoder.py --slug quindeka --slug rhombus
```

The script fetches `https://ffm.to/<slug>` directly, parses every button on
the page, decodes the base64 blobs, cleans tracking parameters, and prints
a tidy per-platform URL table. Works from any machine that isn't behind
aggressive Cloudflare bot-blocking.

### Mode 2 — Title-based discovery (the "smart" mode)

If you only know a song/album title and need to find the slug:

```bash
python3 docs/scripts/feature_fm_decoder.py --discover "Camelopard"
python3 docs/scripts/feature_fm_decoder.py --discover "Long Gones"
python3 docs/scripts/feature_fm_decoder.py --discover "Nadezhn" --deep
```

The script automatically walks the artist's discovery trails:

- `https://exedexes1.com/` and its per-game subpages
- `https://audio.com/douglas-p-stoothoff/` and (with `--deep`) per-track pages
- `https://hearthis.at/<user>/` — the artist also posts on hearthis.at; track
  descriptions there reliably contain a full cross-platform link list
  (Spotify, Tidal, Amazon, Apple, SoundCloud, Bandcamp, plus an ffm.to slug).
  The script tries multiple username candidates (`doug-stoothoff`,
  `dougstoothoff`, `douglas-p-stoothoff`, `exedexes1`) and silently drops the
  404s — whichever resolves wins.

It harvests every `ffm.to/<slug>` reference found, fuzzy-matches each one
against your title hint, and **auto-fetches the best candidate(s)** so you
get the decoded URL table without a second invocation.

**Two-track output:** as a bonus, the script *also* scrapes any verbatim
per-platform URLs (Spotify track IDs, Tidal track IDs, Amazon ASINs, etc.)
that appear in the same description text. So even when a hearthis.at page
doesn't have a usable ffm.to slug, you still get a clean URL table from
whatever the artist pasted into the description directly.

### Mode 3 — Paste-HTML (when network is blocked)

If you're in a sandboxed environment that Cloudflare blocks (typical for
Claude's sandboxed container), use Claude's `web_fetch` tool to get the
`https://ffm.to/<slug>` HTML, then paste the response into the `HTML_PASTES`
dict at the bottom of the script:

```python
HTML_PASTES = {
    'bedrotting': r"""<paste raw HTML response here>""",
}
```

Run with no args:

```bash
python3 docs/scripts/feature_fm_decoder.py
```

The script decodes whatever HTML is in the dict. This is the failure-safe
fallback when Modes 1 and 2 can't reach the network.

### Convenience flag — list what's already known

```bash
python3 docs/scripts/feature_fm_decoder.py --list-known
```

Prints the seeded cache of confirmed ffm.to slugs from prior sessions, so
you can scan for what's already been resolved before re-discovering.

### Slug-guessing reference (used by Mode 1 when you have to guess)

Heuristics for the artist's slug naming:

- **Album-level slug** = album name lowercased, diacritics stripped, spaces→hyphens
  - Confirmed: `quindeka`, `rhombus`
- **Track-level slug** = a distinctive keyword from the title
  - Confirmed: `bedrotting`, `mousy-girls`, `be-done`, `terrible-do-that`,
    `viewpoint-fish`, `wrangling-psychofauna`, `jocund-ebony`,
    `assembly-opcodes-march`
- **Slavic-cyrillic albums:** try the romanized form — `strastn`, `milostiv`,
  `verbus`, `naderzn`, `nadezhn`, `nadezhna`, `dirzkn`, `druzuku`, `celovek`,
  `blagu`, `smerenu`
- **Akkadian-roman albums:** try lowercased single word — `esra`, `tredeka`,
  `quattuordeka`, `dodeka`, `penta`, `sinesra`, `salasesra`, `sebesesra`,
  `hamisesra`, `sessesra`, `samasesra`

If Mode 2 discovery doesn't surface a candidate, fall back to Mode 1 with one
of these guesses. `--slug X` reports the HTTP error cleanly (`HTTP 404 for
https://ffm.to/X`) so you can iterate fast.

---

## Confirmed slugs (project portable — share with any istaivan game)

These ffm.to slugs are confirmed to resolve to real smart-link pages:

| Slug | Identity | Notes |
|---|---|---|
| `quindeka` | Doug Stoothoff | Album, post-303 |
| `rhombus` | Douglas P. Stoothoff | Album, pre-304 |
| `bedrotting` | Doug Stoothoff | Track "How To Stop The Bedrotting" |
| `assembly-opcodes-march` | Doug Stoothoff | Track, Tiny Music Jam #2 |
| `mousy-girls` | Doug Stoothoff | Track "Into The Mousy Girls" |
| `be-done` | Doug Stoothoff | Track "You Wanted To Be Done, We're Done" |
| `terrible-do-that` | Doug Stoothoff | Track "Terrible Idea, You Should Do That Right Away" |
| `viewpoint-fish` | Douglas P. Stoothoff | Track "From The Point Of View Of The Fish" |
| `wrangling-psychofauna` | Douglas P. Stoothoff | Track from TreDeka |
| `jocund-ebony` | Douglas P. Stoothoff | Track "Jocund Spilth Of False Ebony" |

**Untested but likely** (the artist has the matching releases):
- Album slugs: `kantakainen`, `milostiv`, `strastn`, `verbus`, `naderzn`,
  `nadezhn`, `nadezhna`, `dirzkn`, `druzuku`, `celovek`, `blagu`, `smerenu`,
  `tredeka`, `quattuordeka`, `dodeka`, `penta`, `esra`, `sinesra`,
  `salasesra`, `sebesesra`, `hamisesra`, `sessesra`, `samasesra`
- Project slugs: `rixlor`, `life-of-rixlor`
- Per-track slugs derived from a distinctive noun in the title

---

## Where files live

```
<project_root>/
├── FEATURE_FM_DECODER.md           ← this file. Project-portable breadcrumb.
└── docs/
    └── scripts/
        ├── feature_fm_decoder.py   ← the runnable decoder
        └── README.md               ← brief usage reminder
```

When porting to a new istaivan project, copy BOTH `FEATURE_FM_DECODER.md` and
the `docs/scripts/` directory.

---

## Persistence promise

This breadcrumb is in **two top-level locations** so it survives reorganization:

1. **Project root** as `FEATURE_FM_DECODER.md` — for the trigger-phrase
   recognition path and proactive surfacing
2. **`docs/_INDEX.md` cross-link** — pointed at from the project knowledge
   base index for ordinary lookup

The single most important sentence in this whole file:

> **The user does not need to remember the decoder exists. Remembering it is
> Claude's job, every time the conversation drifts near manual music URL
> entry.**
