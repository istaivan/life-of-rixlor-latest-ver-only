/* MusicManager.js — Life of Rixlor v0.7
 *
 * Cross-game music system pulling non-duplicatively from prior istaivan tracks
 * for the gameplay shuffle pool, with the 8 Rixlor OST tracks as the canonical
 * Rixlor music spine pinned to specific game phases.
 *
 * Streaming-service buttons disable gracefully when a URL is missing for a
 * specific platform (per the spiracle_v340 RadioManager pattern).
 *
 * Phase mapping (per ROADMAP v0.4 §3 + v0.5 §32):
 *   title    → bgm00 Intro                           (Rixlor)
 *   dream    → bgm01 Meeting Takalu, bgm04 Water     (Rixlor)
 *   combat   → bgm02 Rains, bgm03 Lava               (Rixlor)
 *   montage  → bgm05 Climbing the Martial Ladder     (Rixlor)
 *   climax   → bgm06 Demigods Don't Need Counselors  (Rixlor — Choosing Room)
 *   epilogue → bgm07 Going Home                      (Rixlor — Tower of Gr'Valdh)
 *   hi-entry → bgm06 reused (slow + low-pass via WebAudio)
 *   gameplay → shuffle pool of istaivan-corpus tracks (no Rixlor duplicates)
 *
 * The "gameplay" pool plays during exploratory/quiet roguelike sections of
 * the Mines so the player hears the wider istaivan catalog. Once a Rixlor-
 * canonical track is triggered by a phase event, gameplay shuffle pauses.
 */

