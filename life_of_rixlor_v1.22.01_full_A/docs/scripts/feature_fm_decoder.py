#!/usr/bin/env python3
"""
feature_fm_decoder.py — extract per-platform URLs from any ffm.to smart link.

▶ For the BIG BREADCRUMB and full workflow doc, see the project-root file
  `FEATURE_FM_DECODER.md`. This script is the runnable utility; that MD is
  the recognition + instruction landing page.

WHAT THIS SCRIPT DOES
=====================
Given an ffm.to slug (or a track/album title hint), produce a clean per-platform
URL listing across Spotify, Apple Music, Tidal, Amazon Music, Deezer, YouTube
Music, SoundCloud, Bandcamp, Beatport, Pandora, Audiomack.

THREE MODES OF OPERATION
========================

MODE 1 — CLI fetch by slug (user's local machine):
    python3 feature_fm_decoder.py --slug bedrotting
    python3 feature_fm_decoder.py --slug quindeka --slug rhombus
Direct HTTP fetch of https://ffm.to/<slug>, parses the page, decodes all
button payloads, prints a clean table. Works from anywhere Cloudflare doesn't
block you (most user machines = fine; sandboxed sessions = blocked).

MODE 2 — CLI discover by title (the "smart" mode):
    python3 feature_fm_decoder.py --discover "Camelopard"
    python3 feature_fm_decoder.py --discover "Long Gones"
    python3 feature_fm_decoder.py --discover "Nadezhn"
Scrapes audio.com/douglas-p-stoothoff and exedexes1.com pages (which index
ffm.to slugs in track descriptions) to find candidate slugs that mention the
title, then auto-fetches each candidate. Prints a discovery report + URLs.

MODE 3 — paste-HTML (Claude / sandboxed / blocked-network):
Edit the HTML_PASTES dict at the bottom of this file with HTML you fetched
elsewhere (via Claude's web_fetch or a browser View-Source), keyed by slug.
Run with no args:
    python3 feature_fm_decoder.py
This mode is what Claude uses when the sandbox can't reach ffm.to directly:
fetch the HTML via the conversation's web_fetch tool, paste the response into
HTML_PASTES, run the script, get the decoded URLs.

WHY THIS APPROACH
=================
The "Choose your music service" buttons on every ffm.to/<slug> page have
hrefs like `https://api.ffm.to/sl/e/c/<slug>?cd=<base64>`. The base64 decodes
to a JSON object whose `destUrl` field is the actual platform URL. One
ffm.to page fetch = all 10-12 platform URLs in one pass, no auth needed.

The user heavily uses these smart links on BOTH sides of the 2024 track-#304
artist-name split ("Douglas P. Stoothoff" pre-304, "Doug Stoothoff" post-303).

DISCOVERY TRAILS (used by --discover mode)
==========================================
- https://exedexes1.com/ — main artist site, ffm.to URLs in featured tracks
- https://exedexes1.com/<game-slug> — per-game subpages
- https://audio.com/douglas-p-stoothoff/ — track listings page
- https://audio.com/douglas-p-stoothoff/audio/<track-slug> — per-track pages,
  reliably contain the matching ffm.to slug in the description
- https://hearthis.at/<user>/ — the artist also posts on hearthis.at; track
  descriptions there contain cross-platform link lists (Spotify/Apple/Tidal/
  Amazon URLs plus ffm.to slugs), similar to audio.com's per-track pages.
  Script tries multiple username candidates and silently drops the 404s.

The script tries each trail in order and pulls every `ffm.to/<slug>` reference
it can find. Then for any candidate slug whose title-page metadata mentions
the requested word, it auto-fetches that ffm.to page and decodes it.
"""
import argparse
import base64
import html
import json
import re
import ssl
import sys
import urllib.parse
import urllib.request

