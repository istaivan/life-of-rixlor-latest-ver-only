/* MusicManager.js — Life of Rixlor v1.34
 *
 * Cross-game music system pulling non-duplicatively from prior istaivan tracks
 * for the gameplay shuffle pool, with the 8 Rixlor OST tracks as the canonical
 * Rixlor music spine pinned to specific game phases.
 *
 * v1.34 (2026-11-24):
 *   - Full 34/34 cross-index against DPS_MUSIC_MASTER.txt:
 *       * All 8 Rixlor OST tracks (311–318, cat 0881–0888) upgraded from
 *         generic artist landing pages to exact per-track SoundCloud, Tidal,
 *         Amazon, Apple Music, and Bandcamp URLs.
 *       * Fixed isv-halcyon-serenity (was misindexed as CCXXXIX / Platypus;
 *         now canonical release 391 / cat 0961, album SamāššEšrā).
 *       * Filled all previously blank Amazon URLs (isv-camelopard,
 *         isv-iron-marionettes, isv-eternal-canticle, isv-river-qix) and
 *         synced album metadata (Naděžnъ, Směrěnъ, Hexa, Strastьnъ / Strastĭnŭ).
 *       * Repaired truncated Apple Music URL on isv-hell-locked (?i=1722991006).
 *       * Added house-standard Greek α glyph for Alpha remasters.
 *   - Added toggleMute() alias (fixes TypeError crash on N-key in
 *     GrValdhTowerScene, OverlandScene, and LakeMemScene).
 *   - Added atomic setTrackLock(key) / clearTrackLock() / isTrackLocked() so
 *     gameplay/video captures stay 1:1 locked between audio and #np-band.
 *
 * Phase mapping:
 *   title    → bgm00 Intro                           (Rixlor)
 *   dream    → bgm01 Meeting Takālu, bgm04 Water     (Rixlor)
 *   combat   → bgm02 Rains, bgm03 Lava               (Rixlor)
 *   montage  → bgm05 Climbing the Martial Ladder     (Rixlor)
 *   climax   → bgm06 Demigods Don't Need Counselors  (Rixlor — Choosing Room)
 *   epilogue → bgm07 Going Home                      (Rixlor — Tower of Gr'Valdh)
 *   hi-entry → bgm06 reused (slow + low-pass via playbackRate)
 *   gameplay → shuffle pool of 26 istaivan-corpus tracks (no Rixlor duplicates)
 */

