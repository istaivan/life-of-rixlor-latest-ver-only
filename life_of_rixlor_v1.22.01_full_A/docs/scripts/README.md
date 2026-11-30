# feature.fm decoder

This directory contains `feature_fm_decoder.py` — a tool for extracting
per-platform music URLs from feature.fm smart links (`ffm.to/<slug>` pages).

**See the big breadcrumb at the project root: `FEATURE_FM_DECODER.md`** for
full instructions, the trick this exploits, and the three-step workflow.

## Quick reminder

1. `web_fetch https://ffm.to/<slug>`
2. Copy each button's `?cd=<base64>` blob into the PAYLOADS dict in
   `feature_fm_decoder.py`
3. Run: `python3 feature_fm_decoder.py`
4. Paste the printed destUrls into the relevant MusicManager.js entries

That's it. One fetch per release = all platform URLs.

## Portability

This directory is **project-portable**. Copy `feature_fm_decoder.py` and
the project-root `FEATURE_FM_DECODER.md` into any istaivan game and the
workflow works unchanged.