# =============================================================================
# CONFIG — discovery trails + HTTP defaults
# =============================================================================
ARTIST_SITES = [
    "https://exedexes1.com/",
    "https://audio.com/douglas-p-stoothoff",
    # hearthis.at — track descriptions there often contain ffm.to + cross-platform
    # link lists similar to audio.com. The artist's username on hearthis.at isn't
    # publicly confirmed; the script tries the most-likely candidates and the
    # ones that 404 just get skipped (this is cheap).
    "https://hearthis.at/doug-stoothoff/",
    "https://hearthis.at/dougstoothoff/",
    "https://hearthis.at/douglas-p-stoothoff/",
    "https://hearthis.at/exedexes1/",
]
# Per-game subpages on the artist site. Order = priority for slug discovery.
GAME_SUBPAGES = [
    "https://exedexes1.com/wyrm-blaster",
    "https://exedexes1.com/march-of-the-72-demons",
    "https://exedexes1.com/jazztown-citylifer",
]
BROWSER_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    ),
    "Accept": (
        "text/html,application/xhtml+xml,application/xml;q=0.9,"
        "image/avif,image/webp,*/*;q=0.8"
    ),
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "identity",
}
FETCH_TIMEOUT = 20

# Confirmed slugs (seed cache so we don't have to rediscover every run)
KNOWN_SLUGS = {
    # Albums
    "quindeka": "QuinDeka album (Doug, post-303)",
    "rhombus": "Rhombus album (Douglas P., pre-304)",
    # Tracks
    "bedrotting": "How To Stop The Bedrotting",
    "assembly-opcodes-march": "Assembly OpCodes March (Tiny Music Jam #2)",
    "mousy-girls": "Into The Mousy Girls",
    "be-done": "You Wanted To Be Done, We're Done",
    "terrible-do-that": "Terrible Idea, You Should Do That Right Away",
    "viewpoint-fish": "From The Point Of View Of The Fish",
    "wrangling-psychofauna": "Wrangling Psychofauna In The Cognitive Wild West",
    "jocund-ebony": "Jocund Spilth Of False Ebony",
}

# =============================================================================
# HTTP FETCHER (Cloudflare-aware)
# =============================================================================
def fetch_html(url, timeout=FETCH_TIMEOUT):
    """Return (html_text, error_string). error_string is None on success."""
    try:
        req = urllib.request.Request(url, headers=BROWSER_HEADERS)
        ctx = ssl.create_default_context()
        with urllib.request.urlopen(req, timeout=timeout, context=ctx) as r:
            data = r.read()
        return data.decode("utf-8", errors="replace"), None
    except urllib.error.HTTPError as e:
        return None, f"HTTP {e.code} for {url}"
    except Exception as e:
        return None, f"{type(e).__name__}: {e} for {url}"

# =============================================================================
# CORE DECODER
# =============================================================================
def decode_blob(b64):
    """Decode a feature.fm cd= base64 blob. Returns the parsed JSON dict or None.

    Real ffm.to blobs use URL-safe base64 (no '+' or '/'), but we accept
    standard base64 too in case the source is a synthetic test or alternate
    feature.fm endpoint.
    """
    try:
        # Normalize to URL-safe-compatible form, then decode with the alphabet
        # that matches the actual characters present.
        s = b64
        if "/" in s or "+" in s:
            padded = s + "=" * (-len(s) % 4)
            raw = base64.b64decode(padded)
        else:
            padded = s + "=" * (-len(s) % 4)
            raw = base64.urlsafe_b64decode(padded)
        return json.loads(raw)
    except Exception:
        return None

def parse_ffm_html(html_text):
    """Given the HTML of an ffm.to/<slug> page, return {service: destUrl} dict.

    Reads every `api.ffm.to/<path>?cd=<base64>` href, decodes the base64, and
    groups by srvc field. Keeps the first destUrl seen per service.
    Accepts both URL-safe and standard base64 alphabets in the cd= value.
    """
    if not html_text:
        return {}
    # Accept both URL-safe (-, _) and standard (+, /) base64 alphabets.
    blobs = re.findall(
        r"api\.ffm\.to/(?:sl|bl)/e/c/[^?\"\'<>]+\?cd=([A-Za-z0-9_\-+/]+)",
        html_text,
    )
    out = {}
    for blob in blobs:
        data = decode_blob(blob)
        if not data:
            continue
        svc = data.get("srvc")
        dest = data.get("destUrl")
        if not (svc and dest):
            continue
        # Skip "isrc:..." and "upc:..." pseudo-destUrls used for tracking pixels
        if dest.startswith(("isrc:", "upc:")):
            continue
        if svc not in out:
            out[svc] = html.unescape(dest)
    return out