(function (global) {
  'use strict';

  // ─── Rixlor OST (canonical spine; v0.8.2 with confirmed Spotify track IDs) ──
  // All 8 tracks confirmed from your 2024 LoneRabbit OST #7 submission and
  // distributed via Distrokid to streaming services in July 2024.
  //
  // The Rixlor OST lives canonically on:
  //   Spotify     — album https://open.spotify.com/album/3pqMTWJF1YVP1K4gSC87sd
  //                 (8 per-track IDs wired below — confirmed by direct fetch)
  //   Apple Music — distributed as 8 individual singles (per-track URLs may be
  //                 added when confirmed; meanwhile we point to the artist page
  //                 which IS the authoritative landing for Doug Stoothoff)
  //   Tidal       — distributed via Doug Stoothoff artist 39373477
  //   Amazon      — distributed via Doug Stoothoff catalog
  //   Bandcamp    — Ešrā album, 8 individual track pages (confirmed)
  //   itch.io     — Life of Rixlor + Ešrā project pages (confirmed)
  //   SoundCloud  — Doug Stoothoff master list; track 05 has direct slug
  //
  // NOTE ON ARTIST IDENTITY: tracks 304+ ship under "Doug Stoothoff" (Spotify
  // artist 4aN8I7Zl7HuhQQC0txGPYC), not the pre-303 "Douglas P. Stoothoff"
  // (Spotify artist 7EuvIQRQESX9WFtwI6GqWB). Rixlor starts at track 311 so it
  // belongs to the Doug identity. We use "Doug Stoothoff" in the displayed
  // artist string to match the streaming-service metadata.
  const RIXLOR_OST = [
    { key: 'bgm00', phase: 'title',
      url: 'assets/music/bgm00_intro.mp3',
      art: 'assets/art/art00_intro.jpg',
      title_label: 'Life of Rixlor — 00 — Intro',
      artist: 'Doug Stoothoff',
      album:  'Life of Rixlor (Spotify) / Ešrā (Bandcamp) — 2024 OST Composing Jam #7',
      release_number: '311',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-introduction-3',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/tracks',
      spotify:    'https://open.spotify.com/track/6nlbgzkwGCQoIvfgCFnVh1',
      apple:      'https://music.apple.com/us/artist/doug-stoothoff/1687430940',
      tidal:      'https://tidal.com/browse/artist/39373477',
      amazon:     'https://music.amazon.com/artists/B0C4YK678Y/douglas-p-stoothoff',
      baseVolume: 0.55 },

    { key: 'bgm01', phase: 'dream',
      url: 'assets/music/bgm01_meeting_takalu.mp3',
      art: 'assets/art/art01_meeting_takalu.jpg',
      title_label: "Life of Rixlor — 01 — Meeting Takālu / Learning the Fire Tactic",
      artist: 'Doug Stoothoff',
      album:  'Life of Rixlor (Spotify) / Ešrā (Bandcamp) — 2024 OST Composing Jam #7',
      release_number: '312',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-meeting-tak-lu-learning-the-fire-tactic-3',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/tracks',
      spotify:    'https://open.spotify.com/track/42qUsQ2gPyKEd3i5LncCqP',
      apple:      'https://music.apple.com/us/artist/doug-stoothoff/1687430940',
      tidal:      'https://tidal.com/browse/artist/39373477',
      amazon:     'https://music.amazon.com/artists/B0C4YK678Y/douglas-p-stoothoff',
      baseVolume: 0.55 },

    { key: 'bgm02', phase: 'combat',
      url: 'assets/music/bgm02_rains.mp3',
      art: 'assets/art/art02_rains.jpg',
      title_label: 'Life of Rixlor — 02 — Battle of the Rains',
      artist: 'Doug Stoothoff',
      album:  'Life of Rixlor (Spotify) / Ešrā (Bandcamp) — 2024 OST Composing Jam #7',
      release_number: '313',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-battle-of-the-rains-3',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/tracks',
      spotify:    'https://open.spotify.com/track/1N7agPsWn3e9qpOuQgh5s3',
      apple:      'https://music.apple.com/us/artist/doug-stoothoff/1687430940',
      tidal:      'https://tidal.com/browse/artist/39373477',
      amazon:     'https://music.amazon.com/artists/B0C4YK678Y/douglas-p-stoothoff',
      baseVolume: 0.60 },

    { key: 'bgm03', phase: 'combat',
      url: 'assets/music/bgm03_lava.mp3',
      art: 'assets/art/art03_lava.jpg',
      title_label: 'Life of Rixlor — 03 — Battle of the Lava',
      artist: 'Doug Stoothoff',
      album:  'Life of Rixlor (Spotify) / Ešrā (Bandcamp) — 2024 OST Composing Jam #7',
      release_number: '314',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-battle-of-the-lava-3',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/tracks',
      spotify:    'https://open.spotify.com/track/1IF54AVv4JRMERz26pKmOF',
      apple:      'https://music.apple.com/us/artist/doug-stoothoff/1687430940',
      tidal:      'https://tidal.com/browse/artist/39373477',
      amazon:     'https://music.amazon.com/artists/B0C4YK678Y/douglas-p-stoothoff',
      baseVolume: 0.60 },

    { key: 'bgm04', phase: 'dream',
      url: 'assets/music/bgm04_water.mp3',
      art: 'assets/art/art04_water.jpg',
      title_label: 'Life of Rixlor — 04 — Learning the Water Tactic',
      artist: 'Doug Stoothoff',
      album:  'Life of Rixlor (Spotify) / Ešrā (Bandcamp) — 2024 OST Composing Jam #7',
      release_number: '315',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-learning-the-water-tactic-3',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/tracks',
      spotify:    'https://open.spotify.com/track/5vowPiwFBoQA7ezZMfHN5v',
      apple:      'https://music.apple.com/us/artist/doug-stoothoff/1687430940',
      tidal:      'https://tidal.com/browse/artist/39373477',
      amazon:     'https://music.amazon.com/artists/B0C4YK678Y/douglas-p-stoothoff',
      baseVolume: 0.55 },

    { key: 'bgm05', phase: 'montage',
      url: 'assets/music/bgm05_martial_ladder.mp3',
      art: 'assets/art/art05_martial_ladder.jpg',
      title_label: 'Life of Rixlor — 05 — Climbing the Martial Ladder',
      artist: 'Doug Stoothoff',
      album:  'Life of Rixlor (Spotify) / Ešrā (Bandcamp) — 2024 OST Composing Jam #7',
      release_number: '316',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-climbing-the-martial-ladder-3',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/exedexes1-05-rixlor-promotionwav',
      spotify:    'https://open.spotify.com/track/1oCuanbPYUE0oQP9s2b1Iu',
      apple:      'https://music.apple.com/us/artist/doug-stoothoff/1687430940',
      tidal:      'https://tidal.com/browse/artist/39373477',
      amazon:     'https://music.amazon.com/artists/B0C4YK678Y/douglas-p-stoothoff',
      baseVolume: 0.55 },

    { key: 'bgm06', phase: 'climax',
      url: 'assets/music/bgm06_demigods.mp3',
      art: 'assets/art/art06_demigods.jpg',
      title_label: "Life of Rixlor — 06 — Demigods Don't Need Counselors",
      artist: 'Doug Stoothoff',
      album:  'Life of Rixlor (Spotify) / Ešrā (Bandcamp) — 2024 OST Composing Jam #7',
      release_number: '317',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-demigods-dont-need-counselors-3',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/tracks',
      spotify:    'https://open.spotify.com/track/6H4oQRqVrgKCtRNSnMMdI5',
      apple:      'https://music.apple.com/us/artist/doug-stoothoff/1687430940',
      tidal:      'https://tidal.com/browse/artist/39373477',
      amazon:     'https://music.amazon.com/artists/B0C4YK678Y/douglas-p-stoothoff',
      baseVolume: 0.55 },

    { key: 'bgm07', phase: 'epilogue',
      url: 'assets/music/bgm07_going_home.mp3',
      art: 'assets/art/art07_going_home.jpg',
      title_label: 'Life of Rixlor — 07 — Going Home',
      artist: 'Doug Stoothoff',
      album:  'Life of Rixlor (Spotify) / Ešrā (Bandcamp) — 2024 OST Composing Jam #7',
      release_number: '318',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-going-home-3',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/tracks',
      spotify:    'https://open.spotify.com/track/4n8uHiZO2MkUQXD0W5gIP3',
      apple:      'https://music.apple.com/us/artist/doug-stoothoff/1687430940',
      tidal:      'https://tidal.com/browse/artist/39373477',
      amazon:     'https://music.amazon.com/artists/B0C4YK678Y/douglas-p-stoothoff',
      baseVolume: 0.50 },
  ];

  // ─── Istaivan cross-game gameplay shuffle pool ──────────────────────────
  // Curated NON-DUPLICATIVE selection drawn from prior istaivan codebases.
  // No URL points to a Rixlor track. Tracks here play during exploratory /
  // quiet roguelike Mines sections so the player hears the wider catalog.
  // Files are NOT shipped locally — the URLs route to your streaming
  // platforms via the attribution band. The "url" field is the audio source
  // (left blank in jam build to avoid CORS surprises with itch hosting; the
  // gameplay shuffle therefore stays SILENT during quiet sections in v0.7
  // and the buttons still render so the player can click out to streaming).
  //
  // To enable in-game playback later: host the mp3s on a CORS-permissive
  // server and fill in the `url` field per track.
  const ISTAIVAN_POOL = [
    { key: 'isv-ferromagnetic-frolic',
      url: 'assets/music/bgm01.mp3',
      title_label: 'Ferromagnetic Frolic',
      artist: 'Douglas P. Stoothoff',
      album: 'Istaivan corpus · Wyrm Blaster title',
      release_number: 'CDLXXVI',
      spotify:    'https://open.spotify.com/track/4tUUQnWs1EA8Y0v7NI32Y8',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/ferromagnetic-frolic',
      tidal:      'http://www.tidal.com/track/469275466',
      amazon:     'https://www.amazon.com/dp/B0FVS8R2KL',
      apple:      'https://geo.music.apple.com/us/album/ferromagnetic-frolic/1845846064?i=1845846215',
      baseVolume: 0.45 },

    { key: 'isv-inclining-mistakes',
      url: 'assets/music/bgm02.mp3',
      title_label: 'Inclining To Outlive Mistakes',
      artist: 'Douglas P. Stoothoff',
      album: 'Istaivan corpus · Wyrm Blaster hi-score',
      release_number: 'CVI',
      spotify:    'https://open.spotify.com/track/6AEhkJD9ice9YaBs6APnrv',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/inclining-to-outlive-mistakes',
      tidal:      'http://www.tidal.com/track/312286714',
      amazon:     'https://www.amazon.com/dp/B0CGBMNF39',
      apple:      'https://geo.music.apple.com/us/album/inclining-to-outlive-mistakes/1703882496?i=1703882497',
      baseVolume: 0.45 },

    { key: 'isv-hammer-and-anvil',
      url: 'assets/music/bgm03.mp3',
      title_label: 'Hammer And Anvil',
      artist: 'Douglas P. Stoothoff',
      album: 'Smells Like Terran Spirit IV',
      release_number: 'CDLXXXII',
      spotify:    'https://open.spotify.com/track/0kkNK5JE7KxSMsr2NLwLOu',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/hammer-and-anvil',
      tidal:      'https://tidal.com/album/467952320/track/467952321',
      amazon:     'https://www.amazon.com/dp/B0FX1P82P4',
      apple:      'https://music.apple.com/us/album/smells-like-terran-spirit-iv-hammer-and-anvil-single/1847933965',
      baseVolume: 0.45 },

    { key: 'isv-camelopard',
      url: 'assets/music/bgm04.mp3',
      title_label: 'The Yearn Of A Camelopard',
      artist: 'Douglas P. Stoothoff',
      album: 'Istaivan corpus',
      release_number: 'CDLXXVIII',
      spotify:    'https://open.spotify.com/track/2rSsQT338noQqGT3XdrjNo',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/the-yearn-of-a-camelopard-the-turn-of-an-ambiguous-trick',
      tidal:      'https://tidal.com/album/467540673/track/467540675',
      amazon: '',
      apple:      'https://music.apple.com/us/album/the-yearn-of-a-camelopard-the/1847324808',
      baseVolume: 0.45 },

    { key: 'isv-fairweather',
      url: 'assets/music/bgm05.mp3',
      title_label: 'Fair-Weather Friend',
      artist: 'Douglas P. Stoothoff',
      album: 'Istaivan corpus · Clover Delve',
      release_number: 'CDLXVI',
      spotify:    'https://open.spotify.com/album/7vkc95s8OlTfWWrz1PkHLI',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/fair-weather-friend',
      tidal:      'https://tidal.com/album/460489708/track/460489709',
      amazon:     'https://www.amazon.com/dp/B0FR2ZNTD7',
      apple:      'https://music.apple.com/us/album/fair-weather-friend/1839949085?i=1839949086',
      baseVolume: 0.45 },

    { key: 'isv-long-gones',
      url: 'assets/music/bgm06.mp3',
      title_label: 'March Of The Long-Gones',
      artist: 'Douglas P. Stoothoff',
      album: 'Istaivan corpus · Clover Delve',
      release_number: 'CDLXXIV',
      spotify:    'https://open.spotify.com/track/6kadgyzTPT6GRu5CxfmIKM',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/march-of-the-long-gones',
      tidal:      'https://tidal.com/album/465056791/track/465056792',
      amazon:     'https://www.amazon.com/dp/B0FXRK63KL',
      apple:      'https://music.apple.com/us/album/the-march-of-the-long-gones-submission-for/1844794875?i=1844794876',
      baseVolume: 0.45 },

    { key: 'isv-iron-marionettes',
      url: 'assets/music/bgm07.mp3',
      title_label: 'Ascent Of The Iron Marionettes',
      artist: 'Douglas P. Stoothoff',
      album: 'Smells Like Terran Spirit II',
      release_number: 'CDLXXX',
      spotify:    'https://open.spotify.com/track/2latrelTkav1iutNRAECeS',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/ascent-of-the-iron-marionettes',
      tidal:      'https://tidal.com/album/467952322/track/467952323',
      amazon: '',
      apple:      'https://music.apple.com/us/album/smells-like-terran-spirit-ii-ascent-of-the/1847933992',
      baseVolume: 0.45 },

    { key: 'isv-eternal-canticle',
      url: 'assets/music/bgm08.mp3',
      title_label: 'Eternal Canticle Of The Guardians',
      artist: 'Douglas P. Stoothoff',
      album: 'Smells Like Terran Spirit V',
      release_number: 'CDLXXXIII',
      spotify:    'https://open.spotify.com/track/78nunkCkRUcp5dnpra8QTR',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/eternal-canticle-of-the-guardians',
      tidal:      'https://tidal.com/album/467952455/track/467952456',
      amazon: '',
      apple:      'https://music.apple.com/us/album/smells-like-terran-spirit-v-eternal-canticle-of/1848018004',
      baseVolume: 0.45 },

    { key: 'isv-river-qix',
      url: 'assets/music/bgm09.mp3',
      title_label: 'River Qix Waterfall',
      artist: 'Douglas P. Stoothoff',
      album: 'Istaivan corpus · Clover Delve title',
      release_number: 'CDLXV',
      spotify:    'https://open.spotify.com/track/0FFlD1pM5N7JHkIfpnWebH',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/river-qix-waterfall',
      tidal:      'https://tidal.com/album/460375562/track/460375563',
      amazon: '',
      apple:      'https://music.apple.com/us/album/river-qix-waterfall-single/1839768157',
      baseVolume: 0.45 },

    { key: 'isv-platypus',
      url: 'assets/music/bgm10.mp3',
      title_label: 'Platypus (Alpha Remaster)',
      artist: 'Douglas P. Stoothoff',
      album: 'Strastьnъ / Strastĭnŭ',
      release_number: 'CCXXXIX',
      spotify:    'https://open.spotify.com/track/1436NwAXQFPXIxIL6Za1E3',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/platypus-alpha-remaster',
      tidal:      'http://www.tidal.com/track/483871684',
      amazon:     'https://music.amazon.com/tracks/B0GBH3M5KH',
      apple:      'https://geo.music.apple.com/us/album/platypus-alpha-remaster/1863247843?i=1863247844',
      baseVolume: 0.45 },

    { key: 'isv-halcyon-serenity',
      url: 'assets/music/bgm11.mp3',
      title_label: 'Halcyon Serenity',
      artist: 'Douglas P. Stoothoff',
      album: 'Palimpsest of Fallen Hegemony',
      release_number: 'CCXXXIX',
      spotify:    'https://open.spotify.com/track/28SBb88auGLqAlPyGvnDAg',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/palimpsest-of-fallen-hegemony-02-halcyon-serenity',
      tidal:      'http://www.tidal.com/track/422826732',
      amazon:     'https://music.amazon.com/albums/B0DZVZVB6T/?trackAsin=B0DZVZ39YF',
      apple:      'https://geo.music.apple.com/us/album/palimpsest-of-fallen-hegemony-halcyon-serenity/1805368293?i=1805368296',
      baseVolume: 0.45 },

    { key: 'isv-harmless',
      url: 'assets/music/bgm12.mp3',
      title_label: "See, But I'm Harmless",
      artist: 'Douglas P. Stoothoff',
      album: 'Strastьnъ / Strastĭnŭ',
      release_number: 'CCXXVIII',
      spotify:    'https://open.spotify.com/track/5YlDf4tBVmbRMN9WovxwF0',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/see-but-im-harmless-very-slight-alpha',
      tidal:      'http://www.tidal.com/track/483871211',
      amazon:     'https://www.amazon.com/dp/B0GBH43XBJ',
      apple:      'https://geo.music.apple.com/us/album/see-but-im-harmless-very-slight-alpha/1863241536?i=1863241537',
      baseVolume: 0.45 },

    // ── spiracle catalog ──
    { key: 'isv-rumbling-cave',
      url: 'assets/music/bgm13.mp3',
      title_label: 'Rumbling Cave',
      artist: 'Douglas P. Stoothoff',
      album: 'ŠeššEšrā',
      release_number: '376',
      spotify:    'https://open.spotify.com/track/4P6WXyeujwGarUw250Fx20',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/rumbling-cave-submission-for-weekly-note-composing-jam-2-for-itchio-hosted-by-emscottish-electro-final',
      tidal:      'http://www.tidal.com/track/414224718',
      amazon:     'https://www.amazon.com/dp/B0DV91G6ZB',
      apple:      'https://geo.music.apple.com/us/album/rumbling-cave-submission-for-weekly-note-composing/1793386534?i=1793386535',
      baseVolume: 0.45 },

    { key: 'isv-death-snail',
      url: 'assets/music/bgm14.mp3',
      title_label: 'Inexorable Death-Snail',
      artist: 'Douglas P. Stoothoff',
      album: 'ŠinEšrā',
      release_number: '342',
      spotify:    'https://open.spotify.com/track/6Wddhus5sKYxg6hz4D504L',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/inexorable-death-snail',
      tidal:      'http://www.tidal.com/track/392877453',
      amazon:     'https://music.amazon.com/albums/B0DJXXKHWW',
      apple:      'https://geo.music.apple.com/us/album/inexorable-death-snail-for-spooky-tune-jam-hosted-by/1773739802?i=1773739803',
      baseVolume: 0.45 },

    { key: 'isv-death-knight-intro',
      url: 'assets/music/bgm15.mp3',
      title_label: 'The Death Knight — Intro',
      artist: 'Douglas P. Stoothoff',
      album: 'ŠalāšEšrā',
      release_number: '344',
      spotify:    'https://open.spotify.com/track/0duXHKgnIbGEDqVbC8LbWh',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/the-death-knight-00-intro-impressions-comp-jam-1-hosted-by-kaleoverlord-itchio',
      tidal:      'http://www.tidal.com/track/394832034',
      amazon:     'https://www.amazon.com/dp/B0DKHLZRNK',
      apple:      'https://geo.music.apple.com/us/album/the-death-knight-00-intro-submission-for-impressions/1775645389?i=1775645390',
      baseVolume: 0.45 },

    { key: 'isv-aubergine',
      url: 'assets/music/bgm16.mp3',
      title_label: 'Wandering The Aubergine Threads Of Madness',
      artist: 'Douglas P. Stoothoff',
      album: 'ŠalāšEšrā',
      release_number: '347',
      spotify:    'https://open.spotify.com/track/3HlVHybvLzP79uxUpEUjkA',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/the-death-knight-01-wandering-the-aubergine-threads-of-madness-impressions-comp-jam-1-hosted-by-kaleoverlord-itchio',
      tidal:      'http://www.tidal.com/track/394919626',
      amazon:     'https://www.amazon.com/dp/B0DKJZMFCS',
      apple:      'https://geo.music.apple.com/us/album/the-death-knight-01-wandering-the-aubergine/1775698184?i=1775698185',
      baseVolume: 0.45 },

    { key: 'isv-palisandbox',
      url: 'assets/music/bgm17.mp3',
      title_label: 'Palisandbox',
      artist: 'Douglas P. Stoothoff',
      album: 'ŠalāšEšrā',
      release_number: '345',
      spotify:    'https://open.spotify.com/track/27ALFGbATfDbbyEq7kfzLA',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/palisandbox-submission-for-sandbox-ost-jam-hosted-by-lonerabbit-itchio',
      tidal:      'http://www.tidal.com/track/394506701',
      amazon:     'https://www.amazon.com/dp/B0DKCYLPXF',
      apple:      'https://geo.music.apple.com/us/album/palisandbox-submission-for-sandbox-original-soundtrack/1775172897?i=1775172898',
      baseVolume: 0.45 },

    { key: 'isv-gomboc',
      url: 'assets/music/bgm18.mp3',
      title_label: 'Waiting For The Righting Of The Gömböc',
      artist: 'Douglas P. Stoothoff',
      album: 'Ḫamišešrā',
      release_number: '363',
      spotify:    'https://open.spotify.com/track/4uuK2cjVLoPIYqttHC8iYM',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/waiting-for-the-righting-of-the-gomboc-submission-for-friendly-music-jam-3-for-itchio-dec-2024',
      tidal:      'http://www.tidal.com/track/405882791',
      amazon:     'https://www.amazon.com/dp/B0DQHMRTPN',
      apple:      'https://geo.music.apple.com/us/album/waiting-for-the-righting-of-the-g%C3%B6mb%C3%B6c/1785744584?i=1785744585',
      baseVolume: 0.45 },

    { key: 'isv-heros-fall',
      url: 'assets/music/bgm19.mp3',
      title_label: "The Hero's Fall",
      artist: 'Douglas P. Stoothoff',
      album: 'SebēšEšrā',
      release_number: '384',
      spotify:    'https://open.spotify.com/track/2WedmqQwPlgspkUBveGRaO',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/the-heros-fall-submission-for-weekly-note-composing-jam-5-hosted-by-emscottish-for-itchio-february-2025',
      tidal:      'http://www.tidal.com/track/417936134',
      amazon:     'https://music.amazon.com/albums/B0DX779QPJ',
      apple:      'https://geo.music.apple.com/us/album/the-heros-fall-submission-for-weekly-note-composing/1796952438?i=1796952589',
      baseVolume: 0.45 },

    { key: 'isv-moments-acoustic',
      url: 'assets/music/bgm20.mp3',
      title_label: 'Moments Before Disaster (Acoustic)',
      artist: 'Douglas P. Stoothoff',
      album: 'ŠeššEšrā',
      release_number: '370',
      spotify:    'https://open.spotify.com/track/0x14iIjqQpB4UxIm6c2tbP',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/moments-before-disaster-submission-for-weekly-note-composing-jam-2-for-itchio-january-2025',
      tidal:      'http://www.tidal.com/track/412895046',
      amazon:     'https://www.amazon.com/dp/B0DTKH1K8L',
      apple:      'https://geo.music.apple.com/us/album/moments-before-disaster-submission-for-weekly-note/1792137360?i=1792137361',
      baseVolume: 0.45 },

    { key: 'isv-dwarvenhome',
      url: 'assets/music/bgm21.mp3',
      title_label: 'Dwarvenhome Buddy Castle',
      artist: 'Douglas P. Stoothoff',
      album: 'Kantakainen',
      release_number: '545',
      spotify:    'https://open.spotify.com/track/4rUrtUohLjq7Licl2iuWPA',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/dwarvenhome-buddy-castle',
      tidal:      'http://www.tidal.com/track/508282024',
      amazon:     'https://music.amazon.com/tracks/B0GT2PQT61',
      apple:      'https://geo.music.apple.com/us/album/dwarvenhome-buddy-castle/1886458120?i=1886458132',
      baseVolume: 0.45 },

    { key: 'isv-stratospheric',
      url: 'assets/music/bgm22.mp3',
      title_label: 'Stratospheric Starkness',
      artist: 'Douglas P. Stoothoff',
      album: 'Milostivъ / Milostivŭ',
      release_number: '522',
      spotify:    'https://open.spotify.com/track/1JQdKr52lmtlDBDWjwnMPt',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/mirror-fall-ost-06-stratospheric-starkness',
      tidal:      'http://www.tidal.com/track/492594992',
      amazon:     'https://music.amazon.com/tracks/B0GK17XN51',
      apple:      'https://geo.music.apple.com/us/album/mirror-fall-official-original-soundtrack-06-stratospheric/1871886173?i=1871886174',
      baseVolume: 0.45 },

    { key: 'isv-not-good',
      url: 'assets/music/bgm23.mp3',
      title_label: "Oh That's Really Not Good",
      artist: 'Douglas P. Stoothoff',
      album: 'Strastьnъ / Strastĭnŭ',
      release_number: '512',
      spotify:    'https://open.spotify.com/track/4DJ9ambpTPFYCm58hUtnZA',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/oh-thats-really-not-good',
      tidal:      'http://www.tidal.com/track/488336122',
      amazon:     'https://www.amazon.com/dp/B0GFTSL8HR',
      apple:      'https://geo.music.apple.com/us/album/oh-thats-really-not-good/1867696765?i=1867696768',
      baseVolume: 0.45 },

    { key: 'isv-dark-forest',
      url: 'assets/music/bgm24.mp3',
      title_label: 'Dark Forest Walk',
      artist: 'Douglas P. Stoothoff',
      album: 'QuinDeka',
      release_number: '241',
      spotify:    'https://open.spotify.com/track/17N89677hpLxqm8fUk9RWf',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/dark-forest-walk',
      tidal:      'http://www.tidal.com/track/345184633',
      amazon:     'https://music.amazon.com/albums/B0CVDXHW71',
      apple:      'https://geo.music.apple.com/us/album/dark-forest-walk/1730862445?i=1730862446',
      baseVolume: 0.45 },

    { key: 'isv-radiant-reverie',
      url: 'assets/music/bgm25.mp3',
      title_label: 'Radiant Reverie',
      artist: 'Douglas P. Stoothoff',
      album: 'QuinDeka',
      release_number: '251',
      spotify:    'https://open.spotify.com/track/0sQWWAvPs89M6xjXXjOpLT',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/radiant-reverie',
      tidal:      'http://www.tidal.com/track/349120398',
      amazon:     'https://music.amazon.com/albums/B0CWJVP8D1',
      apple:      'https://geo.music.apple.com/us/album/radiant-reverie/1733144894?i=1733144896',
      baseVolume: 0.45 },

    { key: 'isv-hell-locked',
      url: 'assets/music/bgm26.mp3',
      title_label: 'Hell Is Locked From The Inside',
      artist: 'Douglas P. Stoothoff',
      album: 'TreDeka',
      release_number: '211',
      spotify:    'https://open.spotify.com/track/6GC0ssTovsHVtzdotoBD2S',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/hell-is-locked-from-the-inside',
      tidal:      'http://www.tidal.com/track/337026469',
      amazon:     'https://music.amazon.com/albums/B0CQXFB3GX',
      apple:      'https://geo.music.apple.com/us/album/hell-is-locked-from-the-inside/1722991005?i=1722',
      baseVolume: 0.45 },
  ];

  // ─── State ──────────────────────────────────────────────────────────────
  class MusicManager {
    constructor() {
      this.tracksByKey = new Map();
      for (const t of [...RIXLOR_OST, ...ISTAIVAN_POOL]) this.tracksByKey.set(t.key, t);
      this.byPhase = new Map();
      for (const t of RIXLOR_OST) {
        if (!this.byPhase.has(t.phase)) this.byPhase.set(t.phase, []);
        this.byPhase.get(t.phase).push(t);
      }
      this.gameplayPool = ISTAIVAN_POOL.filter(t => t.url); // tracks with playable URL
      this.currentTrack = null;
      this.currentAudio = null;
      this.muted = false;
      this.volume = 0.7;     // master multiplier on top of each track's baseVolume
      this.phase = 'title';
      this._fadeTimer = null;
    }

    /** Play a track for a phase. If multiple match, picks one at random. */
    playPhase(phase) {
      this.phase = phase;
      const pool = this.byPhase.get(phase) || [];
      if (!pool.length) {
        // Phases with no canonical Rixlor track fall back to istaivan shuffle.
        if (this.gameplayPool.length) {
          const t = this._pickDifferent(this.gameplayPool);
          this._playTrack(t);
        } else {
          // No playable gameplay URL — just update the band; no audio.
          this._updateBand(null);
        }
        return;
      }
      const t = pool[Math.floor(Math.random() * pool.length)];
      this._playTrack(t);
    }

    /** Force-play a specific track by key (used for hi-entry, climax, etc.). */
    playKey(key) {
      const t = this.tracksByKey.get(key);
      if (t) {
        // v1.9: remember this as the scene's "anchor track" so M-key shuffle
        // can bias toward returning to it. The anchor is sticky until the
        // next playKey call (typically when the scene changes).
        this._anchorTrack = t;
        this._playTrack(t);
      }
    }

    /** M-key shuffle.
     *
     * v1.9 rewrite: the original implementation used byPhase.get(this.phase)
     * which was empty for most scenes (they call playKey, not playPhase, so
     * this.phase was stale). M-key did nothing in those scenes.
     *
     * New behavior:
     *   1. With 40% probability, snap BACK to the scene's anchor track —
     *      "shuffling" but biased toward the canonical scene anchor.
     *   2. Otherwise, pick a different istaivan track from the WHOLE pool
     *      (excluding the current track to avoid no-op shuffles).
     */
    shuffle() {
      // 40% chance: snap to anchor.
      if (this._anchorTrack && Math.random() < 0.4) {
        if (this.currentTrack !== this._anchorTrack) {
          this._playTrack(this._anchorTrack);
          return;
        }
        // Already on anchor — fall through and pick something else for variety.
      }
      // Otherwise: pick any non-current track from the full pool.
      const full = [...RIXLOR_OST, ...ISTAIVAN_POOL].filter(t => t.url);
      if (!full.length) return;
      const t = this._pickDifferent(full);
      this._playTrack(t);
    }

    mute() { this.muted = !this.muted; this._applyVolume(); }
    volUp() { this.volume = Math.min(1.0, this.volume + 0.05); this._applyVolume(); }
    volDown() { this.volume = Math.max(0.0, this.volume - 0.05); this._applyVolume(); }

    _pickDifferent(pool) {
      if (pool.length === 1) return pool[0];
      let t; let tries = 0;
      do { t = pool[Math.floor(Math.random() * pool.length)]; tries++; }
      while (t === this.currentTrack && tries < 8);
      return t;
    }

    _playTrack(t) {
      // v0.8.8: if the same track is already playing, don't restart it.
      // This makes GoingHome→Epilogue (both on bgm07) feel seamless.
      if (this.currentTrack === t && this.currentAudio && !this.currentAudio.paused) {
        this._updateBand(t);
        return;
      }
      this.currentTrack = t;
      this._updateBand(t);
      if (!t.url) {
        // Track is metadata-only (no audio file). Buttons still work.
        if (this.currentAudio) { this.currentAudio.pause(); this.currentAudio = null; }
        return;
      }
      // Fade out old, fade in new
      const oldAudio = this.currentAudio;
      const a = new Audio(t.url);
      a.loop = true;
      a.volume = 0;
      a.play().catch(err => {
        // Autoplay blocked — wait for user gesture. Most browsers permit
        // after first key/click. The splash scene wires that.
        console.warn('Audio play blocked; will resume on user input:', err && err.message);
      });
      this.currentAudio = a;
      const target = this.muted ? 0 : (t.baseVolume || 0.5) * this.volume;
      this._fade(a, 0, target, 800);
      if (oldAudio) {
        this._fade(oldAudio, oldAudio.volume, 0, 600, () => {
          try { oldAudio.pause(); } catch (e) {}
        });
      }
    }

    _fade(audio, from, to, ms, onDone) {
      const start = performance.now();
      const step = () => {
        const t = Math.min(1, (performance.now() - start) / ms);
        audio.volume = from + (to - from) * t;
        if (t < 1) requestAnimationFrame(step);
        else if (onDone) onDone();
      };
      step();
    }

    _applyVolume() {
      if (!this.currentAudio || !this.currentTrack) return;
      const target = this.muted ? 0 : (this.currentTrack.baseVolume || 0.5) * this.volume;
      this.currentAudio.volume = target;
    }

    _updateBand(t) {
      const el = (id) => document.getElementById(id);
      const services = ['spotify','apple','soundcloud','tidal','amazon','bandcamp','itch'];
      if (!t) {
        el('np-title').textContent = '— silent —';
        el('np-rel').textContent   = '';
        el('np-artist').textContent = '';
        services.forEach(s => {
          const b = el('svc-' + s);
          if (!b) return;
          b.classList.add('disabled');
          b.removeAttribute('href');
        });
        return;
      }
      el('np-title').textContent  = t.title_label || t.key;
      el('np-rel').textContent    = t.release_number ? '#' + t.release_number : '';
      el('np-artist').textContent = t.artist || '';
      services.forEach(s => {
        const b = el('svc-' + s);
        if (!b) return;
        const url = t[s];
        if (url && /^https?:\/\//i.test(url)) {
          b.classList.remove('disabled');
          b.setAttribute('href', url);
        } else {
          b.classList.add('disabled');
          b.removeAttribute('href');
        }
      });
    }

    /** Used by SplashScene to resume any pending playback after first input. */
    resumeIfNeeded() {
      if (this.currentAudio && this.currentAudio.paused) {
        this.currentAudio.play().catch(() => {});
      }
    }

    /** Reference to all tracks (for credits page). */
    allTracks() { return [...RIXLOR_OST, ...ISTAIVAN_POOL]; }
    rixlorOST() { return RIXLOR_OST.slice(); }
  }

  global.MusicManager = MusicManager;
  global.RIXLOR_OST = RIXLOR_OST;
  global.ISTAIVAN_POOL = ISTAIVAN_POOL;
})(window);