(function (global) {
  'use strict';

  // ─── Rixlor OST (8 canonical tracks, releases 311–318, cat 0881–0888) ──
  const RIXLOR_OST = [
    { key: 'bgm00', phase: 'title',
      url: 'assets/music/bgm00_intro.mp3',
      art: 'assets/art/art00_intro.jpg',
      title_label: 'Life of Rixlor — 00 — Introduction',
      artist: 'Doug Stoothoff',
      album: 'Ešrā · Life of Rixlor OST',
      release_number: '311',
      catalogue: '0881',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-introduction',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/exedexes1-00-rixlor-introwav',
      spotify:    'https://open.spotify.com/track/6nlbgzkwGCQoIvfgCFnVh1',
      apple:      'https://geo.music.apple.com/us/album/life-of-rixlor-introduction/1758703829?i=1758703833&app=music&ls=1',
      tidal:      'http://www.tidal.com/track/375313223',
      amazon:     'https://www.amazon.com/dp/B0D9HW5YT2?linkCode=osi&th=1&psc=1',
      baseVolume: 0.55 },

    { key: 'bgm01', phase: 'dream',
      url: 'assets/music/bgm01_meeting_takalu.mp3',
      art: 'assets/art/art01_meeting_takalu.jpg',
      title_label: 'Life of Rixlor — 01 — Meeting Takālu / Learning the Fire Tactic',
      artist: 'Doug Stoothoff',
      album: 'Ešrā · Life of Rixlor OST',
      release_number: '312',
      catalogue: '0882',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-meeting-tak-lu-learning-the-fire-tactic',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/exedexes1-01-rixlor-1st-dreamwav',
      spotify:    'https://open.spotify.com/track/68RtjjFxIH6xalzmcJqd1r',
      apple:      'https://geo.music.apple.com/us/album/life-of-rixlor-meeting-tak%C4%81lu-learning-the-fire-tactic/1758703829?i=1758703834&app=music&ls=1',
      tidal:      'http://www.tidal.com/track/375322930',
      amazon:     'https://www.amazon.com/dp/B0D9HY55LZ?linkCode=osi&th=1&psc=1',
      baseVolume: 0.55 },

    { key: 'bgm02', phase: 'combat',
      url: 'assets/music/bgm02_rains.mp3',
      art: 'assets/art/art02_rains.jpg',
      title_label: 'Life of Rixlor — 02 — Battle of the Rains',
      artist: 'Doug Stoothoff',
      album: 'Ešrā · Life of Rixlor OST',
      release_number: '313',
      catalogue: '0883',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-battle-of-the-rains',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/exedexes1-02-rixlor-1st-battlewav',
      spotify:    'https://open.spotify.com/track/2WqOSaCac1XSAXNwkji6hP',
      apple:      'https://geo.music.apple.com/us/album/life-of-rixlor-battle-of-the-rains/1758703829?i=1758703835&app=music&ls=1',
      tidal:      'http://www.tidal.com/track/375340941',
      amazon:     'https://www.amazon.com/dp/B0D9HYHZHV?linkCode=osi&th=1&psc=1',
      baseVolume: 0.60 },

    { key: 'bgm03', phase: 'combat',
      url: 'assets/music/bgm03_lava.mp3',
      art: 'assets/art/art03_lava.jpg',
      title_label: 'Life of Rixlor — 03 — Battle of the Lava',
      artist: 'Doug Stoothoff',
      album: 'Ešrā · Life of Rixlor OST',
      release_number: '314',
      catalogue: '0884',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-battle-of-the-lava',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/exedexes1-03-rixlor-2nd-battlewav',
      spotify:    'https://open.spotify.com/track/5L37vGb4EPsfBiqodFLlSl',
      apple:      'https://geo.music.apple.com/us/album/life-of-rixlor-battle-of-the-lava/1758703829?i=1758703837&app=music&ls=1',
      tidal:      'http://www.tidal.com/track/375323603',
      amazon:     'https://www.amazon.com/dp/B0D9HYT5PH?linkCode=osi&th=1&psc=1',
      baseVolume: 0.60 },

    { key: 'bgm04', phase: 'dream',
      url: 'assets/music/bgm04_water.mp3',
      art: 'assets/art/art04_water.jpg',
      title_label: 'Life of Rixlor — 04 — Learning the Water Tactic',
      artist: 'Doug Stoothoff',
      album: 'Ešrā · Life of Rixlor OST',
      release_number: '315',
      catalogue: '0885',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-learning-the-water-tactic',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/exedexes1-04-rixlor-2nd-dreamwav',
      spotify:    'https://open.spotify.com/track/4afV02yMhZV5zRkGR99OOg',
      apple:      'https://geo.music.apple.com/us/album/life-of-rixlor-learning-the-water-tactic/1758703829?i=1758703838&app=music&ls=1',
      tidal:      'http://www.tidal.com/track/375341667',
      amazon:     'https://www.amazon.com/dp/B0D9J1YNKD?linkCode=osi&th=1&psc=1',
      baseVolume: 0.55 },

    { key: 'bgm05', phase: 'montage',
      url: 'assets/music/bgm05_martial_ladder.mp3',
      art: 'assets/art/art05_martial_ladder.jpg',
      title_label: 'Life of Rixlor — 05 — Climbing the Martial Ladder',
      artist: 'Doug Stoothoff',
      album: 'Ešrā · Life of Rixlor OST',
      release_number: '316',
      catalogue: '0886',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-climbing-the-martial-ladder',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/exedexes1-05-rixlor-promotionwav',
      spotify:    'https://open.spotify.com/track/6SJacOTld4imuGjQ7tKYN6',
      apple:      'https://geo.music.apple.com/us/album/life-of-rixlor-climbing-the-martial-ladder/1758703829?i=1758703839&app=music&ls=1',
      tidal:      'http://www.tidal.com/track/376615562',
      amazon:     'https://www.amazon.com/dp/B0D9J1686Y?linkCode=osi&th=1&psc=1',
      baseVolume: 0.55 },

    { key: 'bgm06', phase: 'climax',
      url: 'assets/music/bgm06_demigods.mp3',
      art: 'assets/art/art06_demigods.jpg',
      title_label: "Life of Rixlor — 06 — Demigods Don't Need Counselors",
      artist: 'Doug Stoothoff',
      album: 'Ešrā · Life of Rixlor OST',
      release_number: '317',
      catalogue: '0887',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-demigods-dont-need-counselors',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/exedexes1-06-rixlor-farewell-to-spiritwav',
      spotify:    'https://open.spotify.com/track/0h2R8qhg3qD1k56S7FTRp3',
      apple:      'https://geo.music.apple.com/us/album/life-of-rixlor-demigods-dont-need-counselors/1758703829?i=1758703841&app=music&ls=1',
      tidal:      'http://www.tidal.com/track/375406829',
      amazon:     'https://www.amazon.com/dp/B0D9K1HRBW?linkCode=osi&th=1&psc=1',
      baseVolume: 0.55 },

    { key: 'bgm07', phase: 'epilogue',
      url: 'assets/music/bgm07_going_home.mp3',
      art: 'assets/art/art07_going_home.jpg',
      title_label: 'Life of Rixlor — 07 — Going Home',
      artist: 'Doug Stoothoff',
      album: 'Ešrā · Life of Rixlor OST',
      release_number: '318',
      catalogue: '0888',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/life-of-rixlor-going-home',
      itch:       'https://exedexes1.itch.io/life-of-rixlor',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/exedexes1-07-rixlor-going-homewav',
      spotify:    'https://open.spotify.com/track/6KEHPO2xHyzVu5l53LEDrX',
      apple:      'https://geo.music.apple.com/us/album/life-of-rixlor-going-home/1758703829?i=1758703842&app=music&ls=1',
      tidal:      'http://www.tidal.com/track/375397406',
      amazon:     'https://www.amazon.com/dp/B0D9JT6GVG?linkCode=osi&th=1&psc=1',
      baseVolume: 0.50 },
  ];

  // ─── Istaivan cross-game gameplay shuffle pool (26 verified tracks) ────
  const ISTAIVAN_POOL = [
    { key: 'isv-ferromagnetic-frolic',
      url: 'assets/music/bgm01.mp3',
      title_label: 'Ferromagnetic Frolic',
      artist: 'Doug Stoothoff',
      album: 'Naděžnъ',
      release_number: '476',
      catalogue: '1046',
      spotify:    'https://open.spotify.com/track/4tUUQnWs1EA8Y0v7NI32Y8',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/ferromagnetic-frolic',
      tidal:      'http://www.tidal.com/track/469275466',
      amazon:     'https://www.amazon.com/dp/B0FVS8R2KL?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/ferromagnetic-frolic/1845846064?i=1845846215&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/ferromagnetic-frolic',
      baseVolume: 0.45 },

    { key: 'isv-inclining-mistakes',
      url: 'assets/music/bgm02.mp3',
      title_label: 'Inclining To Outlive Mistakes',
      artist: 'Douglas P. Stoothoff',
      album: 'Hexa',
      release_number: '106',
      catalogue: '0677',
      spotify:    'https://open.spotify.com/track/6AEhkJD9ice9YaBs6APnrv',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/inclining-to-outlive-mistakes',
      tidal:      'http://www.tidal.com/track/312286714',
      amazon:     'https://www.amazon.com/dp/B0CGBMNF39?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/inclining-to-outlive-mistakes/1703882496?i=1703882497&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/inclining-to-outlive-mistakes',
      baseVolume: 0.45 },

    { key: 'isv-hammer-and-anvil',
      url: 'assets/music/bgm03.mp3',
      title_label: 'Hammer And Anvil',
      artist: 'Doug Stoothoff',
      album: 'Naděžnъ',
      release_number: '482',
      catalogue: '1052',
      spotify:    'https://open.spotify.com/track/4BaQChMWowjfEE1RX2Yxqa',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/hammer-and-anvil',
      tidal:      'http://www.tidal.com/track/469275474',
      amazon:     'https://www.amazon.com/dp/B0FX1P82P4?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/smells-like-terran-spirit-iv-hammer-and-anvil/1848194427?i=1848194432&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/smells-like-terran-spirit-iv-hammer-and-anvil-3',
      baseVolume: 0.45 },

    { key: 'isv-camelopard',
      url: 'assets/music/bgm04.mp3',
      title_label: 'The Yearn Of A Camelopard',
      artist: 'Doug Stoothoff',
      album: 'Naděžnъ',
      release_number: '478',
      catalogue: '1048',
      spotify:    'https://open.spotify.com/track/2rSsQT338noQqGT3XdrjNo',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/the-yearn-of-a-camelopard-the-turn-of-an-ambiguous-trick',
      tidal:      'https://tidal.com/album/467540673/track/467540675',
      amazon:     'https://www.amazon.com/dp/B0FWRDFJZG?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/the-yearn-of-a-camelopard-the-turn-of-an-ambiguous-trick/1849223437?i=1849223446&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/the-yearn-of-a-camelopard-the-turn-of-an-ambiguous-trick',
      baseVolume: 0.45 },

    { key: 'isv-fairweather',
      url: 'assets/music/bgm05.mp3',
      title_label: 'Fair-Weather Friend',
      artist: 'Doug Stoothoff',
      album: 'Směrěnъ',
      release_number: '466',
      catalogue: '1036',
      spotify:    'https://open.spotify.com/track/1Sk6diZeS7fVsgOjOFlT2I',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/fair-weather-friend',
      tidal:      'http://www.tidal.com/track/464694598',
      amazon:     'https://www.amazon.com/dp/B0FR2ZNTD7?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/fair-weather-friend/1839949085?i=1839949086&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/fair-weather-friend',
      baseVolume: 0.45 },

    { key: 'isv-long-gones',
      url: 'assets/music/bgm06.mp3',
      title_label: 'March Of The Long-Gones',
      artist: 'Doug Stoothoff',
      album: 'Naděžnъ',
      release_number: '474',
      catalogue: '1044',
      spotify:    'https://open.spotify.com/track/6kadgyzTPT6GRu5CxfmIKM',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/march-of-the-long-gones',
      tidal:      'http://www.tidal.com/track/465056792',
      amazon:     'https://www.amazon.com/dp/B0FXRK63KL?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/the-march-of-the-long-gones-submission-for/1844794875?i=1844794876&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/march-of-the-long-gones',
      baseVolume: 0.45 },

    { key: 'isv-iron-marionettes',
      url: 'assets/music/bgm07.mp3',
      title_label: 'Ascent Of The Iron Marionettes',
      artist: 'Doug Stoothoff',
      album: 'Naděžnъ',
      release_number: '480',
      catalogue: '1050',
      spotify:    'https://open.spotify.com/track/0RDQT8XBY4p0f6IUKVtdLe',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/ascent-of-the-iron-marionettes',
      tidal:      'http://www.tidal.com/track/469275472',
      amazon:     'https://www.amazon.com/dp/B0FX1PT337?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/smells-like-terran-spirit-ii-ascent-of-the-iron-marionettes/1848194427?i=1848194430&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/smells-like-terran-spirit-ii-ascent-of-the-iron-marionettes-3',
      baseVolume: 0.45 },

    { key: 'isv-eternal-canticle',
      url: 'assets/music/bgm08.mp3',
      title_label: 'Eternal Canticle Of The Guardians',
      artist: 'Doug Stoothoff',
      album: 'Naděžnъ',
      release_number: '483',
      catalogue: '1053',
      spotify:    'https://open.spotify.com/track/78nunkCkRUcp5dnpra8QTR',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/eternal-canticle-of-the-guardians',
      tidal:      'https://tidal.com/album/467952455/track/467952456',
      amazon:     'https://www.amazon.com/dp/B0FX1NQCNJ?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/smells-like-terran-spirit-v-eternal-canticle-of/1848194427?i=1848194433&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/smells-like-terran-spirit-v-eternal-canticle-of-the-guardians',
      baseVolume: 0.45 },

    { key: 'isv-river-qix',
      url: 'assets/music/bgm09.mp3',
      title_label: 'River Qix Waterfall',
      artist: 'Doug Stoothoff',
      album: 'Směrěnъ',
      release_number: '465',
      catalogue: '1035',
      spotify:    'https://open.spotify.com/track/0FFlD1pM5N7JHkIfpnWebH',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/river-qix-waterfall',
      tidal:      'https://tidal.com/album/460375562/track/460375563',
      amazon:     'https://www.amazon.com/dp/B0FR3W9Z2S?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/river-qix-waterfall/1839768157?i=1839768158&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/river-qix-waterfall',
      baseVolume: 0.45 },

    { key: 'isv-platypus',
      url: 'assets/music/bgm10.mp3',
      title_label: 'Platypus (α Remaster)',
      artist: 'Doug Stoothoff',
      album: 'Strastьnъ / Strastĭnŭ',
      release_number: '239',
      catalogue: '0810A',
      spotify:    'https://open.spotify.com/track/1436NwAXQFPXIxIL6Za1E3',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/platypus-alpha-remaster',
      tidal:      'http://www.tidal.com/track/483871684',
      amazon:     'https://www.amazon.com/dp/B0GBFNB871?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/platypus-alpha-remaster/1863247843?i=1863247844&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/platypus-alpha-remaster',
      baseVolume: 0.45 },

    { key: 'isv-halcyon-serenity',
      url: 'assets/music/bgm11.mp3',
      title_label: 'Halcyon Serenity',
      artist: 'Doug Stoothoff',
      album: 'SamāššEšrā',
      release_number: '391',
      catalogue: '0961',
      spotify:    'https://open.spotify.com/track/28SBb88auGLqAlPyGvnDAg',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/palimpsest-of-fallen-hegemony-02-halcyon-serenity',
      tidal:      'http://www.tidal.com/track/422826732',
      amazon:     'https://music.amazon.com/albums/B0DZVZVB6T/?trackAsin=B0DZVZ39YF&do=play&ref=dm_ff_amazonmusic.3p',
      apple:      'https://geo.music.apple.com/us/album/palimpsest-of-fallen-hegemony-halcyon-serenity/1805368293?i=1805368296&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/palimpsest-of-fallen-hegemony-02-halcyon-serenity-3',
      baseVolume: 0.45 },

    { key: 'isv-harmless',
      url: 'assets/music/bgm12.mp3',
      title_label: "See, But I'm Harmless! (α)",
      artist: 'Doug Stoothoff',
      album: 'Strastьnъ / Strastĭnŭ',
      release_number: '228',
      catalogue: '0799A',
      spotify:    'https://open.spotify.com/track/5YlDf4tBVmbRMN9WovxwF0',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/see-but-im-harmless-very-slight-alpha',
      tidal:      'http://www.tidal.com/track/483871211',
      amazon:     'https://www.amazon.com/dp/B0GBH43XBJ?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/see-but-im-harmless-very-slight-alpha/1863241536?i=1863241537&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/see-but-im-harmless-very-slight-alpha',
      baseVolume: 0.45 },

    // ── spiracle catalog ──
    { key: 'isv-rumbling-cave',
      url: 'assets/music/bgm13.mp3',
      title_label: 'Rumbling Cave',
      artist: 'Doug Stoothoff',
      album: 'ŠeššEšrā',
      release_number: '376',
      catalogue: '0946',
      spotify:    'https://open.spotify.com/track/4P6WXyeujwGarUw250Fx20',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/rumbling-cave-submission-for-weekly-note-composing-jam-2-for-itchio-hosted-by-emscottish-electro-final',
      tidal:      'http://www.tidal.com/track/414224718',
      amazon:     'https://www.amazon.com/dp/B0DV91G6ZB?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/rumbling-cave-submission-for-weekly-note-composing/1793386534?i=1793386535&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/rumbling-cave-submission-for-weekly-note-composing-jam-3-for-itch-hosted-by-emscottish-january-2025',
      baseVolume: 0.45 },

    { key: 'isv-death-snail',
      url: 'assets/music/bgm14.mp3',
      title_label: 'Inexorable Death-Snail',
      artist: 'Doug Stoothoff',
      album: 'ŠinEšrā',
      release_number: '342',
      catalogue: '0912',
      spotify:    'https://open.spotify.com/track/6Wddhus5sKYxg6hz4D504L',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/inexorable-death-snail',
      tidal:      'http://www.tidal.com/track/392877453',
      amazon:     'https://music.amazon.com/albums/B0DJXXKHWW/?trackAsin=B0DJXQWF98&do=play&ref=dm_ff_featurefm',
      apple:      'https://geo.music.apple.com/us/album/inexorable-death-snail-for-spooky-tune-jam-hosted-by/1773739802?i=1773739803&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/inexorable-death-snail-for-spooky-tune-jam-2024-hosted-by-andtech-studios-itch-io',
      baseVolume: 0.45 },

    { key: 'isv-death-knight-intro',
      url: 'assets/music/bgm15.mp3',
      title_label: 'The Death Knight — Intro',
      artist: 'Doug Stoothoff',
      album: 'ŠalāšEšrā',
      release_number: '344',
      catalogue: '0916',
      spotify:    'https://open.spotify.com/track/0duXHKgnIbGEDqVbC8LbWh',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/the-death-knight-00-intro-impressions-comp-jam-1-hosted-by-kaleoverlord-itchio',
      tidal:      'http://www.tidal.com/track/394832034',
      amazon:     'https://www.amazon.com/dp/B0DKHLZRNK?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/the-death-knight-00-intro-submission-for-impressions/1775645389?i=1775645390&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/the-death-knight-00-intro-submission-for-impressions-composing-jam-1-hosted-by-kaleoverlord-itch-io-october-2024',
      baseVolume: 0.45 },

    { key: 'isv-aubergine',
      url: 'assets/music/bgm16.mp3',
      title_label: 'Wandering The Aubergine Threads Of Madness',
      artist: 'Doug Stoothoff',
      album: 'ŠalāšEšrā',
      release_number: '347',
      catalogue: '0917',
      spotify:    'https://open.spotify.com/track/3HlVHybvLzP79uxUpEUjkA',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/the-death-knight-01-wandering-the-aubergine-threads-of-madness-impressions-comp-jam-1-hosted-by-kaleoverlord-itchio',
      tidal:      'http://www.tidal.com/track/394919626',
      amazon:     'https://www.amazon.com/dp/B0DKJZMFCS?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/the-death-knight-01-wandering-the-aubergine/1775698184?i=1775698185&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/the-death-knight-01-wandering-the-aubergine-tangles-of-madness-submission-for-impressions-composing-jam-1-hosted-by-kaleoverlord-itch-io-october-2024',
      baseVolume: 0.45 },

    { key: 'isv-palisandbox',
      url: 'assets/music/bgm17.mp3',
      title_label: 'Palisandbox',
      artist: 'Doug Stoothoff',
      album: 'ŠalāšEšrā',
      release_number: '345',
      catalogue: '0914',
      spotify:    'https://open.spotify.com/track/27ALFGbATfDbbyEq7kfzLA',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/palisandbox-submission-for-sandbox-ost-jam-hosted-by-lonerabbit-itchio',
      tidal:      'http://www.tidal.com/track/394506701',
      amazon:     'https://www.amazon.com/dp/B0DKCYLPXF?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/palisandbox-submission-for-sandbox-original-soundtrack/1775172897?i=1775172898&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/palisandbox-submission-for-sandbox-ost-jam-hosted-by-lonerabbit-itch-io',
      baseVolume: 0.45 },

    { key: 'isv-gomboc',
      url: 'assets/music/bgm18.mp3',
      title_label: 'Waiting For The Righting Of The Gömböc',
      artist: 'Doug Stoothoff',
      album: 'Ḫamišešrā',
      release_number: '363',
      catalogue: '0933',
      spotify:    'https://open.spotify.com/track/4uuK2cjVLoPIYqttHC8iYM',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/waiting-for-the-righting-of-the-gomboc-submission-for-friendly-music-jam-3-for-itchio-dec-2024',
      tidal:      'http://www.tidal.com/track/405882791',
      amazon:     'https://www.amazon.com/dp/B0DQHMRTPN?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/waiting-for-the-righting-of-the-g%C3%B6mb%C3%B6c/1785744584?i=1785744585&app=music&ls=1',
      baseVolume: 0.45 },

    { key: 'isv-heros-fall',
      url: 'assets/music/bgm19.mp3',
      title_label: "The Hero's Fall",
      artist: 'Doug Stoothoff',
      album: 'SebēšEšrā',
      release_number: '384',
      catalogue: '0954',
      spotify:    'https://open.spotify.com/track/2WedmqQwPlgspkUBveGRaO',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/the-heros-fall-submission-for-weekly-note-composing-jam-5-hosted-by-emscottish-for-itchio-february-2025',
      tidal:      'http://www.tidal.com/track/417936134',
      amazon:     'https://music.amazon.com/albums/B0DX779QPJ/?trackAsin=B0DX6X9V4Z&do=play&ref=dm_ff_amazonmusic.3p',
      apple:      'https://geo.music.apple.com/us/album/the-heros-fall-submission-for-weekly-note-composing/1799930443?i=1799930788&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/the-heros-fall-submission-for-weekly-note-composing-jam-5-hosted-by-emscottish-for-itch-io',
      baseVolume: 0.45 },

    { key: 'isv-moments-acoustic',
      url: 'assets/music/bgm20.mp3',
      title_label: 'Moments Before Disaster (Acoustic)',
      artist: 'Doug Stoothoff',
      album: 'ŠeššEšrā',
      release_number: '370',
      catalogue: '0941',
      spotify:    'https://open.spotify.com/track/0x14iIjqQpB4UxIm6c2tbP',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/moments-before-disaster-submission-for-weekly-note-composing-jam-2-for-itchio-january-2025',
      tidal:      'http://www.tidal.com/track/412895046',
      amazon:     'https://www.amazon.com/dp/B0DTKH1K8L?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/moments-before-disaster-submission-for-weekly-note/1792137360?i=1792137361&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/moments-before-disaster-submission-for-weekly-note-composing-jam-2-for-itch-io-acoustic-draft',
      baseVolume: 0.45 },

    { key: 'isv-dwarvenhome',
      url: 'assets/music/bgm21.mp3',
      title_label: 'Dwarvenhome Buddy Castle',
      artist: 'Doug Stoothoff',
      album: 'Kantakainen',
      release_number: '545',
      catalogue: '1114',
      spotify:    'https://open.spotify.com/track/4rUrtUohLjq7Licl2iuWPA',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/dwarvenhome-buddy-castle',
      tidal:      'http://www.tidal.com/track/508282024',
      amazon:     'https://www.amazon.com/dp/B0GT2PQT61?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/dwarvenhome-buddy-castle/1886458120?i=1886458132&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/dwarvenhome-buddy-castle',
      baseVolume: 0.45 },

    { key: 'isv-stratospheric',
      url: 'assets/music/bgm22.mp3',
      title_label: 'Stratospheric Starkness',
      artist: 'Doug Stoothoff',
      album: 'Milostivъ / Milostivŭ',
      release_number: '522',
      catalogue: '1091',
      spotify:    'https://open.spotify.com/track/1JQdKr52lmtlDBDWjwnMPt',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/mirror-fall-ost-06-stratospheric-starkness',
      tidal:      'http://www.tidal.com/track/492594992',
      amazon:     'https://music.amazon.com/tracks/B0GK17XN51/?ref=dm_ff_amazonmusic_3p',
      apple:      'https://geo.music.apple.com/us/album/mirror-fall-official-original-soundtrack-06-stratospheric/1871886173?i=1871886174&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/mirror-fall-ost-06-stratospheric-starkness',
      baseVolume: 0.45 },

    { key: 'isv-not-good',
      url: 'assets/music/bgm23.mp3',
      title_label: "Oh That's Really Not Good",
      artist: 'Doug Stoothoff',
      album: 'Strastьnъ / Strastĭnŭ',
      release_number: '512',
      catalogue: '1082',
      spotify:    'https://open.spotify.com/track/4DJ9ambpTPFYCm58hUtnZA',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/oh-thats-really-not-good',
      tidal:      'http://www.tidal.com/track/488336122',
      amazon:     'https://www.amazon.com/dp/B0GFTSL8HR?linkCode=osi&th=1&psc=1',
      apple:      'https://geo.music.apple.com/us/album/oh-thats-really-not-good/1867696765?i=1867696768&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/oh-thats-really-not-good',
      baseVolume: 0.45 },

    { key: 'isv-dark-forest',
      url: 'assets/music/bgm24.mp3',
      title_label: 'Dark Forest Walk',
      artist: 'Douglas P. Stoothoff',
      album: 'QuinDeka',
      release_number: '241',
      catalogue: '0812',
      spotify:    'https://open.spotify.com/track/17N89677hpLxqm8fUk9RWf',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/dark-forest-walk',
      tidal:      'http://www.tidal.com/track/345184633',
      amazon:     'https://music.amazon.com/albums/B0CVDXHW71/?trackAsin=B0CVDX2YPP&do=play&ref=dm_ff_featurefm',
      apple:      'https://geo.music.apple.com/us/album/dark-forest-walk/1730862445?i=1730862446&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/dark-forest-walk',
      baseVolume: 0.45 },

    { key: 'isv-radiant-reverie',
      url: 'assets/music/bgm25.mp3',
      title_label: 'Radiant Reverie',
      artist: 'Douglas P. Stoothoff',
      album: 'QuinDeka',
      release_number: '251',
      catalogue: '0821',
      spotify:    'https://open.spotify.com/track/0sQWWAvPs89M6xjXXjOpLT',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/radiant-reverie',
      tidal:      'http://www.tidal.com/track/349120398',
      amazon:     'https://music.amazon.com/albums/B0CWJVP8D1/?trackAsin=B0CWJZ44Z5&do=play&ref=dm_ff_featurefm',
      apple:      'https://geo.music.apple.com/us/album/radiant-reverie/1733144894?i=1733144896&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/radiant-reverie',
      baseVolume: 0.45 },

    { key: 'isv-hell-locked',
      url: 'assets/music/bgm26.mp3',
      title_label: 'Hell Is Locked From The Inside',
      artist: 'Douglas P. Stoothoff',
      album: 'TreDeka',
      release_number: '211',
      catalogue: '0782',
      spotify:    'https://open.spotify.com/track/6GC0ssTovsHVtzdotoBD2S',
      soundcloud: 'https://soundcloud.com/doug-stoothoff/hell-is-locked-from-the-inside',
      tidal:      'http://www.tidal.com/track/337026469',
      amazon:     'https://music.amazon.com/albums/B0CQXFB3GX/?trackAsin=B0CQXFWNJ5&do=play&ref=dm_ff_featurefm',
      apple:      'https://geo.music.apple.com/us/album/hell-is-locked-from-the-inside/1722991005?i=1722991006&app=music&ls=1',
      bandcamp:   'https://dougstoothoff.bandcamp.com/track/hell-is-locked-from-the-inside',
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
      this.gameplayPool = ISTAIVAN_POOL.filter(t => t.url);
      this.currentTrack = null;
      this.currentAudio = null;
      this.muted = false;
      this.volume = 0.7;
      this.phase = 'title';
      this._fadeTimer = null;
      this._lockedTrackKey = null;
    }

    /** v1.34: atomic track lock for deterministic playback / video sync. */
    setTrackLock(key) {
      const t = this.tracksByKey.get(key);
      if (!t) return false;
      this._lockedTrackKey = key;
      this._anchorTrack = t;
      this._playTrack(t, true);
      return true;
    }

    clearTrackLock() {
      this._lockedTrackKey = null;
    }

    isTrackLocked() {
      return !!this._lockedTrackKey;
    }

    /** Play a track for a phase. If multiple match, picks one at random. */
    playPhase(phase) {
      this.phase = phase;
      if (this._lockedTrackKey) {
        const locked = this.tracksByKey.get(this._lockedTrackKey);
        if (locked) { this._updateBand(locked); return; }
      }
      const pool = this.byPhase.get(phase) || [];
      if (!pool.length) {
        if (this.gameplayPool.length) {
          const t = this._pickDifferent(this.gameplayPool);
          this._playTrack(t);
        } else {
          this._updateBand(null);
        }
        return;
      }
      const t = pool[Math.floor(Math.random() * pool.length)];
      this._playTrack(t);
    }

    /** Force-play a specific track by key (used for hi-entry, climax, etc.). */
    playKey(key) {
      if (this._lockedTrackKey && key !== this._lockedTrackKey) {
        const locked = this.tracksByKey.get(this._lockedTrackKey);
        if (locked) { this._updateBand(locked); return; }
      }
      const t = this.tracksByKey.get(key);
      if (t) {
        this._anchorTrack = t;
        this._playTrack(t);
      }
    }

    /** M-key shuffle (40% bias back to scene anchor track, 60% full pool). */
    shuffle() {
      if (this._lockedTrackKey) return;
      if (this._anchorTrack && Math.random() < 0.4) {
        if (this.currentTrack !== this._anchorTrack) {
          this._playTrack(this._anchorTrack);
          return;
        }
      }
      const full = [...RIXLOR_OST, ...ISTAIVAN_POOL].filter(t => t.url);
      if (!full.length) return;
      const t = this._pickDifferent(full);
      this._playTrack(t);
    }

    mute() {
      this.muted = !this.muted;
      this._applyVolume();
      return this.muted;
    }
    /** v1.34 alias: GrValdhTowerScene, OverlandScene, LakeMemScene call toggleMute(). */
    toggleMute() { return this.mute(); }
    volUp() { this.volume = Math.min(1.0, +(this.volume + 0.05).toFixed(2)); this._applyVolume(); return this.volume; }
    volDown() { this.volume = Math.max(0.0, +(this.volume - 0.05).toFixed(2)); this._applyVolume(); return this.volume; }

    _pickDifferent(pool) {
      if (pool.length === 1) return pool[0];
      let t; let tries = 0;
      do { t = pool[Math.floor(Math.random() * pool.length)]; tries++; }
      while (t === this.currentTrack && tries < 8);
      return t;
    }

    _playTrack(t, bypassLock) {
      if (!bypassLock && this._lockedTrackKey && t && t.key !== this._lockedTrackKey) {
        const locked = this.tracksByKey.get(this._lockedTrackKey);
        if (locked) { this._updateBand(locked); return; }
      }
      if (this.currentTrack === t && this.currentAudio && !this.currentAudio.paused) {
        this._updateBand(t);
        return;
      }
      this.currentTrack = t;
      this._updateBand(t);
      if (!t.url) {
        if (this.currentAudio) { this.currentAudio.pause(); this.currentAudio = null; }
        return;
      }
      const oldAudio = this.currentAudio;
      const a = new Audio(t.url);
      a.loop = true;
      a.volume = 0;
      a.play().catch(err => {
        console.warn('Audio play blocked; will resume on user input:', err && err.message);
      });
      this.currentAudio = a;
      const target = this.muted ? 0 : (t.baseVolume || 0.5) * this.volume;
      this._fade(a, 0, target, 800);
      if (oldAudio) {
        this._fade(oldAudio, oldAudio.volume, 0, 600, () => {
          try { oldAudio.pause(); oldAudio.removeAttribute('src'); oldAudio.load(); } catch (e) {}
        });
      }
    }

    _fade(audio, from, to, ms, onDone) {
      const start = performance.now();
      const step = () => {
        const t = Math.min(1, (performance.now() - start) / ms);
        try { audio.volume = Math.max(0, Math.min(1, from + (to - from) * t)); } catch (e) {}
        if (t < 1) requestAnimationFrame(step);
        else if (onDone) onDone();
      };
      step();
    }

    _applyVolume() {
      if (!this.currentAudio || !this.currentTrack) return;
      const target = this.muted ? 0 : (this.currentTrack.baseVolume || 0.5) * this.volume;
      this.currentAudio.volume = Math.max(0, Math.min(1, target));
    }

    _updateBand(t) {
      const el = (id) => document.getElementById(id);
      const services = ['spotify','apple','soundcloud','tidal','amazon','bandcamp','itch'];
      const titleEl = el('np-title');
      if (!titleEl) return;
      if (!t) {
        titleEl.textContent = '— silent —';
        if (el('np-rel')) el('np-rel').textContent = '';
        if (el('np-artist')) el('np-artist').textContent = '';
        services.forEach(s => {
          const b = el('svc-' + s);
          if (!b) return;
          b.classList.add('disabled');
          b.removeAttribute('href');
        });
        return;
      }
      titleEl.textContent = t.title_label || t.key;
      if (el('np-rel')) el('np-rel').textContent = t.release_number ? '#' + t.release_number : '';
      if (el('np-artist')) el('np-artist').textContent = (t.artist || '') + (t.album ? ' · ' + t.album : '');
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