def clean_apple_url(url):
    """Strip feature.fm tracking params from Apple Music URLs."""
    if not url or "music.apple.com" not in url:
        return url
    url = url.replace("geo.music.apple.com", "music.apple.com")
    url = re.sub(r"[&?](app|ls|ct|at|itscg|itsct)=[^&]*", "", url)
    return url.replace("?&", "?").rstrip("?&")

def clean_amazon_url(url):
    """Strip feature.fm tracking params from Amazon Music URLs."""
    if not url:
        return url
    url = re.sub(r"[&?](tag|ref|do)=[^&]*", "", url)
    return url.replace("?&", "?").rstrip("?&")

def clean_audiomack_url(url):
    if not url:
        return url
    return re.sub(r"\?utm_.*$|\?ffm=.*$|&utm_.*$|&ffm=.*$", "", url)

def clean_youtube_url(url):
    if not url:
        return url
    return re.sub(r"[&?](src|lid|cid)=[^&]*", "", url).replace("?&", "?").rstrip("?&")

CLEANERS = {
    "apple": clean_apple_url,
    "itunes": clean_apple_url,
    "amazon": clean_amazon_url,
    "amazonstore": clean_amazon_url,
    "audiomack": clean_audiomack_url,
    "youtube": clean_youtube_url,
    "youtubemusic": clean_youtube_url,
}

def clean(svc, url):
    fn = CLEANERS.get(svc)
    return fn(url) if fn else url

# =============================================================================
# DISCOVERY — Mode 2 (the "smart" extension)
# =============================================================================
def harvest_slugs_from_html(html_text):
    """Pull every ffm.to/<slug> reference out of arbitrary HTML.
    Returns a dict {slug: snippet_around_it} so we can fuzzy-match titles."""
    if not html_text:
        return {}
    out = {}
    for m in re.finditer(r"ffm\.to/([a-z0-9][a-z0-9\-]{0,80})", html_text, re.I):
        slug = m.group(1).lower()
        if slug in ("privacypolicy", "terms"):
            continue
        # 200 chars of context around the match for title-matching
        start = max(0, m.start() - 100)
        end = min(len(html_text), m.end() + 100)
        snippet = re.sub(r"\s+", " ", html.unescape(html_text[start:end]))
        if slug not in out:
            out[slug] = snippet
    return out

# Patterns for direct per-platform URLs that hearthis.at, audio.com, and
# Bandcamp track descriptions frequently include verbatim. The artist
# routinely pastes the full link list in each track description.
PLATFORM_URL_PATTERNS = [
    ("spotify",    r"https?://open\.spotify\.com/(?:track|album)/[A-Za-z0-9]+"),
    ("apple",      r"https?://(?:geo\.)?music\.apple\.com/[a-z]{2}/album/[^\s\"'<>)]+"),
    ("tidal",      r"https?://(?:www\.)?tidal\.com/(?:browse/)?(?:track|album)/[0-9]+(?:/track/[0-9]+)?"),
    ("amazon",     r"https?://(?:music\.)?amazon\.com/(?:albums|tracks|dp)/[A-Za-z0-9]+(?:/[?][^\s\"'<>)]*)?"),
    ("soundcloud", r"https?://soundcloud\.com/[a-z0-9\-]+/[a-z0-9\-]+"),
    ("deezer",     r"https?://(?:www\.)?deezer\.com/(?:track|album)/[0-9]+"),
    ("beatport",   r"https?://(?:www\.)?beatport\.com/(?:track|release)/[^\s\"'<>)]+"),
    ("bandcamp",   r"https?://dougstoothoff\.bandcamp\.com/(?:track|album)/[a-z0-9\-]+"),
    ("youtube",    r"https?://(?:www\.)?youtube\.com/(?:watch\?v=|playlist\?list=)[A-Za-z0-9_\-]+"),
    ("pandora",    r"https?://(?:www\.)?pandora\.com/artist/[a-z0-9\-/]+"),
]

