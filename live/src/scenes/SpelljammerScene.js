/* SpelljammerScene.js — Life of Rixlor v1.3
 *
 * The off-world cinematic. Replaces the v1.2 ASCII placeholder with a real
 * three.js Khitomer-approach sequence inspired by the opening of Star Trek
 * VI: a long, slow approach from the void; the Hammer-Forge and her escort
 * armada drift past the camera; the dirigible/hot-air-mix lighters detach
 * and descend toward the planet for planetfall.
 *
 * Architecture (the 2D/2.5D/3D mesh):
 *   - A dedicated <canvas> is created in DOM, sized to the Phaser game
 *     canvas's parent, and the three.js renderer draws into it BEHIND the
 *     Phaser canvas. The Phaser scene then draws subtitles, prompt, and
 *     the planet-name card ON TOP, using normal Phaser text. Both canvases
 *     resize together; the cinematic owns the back layer, Phaser owns the
 *     UI layer. Same camera viewport for both — the player sees one image.
 *
 * Configurable per planet via the `planet` data param so subsequent planets
 * just supply a sky colour, planet sphere colour, armada composition, and
 * a small narrative — the engine is shared.
 */
(function (global) {
  'use strict';

  // ── v1.21.26: THE VOID BAZAAR's livestock ──────────────────────────────
  // A roaming beast-peddler crosses the calm transit sectors of the deep.
  // He sells creatures found NOWHERE else — caught between the spheres —
  // and charges a king's ransom. Sixteen possible beasts; each playthrough
  // his hold carries a different EIGHT (rolled once per session). Their
  // battle abilities are merged into the shared PET_ABILITIES table at
  // runtime so they fight exactly like any other tamed companion (and,
  // being rare, they strike fast — the _void flag lifts their attack cap).
  // v1.21.32: the bazaar was priced so high that even a full dungeon-clear
  // could not afford a single rare beast. Cut the asking price to 40% of
  // the listed gp so one rare pet is realistically reachable.
  const VOID_PRICE_MULT = 0.4;
  const bazaarPriceGp = (p) => Math.max(1, Math.round((p.priceGp || 0) * VOID_PRICE_MULT));

  const VOID_EXOTICS = [
    { kind: 'vx_starhound',     name: 'star-hound',        atk: 7, def: 2, maxhp: 18, priceGp: 620,  ability: 'fierce',  desc: 'a coursing hound of cold fire' },
    { kind: 'vx_voidwyrm',      name: 'void-wyrm',         atk: 9, def: 3, maxhp: 22, priceGp: 1150, ability: 'venom',   desc: 'a serpent that drinks the dark' },
    { kind: 'vx_nebula_ray',    name: 'nebula ray',        atk: 5, def: 5, maxhp: 20, priceGp: 780,  ability: 'armored', desc: 'a drifting mantle of stars' },
    { kind: 'vx_comet_lynx',    name: 'comet lynx',        atk: 8, def: 1, maxhp: 15, priceGp: 700,  ability: 'fierce',  desc: 'a streak of claws and tail-fire' },
    { kind: 'vx_ion_drake',     name: 'ion drake',         atk: 8, def: 2, maxhp: 20, priceGp: 980,  ability: 'burn',    desc: 'its breath is a blue arc' },
    { kind: 'vx_pearl_levia',   name: 'pearl leviathan',   atk: 6, def: 6, maxhp: 28, priceGp: 1240, ability: 'tough',   desc: 'vast, slow, near-unkillable' },
    { kind: 'vx_quasar_moth',   name: 'quasar moth',       atk: 5, def: 1, maxhp: 13, priceGp: 560,  ability: 'regen',   desc: 'it knits itself from light' },
    { kind: 'vx_gravity_hound', name: 'gravity hound',     atk: 8, def: 3, maxhp: 21, priceGp: 1020, ability: 'pack',    desc: 'hunts in a crushing pack-field' },
    { kind: 'vx_astral_serpent',name: 'astral serpent',    atk: 9, def: 2, maxhp: 18, priceGp: 1180, ability: 'venom',   desc: 'its bite carries a void-rot' },
    { kind: 'vx_solar_ram',     name: 'solar ram',         atk: 7, def: 4, maxhp: 23, priceGp: 940,  ability: 'fierce',  desc: 'a battering-ram of plasma' },
    { kind: 'vx_dust_phoenix',  name: 'dust phoenix',      atk: 7, def: 2, maxhp: 17, priceGp: 860,  ability: 'burn',    desc: 'ash that will not stay dead' },
    { kind: 'vx_void_crab',     name: 'void crab',         atk: 5, def: 7, maxhp: 25, priceGp: 980,  ability: 'armored', desc: 'a fortress of black chitin' },
    { kind: 'vx_meteor_boar',   name: 'meteor boar',       atk: 8, def: 3, maxhp: 21, priceGp: 1010, ability: 'pack',    desc: 'a charging stone-tusked herd-beast' },
    { kind: 'vx_lumen_stag',    name: 'lumen stag',        atk: 6, def: 3, maxhp: 19, priceGp: 730,  ability: 'regen',   desc: 'antlers of living light' },
    { kind: 'vx_eclipse_panther',name:'eclipse panther',   atk: 9, def: 2, maxhp: 17, priceGp: 1080, ability: 'fierce',  desc: 'a shadow with a killing spring' },
    { kind: 'vx_nova_tortoise', name: 'nova tortoise',     atk: 4, def: 8, maxhp: 30, priceGp: 1120, ability: 'tough',   desc: 'a shell that has outlived suns' }
  ];
  // Battle-ability table for the void beasts (same shape as PET_ABILITIES).
  const VOID_PET_ABILITIES = {
    vx_starhound:     { ability: 'fierce',  desc: 'cold-fire coursing',  atk: 2 },
    vx_voidwyrm:      { ability: 'venom',   desc: 'void-venom bite',     atk: 1, venom: true },
    vx_nebula_ray:    { ability: 'armored', desc: 'star-mantle',         def: 3, maxhp: 2 },
    vx_comet_lynx:    { ability: 'fierce',  desc: 'tail-fire flurry',    atk: 2 },
    vx_ion_drake:     { ability: 'burn',    desc: 'ion breath',          atk: 1, burn: true },
    vx_pearl_levia:   { ability: 'tough',   desc: 'leviathan hide',      maxhp: 6, def: 2 },
    vx_quasar_moth:   { ability: 'regen',   desc: 'light-knit',          regen: 3 },
    vx_gravity_hound: { ability: 'pack',    desc: 'pack-field',          atk: 1, packAtk: true },
    vx_astral_serpent:{ ability: 'venom',   desc: 'void-rot bite',       atk: 2, venom: true },
    vx_solar_ram:     { ability: 'fierce',  desc: 'plasma charge',       atk: 2, def: 1 },
    vx_dust_phoenix:  { ability: 'burn',    desc: 'cinder-wake',         burn: true, atk: 1 },
    vx_void_crab:     { ability: 'armored', desc: 'black chitin',        def: 4, maxhp: 2 },
    vx_meteor_boar:   { ability: 'pack',    desc: 'herd-charge',         atk: 1, packAtk: true },
    vx_lumen_stag:    { ability: 'regen',   desc: 'light-antlers',       regen: 3 },
    vx_eclipse_panther:{ability: 'fierce',  desc: 'killing spring',      atk: 3 },
    vx_nova_tortoise: { ability: 'tough',   desc: 'sun-old shell',       maxhp: 8, def: 3 }
  };
  // Roll (once per session) the eight beasts this peddler is carrying.
  function rollVoidStock() {
    if (global.RIXLOR && global.RIXLOR._voidBazaarStock) return global.RIXLOR._voidBazaarStock;
    const pool = VOID_EXOTICS.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    const stock = pool.slice(0, 8).map(p => Object.assign({ sold: false }, p));
    if (global.RIXLOR) global.RIXLOR._voidBazaarStock = stock;
    return stock;
  }
  // Merge the void beasts' abilities into the shared table so the battle
  // squad-builder resolves them by kind like any other companion.
  function ensureVoidAbilities() {
    if (global.PET_ABILITIES) {
      for (const k in VOID_PET_ABILITIES) {
        if (!global.PET_ABILITIES[k]) global.PET_ABILITIES[k] = VOID_PET_ABILITIES[k];
      }
    }
  }
  // v1.21.28: expose the table so the battle squad-builder can fall back
  // to it for a void beast even if no bazaar scene ran to merge it.
  if (typeof global !== 'undefined') global.VOID_PET_ABILITIES = VOID_PET_ABILITIES;
  // v1.21.28: also expose the table directly so BattleScene can fall back
  // to it even when no bazaar scene has run this session (e.g. a save
  // loaded straight into a fight with a void beast already owned).
  global.VOID_PET_ABILITIES = VOID_PET_ABILITIES;

  // ── v1.20: Fleet composition tables ────────────────────────────────────
  // Each planet defines a "doctrine" — weighted preferences for ship
  // classes. The roller produces a fresh armada array per cinematic
  // entry, so each session feels different. Static armada arrays are
  // preserved as fallback for when the roller is disabled.
  //
  // Weights are relative; size = number of ships rolled, in a range.
  //
  // Doctrines:
  //   - heavy: lots of monitors, fewer scouts (siege-fleet feel)
  //   - swift: many scouts and frigates, fast and numerous
  //   - balanced: classic mix
  //   - reduced: small fleet, war-attrition feel (Asru, Cinder)
  //   - skirmish: frigates and scouts only (asymmetric contest)
  const FLEET_DOCTRINES = {
    heavy:    { sizeMin: 6,  sizeMax: 9,  weights: { monitor: 4, frigate: 3, scout: 1 } },
    swift:    { sizeMin: 5,  sizeMax: 8,  weights: { frigate: 3, scout: 3, monitor: 1 } },
    balanced: { sizeMin: 5,  sizeMax: 7,  weights: { frigate: 3, scout: 2, monitor: 2 } },
    reduced:  { sizeMin: 3,  sizeMax: 4,  weights: { frigate: 2, scout: 1, monitor: 1 } },
    skirmish: { sizeMin: 4,  sizeMax: 6,  weights: { frigate: 2, scout: 3, monitor: 0 } }
  };

  // ── v1.20: Approach-angle rolls ────────────────────────────────────────
  // The camera's framing of the fleet's approach varies each cinematic.
  // 5 named angles distributed across screen corners + center; we pick
  // one per session, biased by planet (some planets favor certain
  // arrivals — Vael always "from above" because the pact-cruisers
  // descend; Mire is a contested approach so the fleet usually
  // arrives "from below" rising up).
  const APPROACH_ANGLES = {
    // Each entry shifts the flagship start position + tilts the camera
    // slightly. The values are added to the default scene transform.
    nominal:        { camYaw: 0.00, camRoll:  0.00, fleetOffsetX:   0, fleetOffsetY:  0 },
    from_above:     { camYaw: 0.00, camRoll:  0.08, fleetOffsetX:   0, fleetOffsetY: 18 },
    from_below:     { camYaw: 0.00, camRoll: -0.08, fleetOffsetX:   0, fleetOffsetY:-18 },
    from_upperleft: { camYaw: 0.06, camRoll:  0.05, fleetOffsetX: -25, fleetOffsetY: 14 },
    from_lowerright:{ camYaw:-0.06, camRoll: -0.05, fleetOffsetX:  25, fleetOffsetY:-14 }
  };

  // ── Per-planet cinematic recipes ────────────────────────────────────────
  // Subsequent planets drop new entries here and the cinematic engine
  // handles them with no new code.
  const PLANET_CINEMATICS = {
    // ── v1.20.22 SECTOR-TRANSIT CUTSCENES ──
    // Deep-space crossings between planets, themed on illuminated
    // zodiac constellations against the starfield (the Baron Munchausen
    // "king of the moon" feel — leaving the crescent past glowing
    // zodiac signs) crossed with the Indiana Jones travelling-map
    // sense of distance. Rixlor's fleet sails grandly through a named
    // sector; distant menacing enemy fleets roam at the far edges.
    // These are calm, no-combat transits (transit:true) — the fleet
    // shows off, the zodiac glows, and a far-off hostile armada drifts
    // past too distant to engage. Interposed between deck/planet beats.
    sector_korven_drift: {
      name: 'the Korven Drift',
      sphere: 'crossing toward the Yshan panes',
      transit: true,
      petBazaar: true,
      zodiac: ['ram', 'bull', 'twins', 'crab'],
      starColor: 0x9aaae0,
      bgTop: 0x05060f, bgBot: 0x0c1020,
      planetColor: 0x2a3048, planetAtmoColor: 0x3a4a6a,
      armada: ['frigate', 'monitor', 'frigate', 'scout', 'monitor'],
      doctrine: 'balanced',
      farFleet: { count: 4, palette: 0x6a3a8a, label: 'A Mind-Flayer school drifts along the Drift\'s far rim — too distant to engage.' },
      narrative: [
        "The Korven Drift. The Hammer-Forge runs with all sail set, gold hull bright against the deep.",
        "Old star-charts paint the sector with the four spring signs — the Ram, the Bull, the Twins, the Crab — and tonight they are LIT, vast and slow-wheeling, as the ancients drew them.",
        "Far off along the rim, a Mind-Flayer school keeps pace at a distance, sounding the dark. They do not close. Not here. Not tonight.",
        "Rixlor stands at the rail and lets the fleet sail through the burning signs."
      ],
      promptLanding: '— press SPACE — we cross the Drift —'
    },
    sector_glass_reach: {
      name: 'the Glass Reach',
      sphere: 'crossing toward the Mire deeps',
      transit: true,
      petBazaar: true,
      zodiac: ['lion', 'maiden', 'scales', 'scorpion'],
      starColor: 0xc8d0e0,
      bgTop: 0x060810, bgBot: 0x0e1422,
      planetColor: 0x303a48, planetAtmoColor: 0x4a5a6a,
      armada: ['frigate', 'monitor', 'scout', 'frigate'],
      doctrine: 'balanced',
      farFleet: { count: 5, palette: 0xaa4040, label: 'A Concord Coin squadron shadows the Reach\'s far edge — keeping its distance.' },
      narrative: [
        "The Glass Reach. Light from the Yshan panes still glitters astern as the fleet bears on toward the Mire.",
        "The summer signs hang lit across the void — the Lion, the Maiden, the Scales, the Scorpion — each as wide as a continent, slow-turning in the black.",
        "A Concord Coin squadron paces the far edge of the Reach, mercenary-patient. They price the Hammer-Forge with their glasses and decline the cost.",
        "The fleet sails on through the burning Scales."
      ],
      promptLanding: '— press SPACE — we cross the Reach —'
    },
    sector_ash_marches: {
      name: 'the Ash Marches',
      sphere: 'crossing toward the Cinder Ladder',
      transit: true,
      petBazaar: true,
      zodiac: ['archer', 'goat', 'water', 'fish'],
      starColor: 0xc8a070,
      bgTop: 0x080406, bgBot: 0x160a0c,
      planetColor: 0x402a28, planetAtmoColor: 0x5a3a38,
      armada: ['frigate', 'monitor', 'scout'],
      doctrine: 'reduced',
      farFleet: { count: 6, palette: 0x4a2a6a, label: 'A Hinge-Cult procession crosses the Marches far ahead — lance-hulls in slow file.' },
      narrative: [
        "The Ash Marches. The fleet is thinner now; the deep is redder here, lit from no sun anyone can name.",
        "The autumn-into-winter signs burn overhead — the Archer, the Goat, the Water-Bearer, the Fish — older and colder than the spring signs, and somehow nearer.",
        "Far ahead, a Hinge-Cult procession crosses the Marches in slow file, lance-hulls nose-to-tail. They are bound elsewhere. For now.",
        "Rixlor counts the signs and does not look away from the lance-hulls."
      ],
      promptLanding: '— press SPACE — we cross the Marches —'
    },
    sector_last_approach: {
      name: 'the Last Approach',
      sphere: 'the threshold of the Last Door',
      transit: true,
      petBazaar: true,
      zodiac: ['serpent', 'whale', 'crown', 'hammer'],
      starColor: 0x8a90c8,
      bgTop: 0x04040c, bgBot: 0x0a0a1a,
      armada: ['frigate', 'monitor'],
      doctrine: 'reduced',
      farFleet: { count: 7, palette: 0x4a2a6a, label: 'Every roaming fleet of the deep seems to be converging far behind — a wall of distant lights.' },
      narrative: [
        "The Last Approach. Ahead, the dark has an edge to it — the gate-causeway is out there, not yet visible.",
        "Signs hang here that appear on no chart sold in any port: the Serpent, the Whale, the Crown, and — lowest, brightest — the Hammer. Rixlor has never seen the Hammer drawn in the stars before. It is drawn now.",
        "Far behind, a wall of distant lights: every roaming fleet of the deep, it seems, converging on the same threshold. None will arrive in time to stop what comes.",
        "The fleet sails under the burning Hammer toward the Door."
      ],
      promptLanding: '— press SPACE — we reach the threshold —'
    },

    // ── VAEL — first off-world planet, friendly approach, full escort. ──
    // Storm-coast palette: deep ocean blue, silver-grey atmosphere, white
    // starfield. The Hammer-Forge is at full strength here, six escorts
    // plus scouts. This is the easy planefall — Vael's storm-coast was
    // pre-arranged for goblin entry by Bargrivyek's diplomacy.
    vael: {
      name: 'Vael',
      sphere: 'Sphere of Korven',
      starColor: 0x9aaae0,
      bgTop: 0x06080f, bgBot: 0x101822,
      planetColor: 0x4a6a82,
      planetAtmoColor: 0x6080a0,
      armada: ['frigate', 'monitor', 'frigate', 'scout', 'monitor', 'frigate', 'scout'],
      // v1.20: doctrine + approach variance
      doctrine: 'balanced',
      approachOptions: ['nominal', 'from_above', 'from_upperleft'],
      // v1.12: per-planet escort visual character.
      escortPalette: 0xa0bcd0,    // matches sea-storm light
      // v1.12: enemy fleet flag — vael is uncontested.
      enemyFleet: null,
      // v1.12: ally rendezvous — Bargrivyek's allies that join formation
      // before the descent. Vael has the orc rendezvous (Cooperation
      // -class light-cruiser merges from above).
      allyRendezvous: { from: 'above', count: 2, palette: 0x7aaa5a, label: "Bargrivyek's pact-cruisers join from above" },
      narrative: [
        "Thalassas is dwindling under us. The Hammer-Forge climbs out of Jord's air on its ram and its will.",
        "Bargrivyek's word has gone before us; Vael's storm-coast is opening its gates whether it wills or no.",
        "The Battle of the Rains will not be fought on a place thy mother could find on a map.",
        "It will be fought on Vael, in the Sphere of Korven, the first plane outside Salusa Tertius —",
        "and so will every battle after, until thou comest home for the last one."
      ],
      promptLanding: '— press SPACE to make planefall on Vael —'
    },
    // ── YSHAN — sere glass plain. The approach is calm but eerie. ──
    // Palette: pale silver-gold, washed-out sun, glass dust in the rings.
    // The armada is smaller because Yshan is closer to Jord than Vael in
    // the planar count — fewer escorts needed, no enemy contest in orbit.
    yshan: {
      name: 'Yshan',
      sphere: 'Sphere of the Sere Plain',
      starColor: 0xc0a880,
      bgTop: 0x0a0806, bgBot: 0x18140a,
      planetColor: 0x8a8a5a,
      planetAtmoColor: 0xa89860,
      armada: ['monitor', 'frigate', 'monitor', 'scout', 'scout'],
      // v1.20: yshan is calmer — swift small fleet, nominal arrivals
      doctrine: 'swift',
      approachOptions: ['nominal', 'from_lowerright'],
      escortPalette: 0xb8a888,
      enemyFleet: null,
      allyRendezvous: { from: 'left', count: 1, palette: 0xa8a850,
                        label: 'A lone Yshani neutral-runner takes station to portside' },
      narrative: [
        "Yshan, the sere plain — a single window of glass laid across a sphere.",
        "Older than any of the warring planes, and stiller. The Sere Legion is not a host; it is a ledger.",
        "The plain remembers what walked it. We are about to be remembered.",
        "Land thy line beneath the standing panes. Do not look long into one."
      ],
      promptLanding: '— press SPACE to make planefall on Yshan —'
    },
    // ── MIRE — drowning tunnels. Deep-blue everything, contested orbit. ──
    // Palette: black-water dark, blue-green atmosphere, no visible stars
    // (Mire's atmosphere is too thick). FIRST contested approach — the
    // Mirebound have orbital tide-callers that the Hammer-Forge must
    // skirt. Enemy fleet present: 2 mirebound-skiffs strafe from below,
    // brief laser exchange. This is the cinematic where the player first
    // sees combat in orbit before the battle proper.
    mire: {
      name: 'Mire',
      sphere: 'Sphere of the Drowning Tunnels',
      starColor: 0x3a5060,   // dim, atmosphere obscures most stars
      bgTop: 0x020408, bgBot: 0x081420,
      planetColor: 0x2a4a5a,
      planetAtmoColor: 0x3a6a7a,
      armada: ['monitor', 'monitor', 'frigate', 'frigate', 'scout', 'monitor'],
      // v1.20: contested approach — heavy doctrine, rising fleet
      doctrine: 'heavy',
      approachOptions: ['from_below', 'from_upperleft', 'nominal'],
      escortPalette: 0x6a8a9a,
      // v1.12: enemy fleet contests this approach.
      enemyFleet: {
        count: 2,
        palette: 0x5a3a8a,    // mirebound violet — matches funeral-shoal glyph
        label: 'Mirebound skiffs strafe from below',
        // Laser-trade beats: each entry fires a brief tracer across the scene.
        laserBeats: [1800, 2400, 3100, 3700]
      },
      allyRendezvous: null,    // alone in this skirmish
      narrative: [
        "Mire ahead — the drowning tunnels.",
        "Mirebound skiffs are climbing from the night-side to challenge our descent.",
        "We do not engage in their sphere; we slip past them, and land where the tide is between breaths.",
        "Mark thee the laserfire: the goblin-pact has reached its boundary here. Past Mire, no plane gives Bargrivyek welcome."
      ],
      promptLanding: '— press SPACE to drop through the Mirebound screen —'
    },
    // ── ASRU — caldera. Hot palette, ash in the rings. ──
    // Palette: deep red dark, ember-orange atmosphere, ash-particle stars.
    // The armada is depleted — losses from Mire have caught up. Only four
    // escorts remain. No enemy fleet — Asru is too hot to contest in
    // orbit; the Forgemaster awaits on the surface only.
    asru: {
      name: 'Asru',
      sphere: 'Sphere of the Pyre-Wind',
      starColor: 0xc84818,   // ember-orange
      bgTop: 0x080202, bgBot: 0x1a0804,
      planetColor: 0x8a3a18,
      planetAtmoColor: 0xc84818,
      armada: ['monitor', 'monitor', 'frigate', 'scout'],
      // v1.20: post-Mire attrition — reduced doctrine, weary approach
      doctrine: 'reduced',
      approachOptions: ['nominal', 'from_lowerright', 'from_below'],
      escortPalette: 0xaa5a3c,
      enemyFleet: null,
      allyRendezvous: { from: 'right', count: 1, palette: 0xfa8c4c,
                        label: 'A salamander-flagged trader joins to starboard (uneasy ally)' },
      narrative: [
        "Asru — the Pyre-Wind Sphere. The caldera takes up half the visible disc.",
        "Speak not, while thou crossest its terraces. The plane was sealed against speech in the long-ago.",
        "The Forgemaster shall be on the lava floor. He does not greet, does not warn, does not curse — he forges.",
        "Thy line lands east of the central channel. Do not enter the channel until Takālu wakes thee from the water-lesson."
      ],
      promptLanding: '— press SPACE to drop into the ash-wind —'
    },
    // ── CINDER LADDER — between-spheres ash stepway. v1.12 stub. ──
    // No real planet to render here (Cinder Ladder is between spheres);
    // this is a CINDER-RING cinematic instead — the Hammer-Forge winds
    // through suspended-ash bands while mercenary fiend-ships pace it
    // at a distance, neither helping nor attacking. The "planet" object
    // is rendered as a dense ash-ring instead of a sphere.
    cinder: {
      name: 'the Cinder Ladder',
      sphere: 'Between Spheres',
      starColor: 0x6a4828,
      bgTop: 0x0a0604, bgBot: 0x140804,
      planetColor: 0x6a4020,
      planetAtmoColor: 0x9a5a30,
      armada: ['monitor', 'frigate', 'scout'],
      // v1.20: cinder between spheres — small skirmish formation
      doctrine: 'skirmish',
      approachOptions: ['nominal', 'from_below'],
      escortPalette: 0x8a5a30,
      enemyFleet: {
        count: 3,
        palette: 0x4a4a4a,     // mercenary grey, neutral until paid
        label: 'Ash Concordat mercenaries hold station (paid by who?)',
        laserBeats: []         // they don't fire — they watch
      },
      allyRendezvous: null,
      narrative: [
        "Between spheres, on the Cinder Ladder. Suspended ash, banded by gravity, in the void between Asru and the Last Door.",
        "Three mercenary ships hold station. They are not hostile. They are not friendly.",
        "Bargrivyek paid the Ash Concordat once; the Concordat has not yet been paid by anyone else.",
        "Climb thee the ladder. Slowly."
      ],
      promptLanding: '— press SPACE to step onto the ladder —'
    },
    // ── LAST DOOR — outermost plane, fully contested. ──
    // Palette: indigo-black with one bright cold star (the closed gate
    // itself). The enemy fleet is the densest of any planet — six hinge-
    // wraith skiffs in the laser-trade. The armada is reduced to three.
    // This is the climactic approach.
    lastdoor: {
      name: 'the Last Door',
      sphere: 'Outer Sphere',
      starColor: 0xe0c8ff,
      bgTop: 0x020208, bgBot: 0x081020,
      planetColor: 0x2a2a4a,
      planetAtmoColor: 0x4a4a8a,
      armada: ['monitor', 'frigate', 'scout'],
      // v1.20: climactic approach — heavy doctrine, dramatic arrivals
      doctrine: 'heavy',
      approachOptions: ['from_upperleft', 'from_below', 'from_lowerright'],
      escortPalette: 0x8a8aaa,
      enemyFleet: {
        count: 6,
        palette: 0x6a3a8a,
        label: 'Hinge-Wraith skiffs swarm the approach',
        laserBeats: [1500, 1900, 2300, 2700, 3100, 3500, 3900, 4300]
      },
      allyRendezvous: null,    // truly alone
      narrative: [
        "The Last Door. The outermost outer plane, the last sphere before there is no farther.",
        "Vehnmaw the Hinge of Planes has called every skiff she can to her colors.",
        "We will lose ships in this approach. We will land what we can.",
        "Look not for retreat behind thee. There is no behind here."
      ],
      promptLanding: '— press SPACE to push through the hinge-screen —'
    },

    // ── v1.20.6: DEEP-SPACE BATTLE INTERLUDES ─────────────────────────
    // Three brief cinematic battles fought BETWEEN planet approaches.
    // Reuse the SpelljammerScene engine — same three.js stage, same
    // ship factory, same laser-beat mechanic — but with a TINY distant
    // planet (just a background dot) and a PROMINENT enemy fleet close
    // to the camera. The narrative is the engagement itself.
    //
    // Each interlude is ~25 seconds; the player can't lose them
    // (they're cutscenes, not playable). They establish that the
    // Hammer-Forge is being CONTESTED in deep space, not just at
    // planets — the user noted "we still haven't seen any enemy
    // space fleets."
    deep_battle_mire_asru: {
      name: 'between Mire and Asru',
      sphere: 'inter-plane crossing',
      starColor: 0x6a6a8a,
      bgTop: 0x040408, bgBot: 0x0a0a18,
      planetColor: 0x2a2840,   // far, small
      planetAtmoColor: 0x4a4a6a,
      armada: ['frigate', 'monitor', 'scout'],
      doctrine: 'balanced',
      approachOptions: ['nominal', 'from_lowerright'],
      escortPalette: 0x8a8060,
      enemyFleet: {
        count: 5,
        palette: 0x6a3a8a,
        label: 'A Mind-Flayer raid intercepts mid-transit',
        laserBeats: [1200, 1600, 2100, 2500, 2900, 3400, 3800, 4200]
      },
      allyRendezvous: null,
      narrative: [
        "Deep crossing between Mire and Asru. The Hammer-Forge cuts through inter-plane water.",
        "On the long-range scry: five hulls converging. Not Mirebound. Not Asru-pact.",
        "Mind-Flayer raiders. They have no quarrel with the Protector's war — they raid for cargo. We are cargo.",
        "Run the laser-trade. The line will hold."
      ],
      promptLanding: '— press SPACE — we break through the engagement —'
    },
    deep_battle_asru_cinder: {
      name: 'between Asru and the Cinder Ladder',
      sphere: 'inter-plane crossing',
      starColor: 0xc8a070,
      bgTop: 0x080404, bgBot: 0x180a0a,
      planetColor: 0x402a28,
      planetAtmoColor: 0x6a4a48,
      armada: ['frigate', 'monitor', 'scout'],
      doctrine: 'reduced',     // we are diminished
      approachOptions: ['from_below', 'nominal'],
      escortPalette: 0x9a6a4a,
      enemyFleet: {
        count: 6,
        palette: 0xaa4040,
        label: 'A dreadnought squadron bars the Cinder approach',
        laserBeats: [1000, 1400, 1800, 2200, 2600, 3000, 3400, 3800, 4200, 4600]
      },
      allyRendezvous: null,
      narrative: [
        "The Hammer-Forge approaches the Cinder Ladder. Asru is two days astern.",
        "A dreadnought squadron is across our path. Concord Coin colors — mercenary, deeper-purse.",
        "They were not waiting for us. They have been waiting for ANYONE bound for the Ladder.",
        "Run the trade. Take what damage we must. We arrive thinner — but we arrive."
      ],
      promptLanding: '— press SPACE — we punch through the squadron —'
    },
    deep_battle_cinder_lastdoor: {
      name: 'between the Cinder Ladder and the Last Door',
      sphere: 'pre-gate void',
      starColor: 0xe0c8ff,
      bgTop: 0x020208, bgBot: 0x060614,
      planetColor: 0x1a1a2a,
      planetAtmoColor: 0x2a2a3a,
      armada: ['frigate', 'monitor'],
      doctrine: 'reduced',     // the survivors
      approachOptions: ['from_upperleft'],
      escortPalette: 0x6a5a8a,
      enemyFleet: {
        count: 7,
        palette: 0x4a2a6a,
        label: 'A Hinge-Cult vanguard tries to seal the gate-causeway',
        laserBeats: [800, 1200, 1500, 1800, 2100, 2500, 2900, 3300, 3700, 4100, 4500]
      },
      allyRendezvous: null,
      narrative: [
        "The pre-gate void. The Last Door is one cinder-step ahead.",
        "Seven hulls. The Hinge-Cult has thrown a vanguard across the causeway — they would seal the gate behind us before we reach it.",
        "If they close it, no return. If they fail to close it, no return either, in a different way.",
        "Run the last trade. The Cult's lasers are slow. Ours are slower. Whoever stops firing first loses the door."
      ],
      promptLanding: '— press SPACE — the door is closer than the Cult is —'
    },

    // ── v1.20.4: JORD RETURN — pre-Siege re-entry. ──
    // The emotional inverse of the jord_first ascent. Rixlor returns
    // through Jord's atmosphere with fewer ships, gravity pulling him
    // rather than releasing him. Reduced armada (most ships were lost
    // at the Cinder Ladder or Last Door); palette darker than vael
    // (twilight clouds, gold-edged); approach is from above as gravity
    // hauls the survivors home. The narrative is shorter — Rixlor is
    // less talkative coming back than going.
    jord_return: {
      name: 'Jord',
      sphere: 'Sphere of Jord (home-side)',
      starColor: 0xe8c878,
      bgTop: 0x080a14, bgBot: 0x101618,
      planetColor: 0x5a8048,        // matches the jord_first Jord backdrop
      planetAtmoColor: 0x88a89a,
      armada: ['frigate', 'monitor'],
      doctrine: 'reduced',          // the survivors
      approachOptions: ['from_above'],
      escortPalette: 0x8a7060,
      enemyFleet: null,             // no opposing fleet — this is the homecoming
      allyRendezvous: null,
      narrative: [
        "Jord. The home-side approach.",
        "Thy line is thinner than it was. Bargrivyek's signal is silent.",
        "The Tower of Gr'Valdh waits below. Thou hast been called as a corner-guardian by old custom.",
        "Land. The siege begins."
      ],
      promptLanding: '— press SPACE to descend to the tower —'
    },

    // ── v1.21.3 GORRHAST (Bargrivyek's capital, "the Nail") as a planet ──
    // Gorrhast should be reached the way every other world is: a transit
    // through the spheres with a possible engagement, then a descent to
    // the capital — not a hard cut. These two entries supply the inbound
    // transit (a deep-space battle) and the capital approach/landing.
    deep_battle_gorrhast: {
      name: 'the approach to Gorrhast',
      sphere: 'the Orc-God\'s home reach',
      starColor: 0xe06a4a,
      bgTop: 0x0a0604, bgBot: 0x180a08,
      planetColor: 0x6a3a2a,        // a rust-red world, far and small
      planetAtmoColor: 0x9a5a3a,
      armada: ['frigate', 'monitor', 'scout'],
      doctrine: 'balanced',
      approachOptions: ['nominal', 'from_below'],
      escortPalette: 0x9a6a4a,
      enemyFleet: {
        count: 5,
        palette: 0x8a3a3a,
        label: 'A picket squadron challenges the home approach',
        laserBeats: [1100, 1500, 1900, 2300, 2700, 3100, 3500, 3900]
      },
      allyRendezvous: null,
      narrative: [
        "The home reach. Gorrhast — the Nail — burns rust-red ahead, the Orc-God's capital world.",
        "A picket squadron stands across the lane. They hail in Bargrivyek's own cipher, then demand it twice more.",
        "Word of the court's intrigue has run ahead of thee. Not every gun here is a friend.",
        "Run the trade. Make the Nail."
      ],
      promptLanding: '— press SPACE — we break for the home world —'
    },
    gorrhast_approach: {
      name: 'Gorrhast',
      sphere: 'the Nail · capital of the Orc-God',
      starColor: 0xe06a4a,
      bgTop: 0x0a0604, bgBot: 0x140a08,
      planetColor: 0x8a4a30,
      planetAtmoColor: 0xc07848,
      armada: ['frigate', 'monitor'],
      doctrine: 'reduced',
      approachOptions: ['from_above'],
      escortPalette: 0x9a6a4a,
      enemyFleet: null,             // no opposing fleet — this is the capital
      allyRendezvous: null,
      narrative: [
        "Gorrhast fills the viewport — the Nail, capital of Bargrivyek, the Orc-God of the disciplined host.",
        "Tiered fortress-districts climb the rust-red basalt; the great barrack-spires throw long shadows on the lower city.",
        "Thou art summoned to the court one last time. Land at the lower-city quays and walk up to the palace.",
        "Descend."
      ],
      promptLanding: '— press SPACE to make planefall on Gorrhast —'
    }
  };

  class SpelljammerScene extends Phaser.Scene {
    constructor() { super({ key: 'SpelljammerScene' }); }

    init(data) {
      this.playerState = (data && data.playerState) || null;
      // v1.21.25: time aboard ship = a decent heal (the fleet's surgeons).
      if (global.RIXLOR && typeof global.RIXLOR.infirmaryHeal === 'function') {
        global.RIXLOR.infirmaryHeal(0.9, this.playerState);
      }
      this.nextScene = (data && data.nextScene) || 'BattleScene';
      this.nextSceneData = (data && data.nextSceneData) || { battleId: 'rains' };
      this.planetId = (data && data.planet) || 'vael';
      this.cinematic = PLANET_CINEMATICS[this.planetId] || PLANET_CINEMATICS.vael;
      // v1.20.11: optional liftoff-from-biome marker. When set, the
      // cinematic opens with an ascent phase from the named planet's
      // surface (lighters rising up through atmosphere to dock with
      // the flagship) before transitioning to the normal approach
      // animation toward the destination. Set by aftermath scenes
      // routing outward.
      this.liftoffFromBiome = (data && data.liftoffFromBiome) || null;
    }

    create() {
      const W = this.cameras.main.width, H = this.cameras.main.height;
      this.W = W; this.H = H;
      this.cameras.main.fadeIn(900, 0, 0, 0);

      if (global.MUSIC) global.MUSIC.playKey('bgm05');

      // v1.20: detect "first time leaving Jord" — fires the dramatic
      // ascent variant. Subsequent cinematics (outer plane → outer
      // plane) get the standard opening.
      this._isJordFirstDeparture = !(global.RIXLOR && global.RIXLOR._jordDepartureCinematicSeen);
      if (global.RIXLOR) global.RIXLOR._jordDepartureCinematicSeen = true;

      // ── Three.js layer ─────────────────────────────────────────────────
      // We host the WebGL canvas in DOM behind the Phaser canvas. The Phaser
      // canvas keeps its transparent background so the cinematic shows
      // through wherever no Phaser draws are present.
      this._setupThree();
      this._buildCinematic();

      // ── 2D HUD overlay (subtitles, prompt) ─────────────────────────────
      // Drawn by Phaser ON TOP of the three.js layer.
      this._buildHud();

      // Cinematic timeline: schedule subtitle reveals + the prompt.
      this._scheduleTimeline();

      this.input.keyboard.on('keydown', (e) => {
        // v1.14: armory shop dispatch — handled first so its ESC closes
        // the shop instead of quitting the scene.
        // v1.20.17: BACKSPACE is the documented exit for shop menus
        // (Esc-in-browser-fullscreen UX is awkward); Esc still works
        // for back-compat.
        if (this._armoryOpen) {
          if (e.key === 'Backspace' || e.key === 'Escape') { this._closeArmory(); return; }
          if (/^[a-e]$/.test(e.key)) {
            this._buyArmoryItem(e.key.charCodeAt(0) - 97);
            return;
          }
          return;   // swallow other keys while shop open
        }
        // v1.21.26: void-bazaar dispatch (its Esc closes the bazaar).
        if (this._bazaarOpen) {
          if (e.key === 'Backspace' || e.key === 'Escape') { this._closePetBazaar(); return; }
          if (this._bazaarMode === 'sell') {
            if (e.key === 'b' || e.key === 'B') { this._setBazaarMode('buy'); return; }
            if (/^[a-l]$/.test(e.key)) {
              const i = e.key.charCodeAt(0) - 97;
              const rows = this._bazaarSellRows || [];
              if (rows[i]) this._sellBazaarItem(rows[i].invIdx);
              return;
            }
            return;   // swallow other keys while sell view open
          }
          if (e.key === 's' || e.key === 'S') { this._setBazaarMode('sell'); return; }
          if (/^[1-8]$/.test(e.key)) { this._buyBazaarPet(parseInt(e.key, 10) - 1); return; }
          return;   // swallow other keys while bazaar open
        }
        if (e.key === 'Escape' || e.key === 'Backspace') { this._quitToTitle(); return; }
        if (!this._ready) return;
        if (e.key === ' ' || e.key === 'Enter') this._proceed();
        // v1.14: B opens the Hammer-Forge armory while in space.
        if (e.key === 'b' || e.key === 'B') this._openArmory();
        // v1.21.26: P hails the void bazaar (calm transits only).
        if ((e.key === 'p' || e.key === 'P') && this.cinematic.petBazaar) this._openPetBazaar();
      });

      // Drive the three.js render loop from Phaser's update.
      this.events.on('update', this._update3D, this);

      // Clean up the WebGL context + DOM canvas when the scene shuts down.
      this.events.once('shutdown', this._cleanupThree, this);
      this.events.once('destroy', this._cleanupThree, this);
    }

    _setupThree() {
      if (!global.THREE) {
        console.warn('[Spelljammer] three.js not loaded; cinematic disabled.');
        return;
      }
      const T = global.THREE;
      // v1.4: with Phaser canvas now properly transparent (game config
      // `transparent: true`), we insert the three.js canvas BEHIND the
      // Phaser canvas in the same parent. The Phaser scene draws only HUD
      // text (no background rectangle in this scene), and that text
      // composes over the 3D layer naturally.
      const phaserCanvas = this.game.canvas;
      const parent = phaserCanvas.parentNode;
      const three = document.createElement('canvas');
      three.width = this.W;
      three.height = this.H;
      // Match the Phaser canvas's CSS box exactly so the two layers align
      // under any scale mode (FIT centers + scales the Phaser canvas).
      const cs = window.getComputedStyle(phaserCanvas);
      three.style.position = 'absolute';
      three.style.left = phaserCanvas.offsetLeft + 'px';
      three.style.top = phaserCanvas.offsetTop + 'px';
      three.style.width = cs.width;
      three.style.height = cs.height;
      three.style.pointerEvents = 'none';
      three.style.zIndex = '0';
      parent.insertBefore(three, phaserCanvas);
      // Force the Phaser canvas onto a higher stack level than the three
      // canvas. Keep its existing position so Phaser's scale-mode still works.
      if (!phaserCanvas.style.position) phaserCanvas.style.position = 'relative';
      phaserCanvas.style.zIndex = '1';
      // Belt-and-suspenders: clear the camera so no opaque clear runs.
      this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
      this._threeCanvas = three;

      this._renderer = new T.WebGLRenderer({ canvas: three, antialias: true, alpha: false });
      this._renderer.setSize(this.W, this.H, false);
      this._renderer.setClearColor(this.cinematic.bgBot, 1);

      this._scene3 = new T.Scene();
      // Vertical sky gradient via fog + bg colour
      this._scene3.background = new T.Color(this.cinematic.bgBot);
      this._scene3.fog = new T.Fog(this.cinematic.bgBot, 60, 280);

      this._camera = new T.PerspectiveCamera(50, this.W / this.H, 0.1, 800);
      this._camera.position.set(0, 4, 28);
      this._camera.lookAt(0, 0, -20);
    }

    _buildCinematic() {
      if (!this._scene3 || !global.ShipFactory) return;
      const T = global.THREE;
      const scn = this._scene3;

      // v1.20: roll a fresh armada composition from this planet's
      // doctrine, IF a doctrine is defined. The static armada array
      // becomes the fallback for backwards compatibility.
      if (this.cinematic.doctrine && FLEET_DOCTRINES[this.cinematic.doctrine]) {
        this.cinematic.armada = this._rollFleetComposition(this.cinematic.doctrine);
      }
      // v1.20: roll an approach angle. Camera/scene offsets applied below.
      this._approach = this._rollApproachAngle(this.cinematic.approachOptions);
      // Apply approach to camera tilt.
      if (this._approach) {
        this._camera.rotation.z = this._approach.camRoll;
        this._camera.rotation.y = this._approach.camYaw;
        this._camera.position.x += (this._approach.fleetOffsetX || 0) * 0.05;
        this._camera.position.y += (this._approach.fleetOffsetY || 0) * 0.05;
      }

      // v1.20: jord_first departure — Jord backdrop sphere behind us
      // that recedes during the first 4 seconds. This is the Caladan-
      // leaving moment: the home world falling away beneath the ship.
      // v1.20: jord_first departure — Jord backdrop sphere behind us
      // that recedes during the first 4 seconds. This is the Caladan-
      // leaving moment: the home world falling away beneath the ship.
      // v1.20.11: ALSO fires for liftoffFromBiome (any planet) — same
      // ascent beat with the named biome's palette.
      const BIOME_LIFTOFF_PALETTES = {
        vael:  { color: 0x4a6a82, atmo: 0x88a8c8 },   // storm-grey
        yshan: { color: 0xd8c098, atmo: 0xc8c0a8 },   // pale gold sere
        mire:  { color: 0x3a5a5a, atmo: 0x6a8a8a },   // green-grey ocean
        asru:  { color: 0x6a3a28, atmo: 0xa86840 },   // pyroclastic red
        cinder:{ color: 0x4a3a2a, atmo: 0x8a6a4a },   // ash-and-coal
        gorrhast:{ color: 0x8a4a30, atmo: 0xc07848 }  // v1.21.10 rust-red basalt capital ("the Nail")
      };
      const liftoffActive = this._isJordFirstDeparture || this.liftoffFromBiome;
      if (liftoffActive) {
        // Pick palette: jord_first uses its own colors; any other
        // biome uses the table above.
        let backdropColor, backdropAtmo, backdropKey;
        if (this._isJordFirstDeparture) {
          backdropColor = 0x5a8048; backdropAtmo = 0x88a89a;
          backdropKey = 'jord_salusa_tertius';
        } else {
          const pal = BIOME_LIFTOFF_PALETTES[this.liftoffFromBiome] ||
                      BIOME_LIFTOFF_PALETTES.vael;
          backdropColor = pal.color; backdropAtmo = pal.atmo;
          backdropKey = 'liftoff_' + this.liftoffFromBiome;
        }
        const liftCinematic = {
          planetColor: backdropColor,
          planetAtmoColor: backdropAtmo
        };
        const liftTex = this._buildPlanetTexture(backdropKey, liftCinematic);
        this._jordBackdrop = new T.Mesh(
          new T.SphereGeometry(60, 64, 48),
          new T.MeshStandardMaterial({
            map: liftTex,
            roughness: 0.92, metalness: 0.0,
            emissive: backdropColor, emissiveIntensity: 0.06
          })
        );
        this._jordBackdrop.position.set(0, -55, 25);
        this._jordBackdrop.rotation.x = 0.4;
        scn.add(this._jordBackdrop);
        this._jordAtmo = new T.Mesh(
          new T.SphereGeometry(63, 32, 24),
          new T.MeshBasicMaterial({
            color: backdropAtmo, transparent: true, opacity: 0.30,
            side: T.BackSide
          })
        );
        this._jordAtmo.position.copy(this._jordBackdrop.position);
        scn.add(this._jordAtmo);
      }

      // Lighting: a key sun-light + a low-fill ambient + the lamps on ships.
      const ambient = new T.AmbientLight(0x303848, 0.55);
      scn.add(ambient);
      const sun = new T.DirectionalLight(0xfff0d8, 1.1);
      sun.position.set(-30, 20, 10);
      scn.add(sun);

      // Starfield (Cask of Amontillado pattern) — points sprite-cloud.
      const starGeom = new T.BufferGeometry();
      const positions = [];
      for (let i = 0; i < 1800; i++) {
        positions.push(
          (Math.random() - 0.5) * 600,
          (Math.random() - 0.5) * 400,
          (Math.random() - 0.7) * 600  // bias behind the camera
        );
      }
      starGeom.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      const starMat = new T.PointsMaterial({
        color: this.cinematic.starColor, size: 0.7,
        transparent: true, opacity: 0.85, sizeAttenuation: true
      });
      this._stars = new T.Points(starGeom, starMat);
      scn.add(this._stars);

      // Distant planet sphere — the destination, growing as we approach.
      // v1.20: replace solid-color material with a procedural texture.
      // The texture combines:
      //   - base ocean color (bottom of elevation scale)
      //   - continents (mid elevation, biome-tinted)
      //   - ice caps (high elevation OR polar latitudes)
      //   - contour lines every N elevation steps
      //   - cloud cover overlaid as semi-transparent wisps
      // Deterministic per-planet (seed from this.planetKey) so each
      // world always renders the same WAY, but the SEED differs across
      // worlds so they look distinct.
      // v1.20.6: deep-space battle cinematics get a tiny far-distant
      // planet (it's just background atmosphere), letting the enemy
      // fleet dominate the frame.
      const isDeepBattle = (this.planetId || '').startsWith('deep_battle_');
      // v1.20.15: Last Door isn't a planet — it's a gate-causeway,
      // a hinge-shaped structure in the void. Render as a special
      // geometry (two great pylons + ring + central glow).
      const isLastDoor = (this.planetId === 'lastdoor');
      // v1.20.22: transit cinematics render a small far planet (the
      // destination glimpsed on the horizon) so the zodiac + fleet
      // own the frame.
      const isTransit = !!this.cinematic.transit;
      const planetRadius = (isDeepBattle || isTransit) ? 10 : 28;
      const planetDist   = (isDeepBattle || isTransit) ? -380 : -180;
      if (isLastDoor) {
        // ── LAST DOOR — gate-causeway geometry ──
        const T = global.THREE;
        const gateGroup = new T.Group();
        gateGroup.name = 'LastDoorGate';
        // Two great pylons (vertical towers) flanking the hinge
        for (let s = -1; s <= 1; s += 2) {
          const pylon = new T.Mesh(
            new T.CylinderGeometry(2.4, 3.2, 26, 12),
            new T.MeshStandardMaterial({
              color: 0x4a3a4a, roughness: 0.92, metalness: 0.0,
              emissive: 0x1a1024, emissiveIntensity: 0.08
            })
          );
          pylon.position.set(s * 14, 0, 0);
          gateGroup.add(pylon);
          // Pylon cap (slightly wider)
          const cap = new T.Mesh(
            new T.CylinderGeometry(2.6, 2.4, 2.0, 12),
            new T.MeshStandardMaterial({
              color: 0x6a5a6a, roughness: 0.85, metalness: 0.1,
              emissive: 0x2a1a30, emissiveIntensity: 0.12
            })
          );
          cap.position.set(s * 14, 13, 0);
          gateGroup.add(cap);
          // Pylon base
          const base = new T.Mesh(
            new T.CylinderGeometry(3.2, 4.0, 1.6, 12),
            new T.MeshStandardMaterial({
              color: 0x3a2a3a, roughness: 0.95, metalness: 0.0,
              emissive: 0x1a0a20, emissiveIntensity: 0.06
            })
          );
          base.position.set(s * 14, -13, 0);
          gateGroup.add(base);
          // Ritual sigil bands — 3 per pylon, glowing indigo
          for (let b = 0; b < 3; b++) {
            const band = new T.Mesh(
              new T.TorusGeometry(2.6, 0.18, 8, 14),
              new T.MeshStandardMaterial({
                color: 0x8a5adb, roughness: 0.6, metalness: 0.3,
                emissive: 0x6040c8, emissiveIntensity: 0.7
              })
            );
            band.rotation.x = Math.PI / 2;
            band.position.set(s * 14, -7 + b * 7, 0);
            gateGroup.add(band);
          }
        }
        // Central HINGE ring — the gate proper, the threshold
        const hingeRing = new T.Mesh(
          new T.TorusGeometry(8, 0.8, 12, 32),
          new T.MeshStandardMaterial({
            color: 0xc8b0e8, roughness: 0.5, metalness: 0.4,
            emissive: 0x8050d0, emissiveIntensity: 0.55
          })
        );
        gateGroup.add(hingeRing);
        // Inner radiance — the gate is OPEN, light pours through
        const radiance = new T.Mesh(
          new T.CircleGeometry(7.2, 32),
          new T.MeshBasicMaterial({
            color: 0xe0c0ff, transparent: true, opacity: 0.55,
            side: T.DoubleSide
          })
        );
        gateGroup.add(radiance);
        // 4 lesser rings inside (concentric, fading), giving sense of depth
        for (let r = 0; r < 4; r++) {
          const sub = new T.Mesh(
            new T.TorusGeometry(7.2 - r * 1.6, 0.12, 6, 24),
            new T.MeshStandardMaterial({
              color: 0xa080d0, roughness: 0.7, metalness: 0.2,
              emissive: 0x6040c0, emissiveIntensity: 0.4 - r * 0.08
            })
          );
          sub.rotation.x = r * 0.05;
          gateGroup.add(sub);
        }
        // 8 ritual stones orbiting the hinge — small spheres at angles
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const stone = new T.Mesh(
            new T.OctahedronGeometry(0.7),
            new T.MeshStandardMaterial({
              color: 0x6a5a8a, roughness: 0.8, metalness: 0.0,
              emissive: 0x40208a, emissiveIntensity: 0.5
            })
          );
          stone.position.set(Math.cos(ang) * 11, Math.sin(ang) * 11, 0);
          gateGroup.add(stone);
        }
        // Strong central point light to wash the scene
        const gateLight = new T.PointLight(0xc890ff, 1.4, 40);
        gateGroup.add(gateLight);
        gateGroup.position.set(0, 0, planetDist + 80);    // closer than a planet
        scn.add(gateGroup);
        this._planet = gateGroup;             // alias so existing references work
        this._atmo = null;                     // no atmosphere shell for the gate
      } else {
        const planetTex = this._buildPlanetTexture(this.planetId || 'vael', this.cinematic);
        this._planet = new T.Mesh(
          new T.SphereGeometry(planetRadius, 64, 48),
          new T.MeshStandardMaterial({
            map: planetTex,
            roughness: 0.92, metalness: 0.0,
            emissive: this.cinematic.planetColor, emissiveIntensity: 0.04
          })
        );
        this._planet.position.set(35, -8, planetDist);
        scn.add(this._planet);
        // Soft atmosphere shell — v1.20.6 fix: scale with planetRadius so
        // deep-space battles don't show a 30-radius atmo around a 12-
        // radius planet.
        this._atmo = new T.Mesh(
          new T.SphereGeometry(planetRadius * 1.07, 32, 24),
          new T.MeshBasicMaterial({
            color: this.cinematic.planetAtmoColor, transparent: true, opacity: 0.18,
            side: T.BackSide
          })
        );
        this._atmo.position.copy(this._planet.position);
        scn.add(this._atmo);
      }

      // Rixlor's flagship — front and centre, drifts past the camera in
      // beat 2. Starts behind the camera, on the centerline.
      this._flagship = global.ShipFactory.buildHammerForge();
      this._flagship.position.set(0, 0, 60);
      this._flagship.rotation.y = Math.PI; // bow facing -Z (toward the planet)
      // v1.20.15: scorch radius for hit-tracking (flagship is largest)
      this._flagship.userData.scorchRadius = 5.5;
      scn.add(this._flagship);

      // v1.21.26: the VOID BAZAAR — a roaming beast-peddler's bright,
      // weird ship slides in off the port flank during calm transits.
      this._bazaarShip = null;
      if (this.cinematic.petBazaar && global.ShipFactory.buildVoidBazaar) {
        ensureVoidAbilities();
        const bz = global.ShipFactory.buildVoidBazaar();
        bz.position.set(-26, 6, 36);
        bz.scale.set(0.85, 0.85, 0.85);
        bz.userData.scorchRadius = 0;   // not a combat target
        scn.add(bz);
        this._bazaarShip = bz;
      }

      // Escort armada — staggered to either side, behind and below.
      // v1.20.24: the user wants the FLEET present in EVERY space
      // cutscene. If a cinematic omits `armada`, default to a standard
      // escort group so Rixlor is never sailing the void alone.
      this._escorts = [];
      const armada = (this.cinematic.armada && this.cinematic.armada.length)
        ? this.cinematic.armada
        : ['frigate', 'monitor', 'frigate', 'scout'];
      armada.forEach((variant, i) => {
        const sh = global.ShipFactory.buildEscort(variant);
        const angle = (i / armada.length) * Math.PI * 2;
        const r = 14 + (i % 3) * 4;
        sh.position.set(
          Math.cos(angle) * r,
          (i % 2 ? 2.5 : -2.5) + (i % 3) * 0.6,
          80 + i * 6
        );
        sh.rotation.y = Math.PI;
        sh.scale.set(0.6, 0.6, 0.6);
        // v1.20.15: scorch radius — escorts are smaller
        sh.userData.scorchRadius = 1.8;
        scn.add(sh);
        this._escorts.push(sh);
      });

      // Lighters — for the descent. Start clinging to the flagship's belly;
      // detach during beat 3.
      this._lighters = [];
      for (let i = 0; i < 4; i++) {
        const lt = global.ShipFactory.buildLighter(i);
        lt.scale.set(0.55, 0.55, 0.55);
        lt.position.set(
          this._flagship.position.x + (i - 1.5) * 2.2,
          this._flagship.position.y - 1.2,
          this._flagship.position.z
        );
        lt.userData.attached = true;
        lt.userData.descentTarget = new T.Vector3(
          this._planet.position.x * 0.15 + (i - 1.5) * 4,
          -18,
          this._planet.position.z * 0.35
        );
        // v1.20.9: in jord_first cinematic, lighters BEGIN at Jord's
        // surface and ASCEND to the flagship over the first 5 seconds.
        // The user wanted to see them lifting off through Jord's
        // atmosphere — was missing entirely before. _jordAscending
        // flag drives the update-loop behavior.
        // v1.20.11: ALSO fires for liftoffFromBiome (any planet
        // departure), so the aftermath→spelljammer transitions visibly
        // show the lighters ascending from each planet's surface.
        if ((this._isJordFirstDeparture || this.liftoffFromBiome) && this._jordBackdrop) {
          lt.userData.jordAscending = true;
          lt.userData.attached = false;          // not yet — earning the join
          lt.userData.ascentStartY = -45 + (i % 2) * 4;
          lt.userData.ascentStartX = -8 + i * 4;
          lt.userData.ascentStartZ = 18 + i * 2;
          lt.position.set(
            lt.userData.ascentStartX,
            lt.userData.ascentStartY,
            lt.userData.ascentStartZ
          );
        }
        scn.add(lt);
        this._lighters.push(lt);
      }

      // ── v1.12: ally rendezvous ─────────────────────────────────────────
      // Bargrivyek's allies merge into formation BEFORE the descent.
      // The rendezvous direction (above/left/right/below) varies per
      // planet so each cinematic feels distinct. Allies are escort-class
      // ships in the planet's allyRendezvous palette.
      this._allies = [];
      const ally = this.cinematic.allyRendezvous;
      if (ally) {
        for (let i = 0; i < (ally.count || 1); i++) {
          const sh = global.ShipFactory.buildEscort('frigate');
          // Tint the ally's mesh by overriding its top-level material color.
          // (ShipFactory's escorts may have sub-meshes; we recurse.)
          if (sh.traverse) sh.traverse(o => {
            if (o.material && o.material.color && ally.palette !== undefined) {
              try { o.material.color = new T.Color(ally.palette); } catch (e) {}
            }
          });
          // Start position: off-screen in the rendezvous direction.
          let sx = 0, sy = 0, sz = 60;
          if (ally.from === 'above') { sy = 80; sx = -20 + i * 8; }
          else if (ally.from === 'left')  { sx = -100; sy = -2 + i * 2; }
          else if (ally.from === 'right') { sx =  100; sy = -2 + i * 2; }
          else if (ally.from === 'below') { sy = -80; sx = -10 + i * 8; }
          sh.position.set(sx, sy, sz);
          sh.rotation.y = Math.PI;
          sh.scale.set(0.6, 0.6, 0.6);
          // Target position: integrated into the escort formation.
          sh.userData.allyTarget = new T.Vector3(
            (i - ally.count / 2) * 8,
            (i % 2 ? 1.5 : -1.5),
            70 + i * 4
          );
          sh.userData.allyArriveTime = 2500 + i * 350;  // ms into the timeline
          scn.add(sh);
          this._allies.push(sh);
        }
      }

      // ── v1.12: enemy fleet (contested approaches) ─────────────────────
      // Mire and Last Door have orbital enemies that strafe the
      // armada before the descent. Cinder Ladder has neutral
      // mercenaries that watch. Vael / Yshan / Asru have no enemy fleet.
      this._enemyShips = [];
      this._laserBeats = (this.cinematic.enemyFleet && this.cinematic.enemyFleet.laserBeats) || [];
      this._laserActive = [];   // active laser tracers (decay each frame)
      const ef = this.cinematic.enemyFleet;
      // v1.20.6: detect deep-space battle cinematics by planet key
      // prefix. These reuse the engine but want the enemy fleet
      // FRONT-AND-CENTER: closer to camera, larger scale, varied
      // ship classes (not just scouts). (isDeepBattle already declared
      // above where the planet sphere is built.)
      if (ef) {
        // v1.20.13: faction-specific enemy hulls in deep-space cinematics.
        // The planet key tells us which faction is attacking:
        //   deep_battle_mire_asru → Mind-Flayer raiders (bulbous)
        //   deep_battle_asru_cinder → Concord Coin dreadnoughts (boxy)
        //   deep_battle_cinder_lastdoor → Hinge-Cult vanguard (lance)
        // Normal cinematics still use escort hulls with palette tint.
        let faction = null;
        const pid = (this.planetId || '').toLowerCase();
        if (isDeepBattle) {
          if (pid.indexOf('mire_asru') >= 0) faction = 'mindflayer';
          else if (pid.indexOf('asru_cinder') >= 0) faction = 'concord';
          else if (pid.indexOf('cinder_lastdoor') >= 0) faction = 'hingecult';
        }
        const ENEMY_CLASSES = isDeepBattle ? ['monitor', 'frigate', 'scout'] : ['scout'];
        for (let i = 0; i < (ef.count || 0); i++) {
          let sh;
          if (faction && global.ShipFactory.buildEnemyHull) {
            sh = global.ShipFactory.buildEnemyHull(faction);
          } else {
            const variant = ENEMY_CLASSES[i % ENEMY_CLASSES.length];
            sh = global.ShipFactory.buildEscort(variant);
            // Palette tint only for the fallback escort hulls; faction
            // hulls have their own per-faction palette baked in.
            if (sh.traverse) sh.traverse(o => {
              if (o.material && o.material.color && ef.palette !== undefined) {
                try { o.material.color = new T.Color(ef.palette); } catch (e) {}
              }
            });
          }
          // Place enemies. In normal cinematics they strafe far at
          // z=90+ to bias toward "incidental harassment." In deep-
          // space battles they're CLOSE — z=40-55, prominent in the
          // foreground — and the player can clearly see ship hulls.
          const angle = (i / ef.count) * Math.PI * 2;
          if (isDeepBattle) {
            // Closer, bigger, line-formation across the centerline so
            // they read unmistakably as a real opposing fleet.
            const lineSpread = 8;
            const colIdx = i % 3;       // 3 columns
            const rowIdx = Math.floor(i / 3);
            sh.position.set(
              -16 + colIdx * 16,        // x: three lanes
              -2 + rowIdx * 4,          // y: stacked rows
              30 + rowIdx * 6           // z: near, with depth
            );
            sh.rotation.y = Math.PI;        // facing camera
            sh.scale.set(1.0, 1.0, 1.0);    // full scale
          } else {
            sh.position.set(
              Math.cos(angle) * 25 + (i % 2 ? 12 : -12),
              Math.sin(angle) * 6 - 4,
              90 + i * 5
            );
            sh.rotation.y = -Math.PI / 2 + angle;
            sh.scale.set(0.45, 0.45, 0.45);
          }
          // v1.20.15: scorch radius for hit-tracking. Faction hulls are
          // ~2-3 units across; escorts at 0.45 scale need a smaller radius.
          sh.userData.scorchRadius = faction ? 2.4 : 1.2;
          scn.add(sh);
          this._enemyShips.push(sh);
        }
      }

      // v1.20.22: SECTOR-TRANSIT zodiac + far-fleet build. For transit
      // cutscenes, draw illuminated zodiac constellations across the
      // far starfield and a distant menacing enemy fleet that does NOT
      // engage (drifts far away).
      if (this.cinematic.transit) {
        this._buildZodiac();
        this._buildFarFleet();
      }
    }

    // v1.20.22: illuminated zodiac symbols against the starfield — the
    // Baron Munchausen "king of the moon" feel. Each sign is a small
    // constellation of glowing point-stars connected by faint lines,
    // placed far out on the celestial sphere, slowly wheeling.
    _buildZodiac() {
      const T = global.THREE;
      const scn = this._scene3d;
      if (!scn) return;
      const signs = this.cinematic.zodiac || [];
      this._zodiacGroup = new T.Group();
      this._zodiacGroup.name = 'zodiac';
      // Each sign = a cluster of 5-7 stars in a rough shape, spread
      // across the upper hemisphere. We place them on a large sphere
      // (radius ~280) at varied azimuths.
      // Star-pattern templates (unit offsets) — abstract but evocative.
      const PATTERNS = {
        ram:     [[0,0],[1,0.4],[2,0.2],[2.6,0.8],[1.4,-0.5]],
        bull:    [[0,0],[0.8,0.6],[1.6,0.4],[1.2,-0.4],[2.2,-0.2],[-0.4,0.5]],
        twins:   [[0,0],[0,1],[0.3,2],[1.2,0],[1.2,1],[1.5,2]],
        crab:    [[0,0],[0.6,0.6],[-0.6,0.6],[1.0,1.2],[-1.0,1.2],[0,1.4]],
        lion:    [[0,0],[0.8,0.3],[1.6,0.2],[2.2,0.6],[2.0,-0.4],[1.0,-0.6]],
        maiden:  [[0,0],[0.4,1],[0.8,2],[0.2,1.5],[1.2,1.4],[0.6,2.6]],
        scales:  [[0,0],[2,0],[1,0.3],[0.3,-0.6],[1.7,-0.6]],
        scorpion:[[0,0],[0.7,0.2],[1.4,0.1],[2.0,0.4],[2.4,1.0],[2.2,1.6]],
        archer:  [[0,0],[1,0.6],[2,1.2],[1.4,0.2],[2.2,0.4],[0.6,-0.4]],
        goat:    [[0,0],[0.8,0.5],[1.6,0.3],[1.2,-0.4],[0.4,-0.5]],
        water:   [[0,0],[0.6,0.4],[1.2,0],[1.8,0.4],[2.4,0]],
        fish:    [[0,0],[0.8,0.5],[1.6,0.2],[2.2,0.7],[1.0,-0.5],[2.6,-0.2]],
        serpent: [[0,0],[0.7,0.5],[1.4,0.1],[2.1,0.6],[2.8,0.2],[3.4,0.7]],
        whale:   [[0,0],[1,0.3],[2,0.5],[2.6,0],[1.4,-0.5],[0.4,-0.4]],
        crown:   [[0,0],[0.5,0.7],[1.2,0.9],[1.9,0.7],[2.4,0]],
        hammer:  [[0,0],[0,1],[0,2],[0,3],[-0.7,3],[0.7,3]]
      };
      const baseR = 280;
      for (let i = 0; i < signs.length; i++) {
        const pat = PATTERNS[signs[i]] || PATTERNS.crown;
        // Spread signs across azimuth (left→right) and a little in pitch.
        const az = -1.0 + (i / Math.max(1, signs.length - 1)) * 2.0;  // radians-ish
        const pitch = 0.35 + (i % 2) * 0.18;
        const cx = Math.sin(az) * baseR;
        const cy = Math.sin(pitch) * baseR * 0.6 + 60;
        const cz = -Math.cos(az) * baseR;
        const signGroup = new T.Group();
        const starMat = new T.MeshBasicMaterial({ color: 0xfff0c0 });
        const linePts = [];
        for (const off of pat) {
          const sx = off[0] * 14;
          const sy = off[1] * 14;
          const star = new T.Mesh(new T.SphereGeometry(1.6, 8, 6), starMat);
          star.position.set(sx, sy, 0);
          signGroup.add(star);
          // glow halo
          const halo = new T.Mesh(
            new T.SphereGeometry(3.2, 8, 6),
            new T.MeshBasicMaterial({ color: 0xffe080, transparent: true, opacity: 0.25 })
          );
          halo.position.copy(star.position);
          signGroup.add(halo);
          linePts.push(new T.Vector3(sx, sy, 0));
        }
        // Connect the stars with faint lines (constellation lines).
        const lineGeom = new T.BufferGeometry().setFromPoints(linePts);
        const line = new T.Line(lineGeom,
          new T.LineBasicMaterial({ color: 0xc8b070, transparent: true, opacity: 0.4 }));
        signGroup.add(line);
        signGroup.position.set(cx, cy, cz);
        signGroup.lookAt(0, cy, 0);
        signGroup.userData.spin = 0.002 + Math.random() * 0.004;
        this._zodiacGroup.add(signGroup);
      }
      scn.add(this._zodiacGroup);
    }

    // v1.20.22: a far menacing enemy fleet that drifts at great distance
    // during a transit (does not engage). Uses the faction hull tied to
    // the cinematic's farFleet palette.
    _buildFarFleet() {
      const T = global.THREE;
      const scn = this._scene3d;
      const ff = this.cinematic.farFleet;
      if (!scn || !ff) return;
      this._farFleet = [];
      // Determine faction by palette.
      let faction = 'concord';
      if (ff.palette === 0x6a3a8a) faction = 'mindflayer';
      else if (ff.palette === 0x4a2a6a) faction = 'hingecult';
      for (let i = 0; i < (ff.count || 4); i++) {
        let sh;
        try {
          sh = global.ShipFactory.buildEnemyHull(faction);
        } catch (e) { sh = null; }
        if (!sh) continue;
        // Place them FAR out (z ~ -300) and off to one side, small.
        const spread = (i - ff.count / 2) * 14;
        sh.position.set(-120 + spread, 30 + (i % 3) * 10, -300 - (i % 4) * 20);
        sh.scale.set(0.6, 0.6, 0.6);
        sh.rotation.y = Math.PI * 0.5;
        sh.userData.driftPhase = i * 0.5;
        scn.add(sh);
        this._farFleet.push(sh);
      }
    }

    _buildHud() {
      const W = this.W, H = this.H;

      // Top "ship's manifest" header — Star Trek VI style.
      // v1.4: each text block gets a NARROW alpha-tweened dark backing
      // strip behind it (depth 7), wider than the text but transparent at
      // the edges. The 3D scene shows through everywhere the text isn't.
      const banner = this.add.rectangle(W/2, 68, W * 0.55, 92, 0x000000, 0.55)
        .setDepth(7);
      this.add.text(W/2, 48, 'OFF-WORLD', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '38px', color: '#b8893c', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(8);
      // v1.21.29: stage-appropriate subtitle. The old fixed "leave Jord"
      // line showed on EVERY cutscene, which read as leaving home over and
      // over. Reserve that line for the genuine first departure; every
      // later leg narrates where Rixlor actually is on the road.
      const STAGE_SUB = {
        vael:                'The first crossing. The war spreads sphere to sphere.',
        yshan:               'On to Yshan. The fleet presses outward.',
        mire:                'The Mirebound screen. The line goes down into the wet dark.',
        asru:                'Asru burns below. The war descends into the lava-reach.',
        cinder:              'The Cinder Ladder. The campaign climbs, world by world.',
        lastdoor:            'The Last Door — the deepest reach of the long war.',
        jord_return:         'Home again — Jord under the bow, the Tower below. The road comes back to where it began.',
        gorrhast_approach:   'Gorrhast, the Nail. Rixlor goes to claim what the Hierarchy promised.',
        sector_korven_drift: 'The fleet runs on through the deep.',
        sector_glass_reach:  'Deeper out — the Glass Reach slides past the bow.',
        sector_ash_marches:  'Through the Ash Marches. The war is long behind and long ahead.',
        sector_last_approach:'The last approach. The fleet gathers for the Door.'
      };
      let bannerSub;
      if (this._isJordFirstDeparture) bannerSub = 'Rixlor and his line leave Jord. The war crosses the spheres.';
      else if (STAGE_SUB[this.planetId]) bannerSub = STAGE_SUB[this.planetId];
      else if ((this.planetId || '').startsWith('deep_battle_')) bannerSub = 'A foe meets the fleet in the open void.';
      else bannerSub = 'The fleet runs on through the deep, world to world.';
      this.add.text(W/2, 90, bannerSub, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '16px', color: '#88c8c0', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(8);

      // Lower-third planet identity card (only shown once approach starts).
      this._planetCardBg = this.add.rectangle(W/2, H * 0.18, W * 0.6, 26, 0x000000, 0.5)
        .setDepth(7).setAlpha(0);
      this._planetCard = this.add.text(W/2, H * 0.18,
        '·  approaching  ·  ' + this.cinematic.name.toUpperCase() + '  ·  ' + this.cinematic.sphere + '  ·', {
          fontFamily: '"Courier New", monospace', fontSize: '14px',
          color: '#cfc7b8', letterSpacing: 1.5
        }).setOrigin(0.5).setDepth(8).setAlpha(0);
      this.tweens.add({ targets: [this._planetCard, this._planetCardBg], alpha: 1, duration: 1400, delay: 1500 });

      // v1.20.24: liftoff caption — when the departure ascent is active,
      // narrate the dirigible-lighters rising and the atmosphere thinning
      // to reveal the starfield, so the player registers the animation.
      if (this._isJordFirstDeparture || this.liftoffFromBiome) {
        const fromName = this._isJordFirstDeparture ? 'Jord' :
          (this.liftoffFromBiome ? this.liftoffFromBiome.charAt(0).toUpperCase() + this.liftoffFromBiome.slice(1) : 'the surface');
        // v1.21.14: a fitting line for the departure FROM the capital
        // (the gamma shuttle bearing Rixlor home), vs the generic ascent.
        const capText = (this.liftoffFromBiome === 'gorrhast')
          ? '↑ The gamma-class shuttle lifts from the Nail, climbing through Gorrhast\'s rust-red haze — the death-squad behind, Jord and the Tower ahead. ↑'
          : '↑ The troop-lighters rise from ' + fromName + ' — the atmosphere thins, the starfield opens, the fleet waits above. ↑';
        const liftCap = this.add.text(W/2, H * 0.30, capText, {
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '14px', color: '#a8d8e0', fontStyle: 'italic',
            backgroundColor: '#06080f', padding: { x: 8, y: 3 },
            align: 'center', wordWrap: { width: W * 0.8 }
          }).setOrigin(0.5).setDepth(9).setAlpha(0);
        this.tweens.add({ targets: liftCap, alpha: 1, duration: 1000, delay: 300 });
        // Fade the caption out as the ascent completes (~5s).
        this.tweens.add({ targets: liftCap, alpha: 0, duration: 1200, delay: 5200 });
      }

      // Subtitle band at the bottom — narration lines fade in over the
      // three.js sequence below. One slim backing strip behind the whole
      // narration band (lower-third subtitle convention).
      // v1.20.7: in deep-space battle cinematics, append a fleet
      // officer's spy warning if Rixlor has met merchants AND we
      // haven't yet surfaced this warning in space. One per run.
      let lines = this.cinematic.narrative;
      const isDeepBattleNarr = (this.planetId || '').startsWith('deep_battle_');
      if (isDeepBattleNarr &&
          global.RIXLOR && global.RIXLOR._metMerchant &&
          !global.RIXLOR._spelljammerSpyWarningSeen) {
        const officerLines = [
          "[ A communications officer steps to thy side, mid-engagement, with a folded slip. ]",
          "[ \"Hewer — a captured packet. The raiders' quartermaster carried it. They had thy ribs measured, thy left-handed habit logged. ]",
          "[ \"A merchant on the last planet was theirs. We don't know which. The cipher names a buckle, a ration, a charm. Thou mayest have one such on thy person now.\" ]",
          "[ The line opposite thee is not, then, surprised. They have been waiting with the gear thou bought against thee. ]"
        ];
        lines = lines.concat(officerLines);
        global.RIXLOR._spelljammerSpyWarningSeen = true;
      }
      const narrationH = lines.length * 24 + 16;
      const narrationCenterY = H * 0.74 + (lines.length * 24) / 2 - 12;
      this._narrationBg = this.add.rectangle(W/2, narrationCenterY,
        W * 0.84, narrationH, 0x000000, 0.55).setDepth(7).setAlpha(0);
      this.tweens.add({ targets: this._narrationBg, alpha: 1, duration: 1200, delay: 1500 });

      this._narrationObjs = [];
      let y = H * 0.74;
      lines.forEach((line, i) => {
        const t = this.add.text(W/2, y, line, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '15px', color: '#cfc7b8', fontStyle: 'italic',
          align: 'center', wordWrap: { width: W * 0.78 }
        }).setOrigin(0.5).setDepth(8).setAlpha(0);
        this._narrationObjs.push(t);
        y += 24;
      });

      // v1.21.0: GAMMA-CLASS SHUTTLE LANDING. When this is the Jord
      // homecoming (jord_return), overlay a winged shuttle descending to
      // the Tower of Gr'Valdh — a non-infringing "gamma-class" craft
      // evoking the tri-wing Lambda silhouette (a tall central fin and
      // two long swept wings that fold down on approach).
      if (this.planetId === 'jord_return') {
        this._drawGammaShuttle();
      }
    }

    // v1.21.0: a 2D gamma-class shuttle silhouette descending to a tower.
    _drawGammaShuttle() {
      const W = this.W, H = this.H;
      const towerX = W * 0.5, groundY = H * 0.93;

      // ── THE PLANET SURFACE (Jord) — a gently curved horizon so the
      // Tower sits ON the world, not floating against space. A very
      // large circle whose top cap shows as the curved ground line.
      const planet = this.add.graphics().setDepth(4);
      const pr = W * 1.7;                       // huge radius → gentle curve
      const pcy = groundY + pr - 26;            // center far below screen
      planet.fillStyle(0x2e3a2a, 1);            // land (Jord green-brown)
      planet.fillCircle(towerX, pcy, pr);
      // a thin lit rim along the horizon (dawn light catching the curve)
      planet.lineStyle(3, 0x6a8a6a, 0.5);
      planet.strokeCircle(towerX, pcy, pr);
      // surface mottling (faint fields/forests) just below the horizon
      planet.fillStyle(0x384632, 0.6);
      for (let i = 0; i < 14; i++) {
        const fx = W * (0.08 + 0.84 * (i / 13));
        const fy = groundY + 6 + (i % 3) * 7;
        planet.fillCircle(fx, fy, 5 + (i % 2) * 3);
      }

      // ── ATMOSPHERE — a haze band above the horizon the craft descends
      // through (stacked translucent rects = a soft gradient from the
      // black of space at top to a blue planetary haze at the ground).
      const atmo = this.add.graphics().setDepth(3);
      const bands = 10, bandH = (groundY - H * 0.18) / bands;
      for (let i = 0; i < bands; i++) {
        const a = 0.04 + 0.10 * (i / (bands - 1));   // denser nearer ground
        atmo.fillStyle(0x4a6a9a, a);
        atmo.fillRect(0, H * 0.18 + i * bandH, W, bandH + 1);
      }

      // ── the Tower of Gr'Valdh, standing ON the ground ──
      const t = this.add.graphics().setDepth(6);
      t.fillStyle(0x2a2230, 0.95);
      t.fillRect(towerX - 26, groundY - 120, 52, 120);          // shaft (base at groundY)
      t.fillStyle(0x3a3040, 0.95);
      t.fillRect(towerX - 34, groundY - 132, 68, 16);           // crenellated cap
      for (let i = -3; i <= 3; i++) t.fillRect(towerX + i * 10 - 3, groundY - 140, 6, 8);
      t.fillStyle(0x1a1420, 1);
      t.fillRect(towerX - 6, groundY - 40, 12, 40);             // gate
      // landing-beacon glow at the tower foot
      const beacon = this.add.circle(towerX, groundY - 4, 6, 0xffe080, 0.0).setDepth(6);
      this.tweens.add({ targets: beacon, fillAlpha: 0.6, radius: 12, duration: 800, yoyo: true, repeat: -1 });

      // ── the shuttle (container so it can descend + fold wings) ──
      const shuttle = this.add.container(towerX, H * 0.10).setDepth(9);
      const hull = this.add.graphics();
      const drawShuttle = (wingAngleDeg) => {
        hull.clear();
        hull.fillStyle(0xd8d8e0, 1);                              // central fin
        hull.beginPath();
        hull.moveTo(0, -46); hull.lineTo(6, -10); hull.lineTo(-6, -10); hull.closePath(); hull.fillPath();
        hull.fillStyle(0xc0c0cc, 1);                              // cockpit body
        hull.beginPath();
        hull.moveTo(-10, -12); hull.lineTo(10, -12); hull.lineTo(6, 24); hull.lineTo(-6, 24); hull.closePath(); hull.fillPath();
        hull.fillStyle(0x405068, 1);                              // window
        hull.fillRect(-4, 16, 8, 6);
        const rad = wingAngleDeg * Math.PI / 180, wlen = 52;
        hull.fillStyle(0xb0b0bc, 1);
        hull.beginPath();                                         // left wing
        hull.moveTo(-8, -8);
        hull.lineTo(-8 - Math.cos(rad) * wlen, -8 + Math.sin(rad) * wlen);
        hull.lineTo(-4 - Math.cos(rad) * wlen, -8 + Math.sin(rad) * wlen + 6);
        hull.lineTo(-4, 2); hull.closePath(); hull.fillPath();
        hull.beginPath();                                         // right wing
        hull.moveTo(8, -8);
        hull.lineTo(8 + Math.cos(rad) * wlen, -8 + Math.sin(rad) * wlen);
        hull.lineTo(4 + Math.cos(rad) * wlen, -8 + Math.sin(rad) * wlen + 6);
        hull.lineTo(4, 2); hull.closePath(); hull.fillPath();
        hull.lineStyle(1, 0x6a6a78, 0.8); hull.strokePath();
      };
      drawShuttle(18);
      shuttle.add(hull);
      shuttle.setScale(0.32);                  // FAR away (high in space) to start

      // re-entry glow: a halo behind the craft, brightest mid-descent
      // (atmospheric entry), fading as it slows near the ground.
      const reentry = this.add.ellipse(towerX, H * 0.10, 26, 14, 0xff8a44, 0.0).setDepth(8);

      // continuous descent: from high/small (space) to the tower (large).
      const wing = { a: 18 };
      this.tweens.add({ targets: wing, a: 78, duration: 4400, delay: 1400,
        ease: 'Sine.easeInOut', onUpdate: () => drawShuttle(wing.a) });
      this.tweens.add({ targets: shuttle, y: groundY - 150, scale: 0.9,
        duration: 5600, ease: 'Cubic.easeInOut',
        onComplete: () => {
          for (let i = 0; i < 10; i++) {                          // touchdown dust
            const ang = Math.PI + (i / 10) * Math.PI;
            const p = this.add.circle(towerX, groundY - 150, 3, 0xb0a890, 0.7).setDepth(8);
            this.tweens.add({ targets: p, x: towerX + Math.cos(ang) * 46,
              y: groundY - 150 + Math.abs(Math.sin(ang)) * 12, alpha: 0, duration: 750,
              onComplete: () => { try { p.destroy(); } catch (e) {} } });
          }
        }
      });
      // re-entry halo tracks the craft and flares through the atmosphere
      this.tweens.add({ targets: reentry, y: groundY - 150, duration: 5600, ease: 'Cubic.easeInOut' });
      this.tweens.add({ targets: reentry, scaleX: 1.6, scaleY: 1.6, duration: 5600, ease: 'Cubic.easeInOut' });
      this.tweens.add({ targets: reentry, fillAlpha: 0.7, duration: 1600, delay: 1200,
        yoyo: true, hold: 600, ease: 'Sine.easeInOut' });   // flare then cool

      const cap = this.add.text(W / 2, H * 0.30,
        'The gamma-class shuttle breaks atmosphere and folds its wings, descending to the Tower of Gr\'Valdh.', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '14px', color: '#a8d8e0', fontStyle: 'italic',
          backgroundColor: '#06080f', padding: { x: 8, y: 3 },
          align: 'center', wordWrap: { width: W * 0.8 }
        }).setOrigin(0.5).setDepth(10).setAlpha(0);
      this.tweens.add({ targets: cap, alpha: 1, duration: 1000, delay: 600 });
      this.tweens.add({ targets: cap, alpha: 0, duration: 1200, delay: 5200 });
    }

    _scheduleTimeline() {
      // Narration fades — staggered with the three-beat ship choreography.
      const lines = this._narrationObjs;
      lines.forEach((t, i) => {
        this.tweens.add({ targets: t, alpha: 1, duration: 700, delay: 2000 + i * 2300 });
      });

      // Ready to advance after the last line is on screen.
      this.time.delayedCall(2000 + lines.length * 2300 + 600, () => {
        this._prompt = this.add.text(this.W/2, this.H - 30,
          (this.cinematic.promptLanding || '— press SPACE to descend —') +
          '    ·    [B] Armory' +
          (this.cinematic.petBazaar ? '    ·    [P] ✦ Void Bazaar (buy/sell) ✦' : ''), {
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '14px', color: '#88c8c0', fontStyle: 'italic'
          }).setOrigin(0.5).setDepth(10);
        this.tweens.add({
          targets: this._prompt, alpha: { from: 1, to: 0.4 },
          duration: 1200, yoyo: true, repeat: -1
        });
        this._ready = true;
      });

      this._startTime = this.time.now;
    }

    // v1.20: roll a fresh armada from the doctrine. Weighted draw over
    // ship classes, fleet size from doctrine's sizeMin..sizeMax range.
    _rollFleetComposition(doctrineKey) {
      const doctrine = FLEET_DOCTRINES[doctrineKey] || FLEET_DOCTRINES.balanced;
      const weights = doctrine.weights || { frigate: 1, scout: 1, monitor: 1 };
      const totalW = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
      const sizeRange = doctrine.sizeMax - doctrine.sizeMin;
      const size = doctrine.sizeMin + Math.floor(Math.random() * (sizeRange + 1));
      const fleet = [];
      for (let i = 0; i < size; i++) {
        let r = Math.random() * totalW;
        for (const cls of Object.keys(weights)) {
          r -= weights[cls];
          if (r <= 0) { fleet.push(cls); break; }
        }
        if (fleet.length <= i) fleet.push('frigate'); // fallback
      }
      return fleet;
    }

    // v1.20: pick an approach angle. Options-list narrows the global
    // pool to planet-appropriate choices; if no options provided we
    // sample any of the 5 angles.
    _rollApproachAngle(options) {
      const pool = (options && options.length) ? options : Object.keys(APPROACH_ANGLES);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      return APPROACH_ANGLES[pick] || APPROACH_ANGLES.nominal;
    }

    // v1.20: build a procedural planet texture as a CanvasTexture.
    // Deterministic per planet key + per cinematic palette.
    //
    // The texture is 512×256 (2:1 equirectangular). We seed a small RNG
    // from a hash of planetKey so the same planet always looks the
    // same; cross-planet randomization happens via different keys.
    //
    // Rendering steps:
    //  1. Fill with ocean color (palette.oceanColor or derived).
    //  2. Generate noise field (value-noise-style, 4 octaves) — gives
    //     elevation 0..1 across the texture.
    //  3. Above sea threshold → continent. Tint by elevation band.
    //  4. Above snow threshold OR polar latitude → ice cap.
    //  5. Contour lines every 0.10 elevation step (darken slightly).
    //  6. Generate a second noise field for clouds; overlay as semi-
    //     transparent white wisps above elevation regardless.
    //
    // Returns a THREE.CanvasTexture.
    _buildPlanetTexture(planetKey, cinematic) {
      const T = global.THREE;
      const W = 512, H = 256;
      // Use a temporary canvas (not added to DOM).
      const cnv = document.createElement('canvas');
      cnv.width = W; cnv.height = H;
      const ctx = cnv.getContext('2d');

      // Seeded RNG (Mulberry32) from hashed planetKey.
      let s = 0;
      const seedStr = String(planetKey || 'vael');
      for (let i = 0; i < seedStr.length; i++) {
        s = ((s << 5) - s + seedStr.charCodeAt(i)) | 0;
      }
      s = s >>> 0;
      function rng() {
        s |= 0; s = (s + 0x6D2B79F5) | 0;
        let r = Math.imul(s ^ (s >>> 15), 1 | s);
        r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
        return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
      }

      // Generate octave-summed value noise grid. We build a low-res
      // grid then bilerp; sum 4 octaves at doubling frequency.
      function buildField(baseFreq) {
        const octaves = 4;
        const grid = new Float32Array(W * H);
        for (let o = 0; o < octaves; o++) {
          const freq = baseFreq * Math.pow(2, o);
          const amp = Math.pow(0.55, o);
          const gw = Math.max(2, Math.ceil(W * freq / 64));
          const gh = Math.max(2, Math.ceil(H * freq / 64));
          const lattice = new Float32Array(gw * gh);
          for (let i = 0; i < lattice.length; i++) lattice[i] = rng();
          for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
              // Map x,y → lattice space with toroidal wrap on x (sphere
              // longitude wraps); clamp on y (poles).
              const fx = (x / W) * gw;
              const fy = (y / H) * (gh - 1);
              const x0 = Math.floor(fx) % gw, x1 = (x0 + 1) % gw;
              const y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1);
              const tx = fx - Math.floor(fx), ty = fy - y0;
              // Smoothstep
              const sx = tx * tx * (3 - 2 * tx);
              const sy = ty * ty * (3 - 2 * ty);
              const v00 = lattice[y0 * gw + x0];
              const v10 = lattice[y0 * gw + x1];
              const v01 = lattice[y1 * gw + x0];
              const v11 = lattice[y1 * gw + x1];
              const a = v00 + (v10 - v00) * sx;
              const b = v01 + (v11 - v01) * sx;
              grid[y * W + x] += (a + (b - a) * sy) * amp;
            }
          }
        }
        // Normalize to 0..1
        let mn = Infinity, mx = -Infinity;
        for (let i = 0; i < grid.length; i++) {
          if (grid[i] < mn) mn = grid[i];
          if (grid[i] > mx) mx = grid[i];
        }
        const span = mx - mn || 1;
        for (let i = 0; i < grid.length; i++) grid[i] = (grid[i] - mn) / span;
        return grid;
      }

      const elev = buildField(1.0);
      const clouds = buildField(1.4);

      // Palette: derived from cinematic.planetColor + atmoColor.
      // Build a few base colors:
      const planetBase = cinematic.planetColor || 0x4a6a82;
      const atmoBase = cinematic.planetAtmoColor || 0x6080a0;
      function asRgb(hex) {
        return [(hex >> 16) & 0xff, (hex >> 8) & 0xff, hex & 0xff];
      }
      function mix(c1, c2, t) {
        return [
          Math.round(c1[0] + (c2[0] - c1[0]) * t),
          Math.round(c1[1] + (c2[1] - c1[1]) * t),
          Math.round(c1[2] + (c2[2] - c1[2]) * t)
        ];
      }
      const rgbPlanet = asRgb(planetBase);
      const rgbAtmo = asRgb(atmoBase);

      // v1.20.12: per-planet style detection. The planetKey carries
      // the biome (possibly prefixed with 'liftoff_'). Each style
      // tweaks sea level, cloud cover, palette, and adds biome-
      // specific features (fracture lines, pyroclastic bands, etc).
      const keyStr = String(planetKey || '').toLowerCase();
      let style = 'earthlike';
      if (keyStr.indexOf('vael') >= 0) style = 'vael';
      else if (keyStr.indexOf('yshan') >= 0) style = 'yshan';
      else if (keyStr.indexOf('mire') >= 0) style = 'mire';
      else if (keyStr.indexOf('asru') >= 0) style = 'asru';
      else if (keyStr.indexOf('cinder') >= 0) style = 'cinder';
      else if (keyStr.indexOf('lastdoor') >= 0) style = 'lastdoor';

      // Per-style overrides for the recipe knobs. Each style picks
      // its own sea level, cloud threshold, palette skew, and special-
      // feature flag.
      let seaLevel = 0.45;
      let snowLevel = 0.82;
      let cloudThresh = 0.62;
      let cloudColor = [240, 240, 245];
      let eqBandStrength = 0.18;
      let drawContours = true;
      let drawFractures = false;
      let drawPyroclastic = false;
      let drawLavaGlow = false;
      let oceanSuppressed = false;     // when true, "ocean" pixels become arid land
      // Land palette overrides
      let deepOcean = mix(rgbPlanet, [0, 0, 0], 0.55);
      let shallowOcean = rgbPlanet.slice();
      let coast = mix(rgbPlanet, rgbAtmo, 0.4);
      let lowland = mix(rgbAtmo, [110, 88, 55], 0.5);
      let highland = mix(lowland, [60, 50, 40], 0.4);
      let snow = [230, 235, 245];

      if (style === 'vael') {
        // Storm-coast: cloud-heavy, thicker over oceans. Ice caps
        // dampened (it's stormy, not cold). Coast palette pulled
        // toward kelp-shadow brown-green.
        cloudThresh = 0.48;
        eqBandStrength = 0.28;
        cloudColor = [220, 225, 235];
        snowLevel = 0.92;
        coast = mix(rgbPlanet, [90, 110, 90], 0.45);   // kelp-shadow
        lowland = [88, 100, 90];
        highland = [70, 78, 68];
      } else if (style === 'yshan') {
        // Sere plain: NO oceans (suppress), pale gold ground, faint
        // ice. Fracture-line geometry crosses the sphere at ~45°.
        oceanSuppressed = true;
        cloudThresh = 0.95;      // effectively no clouds
        eqBandStrength = 0.0;
        drawContours = false;     // panes-not-mountains aesthetic
        drawFractures = true;
        coast = [200, 184, 140];
        lowland = [216, 196, 152];
        highland = [180, 160, 116];
        snow = [240, 232, 210];
        snowLevel = 0.95;
      } else if (style === 'mire') {
        // Drowning world: ocean dominates (~80% water). Few small
        // continents. Perpetual cloud cover with spiral systems.
        seaLevel = 0.72;          // very high — most is sea
        cloudThresh = 0.50;
        eqBandStrength = 0.35;
        cloudColor = [200, 215, 220];
        deepOcean = [25, 50, 60];
        shallowOcean = [50, 90, 100];
        coast = [80, 110, 95];
        lowland = [70, 95, 75];
        highland = [60, 75, 65];
      } else if (style === 'asru') {
        // Pyroclastic caldera: no blue oceans. Ground is dark red-
        // orange. Pyroclastic horizontal banding. Lava-line glow
        // in deep crevasses.
        oceanSuppressed = true;
        cloudThresh = 0.72;
        cloudColor = [180, 140, 120];     // ash clouds
        eqBandStrength = 0.10;
        drawContours = false;
        drawPyroclastic = true;
        drawLavaGlow = true;
        coast = [120, 60, 40];
        lowland = [100, 50, 30];
        highland = [80, 40, 25];
        snow = [190, 130, 100];           // pale ash on peaks
        snowLevel = 0.93;
      } else if (style === 'cinder') {
        // Cinder Ladder: ashen grey-brown, dim, no oceans. Like
        // a burnt-out asru — colder, lower contrast.
        oceanSuppressed = true;
        cloudThresh = 0.78;
        cloudColor = [140, 130, 125];
        eqBandStrength = 0.06;
        drawContours = false;
        coast = [85, 75, 65];
        lowland = [95, 82, 70];
        highland = [70, 60, 52];
        snow = [165, 155, 145];
        snowLevel = 0.95;
      } else if (style === 'lastdoor') {
        // Pre-gate world. Cold indigo, almost no terrain detail.
        oceanSuppressed = true;
        cloudThresh = 0.90;
        eqBandStrength = 0.0;
        drawContours = false;
        coast = [50, 50, 80];
        lowland = [60, 60, 90];
        highland = [40, 40, 70];
      }
      // (earthlike default keeps the v1.20 recipe unchanged.)

      // Render pass: per pixel, compute elevation + latitude factor + clouds.
      const img = ctx.createImageData(W, H);
      const data = img.data;
      for (let y = 0; y < H; y++) {
        // Latitude factor: 1.0 at poles, 0.0 at equator.
        const latFactor = Math.abs((y / H) * 2 - 1);
        const polarBias = Math.pow(latFactor, 3) * 0.20;  // pushes high lats colder
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          const e = elev[i];
          const cloud = clouds[i];
          let col;
          if (e < seaLevel && !oceanSuppressed) {
            // Ocean. Depth: deeper farther below sea level.
            const depth = (seaLevel - e) / seaLevel;  // 0..1
            col = mix(shallowOcean, deepOcean, depth * 0.8);
          } else {
            // Land. When ocean is suppressed, "underwater" elevations
            // are just lower land (arid valleys).
            const effE = oceanSuppressed ? (e * 0.6 + 0.4) : e;
            const landE = (effE - seaLevel) / (1 - seaLevel);  // 0..1
            if (landE + polarBias > (snowLevel - seaLevel) / (1 - seaLevel)) {
              col = snow.slice();
            } else if (landE < 0.05) {
              col = coast.slice();
            } else if (landE < 0.5) {
              col = mix(coast, lowland, landE * 2);
            } else {
              col = mix(lowland, highland, (landE - 0.5) * 2);
            }
          }
          // Contour lines: every 0.10 elevation step. Darken pixel if
          // elevation is within 0.005 of a step boundary AND on land.
          if (drawContours && e >= seaLevel) {
            const r = Math.abs((e * 10) - Math.round(e * 10));
            if (r < 0.05) {
              col = mix(col, [0, 0, 0], 0.20);
            }
          }
          // v1.20.12: Yshan fracture lines — long diagonal "panes" that
          // crisscross the sphere. Two diagonals at ±45°. Faint white
          // edges along each fracture's lattice.
          if (drawFractures) {
            const u = x / W, v = y / H;
            // Diagonal 1: u + v
            const d1 = ((u + v) * 7) % 1;
            // Diagonal 2: u - v
            const d2 = ((u - v + 1) * 5) % 1;
            if (d1 < 0.015 || d2 < 0.015) {
              col = mix(col, [255, 245, 220], 0.45);
            }
          }
          // v1.20.12: Asru pyroclastic banding — faint horizontal red
          // stripes at ~12 latitudes, fading toward poles.
          if (drawPyroclastic) {
            const band = Math.abs(Math.sin(y * 0.18));
            if (band > 0.92) {
              col = mix(col, [180, 60, 30], 0.30 * (1 - latFactor));
            }
          }
          // v1.20.12: Asru lava-line glow — in the deepest crevasses
          // (lowest elevations), inject a hot emissive color hint.
          if (drawLavaGlow && e < 0.18) {
            const glow = (0.18 - e) / 0.18;
            col = mix(col, [250, 140, 40], glow * 0.55);
          }
          // Cloud overlay: wispy white above coverage threshold.
          if (cloud > cloudThresh) {
            const cloudAlpha = (cloud - cloudThresh) / (1 - cloudThresh);
            col = mix(col, cloudColor, cloudAlpha * 0.55);
          }
          // Equator-band cloud thickening (real planets have ITCZ).
          const eqBand = Math.exp(-Math.pow((y / H) - 0.5, 2) * 80);
          if (eqBandStrength > 0 && cloud > 0.5 && eqBand > 0.5) {
            col = mix(col, cloudColor, eqBandStrength);
          }
          const off = i * 4;
          data[off + 0] = col[0];
          data[off + 1] = col[1];
          data[off + 2] = col[2];
          data[off + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      const tex = new T.CanvasTexture(cnv);
      tex.wrapS = T.RepeatWrapping;
      tex.wrapT = T.ClampToEdgeWrapping;
      if (T.SRGBColorSpace !== undefined) tex.colorSpace = T.SRGBColorSpace;
      return tex;
    }

    _update3D(time, delta) {
      if (!this._scene3) return;
      const t = (time - this._startTime) / 1000;   // seconds since create()

      // v1.21.26: the void-bazaar ship turns slowly, its rings counter-spin.
      if (this._bazaarShip) {
        this._bazaarShip.rotation.y += 0.004;
        this._bazaarShip.rotation.z = Math.sin(t * 0.3) * 0.08;
      }

      // v1.20: Jord backdrop recede — first 4 seconds of the jord_first
      // departure cinematic. The home world falls away beneath the
      // ship; opacity fades; sphere shrinks via position-distance
      // increase. After 4s the sphere is invisible and we proceed
      // with the normal approach animation toward the destination.
      if (this._jordBackdrop) {
        const u = Math.min(1, t / 4);          // 0..1 over first 4s
        // Recede: move farther below and behind.
        this._jordBackdrop.position.set(0, -55 - u * 30, 25 + u * 25);
        this._jordBackdrop.rotation.y = -u * 0.4;     // slow turn
        // Fade out: opacity supported only if we set transparent.
        // MeshStandardMaterial accepts transparent + opacity.
        if (!this._jordBackdrop.material.transparent) {
          this._jordBackdrop.material.transparent = true;
        }
        this._jordBackdrop.material.opacity = Math.max(0, 1 - u);
        if (this._jordAtmo) {
          this._jordAtmo.position.copy(this._jordBackdrop.position);
          this._jordAtmo.material.opacity = Math.max(0, 0.30 * (1 - u));
        }
        // Camera looks back briefly at t=0.5..2 then returns forward.
        const lookBack = Math.sin(Math.PI * Math.min(1, t / 4));
        this._camera.rotation.x = -lookBack * 0.35;     // tip down to see Jord
        // Remove backdrop when fully faded to save render time.
        if (u >= 1 && !this._jordBackdrop.userData._removed) {
          this._jordBackdrop.userData._removed = true;
          this._scene3.remove(this._jordBackdrop);
          if (this._jordAtmo) this._scene3.remove(this._jordAtmo);
          // Reset camera pitch.
          this._camera.rotation.x = 0;
        }
      }

      // Beat 1 (0–4s): camera drifts forward slowly. Stars wheel.
      // Beat 2 (4–10s): flagship + armada slide past the camera on the right.
      // Beat 3 (10s+): lighters detach from flagship and descend toward planet.

      // Camera slow forward drift, with subtle bob
      this._camera.position.z = 28 - Math.min(t * 0.7, 18);
      this._camera.position.y = 4 + Math.sin(t * 0.4) * 0.4;

      // Star points slowly wheel — gives the void some motion.
      if (this._stars) this._stars.rotation.y = t * 0.005;

      // v1.20.22: zodiac slowly wheels (the burning signs turn).
      if (this._zodiacGroup) {
        this._zodiacGroup.rotation.y = t * 0.012;
        for (const sign of this._zodiacGroup.children) {
          if (sign.userData && sign.userData.spin) {
            sign.rotation.z = Math.sin(t * 0.2 + sign.userData.spin * 100) * 0.05;
          }
        }
      }
      // v1.20.22: far menacing fleet drifts laterally at great distance,
      // never approaching (this is a transit, not a battle).
      if (this._farFleet) {
        for (const sh of this._farFleet) {
          const ph = (sh.userData && sh.userData.driftPhase) || 0;
          sh.position.x += Math.sin(t * 0.05 + ph) * 0.04;
          sh.position.z = sh.position.z + Math.sin(t * 0.03 + ph) * 0.02;
          sh.rotation.y += 0.0004;
        }
      }

      // Planet grows + slowly rotates as we approach.
      if (this._planet) {
        this._planet.rotation.y = t * 0.05;
        if (this._atmo) this._atmo.rotation.y = t * 0.05;
        // Bring it onscreen-right and forward over time.
        const k = Math.min(1, t / 22);
        this._planet.position.z = -180 + k * 90;
        if (this._atmo) this._atmo.position.z = this._planet.position.z;
      }

      // Flagship: beats 1 → 2 = drift past camera on the centerline-right.
      // v1.20.1: at t=10s the flagship HALTS at orbital station. It
      // stops sliding forward; the lighters detach from here and drop
      // toward the planet's surface. Prevents the canonical bug where
      // the mothership flies into the planet.
      if (this._flagship) {
        const flagT = Math.max(0, t - 3);
        const HALT_T = 10;       // seconds after scene start
        const HALT_DIST = 60 - (HALT_T - 3) * 4.5;   // z at HALT_T (= 28.5)
        if (flagT < HALT_T - 3) {
          this._flagship.position.z = 60 - flagT * 4.5;
          this._flagship.position.x = 0 + flagT * 0.6;
        } else {
          // After halt: ease slightly to a full stop and add gentle bob.
          const haltU = Math.min(1, (t - HALT_T) / 2);
          // Cosine-ease from current z toward HALT_DIST (already at it,
          // but explicit so the math is clear). Add station-keeping bob.
          this._flagship.position.z = HALT_DIST + Math.sin(t * 0.6) * 0.4;
          this._flagship.position.x = 0 + (HALT_T - 3) * 0.6 + Math.sin(t * 0.4) * 0.2;
          // Subtle hover-yaw to signal "engines reversed for station".
          this._flagship.rotation.y = Math.PI + haltU * 0.06;
        }
        // v1.20.15: hit recoil applied to flagship roll
        const decF = Math.pow(0.92, (delta || 16) / 16.67);
        if (this._flagship.userData.recoilZ) {
          this._flagship.rotation.z = Math.sin(t * 0.3) * 0.04 + this._flagship.userData.recoilZ;
          this._flagship.userData.recoilZ *= decF;
          if (Math.abs(this._flagship.userData.recoilZ) < 0.005) this._flagship.userData.recoilZ = 0;
        } else {
          this._flagship.rotation.z = Math.sin(t * 0.3) * 0.04;
        }
        if (this._flagship.userData.recoilX) {
          this._flagship.rotation.x = this._flagship.userData.recoilX;
          this._flagship.userData.recoilX *= decF;
          if (Math.abs(this._flagship.userData.recoilX) < 0.005) this._flagship.userData.recoilX = 0;
        }
        // Rotor spin
        const rotors = this._flagship.userData.rotors;
        if (rotors) rotors.forEach(r => { r.rotation.x = t * 4; });
        // Lamp flicker (alpha tween, CRASH-002 safe)
        if (this._flagship.userData.lamp) {
          this._flagship.userData.lamp.material.opacity = 0.85 + Math.sin(t * 5) * 0.12;
        }
        // v1.20.15: main sail wobble (catching void-wind).
        const sail = this._flagship.userData.mainSail;
        if (sail) {
          sail.rotation.y = Math.sin(t * 0.5) * 0.20;       // gentle luff
          sail.rotation.z = Math.sin(t * 0.8) * 0.05;       // tilt
        }
        // Banner sway in lock-step with sail
        const banner = this._flagship.userData.banner;
        if (banner) {
          banner.rotation.y = Math.sin(t * 0.5) * 0.20;
          banner.rotation.z = Math.sin(t * 0.8) * 0.05 + Math.sin(t * 2.2) * 0.06;
        }
        // Crew patrol — each figure walks back and forth along its
        // local x, out of sync with the others (phase offset baked in).
        const crew = this._flagship.userData.crew;
        if (crew) {
          for (const fig of crew) {
            const phase = (fig.userData && fig.userData.phase) || 0;
            const startX = (fig.userData && fig.userData.startX) || 0;
            fig.position.x = startX + Math.sin(t * 0.7 + phase) * 1.2;
            // Slight bob for walking gait
            fig.position.y = 1.2 + Math.abs(Math.sin(t * 4 + phase)) * 0.05;
          }
        }
        // Smoke puffs rising from funnel — each puff has an "age" that
        // cycles 0..4 seconds. As it ages, it rises higher, drifts aft,
        // expands, and fades.
        const puffs = this._flagship.userData.smokePuffs;
        if (puffs) {
          for (const puff of puffs) {
            puff.userData.age += (delta || 16) / 1000;
            if (puff.userData.age > 4) puff.userData.age -= 4;
            const u = puff.userData.age / 4;       // 0..1
            // Rise from y=5.7 to y=10, drift aft (-x by 3), expand
            puff.position.x = -1 - u * 3.0;
            puff.position.y = 5.7 + u * 4.0;
            puff.position.z = Math.sin(puff.userData.idx + t * 0.3) * 0.3;
            const s = 1.0 + u * 1.8;
            puff.scale.set(s, s, s);
            // Fade in fast, then fade out
            const alpha = u < 0.15 ? (u / 0.15) * 0.55 : (1 - (u - 0.15) / 0.85) * 0.55;
            if (puff.material) puff.material.opacity = Math.max(0, alpha);
          }
        }
      }

      // Escorts: same direction, varying speeds. v1.20.1: halt at
      // orbital station like the flagship — each escort eases to a
      // flanking position relative to the flagship at HALT_T.
      this._escorts.forEach((s, i) => {
        const esT = Math.max(0, t - 3 - i * 0.4);
        if (t < 10) {
          s.position.z -= delta * 0.001 * (3 + (i % 3));     // delta is ms
          s.position.x += delta * 0.001 * 0.4 * ((i % 2) ? 1 : -1);
        } else {
          // Halt + station-keep with small bob.
          const flank = ((i % 2) ? 1 : -1) * (4 + (i % 3));
          // Ease toward flank position relative to flagship.
          const tx = (this._flagship ? this._flagship.position.x : 0) + flank;
          const ty = (this._flagship ? this._flagship.position.y : 0) + (i % 2 ? 1 : -1);
          const tz = (this._flagship ? this._flagship.position.z : 0) + 4 + (i % 3) * 2;
          s.position.x += (tx - s.position.x) * 0.04 * (delta / 16.67);
          s.position.y += (ty - s.position.y) * 0.04 * (delta / 16.67);
          s.position.z += (tz - s.position.z) * 0.04 * (delta / 16.67);
        }
        // v1.20.15: hit recoil — when struck, rotation gets a kick
        // that decays over ~0.5 seconds.
        const dec = Math.pow(0.92, (delta || 16) / 16.67);
        if (s.userData.recoilZ) {
          s.rotation.z = Math.sin((t + i) * 0.4) * 0.05 + s.userData.recoilZ;
          s.userData.recoilZ *= dec;
          if (Math.abs(s.userData.recoilZ) < 0.005) s.userData.recoilZ = 0;
        } else {
          s.rotation.z = Math.sin((t + i) * 0.4) * 0.05;
        }
        if (s.userData.recoilX) {
          s.rotation.x = s.userData.recoilX;
          s.userData.recoilX *= dec;
          if (Math.abs(s.userData.recoilX) < 0.005) s.userData.recoilX = 0;
        }
      });

      // v1.12: allies move from their off-screen start to formation
      // position over the first few seconds. They merge BEFORE the
      // descent (lighters detach at t=10s; allies should be in place
      // well before that — userData.allyArriveTime is in ms).
      if (this._allies && this._allies.length) {
        this._allies.forEach((s) => {
          const arrive = (s.userData.allyArriveTime || 2500) / 1000;
          const u = Math.min(1, t / arrive);
          // Smoothstep ease toward formation target.
          const e = u * u * (3 - 2 * u);
          if (s.userData.allyTarget) {
            const tgt = s.userData.allyTarget;
            s.position.x = s.position.x * (1 - 0.04 * (delta / 16.67)) + tgt.x * 0.04 * (delta / 16.67);
            s.position.y = s.position.y * (1 - 0.04 * (delta / 16.67)) + tgt.y * 0.04 * (delta / 16.67);
            s.position.z = s.position.z * (1 - 0.04 * (delta / 16.67)) + tgt.z * 0.04 * (delta / 16.67);
          }
          // Then drift with the formation.
          s.position.z -= delta * 0.001 * 2.5;
          s.rotation.z = Math.sin((t + 1) * 0.4) * 0.05;
        });
      }

      // v1.12: enemy fleet strafe + laser exchange. Enemies cross the
      // armada path on a slow diagonal; on each laserBeat (ms since
      // _startTime), fire a tracer line for ~250ms.
      if (this._enemyShips && this._enemyShips.length) {
        this._enemyShips.forEach((s, i) => {
          s.position.z -= delta * 0.001 * 1.2;
          s.position.x += delta * 0.001 * ((i % 2 ? -1 : 1) * 0.8);
          // v1.20.15: hit recoil on enemy ships
          const decE = Math.pow(0.92, (delta || 16) / 16.67);
          if (s.userData.recoilZ) {
            s.rotation.z = Math.sin((t + i * 0.7) * 0.6) * 0.10 + s.userData.recoilZ;
            s.userData.recoilZ *= decE;
            if (Math.abs(s.userData.recoilZ) < 0.005) s.userData.recoilZ = 0;
          } else {
            s.rotation.z = Math.sin((t + i * 0.7) * 0.6) * 0.10;
          }
          if (s.userData.recoilX) {
            s.rotation.x = s.userData.recoilX;
            s.userData.recoilX *= decE;
            if (Math.abs(s.userData.recoilX) < 0.005) s.userData.recoilX = 0;
          }
        });
        // Fire laser tracers on schedule.
        const elapsedMs = (time - this._startTime);
        if (this._laserBeats && this._laserBeats.length && this._laserBeats[0] <= elapsedMs) {
          // Pop the next beat from the queue and add a laser tracer.
          this._laserBeats.shift();
          this._fireLaser(time);
        }
        // Decay active laser tracers.
        if (this._laserActive && this._laserActive.length) {
          this._laserActive = this._laserActive.filter(L => {
            const age = (time - L.startedAt) / 600;       // v1.20.12: 600ms
            if (age >= 1) {
              try { L.line.destroy && L.line.destroy(); } catch (e) {}
              try { L.glow && L.glow.destroy && L.glow.destroy(); } catch (e) {}
              try { L.flash && L.flash.destroy && L.flash.destroy(); } catch (e) {}
              // v1.20.14: clean up impact effects too.
              try { L.impact && L.impact.destroy && L.impact.destroy(); } catch (e) {}
              try { L.impactRing && L.impactRing.destroy && L.impactRing.destroy(); } catch (e) {}
              if (L.sparks) {
                for (const sp of L.sparks) {
                  try { sp.destroy && sp.destroy(); } catch (e) {}
                }
              }
              return false;
            }
            const alpha = 1 - age;
            if (L.line.setAlpha) L.line.setAlpha(alpha);
            if (L.glow && L.glow.setAlpha) L.glow.setAlpha(0.35 * alpha);
            if (L.flash && L.flash.setAlpha) {
              L.flash.setAlpha(Math.max(0, 0.9 - age * 3));
            }
            // v1.20.14: impact ring expands and fades
            if (L.impactRing) {
              const ringRadius = 4 + age * 28;
              try { L.impactRing.setRadius && L.impactRing.setRadius(ringRadius); } catch (e) {}
              if (L.impactRing.setAlpha) L.impactRing.setAlpha(Math.max(0, 1 - age * 1.6));
            }
            // Impact dot — fades fast
            if (L.impact && L.impact.setAlpha) {
              L.impact.setAlpha(Math.max(0, 1 - age * 2.5));
            }
            // Sparks — fly outward, fade with age
            if (L.sparks) {
              const sparkAlpha = Math.max(0, 0.95 - age * 1.4);
              for (const sp of L.sparks) {
                if (sp.userData && sp.userData.vx !== undefined) {
                  // Convert velocity to displacement: 600ms total life,
                  // so each frame nudges by vx * (frame_dt / 600).
                  // We approximate with age-based interpolation.
                  sp.x += sp.userData.vx * 0.016;
                  sp.y += sp.userData.vy * 0.016 + age * 0.5;  // slight gravity
                }
                if (sp.setAlpha) sp.setAlpha(sparkAlpha);
              }
            }
            return true;
          });
        }
      }

      // Lighters: cling to flagship until beat 3, then detach + descend.
      // v1.20.9: in jord_first cinematic, lighters BEGIN at Jord's surface
      // (jordAscending=true) and rise over 0-5s to dock with the
      // flagship. After ascent completes, attached=true and the rest of
      // the cinematic plays normally.
      this._lighters.forEach((lt, i) => {
        if (lt.userData.jordAscending) {
          // Ascent phase: lerp from start position to flagship dock.
          const ascentDuration = 5.0 + i * 0.3;   // staggered arrivals
          const u = Math.min(1, t / ascentDuration);
          // Ease-in (slow start, fast finish) — atmospheric drag illusion.
          const eased = u * u;
          const dockX = this._flagship.position.x + (i - 1.5) * 2.2;
          const dockY = this._flagship.position.y - 1.2;
          const dockZ = this._flagship.position.z;
          lt.position.x = lt.userData.ascentStartX + (dockX - lt.userData.ascentStartX) * eased;
          lt.position.y = lt.userData.ascentStartY + (dockY - lt.userData.ascentStartY) * eased;
          lt.position.z = lt.userData.ascentStartZ + (dockZ - lt.userData.ascentStartZ) * eased;
          // Visible roll as the lighter climbs atmosphere
          lt.rotation.z = Math.sin(t * 2 + i) * 0.15 * (1 - eased);
          if (u >= 1) {
            lt.userData.jordAscending = false;
            lt.userData.attached = true;
          }
          return; // skip the rest of the per-lighter logic this frame
        }
        if (lt.userData.attached) {
          lt.position.x = this._flagship.position.x + (i - 1.5) * 2.2;
          lt.position.y = this._flagship.position.y - 1.2;
          lt.position.z = this._flagship.position.z;
          if (t > 10 + i * 0.5) {
            lt.userData.attached = false;
            lt.userData.detachAt = t;
            // Refresh descent target to point at the planet's CURRENT
            // position (planet has been approaching during the cinematic).
            if (this._planet) {
              lt.userData.descentTarget = new global.THREE.Vector3(
                this._planet.position.x + (i - 1.5) * 3,
                this._planet.position.y + 4,         // arrive above surface
                this._planet.position.z + 22         // near surface, this-side
              );
            }
          }
        } else {
          // Ease toward descentTarget over ~10s, balloon bag inflating.
          const u = Math.min(1, (t - lt.userData.detachAt) / 10);
          lt.position.x += (lt.userData.descentTarget.x - lt.position.x) * 0.04 * (delta / 16.67);
          lt.position.y += (lt.userData.descentTarget.y - lt.position.y) * 0.025 * (delta / 16.67);
          lt.position.z += (lt.userData.descentTarget.z - lt.position.z) * 0.04 * (delta / 16.67);
          lt.rotation.z = Math.sin((t + i) * 1.2) * 0.10;     // sway
          // Inflate the hot-air bag
          if (lt.userData.bag) {
            const s = 1 + u * 0.6;
            lt.userData.bag.scale.set(s, 1 + u * 0.4, s);
          }
          // Flame flicker (scale only — no setColor in update)
          if (lt.userData.flame) {
            const f = 0.9 + Math.sin(t * 9 + i) * 0.2 + u * 0.6;
            lt.userData.flame.scale.set(f, f, f);
            if (lt.userData.flameLight) lt.userData.flameLight.intensity = 1.0 + Math.sin(t * 9 + i) * 0.5 + u;
          }
        }
      });

      this._renderer.render(this._scene3, this._camera);
    }

    _proceed() {
      this.cameras.main.fade(900, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this._cleanupThree();
        const data = Object.assign({}, this.nextSceneData);
        if (this.playerState) data.playerState = this.playerState;
        this.scene.start(this.nextScene, data);
      });
    }

    // ─── v1.14: HAMMER-FORGE ARMORY ───────────────────────────────────────
    // Between-planets shop. The armorer on board the Hammer-Forge stocks
    // gear matched to the upcoming planet's battle doctrine. Player taps
    // a-e to buy; ESC closes the shop. Items go straight into
    // RIXLOR.inventory so they're available on landing.
    //
    // Inventory varies by planetId because each plane has a different
    // threat profile:
    //   vael    — cold/storm-coast — oilskin & salt-honed gear (defensive)
    //   yshan   — glass-plain — obsidian & focus (precision)
    //   mire    — drowning — coral & antidote (durability + poison)
    //   asru    — pyre-wind — sun-iron & heal_potion (heat/burst)
    //   cinder  — mercenary — premium (gold flows through here)
    //   lastdoor — outermost — best of the best
    //
    // Prices scale with target plane: the late-game shop has expensive
    // top-tier gear (hinge_sword) that requires accumulated money. The
    // player who skipped pickups in earlier scenes can't afford it.
    _armoryStockFor(planet) {
      const STOCK = {
        vael: [
          { kind: 'salt_spear',      label: 'salt-honed spear',     priceGp: 30 },
          { kind: 'oilskin_cuirass', label: 'oilskin cuirass',      priceGp: 35 },
          { kind: 'heal_potion',     label: 'heal potion',          priceGp: 8  },
          { kind: 'scroll_ward',     label: 'ward-scroll',          priceGp: 12 },
          { kind: 'tripe_ration',    label: 'tripe ration ×3',      priceGp: 5, qty: 3 }
        ],
        yshan: [
          { kind: 'obsidian_edge',   label: 'obsidian-edged dagger', priceGp: 55 },
          { kind: 'glass_panoply',   label: 'glass panoply',        priceGp: 65 },
          { kind: 'focus_stone',     label: 'focus stone',          priceGp: 20 },
          { kind: 'heal_potion',     label: 'heal potion',          priceGp: 10 },
          { kind: 'antidote_herb',   label: 'antidote (3)',         priceGp: 12, qty: 3 }
        ],
        mire: [
          { kind: 'coral_trident',   label: 'coral trident',        priceGp: 70 },
          { kind: 'barnacle_helm',   label: 'barnacle helm',        priceGp: 45 },
          { kind: 'cure_potion',     label: 'cure potion (2)',      priceGp: 28, qty: 2 },
          { kind: 'antidote_herb',   label: 'antidote (4)',         priceGp: 16, qty: 4 },
          { kind: 'tripe_ration',    label: 'tripe ration ×3',      priceGp: 5,  qty: 3 }
        ],
        asru: [
          { kind: 'pyre_blade',      label: 'pyre-wind blade',      priceGp: 95 },
          { kind: 'sun_iron_buckler',label: 'sun-iron buckler',     priceGp: 75 },
          { kind: 'heal_potion',     label: 'heal potion (3)',      priceGp: 24, qty: 3 },
          { kind: 'scroll_ward',     label: 'ward-scroll',          priceGp: 18 },
          { kind: 'ration',          label: 'rations ×5',           priceGp: 10, qty: 5 }
        ],
        cinder: [
          { kind: 'pyre_blade',      label: 'pyre-wind blade',      priceGp: 95 },
          { kind: 'sun_iron_buckler',label: 'sun-iron buckler',     priceGp: 75 },
          { kind: 'hinge_sword',     label: 'hinge-key sword',      priceGp: 180 },
          { kind: 'wraith_mail',     label: 'wraith-mail hauberk',  priceGp: 165 },
          { kind: 'heal_potion',     label: 'heal potion (5)',      priceGp: 38, qty: 5 }
        ],
        lastdoor: [
          { kind: 'hinge_sword',     label: 'hinge-key sword',      priceGp: 180 },
          { kind: 'wraith_mail',     label: 'wraith-mail hauberk',  priceGp: 165 },
          { kind: 'heal_potion',     label: 'heal potion (5)',      priceGp: 35, qty: 5 },
          { kind: 'scroll_ward',     label: 'ward-scroll (3)',      priceGp: 50, qty: 3 },
          { kind: 'focus_stone',     label: 'focus stone',          priceGp: 22 }
        ]
      };
      return STOCK[planet] || STOCK.vael;
    }

    _openArmory() {
      if (this._armoryOpen) return;
      this._armoryOpen = true;
      const stock = this._armoryStockFor(this.planetId);
      this._armoryStock = stock;

      const W = this.W, H = this.H;
      const cardW = Math.min(720, W - 80);
      const cardH = Math.min(440, H - 80);
      const cx = W / 2, cy = H / 2;

      this._armoryUI = [];
      // Dimmer
      this._armoryUI.push(this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.86)
        .setScrollFactor(0).setDepth(9050));
      // Panel
      this._armoryUI.push(this.add.rectangle(cx, cy, cardW, cardH, 0x1a140e, 0.97)
        .setScrollFactor(0).setDepth(9051)
        .setStrokeStyle(2, 0xb8893c, 1));
      // Title
      this._armoryUI.push(this.add.text(cx, cy - cardH/2 + 28,
        '⚒  HAMMER-FORGE ARMORY  ·  bound for ' + (this.cinematic.name || 'next plane'),
        {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '20px', color: '#b8893c', fontStyle: 'italic'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(9052));
      // Purse readout
      const purseLine = global.MONEY ? global.MONEY.statusLine() : '(no purse)';
      this._armoryPurseLabel = this.add.text(cx, cy - cardH/2 + 56,
        'Thy purse: ' + purseLine, {
          fontFamily: '"Courier New", monospace',
          fontSize: '13px', color: '#d8c9a7'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(9052);
      this._armoryUI.push(this._armoryPurseLabel);
      // Stock listing
      const startY = cy - cardH/2 + 96;
      stock.forEach((item, i) => {
        const letter = String.fromCharCode(97 + i);
        const qtyTag = item.qty && item.qty > 1 ? ' ×' + item.qty : '';
        const line = '  ' + letter + ')  ' +
                     item.label.padEnd(28, ' ') +
                     '   ' + item.priceGp + ' gp';
        const t = this.add.text(cx - cardW/2 + 40, startY + i * 28, line, {
          fontFamily: '"Courier New", monospace',
          fontSize: '15px', color: '#d8c9a7'
        }).setScrollFactor(0).setDepth(9052);
        this._armoryUI.push(t);
      });
      // Footer
      this._armoryUI.push(this.add.text(cx, cy + cardH/2 - 26,
        '— [a–e] to buy   ·   [Backspace] (or Esc) to close —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '13px', color: '#6a5a44', fontStyle: 'italic'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(9052));
    }

    _buyArmoryItem(idx) {
      if (!this._armoryStock) return;
      const item = this._armoryStock[idx];
      if (!item) return;
      const priceCp = item.priceGp * 100;
      if (!global.MONEY || !global.MONEY.pay({ cp: priceCp })) {
        // Insufficient — flash the purse label.
        if (this._armoryPurseLabel) {
          this._armoryPurseLabel.setText('Thou hast not the coin. Try a cheaper kit.');
          this.time.delayedCall(1200, () => {
            if (this._armoryPurseLabel) {
              this._armoryPurseLabel.setText('Thy purse: ' +
                (global.MONEY ? global.MONEY.statusLine() : '(no purse)'));
            }
          });
        }
        return;
      }
      // Add to RIXLOR.inventory directly. Quantity expands as count.
      if (!global.RIXLOR.inventory) global.RIXLOR.inventory = [];
      const qty = item.qty || 1;
      // Find an existing stack of the same kind (most equipment is now
      // stackable per v1.10).
      const existing = global.RIXLOR.inventory.find(it => it.kind === item.kind);
      if (existing) {
        existing.count = (existing.count || 1) + qty;
      } else {
        global.RIXLOR.inventory.push({ kind: item.kind, count: qty });
      }
      // Refresh the purse line.
      if (this._armoryPurseLabel) {
        this._armoryPurseLabel.setText('Bought ' + item.label + '. Thy purse: ' +
          (global.MONEY ? global.MONEY.statusLine() : '(no purse)'));
      }
      if (global.SFX) global.SFX.click && global.SFX.click();
    }

    _closeArmory() {
      if (!this._armoryOpen) return;
      this._armoryOpen = false;
      (this._armoryUI || []).forEach(o => o && o.destroy());
      this._armoryUI = null;
      this._armoryPurseLabel = null;
      this._armoryStock = null;
    }
    // ─── end armory ──────────────────────────────────────────────────────

    // ════ v1.21.26: THE VOID BAZAAR ══════════════════════════════════════
    _openPetBazaar() {
      if (this._bazaarOpen || !this.cinematic.petBazaar) return;
      ensureVoidAbilities();
      this._bazaarOpen = true;
      if (this._bazaarMode !== 'sell') this._bazaarMode = 'buy';
      this._renderBazaar();
    }

    // v1.21.32: one renderer for both BUY (rare beasts, 40% price) and
    // SELL (the player's carried goods) modes, toggled by [S]/[B].
    _renderBazaar() {
      (this._bazaarUI || []).forEach(o => o && o.destroy());
      this._bazaarUI = [];
      this._bazaarSellRows = null;
      const W = this.scale.width, H = this.scale.height;
      const cardW = Math.min(720, W - 80), cardH = Math.min(520, H - 60);
      const cx = W / 2, cy = H / 2;
      const top = cy - cardH / 2;
      this._bazaarUI.push(this.add.rectangle(W / 2, H / 2, W, H, 0x06010f, 0.9)
        .setScrollFactor(0).setDepth(9050));
      this._bazaarUI.push(this.add.rectangle(cx, cy, cardW, cardH, 0x140a22, 0.98)
        .setScrollFactor(0).setDepth(9051).setStrokeStyle(2, 0xff3fae, 1));
      const heading = (this._bazaarMode === 'sell')
        ? '✦  THE VOID BAZAAR  ·  he will take thy goods off thy hands  ✦'
        : '✦  THE VOID BAZAAR  ·  beasts caught between the spheres  ✦';
      this._bazaarUI.push(this.add.text(cx, top + 26, heading, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '19px', color: '#37e6ff', fontStyle: 'italic'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(9052));
      const purseLine = global.MONEY ? global.MONEY.statusLine() : '(no purse)';
      this._bazaarPurseLabel = this.add.text(cx, top + 54, 'Thy purse: ' + purseLine, {
        fontFamily: '"Courier New", monospace', fontSize: '13px', color: '#ffd23f'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(9052);
      this._bazaarUI.push(this._bazaarPurseLabel);
      const startY = top + 92, leftX = cx - cardW / 2 + 30;

      if (this._bazaarMode === 'sell') {
        const inv = (this.playerState && this.playerState.inventory) || [];
        const rows = [];
        inv.forEach((it, idx) => {
          if (!it || !it.kind) return;
          const gp = global.SELL_PRICE_GP ? global.SELL_PRICE_GP(it.kind) : 0;
          if (gp <= 0) return;                     // unsellable / sentimental
          rows.push({ invIdx: idx, kind: it.kind, count: it.count || 1, gp: gp });
        });
        this._bazaarSellRows = rows;
        if (!rows.length) {
          this._bazaarUI.push(this.add.text(cx, cy,
            'Thou carriest nothing he wants. (Loose goods only — worn gear stays on thy back.)', {
              fontFamily: '"Cormorant Garamond", Georgia, serif', fontSize: '14px',
              color: '#8a7aa8', fontStyle: 'italic', wordWrap: { width: cardW - 80 }, align: 'center'
            }).setOrigin(0.5).setScrollFactor(0).setDepth(9052));
        }
        rows.slice(0, 12).forEach((r, i) => {
          const def = (global.ITEM_DEFS || {})[r.kind] || {};
          const nm = def.name || r.kind.replace(/_/g, ' ');
          const letter = String.fromCharCode(97 + i);
          const line = '  [' + letter + ']  ' + (nm + (r.count > 1 ? ' ×' + r.count : '')).padEnd(30, ' ') +
            '  ' + r.gp + ' gp';
          const t = this.add.text(leftX, startY + i * 26, line, {
            fontFamily: '"Courier New", monospace', fontSize: '14px', color: '#ffd9b0'
          }).setScrollFactor(0).setDepth(9052).setInteractive({ useHandCursor: true });
          t.on('pointerdown', () => this._sellBazaarItem(r.invIdx));
          t.on('pointerover', () => t.setColor('#fff2d8'));
          t.on('pointerout', () => t.setColor('#ffd9b0'));
          this._bazaarUI.push(t);
        });
        this._bazaarUI.push(this.add.text(cx, cy + cardH / 2 - 22,
          '— click or [a–l] to sell   ·   [B] back to the beasts   ·   [Backspace]/Esc to walk away —', {
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '12px', color: '#6a5a84', fontStyle: 'italic'
          }).setOrigin(0.5).setScrollFactor(0).setDepth(9052));
        return;
      }

      // BUY mode
      const stock = rollVoidStock();
      this._bazaarStock = stock;
      stock.forEach((p, i) => {
        const sold = p.sold;
        const price = bazaarPriceGp(p);
        const line = '  [' + (i + 1) + ']  ' + (p.name + (sold ? '  — SOLD —' : '')).padEnd(26, ' ') +
          '  ATK ' + p.atk + '  DEF ' + p.def + '  HP ' + p.maxhp +
          '   (' + p.ability + ')   ' + (sold ? '' : price + ' gp');
        const t = this.add.text(leftX, startY + i * 30, line, {
          fontFamily: '"Courier New", monospace', fontSize: '14px',
          color: sold ? '#5a4a6a' : '#e6d9ff'
        }).setScrollFactor(0).setDepth(9052);
        if (!sold) {
          t.setInteractive({ useHandCursor: true });
          t.on('pointerdown', () => this._buyBazaarPet(i));
          t.on('pointerover', () => t.setColor('#ffffff'));
          t.on('pointerout', () => t.setColor('#e6d9ff'));
        }
        this._bazaarUI.push(t);
        const d = this.add.text(leftX, startY + i * 30 + 14, '         ' + p.desc, {
          fontFamily: '"Cormorant Garamond", Georgia, serif', fontSize: '11px',
          color: sold ? '#4a3a5a' : '#8a7aa8', fontStyle: 'italic'
        }).setScrollFactor(0).setDepth(9052);
        this._bazaarUI.push(d);
      });
      this._bazaarUI.push(this.add.text(cx, cy + cardH / 2 - 22,
        '— [1–8] or click to buy a beast   ·   [S] sell thy goods   ·   [Backspace]/Esc to walk away —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '12px', color: '#6a5a84', fontStyle: 'italic'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(9052));
    }

    _setBazaarMode(mode) {
      if (!this._bazaarOpen) return;
      this._bazaarMode = mode;
      this._renderBazaar();
    }

    _buyBazaarPet(idx) {
      if (!this._bazaarStock || this._bazaarMode === 'sell') return;
      const p = this._bazaarStock[idx];
      if (!p || p.sold) return;
      const priceCp = bazaarPriceGp(p) * 100;
      if (!global.MONEY || !global.MONEY.pay({ cp: priceCp })) {
        if (this._bazaarPurseLabel) {
          this._bazaarPurseLabel.setText('Not coin enough, orc. Sell him something — [S].');
          this.time.delayedCall(1500, () => {
            if (this._bazaarPurseLabel) this._bazaarPurseLabel.setText('Thy purse: ' +
              (global.MONEY ? global.MONEY.statusLine() : '(no purse)'));
          });
        }
        return;
      }
      if (!global.RIXLOR.pets) global.RIXLOR.pets = [];
      global.RIXLOR.pets.push({
        kind: p.kind, name: p.name,
        hp: p.maxhp, maxhp: p.maxhp, atk: p.atk, level: 1, xp: 0,
        ability: p.ability, _void: true
      });
      p.sold = true;
      if (this._bazaarPurseLabel) {
        this._bazaarPurseLabel.setText('The ' + p.name + ' is thine! Thy purse: ' +
          (global.MONEY ? global.MONEY.statusLine() : '(no purse)'));
      }
      if (global.SFX) global.SFX.click && global.SFX.click();
      this._renderBazaar();
    }

    // v1.21.32: sell one unit of a carried good for the shared sell price.
    _sellBazaarItem(invIdx) {
      const inv = (this.playerState && this.playerState.inventory) || null;
      if (!inv) return;
      const it = inv[invIdx];
      if (!it || !it.kind) return;
      const gp = global.SELL_PRICE_GP ? global.SELL_PRICE_GP(it.kind) : 0;
      if (gp <= 0) {
        if (this._bazaarPurseLabel) this._bazaarPurseLabel.setText('"That? I would not insult thee with the coin."');
        return;
      }
      if (global.MONEY) global.MONEY.gain({ gp: gp });
      const def = (global.ITEM_DEFS || {})[it.kind] || {};
      const nm = def.name || it.kind.replace(/_/g, ' ');
      if ((it.count || 1) > 1) it.count -= 1;
      else inv.splice(invIdx, 1);
      if (this._bazaarPurseLabel) {
        this._bazaarPurseLabel.setText('Sold ' + nm + ' (+' + gp + ' gp). Thy purse: ' +
          (global.MONEY ? global.MONEY.statusLine() : '(no purse)'));
      }
      if (global.SFX) global.SFX.click && global.SFX.click();
      this._renderBazaar();
    }

    _closePetBazaar(silent) {
      if (!this._bazaarOpen) return;
      this._bazaarOpen = false;
      (this._bazaarUI || []).forEach(o => o && o.destroy());
      this._bazaarUI = null;
      this._bazaarPurseLabel = null;
      this._bazaarStock = null;
      this._bazaarSellRows = null;
      this._bazaarMode = 'buy';
    }
    // ─── end void bazaar ──────────────────────────────────────────────────

    _quitToTitle() {
      this.cameras.main.fade(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this._cleanupThree();
        this.scene.start('SplashScene');
      });
    }

    _cleanupThree() {
      if (this._cleanedUp) return;
      this._cleanedUp = true;
      // v1.14: ensure armory overlay is destroyed too if it was open
      // when the scene exited.
      this._closeArmory && this._closeArmory();
      this.events.off('update', this._update3D, this);
      if (this._renderer) {
        try { this._renderer.dispose(); } catch (e) {}
      }
      if (this._threeCanvas && this._threeCanvas.parentNode) {
        this._threeCanvas.parentNode.removeChild(this._threeCanvas);
      }
      // Restore Phaser canvas background (other scenes need their own bg).
      if (this.game && this.game.canvas) {
        this.game.canvas.style.zIndex = '';
      }
    }

    // v1.12: brief laser tracer for the contested-approach cinematic.
    // Drawn as a Phaser 2D line over the 3D canvas (depth 8, below HUD
    // text). v1.20.12 rewrite: prior tracers were 2.5px wide, 250ms life,
    // and easy to miss. Now we render a HEAVY core (6px) over a faint
    // OUTER glow (12px, soft alpha), 600ms total life, and add a small
    // brief muzzle-flash at the source ship's projected position. The
    // user has never seen a laser in deep space — fixed now.
    _fireLaser(time) {
      if (!this._enemyShips || !this._enemyShips.length) return;
      if (!this._escorts || !this._escorts.length) return;
      const W = this.W, H = this.H;
      const enemy  = this._enemyShips[Math.floor(Math.random() * this._enemyShips.length)];
      const friend = this._escorts[Math.floor(Math.random() * this._escorts.length)];
      const enemyFires = Math.random() < 0.6;
      const a = enemyFires ? enemy : friend;
      const b = enemyFires ? friend : enemy;
      // v1.20.15: register a hit on the TARGET ship so visible damage
      // accumulates across the engagement.
      this._registerShipHit(b);
      // Project. We project all three coords now and clamp to screen
      // so the laser is always somewhere visible even if the ship has
      // slipped behind camera.
      const projX = (s) => Math.max(40, Math.min(W - 40, W / 2 + (s.position.x * 8)));
      const projY = (s) => Math.max(80, Math.min(H - 120, H / 2 - (s.position.y * 8) - 40));
      const ax = projX(a), ay = projY(a);
      const bx = projX(b), by = projY(b);
      const enemyColor = (this.cinematic.enemyFleet && this.cinematic.enemyFleet.palette) || 0xff4444;
      let color = enemyFires ? enemyColor : 0xfa8c4c;
      // v1.21.19 (#2): moderate per-shot variation. A slight hue jitter
      // on the channel, three beam styles (thin lance / standard / heavy
      // bolt) that set the core+glow widths, and a varied spark count —
      // so no two bolts read identically.
      const jit = (c) => {
        const r = ((c >> 16) & 0xff), g = ((c >> 8) & 0xff), b = (c & 0xff);
        const nudge = (v) => Math.max(0, Math.min(255, v + (Math.floor(Math.random() * 41) - 20)));
        return (nudge(r) << 16) | (nudge(g) << 8) | nudge(b);
      };
      color = jit(color);
      const styleRoll = Math.random();
      let coreW, glowW, glowAlpha;
      if (styleRoll < 0.30) { coreW = 2; glowW = 9;  glowAlpha = 0.30; }      // thin lance
      else if (styleRoll < 0.82) { coreW = 4; glowW = 14; glowAlpha = 0.35; } // standard
      else { coreW = 6; glowW = 20; glowAlpha = 0.42; }                       // heavy bolt
      // Outer glow line — wide, soft, behind the core
      const glow = this.add.line(0, 0, ax, ay, bx, by, color, glowAlpha)
        .setOrigin(0, 0).setLineWidth(glowW, glowW).setDepth(7);
      // Core line — bright, narrow, in front
      const core = this.add.line(0, 0, ax, ay, bx, by, 0xffffff, 1.0)
        .setOrigin(0, 0).setLineWidth(coreW, coreW).setDepth(8);
      // Muzzle flash at source (scales with beam weight)
      const flash = this.add.circle(ax, ay, 7 + coreW, color, 0.9).setDepth(9);
      // v1.20.14: IMPACT EFFECT at target. Expanding ring + spark debris.
      const impact = this.add.circle(bx, by, 6, 0xffffff, 1.0).setDepth(10);
      const impactRing = this.add.circle(bx, by, 4, color, 0).setDepth(9);
      impactRing.setStrokeStyle(3, color, 1.0);
      // spark debris dots radiating outward (count varies with beam weight)
      const sparks = [];
      const sparkN = 3 + Math.floor(Math.random() * 3) + (coreW >= 6 ? 1 : 0);
      for (let i = 0; i < sparkN; i++) {
        const angle = (i / sparkN) * Math.PI * 2 + Math.random();
        const sp = this.add.circle(bx, by, 3, color, 0.95).setDepth(10);
        sp.userData = {
          vx: Math.cos(angle) * (40 + Math.random() * 30),
          vy: Math.sin(angle) * (40 + Math.random() * 30)
        };
        sparks.push(sp);
      }
      this._laserActive.push({
        line: core, glow: glow, flash: flash,
        impact: impact, impactRing: impactRing, sparks: sparks,
        startedAt: time
      });
    }

    // v1.20.15: register a hit on a ship — add a small darkened scorch
    // mesh on the ship's surface. The scorch persists for the rest of
    // the cinematic. Capped at 6 per ship so the engagement doesn't
    // accumulate hundreds of meshes.
    // Also registers a recoil/tilt impulse so the ship visibly rocks.
    _registerShipHit(ship) {
      if (!ship) return;
      const ud = ship.userData;
      ud.hitCount = (ud.hitCount || 0) + 1;
      // Always register the recoil — even after scorch cap, the ship
      // still rocks from new impacts.
      ud.recoilZ = (ud.recoilZ || 0) + (Math.random() - 0.5) * 0.16;
      ud.recoilX = (ud.recoilX || 0) + (Math.random() - 0.5) * 0.08;
      if (ud.hitCount > 6) return;     // cap scorch meshes
      const T = global.THREE;
      // Determine ship "extent" by looking at its bounding sphere.
      // Place scorch at a random surface point relative to the ship.
      // Box +/-1.0 covers most enemy hulls; flagship is bigger so add
      // a userData.scorchRadius if you want different ships.
      const sr = ud.scorchRadius || 1.4;
      const dirX = (Math.random() - 0.5) * 2;
      const dirY = (Math.random() - 0.5) * 2;
      const dirZ = (Math.random() - 0.5) * 2;
      const len = Math.hypot(dirX, dirY, dirZ) || 1;
      // Inner scorch (dark, embers)
      const scorch = new T.Mesh(
        new T.SphereGeometry(0.18 + Math.random() * 0.12, 8, 6),
        new T.MeshStandardMaterial({
          color: 0x1a0a04,
          roughness: 0.95, metalness: 0.0,
          emissive: 0xff5020, emissiveIntensity: 0.6
        })
      );
      scorch.position.set(
        (dirX / len) * sr,
        (dirY / len) * sr,
        (dirZ / len) * sr
      );
      ship.add(scorch);
      // Smaller bright ember in the center
      const ember = new T.Mesh(
        new T.SphereGeometry(0.06 + Math.random() * 0.04, 6, 4),
        new T.MeshStandardMaterial({
          color: 0xff8040,
          emissive: 0xff8040, emissiveIntensity: 1.6
        })
      );
      ember.position.copy(scorch.position);
      ship.add(ember);
    }
  }

  global.SpelljammerScene = SpelljammerScene;
  global.PLANET_CINEMATICS = PLANET_CINEMATICS;
})(window);
