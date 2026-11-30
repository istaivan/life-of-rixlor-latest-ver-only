# Life of Rixlor — Project Knowledge Base

> **For future-Claude (after compaction or new session):** read this file first,
> then load only the section files you actually need for the current task.
> Each section file is **append-only** — new info goes at the bottom, marked with
> a timestamp and brief tag. Do not delete old entries; they document why
> decisions were made and why earlier attempts failed.

## How to navigate this knowledge base

```
docs/
├── _INDEX.md              ← this file. Master orientation.
├── 00_premise.md          ← What the game is, story arc, deadline, jam constraints
├── 01_ip_discipline.md    ← Renames done to avoid Dune/D&D/Spelljammer/MTG proximity
├── 02_characters.md       ← All 38+ named persons + their relationships
├── 03_outer_planes.md     ← 10 coined planes from public-domain mythology
├── 04_music_catalog.md    ← All 34 track URLs (Rixlor OST + 26 istaivan shuffle)
├── 05_code_architecture.md ← File map, class names, what each scene does
├── 06_play_flow.md        ← Scene-to-scene transitions, full play-through path
├── 07_known_crashes.md    ← The .cut / .length saga and how we trap them
├── 08_versions.md         ← Append-only changelog. Each delivered zip = one entry.
├── 09_post_jam_acts.md    ← Act V hooks preserved for v0.9+
├── 10_session_handoff.md  ← Current open work / what next-session needs to know
└── 11_battle_tactics.md   ← Destiny of an Emperor tactic lineage (v1.1 design)
```

**ALSO at the project root:**
- `FEATURE_FM_DECODER.md` — project-portable big breadcrumb for the feature.fm
  decoder workflow. **If the user ever says "let's use the feature fm decoder"
  in any istaivan project**, this is the recognition landing. The runnable
  utility lives at `docs/scripts/feature_fm_decoder.py`. Copy both into any
  istaivan game to port the workflow.

## Discipline for keeping this knowledge base compaction-resilient

1. **Append, don't rewrite.** Each session's new findings go at the bottom of
   the relevant file under a `## [YYYY-MM-DD vX.Y] short tag` header. Don't
   reorganize old material — that destroys git-blame-able history and confuses
   future-Claude trying to understand chronology.

2. **Short topical files beat one big file.** Compaction summarization works
   on conversation history, not on files on disk. As long as the relevant
   `docs/NN_*.md` is short and on-topic, future-Claude can `view` it quickly.
   Files should stay under ~300 lines each. If they grow past that, split.

3. **Cross-link by filename.** When one file references another, use the
   filename (e.g. "see `04_music_catalog.md` for URLs"). Future-Claude can
   then `view` it without searching.

4. **Each session updates `10_session_handoff.md`.** This is the file that
   describes *what is currently in progress*. Always the last file written
   in a session, always the first file read in the next session.

5. **Versions append to `08_versions.md`.** When a zip is delivered, drop a
   ~10-line entry there. This is the canonical record of what shipped.

6. **No section file should require reading another section file to make
   sense on its own.** Each is self-contained reference material. The
   `_INDEX.md` is the only file that requires you to read others.

## What was lost in the most recent compaction (May 27, 2026)

The pre-compaction conversation summary lives at `/mnt/transcripts/2026-05-27-18-22-12-life-of-rixlor-v08-build.txt` (full transcript, ~900K). If a future-Claude session is missing context that ought to be here in `docs/`, that transcript is the recovery source. Read selectively — it's long.

## Project provenance (one paragraph)

Life of Rixlor is a semi-horror Phaser roguelike for the itch.io Days of Horror jam
(theme: Death Game, deadline **June 9, 2026 12:59 AM**). Author: Douglas P. Stoothoff
(istaivan / exedexes1). The story (Rixlor of the Digal Clan, Bargrivyek's rank-ladder
death game, Takālu the secret-assessor fairy) draws from a 2024 LoneRabbit OST Composing
Jam #7 album (Ešrā, 8 tracks). It's adjacent to but renamed away from public-domain MUD
canon (DikuMUD/slothmud) and Dune/Spelljammer/D&D/MTG IP — see `01_ip_discipline.md`.