def harvest_platform_urls_from_html(html_text, title_hint=None):
    """Scrape verbatim per-platform URLs from track-description HTML.

    Many hearthis.at / audio.com track pages contain a paste-list like:
        "Spotify for this track: https://open.spotify.com/track/..."
        "Tidal: http://www.tidal.com/track/..."
        "Amazon: https://music.amazon.com/albums/..."

    Returns a dict {platform: url}, keeping the first URL found per platform.
    If title_hint is given, only counts URLs whose surrounding 400-char window
    mentions a word from the hint (defends against scraping a "related track"
    sidebar by accident).
    """
    if not html_text:
        return {}
    text = html.unescape(html_text)
    out = {}
    for plat, pat in PLATFORM_URL_PATTERNS:
        if plat in out:
            continue
        for m in re.finditer(pat, text, re.I):
            if title_hint:
                start = max(0, m.start() - 200)
                end = min(len(text), m.end() + 200)
                snippet = text[start:end]
                if not title_matches_snippet(title_hint, snippet):
                    continue
            out[plat] = m.group(0)
            break
    return out

def title_matches_snippet(title_hint, snippet):
    """Loose match: do any of the meaningful words in the title appear in the
    snippet around the ffm.to link?"""
    hint = re.sub(r"[^a-z0-9 ]", " ", title_hint.lower())
    words = [w for w in hint.split() if len(w) > 2]
    if not words:
        return False
    snip = snippet.lower()
    return any(w in snip for w in words)

def discover_slugs_for_title(title_hint, verbose=True):
    """Scrape the discovery trails and return a list of candidate slugs whose
    surrounding snippet matches the title hint.

    Returns a tuple (candidates, direct_platform_urls):
      - candidates:           {slug: (source_url, snippet)}
      - direct_platform_urls: {platform: url} harvested from any matching
                              page's description text, useful when the page
                              lists per-platform URLs verbatim but doesn't
                              have a matching ffm.to slug nearby.
    """
    candidates = {}
    direct = {}
    pages = list(ARTIST_SITES) + list(GAME_SUBPAGES)
    for page_url in pages:
        if verbose:
            print(f"  [discover] fetching {page_url}", file=sys.stderr)
        page_html, err = fetch_html(page_url)
        if err:
            if verbose:
                print(f"    [discover] skip: {err}", file=sys.stderr)
            continue
        for slug, snippet in harvest_slugs_from_html(page_html).items():
            if title_matches_snippet(title_hint, snippet):
                if slug not in candidates:
                    candidates[slug] = (page_url, snippet)
        # Also try direct-URL extraction in case the page lists Spotify/Tidal/
        # Amazon URLs verbatim (hearthis.at and audio.com both do this).
        scraped = harvest_platform_urls_from_html(page_html, title_hint=title_hint)
        for plat, url in scraped.items():
            if plat not in direct:
                direct[plat] = url
    return candidates, direct

def deep_audio_dot_com_search(title_hint, max_pages=12, verbose=True):
    """audio.com and hearthis.at index ffm.to slugs in individual track pages.
    If the artist listing didn't surface a match, walk the first few per-track
    pages on each.

    The function name is preserved for backward compatibility, but it now
    walks BOTH audio.com and hearthis.at.
    """
    candidates = {}

    # ----- audio.com walk -----
    listing_url = "https://audio.com/douglas-p-stoothoff"
    if verbose:
        print(f"  [deep] fetching listing {listing_url}", file=sys.stderr)
    listing_html, err = fetch_html(listing_url)
    if listing_html:
        track_urls = re.findall(
            r'https?://audio\.com/douglas-p-stoothoff/audio/[a-z0-9\-]+',
            listing_html,
        )
        seen = []
        for u in track_urls:
            if u not in seen:
                seen.append(u)
            if len(seen) >= max_pages:
                break
        for track_url in seen:
            if verbose:
                print(f"  [deep] fetching {track_url}", file=sys.stderr)
            track_html, terr = fetch_html(track_url)
            if terr:
                continue
            for slug, snippet in harvest_slugs_from_html(track_html).items():
                if title_matches_snippet(title_hint, snippet) and slug not in candidates:
                    candidates[slug] = (track_url, snippet)
    elif verbose:
        print(f"    [deep] audio.com listing skip: {err}", file=sys.stderr)

    # ----- hearthis.at walk -----
    # hearthis.at track URLs look like https://hearthis.at/<username>/<track-slug>/
    # We pick whichever username candidate the artist root harvest already saw to
    # exist; failing that, try each known candidate.
    hearthis_candidates = [
        "https://hearthis.at/doug-stoothoff/",
        "https://hearthis.at/dougstoothoff/",
        "https://hearthis.at/douglas-p-stoothoff/",
        "https://hearthis.at/exedexes1/",
    ]
    for listing_url in hearthis_candidates:
        if verbose:
            print(f"  [deep] fetching listing {listing_url}", file=sys.stderr)
        listing_html, err = fetch_html(listing_url)
        if err or not listing_html:
            if verbose:
                print(f"    [deep] hearthis.at skip ({listing_url}): {err}",
                      file=sys.stderr)
            continue
        # Match per-track URLs: /<user>/<track-slug>/
        user_path = re.search(r"hearthis\.at/([a-z0-9\-]+)/", listing_url).group(1)
        track_urls = re.findall(
            rf'https?://hearthis\.at/{re.escape(user_path)}/[a-z0-9\-]+/?',
            listing_html,
        )
        # Drop the listing itself
        track_urls = [u for u in track_urls if u.rstrip("/") != listing_url.rstrip("/")]
        seen = []
        for u in track_urls:
            if u not in seen:
                seen.append(u)
            if len(seen) >= max_pages:
                break
        for track_url in seen:
            if verbose:
                print(f"  [deep] fetching {track_url}", file=sys.stderr)
            track_html, terr = fetch_html(track_url)
            if terr:
                continue
            for slug, snippet in harvest_slugs_from_html(track_html).items():
                if title_matches_snippet(title_hint, snippet) and slug not in candidates:
                    candidates[slug] = (track_url, snippet)
        # First hearthis.at user-path that resolves wins; don't keep probing.
        if listing_html:
            break

    return candidates

# =============================================================================
# MAIN DRIVER
# =============================================================================
def render_slug_results(slug, urls, source_label="ffm.to fetch"):
    print(f"\n=== {slug} ({source_label}) ===")
    if not urls:
        print(f"  (no platform URLs decoded)")
        return
    for svc in sorted(urls):
        print(f"  {svc:14s} -> {clean(svc, urls[svc])}")

def render_platform_results(label, urls, source_label):
    """Same as render_slug_results but for direct-scraped platform URLs
    (hearthis.at, audio.com, Bandcamp track descriptions)."""
    print(f"\n=== {label} ({source_label}) ===")
    if not urls:
        print(f"  (no platform URLs scraped from description)")
        return
    for svc in sorted(urls):
        print(f"  {svc:14s} -> {clean(svc, urls[svc])}")

def process_slug(slug, html_text=None, verbose=True):
    """Given a slug, either decode from passed-in HTML or live-fetch."""
    if html_text is None:
        url = f"https://ffm.to/{slug}"
        if verbose:
            print(f"[process] fetching {url}", file=sys.stderr)
        html_text, err = fetch_html(url)
        if err:
            print(f"  [process] {slug}: {err}", file=sys.stderr)
            return None
    urls = parse_ffm_html(html_text)
    return urls

def main():
    p = argparse.ArgumentParser(
        description=(
            "feature.fm smart-link decoder for the istaivan/exedexes1 artist. "
            "See FEATURE_FM_DECODER.md at the project root for the full workflow."
        ),
    )
    p.add_argument("--slug", action="append", default=[],
                   help="Decode a known ffm.to slug. Repeatable.")
    p.add_argument("--discover", action="append", default=[],
                   help="Discover slugs whose audio.com/exedexes1.com listing "
                        "mentions the given title or keyword. Repeatable.")
    p.add_argument("--deep", action="store_true",
                   help="With --discover, also walk individual audio.com track "
                        "pages (slower, but catches slugs not on the artist root).")
    p.add_argument("--list-known", action="store_true",
                   help="Print the seeded list of slugs known to work.")
    p.add_argument("--quiet", action="store_true",
                   help="Suppress progress chatter on stderr.")
    args = p.parse_args()
    verbose = not args.quiet

    if args.list_known:
        print("Confirmed ffm.to slugs (seeded cache):")
        for s, label in sorted(KNOWN_SLUGS.items()):
            print(f"  ffm.to/{s:30s} {label}")

    # Mode 1 — direct slug fetch
    for slug in args.slug:
        urls = process_slug(slug, verbose=verbose)
        if urls is not None:
            render_slug_results(slug, urls)

    # Mode 2 — title-based discovery
    for hint in args.discover:
        if verbose:
            print(f"[discover] searching for slugs mentioning '{hint}'", file=sys.stderr)
        cands, direct = discover_slugs_for_title(hint, verbose=verbose)
        if args.deep and not cands:
            if verbose:
                print(f"[discover] no candidates on artist root; trying deep mode",
                      file=sys.stderr)
            cands = deep_audio_dot_com_search(hint, verbose=verbose)
        if not cands and not direct:
            print(f"\n=== discover '{hint}' ===")
            print("  no candidate slugs or direct platform URLs found.")
            print("  If you know an ffm.to slug for this track, run:")
            print(f"    python3 {sys.argv[0]} --slug <slug>")
            print("  Common slug-guess patterns: album name lowercased and")
            print("  diacritic-stripped; or a memorable noun from the title.")
            continue
        print(f"\n=== discover '{hint}' ===")
        if cands:
            print(f"  {len(cands)} candidate slug(s) found:")
            for slug, (src, snippet) in cands.items():
                print(f"    ffm.to/{slug}  (via {src})")
                print(f"      context: ...{snippet[:160]}...")
            # Auto-fetch each candidate and print URLs
            for slug in cands:
                urls = process_slug(slug, verbose=verbose)
                if urls is not None:
                    render_slug_results(slug, urls,
                                        source_label=f"discovered for '{hint}'")
        if direct:
            render_platform_results(
                f"direct-scraped for '{hint}'",
                direct,
                source_label="from page descriptions (hearthis.at / audio.com / exedexes1.com)",
            )

    # Mode 3 — HTML_PASTES fallback (for sandboxed Claude sessions)
    if not args.slug and not args.discover and not args.list_known:
        if HTML_PASTES:
            print("[mode 3] decoding pasted HTML blocks", file=sys.stderr)
            for slug, html_text in HTML_PASTES.items():
                if not html_text or not html_text.strip():
                    print(f"\n=== {slug} ===")
                    print("  (HTML_PASTES entry empty -- paste the page HTML)")
                    continue
                urls = parse_ffm_html(html_text)
                render_slug_results(slug, urls, source_label="pasted HTML")
        else:
            p.print_help()

# =============================================================================
# HTML_PASTES — Mode 3 fallback for Claude sandboxes that can't reach ffm.to
# =============================================================================
# When Cloudflare blocks the script from fetching ffm.to directly (typically
# from a sandboxed Claude container), Claude uses its own web_fetch tool to
# get the page HTML and pastes the result here, then runs the script.
#
# Usage:
#   1. Claude (or you) runs: web_fetch https://ffm.to/<slug>
#   2. Paste the response body as a raw string into HTML_PASTES[<slug>]
#   3. Run: python3 feature_fm_decoder.py
#
HTML_PASTES = {
    # 'bedrotting': r"""<paste raw HTML here>""",
    # 'quindeka':   r"""<paste raw HTML here>""",
}

if __name__ == "__main__":
    main()
