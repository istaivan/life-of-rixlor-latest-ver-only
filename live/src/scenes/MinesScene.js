/* MinesScene.js — Life of Rixlor v0.7
 *
 * Mines Lv 1: a playable CP437 roguelike. Procedural rooms + corridors,
 * bump-attack combat, hunger clock, the Listener horror entity, and the
 * first Bargrivyek transmission on entry.
 *
 * Player: Rixlor — @ glyph.
 * Enemies: orc trainees (o), kobolds (k), the Listener (▓).
 * Items: rusted dagger (), whetstone fragment (`), ration (%).
 */

(function (global) {
  'use strict';

  const TILE = 20;         // pixel size per cell
  const COLS = 56;         // map width in cells
  const ROWS = 28;         // map height in cells
  const VIEW_RADIUS = 8;   // fog-of-war radius
  const INV_CAP = 20;      // v1.4: inventory now caps at 20 stack-entries.
                           // Stackable consumables (rations, herbs, potions,
                           // scrolls) merge by kind, so one slot holds many.
                           // Equipment (anything in this.equipment) is OFF
                           // the inventory and does NOT count toward INV_CAP.

  // v1.4: every SlothMUD wear position. Two fingers, two necks, two wrists,
  // plus the worn-on / worn-about / worn-as / wielded / held / light slots.
  // Order is the display order in the equipment panel.
  // v1.18.2: slots reordered to DikuMUD canonical TOP-DOWN anatomical
  // sequence (head first, feet last; rings/wrists/neck slotted by zone).
  // Plus the 19th slot 'loaded' — missile ammunition that's been loaded
  // into a ranged weapon. The trick (lifted from slothmud/old MUDs):
  // wield a bow, load an arrow (goes into 'loaded'), unwield bow and
  // wield a melee — the loaded arrow REMAINS in the loaded slot,
  // letting Rixlor effectively dual-purpose.
  const WEAR_SLOTS = [
    'light',                          // light source (off-anatomy, listed first)
    'finger1', 'finger2',             // rings — fingers
    'neck1', 'neck2',                 // amulets/charms — neck
    'head',                           // helmet
    'body', 'about_body',             // chest / cloak
    'arms', 'hands',                  // sleeves / gloves
    'wrist1', 'wrist2',               // bracers/bracelets
    'waist',                          // belt
    'legs', 'feet',                   // greaves / boots
    'wielded', 'held',                // primary weapon / offhand (held last → action stance)
    'shield',                         // shield
    'loaded'                          // v1.18.2: missile ammunition loaded in a ranged weapon
  ];
  const SLOT_LABEL = {
    light: 'used as light',
    finger1: 'worn on finger', finger2: 'worn on finger',
    neck1: 'worn around neck', neck2: 'worn around neck',
    head: 'worn on head',
    body: 'worn on body', about_body: 'worn about body',
    arms: 'worn on arms', hands: 'worn on hands',
    wrist1: 'worn around wrist', wrist2: 'worn around wrist',
    waist: 'worn about waist',
    legs: 'worn on legs', feet: 'worn on feet',
    wielded: 'wielded', held: 'held (offhand)',
    shield: 'worn as shield',
    loaded: 'loaded as missile'
  };
  // What each item.slot resolves into when worn/wielded. Rings auto-find an
  // empty finger; amulets auto-find an empty neck slot; wrists similar.
  const SLOT_OF = {
    weapon: 'wielded', wand: 'held', light: 'light',
    armor: 'body',     // a generic "armor" → worn on body by default
    helmet: 'head', greaves: 'legs', boots: 'feet', gloves: 'hands',
    sleeves: 'arms', cloak: 'about_body', belt: 'waist', shield: 'shield',
    ring: 'finger', amulet: 'neck', bracelet: 'wrist',
    ammo: 'loaded'    // v1.18.2: arrows, bolts, sling stones
  };
  // Items whose kind is stackable. v1.10: broadened per user request to
  // stack identical weapons, armor, helmets, greaves, etc., since the
  // current item model has no per-instance enchantment state — two
  // iron_caps from different rooms truly ARE identical.
  //
  // Wands are NOT stacked because they carry per-instance charge counts
  // that differ between drops; a combiner utility (v1.10+ roadmap) will
  // merge them on-demand.
  function _isStackable(slot) {
    // Non-stackable slots first (these track per-instance state).
    if (slot === 'wand') return false;
    // Everything else can stack: consumables, scrolls, all equipment.
    return true;
  }

  // v1.5: BIOMES drive per-planet roguelike scene visuals (richer toward
  // Dwarf Fortress adventure-mode density). Each biome overrides glyphs +
  // colors for floor/wall/door/stairs, supplies a foreground+background
  // tint per cell, and chooses a varied floor-glyph cycle by deterministic
  // per-cell hash. Falls back to the Jord default when unset.
  //
  // The full planet-roguelike tour (Vael, Yshan, Mire, Asru, Cinder
  // Ladder, Last Door, Jord-return) is roadmapped in docs/09 and ships
  // incrementally in v1.5+; this version delivers the Jord baseline +
  // Vael (storm-coast) as a proof. New biomes are content drops here —
  // no engine changes required.
  const BIOMES = {
    jord: {
      name: 'the Mines of Jord',
      // v1.5: vary the floor glyph by per-cell hash so the Mines feel more
      // textured. Jord stone has cracks (`,`), pebbles (`.`), the standard
      // dot (`·`), and patches of rougher ground (`'`).
      floorGlyphs: ['·', '·', '·', ',', '.', "'"],
      floorFg: '#5a4a36', floorBg: '#120e08',
      wallCh: '#', wallFg: '#7a6444', wallBg: '#1a140a',
      doorCh: '+', doorFg: '#b8893c',
      stairsCh: '>', stairsFg: '#88c8c0',
      darkBg: '#040302',                // unseen-but-remembered cells
      ambientGlyph: null                // no atmosphere overlay
    },
    vael: {
      name: 'the Storm-Coast of Vael',
      // Tide-pool flats: floor glyph cycles between dry sand, damp sand,
      // shallow pool, kelp. Deterministic per-cell hash picks one.
      floorGlyphs: ['·', ',', '~', '"'],
      floorFg: '#7a8a9a', floorBg: '#0c1820',
      // Kelp-ridge walls — darker than sand, vegetal green-grey
      wallCh: '▓', wallFg: '#4a6a5a', wallBg: '#081410',
      doorCh: '+', doorFg: '#aab8a0',
      stairsCh: '>', stairsFg: '#a8d8e0',
      darkBg: '#020812',                // night-sea blue under fog
      ambientGlyph: { ch: "'", fg: '#88a0b0', chance: 0.04 }   // rain specks
    },
    // ── v1.7: Yshan glass plain ──
    // Fused glass underfoot, cracked into vitreous bands. The wall-cells
    // are tall standing panes that catch reflections. Color: pale silver-
    // grey under a colorless light. No ambient overlay — Yshan is too
    // still for weather.
    yshan: {
      name: 'the Sere Plain of Yshan',
      // Glass cycles: flat polished panel, crackled, fractured, fresh.
      floorGlyphs: ['░', '░', '·', '▒', '"'],
      floorFg: '#9aa0a8', floorBg: '#181c20',
      // Standing-pane walls — solid block (CP437 219).
      wallCh: '█', wallFg: '#b8c0c8', wallBg: '#101418',
      doorCh: '+', doorFg: '#c8d0d8',
      stairsCh: '>', stairsFg: '#e0e8f0',
      darkBg: '#0a0c10',                // glassy-grey unlit
      ambientGlyph: null                // Yshan is still
    },
    // ── v1.7: Mire drowning tunnels ──
    // Sea-level cavern complex; pressure rises with depth. The floor
    // glyph cycles between still water and silt. Walls are wet stone —
    // darker, more ancestral than Jord's mines.
    mire: {
      name: 'the Drowning Tunnels of Mire',
      floorGlyphs: ['~', '~', '·', ',', '~'],   // mostly water-pools
      floorFg: '#5a7a8a', floorBg: '#080c14',
      wallCh: '▒', wallFg: '#3a4a5a', wallBg: '#040608',
      doorCh: '+', doorFg: '#88a0b0',
      stairsCh: '>', stairsFg: '#a0c0d0',
      darkBg: '#020408',                // black-water unlit
      ambientGlyph: { ch: '·', fg: '#3a5060', chance: 0.06 }   // drip / bubble
    },
    // ── v1.7: Asru caldera terraces ──
    // Magma terraces. Hot palette, the floor smolders with ember glyphs.
    // Walls are basalt + crusted lava-flows. Ambient smoke overlay.
    asru: {
      name: 'the Caldera of Asru',
      floorGlyphs: ['·', ',', '`', '"', "'"],   // ash, cinder, scattered char
      floorFg: '#6a3018', floorBg: '#1a0804',
      // Basalt walls — solid hot-stone.
      wallCh: '▓', wallFg: '#8a3a18', wallBg: '#140402',
      doorCh: '+', doorFg: '#c84818',
      stairsCh: '>', stairsFg: '#fa8c4c',
      darkBg: '#080202',                // dim-red dark
      ambientGlyph: { ch: '`', fg: '#c84818', chance: 0.05 }   // ember-pop
    },
    // ── v1.34: Cinder Ladder ash-stepped terraces (completes docs/09 tour) ──
    cinder: {
      name: 'the Cinder Ladder',
      floorGlyphs: ['·', '·', ',', '`', "'"],
      floorFg: '#9a7a52', floorBg: '#16100a',
      wallCh: '▓', wallFg: '#7a5228', wallBg: '#0e0804',
      doorCh: '+', doorFg: '#d89a4a',
      stairsCh: '>', stairsFg: '#ffd080',
      darkBg: '#080503',
      ambientGlyph: { ch: "'", fg: '#d88838', chance: 0.05 }   // falling ash-ember
    },
    // ── v1.34: Last Door gate-causeway (outermost outer plane) ──
    lastdoor: {
      name: 'the Last Door Causeway',
      floorGlyphs: ['+', '·', '·', '░', '.'],
      floorFg: '#7a5a9a', floorBg: '#0e0816',
      wallCh: '█', wallFg: '#5a3a7a', wallBg: '#06030a',
      doorCh: '+', doorFg: '#c890ff',
      stairsCh: '>', stairsFg: '#e8b8ff',
      darkBg: '#040208',
      ambientGlyph: { ch: '·', fg: '#8a5adb', chance: 0.04 }   // void-spark
    }
  };

  // Deterministic per-cell hash, 0..1, stable across re-renders. Used to
  // pick floor-glyph variants without storing per-cell state.
  function _cellHash(x, y) {
    const s = Math.sin(x * 374.71 + y * 928.33) * 43758.5453;
    return s - Math.floor(s);
  }

  // Glyph table — v0.8.14 uses canonical Umoria/Angband object symbols:
  //   !  potion (or flask)
  //   ,  mushroom (or food)       ← food AND medical herbs
  //   ?  scroll (or book)
  //   )  edged/pole weapon, [ hard armour, ` is our whetstone (use-item)
  const G = {
    floor:        { ch: '·', color: '#3a3026' },
    wall:         { ch: '#', color: '#5a4a36' },
    door_closed:  { ch: '+', color: '#b8893c' },
    door_open:    { ch: "'", color: '#b8893c' },
    stairs:       { ch: '>', color: '#88c8c0' },
    player:       { ch: '@', color: '#d8c9a7' },
    orc:          { ch: 'o', color: '#7aaa5a' },
    kobold:       { ch: 'k', color: '#aa7a3a' },
    listener:     { ch: '▓', color: '#6a1212' },
    // v1.20.1: expanded Mines bestiary glyphs
    goblin_sapper:  { ch: 'g', color: '#a88a3a' },   // dirty yellow
    salt_beetle:    { ch: 'b', color: '#c8b890' },   // crystalline tan
    cave_grub:      { ch: 'w', color: '#d8b8a8' },   // pinkish (worm)
    lichen_stalker: { ch: 'l', color: '#5a8a5a' },   // mossy green
    digal_marauder: { ch: 'D', color: '#aa3030' },   // crimson — rival caste
    ghaur_watcher:  { ch: 'G', color: '#4a4a8a' },   // indigo — outer-plane tinge
    // v1.6: Vael surface horror. Same glyph as the battle-bestiary
    // Drowned Murmurer (Ψ in violet) so the player learns to read it
    // before they meet it in formal battle on the Rains.
    murmurer:     { ch: 'Ψ', color: '#c878e0' },
    // v1.7: Yshan / Mire / Asru surface horrors — each matches its
    // battle-bestiary glyph for cross-context recognition.
    reflective:   { ch: 'Δ', color: '#c878e0' },   // Glass Reflective
    shoal:        { ch: '≈', color: '#c878e0' },   // Funeral Shoal
    husk:         { ch: 'ʘ', color: '#c878e0' },   // Cinder-Husk
    // v1.34: Cinder Ladder & Last Door horror glyphs (matching BattleScene)
    brokers_tally:{ ch: '§', color: '#e0a858' },   // Broker's Tally
    hinge_wraith: { ch: 'Σ', color: '#c878ff' },   // Hinge-Wraith

    // ── v1.20.4: per-biome surface bestiary expansion ──
    // Each off-world biome gets 3-4 new monster kinds with lore-fit
    // identities. The single-kind tables in SURFACE_TABLES are now
    // weighted pools.
    // VAEL — storm-coast, kelp-ridges, rain-mourners:
    storm_skate:    { ch: 'σ', color: '#88b0d8' },   // azure tide-glider
    wreck_walker:   { ch: 'W', color: '#7a6a5a' },   // bone-and-driftwood
    pact_holder:    { ch: 'p', color: '#aaa0c8' },   // small-treaty corpse
    rain_idol:      { ch: 'I', color: '#c0c8e0' },   // weeping statue
    // YSHAN — glass plain, pane-bearers, fracture-things:
    pane_bearer:    { ch: 'π', color: '#d0d8e8' },   // glass-armored
    shard_drinker:  { ch: 'δ', color: '#c8c8d0' },   // light-eating
    glass_widow:    { ch: 'ω', color: '#a8b0c8' },   // tactician variant
    sere_wraith:    { ch: 'φ', color: '#e0d8c8' },   // wind-mourner
    // MIRE — drowning tunnels, listening tide:
    listener_tide:  { ch: '~', color: '#5a8a8a' },   // murmuring water-form
    bog_strangler:  { ch: 'ʃ', color: '#3a5a3a' },   // root-creature
    drowned_chorus: { ch: 'Χ', color: '#8a8aa8' },   // collective mournful
    pool_remnant:   { ch: 'o', color: '#4a6a8a' },   // small voice in puddles
    // ASRU — caldera, ash terraces, sealed-mouth cult:
    ember_priest:   { ch: 'ε', color: '#d8804a' },   // fire-caste, fanatic
    slag_walker:    { ch: 'S', color: '#7a4a3a' },   // partially-molten
    silent_pyre:    { ch: 'π', color: '#aa3030' },   // wordless fire-thing
    forge_chorus:   { ch: 'φ', color: '#c87050' },
    // v1.20.8: dying tactician (appears in aftermath scenes as the
    // named enemy commander's broken survivor). Slow-faded crimson 't'.
    tactician_dying: { ch: 't', color: '#7a3030' },   // sealed-cult novitiates
    // v1.13: elf-merchant (sells exotic-pets-in-cages on surface scenes).
    // Non-hostile; walking adjacent triggers a transmission.
    elf_merchant: { ch: '@', color: '#aae0c8' },
    // v1.16: additional merchant races. Each spawns from the same
    // surface code path as elf_merchant; the race field on the entity
    // selects which glyph/color and which charm-difficulty applies.
    // Glyph stays '@' (humanoid) — color is the differentiator.
    dwarf_merchant:    { ch: '@', color: '#d0a050' },   // stout brass
    halfling_merchant: { ch: '@', color: '#e8c890' },   // wheaty
    gnome_merchant:    { ch: '@', color: '#a8c8e0' },   // pale azure
    tiefling_merchant: { ch: '@', color: '#c84040' },   // crimson
    // v1.13: exotic pets (purchasable from elf-merchant). Once accepted
    // they become entities with tame:true. Their kind matches the
    // EXOTICS table from the surface spawn block.
    moonweft:     { ch: 'm', color: '#a8c8e0' },
    voidmarmot:   { ch: 'M', color: '#8a6ac8' },
    ashrook:      { ch: 'R', color: '#6a3e2a' },
    saltfox:      { ch: 'f', color: '#e0c8a0' },
    glasswurm:    { ch: 'w', color: '#c8e0e0' },

    // ── v1.14: COINS AND GEMS ─────────────────────────────────────────
    // Picked up with `g` (or autopickup on step, if enabled).
    // The instance carries a `coinCp: N` or `gemCp: N` field set by
    // the spawn rolls — the def is just for rendering.
    coin_pile:    { ch: '$', color: '#e0c870',
                    name: 'pile of coin',
                    desc: 'Mixed copper, silver, and a flash of gold. Free to take.',
                    slot: '__coin__' },     // marker — special pickup path
    gem:          { ch: '*', color: '#c8e8ff',
                    name: 'a gem',
                    desc: 'A faceted stone, valuable to any merchant.',
                    slot: '__gem__' },

    // ── Weapons & armor ──
    rusted_dagger: { ch: ')', color: '#aa7a3a',
                     name: 'rusted dagger',
                     desc: 'A short blade pitted with red rust. +1 ATK when wielded.',
                     slot: 'weapon', atk: 1 },
    crude_leather: { ch: '[', color: '#aa6a3a',
                     name: 'crude leather jerkin',
                     desc: 'Stitched hides, smoke-cured. +1 DEF when worn.',
                     slot: 'armor',  def: 1 },

    // ── v1.14: planar weapons & armor (richer tiers per planet) ───────
    // Vael — storm-coast tier (+2 atk weapon, +2 def armor)
    salt_spear:    { ch: ')', color: '#a8c8d8',
                     name: 'salt-honed spear',
                     desc: 'A barbed spear forged from kelp-iron. Its edge is sea-grey. +2 ATK.',
                     slot: 'weapon', atk: 2 },
    oilskin_cuirass: { ch: '[', color: '#5a7a8a',
                     name: 'oilskin cuirass',
                     desc: 'A jerkin laminated with wax and brine. +2 DEF; cold-resistant.',
                     slot: 'armor', def: 2 },
    // Yshan — glass-plain tier (+3 atk weapon, +3 def armor)
    obsidian_edge: { ch: ')', color: '#3a3a4a',
                     name: 'obsidian-edged dagger',
                     desc: 'A volcanic-glass blade keener than steel. +3 ATK; can shatter on a crit.',
                     slot: 'weapon', atk: 3 },
    glass_panoply: { ch: '[', color: '#c8d8e0',
                     name: 'panoply of fused glass',
                     desc: 'Sintered glass-and-silver plate. Catches light eerily. +3 DEF; reflective.',
                     slot: 'armor', def: 3 },
    // Mire — drowning tier (+3 atk weapon, +3 def armor, plus a slot)
    coral_trident: { ch: ')', color: '#d88080',
                     name: 'coral trident',
                     desc: 'A three-tined trident grown rather than forged. +3 ATK; wet metal.',
                     slot: 'weapon', atk: 3 },
    barnacle_helm: { ch: '[', color: '#6a8a9a',
                     name: 'barnacle-crusted helm',
                     desc: 'Helm taken from a drowned Mirebound captain. +2 DEF.',
                     slot: 'helmet', def: 2 },
    // Asru — caldera tier (+4 atk weapon, +3 def + heat-immune armor)
    pyre_blade:    { ch: ')', color: '#fa8c4c',
                     name: 'pyre-wind blade',
                     desc: 'A blade quenched in the caldera. Still hot. +4 ATK.',
                     slot: 'weapon', atk: 4 },
    sun_iron_buckler: { ch: '[', color: '#d0a050',
                     name: 'sun-iron buckler',
                     desc: 'A small round shield of sun-iron, forged on Asru. +3 DEF; heat-immune.',
                     slot: 'shield', def: 3 },
    // Last Door — outermost tier (+5 atk weapon, +4 def armor)
    hinge_sword:   { ch: ')', color: '#e0c8ff',
                     name: 'hinge-key sword',
                     desc: 'A long-sword forged from one of Vehnmaw\'s broken hinges. +5 ATK.',
                     slot: 'weapon', atk: 5 },
    wraith_mail:   { ch: '[', color: '#6a3a8a',
                     name: 'wraith-mail hauberk',
                     desc: 'Cold mail stripped from a hinge-wraith. +4 DEF; necrotic-resistant.',
                     slot: 'armor', def: 4 },

    // ── v1.20.4: per-biome flavor items ──
    // Vael:
    kelp_ration:   { ch: ',', color: '#5a8a6a',
                     name: 'pressed kelp-ration',
                     desc: 'Compressed Vael storm-kelp. Bitter but filling. +45 hunger.',
                     slot: 'consumable', hunger: 45 },
    rain_charm:    { ch: '=', color: '#88b0d8',
                     name: 'rain-charm of plaited reeds',
                     desc: 'Worn at the wrist. The reeds tighten in storm-air. +1 DEF, +4 HP.',
                     slot: 'bracelet', def: 1, maxhp: 4 },
    // Yshan:
    pane_lens:     { ch: '*', color: '#d0d8e8',
                     name: 'small Yshan-glass lens',
                     desc: 'A polished disc of Yshan glass. Held to the eye, it shows the field a moment ahead of itself. (Whetstone marker.)',
                     slot: 'use_immediate' },
    fracture_oil:  { ch: '!', color: '#c8c8d0',
                     name: 'phial of fracture-oil',
                     desc: 'Cracked-glass oil. Heals 10 HP; cures poison; tastes of broken mirrors.',
                     slot: 'consumable', hp: 10, cure_poison: true },
    // Mire:
    tide_lantern:  { ch: '(', color: '#5a8a8a',
                     name: 'tide-lantern',
                     desc: 'A waterproofed lantern lit with bog-glow. Used as a light. Eternal.',
                     slot: 'light' },
    pool_token:    { ch: '*', color: '#4a6a8a',
                     name: 'small-voice token',
                     desc: 'A flat stone with one Mire-glyph etched on it. The Pool-Remnants gave thee this. (Whetstone marker.)',
                     slot: 'use_immediate' },
    // Asru:
    ember_lump:    { ch: '!', color: '#d8804a',
                     name: 'ember-lump in oil',
                     desc: 'An ash-coated coal in oil. Restores 18 HP; warms the hand for hours.',
                     slot: 'consumable', hp: 18 },
    slag_buckle:   { ch: '=', color: '#7a4a3a',
                     name: 'slag-bronze buckle',
                     desc: 'A heavy belt-buckle of fire-cooled bronze. +2 DEF, +6 HP.',
                     slot: 'belt', def: 2, maxhp: 6 },

    // ── v1.18.2: Ranged weapons. Wield like any weapon (slot 'weapon').
    // The 'loaded' slot below holds the ammunition. The wield/load/swap
    // trick: wield a bow, load an arrow, unwield the bow, wield a melee —
    // the loaded arrow REMAINS in the loaded slot. Old-MUD benefit.
    short_bow:     { ch: '}', color: '#a08850',
                     name: 'short bow',
                     desc: 'A horn-and-sinew bow, oiled. +2 ATK while wielded.',
                     slot: 'weapon', atk: 2 },
    long_bow:      { ch: '}', color: '#8a6a3a',
                     name: 'longbow',
                     desc: 'A yew longbow, taller than a halfling. +3 ATK while wielded.',
                     slot: 'weapon', atk: 3 },
    light_crossbow:{ ch: '}', color: '#705430',
                     name: 'light crossbow',
                     desc: 'A wood-and-steel crossbow with a foot stirrup. +3 ATK while wielded.',
                     slot: 'weapon', atk: 3 },
    sling:         { ch: '}', color: '#888868',
                     name: 'leather sling',
                     desc: 'A loop of soft leather. Cheap. +1 ATK while wielded.',
                     slot: 'weapon', atk: 1 },

    // ── v1.18.2: Ammunition. Goes into 'loaded' slot (the 19th).
    arrow:         { ch: '|', color: '#c8a878',
                     name: 'arrow',
                     desc: 'A goose-fletched arrow. Stacks.',
                     slot: 'ammo' },
    arrow_iron:    { ch: '|', color: '#6a6a8a',
                     name: 'iron-tipped arrow',
                     desc: 'Heavier arrow with an iron broadhead. Punches plate.',
                     slot: 'ammo' },
    arrow_glass:   { ch: '|', color: '#c8d8e0',
                     name: 'glass-fletched arrow',
                     desc: 'Yshan-made. The fletchings sing in flight.',
                     slot: 'ammo' },
    bolt:          { ch: '|', color: '#8a7050',
                     name: 'crossbow bolt',
                     desc: 'A short heavy bolt. Crossbow ammunition.',
                     slot: 'ammo' },
    sling_stone:   { ch: ',', color: '#aaa8a4',
                     name: 'sling stone',
                     desc: 'A river-smoothed stone. Cheap, plentiful.',
                     slot: 'ammo' },

    // ── Food & medical herbs (Umoria symbol: ,) ──
    dried_meat:    { ch: ',', color: '#aa8a4a',
                     name: 'strip of dried meat',
                     desc: 'Salt-cured, hard. Restores 40 hunger.',
                     slot: 'consumable', hunger: 40 },
    ration:        { ch: ',', color: '#cf9a4a',
                     name: "miner's ration",
                     desc: 'A clay-wrapped block of pemmican. Restores 50 hunger.',
                     slot: 'consumable', hunger: 50 },
    // v1.12: NetHack-style tripe ration. Inferior food (15 hunger, no HP)
    // but the key ingredient for pet-taming. Throw at a tameable creature
    // with `t` to attempt a tame. Plentiful in spawn tables.
    tripe_ration:  { ch: '%', color: '#aa7a7a',
                     name: 'tripe ration',
                     desc: 'Greasy offal in waxed cloth. Inferior, variable food (11 + 1d8 satiety) — eat it (E) in a pinch, or throw it (t) to tame a creature, which they love.',
                     slot: 'consumable', hunger: 15 },
    healherb:      { ch: ',', color: '#6aca7a',
                     name: 'bundle of green wound-herb',
                     desc: 'Crushed leaves that knit flesh. Restores 8 HP.',
                     slot: 'consumable', hp: 8 },
    antidote_herb: { ch: ',', color: '#caca5a',
                     name: 'sprig of bitterroot',
                     desc: 'A pale, acrid root. Purges poison from the blood.',
                     slot: 'consumable', cure_poison: true },

    // ── Potions (Umoria symbol: !) ──
    small_flask:   { ch: '!', color: '#88c8c0',
                     name: 'small clay flask',
                     desc: 'Cool spring-water from a deep well. Restores 5 HP.',
                     slot: 'consumable', hp: 5 },
    heal_potion:   { ch: '!', color: '#d85a6a',
                     name: 'flask of red healing-draught',
                     desc: 'A thick crimson tincture. Restores 20 HP.',
                     slot: 'consumable', hp: 20 },
    cure_potion:   { ch: '!', color: '#5acaba',
                     name: 'flask of clear antivenin',
                     desc: 'A clear, sharp-smelling liquid. Cures poison and restores 6 HP.',
                     slot: 'consumable', hp: 6, cure_poison: true },

    // ── v1.20.1: expanded consumables and accessories ─────────────────
    spice_extract: { ch: '!', color: '#d8a050',
                     name: 'phial of amber spice-extract',
                     desc: 'A pungent amber liquid said to clarify foresight. Restores 14 HP and refreshes 30 hunger.',
                     slot: 'consumable', hp: 14, hunger: 30 },
    house_ration:  { ch: ',', color: '#caa874',
                     name: 'House-issued field ration',
                     desc: 'Sealed by a Lower-House signet. Mostly hardtack and dried mutton. +60 hunger.',
                     slot: 'consumable', hunger: 60 },
    folding_token: { ch: '*', color: '#9a8ad8',
                     name: "Folding Steward's transit token",
                     desc: 'A small brass disc, lattice-etched. Holders are afforded ledger-protection on outer planes. (Whetstone marker.)',
                     slot: 'use_immediate' },
    signet_low:    { ch: '=', color: '#c0a060',
                     name: 'signet of a Lower House',
                     desc: 'A small ring of plain brass with a Lower-House sigil. +1 DEF, +5 HP. Marks the bearer as House-affiliated.',
                     slot: 'ring', def: 1, maxhp: 5 },
    signet_upper:  { ch: '=', color: '#e0c878',
                     name: 'signet of an Upper House',
                     desc: 'A heavy gold ring with an Upper-House sigil. +2 DEF, +8 HP. Rare; only Bashars carry these.',
                     slot: 'ring', def: 2, maxhp: 8 },
    veiled_charm:  { ch: '=', color: '#a868c0',
                     name: 'charm of the Veiled',
                     desc: 'A small pendant of silver thread. The Mothers Veiled gave these to chosen field-officers. +1 ATK, +1 DEF.',
                     slot: 'amulet', atk: 1, def: 1 },
    scroll_recall: { ch: '?', color: '#a8d8a8',
                     name: 'recall-scroll',
                     desc: 'Folding-script ink. When read, gently lifts thee to the nearest staircase up.',
                     slot: 'scroll', recall: true },
    smoked_fish:   { ch: ',', color: '#9a8a6a',
                     name: 'smoked salt-fish',
                     desc: 'A Vael delicacy preserved in salt. +20 hunger, +3 HP.',
                     slot: 'consumable', hunger: 20, hp: 3 },

    // ── v1.20.2: festival exotic drops (8% chance from FestivalScene) ──
    pane_shard:    { ch: '*', color: '#c8d8e8',
                     name: 'shard of a festival pane',
                     desc: 'A flat fragment of Yshan-glass from the Pane Festival. It reflects a face that is not quite thine. Sentimental.',
                     slot: 'use_immediate' },
    bell_echo:     { ch: '*', color: '#c8a070',
                     name: 'fragment of the cooling bell',
                     desc: 'A small bronze fragment from the Forgemaster\'s last bell. Warm to the touch even now. Sentimental.',
                     slot: 'use_immediate' },

    // ── Use-immediate & scrolls ──
    whet:          { ch: '`', color: '#88c8c0',
                     name: 'whetstone fragment',
                     desc: 'A shard of grindstone. Permanently sharpens thine edge (+1 ATK).',
                     slot: 'use_immediate', atk_perm: 1 },
    scroll:        { ch: '?', color: '#d8c9a7',
                     name: 'creased parchment',
                     desc: 'A scroll inked with cooperation-runes. Reveals the map level when read.',
                     slot: 'scroll', reveal: true },
    scroll_ward:   { ch: '?', color: '#c0a8e0',
                     name: 'warding-scroll',
                     desc: 'Runes of Hands-On-The-Wall. When read, wards thee: next blow that would land is turned (one-time shield).',
                     slot: 'scroll', ward: true },

    // ── Rings (Umoria symbol: =) — worn passives, deeper-level finds ──
    ring_vigor:    { ch: '=', color: '#d85a6a',
                     name: 'ring of vigor',
                     desc: 'A heavy iron band. While worn on a finger, thy max HP is greater (+5).',
                     slot: 'ring', maxhp: 5 },
    ring_edge:     { ch: '=', color: '#cfa040',
                     name: 'ring of the keen edge',
                     desc: 'A thin brass band. While worn, thy blows bite deeper (+1 ATK).',
                     slot: 'ring', atk: 1 },
    ring_warding:  { ch: '=', color: '#6ab0d0',
                     name: 'ring of warding',
                     desc: 'A cool grey band. While worn, blows turn aside more often (+1 DEF).',
                     slot: 'ring', def: 1 },

    // ── Wands (Umoria symbol: -) — limited-charge ranged tools ──
    wand_spark:    { ch: '-', color: '#fad45a',
                     name: 'wand of sparks',
                     desc: 'A blackwood rod. Aim (a) at a foe in line of sight to strike it from afar. 5 charges.',
                     slot: 'wand', charges: 5, wand_dmg: 8 },
    wand_frost:    { ch: '-', color: '#7ad0e0',
                     name: 'wand of frost',
                     desc: 'A pale rod rimed with cold. Aim (a) to strike and slow a foe. 4 charges.',
                     slot: 'wand', charges: 4, wand_dmg: 6 },
    wand_stone_to_mud: { ch: '/', color: '#a88858',
                     name: 'wand of stone-to-mud',
                     desc: 'A clay-caked rod, warm and heavy. Aim (a) in a direction to soften and '
                         + 'collapse up to 5 wall tiles in a straight line. Born of a spark-wand spent in desperation. ',
                     slot: 'wand', charges: 3, dig_wand: true },

    // ── Light (Umoria torch) — extends vision radius while lit ──
    torch:         { ch: '~', color: '#fa9a3a',
                     name: 'pitch torch',
                     desc: 'A resin-soaked brand. Apply (A) to light it; while lit, thou seest farther in the deep.',
                     slot: 'light', view_bonus: 3 },

    // ── Amulet (Umoria symbol: ") — the family talisman ──
    // A childhood charm from Rixlor's mother of the Digal Clan, in the
    // spirit of the japor snippet Anakin carved for Padmé. While it is in
    // his pack it grants a minor passive boon: it quickens natural healing
    // a little (regen period 12 → 9 turns). It is NOT consumed and cannot
    // be "used"; it simply must be kept. It CAN be lost (e.g. dropped, or
    // — in the post-jam roadmap — taken by a thief or burned by acid), and
    // losing it removes the boon and carries narrative weight at the end.
    family_charm:  { ch: '"', color: '#c8a8e8',
                     name: "mother's clan-charm",
                     desc: 'A small carved talisman of Digal bone-ivory, worn smooth. '
                         + 'Thy mother pressed it into thy hand the day thou wert chosen. '
                         + 'While carried, thy wounds knit a little faster.',
                     slot: 'amulet', regen_bonus: 3, persistent: true },

    // ── v1.5 — full SlothMUD wear-slot coverage ──
    // One specimen per uncovered slot, scoped for the Mines (Jord). Per-
    // planet biomes (docs/09) add themed variants on top of these.

    // Helmet (head). Glyph ( from Umoria.
    iron_cap:      { ch: '(', color: '#9a9aaa',
                     name: 'iron cap',
                     desc: 'A simple riveted half-helm. Worn on the head. (+1 DEF)',
                     slot: 'helmet', def: 1 },

    // Greaves (legs).
    iron_greaves:  { ch: '[', color: '#7a7a8a',
                     name: 'pair of iron greaves',
                     desc: 'Banded shin-plates. Worn on the legs. (+1 DEF)',
                     slot: 'greaves', def: 1 },

    // Boots (feet).
    leather_boots: { ch: '[', color: '#6a4828',
                     name: 'pair of leather boots',
                     desc: 'Well-stitched hide boots. Worn on the feet. (+1 DEF)',
                     slot: 'boots', def: 1 },

    // Gloves / gauntlets (hands).
    leather_gloves:{ ch: '[', color: '#7a5828',
                     name: 'pair of leather gloves',
                     desc: 'Tanned grip-gloves with bone bracers. Worn on the hands. (+1 ATK)',
                     slot: 'gloves', atk: 1 },

    // Sleeves / arm-bracers (arms).
    bone_bracers:  { ch: '[', color: '#a8a098',
                     name: 'pair of bone bracers',
                     desc: 'Carved forearm guards. Worn on the arms. (+1 DEF)',
                     slot: 'sleeves', def: 1 },

    // Cloak (about body).
    wool_cloak:    { ch: '(', color: '#5a4a3a',
                     name: 'heavy wool cloak',
                     desc: 'A coarse-woven mantle. Worn about the body. (+1 DEF, +3 max HP)',
                     slot: 'cloak', def: 1, hp: 3 },

    // Belt (about waist).
    leather_belt:  { ch: '(', color: '#6a4828',
                     name: 'studded leather belt',
                     desc: 'A broad belt with iron studs. Worn about the waist. (+2 max HP)',
                     slot: 'belt', hp: 2 },

    // Shield (worn as shield).
    wooden_shield: { ch: '[', color: '#7a4a28',
                     name: 'banded wooden shield',
                     desc: 'A round shield, oak with iron banding. (+2 DEF)',
                     slot: 'shield', def: 2 },

    // Bracelets (wrist) — paired, mirror the ring concept.
    bone_bracelet: { ch: '=', color: '#c8b89a',
                     name: 'carved bone bracelet',
                     desc: 'A circle of carved orc-bone. Worn around the wrist. (+1 max HP)',
                     slot: 'bracelet', hp: 1 },
    iron_bracelet: { ch: '=', color: '#8a8a98',
                     name: 'plain iron bracelet',
                     desc: 'A heavy iron band for the wrist. (+1 DEF)',
                     slot: 'bracelet', def: 1 },

    // Held offhand (typically a focus, lantern, or orb — wand_* already
    // resolves to "held" via SLOT_OF). One generic held-orb here so the
    // slot isn't wand-exclusive.
    focus_stone:   { ch: '*', color: '#88c8c0',
                     name: 'whetstone-keeper\'s focus',
                     desc: 'A river-polished stone held in the off-hand. '
                         + 'Whetstone-runes carved within it steady the wielder. (+1 ATK, +1 DEF)',
                     slot: 'wand', charges: 0, hold_focus: true, atk: 1, def: 1 },

    // ── v1.20.17 BATTLE-ONLY SPOILS — exclusive to tactical-RPG wins ──
    // Each item is a relic of its battle. They never spawn on Mines
    // surfaces — only as battle-win drops. Effects scale upward by
    // tier so winning later battles feels more rewarding than winning
    // early ones. Glyph '&' (ampersand) distinguishes them from
    // common loot.
    rains_relic:   { ch: '&', color: '#7ab0c8',
                     name: 'rains-relic',
                     desc: 'A bronze fragment from a Drowned Murmurer\'s voice-box. '
                         + 'It hums when storms gather. Worn at the neck. (+1 ATK in storm biomes)',
                     slot: 'neck', atk: 1, battle_only: true },
    glass_shard_focus: { ch: '&', color: '#c8c8d0',
                     name: 'glass-shard focus',
                     desc: 'A Yshan tactician-grade lens cut from a festival pane. '
                         + 'Held in the off-hand, it grants the prescience of the Glass Gallery — '
                         + 'enemy commander\'s next tactic surfaces in thy mind. (+1 ATK, +1 DEF)',
                     slot: 'wand', charges: 0, hold_focus: true,
                     atk: 1, def: 1, battle_only: true },
    funeral_bell_token: { ch: '&', color: '#6a8a8a',
                     name: 'funeral-bell token',
                     desc: 'A small bronze fragment of the Mire funeral-bell. '
                         + 'Once per battle, may auto-pass a morale check. '
                         + 'Worn at the wrist.',
                     slot: 'wrist', battle_only: true },
    pyre_seal:     { ch: '&', color: '#c84830',
                     name: 'pyre-seal',
                     desc: 'A pyroclastic seal cooled in Asru\'s caldera. '
                         + 'Worn at the finger, thy squads ignore the first 5 damage from '
                         + 'any enemy attack each battle. (+2 DEF)',
                     slot: 'finger', def: 2, battle_only: true },
    cinder_step:   { ch: '&', color: '#fa8c4c',
                     name: 'cinder-step',
                     desc: 'A charged passive bound to the Cinder Ladder. '
                         + 'Between battles, restore one ally squad\'s HP fully (1/run).',
                     slot: 'wrist', battle_only: true },
    hinge_key:     { ch: '&', color: '#8a5adb',
                     name: 'hinge-key',
                     desc: 'A small dark key cut from a Hinge-Cult gate-stave. '
                         + 'Allows Rixlor to taunt an enemy commander into single combat. '
                         + '(+5 ATK, +5 DEF)',
                     slot: 'finger', atk: 5, def: 5, battle_only: true },
    siege_charter: { ch: '&', color: '#ffd078',
                     name: 'siege-charter',
                     desc: 'A bronze plaque from the Tower of Gr\'Valdh. '
                         + 'A capstone trophy — +50 score on epilogue, +renown bonus.',
                     slot: 'neck', battle_only: true },

    // ── v1.20.18 EMBEDDED TREASURES + TUNNELING-ONLY ITEMS ──
    // The user wanted "coins ($) and the treasures (diamond symbol and
    // make 3 new treasure symbols). give these embedded things wild
    // color cycling in their ASCII and make their money values quite
    // high." These spawn ONLY inside walls and are revealed by tunneling
    // (T-key, Angband-style bare-hands wall-digging).
    //
    // Treasures are auto-picked-up on tunnel reveal (no inventory slot
    // needed). They convert directly to coin in MONEY purse.
    embedded_coins:  { ch: '$', color: '#ffd078',
                       name: 'rich coin vein',
                       desc: 'A glittering vein of mixed coin embedded in stone. '
                           + 'Cycles wildly through bronze, silver, gold, electrum hues.',
                       slot: 'embedded_treasure',
                       cycle: ['#ffd078', '#e8e0c8', '#b8893c', '#88c8c0', '#c8a8e8'],
                       valueCp: 800 },   // 8 gp baseline
    embedded_diamond:{ ch: '*', color: '#e0e0ff',
                       name: 'embedded diamond',
                       desc: 'A rough diamond crystal embedded in the cavern wall, '
                           + 'flashing all colors of refracted light.',
                       slot: 'embedded_treasure',
                       cycle: ['#e0e0ff', '#ffffff', '#c8ffff', '#ffe0ff', '#a0e0ff'],
                       valueCp: 5000 },  // 50 gp
    embedded_ruby:   { ch: '?', color: '#ff4848',
                       name: 'embedded ruby',
                       desc: 'A blood-red ruby set in the rock, pulsing with inner fire.',
                       slot: 'embedded_treasure',
                       cycle: ['#ff4848', '#ff8080', '#c82828', '#ffa0a0', '#ff0040'],
                       valueCp: 3500 },  // 35 gp
    embedded_sapphire: { ch: '!', color: '#4080ff',
                       name: 'embedded sapphire',
                       desc: 'A deep blue sapphire embedded in the wall, '
                           + 'a fragment of frozen sky.',
                       slot: 'embedded_treasure',
                       cycle: ['#4080ff', '#80a0ff', '#2040c0', '#a0c0ff', '#0060ff'],
                       valueCp: 3200 },  // 32 gp
    embedded_emerald:{ ch: '/', color: '#40ff80',
                       name: 'embedded emerald',
                       desc: 'A brilliant green emerald embedded in the wall, '
                           + 'the color of Mire deeps.',
                       slot: 'embedded_treasure',
                       cycle: ['#40ff80', '#80ffa0', '#20c060', '#a0ffc0', '#00ff60'],
                       valueCp: 3800 },  // 38 gp

    // Tunneling-only unique items — placed inside walls, only reachable
    // by digging. Effects scale by depth/biome tier. Each item only
    // spawns once per run.
    deepforge_axe:   { ch: ')', color: '#c8a070',
                       name: 'the Deepforge Axe',
                       desc: 'A black-iron axe with a brass-veined haft, hewn by '
                           + 'Forgemasters in the long-deep. (+4 ATK, +1 DEF, vorpal vs. earth-creatures)',
                       slot: 'wield', atk: 4, def: 1, vorpal_earth: true,
                       unique: true, tunneling_only: true },
    veinwarden_mail: { ch: '[', color: '#7ad0e0',
                       name: 'Veinwarden Mail',
                       desc: 'Frost-blue chainmail recovered from a Yshan-glass tomb. '
                           + 'Cold-touched. (+4 DEF, +10 max HP, ignores poison)',
                       slot: 'body', def: 4, max_hp_bonus: 10, ignore_poison: true,
                       unique: true, tunneling_only: true },
    mirestone_amulet:{ ch: '"', color: '#88c8c0',
                       name: 'the Mirestone Amulet',
                       desc: 'A polished stone bound in silver wire. Worn at the neck, '
                           + 'grants the wearer perception of distant murmurers. (+2 ATK, +2 DEF, +30 vision tiles)',
                       slot: 'neck', atk: 2, def: 2, far_sight: true,
                       unique: true, tunneling_only: true },
    pyrelord_gauntlets:{ ch: '[', color: '#c84830',
                       name: 'Pyrelord Gauntlets',
                       desc: 'Volcanic-glass gauntlets, still warm to the touch. '
                           + 'Bare blows kindle small fires. (+3 ATK, fire-touch on bare strike)',
                       slot: 'wrist', atk: 3, fire_touch: true,
                       unique: true, tunneling_only: true },
    voidkeel_ring:   { ch: '=', color: '#8a5adb',
                       name: 'the Voidkeel Ring',
                       desc: 'A small black ring engraved with star-charts. '
                           + 'Worn, Rixlor moves twice as quick when no foe stands adjacent. '
                           + '(+1 ATK, +1 DEF, free-step bonus)',
                       slot: 'finger', atk: 1, def: 1, free_step: true,
                       unique: true, tunneling_only: true },

    // ═══ v1.21.8 GENEROUS TIERED GEAR EXPANSION ═══════════════════════
    // A broad roster across EVERY wear slot, tiered 1 (early) → 5 (late)
    // so finds improve logically as Rixlor descends and crosses planes.
    // Tiers map to lvlForSpawn / plane in _tieredWearPool below.
    // ── WEAPONS (wielded) ──
    bronze_axe:    { ch: ')', color: '#b88a4a', name: 'bronze war-axe', desc: 'A heavy bronze axe. (+2 ATK)', slot: 'weapon', atk: 2, tier: 1 },
    iron_sword:    { ch: ')', color: '#c0c0cc', name: 'iron broadsword', desc: 'A broad iron blade. (+3 ATK)', slot: 'weapon', atk: 3, tier: 2 },
    iron_mace:     { ch: ')', color: '#a8a8b8', name: 'iron mace', desc: 'A flanged crusher. (+3 ATK)', slot: 'weapon', atk: 3, tier: 2 },
    war_spear:     { ch: ')', color: '#9a8a6a', name: 'war-spear', desc: 'A long reaching spear. (+3 ATK)', slot: 'weapon', atk: 3, tier: 2 },
    steel_glaive:  { ch: ')', color: '#d0d8e0', name: 'steel glaive', desc: 'A polearm of bright steel. (+4 ATK)', slot: 'weapon', atk: 4, tier: 3 },
    steel_warhammer:{ ch: ')', color: '#c8c8d4', name: 'steel warhammer', desc: 'A two-handed maul. (+5 ATK, -1 DEF)', slot: 'weapon', atk: 5, def: -1, tier: 3 },
    starmetal_blade:{ ch: ')', color: '#a8d8ff', name: 'star-metal blade', desc: 'A blade forged of fallen sky-iron. (+5 ATK)', slot: 'weapon', atk: 5, tier: 4 },
    glass_falchion:{ ch: ')', color: '#c8f0e8', name: 'glass falchion', desc: 'A curved blade of Yshan glass — savage, brittle-bright. (+6 ATK)', slot: 'weapon', atk: 6, tier: 4 },
    cinder_cleaver:{ ch: ')', color: '#e06a30', name: 'cinder cleaver', desc: 'A cleaver that holds the heat of Asru. (+6 ATK, fire-touch)', slot: 'weapon', atk: 6, fire_touch: true, tier: 5 },
    relic_greatsword:{ ch: ')', color: '#ffe7a0', name: 'relic greatsword', desc: 'A guardian-age greatsword, gold-chased. (+7 ATK, +1 DEF)', slot: 'weapon', atk: 7, def: 1, tier: 5 },
    // ── SHIELDS ──
    bronze_buckler:{ ch: '[', color: '#b88a4a', name: 'bronze buckler', desc: 'A small bronze shield. (+1 DEF)', slot: 'shield', def: 1, tier: 1 },
    iron_kite:     { ch: '[', color: '#a8a8b8', name: 'iron kite shield', desc: 'A tall iron shield. (+2 DEF)', slot: 'shield', def: 2, tier: 2 },
    steel_tower:   { ch: '[', color: '#d0d8e0', name: 'steel tower shield', desc: 'A heavy wall of steel. (+3 DEF)', slot: 'shield', def: 3, tier: 3 },
    warding_aegis: { ch: '[', color: '#a8d8ff', name: 'warding aegis', desc: 'A star-metal shield humming with ward. (+3 DEF, +6 HP)', slot: 'shield', def: 3, max_hp_bonus: 6, tier: 4 },
    guardian_bulwark:{ ch: '[', color: '#ffe7a0', name: 'guardian bulwark', desc: 'A tower-guardian\'s shield. (+4 DEF, +10 HP)', slot: 'shield', def: 4, max_hp_bonus: 10, tier: 5 },
    // ── HELMETS (head) ──
    leather_coif:  { ch: '(', color: '#7a5828', name: 'leather coif', desc: 'A padded cap. (+1 DEF)', slot: 'helmet', def: 1, tier: 1 },
    iron_helm:     { ch: '(', color: '#a8a8b8', name: 'iron helm', desc: 'A full iron helm. (+2 DEF)', slot: 'helmet', def: 2, tier: 2 },
    steel_barbute: { ch: '(', color: '#d0d8e0', name: 'steel barbute', desc: 'A visored steel helm. (+3 DEF)', slot: 'helmet', def: 3, tier: 3 },
    starmetal_crown:{ ch: '(', color: '#a8d8ff', name: 'star-metal crown-helm', desc: 'A circlet-helm of sky-iron. (+3 DEF, far-sight)', slot: 'helmet', def: 3, far_sight: true, tier: 4 },
    guardian_greathelm:{ ch: '(', color: '#ffe7a0', name: 'guardian greathelm', desc: 'A gold-chased greathelm. (+4 DEF, +6 HP)', slot: 'helmet', def: 4, max_hp_bonus: 6, tier: 5 },
    // ── BODY ARMOR ──
    bronze_scale:  { ch: '[', color: '#b88a4a', name: 'bronze scale', desc: 'Overlapping bronze scales. (+2 DEF)', slot: 'armor', def: 2, tier: 1 },
    iron_hauberk:  { ch: '[', color: '#a8a8b8', name: 'iron hauberk', desc: 'A riveted iron mail-coat. (+3 DEF)', slot: 'armor', def: 3, tier: 2 },
    steel_plate:   { ch: '[', color: '#d0d8e0', name: 'steel plate', desc: 'Articulated steel plate. (+4 DEF)', slot: 'armor', def: 4, tier: 3 },
    starmetal_cuirass:{ ch: '[', color: '#a8d8ff', name: 'star-metal cuirass', desc: 'A breastplate of sky-iron. (+4 DEF, +8 HP)', slot: 'armor', def: 4, max_hp_bonus: 8, tier: 4 },
    guardian_panoply:{ ch: '[', color: '#ffe7a0', name: 'guardian panoply', desc: 'Full tower-guardian harness. (+5 DEF, +12 HP)', slot: 'armor', def: 5, max_hp_bonus: 12, tier: 5 },
    // ── CLOAKS (about_body) ──
    traveling_cloak:{ ch: '(', color: '#6a5a3a', name: 'traveling cloak', desc: 'A sturdy road-cloak. (+1 DEF)', slot: 'cloak', def: 1, tier: 1 },
    fur_mantle:    { ch: '(', color: '#8a6a4a', name: 'fur mantle', desc: 'A heavy fur mantle. (+1 DEF, +4 HP)', slot: 'cloak', def: 1, max_hp_bonus: 4, tier: 2 },
    glasssilk_cape:{ ch: '(', color: '#c8f0e8', name: 'glass-silk cape', desc: 'A shimmering Yshan cape. (+2 DEF)', slot: 'cloak', def: 2, tier: 3 },
    starveil_cloak:{ ch: '(', color: '#a8d8ff', name: 'star-veil cloak', desc: 'A cloak woven with sky-iron thread. (+2 DEF, +6 HP)', slot: 'cloak', def: 2, max_hp_bonus: 6, tier: 4 },
    guardian_drape:{ ch: '(', color: '#ffe7a0', name: 'guardian war-drape', desc: 'A gold-edged war-drape. (+3 DEF, +8 HP)', slot: 'cloak', def: 3, max_hp_bonus: 8, tier: 5 },
    // ── SLEEVES (arms) ──
    padded_sleeves:{ ch: '[', color: '#8a6a4a', name: 'padded sleeves', desc: 'Quilted arm-padding. (+1 DEF)', slot: 'sleeves', def: 1, tier: 1 },
    iron_vambraces:{ ch: '[', color: '#a8a8b8', name: 'iron vambraces', desc: 'Iron forearm guards. (+1 DEF, +1 ATK)', slot: 'sleeves', def: 1, atk: 1, tier: 2 },
    steel_rerebraces:{ ch: '[', color: '#d0d8e0', name: 'steel rerebraces', desc: 'Upper-arm plate. (+2 DEF)', slot: 'sleeves', def: 2, tier: 3 },
    starmetal_sleeves:{ ch: '[', color: '#a8d8ff', name: 'star-metal sleeves', desc: 'Sky-iron arm-harness. (+2 DEF, +2 ATK)', slot: 'sleeves', def: 2, atk: 2, tier: 4 },
    guardian_braces:{ ch: '[', color: '#ffe7a0', name: 'guardian arm-braces', desc: 'Gold-chased braces. (+3 DEF, +2 ATK)', slot: 'sleeves', def: 3, atk: 2, tier: 5 },
    // ── GLOVES (hands) ──
    padded_gloves: { ch: '[', color: '#8a6a4a', name: 'padded gloves', desc: 'Quilted grip-gloves. (+1 ATK)', slot: 'gloves', atk: 1, tier: 1 },
    iron_gauntlets:{ ch: '[', color: '#a8a8b8', name: 'iron gauntlets', desc: 'Plated fists. (+2 ATK)', slot: 'gloves', atk: 2, tier: 2 },
    steel_gauntlets:{ ch: '[', color: '#d0d8e0', name: 'steel gauntlets', desc: 'Fluted steel gauntlets. (+2 ATK, +1 DEF)', slot: 'gloves', atk: 2, def: 1, tier: 3 },
    starmetal_grips:{ ch: '[', color: '#a8d8ff', name: 'star-metal grips', desc: 'Sky-iron gauntlets. (+3 ATK)', slot: 'gloves', atk: 3, tier: 4 },
    guardian_fists:{ ch: '[', color: '#ffe7a0', name: 'guardian gauntlets', desc: 'Gold-chased war-fists. (+3 ATK, +1 DEF)', slot: 'gloves', atk: 3, def: 1, tier: 5 },
    // ── BRACELETS (wrist) ──
    copper_bangle: { ch: '[', color: '#c88a4a', name: 'copper bangle', desc: 'A plain copper band. (+1 DEF)', slot: 'bracelet', def: 1, tier: 1 },
    iron_wristguard:{ ch: '[', color: '#a8a8b8', name: 'iron wristguard', desc: 'A studded wrist-band. (+1 ATK)', slot: 'bracelet', atk: 1, tier: 2 },
    jade_bracelet: { ch: '[', color: '#7ad0a0', name: 'jade bracelet', desc: 'A cool jade circlet. (+1 DEF, +3 HP)', slot: 'bracelet', def: 1, max_hp_bonus: 3, tier: 3 },
    starmetal_band:{ ch: '[', color: '#a8d8ff', name: 'star-metal band', desc: 'A sky-iron wrist-band. (+2 ATK)', slot: 'bracelet', atk: 2, tier: 4 },
    guardian_torc: { ch: '[', color: '#ffe7a0', name: 'guardian wrist-torc', desc: 'A gold wrist-torc. (+2 ATK, +1 DEF)', slot: 'bracelet', atk: 2, def: 1, tier: 5 },
    // ── BELTS (waist) ──
    rope_belt:     { ch: '(', color: '#8a6a4a', name: 'rope belt', desc: 'A knotted cord. (+3 HP)', slot: 'belt', max_hp_bonus: 3, tier: 1 },
    studded_belt:  { ch: '(', color: '#a8a8b8', name: 'studded belt', desc: 'A riveted war-belt. (+1 DEF, +4 HP)', slot: 'belt', def: 1, max_hp_bonus: 4, tier: 2 },
    steel_girdle:  { ch: '(', color: '#d0d8e0', name: 'steel girdle', desc: 'A plated girdle. (+1 DEF, +6 HP)', slot: 'belt', def: 1, max_hp_bonus: 6, tier: 3 },
    starmetal_sash:{ ch: '(', color: '#a8d8ff', name: 'star-metal sash', desc: 'A sky-iron weave sash. (+1 ATK, +8 HP)', slot: 'belt', atk: 1, max_hp_bonus: 8, tier: 4 },
    guardian_girdle:{ ch: '(', color: '#ffe7a0', name: 'guardian girdle', desc: 'A gold war-girdle. (+2 DEF, +10 HP)', slot: 'belt', def: 2, max_hp_bonus: 10, tier: 5 },
    // ── GREAVES (legs) ──
    leather_leggings:{ ch: '[', color: '#7a5828', name: 'leather leggings', desc: 'Hide leg-wraps. (+1 DEF)', slot: 'greaves', def: 1, tier: 1 },
    bronze_greaves:{ ch: '[', color: '#b88a4a', name: 'bronze greaves', desc: 'Bronze shin-plates. (+2 DEF)', slot: 'greaves', def: 2, tier: 2 },
    steel_cuisses: { ch: '[', color: '#d0d8e0', name: 'steel cuisses', desc: 'Full leg-plate. (+3 DEF)', slot: 'greaves', def: 3, tier: 3 },
    starmetal_legs:{ ch: '[', color: '#a8d8ff', name: 'star-metal greaves', desc: 'Sky-iron leg-harness. (+3 DEF, +4 HP)', slot: 'greaves', def: 3, max_hp_bonus: 4, tier: 4 },
    guardian_legs: { ch: '[', color: '#ffe7a0', name: 'guardian legguards', desc: 'Gold-chased legguards. (+4 DEF)', slot: 'greaves', def: 4, tier: 5 },
    // ── BOOTS (feet) ──
    cloth_shoes:   { ch: '[', color: '#8a6a4a', name: 'cloth shoes', desc: 'Simple shoes. (+1 DEF)', slot: 'boots', def: 1, tier: 1 },
    iron_sabatons: { ch: '[', color: '#a8a8b8', name: 'iron sabatons', desc: 'Plated foot-armor. (+2 DEF)', slot: 'boots', def: 2, tier: 2 },
    swift_boots:   { ch: '[', color: '#7ad0a0', name: 'boots of the swift', desc: 'Light runner\'s boots. (+1 DEF, free-step when alone)', slot: 'boots', def: 1, free_step: true, tier: 3 },
    starmetal_treads:{ ch: '[', color: '#a8d8ff', name: 'star-metal treads', desc: 'Sky-iron boots. (+2 DEF, +4 HP)', slot: 'boots', def: 2, max_hp_bonus: 4, tier: 4 },
    guardian_sabatons:{ ch: '[', color: '#ffe7a0', name: 'guardian sabatons', desc: 'Gold-chased war-boots. (+3 DEF)', slot: 'boots', def: 3, tier: 5 },
    // ── AMULETS (neck) ──
    bone_charm:    { ch: '"', color: '#caa874', name: 'bone charm', desc: 'A carved bone token. (+3 HP)', slot: 'amulet', max_hp_bonus: 3, tier: 1 },
    iron_pendant:  { ch: '"', color: '#a8a8b8', name: 'iron pendant', desc: 'A plain iron pendant. (+1 DEF)', slot: 'amulet', def: 1, tier: 2 },
    jade_amulet:   { ch: '"', color: '#7ad0a0', name: 'jade amulet', desc: 'A jade amulet of vigor. (+1 DEF, +6 HP)', slot: 'amulet', def: 1, max_hp_bonus: 6, tier: 3 },
    amulet_warding:{ ch: '"', color: '#a8d8ff', name: 'amulet of warding', desc: 'A sky-iron amulet that turns poison. (+2 DEF, ignore-poison)', slot: 'amulet', def: 2, ignore_poison: true, tier: 4 },
    amulet_farsight:{ ch: '"', color: '#c8a0ff', name: 'amulet of far-sight', desc: 'A scrying amulet. (+1 DEF, far-sight, +6 HP)', slot: 'amulet', def: 1, far_sight: true, max_hp_bonus: 6, tier: 4 },
    guardian_amulet:{ ch: '"', color: '#ffe7a0', name: 'guardian\'s amulet', desc: 'A gold tower-amulet. (+2 ATK, +2 DEF, +8 HP)', slot: 'amulet', atk: 2, def: 2, max_hp_bonus: 8, tier: 5 },
    // ── RINGS (finger) ──
    ring_iron:     { ch: '=', color: '#a8a8b8', name: 'iron band', desc: 'A plain iron ring. (+1 HP regen feel — +2 HP)', slot: 'ring', max_hp_bonus: 2, tier: 1 },
    ring_jade:     { ch: '=', color: '#7ad0a0', name: 'jade ring', desc: 'A jade ring of health. (+4 HP)', slot: 'ring', max_hp_bonus: 4, tier: 2 },
    ring_steel:    { ch: '=', color: '#d0d8e0', name: 'steel signet', desc: 'A steel war-signet. (+1 ATK, +1 DEF)', slot: 'ring', atk: 1, def: 1, tier: 3 },
    ring_starmetal:{ ch: '=', color: '#a8d8ff', name: 'star-metal ring', desc: 'A sky-iron ring. (+2 ATK)', slot: 'ring', atk: 2, tier: 4 },
    ring_guardian: { ch: '=', color: '#ffe7a0', name: 'guardian\'s ring', desc: 'A gold guardian-ring. (+2 ATK, +2 DEF)', slot: 'ring', atk: 2, def: 2, tier: 5 },
    // ── OFFHAND FOCUS (held) ──
    bone_focus:    { ch: '-', color: '#caa874', name: 'bone focus', desc: 'A carved focus-rod. (+1 DEF)', slot: 'wand', def: 1, charges: 0, hold_focus: true, tier: 2 },
    glass_orb:     { ch: '-', color: '#c8f0e8', name: 'glass focus-orb', desc: 'A Yshan focus-orb. (+1 ATK, +1 DEF)', slot: 'wand', atk: 1, def: 1, charges: 0, hold_focus: true, tier: 3 },
    starmetal_focus:{ ch: '-', color: '#a8d8ff', name: 'star-metal focus', desc: 'A sky-iron focus. (+2 DEF, far-sight)', slot: 'wand', def: 2, far_sight: true, charges: 0, hold_focus: true, tier: 4 },
    // ── LIGHTS ──
    bronze_lantern:{ ch: '~', color: '#e0b860', name: 'bronze lantern', desc: 'A steady bronze lantern — longer light than a torch.', slot: 'light', tier: 2 },
    everflame_lamp:{ ch: '~', color: '#ffd86a', name: 'everflame lamp', desc: 'A guardian-age lamp that does not gutter.', slot: 'light', tier: 4 },

    // ═══ v1.21.20 (#3) SECOND-VARIANT TIERED GEAR (item doubling) ═══
    v2_weapon_t1: { ch: ')', color: '#b88a4a', name: 'rough cutlass', desc: 'A rough cutlass. (+2 ATK)', slot: 'weapon', atk: 2, tier: 1 },
    v2_weapon_t2: { ch: ')', color: '#a8a8b8', name: 'banded cutlass', desc: 'A banded cutlass. (+3 ATK)', slot: 'weapon', atk: 3, tier: 2 },
    v2_weapon_t3: { ch: ')', color: '#d0d8e0', name: 'fluted cutlass', desc: 'A fluted cutlass. (+4 ATK)', slot: 'weapon', atk: 4, tier: 3 },
    v2_weapon_t4: { ch: ')', color: '#8aa8d8', name: 'void-iron cutlass', desc: 'A void-iron cutlass. (+5 ATK)', slot: 'weapon', atk: 5, tier: 4 },
    v2_weapon_t5: { ch: ')', color: '#ffe7a0', name: 'relic cutlass', desc: 'A relic cutlass. (+7 ATK)', slot: 'weapon', atk: 7, tier: 5 },
    v2_shield_t1: { ch: '[', color: '#b88a4a', name: 'rough targe', desc: 'A rough targe. (+1 DEF)', slot: 'shield', def: 1, tier: 1 },
    v2_shield_t2: { ch: '[', color: '#a8a8b8', name: 'banded targe', desc: 'A banded targe. (+2 DEF)', slot: 'shield', def: 2, tier: 2 },
    v2_shield_t3: { ch: '[', color: '#d0d8e0', name: 'fluted targe', desc: 'A fluted targe. (+3 DEF)', slot: 'shield', def: 3, tier: 3 },
    v2_shield_t4: { ch: '[', color: '#8aa8d8', name: 'void-iron targe', desc: 'A void-iron targe. (+3 DEF, +4 HP)', slot: 'shield', def: 3, max_hp_bonus: 4, tier: 4 },
    v2_shield_t5: { ch: '[', color: '#ffe7a0', name: 'relic targe', desc: 'A relic targe. (+4 DEF, +8 HP)', slot: 'shield', def: 4, max_hp_bonus: 8, tier: 5 },
    v2_helmet_t1: { ch: '(', color: '#b88a4a', name: 'rough sallet', desc: 'A rough sallet. (+1 DEF)', slot: 'helmet', def: 1, tier: 1 },
    v2_helmet_t2: { ch: '(', color: '#a8a8b8', name: 'banded sallet', desc: 'A banded sallet. (+2 DEF)', slot: 'helmet', def: 2, tier: 2 },
    v2_helmet_t3: { ch: '(', color: '#d0d8e0', name: 'fluted sallet', desc: 'A fluted sallet. (+3 DEF)', slot: 'helmet', def: 3, tier: 3 },
    v2_helmet_t4: { ch: '(', color: '#8aa8d8', name: 'void-iron sallet', desc: 'A void-iron sallet. (+3 DEF, +4 HP)', slot: 'helmet', def: 3, max_hp_bonus: 4, tier: 4 },
    v2_helmet_t5: { ch: '(', color: '#ffe7a0', name: 'relic sallet', desc: 'A relic sallet. (+4 DEF, +8 HP)', slot: 'helmet', def: 4, max_hp_bonus: 8, tier: 5 },
    v2_armor_t1: { ch: '[', color: '#b88a4a', name: 'rough brigandine', desc: 'A rough brigandine. (+2 DEF)', slot: 'armor', def: 2, tier: 1 },
    v2_armor_t2: { ch: '[', color: '#a8a8b8', name: 'banded brigandine', desc: 'A banded brigandine. (+3 DEF)', slot: 'armor', def: 3, tier: 2 },
    v2_armor_t3: { ch: '[', color: '#d0d8e0', name: 'fluted brigandine', desc: 'A fluted brigandine. (+4 DEF)', slot: 'armor', def: 4, tier: 3 },
    v2_armor_t4: { ch: '[', color: '#8aa8d8', name: 'void-iron brigandine', desc: 'A void-iron brigandine. (+4 DEF, +4 HP)', slot: 'armor', def: 4, max_hp_bonus: 4, tier: 4 },
    v2_armor_t5: { ch: '[', color: '#ffe7a0', name: 'relic brigandine', desc: 'A relic brigandine. (+5 DEF, +8 HP)', slot: 'armor', def: 5, max_hp_bonus: 8, tier: 5 },
    v2_cloak_t1: { ch: '(', color: '#b88a4a', name: 'rough mantle', desc: 'A rough mantle. (+1 DEF)', slot: 'cloak', def: 1, tier: 1 },
    v2_cloak_t2: { ch: '(', color: '#a8a8b8', name: 'banded mantle', desc: 'A banded mantle. (+1 DEF)', slot: 'cloak', def: 1, tier: 2 },
    v2_cloak_t3: { ch: '(', color: '#d0d8e0', name: 'fluted mantle', desc: 'A fluted mantle. (+2 DEF)', slot: 'cloak', def: 2, tier: 3 },
    v2_cloak_t4: { ch: '(', color: '#8aa8d8', name: 'void-iron mantle', desc: 'A void-iron mantle. (+2 DEF, +4 HP)', slot: 'cloak', def: 2, max_hp_bonus: 4, tier: 4 },
    v2_cloak_t5: { ch: '(', color: '#ffe7a0', name: 'relic mantle', desc: 'A relic mantle. (+3 DEF, +8 HP)', slot: 'cloak', def: 3, max_hp_bonus: 8, tier: 5 },
    v2_sleeves_t1: { ch: '[', color: '#b88a4a', name: 'rough bracers', desc: 'A rough bracers. (+1 DEF)', slot: 'sleeves', def: 1, tier: 1 },
    v2_sleeves_t2: { ch: '[', color: '#a8a8b8', name: 'banded bracers', desc: 'A banded bracers. (+1 DEF)', slot: 'sleeves', def: 1, tier: 2 },
    v2_sleeves_t3: { ch: '[', color: '#d0d8e0', name: 'fluted bracers', desc: 'A fluted bracers. (+2 DEF)', slot: 'sleeves', def: 2, tier: 3 },
    v2_sleeves_t4: { ch: '[', color: '#8aa8d8', name: 'void-iron bracers', desc: 'A void-iron bracers. (+2 DEF, +4 HP)', slot: 'sleeves', def: 2, max_hp_bonus: 4, tier: 4 },
    v2_sleeves_t5: { ch: '[', color: '#ffe7a0', name: 'relic bracers', desc: 'A relic bracers. (+3 DEF, +8 HP)', slot: 'sleeves', def: 3, max_hp_bonus: 8, tier: 5 },
    v2_gloves_t1: { ch: '[', color: '#b88a4a', name: 'rough mitts', desc: 'A rough mitts. (+1 ATK)', slot: 'gloves', atk: 1, tier: 1 },
    v2_gloves_t2: { ch: '[', color: '#a8a8b8', name: 'banded mitts', desc: 'A banded mitts. (+2 ATK)', slot: 'gloves', atk: 2, tier: 2 },
    v2_gloves_t3: { ch: '[', color: '#d0d8e0', name: 'fluted mitts', desc: 'A fluted mitts. (+2 ATK)', slot: 'gloves', atk: 2, tier: 3 },
    v2_gloves_t4: { ch: '[', color: '#8aa8d8', name: 'void-iron mitts', desc: 'A void-iron mitts. (+3 ATK)', slot: 'gloves', atk: 3, tier: 4 },
    v2_gloves_t5: { ch: '[', color: '#ffe7a0', name: 'relic mitts', desc: 'A relic mitts. (+3 ATK)', slot: 'gloves', atk: 3, tier: 5 },
    v2_bracelet_t1: { ch: '[', color: '#b88a4a', name: 'rough wristlet', desc: 'A rough wristlet. (+1 DEF)', slot: 'bracelet', def: 1, tier: 1 },
    v2_bracelet_t2: { ch: '[', color: '#a8a8b8', name: 'banded wristlet', desc: 'A banded wristlet. (+1 DEF)', slot: 'bracelet', def: 1, tier: 2 },
    v2_bracelet_t3: { ch: '[', color: '#d0d8e0', name: 'fluted wristlet', desc: 'A fluted wristlet. (+1 DEF)', slot: 'bracelet', def: 1, tier: 3 },
    v2_bracelet_t4: { ch: '[', color: '#8aa8d8', name: 'void-iron wristlet', desc: 'A void-iron wristlet. (+2 DEF)', slot: 'bracelet', def: 2, tier: 4 },
    v2_bracelet_t5: { ch: '[', color: '#ffe7a0', name: 'relic wristlet', desc: 'A relic wristlet. (+2 DEF)', slot: 'bracelet', def: 2, tier: 5 },
    v2_belt_t1: { ch: '(', color: '#b88a4a', name: 'rough war-belt', desc: 'A rough war-belt. (+3 HP)', slot: 'belt', max_hp_bonus: 3, tier: 1 },
    v2_belt_t2: { ch: '(', color: '#a8a8b8', name: 'banded war-belt', desc: 'A banded war-belt. (+4 HP)', slot: 'belt', max_hp_bonus: 4, tier: 2 },
    v2_belt_t3: { ch: '(', color: '#d0d8e0', name: 'fluted war-belt', desc: 'A fluted war-belt. (+6 HP)', slot: 'belt', max_hp_bonus: 6, tier: 3 },
    v2_belt_t4: { ch: '(', color: '#8aa8d8', name: 'void-iron war-belt', desc: 'A void-iron war-belt. (+8 HP)', slot: 'belt', max_hp_bonus: 8, tier: 4 },
    v2_belt_t5: { ch: '(', color: '#ffe7a0', name: 'relic war-belt', desc: 'A relic war-belt. (+10 HP)', slot: 'belt', max_hp_bonus: 10, tier: 5 },
    v2_greaves_t1: { ch: '[', color: '#b88a4a', name: 'rough cuisses', desc: 'A rough cuisses. (+1 DEF)', slot: 'greaves', def: 1, tier: 1 },
    v2_greaves_t2: { ch: '[', color: '#a8a8b8', name: 'banded cuisses', desc: 'A banded cuisses. (+2 DEF)', slot: 'greaves', def: 2, tier: 2 },
    v2_greaves_t3: { ch: '[', color: '#d0d8e0', name: 'fluted cuisses', desc: 'A fluted cuisses. (+3 DEF)', slot: 'greaves', def: 3, tier: 3 },
    v2_greaves_t4: { ch: '[', color: '#8aa8d8', name: 'void-iron cuisses', desc: 'A void-iron cuisses. (+3 DEF, +4 HP)', slot: 'greaves', def: 3, max_hp_bonus: 4, tier: 4 },
    v2_greaves_t5: { ch: '[', color: '#ffe7a0', name: 'relic cuisses', desc: 'A relic cuisses. (+4 DEF, +8 HP)', slot: 'greaves', def: 4, max_hp_bonus: 8, tier: 5 },
    v2_boots_t1: { ch: '[', color: '#b88a4a', name: 'rough striders', desc: 'A rough striders. (+1 DEF)', slot: 'boots', def: 1, tier: 1 },
    v2_boots_t2: { ch: '[', color: '#a8a8b8', name: 'banded striders', desc: 'A banded striders. (+2 DEF)', slot: 'boots', def: 2, tier: 2 },
    v2_boots_t3: { ch: '[', color: '#d0d8e0', name: 'fluted striders', desc: 'A fluted striders. (+1 DEF)', slot: 'boots', def: 1, tier: 3 },
    v2_boots_t4: { ch: '[', color: '#8aa8d8', name: 'void-iron striders', desc: 'A void-iron striders. (+2 DEF, +4 HP)', slot: 'boots', def: 2, max_hp_bonus: 4, tier: 4 },
    v2_boots_t5: { ch: '[', color: '#ffe7a0', name: 'relic striders', desc: 'A relic striders. (+3 DEF, +8 HP)', slot: 'boots', def: 3, max_hp_bonus: 8, tier: 5 },
    v2_amulet_t1: { ch: '"', color: '#b88a4a', name: 'rough talisman', desc: 'A rough talisman. (+3 HP)', slot: 'amulet', max_hp_bonus: 3, tier: 1 },
    v2_amulet_t2: { ch: '"', color: '#a8a8b8', name: 'banded talisman', desc: 'A banded talisman. (+4 HP)', slot: 'amulet', max_hp_bonus: 4, tier: 2 },
    v2_amulet_t3: { ch: '"', color: '#d0d8e0', name: 'fluted talisman', desc: 'A fluted talisman. (+1 DEF, +6 HP)', slot: 'amulet', max_hp_bonus: 6, def: 1, tier: 3 },
    v2_amulet_t4: { ch: '"', color: '#8aa8d8', name: 'void-iron talisman', desc: 'A void-iron talisman. (+1 DEF, +6 HP)', slot: 'amulet', max_hp_bonus: 6, def: 1, tier: 4 },
    v2_amulet_t5: { ch: '"', color: '#ffe7a0', name: 'relic talisman', desc: 'A relic talisman. (+1 DEF, +8 HP)', slot: 'amulet', max_hp_bonus: 8, def: 1, tier: 5 },
    v2_ring_t1: { ch: '=', color: '#b88a4a', name: 'rough circlet', desc: 'A rough circlet. (+2 HP)', slot: 'ring', max_hp_bonus: 2, tier: 1 },
    v2_ring_t2: { ch: '=', color: '#a8a8b8', name: 'banded circlet', desc: 'A banded circlet. (+4 HP)', slot: 'ring', max_hp_bonus: 4, tier: 2 },
    v2_ring_t3: { ch: '=', color: '#d0d8e0', name: 'fluted circlet', desc: 'A fluted circlet. (+1 ATK)', slot: 'ring', atk: 1, tier: 3 },
    v2_ring_t4: { ch: '=', color: '#8aa8d8', name: 'void-iron circlet', desc: 'A void-iron circlet. (+1 ATK, +1 DEF)', slot: 'ring', atk: 1, def: 1, tier: 4 },
    v2_ring_t5: { ch: '=', color: '#ffe7a0', name: 'relic circlet', desc: 'A relic circlet. (+1 ATK, +1 DEF)', slot: 'ring', atk: 1, def: 1, tier: 5 },
    // ═══ v1.21.11 RARE GREET/TOWN TRINKETS (16) ══════════════════════
    // Stingy curios occasionally found in greet, festival, and town
    // scenes. Mostly flavour with good resale (cp); a few give a small
    // edge. Granted at most once per session at low probability.
    tk_jade_die:      { ch: '*', color: '#7ad0a0', name: 'carved jade die', desc: 'A gambler\'s die cut from green jade. Worth a little; lucky, they say.', trinket: true, cp: 900 },
    tk_astrolabe:     { ch: '*', color: '#c8b070', name: 'brass astrolabe-charm', desc: 'A thumb-sized astrolabe that actually turns. (+far-sight while carried)', trinket: true, cp: 1400, carry_far_sight: true },
    tk_reliquary:     { ch: '*', color: '#e8e0c8', name: 'saint\'s fingerbone reliquary', desc: 'A silver reliquary holding a yellowed fingerbone. Pilgrims pay dearly.', trinket: true, cp: 2200 },
    tk_glass_eye:     { ch: '*', color: '#a8c8d8', name: 'glass eye', desc: 'A convincing glass eye that seems to follow thee.', trinket: true, cp: 600 },
    tk_paper_crane:   { ch: '*', color: '#d8d8e0', name: 'folded paper crane', desc: 'An origami crane, creased soft with handling. Someone loved it once.', trinket: true, cp: 300 },
    tk_war_medal:     { ch: '*', color: '#caa030', name: 'tarnished war-medal', desc: 'A campaign medal from a war no one names now. (+1 morale-feel: +2 HP)', trinket: true, cp: 1100, max_hp_bonus: 2 },
    tk_scrying_lens:  { ch: '*', color: '#9ad0d8', name: 'cracked scrying-lens', desc: 'A lens that briefly clouds with far-off scenes, then clears.', trinket: true, cp: 1600 },
    tk_worry_stone:   { ch: '*', color: '#5a5a64', name: 'obsidian worry-stone', desc: 'A black stone worn smooth by anxious thumbs.', trinket: true, cp: 400 },
    tk_brass_bell:    { ch: '*', color: '#caa040', name: 'singing brass bell', desc: 'A tiny bell that hums a clear note when shaken.', trinket: true, cp: 700 },
    tk_cat_paw:       { ch: '*', color: '#8a6a4a', name: 'mummified cat\'s paw', desc: 'A dried paw on a thong — a sailor\'s luck-charm. (+1 DEF feel)', trinket: true, cp: 800, def: 1 },
    tk_star_chart:    { ch: '*', color: '#a8c0ff', name: 'star-chart fragment', desc: 'A torn corner of a spelljammer chart, edges gilt.', trinket: true, cp: 1300 },
    tk_lapel_pin:     { ch: '*', color: '#c89090', name: 'enamel lapel-pin', desc: 'A little enamelled pin in some house\'s colours.', trinket: true, cp: 500 },
    tk_toy_soldier:   { ch: '*', color: '#9a7a4a', name: 'child\'s carved soldier', desc: 'A whittled wooden soldier, paint half-worn. It steadies the hand. (+1 ATK feel)', trinket: true, cp: 600, atk: 1 },
    tk_lakemem_vial:  { ch: '*', color: '#7ab0d0', name: 'vial of Lake-Mem water', desc: 'Clear water from the living lake, stoppered with wax. Survivors prize it.', trinket: true, cp: 1500 },
    tk_infernite_coin:{ ch: '*', color: '#9a5aca', name: 'Infernite coin', desc: 'A coin stamped with the Hollow crown. Cold to the touch; spends anywhere, uneasily.', trinket: true, cp: 1800 },
    tk_amber_bee:     { ch: '*', color: '#e0a040', name: 'bee in amber', desc: 'A single bee caught in a bead of old amber. Tiny, perfect, ancient.', trinket: true, cp: 2000 },

    // Corpses are world-state, not inventory; rendered with the food glyph
    corpse:        { ch: ',', color: '#6a1212', name: 'corpse' },
  };

  // v1.21.8: pull every tiered gear kind out of G, grouped by tier, so
  // the spawner can favour better gear deeper in / later planes.
  const TIERED_GEAR = (function () {
    const byTier = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    for (const k in G) {
      const d = G[k];
      if (d && d.tier && byTier[d.tier]) byTier[d.tier].push(k);
    }
    return byTier;
  })();

  // v1.21.23: expose the item dictionary so other scenes (BattleScene)
  // can look up gear slots/stats — e.g. to loan spare worn-gear to allied
  // units during a fight and read it back afterwards.
  if (typeof global !== 'undefined') global.ITEM_DEFS = G;

  // v1.21.32: shared sell valuation. The Void Bazaar (SpelljammerScene)
  // needs to buy back goods at the SAME gp the roguelike merchants pay,
  // so expose the price logic globally. Mirrors the hand-tuned table in
  // _sellPriceGp; falls back to stat-derived value (6 gp/atk, 4 gp/def).
  if (typeof global !== 'undefined' && !global.SELL_PRICE_GP) {
    const SELL_TABLE = {
      ration: 1, antidote_herb: 2, heal_potion: 4, cure_potion: 10, small_flask: 1,
      scroll: 3, scroll_ward: 7, focus_stone: 8, torch: 1, whet: 5,
      wand_spark: 10, wand_frost: 14, spice_extract: 12, house_ration: 2, smoked_fish: 1,
      signet_low: 15, signet_upper: 35, veiled_charm: 18, scroll_recall: 9,
      kelp_ration: 3, rain_charm: 11, pane_lens: 6, fracture_oil: 8, tide_lantern: 10, ember_lump: 7,
      salt_spear: 12, oilskin_cuirass: 14, obsidian_edge: 22, glass_panoply: 26,
      coral_trident: 28, barnacle_helm: 18, pyre_blade: 38, sun_iron_buckler: 30,
      hinge_sword: 72, wraith_mail: 66,
      ring_vigor: 10, ring_edge: 12, ring_warding: 10, bone_bracelet: 4, iron_bracelet: 6,
      wool_cloak: 5, leather_belt: 3, leather_boots: 4, leather_gloves: 4,
      wooden_shield: 6, iron_cap: 7, iron_greaves: 8, bone_bracers: 6
    };
    global.SELL_PRICE_GP = function (kind) {
      if (Object.prototype.hasOwnProperty.call(SELL_TABLE, kind)) return SELL_TABLE[kind];
      const def = G[kind] || {};
      let v = 0;
      if (def.atk) v += def.atk * 6;
      if (def.def) v += def.def * 4;
      return v;
    };
  }

  // v1.21.19 (#4): PET ABILITIES. Keyed by pet kind so the ability
  // survives taming/purchase/save (the battle re-derives it from kind).
  // Each entry is a small set of squad deltas + optional on-hit/upkeep
  // flags that BattleScene applies when a pet joins the line. Effects
  // reuse existing battle systems (venom upkeep, def/atk, regen).
  if (typeof global !== 'undefined') {
    global.PET_ABILITIES = {
      // exotics
      moonweft:    { ability: 'swift',    def: 2, desc: 'hard to hit' },
      voidmarmot:  { ability: 'scout',    def: 1, atk: 1, desc: 'wary, sees the unseen' },
      ashrook:     { ability: 'keen',     atk: 2, desc: 'strikes for the eyes' },
      saltfox:     { ability: 'venomous', atk: 1, venom: true, desc: 'salt-bite festers' },
      glasswurm:   { ability: 'tough',    maxhp: 6, atk: 1, desc: 'glassy hide' },
      cinderling:  { ability: 'ember',    atk: 1, burn: true, desc: 'smouldering touch' },
      tideturtle:  { ability: 'armored',  def: 4, maxhp: 6, desc: 'barnacled shell' },
      gloomcat:    { ability: 'fierce',   atk: 3, desc: 'kills fast and first' },
      boneharrier: { ability: 'pack',     packAtk: true, desc: '+ATK per ally near' },
      dustmoth:    { ability: 'regen',    regen: 2, desc: 'mending-dust each turn' },
      // wild-tameable
      kobold:      { ability: 'pack',     packAtk: true, desc: 'bolder in numbers' },
      murmurer:    { ability: 'venomous', venom: true, desc: 'drowned-water bite' },
      husk:        { ability: 'ember',    burn: true, atk: 1, desc: 'cinder-hot grasp' }
    };
  }

  // v1.21.11: the 16 rare trinket kinds, exposed for greet/festival/town
  // scenes, plus a deliberately stingy grant: at most ONE per session,
  // and only on a low-probability roll. Most playthroughs see zero or one.
  if (typeof global !== 'undefined') {
    global.GREET_TRINKETS = [
      'tk_jade_die', 'tk_astrolabe', 'tk_reliquary', 'tk_glass_eye',
      'tk_paper_crane', 'tk_war_medal', 'tk_scrying_lens', 'tk_worry_stone',
      'tk_brass_bell', 'tk_cat_paw', 'tk_star_chart', 'tk_lapel_pin',
      'tk_toy_soldier', 'tk_lakemem_vial', 'tk_infernite_coin', 'tk_amber_bee'
    ];
    // p defaults to a stingy 0.12; returns the granted kind label or null.
    global.tryGrantTrinket = function (p) {
      const R = global.RIXLOR;
      if (!R || !Array.isArray(R.inventory)) return null;
      if (R._trinketFoundThisSession) return null;
      if (Math.random() >= (p == null ? 0.12 : p)) return null;
      const pool = global.GREET_TRINKETS;
      const kind = pool[Math.floor(Math.random() * pool.length)];
      R.inventory.push({ kind: kind });
      R._trinketFoundThisSession = true;
      return kind;
    };
  }

  class MinesScene extends Phaser.Scene {
    constructor() { super({ key: 'MinesScene' }); }

    init(data) {
      this.fresh = !!(data && data.fresh);
      this._merchantButtons = null;   // v1.21.20: drop stale click-panel refs
      // v1.15: On a TRULY fresh new game (chosen from Splash after a
      // prior run), the persistent singletons RIXLOR and MONEY may
      // still carry leftover state from the previous playthrough
      // because BootScene only runs once per page load. Reset them
      // here so a new game starts clean: no inherited omen, no
      // stockpiled pets, no leftover intrinsics, no purse from the
      // previous Rixlor's adventures.
      if (this.fresh) {
        if (global.RIXLOR) {
          // Re-construct in place so all references stay valid.
          const fresh = new RixlorEntity();
          for (const k of Object.keys(fresh)) global.RIXLOR[k] = fresh[k];
        }
        if (global.MONEY) {
          const freshMoney = new MoneyManager();
          // Re-grant the starting stipend (matches BootScene init).
          freshMoney.gain({ gp: 2, sp: 5 });
          // Copy fresh state into the existing singleton.
          global.MONEY._totalCp = freshMoney._totalCp;
          global.MONEY.lifetimeEarned = freshMoney.lifetimeEarned;
          global.MONEY.lifetimeSpent = freshMoney.lifetimeSpent;
        }
      }
      this.resumed = data && data.resumed;
      // v0.8.17: a descent carries forward the chapter + player stats +
      // inventory so create() does NOT reset to a fresh Mines L1. Without
      // this, scene.restart() looped the player back to level 1 every
      // descent (the create() player-init was unconditional).
      this.descent = data && data.descent;
      // v1.5: biome selects per-planet visual config (glyphs, colors,
      // ambient overlays). Carried through descents.
      this.biome = (data && data.biome)
                || (data && data.descent && data.descent.biome)
                || 'jord';
      this._biomeCfg = BIOMES[this.biome] || BIOMES.jord;
      // v1.6: SURFACE MODE. When true, MinesScene is being used for a
      // single-level planet roguelike (Vael surface, in v1.6's release).
      // The "stairs" glyph becomes a beacon that EXITS to exitsTo /
      // exitsToData rather than descending another level. No multi-level
      // chapter cycling.
      this.surface = !!(data && data.surface);
      this.exitsTo = data && data.exitsTo;
      this.exitsToData = data && data.exitsToData;
      // v1.8: AFTERMATH MODE. After a battle, Rixlor walks the field.
      // Different feel from pre-battle surface: he starts wounded (HP
      // carried from the battle), the loot is from the dead enemy line,
      // and there's a hiding entity that may emerge when he draws close.
      // The biome and map generator are SHARED with pre-battle surface;
      // only the spawn tables and the tension change.
      this.aftermath = !!(data && data.aftermath);
      // Optional: state from the battle that just ended — Rixlor's HP,
      // any squad survivors, the tactician's fate. v1.8 only uses HP.
      this.battleState = data && data.battleState;
      // v1.18: also read playerState (the standard cross-scene transport
      // object). BattleScene merges it into nextSceneData on victory;
      // aftermath uses HP from it.
      this.playerState = data && data.playerState;
      // The aftermath has a "turn budget" — the planet is closing. Each
      // turn elapsed past the budget, the storm/cinder/tide rises and
      // damages Rixlor. Default 40 turns; biome-overridable.
      this.aftermathBudget = (data && data.aftermathBudget) || 40;

      // v1.21.4: RESTORE SCENE POSITION ON LOAD. A resumed save now
      // carries the biome, mode flags, depth, and onward exit chain that
      // were active when the player saved. Apply them over the defaults
      // so loading drops Rixlor back at the saved stage (the right
      // planet surface / aftermath / mines depth) instead of a fresh
      // jord underground L1. (Older saves lack these fields — they fall
      // back to the previous behaviour, i.e. a jord level, which is the
      // best we can do for a pre-v1.21.4 save.)
      if (this.resumed) {
        const r = this.resumed;
        if (r.biome) { this.biome = r.biome; this._biomeCfg = BIOMES[this.biome] || BIOMES.jord; }
        if (typeof r.surface === 'boolean') this.surface = r.surface;
        if (typeof r.aftermath === 'boolean') this.aftermath = r.aftermath;
        if (r.exitsTo) this.exitsTo = r.exitsTo;
        if (r.exitsToData) this.exitsToData = r.exitsToData;
        // depth is restored via the player object (r.player.depth); the
        // map generator reads this.player.depth for underground levels.
      }
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      // v0.8.11: explicit fade-in from black. The Splash scene's
      // _startNewGame does a fade-to-black-then-scene.start. Each Phaser
      // scene has its own camera so this *should* not be needed, but
      // defending against any state-leak between scenes that could
      // leave us starting at zero alpha.
      this.cameras.main.fadeIn(400, 0, 0, 0);

      // Background
      this.add.rectangle(W/2, H/2, W, H, 0x0a0805).setDepth(0);

      // Generate map
      this.map = this._generateMap();
      this.entities = [];   // {x,y,kind,hp,maxhp,name}
      this.items = [];      // {x,y,kind}
      this.corpses = [];
      this.seen = new Set();    // cells the player has ever seen
      this.visible = new Set(); // currently visible cells

      // v1.20.18: embedded treasures + tunneling-only items in wall
      // cells. Place 4-6 treasures (coins + gems, biased toward gems)
      // and at most 1 tunneling-only unique item per scene. Pick wall
      // cells that are NOT adjacent to floor (so the user has to dig
      // through MULTIPLE walls to reach them — "a decent distance away
      // from any corridor.")
      this.embedded = this._spawnEmbeddedTreasures();

      // Place player at first room center. v1.6: surface mode overrides
      // this so the player spawns at the WEST edge mid-row, mirroring
      // the east-edge beacon. This guarantees the spawn is on the same
      // row the beacon-corridor logic anchors to, eliminating wall-
      // landing crashes when room-center happens to be a wall cell.
      const startRoom = this.map.rooms[0];
      const spawnX = this.surface ? 2 : Math.floor(startRoom.x + startRoom.w/2);
      const spawnY = this.surface ? Math.floor(ROWS / 2) : Math.floor(startRoom.y + startRoom.h/2);

      // v0.8.17: decide where the player state comes from.
      //   - this.descent : carried forward from a previous Mines level
      //   - this.resumed  : loaded from a save slot
      //   - otherwise     : a brand-new Mines L1 character
      const carried = this.descent || this.resumed || null;

      if (carried && carried.player) {
        // Carry stats forward; only the map position is fresh for the new level.
        this.player = Object.assign({}, carried.player);
        this.player.x = spawnX;
        this.player.y = spawnY;
        // Make sure the v0.8.14 status fields exist even on old saves.
        if (typeof this.player.poison !== 'number') this.player.poison = 0;
        if (typeof this.player.regenTick !== 'number') this.player.regenTick = 0;

        // Inventory / equipment carry forward.
        // v1.4: new shape — inventory is a list of {kind, count?} entries
        // and equipment is a slot-keyed map. Old saves carried wielded/worn
        // /wornRing integer indices; migrate them in.
        this.inventory = carried.inventory ? carried.inventory.map(it => ({ ...it }))
                                           : [{ kind: 'rusted_dagger' }, { kind: 'dried_meat' }];
        this.equipment = this._freshEquipment();
        if (carried.equipment && typeof carried.equipment === 'object') {
          // New-shape save: copy slot-by-slot, defensively.
          for (const s of WEAR_SLOTS) {
            if (carried.equipment[s]) this.equipment[s] = { ...carried.equipment[s] };
          }
        } else {
          // Old-shape save: integer indices into inventory. Move those
          // items into equipment and remove them from the inventory array.
          const indicesToRemove = [];
          const moveInvToSlot = (idx, slot) => {
            if (idx === null || idx === undefined || !this.inventory[idx]) return;
            const def = G[this.inventory[idx].kind];
            if (!def) return;
            this.equipment[slot] = { kind: this.inventory[idx].kind };
            indicesToRemove.push(idx);
          };
          if (carried.wielded !== undefined && carried.wielded !== null)
            moveInvToSlot(carried.wielded, 'wielded');
          if (carried.worn !== undefined && carried.worn !== null)
            moveInvToSlot(carried.worn, 'body');
          if (carried.wornRing !== undefined && carried.wornRing !== null)
            moveInvToSlot(carried.wornRing, 'finger1');
          // Remove in descending order so indices stay valid.
          indicesToRemove.sort((a, b) => b - a).forEach(i => this.inventory.splice(i, 1));
        }
        this.litTorch = (carried.litTorch !== undefined) ? carried.litTorch : false;
        this.ward     = (carried.ward !== undefined)    ? carried.ward    : false;
      } else if (this.surface && global.RIXLOR) {
        // v1.6: SURFACE MODE. The Vael surface scene starts mid-career —
        // Rixlor is post-Firenight, post-Spelljammer, well past the
        // initiation. Seed stats from the persistent RIXLOR entity rather
        // than fresh-Mines-L1 numbers.
        const c = global.RIXLOR.core;
        // v1.18: aftermath honors the playerState HP from the just-
        // finished battle. Walking the field wounded is part of the
        // aftermath feel.
        let startHp = c.hp || 32;
        let startMaxHp = c.maxhp || 32;
        if (this.aftermath && this.playerState && typeof this.playerState.hp === 'number') {
          startHp = Math.max(1, this.playerState.hp);  // at least 1 — they survived
          startMaxHp = this.playerState.maxhp || startMaxHp;
        }
        // v1.19: if playerState has the full snapshot (hp + inventory +
        // equipment), use those values directly so the player's loadout
        // carries forward intact across every scene transition. The
        // RIXLOR.core values are still the fallback baseline.
        const ps = this.playerState;
        const hasFullState = ps && typeof ps.hp === 'number' &&
                             Array.isArray(ps.inventory);
        this.player = {
          x: spawnX,
          y: spawnY,
          hp: hasFullState ? Math.max(1, ps.hp) : startHp,
          maxhp: hasFullState ? (ps.maxhp || startMaxHp) : startMaxHp,
          atk: hasFullState ? (ps.atk || c.atk || 9) : (c.atk || 9),
          def: hasFullState ? (ps.def || c.def || 4) : (c.def || 4),
          hunger: hasFullState && typeof ps.hunger === 'number' ? ps.hunger : 100,
          level: hasFullState ? (ps.level || c.level || 5) : (c.level || 5),
          xp: hasFullState ? (ps.xp || 0) : (c.xp || 0),
          // v1.18.2: ALWAYS honor playerState.kills/score when present.
          kills: (ps && typeof ps.kills === 'number') ? ps.kills : 0,
          score: (ps && typeof ps.score === 'number') ? ps.score : 0,
          turn: 0,
          chapter: this.aftermath
            ? (this._biomeCfg && this._biomeCfg.name ? this._biomeCfg.name : this.biome) + ' Aftermath'
            : ((this._biomeCfg && this._biomeCfg.name ? this._biomeCfg.name : this.biome) + ' Surface'),
          poison: hasFullState ? (ps.poison || 0) : 0,
          regenTick: hasFullState ? (ps.regenTick || 0) : 0
        };
        if (hasFullState) {
          // v1.19: inventory and equipment ride along intact. The "starter
          // kit + armory merge" path is skipped — playerState already has
          // the post-transition state.
          this.inventory = ps.inventory.map(it => Object.assign({}, it));
          this.equipment = this._freshEquipment();
          if (ps.equipment && typeof ps.equipment === 'object') {
            for (const s of WEAR_SLOTS) {
              if (ps.equipment[s]) this.equipment[s] = Object.assign({}, ps.equipment[s]);
            }
          }
          // v1.20.21: re-apply tunneling-unique special-ability flags
          // from the restored equipment so they persist across scenes.
          // (Stat bonuses are baked into playerState.atk/def/maxhp; only
          // the boolean ability flags need re-deriving.)
          this._forEachEquipped((def) => {
            if (def.ignore_poison) this.player._ignorePoison = true;
            if (def.far_sight) this.player._farSight = true;
            if (def.fire_touch) this.player._fireTouch = true;
            if (def.vorpal_earth) this.player._vorpalEarth = true;
            if (def.free_step) this.player._freeStep = true;
          });
          this.litTorch = !!ps.litTorch;
          this.ward = !!ps.ward;
          // v1.20.5: ALSO merge any pushes to RIXLOR.inventory that
          // happened BETWEEN surface scenes — festival gifts, Spelljammer
          // armory purchases on subsequent transits, etc. Prior code
          // only merged on the FIRST surface (kit-fallback path), so
          // gifts pushed to RIXLOR.inventory after that were lost.
          if (global.RIXLOR && Array.isArray(global.RIXLOR.inventory) && global.RIXLOR.inventory.length) {
            for (const pushed of global.RIXLOR.inventory) {
              if (!pushed || !pushed.kind) continue;
              const def = G[pushed.kind];
              if (!def) continue;
              const existing = this.inventory.find(s => s.kind === pushed.kind);
              if (existing && (def.slot === 'consumable' || def.slot === 'scroll' ||
                              def.slot === 'use_immediate' || _isStackable(def.slot))) {
                existing.count = (existing.count || 1) + (pushed.count || 1);
              } else if (this.inventory.length < INV_CAP) {
                this.inventory.push({ kind: pushed.kind, count: pushed.count || 1 });
              }
            }
            global.RIXLOR.inventory = [];   // consumed
          }
        } else {
          // Surface kit: a reasonable mid-career set (FIRST surface only).
          this.inventory = [
            { kind: 'ration', count: 3 },
            { kind: 'healherb', count: 2 }
          ];
          // v1.16: MERGE armory purchases from RIXLOR.inventory. Items
          // bought at the Spelljammer armory (via the [B] key during the
          // cinematic) live on RIXLOR.inventory; they were vanishing on
          // planetfall because surface-init reset this.inventory from
          // scratch. Now we fold them in (stack-aware) AND clear them
          // off RIXLOR.inventory so they don't double-grant.
          if (global.RIXLOR && Array.isArray(global.RIXLOR.inventory) && global.RIXLOR.inventory.length) {
            for (const purchased of global.RIXLOR.inventory) {
              if (!purchased || !purchased.kind) continue;
              const def = G[purchased.kind];
              if (!def) continue;
              const existing = this.inventory.find(s => s.kind === purchased.kind);
              if (existing && (def.slot === 'consumable' || def.slot === 'scroll' ||
                              def.slot === 'use_immediate' || _isStackable(def.slot))) {
                existing.count = (existing.count || 1) + (purchased.count || 1);
              } else {
                this.inventory.push({ ...purchased });
              }
            }
            global.RIXLOR.inventory = [];   // consumed
          }
          this.equipment = this._freshEquipment();
          this.equipment.wielded = { kind: 'rusted_dagger' };
          this.equipment.neck1   = { kind: 'family_charm' };
          this.equipment.body    = { kind: 'crude_leather' };
          this.litTorch = false;
          this.ward = false;
          // Apply equipment stat bonuses
          this.player.atk += G.rusted_dagger.atk;
          if (G.crude_leather && G.crude_leather.def) this.player.def += G.crude_leather.def;
        }
      } else {
        // Brand-new character (fresh Mines L1).
        this.player = {
          x: spawnX,
          y: spawnY,
          hp: 18, maxhp: 18,
          atk: 4, def: 1,
          hunger: 100, // ticks down
          level: 1,
          xp: 0,
          kills: 0,
          score: 0,
          turn: 0,
          chapter: 'Mines L1',
          // v0.8.14: status & regeneration (Angband-style)
          poison: 0,
          regenTick: 0
        };
        // v1.4: starting kit. The dagger is now AUTO-WIELDED on creation
        // (immediately moves from inventory to equipment.wielded). The
        // dried meat sits in inventory, and the family charm starts already
        // worn around the neck — it's the persistent talisman.
        this.inventory = [
          { kind: 'dried_meat' },
        ];
        this.equipment = this._freshEquipment();
        this.equipment.wielded = { kind: 'rusted_dagger' };
        this.equipment.neck1   = { kind: 'family_charm' };
        this.litTorch = false;
        this.ward = false;
        // Apply starting wielded bonus
        this.player.atk += G.rusted_dagger.atk;
      }

      // Which Mines level are we on? (drives the title + arrival message)
      this.levelN = parseInt((this.player.chapter || 'Mines L1').split('L')[1] || '1', 10);

      // v0.8.19: this is a roguelike-genre stage. Register it with the
      // persistent core, and if Rixlor has reached the elite tier (via
      // renown earned in ANY genre), apply his Kensai-edge here: a small
      // flat atk bonus. The regen edge is read live in _tickWorld.
      if (global.RIXLOR) {
        global.RIXLOR.enterGenre('roguelike');
        this._eliteRogue = global.RIXLOR.eliteEffect('roguelike');
        if (this._eliteRogue.active) {
          this.player.atk += this._eliteRogue.atkBonus;
        }
      } else {
        this._eliteRogue = { active: false, atkBonus: 0, regenShave: 0 };
      }

      // Populate enemies/items in non-start rooms (v0.8.14: richer mix
      // now including healing potions and medical herbs)
      // Determine level for scaling (levelN is parsed just below in older
      // builds; compute locally so spawn can use it).
      const lvlForSpawn = parseInt((this.player.chapter || 'Mines L1').split('L')[1] || '1', 10);
      for (let i = 1; i < this.map.rooms.length; i++) {
        const r = this.map.rooms[i];
        const rng = Math.random();
        // v1.20.1: deeper levels diversify the spawn pool. Levels 1-2
        // are mostly orc/kobold; level 3+ introduces goblin sappers
        // and salt-beetles; level 5+ adds cave-grubs and lichen-
        // stalkers; level 7+ brings Digal marauders and (rarely) a
        // ghaur-watcher (which foreshadows the branch choice).
        if (rng < 0.40) {
          this._spawnEnemy('orc', r);
        } else if (rng < 0.65) {
          this._spawnEnemy('kobold', r);
        } else if (rng < 0.75 && lvlForSpawn >= 3) {
          this._spawnEnemy('goblin_sapper', r);
        } else if (rng < 0.82 && lvlForSpawn >= 3) {
          this._spawnEnemy('salt_beetle', r);
        } else if (rng < 0.87 && lvlForSpawn >= 5) {
          this._spawnEnemy('cave_grub', r);
        } else if (rng < 0.91 && lvlForSpawn >= 5) {
          this._spawnEnemy('lichen_stalker', r);
        } else if (rng < 0.94 && lvlForSpawn >= 7) {
          this._spawnEnemy('digal_marauder', r);
        } else if (rng < 0.96 && lvlForSpawn >= 7) {
          this._spawnEnemy('ghaur_watcher', r);
        } else if (rng < 0.85) {
          // Fallback to ensure most rooms get *something* at low levels.
          this._spawnEnemy('kobold', r);
        }
        // v1.14: COIN AND GEM ROLLS (additive — separate from item roll).
        // ~35% chance of a coin pile per room. Deeper levels yield richer
        // piles via MoneyManager.rollCoinPile.
        // v1.15: Takalu's active omen multiplies the pile value (1.5x-3x)
        // and lifts the spawn rate to ~50% — the riddle's "directional
        // truth" made mechanical.
        const omen = global.RIXLOR && global.RIXLOR.takaluOmen;
        const coinChance = omen ? 0.50 : 0.35;
        const gemChance  = omen ? 0.14 : 0.06;
        if (Math.random() < coinChance && global.MONEY) {
          let cp = global.MONEY.rollCoinPile(lvlForSpawn);
          cp = global.MONEY.amplifyByOmen(cp);
          this._spawnCoinPile(r, cp);
        }
        // ~6% chance of a gem per room. Rare and chunky; level-scaled tier.
        if (Math.random() < gemChance && global.MONEY) {
          const gem = global.MONEY.rollGemValue(lvlForSpawn);
          gem.cp = global.MONEY.amplifyByOmen(gem.cp);
          this._spawnGem(r, gem);
        }
        // Item drops. Deeper levels (v0.8.20) start yielding the richer
        // item classes: rings (=), wands (-), torches (~), ward-scrolls.
        // v1.12: tripe rations sprinkled in at ~12% — common enough that
        // players find some early for pet-taming.
        const itemRng = Math.random();
        if (itemRng < 0.12) this._spawnItem('tripe_ration', r);
        else if (itemRng < 0.24) this._spawnItem('ration', r);
        else if (itemRng < 0.32) this._spawnItem('dried_meat', r);
        else if (itemRng < 0.40) this._spawnItem('small_flask', r);
        else if (itemRng < 0.48) this._spawnItem('healherb', r);
        else if (itemRng < 0.55) this._spawnItem('heal_potion', r);
        else if (itemRng < 0.60) this._spawnItem('antidote_herb', r);
        else if (itemRng < 0.65) this._spawnItem('cure_potion', r);
        else if (itemRng < 0.72) this._spawnItem('crude_leather', r);
        else if (itemRng < 0.78) this._spawnItem('rusted_dagger', r);
        else if (itemRng < 0.84) this._spawnItem('whet', r);
        else if (itemRng < 0.89) this._spawnItem('scroll', r);
        else if (itemRng < 0.94) {
          // Level-scaled rich finds (rings/wands/torch/scroll/focus).
          if (lvlForSpawn >= 2) {
            const rich = ['ring_vigor', 'ring_edge', 'ring_warding',
                          'wand_spark', 'wand_frost', 'torch', 'scroll_ward',
                          'focus_stone'];
            this._spawnItem(rich[Math.floor(Math.random() * rich.length)], r);
          } else {
            // L1 gets a torch or ward-scroll occasionally
            this._spawnItem(Math.random() < 0.5 ? 'torch' : 'scroll_ward', r);
          }
        }
        else if (itemRng < 0.99) {
          // v1.5: armor pieces filling SlothMUD wear slots. Spread across
          // Mines descents so the player gradually kits out — each piece
          // is mild (+1 DEF, occasionally +HP) but cumulative.
          // v1.18.2: ranged weapons + ammo seeded so the player encounters
          // the 'loaded' slot organically. Arrows stack so finding 5 in
          // a row reads as a quiver.
          // v1.21.8: tier-aware wear pool — better gear deeper in.
          const wearPool = this._tieredWearPool(lvlForSpawn).concat([
            // ammo + flavor items remain common at every depth
            'short_bow', 'sling', 'arrow', 'arrow', 'arrow', 'sling_stone', 'bolt',
            'signet_low', 'veiled_charm', 'house_ration', 'spice_extract',
            'smoked_fish', 'folding_token', 'scroll_recall'
          ]);
          this._spawnItem(wearPool[Math.floor(Math.random() * wearPool.length)], r);
        }
        // else: nothing in this room
      }
      // Guarantee at least one wand and one ring somewhere on L2+ so the
      // new commands always have something to act on.
      if (lvlForSpawn >= 2 && this.map.rooms.length > 2) {
        this._spawnItem('wand_spark', this.map.rooms[1]);
        this._spawnItem('ring_edge', this.map.rooms[Math.min(2, this.map.rooms.length - 1)]);
      }

      // ── v1.6/1.7: surface-mode spawns (per-biome) ─────────────────────
      // The Mines spawn loop above starts at room[1] so it skips the
      // single synthetic surface room. Instead scatter biome-flavored
      // content across the open map: ambient horrors from the bestiary
      // plus plane-themed loot. Each biome has its own table; if a biome
      // isn't listed here the surface gets only the player + beacon.
      // v1.18.1: aftermath mode skips this block entirely — it has its
      // own enemy and loot tables (AFTERMATH_TABLES below). Without
      // this gate, aftermath fields were double-populated with both
      // surface mourners AND surface combat enemies.
      if (this.surface && !this.aftermath) {
        // v1.20.4: each biome's `enemyPool` is a weighted list of
        // enemy variants. _pickFromPool() draws a fresh kind per spawn,
        // so a single surface visit shows 3-4 different creatures
        // instead of 3-4 copies of the same one. The single-kind
        // `enemy:` is preserved as a guarantee-fallback if a pool
        // entry's def isn't found in G.
        const SURFACE_TABLES = {
          vael: {
            enemy: { kind: 'murmurer', name: 'Drowned Murmurer',
                     hp: 12, maxhp: 12, atk: 4 },
            enemyPool: [
              { kind: 'murmurer',     name: 'Drowned Murmurer',
                hp: 12, maxhp: 12, atk: 4, weight: 4 },
              { kind: 'storm_skate',  name: 'Storm-Skate',
                hp: 9,  maxhp: 9,  atk: 5, weight: 3 },     // glides between kelp-ridges
              { kind: 'wreck_walker', name: 'Wreck-Walker',
                hp: 16, maxhp: 16, atk: 4, weight: 2 },     // slow, tough
              { kind: 'pact_holder',  name: 'Pact-Holder',
                hp: 10, maxhp: 10, atk: 6, weight: 2 },     // small treaty corpse, sharp
              { kind: 'rain_idol',    name: 'Weeping Rain-Idol',
                hp: 14, maxhp: 14, atk: 3, weight: 1 }      // rare; rains-mourner
            ],
            enemyCount: [3, 5],
            // v1.14: Vael loot now includes the salt-honed spear and
            // oilskin cuirass (tier-1 planar). Old base pieces still
            // appear so Rixlor sometimes finds a fallback.
            loot: ['salt_spear', 'oilskin_cuirass',
                   'bone_bracelet', 'wool_cloak', 'focus_stone',
                   'ration', 'small_flask', 'healherb',
                   // v1.20.4 Vael additions
                   'kelp_ration', 'kelp_ration', 'rain_charm'],
            lootCount: [4, 7]
          },
          yshan: {
            enemy: { kind: 'reflective', name: 'Glass Reflective',
                     hp: 18, maxhp: 18, atk: 6,
                     horror: 'glass_reflective' },
            enemyPool: [
              { kind: 'reflective',    name: 'Glass Reflective',
                hp: 18, maxhp: 18, atk: 6, weight: 3,
                horror: 'glass_reflective' },
              { kind: 'pane_bearer',   name: 'Pane-Bearer',
                hp: 14, maxhp: 14, atk: 5, weight: 3 },     // glass-armored
              { kind: 'shard_drinker', name: 'Shard-Drinker',
                hp: 11, maxhp: 11, atk: 7, weight: 2 },     // light-eating, sharp
              { kind: 'sere_wraith',   name: 'Sere Wraith',
                hp: 13, maxhp: 13, atk: 5, weight: 2 },     // wind-mourner
              { kind: 'glass_widow',   name: 'Glass Widow',
                hp: 20, maxhp: 20, atk: 6, weight: 1,
                horror: 'tactician' }                       // rare, tactician
            ],
            enemyCount: [3, 5],
            // v1.14: Yshan adds obsidian-edged dagger + glass panoply.
            loot: ['obsidian_edge', 'glass_panoply',
                   'iron_cap', 'iron_greaves', 'leather_belt',
                   'focus_stone', 'ration', 'scroll_ward',
                   // v1.20.4 Yshan additions
                   'pane_lens', 'fracture_oil', 'fracture_oil'],
            lootCount: [4, 7]
          },
          mire: {
            enemy: { kind: 'shoal', name: 'Funeral Shoal',
                     hp: 22, maxhp: 22, atk: 4,
                     morale: 200, horror: 'funeral_shoal' },
            enemyPool: [
              { kind: 'shoal',          name: 'Funeral Shoal',
                hp: 22, maxhp: 22, atk: 4, weight: 3,
                morale: 200, horror: 'funeral_shoal' },
              { kind: 'listener_tide',  name: 'Listener-Tide',
                hp: 14, maxhp: 14, atk: 5, weight: 3 },     // murmuring water-form
              { kind: 'bog_strangler',  name: 'Bog-Strangler',
                hp: 18, maxhp: 18, atk: 6, weight: 2 },     // root-creature
              { kind: 'drowned_chorus', name: 'Drowned Chorus',
                hp: 16, maxhp: 16, atk: 4, weight: 2,
                morale: 200 },                              // collective mournful
              { kind: 'pool_remnant',   name: 'Pool-Remnant',
                hp: 8,  maxhp: 8,  atk: 7, weight: 1 }      // small but vicious
            ],
            enemyCount: [2, 4],
            // v1.14: Mire adds coral trident + barnacle helm.
            loot: ['coral_trident', 'barnacle_helm',
                   'bone_bracers', 'leather_gloves', 'focus_stone',
                   'heal_potion', 'antidote_herb', 'cure_potion',
                   // v1.20.4 Mire additions
                   'tide_lantern', 'pool_token', 'pool_token'],
            lootCount: [4, 7]
          },
          asru: {
            enemy: { kind: 'husk', name: 'Cinder-Husk',
                     hp: 12, maxhp: 12, atk: 7,
                     morale: 200, horror: 'cinder_husk' },
            enemyPool: [
              { kind: 'husk',          name: 'Cinder-Husk',
                hp: 12, maxhp: 12, atk: 7, weight: 3,
                morale: 200, horror: 'cinder_husk' },
              { kind: 'ember_priest',  name: 'Ember-Priest',
                hp: 16, maxhp: 16, atk: 6, weight: 3 },     // fire-caste, fanatic
              { kind: 'slag_walker',   name: 'Slag-Walker',
                hp: 22, maxhp: 22, atk: 5, weight: 2 },     // partially-molten, tough
              { kind: 'silent_pyre',   name: 'Silent Pyre',
                hp: 10, maxhp: 10, atk: 9, weight: 2,
                morale: 200 },                              // wordless fire-thing
              { kind: 'forge_chorus',  name: 'Forge-Chorus',
                hp: 14, maxhp: 14, atk: 5, weight: 1 }      // sealed-cult novitiates
            ],
            enemyCount: [3, 5],
            // v1.14: Asru adds pyre blade + sun-iron buckler.
            loot: ['pyre_blade', 'sun_iron_buckler',
                   'leather_boots', 'wooden_shield', 'iron_bracelet',
                   'small_flask', 'ration', 'whet',
                   // v1.20.4 Asru additions
                   'ember_lump', 'ember_lump', 'slag_buckle'],
            lootCount: [4, 7]
          },
          // v1.34: Cinder Ladder surface table
          cinder: {
            enemy: { kind: 'brokers_tally', name: "Broker's Tally",
                     hp: 18, maxhp: 18, atk: 8, morale: 200 },
            enemyPool: [
              { kind: 'brokers_tally', name: "Broker's Tally", hp: 18, maxhp: 18, atk: 8, weight: 3 },
              { kind: 'husk', name: 'Cinder-Husk', hp: 16, maxhp: 16, atk: 8, weight: 3, morale: 200, horror: 'cinder_husk' },
              { kind: 'ember_priest', name: 'Concord Hire-Spear', hp: 20, maxhp: 20, atk: 7, weight: 2 },
              { kind: 'silent_pyre', name: 'Ash-Step Wraith', hp: 14, maxhp: 14, atk: 10, weight: 2, morale: 200 }
            ],
            enemyCount: [3, 5],
            loot: ['pyre_blade', 'sun_iron_buckler', 'signet_upper',
                   'heal_potion', 'cure_potion', 'scroll_ward', 'wand_spark', 'whet'],
            lootCount: [5, 8]
          },
          // v1.34: Last Door gate-causeway surface table
          lastdoor: {
            enemy: { kind: 'hinge_wraith', name: 'Hinge-Wraith',
                     hp: 20, maxhp: 20, atk: 10, morale: 200 },
            enemyPool: [
              { kind: 'hinge_wraith', name: 'Hinge-Wraith', hp: 20, maxhp: 20, atk: 10, weight: 4 },
              { kind: 'brokers_tally', name: 'Maw-Lancer', hp: 22, maxhp: 22, atk: 9, weight: 3 },
              { kind: 'sere_wraith', name: 'Forgotten Threshold-Shade', hp: 18, maxhp: 18, atk: 9, weight: 2 }
            ],
            enemyCount: [3, 5],
            loot: ['hinge_sword', 'wraith_mail', 'signet_upper',
                   'heal_potion', 'cure_potion', 'scroll_ward', 'wand_frost', 'whet'],
            lootCount: [5, 8]
          }
        };
        const table = SURFACE_TABLES[this.biome];
        if (table) {
          // Helper: pick a walkable cell well clear of spawn (west) and
          // beacon (east). Returns null on failure.
          const findCell = (predicate) => {
            for (let attempts = 0; attempts < 50; attempts++) {
              const x = 6 + Math.floor(Math.random() * (COLS - 12));
              const y = 2 + Math.floor(Math.random() * (ROWS - 4));
              if (this.map.grid[y][x] !== '.') continue;
              const dxs = Math.abs(x - 2);
              const dxb = Math.abs(x - (COLS - 2));
              if (dxs < 4 || dxb < 4) continue;
              if (!predicate(x, y)) continue;
              return { x, y };
            }
            return null;
          };
          // v1.20.4: weighted pick from enemyPool. Each variant has a
          // 'weight' field; we sum the weights and roll. Falls back to
          // the legacy table.enemy if no pool is defined or the pick
          // fails.
          const pickFromPool = (pool) => {
            if (!Array.isArray(pool) || pool.length === 0) return null;
            let total = 0;
            for (const v of pool) total += (v.weight || 1);
            let r = Math.random() * total;
            for (const v of pool) {
              r -= (v.weight || 1);
              if (r <= 0) return v;
            }
            return pool[pool.length - 1];
          };
          // Place ambient horror creatures.
          const enemyCount = table.enemyCount[0] +
            Math.floor(Math.random() * (table.enemyCount[1] - table.enemyCount[0]));
          for (let i = 0; i < enemyCount; i++) {
            const cell = findCell((x, y) =>
              !this.entities.some(e => e.x === x && e.y === y)
            );
            if (!cell) continue;
            // Try the pool first; fall back to single-kind enemy.
            const variant = pickFromPool(table.enemyPool) || table.enemy;
            // Strip the 'weight' field from the cloned entity.
            const ent = Object.assign({}, cell, variant);
            delete ent.weight;
            this.entities.push(ent);
          }
          // Place loot caches.
          const cacheCount = table.lootCount[0] +
            Math.floor(Math.random() * (table.lootCount[1] - table.lootCount[0]));
          for (let i = 0; i < cacheCount; i++) {
            const cell = findCell((x, y) =>
              !this.items.some(it => it.x === x && it.y === y)
            );
            if (!cell) continue;
            const kind = table.loot[Math.floor(Math.random() * table.loot.length)];
            this.items.push({ ...cell, kind });
          }
        }
      }
      // ── end surface spawns ────────────────────────────────────────────

      // ── v1.13: elf-merchant with caged exotic pet ─────────────────────
      // Per user: "let elf merchants sell exotic pets in cages, which
      // 100% immediately-tame. do that on the greet-scenes on occasion,
      // make them interestingly weird varieties with some horror elements."
      //
      // Surface mode now ALWAYS includes an exotic-pet merchant on
      // every greet-scene, per user requirement "without omission of
      // any kind". Was a 30% chance — players could go many runs
      // without seeing one, which read as the merchants being absent.
      // The merchant is non-hostile: walking adjacent triggers a
      // transmission with the offer; pressing E during the transmission
      // accepts. Variety:
      if (this.surface && !this.aftermath) {
        const EXOTICS = [
          { kind: 'moonweft', glyph: 'm', color: '#a8c8e0',
            name: 'moonweft hound', hp: 16, atk: 4, ability: 'swift',
            priceGp: 60,
            blurb: 'A lean grey-blue hound with eyes like fogged glass. SWIFT — it paces a flying ship and is hard to land a blow on (+DEF).' },
          { kind: 'voidmarmot', glyph: 'M', color: '#8a6ac8',
            name: 'void-marmot', hp: 10, atk: 3, ability: 'scout',
            priceGp: 45,
            blurb: 'A bewhiskered marmot, fur the colour of the night between stars. SCOUT — it chitters at unseen things and keeps its line wary (+DEF).' },
          { kind: 'ashrook', glyph: 'R', color: '#6a3e2a',
            name: 'ash-rook', hp: 8, atk: 5, ability: 'keen',
            priceGp: 55,
            blurb: 'A wingbroken corvid with a beak the colour of cooled lava. KEEN — it strikes for the eyes (+ATK).' },
          { kind: 'saltfox', glyph: 'f', color: '#e0c8a0',
            name: 'salt-fox', hp: 12, atk: 4, ability: 'venomous',
            priceGp: 50,
            blurb: 'A fox-thing crusted in dried brine. VENOMOUS — its salt-bite festers in a wound (poison on hit).' },
          { kind: 'glasswurm', glyph: 'w', color: '#c8e0e0',
            name: 'glasswurm pup', hp: 14, atk: 4, ability: 'tough',
            priceGp: 90,
            blurb: 'A juvenile glasswurm, segmented and translucent. TOUGH — its glassy hide turns blows (+HP, +ATK).' },
          // v1.21.19: five new exotics — doubling the cage roster.
          { kind: 'cinderling', glyph: 'e', color: '#e08040',
            name: 'cinderling', hp: 11, atk: 4, ability: 'ember',
            priceGp: 65,
            blurb: 'A knee-high thing of banked coals that pads on ashen feet. EMBER — its touch leaves a smouldering burn (fire-tick on hit).' },
          { kind: 'tideturtle', glyph: 't', color: '#4a8a7a',
            name: 'tide-turtle', hp: 22, atk: 2, ability: 'armored',
            priceGp: 70,
            blurb: 'A broad turtle plated in barnacled shell, slow as a tide. ARMORED — little gets through (big +DEF, +HP).' },
          { kind: 'gloomcat', glyph: 'c', color: '#5a5a6a',
            name: 'gloom-cat', hp: 10, atk: 6, ability: 'fierce',
            priceGp: 60,
            blurb: 'A long shadow-coloured cat that makes no sound. FIERCE — it kills fast and first (+ATK).' },
          { kind: 'boneharrier', glyph: 'h', color: '#d8d0c0',
            name: 'bone-harrier', hp: 12, atk: 4, ability: 'pack',
            priceGp: 55,
            blurb: 'A pale raptor of bleached feathers that hunts in company. PACK — it fights harder beside other companions (+ATK per ally).' },
          { kind: 'dustmoth', glyph: 'i', color: '#c8b8d8',
            name: 'dust-moth', hp: 13, atk: 3, ability: 'regen',
            priceGp: 75,
            blurb: 'A moth broad as a buckler, wings shedding pale mending-dust. REGEN — its dust knits wounds each turn (self-heal).' }
        ];
        // v1.20.31: a merchant carries 1-5 distinct pets for sale.
        // Distribution: usually 1, rarely 2-4, rarest 5. (The user
        // reported pet-selling had regressed to a single cage; restore
        // the full array.)
        const rollPetCount = () => {
          const r = Math.random();
          if (r < 0.62) return 1;          // usually one
          if (r < 0.80) return 2;          // rarely 2-4
          if (r < 0.91) return 3;
          if (r < 0.97) return 4;
          return 5;                         // rarest five
        };
        const petCount = rollPetCount();
        const pool = EXOTICS.slice();
        // shuffle the pool, take petCount distinct pets
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        const cagePets = pool.slice(0, Math.min(petCount, pool.length))
          .map(p => Object.assign({ sold: false }, p));
        const exotic = cagePets[0];   // back-compat single reference
        // Place merchant somewhere off the main spawn-to-beacon line.
        // v1.20.5: the GUARANTEED-merchant rule requires this to ALWAYS
        // succeed. Prior code could exit the loop with `mx` pointing at
        // the last (failed) attempt or never finding a fit. Now we track
        // a found flag and fall back to any walkable cell clear of
        // entities — the merchant must appear.
        let mx, my, found = false, attempts = 0;
        while (attempts++ < 50 && !found) {
          mx = 8 + Math.floor(Math.random() * (COLS - 16));
          my = 3 + Math.floor(Math.random() * (ROWS - 6));
          if (this.map.grid[my][mx] !== '.') continue;
          if (Math.abs(my - Math.floor(ROWS / 2)) < 2) continue; // off the corridor
          if (this.entities.some(e => e.x === mx && e.y === my)) continue;
          found = true;
        }
        // Fallback: scan the whole map for ANY walkable cell that's not
        // already occupied. Guarantees the merchant appears even on
        // pathologically dense maps.
        if (!found) {
          outer: for (let yy = 2; yy < ROWS - 2; yy++) {
            for (let xx = 4; xx < COLS - 4; xx++) {
              if (this.map.grid[yy][xx] !== '.') continue;
              if (this.entities.some(e => e.x === xx && e.y === yy)) continue;
              mx = xx; my = yy; found = true;
              break outer;
            }
          }
        }
        if (found) {
          // v1.16: merchant race rolled. Race affects charm difficulty
          // and (if charmed) the unique tactic they grant. Default
          // weighting keeps elves common (familiar) and tieflings
          // rarest (alien). Charm chance noted in MERCHANT_CHARM_TABLE
          // below — different per race.
          const RACES = [
            { id: 'elf',      glyphKind: 'elf_merchant',      name: 'an elf-merchant',      weight: 35 },
            { id: 'dwarf',    glyphKind: 'dwarf_merchant',    name: 'a dwarf-merchant',     weight: 25 },
            { id: 'halfling', glyphKind: 'halfling_merchant', name: 'a halfling-merchant',  weight: 18 },
            { id: 'gnome',    glyphKind: 'gnome_merchant',    name: 'a gnome-merchant',     weight: 14 },
            { id: 'tiefling', glyphKind: 'tiefling_merchant', name: 'a tiefling-merchant',  weight: 8  }
          ];
          const totalW = RACES.reduce((s, r) => s + r.weight, 0);
          let pick = Math.random() * totalW, chosen = RACES[0];
          for (const r of RACES) {
            pick -= r.weight;
            if (pick <= 0) { chosen = r; break; }
          }
          this.entities.push({
            x: mx, y: my,
            kind: chosen.glyphKind,
            name: chosen.name,
            race: chosen.id,            // v1.16: race for charm rolls
            hp: 30, maxhp: 30, atk: 0,
            merchant: true,
            cageContents: exotic,
            cagePets: cagePets,         // v1.20.31: full 1-5 pet array
            transmissionDelivered: false,
            // v1.20.6: a fraction of merchants are actually enemy QA
            // agents — they get Rixlor to wear and field-test gear,
            // so when he meets the enemy line in formal battle, the
            // gear's weaknesses are known. Rolled per-spawn so each
            // session is different: a player might trust their
            // merchant network one run, learn they were betrayed the
            // next. 30% is the sweet spot — common enough to bite,
            // rare enough that merchants stay useful by default.
            _isSpy: Math.random() < 0.30
          });
        }
      }
      // ── end elf-merchant spawn ────────────────────────────────────────

      // ── v1.8: aftermath-mode spawns (per-biome) ───────────────────────
      // After a battle, Rixlor walks the field. The character of this is
      // very different from pre-battle surface: he starts wounded, the
      // loot is from the dead enemy line, and ONE entity per battlefield
      // is HIDDEN until the player walks within reveal distance. The
      // hidden entity is the "sharp pain" — sometimes it's nothing
      // (a survivor-corpse), sometimes it's a vengeful broken thing.
      //
      // The dying tactician of the just-finished battle is placed near
      // map center as a non-hostile witness — walking adjacent triggers
      // a final-words transmission. This is narrative weight, not combat.
      if (this.aftermath) {
        const AFTERMATH_TABLES = {
          vael: {
            // The fallen, wandering shoals — same drowned murmurer kind,
            // but slightly fewer than the pre-battle surface (some died
            // in the storm). One ambusher: a Murmurer hiding among the
            // dead, distinguished by `hidden: true` until player approaches.
            ambient: { kind: 'murmurer', name: 'Drowned Murmurer (mourning)',
                       hp: 8, maxhp: 8, atk: 3 },   // weaker — these are grief, not threat
            ambientCount: [1, 3],
            hidden: { kind: 'murmurer', name: 'Drowned Murmurer (hiding)',
                      hp: 18, maxhp: 18, atk: 7,   // sharper than ambient
                      hidden: true, revealDist: 3 },
            dyingTactician: { kind: 'tactician_dying',
                              name: 'Korven the Salt-Drowned (dying)',
                              hp: 4, maxhp: 4, atk: 0,
                              transmissionKey: 'rains_aftermath_korven' },
            loot: ['bone_bracelet', 'wool_cloak', 'focus_stone',
                   'ration', 'heal_potion', 'whet'],
            lootCount: [5, 9],   // more loot than pre-battle, the field is rich
            beaconName: 'storm-pass'
          },
          yshan: {
            ambient: { kind: 'reflective', name: 'Glass Reflective (broken)',
                       hp: 10, maxhp: 10, atk: 4,
                       horror: 'glass_reflective' },
            ambientCount: [1, 3],
            hidden: { kind: 'reflective', name: 'Glass Reflective (intact)',
                      hp: 24, maxhp: 24, atk: 9,
                      horror: 'glass_reflective',
                      hidden: true, revealDist: 2 },
            dyingTactician: { kind: 'tactician_dying',
                              name: 'The Pale Geometer (fading)',
                              hp: 6, maxhp: 6, atk: 0,
                              transmissionKey: 'glass_aftermath_geometer' },
            loot: ['iron_cap', 'iron_greaves', 'scroll_ward',
                   'focus_stone', 'heal_potion', 'whet'],
            lootCount: [5, 9],
            beaconName: 'glass-pass'
          },
          mire: {
            ambient: { kind: 'shoal', name: 'Funeral Shoal (lingering)',
                       hp: 14, maxhp: 14, atk: 3,
                       morale: 200, horror: 'funeral_shoal' },
            ambientCount: [1, 2],
            hidden: { kind: 'shoal', name: 'Funeral Shoal (whole)',
                      hp: 26, maxhp: 26, atk: 5,
                      morale: 200, horror: 'funeral_shoal',
                      hidden: true, revealDist: 3 },
            dyingTactician: { kind: 'tactician_dying',
                              name: 'Ophanot the Listening Tide (silenced)',
                              hp: 5, maxhp: 5, atk: 0,
                              transmissionKey: 'hollow_aftermath_ophanot' },
            loot: ['bone_bracers', 'leather_gloves', 'cure_potion',
                   'antidote_herb', 'heal_potion', 'focus_stone'],
            lootCount: [5, 9],
            beaconName: 'pool-pass'
          },
          asru: {
            ambient: { kind: 'husk', name: 'Cinder-Husk (cooling)',
                       hp: 8, maxhp: 8, atk: 5,
                       morale: 200, horror: 'cinder_husk' },
            ambientCount: [2, 4],
            hidden: { kind: 'husk', name: 'Cinder-Husk (still hot)',
                      hp: 16, maxhp: 16, atk: 10,
                      morale: 200, horror: 'cinder_husk',
                      hidden: true, revealDist: 2 },
            dyingTactician: { kind: 'tactician_dying',
                              name: 'The Forgemaster Without Mouth (broken)',
                              hp: 5, maxhp: 5, atk: 0,
                              transmissionKey: 'lava_aftermath_forgemaster' },
            loot: ['leather_boots', 'wooden_shield', 'whet',
                   'small_flask', 'heal_potion', 'iron_bracelet'],
            lootCount: [5, 9],
            beaconName: 'cinder-pass'
          },
          // v1.18: cinder aftermath added. The cinder battle's field is
          // the volcano-plateau where the Forge-Heart's lieutenants fell.
          // Pyre-wraiths drift between the husks of the cooled, the
          // broken book-pages of the Forgemaster's lost gospel flutter.
          cinder: {
            ambient: { kind: 'husk', name: 'Pyre-Wraith (drifting)',
                       hp: 6, maxhp: 6, atk: 4,
                       morale: 220, horror: 'cinder_husk' },
            ambientCount: [2, 4],
            hidden: { kind: 'husk', name: 'Pyre-Wraith (kindled)',
                      hp: 22, maxhp: 22, atk: 12,
                      morale: 220, horror: 'cinder_husk',
                      hidden: true, revealDist: 2 },
            dyingTactician: { kind: 'tactician_dying',
                              name: 'Ashalan of the Cooling Words (last embers)',
                              hp: 4, maxhp: 4, atk: 0,
                              transmissionKey: 'cinder_aftermath_ashalan' },
            loot: ['scroll_ward', 'cure_potion', 'heal_potion',
                   'focus_stone', 'whet', 'iron_greaves'],
            lootCount: [6, 11],   // richer — the last cinder field is dense
            beaconName: 'ladder-pass'
          }
        };
        const table = AFTERMATH_TABLES[this.biome];
        if (table) {
          const findCell = (predicate) => {
            for (let attempts = 0; attempts < 50; attempts++) {
              const x = 6 + Math.floor(Math.random() * (COLS - 12));
              const y = 2 + Math.floor(Math.random() * (ROWS - 4));
              if (this.map.grid[y][x] !== '.') continue;
              const dxs = Math.abs(x - 2);
              const dxb = Math.abs(x - (COLS - 2));
              if (dxs < 4 || dxb < 4) continue;
              if (!predicate(x, y)) continue;
              return { x, y };
            }
            return null;
          };
          // Ambient mourners — wander the field, weak.
          const amCount = table.ambientCount[0] +
            Math.floor(Math.random() * (table.ambientCount[1] - table.ambientCount[0]));
          for (let i = 0; i < amCount; i++) {
            const cell = findCell((x, y) =>
              !this.entities.some(e => e.x === x && e.y === y)
            );
            if (!cell) continue;
            this.entities.push({ ...cell, ...table.ambient });
          }
          // ONE hidden ambusher. Rendered as a corpse glyph until the
          // player walks within revealDist tiles — then transforms.
          if (table.hidden) {
            const cell = findCell((x, y) =>
              !this.entities.some(e => e.x === x && e.y === y)
            );
            if (cell) {
              this.entities.push({ ...cell, ...table.hidden });
            }
          }
          // Dying tactician — placed near map center, not hidden, but
          // also not initially hostile (atk: 0). Walking adjacent fires
          // a transmission via _checkAftermathTactician (added below).
          if (table.dyingTactician) {
            const cx = Math.floor(COLS / 2) + (Math.random() < 0.5 ? -3 : 3);
            const cy = Math.floor(ROWS / 2) + (Math.random() < 0.5 ? -1 : 1);
            // Find nearest walkable cell.
            for (let r = 0; r < 6; r++) {
              let placed = false;
              for (let dy = -r; dy <= r && !placed; dy++) {
                for (let dx = -r; dx <= r && !placed; dx++) {
                  const tx = cx + dx, ty = cy + dy;
                  if (this.map.grid[ty] && this.map.grid[ty][tx] === '.' &&
                      !this.entities.some(e => e.x === tx && e.y === ty)) {
                    this.entities.push({ x: tx, y: ty, ...table.dyingTactician });
                    placed = true;
                  }
                }
              }
              if (placed) break;
            }
          }
          // Loot from the dead line — denser than pre-battle.
          const lCount = table.lootCount[0] +
            Math.floor(Math.random() * (table.lootCount[1] - table.lootCount[0]));
          for (let i = 0; i < lCount; i++) {
            const cell = findCell((x, y) =>
              !this.items.some(it => it.x === x && it.y === y)
            );
            if (!cell) continue;
            const kind = table.loot[Math.floor(Math.random() * table.loot.length)];
            this.items.push({ ...cell, kind });
          }
          this._aftermathBeaconName = table.beaconName || 'pass';
        }
      }
      // ── end aftermath spawns ──────────────────────────────────────────

      // The Listener: place at a random room far from start, but rarely visible.
      // v1.6: surface mode skips this entirely — the Listener is a Mines-tunnel
      // entity, not appropriate for the planet flats. Surface horrors come
      // from HORROR_BESTIARY via the surface enemy-spawn pass above.
      const farRoom = this.map.rooms[this.map.rooms.length - 1];
      if (!this.surface) {
        this.listener = {
          x: Math.floor(farRoom.x + farRoom.w/2),
          y: Math.floor(farRoom.y + farRoom.h/2),
          hp: 30, maxhp: 30,
          kind: 'listener',
          name: 'The Listener'
        };
        this.entities.push(this.listener);
      }

      // Stairs down at the last room. v1.6: in surface mode, the "stairs"
      // is the planet beacon, placed at the east edge at mid-row — a
      // visible destination on the open Vael flats. The guaranteed
      // mid-row corridor from the Vael generator ensures it's reachable.
      if (this.surface) {
        this.stairs = { x: COLS - 2, y: Math.floor(ROWS / 2) };
      } else {
        this.stairs = { x: farRoom.x + 1, y: farRoom.y + 1 };
      }

      // v1.20.22: NEVER conceal the exit stairs beneath an object. The
      // user reported maybe missing an exit because something was drawn
      // over it. Remove any item / coin / gem on the stairs cell, and
      // strip any embedded treasure from the stairs cell (stairs are on
      // floor; embedded are in walls, but guard anyway). Also force the
      // stairs cell to be floor, not a wall.
      const sx = this.stairs.x, sy = this.stairs.y;
      if (this.map && this.map.grid[sy]) this.map.grid[sy][sx] = '.';
      if (Array.isArray(this.items)) {
        this.items = this.items.filter(it => !(it.x === sx && it.y === sy));
      }
      if (Array.isArray(this.embedded)) {
        this.embedded = this.embedded.filter(e => !(e.x === sx && e.y === sy));
      }

      // v1.21.2: GUARANTEE the exit is reachable on surface/aftermath
      // levels. Spawn (west, mid-row) and the exit beacon (east, mid-row)
      // share a row, so carve any walls along that row between them to
      // floor — a thin always-walkable corridor. Without this, biome
      // terrain (cinder terraces, asru shield) could wall the exit off.
      if (this.surface && this.map && this.map.grid) {
        const corridorY = Math.floor(ROWS / 2);
        const x0 = Math.min(2, sx), x1 = Math.max(2, sx);
        for (let x = x0; x <= x1; x++) {
          if (this.map.grid[corridorY] && this.map.grid[corridorY][x] === '#') {
            this.map.grid[corridorY][x] = '.';
          }
        }
      }

      // Map render group
      this.mapGroup = this.add.group();
      this.cellTexts = {};  // (x,y) → text obj
      // v1.5: per-cell BG tint layer (one Graphics object, redrawn each
      // map refresh). Drawn UNDER the glyph layer so floor/wall colors
      // come through. Cheap: ~1500 fillRects on Phaser's WebGL renderer.
      this._cellBg = this.add.graphics().setDepth(4);
      this._buildMapTexts();

      // Message log — must exist BEFORE _buildHud, because _buildHud
      // calls _updateHud which reads this.messages.
      this.messages = [];

      // HUD
      this._buildHud();

      // v0.8.13: shared Umoria-style help overlay (? to open)
      this.helpOverlay = new HelpOverlay(this, 'mines');

      // v1.18: arrival message is biome- and mode-sensitive.
      // Aftermath scenes need a distinct opener — the player must feel
      // they have walked onto a battlefield, not a normal exploration.
      if (this.aftermath) {
        const AFTERMATH_OPENINGS = {
          vael:   'Rixlor walks the storm-battered flats. The rain has stopped. The dead are very many.',
          yshan:  'Rixlor walks among the standing panes. Some hold faces he knows. He does not look long.',
          mire:   'Rixlor walks the tide-pools. The water is unstirred where they sank.',
          asru:   'Rixlor walks the caldera-rim. The husks have cooled. Some have not.',
          cinder: 'Rixlor walks the ash-stepped terraces. The smaller tactician lies near the center. He should go to her.'
        };
        const opener = AFTERMATH_OPENINGS[this.biome] ||
                       'Rixlor walks the field. The battle is past. The walking remains.';
        this._addMessage(opener);
        this._addMessage('  (Reach the ' + (this._aftermathBeaconName || 'pass') + ' to depart. Beware: not all the dead are dead.)');
      } else {
        this._addMessage('Hewer Rixlor descends into the ' + this._deepName(this.levelN) + '.');
      }
      this._addMessage('Press [?] for the full command reference.');

      // v1.19: deploy pets from RIXLOR.pets onto adjacent tiles around
      // the player. Pets carried through battle now walk forward to
      // the aftermath / next surface scene with Rixlor. Each pet
      // becomes a tame entity with its current hp/maxhp/atk/level/xp.
      // Note: the Tower-of-Thalos siege (cfg.isSiege) gets pets stripped
      // upstream — there, Rixlor stands alone. Here in MinesScene we
      // simply deploy whatever RIXLOR.pets currently holds.
      if (this.surface && global.RIXLOR && Array.isArray(global.RIXLOR.pets) && global.RIXLOR.pets.length) {
        const OFFSETS = [
          [-1,  0], [ 1,  0], [ 0, -1], [ 0,  1],
          [-1, -1], [ 1, -1], [-1,  1], [ 1,  1]
        ];
        let deployed = 0;
        for (const pet of global.RIXLOR.pets) {
          // Find first walkable adjacent cell.
          let placed = false;
          for (const [dx, dy] of OFFSETS) {
            const px = this.player.x + dx;
            const py = this.player.y + dy;
            if (px < 0 || py < 0 || px >= COLS || py >= ROWS) continue;
            const t = this.map.grid[py] && this.map.grid[py][px];
            if (t !== '.' && t !== "'") continue;
            if (this.entities.some(o => o.x === px && o.y === py)) continue;
            this.entities.push({
              x: px, y: py,
              kind: pet.kind,
              name: pet.name,
              hp: pet.hp, maxhp: pet.maxhp,
              atk: pet.atk,
              level: pet.level || 1,
              xp: pet.xp || 0,
              race: pet.race || null,
              tame: true,
              _charmedMerchant: !!pet._charmedMerchant
            });
            placed = true;
            deployed += 1;
            break;
          }
          if (!placed) break; // out of adjacent space
        }
        if (deployed > 0) {
          this._addMessage('✦ Thy ' + deployed + ' companion(s) take post around thee.');
        }
      }

      // v1.15: if Takalu's omen is still active this scene, remind the
      // player. The riddle was delivered during the dream that produced
      // it; here we just hint that the augury is still in force.
      const omen = global.RIXLOR && global.RIXLOR.takaluOmen;
      if (omen && omen.remaining > 0) {
        this._addMessage('✦ Takalu\'s omen is still upon thee. (' +
          omen.remaining + ' scene(s) remain.)');
      }

      // Input
      this.input.keyboard.on('keydown', (e) => this._onKey(e));

      // v1.21.0: STUCK-IN-WALL ESCAPE. Level generation can rarely box
      // the player into solid stone with no walkable neighbour. Rather
      // than trap him, Rixlor "digs his way out with desperation" so
      // there is always at least one opening — and if he holds a wand
      // of sparks, the frantic effort burns it out, leaving a wand of
      // stone-to-mud in its place.
      this._ensureNotStuck();

      // Initial visibility
      this._computeVisibility();
      this._redrawMap();

      // Fire the first Bargrivyek transmission ONLY on a genuinely fresh
      // Mines L1 start. On deeper levels the descent transmission already
      // played during _tryDescend, so re-showing the L1 arrival here was
      // the v0.8.16 looping bug — fixed in v0.8.17.
      this.transmissionCard = new TransmissionCard(this);
      if (this.aftermath) {
        // v1.21.29: POST-BATTLE. The aftermath is also a surface scene, but
        // Bargrivyek must not replay the pre-battle "walk to the beacon,
        // then the battle begins" arrival here — the battle is already
        // fought. Speak to the aftermath: the field is won, extract.
        const aftKey = this.biome + '_surface_aftermath';
        const aft = (global.BARGRIVYEK_TRANSMISSIONS &&
                     global.BARGRIVYEK_TRANSMISSIONS[aftKey]) || [
          'The field is behind thee now, Hewer. What thou brokest is counted; the Folding Stewards have it on the record.',
          'Do not linger among the dead — this plane is closing, and it does not care whose names walk the wreckage now.',
          'Cross to the lift-point. The Hammer-Forge waits above to take thee off ' + (this._biomeCfg.name || 'this plane') + '.'
        ];
        this.time.delayedCall(900, () => {
          this.transmissionCard.show({
            speaker: 'bargrivyek',
            lines: aft,
            onClose: () => {
              this._addMessage('Cross to the extraction point (>) — the plane is closing.');
            }
          });
        });
      } else if (this.surface) {
        // v1.6/1.7: surface entry. The biome's arrival transmission frames
        // the descent. Keys are `<biome>_surface_arrival` in BARGRIVYEK_TRANSMISSIONS.
        const arrivalKey = this.biome + '_surface_arrival';
        const arrival = (global.BARGRIVYEK_TRANSMISSIONS &&
                         global.BARGRIVYEK_TRANSMISSIONS[arrivalKey]) || [
          'Thou hast set down upon ' + (this._biomeCfg.name || 'this plane') + ', Hewer.',
          'Walk east, toward the beacon. Then the battle begins.'
        ];
        this.time.delayedCall(900, () => {
          this.transmissionCard.show({
            speaker: 'bargrivyek',
            lines: arrival,
            onClose: () => {
              this._addMessage('Move east, toward the beacon (>).');
            }
          });
        });
      } else if (this.levelN === 1 && !carried) {
        this.time.delayedCall(900, () => {
          this.transmissionCard.show({
            speaker: 'bargrivyek',
            lines: global.BARGRIVYEK_TRANSMISSIONS.mines_lv1_arrival,
            onClose: () => {
              this._addMessage('Bargrivyek\'s voice fades. The dark continues.');
            }
          });
        });
      }

      // Resume music shuffle within gameplay phase
      // (Title track may still be playing from splash — let it continue
      // until first combat or first dream.)
    }

    // ─── v1.4 inventory + equipment helpers ───────────────────────────────
    // The new model: inventory is a stack-aware array (consumables coalesce
    // by kind into one entry with a `count`). Equipment is a slot-keyed map
    // covering every SlothMUD wear position. Equipment does NOT count toward
    // INV_CAP — a fully-geared Rixlor can still carry 20 stacks of supplies.

    _freshEquipment() {
      const eq = {};
      for (const s of WEAR_SLOTS) eq[s] = null;
      return eq;
    }

    // v1.19: Build a complete playerState snapshot for cross-scene
    // transit. Everything the player carries forward: stats, status,
    // inventory, equipment, hunger, ward/light status. Pets are NOT
    // packed here — they live on RIXLOR.pets and are stashed at exit
    // time by the dedicated stash block (which also updates pet HP
    // from the live entity if they were in the scene). Currency lives
    // on the global MONEY singleton.
    _packPlayerState() {
      return {
        hp: this.player.hp,
        maxhp: this.player.maxhp,
        atk: this.player.atk,
        def: this.player.def,
        level: this.player.level,
        xp: this.player.xp,
        score: this.player.score,
        kills: this.player.kills,
        turn: this.player.turn,
        chapter: this.player.chapter,
        hunger: this.player.hunger,
        poison: this.player.poison || 0,
        regenTick: this.player.regenTick || 0,
        // v1.19: full inventory and equipment travel with the player.
        inventory: this.inventory ? this.inventory.map(it => Object.assign({}, it)) : [],
        equipment: this.equipment ? this._cloneEquipment(this.equipment) : null,
        // v1.19: status flags.
        litTorch: !!this.litTorch,
        ward: !!this.ward
      };
    }

    _cloneEquipment(eq) {
      const out = {};
      for (const s of WEAR_SLOTS) {
        out[s] = eq[s] ? Object.assign({}, eq[s]) : null;
      }
      return out;
    }

    // Count of inventory stack-entries (NOT total items; a stack of 5 rations
    // is one entry). Equipment is not counted.
    _invCount() { return this.inventory.length; }

    // Try to add an item kind to inventory, stacking with an existing entry
    // if the kind is stackable. Returns true on success, false if the pack
    // is full.
    _addToInventory(kind) {
      const def = G[kind];
      if (!def) return false;
      // v1.20.15: provenance tag — where this item was picked up.
      const source = (this.biome ? this.biome + '_surface' : 'mines_L' + (this.player && this.player.depth));
      // v1.20.16: WAND/ROD/STAFF charge stacking. Same-kind pickup
      // combines charges into the existing entry instead of taking a
      // separate inventory slot. User request: "combine wands of
      // sparks so their charges combine onto one wand. the same with
      // any other wand/rod/staff."
      if (def.slot === 'wand' || def.slot === 'rod' || def.slot === 'staff') {
        const ex = this.inventory.find(it => it.kind === kind);
        if (ex) {
          ex.charges = (ex.charges || 0) + (def.charges || 0);
          if (!ex.sources) ex.sources = [];
          if (!ex.sources.includes(source)) ex.sources.push(source);
          return true;
        }
        if (this.inventory.length >= INV_CAP) return false;
        // Fresh wand — copy def.charges into the entry so subsequent
        // pickups can add to it.
        this.inventory.push({ kind, charges: def.charges || 0, sources: [source] });
        return true;
      }
      if (_isStackable(def.slot)) {
        const ex = this.inventory.find(it => it.kind === kind);
        if (ex) {
          ex.count = (ex.count || 1) + 1;
          if (!ex.sources) ex.sources = [];
          if (!ex.sources.includes(source)) ex.sources.push(source);
          return true;
        }
      }
      if (this.inventory.length >= INV_CAP) return false;
      this.inventory.push(_isStackable(def.slot)
        ? { kind, count: 1, sources: [source] }
        : { kind, sources: [source] });
      return true;
    }

    // Take ONE instance of inventory[idx] out (decrement count or splice).
    _consumeOne(idx) {
      const it = this.inventory[idx];
      if (!it) return;
      if (it.count && it.count > 1) it.count -= 1;
      else this.inventory.splice(idx, 1);
    }

    // For an item.slot value (the def's slot), find the wear-slot name to
    // put it in. For ring/amulet/wrist this picks the first empty slot of
    // the pair (e.g. ring → finger1 if empty, else finger2). Returns null
    // if all matching slots are occupied.
    _resolveWearSlot(itemSlot) {
      let base = SLOT_OF[itemSlot];
      // v1.20.31 FIX: the unique tunneling items (deepforge_axe,
      // veinwarden_mail, mirestone_amulet, pyrelord_gauntlets,
      // voidkeel_ring) declare their slot as a WEAR-slot name directly
      // ('wield', 'body', 'neck', 'wrist', 'finger') rather than an
      // item-type ('weapon','armor','amulet','bracelet','ring'). Those
      // weren't keys in SLOT_OF, so _resolveWearSlot returned null and
      // they could never be worn. Accept the wear-slot aliases here.
      if (!base) {
        const ALIAS = { wield: 'wielded', finger: 'finger', neck: 'neck', wrist: 'wrist', body: 'body' };
        base = ALIAS[itemSlot] || null;
      }
      if (!base) return null;
      // Paired slots — try the lower index first
      if (base === 'finger' || base === 'neck' || base === 'wrist') {
        if (this.equipment[base + '1'] === null) return base + '1';
        if (this.equipment[base + '2'] === null) return base + '2';
        return base + '1';  // both taken — caller will swap with finger1
      }
      return base;
    }

    // Equip the inventory entry at idx into its natural wear slot. If a slot
    // is already occupied, swap the previous occupant back into inventory.
    // Returns the resolved slot name, or null on failure.
    _equipFromInventory(idx) {
      const it = this.inventory[idx];
      if (!it) return null;
      const def = G[it.kind];
      if (!def) return null;
      const targetSlot = this._resolveWearSlot(def.slot);
      if (!targetSlot) return null;
      // Swap-out the prior occupant of that slot.
      const prior = this.equipment[targetSlot];
      // Remove this item from inventory. Equipment entries are never
      // stacked — equipping ONE instance of a stack just decrements the
      // stack count by one.
      const equipObj = { kind: it.kind };
      this._consumeOne(idx);
      if (prior) {
        // Put the previous item back into inventory. If inventory is full,
        // refuse the equip (we already consumed; restore it).
        if (this.inventory.length >= INV_CAP && !_isStackable(G[prior.kind] && G[prior.kind].slot)) {
          // Can't swap — restore the consumed item and abort.
          this.inventory.splice(idx, 0,
            _isStackable(def.slot) ? { kind: it.kind, count: 1 } : { kind: it.kind });
          this._addMessage('No room to swap out ' + (G[prior.kind] ? G[prior.kind].name : prior.kind) + '.');
          return null;
        }
        // v1.18.2 + v1.34: deduct ALL prior item stat bonuses & specials BEFORE swap.
        const priorDef = G[prior.kind];
        if (priorDef) {
          if (priorDef.atk) this.player.atk = Math.max(0, this.player.atk - priorDef.atk);
          if (priorDef.def) this.player.def = Math.max(0, this.player.def - priorDef.def);
          const hpDeduct = (priorDef.hp || 0) + (priorDef.maxhp || 0) + (priorDef.max_hp_bonus || 0);
          if (hpDeduct > 0) {
            this.player.maxhp = Math.max(1, this.player.maxhp - hpDeduct);
            this.player.hp = Math.min(this.player.hp, this.player.maxhp);
          }
          if (priorDef.ignore_poison) this.player._ignorePoison = false;
          if (priorDef.far_sight) this.player._farSight = false;
          if (priorDef.fire_touch) this.player._fireTouch = false;
          if (priorDef.vorpal_earth) this.player._vorpalEarth = false;
          if (priorDef.free_step) this.player._freeStep = false;
          if (prior.kind === 'rains_relic' && this.player._rainsRelicStormBonus) {
            this.player.atk = Math.max(0, this.player.atk - 1);
            this.player._rainsRelicStormBonus = false;
          }
        }
        this._addToInventory(prior.kind);
      }
      this.equipment[targetSlot] = equipObj;
      return targetSlot;
    }

    // Take an item out of equipment[slot] back into inventory. Returns true
    // on success, false if inventory is full.
    _unequipSlot(slot) {
      const eq = this.equipment[slot];
      if (!eq) return false;
      if (this.inventory.length >= INV_CAP && !_isStackable(G[eq.kind] && G[eq.kind].slot)) {
        this._addMessage('Thy pack is too full to take it off.');
        return false;
      }
      // v1.18.2: deduct unequipped item's stat bonus so taking gear off
      // actually drops the stats (instead of phantom-keeping them).
      const def = G[eq.kind];
      if (def) {
        if (def.atk) this.player.atk = Math.max(0, this.player.atk - def.atk);
        if (def.def) this.player.def = Math.max(0, this.player.def - def.def);
        const hpDeduct = (def.hp || 0) + (def.maxhp || 0) + (def.max_hp_bonus || 0);
        if (hpDeduct > 0) {
          this.player.maxhp = Math.max(1, this.player.maxhp - hpDeduct);
          this.player.hp = Math.min(this.player.hp, this.player.maxhp);
        }
        if (def.ignore_poison) this.player._ignorePoison = false;
        if (def.far_sight) this.player._farSight = false;
        if (def.fire_touch) this.player._fireTouch = false;
        if (def.vorpal_earth) this.player._vorpalEarth = false;
        if (def.free_step) this.player._freeStep = false;
        // v1.20.25: unwind rains_relic storm bonus if it was applied.
        if (eq.kind === 'rains_relic' && this.player._rainsRelicStormBonus) {
          this.player.atk = Math.max(0, this.player.atk - 1);
          this.player._rainsRelicStormBonus = false;
        }
      }
      this._addToInventory(eq.kind);
      this.equipment[slot] = null;
      return true;
    }

    // Iterate every equipped item def (for stat-bonus aggregation).
    _forEachEquipped(fn) {
      for (const slot of WEAR_SLOTS) {
        const eq = this.equipment[slot];
        if (!eq) continue;
        const def = G[eq.kind];
        if (def) fn(def, slot, eq);
      }
    }

    // ─── Map generation ───────────────────────────────────────────────────
    _generateMap() {
      // v1.6: branch on biome. Jord = classic BSP rooms-and-corridors
      // (the Mines). Vael = open tide-pool flats with sparse kelp-ridge
      // clusters — feels like a coast, not a maze. v1.7 adds Yshan
      // (fracture corridors between standing panes), Mire (winding
      // river-tunnels with pool-widenings), Asru (terraces separated by
      // lava-lines). Each generator returns the same {grid, rooms} shape
      // so downstream code is biome-agnostic.
      if (this.biome === 'vael')  return this._generateVaelSurface();
      if (this.biome === 'yshan') return this._generateYshanSurface();
      if (this.biome === 'mire')  return this._generateMireSurface();
      if (this.biome === 'asru')  return this._generateAsruSurface();
      if (this.biome === 'cinder') return this._generateCinderSurface();
      if (this.biome === 'lastdoor') return this._generateLastDoorSurface();
      // ... (existing branching continues below)
      const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
      const rooms = [];
      const ROOM_TRIES = 24;
      const MIN_RW = 5, MAX_RW = 10, MIN_RH = 4, MAX_RH = 7;
      for (let i = 0; i < ROOM_TRIES; i++) {
        const w = MIN_RW + Math.floor(Math.random() * (MAX_RW - MIN_RW));
        const h = MIN_RH + Math.floor(Math.random() * (MAX_RH - MIN_RH));
        const x = 1 + Math.floor(Math.random() * (COLS - w - 2));
        const y = 1 + Math.floor(Math.random() * (ROWS - h - 2));
        const newRoom = { x, y, w, h };
        let overlaps = false;
        for (const r of rooms) {
          if (this._roomsOverlap(newRoom, r)) { overlaps = true; break; }
        }
        if (overlaps) continue;
        // Carve floor
        for (let yy = y; yy < y + h; yy++) {
          for (let xx = x; xx < x + w; xx++) {
            grid[yy][xx] = '.';
          }
        }
        // Carve corridor to previous room
        if (rooms.length > 0) {
          const prev = rooms[rooms.length - 1];
          const px = Math.floor(prev.x + prev.w/2);
          const py = Math.floor(prev.y + prev.h/2);
          const nx = Math.floor(x + w/2);
          const ny = Math.floor(y + h/2);
          if (Math.random() < 0.5) {
            this._carveLine(grid, px, py, nx, py);
            this._carveLine(grid, nx, py, nx, ny);
          } else {
            this._carveLine(grid, px, py, px, ny);
            this._carveLine(grid, px, ny, nx, ny);
          }
        }
        rooms.push(newRoom);
      }
      // v0.8.13: place closed doors (+) at room-corridor boundaries.
      // A cell is a door candidate when:
      //   - it's a floor cell, AND
      //   - it has walls on exactly two opposite sides (horiz or vert), AND
      //   - it sits on the boundary of a room (not in the room interior)
      for (let y = 1; y < ROWS - 1; y++) {
        for (let x = 1; x < COLS - 1; x++) {
          if (grid[y][x] !== '.') continue;
          const isInsideRoom = rooms.some(r =>
            x > r.x && x < r.x + r.w - 1 &&
            y > r.y && y < r.y + r.h - 1);
          if (isInsideRoom) continue;
          // Adjacent to a room exit?
          const onRoomEdge = rooms.some(r =>
            (x === r.x - 1 || x === r.x + r.w ||
             y === r.y - 1 || y === r.y + r.h) &&
            x >= r.x - 1 && x <= r.x + r.w &&
            y >= r.y - 1 && y <= r.y + r.h);
          if (!onRoomEdge) continue;
          const wallN = grid[y-1] && grid[y-1][x] === '#';
          const wallS = grid[y+1] && grid[y+1][x] === '#';
          const wallE = grid[y][x+1] === '#';
          const wallW = grid[y][x-1] === '#';
          const verticalDoor = wallE && wallW && !wallN && !wallS;
          const horizontalDoor = wallN && wallS && !wallE && !wallW;
          if ((verticalDoor || horizontalDoor) && Math.random() < 0.5) {
            grid[y][x] = '+';
          }
        }
      }
      return { grid, rooms };
    }

    _carveLine(grid, x0, y0, x1, y1) {
      if (x0 === x1) {
        const ys = Math.min(y0, y1), ye = Math.max(y0, y1);
        for (let y = ys; y <= ye; y++) {
          if (grid[y] && grid[y][x0] !== undefined) grid[y][x0] = '.';
        }
      } else {
        const xs = Math.min(x0, x1), xe = Math.max(x0, x1);
        for (let x = xs; x <= xe; x++) {
          if (grid[y0] && grid[y0][x] !== undefined) grid[y0][x] = '.';
        }
      }
    }

    _roomsOverlap(a, b) {
      return !(a.x + a.w + 1 < b.x || b.x + b.w + 1 < a.x ||
               a.y + a.h + 1 < b.y || b.y + b.h + 1 < a.y);
    }

    // v1.6: Vael surface map generator. Open tide-pool flats — most of the
    // grid is floor (`.`), broken up by small clusters of "kelp ridge"
    // (`#`) that act as walls. NOT a maze. The player can roam laterally,
    // with the beacon-exit somewhere on the far east edge.
    //
    // Generator strategy:
    //   1. Fill entire grid with floor.
    //   2. Border the edges with kelp-ridge walls so the player can't fall off.
    //   3. Scatter 8-12 small clusters of kelp-ridge in the interior, sized
    //      3-6 cells each, organic shapes (random walk around a seed point).
    //   4. Ensure the path from spawn (left edge) to exit (right edge) is
    //      open by drilling a guaranteed corridor — but a WIDE corridor so
    //      it doesn't feel like a tunnel.
    //
    // Returns same {grid, rooms} shape as the Mines generator so downstream
    // code (item spawn, enemy spawn) doesn't need changes. The "rooms" list
    // gets one big synthetic room covering the interior so item-spawn
    // (which picks random points inside a room) just works.
    _generateVaelSurface() {
      const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
      // Border: kelp-ridge walls all around.
      for (let x = 0; x < COLS; x++) {
        grid[0][x] = '#';
        grid[ROWS - 1][x] = '#';
      }
      for (let y = 0; y < ROWS; y++) {
        grid[y][0] = '#';
        grid[y][COLS - 1] = '#';
      }
      // Scatter kelp-ridge clusters in the interior.
      const CLUSTER_COUNT = 9 + Math.floor(Math.random() * 4);
      for (let c = 0; c < CLUSTER_COUNT; c++) {
        const cx = 4 + Math.floor(Math.random() * (COLS - 8));
        const cy = 3 + Math.floor(Math.random() * (ROWS - 6));
        const size = 3 + Math.floor(Math.random() * 4);
        // Organic shape: random-walk N cells from the seed.
        let wx = cx, wy = cy;
        for (let s = 0; s < size; s++) {
          if (wy > 1 && wy < ROWS - 2 && wx > 1 && wx < COLS - 2) {
            grid[wy][wx] = '#';
          }
          const dir = Math.floor(Math.random() * 4);
          if (dir === 0 && wy > 2) wy--;
          else if (dir === 1 && wy < ROWS - 3) wy++;
          else if (dir === 2 && wx > 2) wx--;
          else if (wx < COLS - 3) wx++;
        }
      }
      // Guaranteed corridor: drill a wide path from spawn (left) to exit (right)
      // at the mid-row, so the player can always traverse the map even if
      // clusters got placed densely. Three rows wide.
      const midY = Math.floor(ROWS / 2);
      for (let x = 1; x < COLS - 1; x++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (grid[midY + dy] && grid[midY + dy][x] !== undefined) {
            grid[midY + dy][x] = '.';
          }
        }
      }
      // Return one big "room" covering the interior so item/enemy spawn
      // (which expects a room with x,y,w,h) works without special-casing.
      const rooms = [{ x: 2, y: 2, w: COLS - 4, h: ROWS - 4 }];
      return { grid, rooms };
    }

    // v1.7: Yshan glass plain. Long horizontal "fracture corridors"
    // separated by standing panes of glass. Three or four such corridors
    // stack vertically, each 2-3 cells tall, with narrow vertical breaks
    // connecting them at irregular intervals. Feels like walking between
    // tall fence-rows of glass — you can see down the long axis but the
    // perpendicular view is blocked. Very different from Vael's openness.
    _generateYshanSurface() {
      const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
      // Border the edges with walls.
      for (let x = 0; x < COLS; x++) {
        grid[0][x] = '#';
        grid[ROWS - 1][x] = '#';
      }
      for (let y = 0; y < ROWS; y++) {
        grid[y][0] = '#';
        grid[y][COLS - 1] = '#';
      }
      // Carve N horizontal corridors, each 2-3 cells tall, with
      // ~4-cell wall bands between them.
      const corridors = [];
      let y = 3;
      while (y < ROWS - 5) {
        const h = 2 + Math.floor(Math.random() * 2);   // 2 or 3 tall
        const band = { y, h };
        corridors.push(band);
        for (let cy = y; cy < y + h && cy < ROWS - 1; cy++) {
          for (let cx = 1; cx < COLS - 1; cx++) {
            grid[cy][cx] = '.';
          }
        }
        y += h + 3 + Math.floor(Math.random() * 2);   // band + 3-4 wall gap
      }
      // v1.7 fix: guarantee a corridor covers the mid-row so the
      // spawn-and-beacon connectivity always holds. Without this,
      // BFS testing showed 4/20 success rate due to spawn landing in
      // a wall band.
      const midY = Math.floor(ROWS / 2);
      for (let cx = 1; cx < COLS - 1; cx++) {
        grid[midY][cx] = '.';
        if (midY > 0) grid[midY - 1][cx] = '.';
      }
      // Add 2-4 vertical breaks per wall-band so the player can move N/S.
      // Breaks are 1 cell wide; placed at random columns.
      for (let i = 0; i < corridors.length - 1; i++) {
        const breakCount = 2 + Math.floor(Math.random() * 3);
        for (let b = 0; b < breakCount; b++) {
          const bx = 3 + Math.floor(Math.random() * (COLS - 6));
          const fromY = corridors[i].y + corridors[i].h;
          const toY   = corridors[i + 1].y;
          for (let cy = fromY; cy < toY; cy++) {
            grid[cy][bx] = '.';
          }
        }
      }
      // Synthetic single "room" for spawn helpers.
      const rooms = [{ x: 2, y: 2, w: COLS - 4, h: ROWS - 4 }];
      return { grid, rooms };
    }

    // v1.7: Mire drowning tunnels. Winding river-tunnel with pool
    // widenings. The corridor meanders left-to-right with vertical
    // wobble, periodically widening into chamber-pools 5-7 cells across.
    // Cellular-automaton smoothing pass gives the walls an organic
    // cavern feel rather than corridor-rectangles.
    _generateMireSurface() {
      const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
      // Border walls.
      for (let x = 0; x < COLS; x++) {
        grid[0][x] = '#';
        grid[ROWS - 1][x] = '#';
      }
      for (let y = 0; y < ROWS; y++) {
        grid[y][0] = '#';
        grid[y][COLS - 1] = '#';
      }
      // Winding spine: cursor drifts vertically as it crosses W → E,
      // BUT anchors back to mid-row in the last quarter so the beacon
      // is always reachable. v1.7 fix: BFS testing showed only 3/20
      // success rate without the anchoring.
      const midY = Math.floor(ROWS / 2);
      let cy = midY;
      const anchorCol = COLS - 8;     // start anchoring back ~8 cells from the edge
      for (let cx = 1; cx < COLS - 1; cx++) {
        // 3-cell-tall corridor centered on cursor.
        for (let dy = -1; dy <= 1; dy++) {
          if (cy + dy > 0 && cy + dy < ROWS - 1) {
            grid[cy + dy][cx] = '.';
          }
        }
        // Drift cursor: small random walk in Y, but in the anchoring
        // zone we pull the cursor back toward midY by 1 each step.
        if (cx >= anchorCol) {
          if (cy < midY) cy++;
          else if (cy > midY) cy--;
        } else if (Math.random() < 0.45) {
          cy += Math.random() < 0.5 ? -1 : 1;
          cy = Math.max(3, Math.min(ROWS - 4, cy));
        }
      }
      // v1.7: ensure the spawn cell (col 2, mid-row) and beacon cell
      // (col COLS-2, mid-row) are walkable — overrides random spine drift
      // at the edges. Drilled with a 1-cell tunnel from each edge if the
      // spine doesn't already reach.
      const spawnX = 2, spawnY = midY;
      const beaconX = COLS - 2, beaconY = midY;
      // v1.7b: also drill a thin 1-cell connectivity line at mid-row across
      // the ENTIRE width. The wider drifting spine still appears on top
      // and gives the meandering visual character; this is the underlying
      // insurance against random drift cutting spawn off from beacon.
      // BFS testing without this showed only 10/20 connectivity.
      for (let cx = 1; cx < COLS - 1; cx++) {
        grid[midY][cx] = '.';
      }
      // Pool widenings: 3-4 random points get expanded to wide chambers.
      const poolCount = 3 + Math.floor(Math.random() * 2);
      for (let i = 0; i < poolCount; i++) {
        const px = 6 + Math.floor(Math.random() * (COLS - 12));
        const py = 4 + Math.floor(Math.random() * (ROWS - 8));
        const radius = 3 + Math.floor(Math.random() * 2);
        for (let py2 = py - radius; py2 <= py + radius; py2++) {
          for (let px2 = px - radius; px2 <= px + radius; px2++) {
            const d = Math.sqrt((px2 - px) ** 2 + (py2 - py) ** 2);
            if (d <= radius && px2 > 0 && px2 < COLS - 1 && py2 > 0 && py2 < ROWS - 1) {
              grid[py2][px2] = '.';
            }
          }
        }
      }
      // Synthetic room.
      const rooms = [{ x: 2, y: 2, w: COLS - 4, h: ROWS - 4 }];
      return { grid, rooms };
    }

    // v1.7: Asru caldera terraces. Wide horizontal terraces separated by
    // impassable lava-lines (rendered as walls). Each terrace is broad
    // and walkable; the breaks between them are narrow gaps that force
    // the player into chokepoints. Visual + structural cousin to Yshan,
    // but the bands are wider and the gaps are rarer.
    _generateAsruSurface() {
      const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
      // Border.
      for (let x = 0; x < COLS; x++) {
        grid[0][x] = '#';
        grid[ROWS - 1][x] = '#';
      }
      for (let y = 0; y < ROWS; y++) {
        grid[y][0] = '#';
        grid[y][COLS - 1] = '#';
      }
      // Wide terraces, 4-5 cells tall, with 1-cell lava-line gaps.
      const terraces = [];
      let y = 2;
      while (y < ROWS - 6) {
        const h = 4 + Math.floor(Math.random() * 2);
        terraces.push({ y, h });
        for (let cy = y; cy < y + h && cy < ROWS - 1; cy++) {
          for (let cx = 1; cx < COLS - 1; cx++) {
            grid[cy][cx] = '.';
          }
        }
        y += h + 1;   // tight 1-cell lava-line between terraces
      }
      // Gaps between terraces — only 1-2 per band, narrow.
      for (let i = 0; i < terraces.length - 1; i++) {
        const gapCount = 1 + Math.floor(Math.random() * 2);
        for (let b = 0; b < gapCount; b++) {
          const bx = 4 + Math.floor(Math.random() * (COLS - 8));
          const fromY = terraces[i].y + terraces[i].h;
          const toY   = terraces[i + 1].y;
          for (let cy = fromY; cy < toY; cy++) {
            grid[cy][bx] = '.';
          }
        }
      }
      // Scatter a few cinder-rock obstacles inside terraces (visual variety).
      const rockCount = 5 + Math.floor(Math.random() * 4);
      for (let i = 0; i < rockCount; i++) {
        const rx = 4 + Math.floor(Math.random() * (COLS - 8));
        const ry = 3 + Math.floor(Math.random() * (ROWS - 6));
        if (grid[ry][rx] === '.') grid[ry][rx] = '#';
      }
      // v1.7: ensure the spawn and beacon cells (mid-row, west/east edges)
      // are walkable. Asru's terrace bands might leave them in a lava-line
      // gap. Drill them open with a 3-cell short corridor each.
      const midY2 = Math.floor(ROWS / 2);
      for (let cx = 1; cx <= 3; cx++) grid[midY2][cx] = '.';
      for (let cx = COLS - 4; cx <= COLS - 2; cx++) grid[midY2][cx] = '.';
      // ALSO ensure the terrace containing mid-row reaches both edges.
      // If midY is inside a terrace band, that band already spans 1..COLS-2.
      // If it's in a lava-line gap, drill it.
      let inBand = false;
      for (let t of terraces) {
        if (midY2 >= t.y && midY2 < t.y + t.h) { inBand = true; break; }
      }
      if (!inBand) {
        // Drill a 1-cell-tall lateral path at mid-row.
        for (let cx = 1; cx < COLS - 1; cx++) grid[midY2][cx] = '.';
      }
      // Synthetic room.
      const rooms = [{ x: 2, y: 2, w: COLS - 4, h: ROWS - 4 }];
      return { grid, rooms };
    }

    // v1.34: Cinder Ladder surface generator — stepped ascending ash-rungs
    // linked by stone bridgeways with guaranteed west-to-east passability.
    _generateCinderSurface() {
      const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
      const rungs = 5;
      const rungW = Math.floor((COLS - 4) / rungs);
      for (let r = 0; r < rungs; r++) {
        const x0 = 2 + r * rungW;
        const x1 = Math.min(COLS - 2, x0 + rungW - 1);
        const yPad = (r % 2 === 0) ? 2 : 3;
        for (let y = yPad; y < ROWS - yPad; y++) {
          for (let x = x0; x < x1; x++) grid[y][x] = '.';
        }
        // Bridge step between rungs (at least 2 bridgeways)
        if (r < rungs - 1) {
          const bx = x1;
          const midY = Math.floor(ROWS / 2);
          for (const by of [midY, midY - 4, midY + 4]) {
            if (by > 1 && by < ROWS - 2) {
              grid[by][bx] = '.';
              if (bx + 1 < COLS - 1) grid[by][bx + 1] = '.';
            }
          }
        }
      }
      // Guarantee mid-row west-to-east spine
      const midY = Math.floor(ROWS / 2);
      for (let x = 1; x < COLS - 1; x++) grid[midY][x] = '.';
      return { grid, rooms: [{ x: 2, y: 2, w: COLS - 4, h: ROWS - 4 }] };
    }

    // v1.34: Last Door causeway generator — grand obsidian gate-causeway
    // with flanking pillared bays leading east to Vehnmaw's threshold.
    _generateLastDoorSurface() {
      const grid = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
      const midY = Math.floor(ROWS / 2);
      // Central causeway (5 tiles wide)
      for (let y = midY - 2; y <= midY + 2; y++) {
        for (let x = 1; x < COLS - 1; x++) grid[y][x] = '.';
      }
      // Flanking pillared chambers along north and south edges
      for (let x = 6; x < COLS - 6; x += 8) {
        for (let dy = -6; dy <= 6; dy++) {
          const y = midY + dy;
          if (y <= 1 || y >= ROWS - 2) continue;
          for (let dx = 0; dx < 5 && x + dx < COLS - 2; dx++) {
            grid[y][x + dx] = '.';
          }
        }
        // Place symmetric obsidian pillars
        if (midY - 3 > 1) grid[midY - 3][x + 2] = '#';
        if (midY + 3 < ROWS - 2) grid[midY + 3][x + 2] = '#';
      }
      return { grid, rooms: [{ x: 2, y: Math.max(2, midY - 6), w: COLS - 4, h: Math.min(ROWS - 4, 13) }] };
    }

    _spawnEnemy(kind, room) {
      const x = room.x + 1 + Math.floor(Math.random() * (room.w - 2));
      const y = room.y + 1 + Math.floor(Math.random() * (room.h - 2));
      // v1.20.1: expanded Mines bestiary. Each kind has its own stats
      // and lore identity. The original two (orc, kobold) remain as
      // the bread-and-butter spawns; the new ones add texture and are
      // sprinkled in by the deeper-level spawn block.
      const MINES_BESTIARY = {
        orc:           { hp: 8,  atk: 3, name: 'orc trainee' },
        kobold:        { hp: 5,  atk: 2, name: 'kobold' },
        // v1.20.1 additions:
        goblin_sapper: { hp: 6,  atk: 3, name: 'goblin sapper' },        // engineering corps
        salt_beetle:   { hp: 12, atk: 2, name: 'salt-beetle' },           // tough, slow
        cave_grub:     { hp: 14, atk: 1, name: 'cave-grub' },             // very tough, low damage
        lichen_stalker:{ hp: 9,  atk: 4, name: 'lichen-stalker' },        // deep-mine ambusher
        digal_marauder:{ hp: 11, atk: 5, name: 'Digal marauder' },        // rival caste — high damage
        ghaur_watcher: { hp: 16, atk: 4, name: 'ghaur-watcher' }          // rare; foreshadows branch
      };
      const stats = MINES_BESTIARY[kind] || MINES_BESTIARY.kobold;
      this.entities.push({ x, y, kind, ...stats, maxhp: stats.hp });
    }

    // v1.21.8: build a wear-gear pool scaled to the spawn level/plane.
    // lvlForSpawn rises with mines depth and across planes; we map it to
    // a tier window and weight toward the top of that window so deeper
    // levels feel richer (star-metal / guardian-grade), while early
    // levels stay bronze/iron/leather. The original starter pieces are
    // folded into tier 1 so they never vanish.
    _tieredWearPool(lvlForSpawn) {
      const lvl = lvlForSpawn || 1;
      // Top tier available at this level (1 early → 5 late).
      let topTier = 1;
      if (lvl >= 9) topTier = 5;
      else if (lvl >= 7) topTier = 4;
      else if (lvl >= 5) topTier = 3;
      else if (lvl >= 3) topTier = 2;
      // v1.21.8: plane floor — later worlds always offer richer gear.
      const BIOME_FLOOR = {
        jord: 1, vael: 2, yshan: 3, mire: 3, asru: 4, cinder: 4, lastdoor: 5, thalos: 5
      };
      const floor = BIOME_FLOOR[this.biome] || 1;
      if (floor > topTier) topTier = floor;
      const STARTERS = [
        'iron_cap', 'iron_greaves', 'leather_boots', 'leather_gloves',
        'bone_bracers', 'wool_cloak', 'leather_belt', 'wooden_shield',
        'bone_bracelet', 'iron_bracelet'
      ];
      const pool = [];
      for (let t = 1; t <= topTier; t++) {
        const kinds = (TIERED_GEAR[t] || []);
        // Weight: higher tiers appear more copies as they become the
        // "current" band, so the newest gear is the likeliest find.
        const weight = (t === topTier) ? 3 : (t === topTier - 1 ? 2 : 1);
        for (let w = 0; w < weight; w++) pool.push(...kinds);
      }
      // Starters always available, but rarer once better gear exists.
      const starterCopies = topTier <= 1 ? 2 : 1;
      for (let w = 0; w < starterCopies; w++) pool.push(...STARTERS);
      return pool.length ? pool : STARTERS;
    }

    // v1.21.1: pick a random floor cell in a room that is NOT the stairs
    // cell (and not already an item), so spawned objects never hide the
    // staircase. Falls back to the naive cell if no clear tile is found.
    _clearCellInRoom(room) {
      for (let tries = 0; tries < 24; tries++) {
        const x = room.x + 1 + Math.floor(Math.random() * (room.w - 2));
        const y = room.y + 1 + Math.floor(Math.random() * (room.h - 2));
        if (this.stairs && this.stairs.x === x && this.stairs.y === y) continue;
        if (this.items && this.items.some(it => it.x === x && it.y === y)) continue;
        return { x, y };
      }
      // fallback: still avoid the stairs if possible
      let x = room.x + 1 + Math.floor(Math.random() * (room.w - 2));
      let y = room.y + 1 + Math.floor(Math.random() * (room.h - 2));
      if (this.stairs && this.stairs.x === x && this.stairs.y === y) {
        x = room.x + 1; y = room.y + 1;
      }
      return { x, y };
    }

    _spawnItem(kind, room) {
      const c = this._clearCellInRoom(room);
      this.items.push({ x: c.x, y: c.y, kind });
    }

    // v1.14: spawn a coin pile in the given room. The pile's value (cp)
    // is stored on the item instance so pickup can credit the exact
    // amount; the rendered glyph is just $ from G.coin_pile.
    _spawnCoinPile(room, cp) {
      const c = this._clearCellInRoom(room);
      this.items.push({ x: c.x, y: c.y, kind: 'coin_pile', coinCp: cp });
    }

    // v1.14: spawn a gem. The value (cp) and name come from the gem
    // object returned by MoneyManager.rollGemValue(level).
    _spawnGem(room, gem) {
      const c = this._clearCellInRoom(room);
      this.items.push({ x: c.x, y: c.y, kind: 'gem', gemCp: gem.cp, gemName: gem.name });
    }

    // ─── Render ───────────────────────────────────────────────────────────
    // v1.5: parse "#rrggbb" hex string → integer for Phaser fillStyle. Biome
    // configs store colors as CSS strings (for parity with Text colors); the
    // Graphics-based BG layer needs an integer.
    _cssToInt(css) {
      if (typeof css !== 'string' || css[0] !== '#') return 0x000000;
      return parseInt(css.slice(1), 16);
    }

    _buildMapTexts() {
      // We render the visible map in a tight grid of Text objects.
      // Map is offset so it sits left, leaving HUD on the right.
      // v0.8.18: offsetY 24 → 46 to leave a clean band at the very top
      // for the italic title banner (which used to overlap the status).
      const offsetX = 24, offsetY = 46;
      this.mapOffset = { x: offsetX, y: offsetY };
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const key = x + ',' + y;
          const t = this.add.text(
            offsetX + x * TILE,
            offsetY + y * TILE,
            ' ',
            {
              fontFamily: '"Courier New", "Lucida Console", monospace',
              fontSize: '18px',
              color: '#1a140e',
              lineSpacing: -3
            }
          ).setDepth(5);
          this.cellTexts[key] = t;
        }
      }
    }

    // v1.34: lightweight CP437 floating combat/pickup/level popup on a map tile.
    _popTileFloat(gx, gy, text, color) {
      if (!this.mapOffset || !this.add || !this.tweens) return;
      const px = this.mapOffset.x + gx * TILE + TILE / 2;
      const py = this.mapOffset.y + gy * TILE;
      const t = this.add.text(px, py, text, {
        fontFamily: '"Courier New", monospace',
        fontSize: '12px', fontStyle: 'bold',
        color: color || '#ffe490',
        stroke: '#000000', strokeThickness: 3
      }).setOrigin(0.5).setDepth(45);
      this.tweens.add({
        targets: t, y: py - 24, alpha: 0,
        duration: 640, ease: 'Quad.easeOut',
        onComplete: () => { try { t.destroy(); } catch (e) {} }
      });
    }

    _redrawMap() {
      const cfg = this._biomeCfg || BIOMES.jord;
      const floorBg = this._cssToInt(cfg.floorBg);
      const wallBg  = this._cssToInt(cfg.wallBg);
      const darkBg  = this._cssToInt(cfg.darkBg);
      const off = this.mapOffset;
      // Repaint the BG layer from scratch each refresh.
      const g = this._cellBg;
      g.clear();
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const key = x + ',' + y;
          const t = this.cellTexts[key];
          const seen = this.seen.has(key);
          const visible = this.visible.has(key);
          // v1.20.22: embedded treasures are ALWAYS visible (the user
          // wants deeply-buried treasure far from corridors to still
          // show its treasure symbol, so the player knows to dig).
          // Render the treasure glyph even on unseen cells.
          const embedHere = this.embedded && this.embedded.find(e => e.x === x && e.y === y);
          if (!seen && embedHere) {
            const edef = G[embedHere.kind];
            if (edef) {
              let ecolor = edef.color;
              if (edef.cycle && edef.cycle.length) {
                const ephase = (this._ambientPhase || 0) + x * 3 + y * 7;
                ecolor = edef.cycle[ephase % edef.cycle.length];
              }
              try { t.setText(edef.ch); t.setColor(ecolor); } catch (e) {}
              continue;
            }
          }
          if (!seen) {
            t.setText(' ');
            continue;
          }
          // Default: render the terrain glyph
          const cell = this.map.grid[y][x];
          let glyph;
          let bgInt = floorBg;
          if (cell === '#') {
            // v1.20.18: check if this wall cell has an embedded treasure
            // or tunneling-only item. If yes, render its glyph with a
            // color-cycle pulled from the def's cycle array (or fall back
            // to the def's normal color). Only show if seen.
            const embed = this.embedded && this.embedded.find(e => e.x === x && e.y === y);
            if (embed) {
              const def = G[embed.kind];
              if (def) {
                let color = def.color;
                if (def.cycle && def.cycle.length) {
                  // Wild color cycle, indexed by ambient phase + cell
                  // position so each treasure blinks out-of-sync.
                  const phase = (this._ambientPhase || 0) + x * 3 + y * 7;
                  color = def.cycle[phase % def.cycle.length];
                }
                glyph = { ch: def.ch, color: color };
                bgInt = wallBg;
              } else {
                glyph = { ch: cfg.wallCh || '#', color: cfg.wallFg || '#5a4a36' };
                bgInt = wallBg;
              }
            } else {
              glyph = { ch: cfg.wallCh || '#', color: cfg.wallFg || '#5a4a36' };
              bgInt = wallBg;
            }
          } else if (cell === '+') {
            glyph = { ch: cfg.doorCh || '+', color: cfg.doorFg || '#b8893c' };
            bgInt = wallBg;
          } else if (cell === "'") {
            glyph = { ch: "'", color: cfg.doorFg || '#b8893c' };
            bgInt = wallBg;
          } else {
            // Floor: pick from biome's floorGlyphs cycle by deterministic
            // per-cell hash. Single-entry biomes (Jord) always pick the only one.
            const list = cfg.floorGlyphs || ['·'];
            const idx = Math.floor(_cellHash(x, y) * list.length) % list.length;
            glyph = { ch: list[idx], color: cfg.floorFg || '#3a3026' };
            bgInt = floorBg;
          }
          if (this.stairs.x === x && this.stairs.y === y) {
            glyph = { ch: cfg.stairsCh || '>', color: cfg.stairsFg || '#88c8c0' };
          }
          let ch = glyph.ch;
          let color = visible ? glyph.color : '#2a221a';
          // Out-of-view cells get the biome's dark BG, in-view get the
          // biome's lit BG. This is the visual depth that pushes toward
          // Dwarf Fortress adventure-mode richness.
          const cellBgInt = visible ? bgInt : darkBg;
          g.fillStyle(cellBgInt, 1);
          g.fillRect(off.x + x * TILE, off.y + y * TILE, TILE, TILE);

          // Layer items (only when visible)
          // v1.20.22: but NEVER over the stairs cell — the exit must
          // always read as '>'.
          const isStairsCell = (this.stairs && this.stairs.x === x && this.stairs.y === y);
          if (visible && !isStairsCell) {
            for (const it of this.items) {
              if (it.x === x && it.y === y) {
                ch = G[it.kind].ch;
                color = G[it.kind].color;
              }
            }
            for (const c of this.corpses) {
              if (c.x === x && c.y === y) {
                ch = G.corpse.ch;
                color = G.corpse.color;
              }
            }
          }
          if (visible) {
            // Layer entities
            for (const e of this.entities) {
              if (e.hp > 0 && e.x === x && e.y === y) {
                // v1.20.8: defensive guard against missing G entry. The
                // crash signature was "Cannot read properties of
                // undefined (reading 'ch')" — fired in the Asru aftermath
                // when an entity (e.g. the dying-tactician decoration)
                // had a kind with no G dictionary entry. Falling back
                // to a sensible default keeps the scene playable.
                const eg = G[e.kind] || { ch: '?', color: '#888888' };
                ch = eg.ch;
                // v1.12: tame entities tint cyan-friendly so the player
                // can tell them apart from hostile counterparts of the
                // same species at a glance.
                color = e.tame ? '#88e0c8' : eg.color;
              }
            }
            // Layer player
            if (this.player.x === x && this.player.y === y) {
              ch = G.player.ch;
              color = G.player.color;
            }
            // Ambient overlay (rain, ash, etc.) — sparse, biome-driven.
            // Doesn't override an item/entity/player glyph already chosen.
            if (cfg.ambientGlyph && ch === glyph.ch && cell !== '#' && cell !== '+' && cell !== "'"
                && _cellHash(x + this._ambientPhase|0, y) < cfg.ambientGlyph.chance) {
              ch = cfg.ambientGlyph.ch;
              color = cfg.ambientGlyph.fg;
            }
          }
          t.setText(ch);
          t.setColor(color);
        }
      }
      this._redrawMinimap();
    }

    // v0.9.2: redraw the explored-territory minimap. Walls dim, explored
    // floor lighter, currently-visible floor lighter still; stairs gold,
    // player a bright pip. Cheap full redraw on each map refresh.
    _redrawMinimap() {
      if (!this.minimap || !this._mm) return;
      const mm = this._mm;
      const g = this.minimap;
      g.clear();
      // backing
      g.fillStyle(0x0a0806, 1);
      g.fillRect(mm.x - 1, mm.y - 1, mm.w + 2, mm.h + 2);
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const key = x + ',' + y;
          if (!this.seen.has(key)) continue;            // unexplored = blank
          const cell = this.map.grid[y][x];
          const visible = this.visible.has(key);
          let color;
          if (cell === '#') color = visible ? 0x4a4030 : 0x2a2418;       // wall
          else color = visible ? 0x9a8a64 : 0x5a4e3a;                    // floor/door
          if (this.stairs.x === x && this.stairs.y === y) color = 0xe0a020; // stairs
          g.fillStyle(color, 1);
          g.fillRect(mm.x + x * mm.cw, mm.y + y * mm.ch, mm.cw, mm.ch);
        }
      }
      // player pip (always shown, drawn last on top)
      g.fillStyle(0xff5050, 1);
      g.fillRect(mm.x + this.player.x * mm.cw, mm.y + this.player.y * mm.ch,
                 Math.max(2, mm.cw), Math.max(2, mm.ch));
    }

    _computeVisibility() {
      this.visible.clear();
      const px = this.player.x, py = this.player.y;
      // v0.8.20: a lit torch extends the sight radius in the deep.
      const radius = VIEW_RADIUS + (this.litTorch ? 3 : 0) + (this.player._farSight ? 4 : 0);
      // Simple radial visibility with line-of-sight via Bresenham
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx*dx + dy*dy > radius * radius) continue;
          const tx = px + dx, ty = py + dy;
          if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) continue;
          if (this._hasLineOfSight(px, py, tx, ty)) {
            const k = tx + ',' + ty;
            this.visible.add(k);
            this.seen.add(k);
          }
        }
      }
    }

    _hasLineOfSight(x0, y0, x1, y1) {
      let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
      let sx = x0 < x1 ? 1 : -1;
      let sy = y0 < y1 ? 1 : -1;
      let err = dx - dy;
      let x = x0, y = y0;
      while (true) {
        if (x === x1 && y === y1) return true;
        if (!(x === x0 && y === y0)) {
          if (this.map.grid[y][x] === '#') return false;
        }
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; x += sx; }
        if (e2 <  dx) { err += dx; y += sy; }
      }
    }

    // ─── HUD ──────────────────────────────────────────────────────────────
    _buildHud() {
      const W = this.W, H = this.H;
      const x0 = 24 + COLS * TILE + 18;
      const colW = W - x0 - 16;
      // The map grid bottom edge (offsetY + ROWS*TILE). Everything below it,
      // across the full canvas width, is free space — that is where the
      // message log now lives, instead of crammed into the narrow column.
      const mapBottom = 46 + ROWS * TILE;   // = 606

      // Title — single-line banner along the TOP-LEFT, above the map.
      // v1.5: includes biome name so the player feels what plane they're on.
      // v1.6: surface scenes (Vael) are single-level — drop the "Level N" suffix.
      // v1.18: aftermath scenes get an explicit AFTERMATH tag in the title
      // so the player understands the change in tone.
      const biomeName = (this._biomeCfg && this._biomeCfg.name) || 'the Mines of Jord';
      const titleStr = this.aftermath
        ? 'RIXLOR — ' + biomeName + ' · AFTERMATH'
        : (this.surface
            ? 'RIXLOR — ' + biomeName
            : 'RIXLOR — ' + biomeName + ', Level ' + (this.levelN || 1));
      this.hudTitle = this.add.text(24, 14, titleStr, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '18px',
        color: this.aftermath ? '#9a6a3a' : '#b8893c',  // dustier in aftermath
        fontStyle: 'italic'
      });

      // ── RIGHT COLUMN (x0..) : stats → minimap → controls, spaced out ──
      this.hudStats = this.add.text(x0, 22, '', {
        fontFamily: '"Courier New", monospace',
        fontSize: '13px',
        color: '#d8c9a7',
        lineSpacing: 3,
        wordWrap: { width: colW }
      });

      // v1.10: minimap moved well left of the right edge. The right
      // column has stats and right-column nothing-else; the minimap
      // sits centered-above the map, anchored to upper-top but well
      // back from the right column. Per user: "move it some distance
      // to the left but still on the top edge of the screen".
      const mmCellW = 2;
      const mmCellH = 2;
      const mmW = COLS * mmCellW;       // 112 px
      const mmH = ROWS * mmCellH;       //  56 px
      // Place minimap roughly in the top-center of the map area,
      // right of the title but well left of x0 (right-column start).
      const mmX = Math.floor(x0 / 2) - Math.floor(mmW / 2) + 100;
      const mmY = 18;                   // top of canvas
      this._mm = {
        x: mmX, y: mmY, cw: mmCellW, ch: mmCellH,
        w: mmW, h: mmH
      };
      this.hudMapLabel = this.add.text(mmX, mmY - 14, '— MAP —', {
        fontFamily: '"Courier New", monospace', fontSize: '10px', color: '#6a5a44'
      });
      this.minimap = this.add.graphics().setDepth(5);

      // v1.10: the inline mini-command-reference is REMOVED. ? key
      // opens the full (scrollable) reference; the always-on duplicate
      // was visual noise. Replaced with a single-line hint.
      // v1.34: positioned cleanly ABOVE the bottom-right #np-band Music HUD
      // (which occupies y = H-132..H-12) so `? help  ESC quit` is never hidden.
      this.hudHelp = this.add.text(x0, H - 154,
        '?  help     ESC quit', {
        fontFamily: '"Courier New", monospace',
        fontSize: '11px',
        color: '#8a7a62'
      });

      // ── MESSAGE LOG : full-width band along the BOTTOM-LEFT, below the
      // map. No longer competes with the right column. ──
      // v1.17.2: anchor the log body's BOTTOM to the canvas bottom so
      // the newest lines never fall off-screen. Math: canvas H=720,
      // map bottom=606, available space=114px. With 6 lines at 13px
      // + spacing 2 (=15px/line) and a 1.2x wrap factor: body height
      // = ceil(6 × 15 × 1.2) = 108px, body top at H-6-108 = 606 (right
      // at mapBottom, no overlap). Label 14px above body fits in the
      // tiny gap. Newest content stays on screen even with one wrap
      // per line. (Previous: 8 lines × 1.4x → ~168px → 28-60px clipped
      // off bottom; user perceived this as "log is several actions
      // behind" when really it was current but invisible.)
      const LOG_LINES = 6;
      const LOG_FONT_PX = 13;
      const LOG_LINE_SPACING = 2;
      const LOG_BODY_H = Math.ceil(LOG_LINES * (LOG_FONT_PX + LOG_LINE_SPACING) * 1.2);
      const logBodyY = H - 6 - LOG_BODY_H;
      const logLabelY = logBodyY - 12;
      this.hudMsgLabel = this.add.text(24, logLabelY, '— LOG —', {
        fontFamily: '"Courier New", monospace', fontSize: '10px', color: '#6a5a44'
      });
      this.hudMsg = this.add.text(24, logBodyY, '', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: LOG_FONT_PX + 'px',
        color: '#a89878',
        lineSpacing: LOG_LINE_SPACING,
        wordWrap: { width: (COLS * TILE) - 8 }   // span the map's width
      });
      this._logSliceCount = LOG_LINES;
      // v1.20.31: remember the log geometry so we can TEMPORARILY expand
      // the log to show all letter/number choices in broad menus
      // (merchant buy/sell, drop/take panels) without lines falling off
      // the bottom of the screen, then restore it.
      this._logBaseLines = LOG_LINES;
      this._logBaseY = logBodyY;
      this._logLinePx = (LOG_FONT_PX + LOG_LINE_SPACING) * 1.2;
      this._logBottom = H - 6;

      this._updateHud();
    }

    // v1.20.31: temporarily show up to `n` log lines (clamped so the
    // block still fits above the canvas bottom), re-anchoring upward.
    _setLogExpanded(n) {
      const maxLines = Math.min(n, Math.floor((this._logBottom - 30) / this._logLinePx));
      this._logSliceCount = Math.max(this._logBaseLines, maxLines);
      if (this.hudMsg) {
        const blockH = this._logSliceCount * this._logLinePx;
        this.hudMsg.y = Math.max(30, this._logBottom - blockH);
      }
      this._updateHud();
    }

    _resetLog() {
      this._logSliceCount = this._logBaseLines;
      if (this.hudMsg) this.hudMsg.y = this._logBaseY;
      this._updateHud();
    }

    _updateHud() {
      const p = this.player;
      // v0.8.13: compact 10-pip HP bar so it never overflows the narrow column
      // v1.19.3: clamp pipsFilled to [0, PIP_COUNT]. Without this, an HP
      // value greater than maxhp (which can happen briefly when state
      // carries forward from a battle where the F1 squad bonus had
      // bumped HP above the roguelike-tracked maxhp) produces a
      // negative repeat argument and crashes the scene on entry. The
      // displayed HP number is ALSO clamped so the player sees a sane
      // value rather than e.g. "50/32".
      const PIP_COUNT = 10;
      const safeHp = Math.max(0, Math.min(p.hp, p.maxhp));
      const pipsFilled = Math.max(0, Math.min(PIP_COUNT,
        Math.round((safeHp / Math.max(1, p.maxhp)) * PIP_COUNT)));
      const hpBar = '[' + '|'.repeat(pipsFilled) + '·'.repeat(PIP_COUNT - pipsFilled) + ']';
      const invCount = (this.inventory ? this.inventory.length : 0);
      // v1.8: inventory listing REMOVED from the always-on HUD. The `i`
      // key already opens a full overlay; the duplicate list was eating
      // space and pushing the minimap into the status area. The count
      // stays so the player still knows how full their pack is.
      const stats = [
        'HP  ' + String(safeHp).padStart(2) + '/' + String(p.maxhp).padStart(2) + ' ' + hpBar,
        'ATK ' + p.atk + '  DEF ' + p.def + '  LV ' + p.level,
        'XP  ' + p.xp + ' / ' + (p.level * 20),
        'Hunger ' + Math.max(0, p.hunger),
        (p.poison > 0 ? '** POISONED (' + p.poison + ') **' : null),
        'Turn   ' + p.turn,
        '',
        'Inv ' + invCount + '/' + INV_CAP + '   (press i)',
        // v1.14: purse — always visible so the player can see what they
        // can afford at the next merchant.
        'Purse: ' + (global.MONEY ? global.MONEY.statusLine() : '(no purse)'),
        '',
        'Kills ' + p.kills + '   Score ' + p.score,
        '',
        (global.RIXLOR ? global.RIXLOR.statusLine() : null),
        'Whetstone: ' + global.WHETSTONE.engraved.length + ' name(s)'
      ].filter(line => line !== null).join('\n');
      this.hudStats.setText(stats);

      // v1.8: bump to 8 lines so multi-line prompts (item lists from
      // _promptItem) aren't cut off mid-listing.
      // v1.17.2: slice count tracked on this._logSliceCount to match
      // the bottom-anchored log layout (default 6).
      const sliceN = this._logSliceCount || 6;
      const msg = this.messages.slice(-sliceN).join('\n');
      this.hudMsg.setText(msg);
    }

    _formatInventoryShort() {
      if (!this.inventory || this.inventory.length === 0) return ['  (empty)'];
      const lines = [];
      for (let i = 0; i < this.inventory.length; i++) {
        const item = this.inventory[i];
        const def = G[item.kind];
        if (!def) continue;
        const letter = String.fromCharCode(97 + i);  // a, b, c…
        const qty = (item.count && item.count > 1) ? ' ×' + item.count : '';
        lines.push('  ' + letter + ') ' + (def.name || item.kind) + qty);
      }
      return lines;
    }

    _addMessage(s, replaceLast) {
      if (replaceLast && this.messages.length) {
        this.messages[this.messages.length - 1] = '· ' + s;
      } else {
        this.messages.push('· ' + s);
      }
      // v1.10: cap the message buffer at 60 entries. The last 8 show in
      // the HUD; older ones are historical only. An unbounded buffer
      // was contributing to the "log feels stale" symptom because
      // _updateHud kept slicing the same growing array.
      if (this.messages.length > 60) {
        this.messages = this.messages.slice(-60);
      }
      this._updateHud();
    }

    // v0.8.19: announce renown rank-ups / elite unlock from a converter result
    _announceRenown(res) {
      if (!res) return;
      if (res.becameElite) {
        this._addMessage('★ Rixlor attains the elite mantle — the Kensai-edge is his.');
      }
      if (res.rankedUp) {
        this._addMessage('Bargrivyek marks a new rank: ' + res.newRank + '.');
      }
      if (res.learnedDoctrine) {
        this._addMessage('A new doctrine opens to thee: ' + res.learnedDoctrine + '.');
      }
    }

    // v0.8.17: ordinal flavor name for the current Mines level
    _deepName(n) {
      const names = { 1: 'first deep', 2: 'second deep', 3: 'third deep' };
      return names[n] || ('deep ' + n);
    }

    // v0.8.18: returns the regen-period reduction granted by carrying the
    // family clan-charm (0 if it's been lost from the pack).
    _carryCharmBonus() {
      if (!this.inventory) return 0;
      const charm = this.inventory.find(it => {
        const def = G[it.kind];
        return def && def.regen_bonus;
      });
      return charm ? G[charm.kind].regen_bonus : 0;
    }

    // ─── Input ────────────────────────────────────────────────────────────
    _onKey(e) {
      if (this.transmissionCard && this.transmissionCard.active) return;
      // v0.8.18: if an inventory/equipment drop-panel is open, ANY key
      // closes it (and consumes that key — no action fires underneath).
      // v1.20.17: EXCEPT context keys: [d] drops when inventory list
      // is open, [t] takes-off when equipment list is open. The user
      // asked: "allow 'd' context when the inventory list is displayed
      // and 't' for take off when the equipment list is displayed."
      if (this.dropPanelOpen) {
        if (this._panelMode === 'inventory' && (e.key === 'd' || e.key === 'D')) {
          this._closeDropPanel();
          this._dropFromInventory();
          return;
        }
        if (this._panelMode === 'equipment' && (e.key === 't' || e.key === 'T')) {
          this._closeDropPanel();
          this._takeOff();
          return;
        }
        // [x] examine from inventory list (the existing examine flow).
        if (this._panelMode === 'inventory' && (e.key === 'x' || e.key === 'X')) {
          this._closeDropPanel();
          this._examine();
          return;
        }
        this._closeDropPanel();
        return;
      }
      // If a help overlay is up, any key closes it (the overlay installs
      // its own once() listener — but we also guard here so a synchronous
      // race doesn't trigger a hidden action.)
      if (this.helpOverlay && this.helpOverlay.active) return;
      // v0.9.1: free-text slot-name capture for a named save.
      if (this._nameEntry) { this._nameEntryKey(e); return; }
      global.MUSIC.resumeIfNeeded();

      // ── Pending item-letter prompt (Eat/Quaff/Read/Wield/TakeOff) ─────
      if (this._pendingPrompt) {
        // v1.20.17: BACKSPACE is the documented exit for menu/prompt
        // contexts. Esc still works for back-compat, but in itch.io
        // fullscreen the browser intercepts Esc to exit fullscreen,
        // which is awful UX. Backspace is reliable.
        if (e.key === 'Backspace' || e.key === 'Escape') {
          this._pendingPrompt = null;
          this._addMessage('— canceled —');
          return;
        }
        if (/^[a-z]$/.test(e.key)) {
          const idx = e.key.charCodeAt(0) - 97;
          if (this._pendingPrompt.indices.includes(idx)) {
            const cb = this._pendingPrompt.callback;
            this._pendingPrompt = null;
            cb(idx);
          } else {
            this._addMessage('Not one of the offered letters. [Backspace] to leave.');
          }
        }
        return;
      }

      // v1.13: elf-merchant Y/N offer.
      // v1.17: S enters sell-mode.
      // v1.20.12: any non-Y/S key declines (was Esc/N — browser-Esc
      // intercept was awkward). Also re-show the offer on [?].
      if (this._pendingMerchantOffer) {
        if (e.key === '?') {
          // Re-show the cached offer text.
          if (this._pendingMerchantOffer.offerLines) {
            this._pendingMerchantOffer.offerLines.forEach(L => this._addMessage(L));
          }
          return;
        }
        if (e.key === 'y' || e.key === 'Y' || /^[1-5]$/.test(e.key)) {
          const offer = this._pendingMerchantOffer;
          const merchant = offer.merchant;
          // Determine which caged pet. Bare Y → first available.
          let petIdx;
          if (/^[1-5]$/.test(e.key)) petIdx = parseInt(e.key, 10) - 1;
          else petIdx = (merchant.cagePets || []).findIndex(p => !p.sold);
          const pet = merchant.cagePets && merchant.cagePets[petIdx];
          if (!pet || pet.sold) {
            this._addMessage('No beast in that cage. Pick another number.');
            return;
          }
          this._doMerchantBuyPet(merchant, petIdx);
          return;
        }
        // v1.20.22/v1.21.1: goods-buy keys A-F (case-insensitive — the
        // player shouldn't need Shift). Each maps to a goods slot.
        if (/^[a-fA-F]$/.test(e.key) && e.key.toLowerCase() !== 's') {
          const offer = this._pendingMerchantOffer;
          const merchant = offer.merchant;
          const idx = e.key.toUpperCase().charCodeAt(0) - 65;
          this._doMerchantBuyGood(merchant, idx);
          return;
        }
        if (e.key === 's' || e.key === 'S') {
          const offer = this._pendingMerchantOffer;
          this._pendingMerchantOffer = null;
          this._clearMerchantButtons();
          this._openMerchantSellMode(offer.merchant);
          return;
        }
        // v1.21.1: ONLY Backspace/Escape leaves the merchant. Other keys
        // (arrows, WASD, space, etc.) are SWALLOWED — they must not move
        // the player nor accidentally dismiss the offer while buying.
        if (e.key !== 'Backspace' && e.key !== 'Escape') {
          return;   // ignore; stay in the offer
        }
        // Any other key (incl. N, Esc, Backspace, Space, Enter) declines.
        const offer = this._pendingMerchantOffer;
        this._pendingMerchantOffer = null;
        this._clearMerchantButtons();
        this._resetLog();   // v1.20.31: restore normal log height
        // v1.20.22: walking away makes the UNIQUE (✦) goods vanish for
        // good — they were one-time offers. Persistent staples remain.
        if (offer && offer.merchant && Array.isArray(offer.merchant._goods)) {
          let vanished = 0;
          for (const g of offer.merchant._goods) {
            if (g.unique && !g.sold) { g.sold = true; vanished++; }
          }
          if (vanished > 0) {
            this._addMessage('  (As thou turnest away, she quietly packs the rare goods. They will not be offered twice.)');
          }
        }
        this._addMessage('Thou pass the elf without binding. The cage stays shut.');
        if (offer && offer.merchant) {
          offer.merchant.transmissionDelivered = false;
          offer.merchant._sellOnlyMode = true;
        }
        this._addMessage('  (She remains. Walk adjacent and press [g] to return — [b] re-shows her wares.)');
        return;
      }

      // v1.17: merchant sell-mode key handler.
      // v1.20.12: leave via any non-letter (Esc OR Space OR Enter OR
      // anything else not a-z). Browser-Esc capture in fullscreen
      // browser/itch.io was making Esc awkward — user reported having
      // to re-enter fullscreen after each cancel.
      if (this._pendingSellPrompt) {
        // Re-show the tray on [?] or invalid letter — solves the
        // "scrolled-off-log" problem.
        if (e.key === '?') {
          this._pendingSellPrompt.offeringLines.forEach(L => this._addMessage(L));
          return;
        }
        if (/^[a-z]$/.test(e.key)) {
          const idx = e.key.charCodeAt(0) - 97;
          if (this._pendingSellPrompt.indices.includes(idx)) {
            this._sellInventoryItem(idx);
            return;
          }
          this._addMessage('— "' + e.key + '" is not one of the offered letters. —');
          // Re-show the tray so the player can pick.
          this._pendingSellPrompt.offeringLines.forEach(L => this._addMessage(L));
          return;
        }
        // v1.21.1: ONLY Backspace/Escape leaves the sell tray. Other
        // non-letter keys (arrows, space, etc.) are swallowed so they
        // neither move the player nor accidentally close the tray.
        if (e.key !== 'Backspace' && e.key !== 'Escape') {
          return;
        }
        // Backspace/Escape leaves the tray.
        const merchant = this._pendingSellPrompt.merchant;
        this._pendingSellPrompt = null;
        this._clearMerchantButtons();
        this._resetLog();   // v1.20.31: restore normal log height
        this._addMessage('She returns thy goods. "When thou art ready."');
        if (merchant) {
          merchant.transmissionDelivered = false;
          merchant._sellOnlyMode = true;
          this._addMessage('  (Walk adjacent and press [g] or [s] to return.)');
        }
        return;
      }

      // ── v1.4: Pending take-off slot prompt (T key picks an equipped slot)
      if (this._pendingSlotPrompt) {
        // v1.20.17: Backspace preferred
        if (e.key === 'Backspace' || e.key === 'Escape') {
          this._pendingSlotPrompt = null;
          this._addMessage('— canceled —');
          return;
        }
        if (/^[a-z]$/.test(e.key)) {
          const idx = e.key.charCodeAt(0) - 97;
          if (idx >= 0 && idx < this._pendingSlotPrompt.slots.length) {
            this._resolveTakeOff(idx);
            this._pendingSlotPrompt = null;
          } else {
            this._addMessage('Not one of the offered letters. [Backspace] to leave.');
          }
        }
        return;
      }

      // ── Pending direction prompt (open/close door) ────────────────────
      if (this._pendingDirPrompt) {
        // v1.20.17: Backspace preferred
        if (e.key === 'Backspace' || e.key === 'Escape') {
          this._pendingDirPrompt = null;
          this._addMessage('— canceled —');
          return;
        }
        let dx = 0, dy = 0;
        switch (e.key) {
          case 'ArrowLeft': case 'h': dx = -1; break;
          case 'ArrowRight': case 'l': dx = 1; break;
          case 'ArrowUp': case 'k': dy = -1; break;
          case 'ArrowDown': case 'j': dy = 1; break;
          case 'y': dx = -1; dy = -1; break;
          case 'u': dx = 1; dy = -1; break;
          case 'b': dx = -1; dy = 1; break;
          case 'n': dx = 1; dy = 1; break;
          default: return;
        }
        const cb = this._pendingDirPrompt.callback;
        this._pendingDirPrompt = null;
        if (cb(dx, dy)) this._tickWorld();
        return;
      }

      let dx = 0, dy = 0, acted = false;
      switch (e.key) {
        // Movement: vim-keys + arrows; capital W/S/A/D removed because
        // those letters are now commands (W → wield, S → search). Use
        // arrow keys or hjkl for movement.
        case 'ArrowLeft':  case 'h': dx = -1; break;
        case 'ArrowRight': case 'l': dx = 1;  break;
        case 'ArrowUp':    case 'k': dy = -1; break;
        case 'ArrowDown':  case 'j': dy = 1;  break;
        case 'y': dx = -1; dy = -1; break;
        case 'u': dx = 1;  dy = -1; break;
        case 'b': dx = -1; dy = 1;  break;
        case 'n': dx = 1;  dy = 1;  break;
        case '.': case ' ': acted = true; break;  // wait

        // Items & inventory (v0.8.13 — Moria/Angband vocabulary)
        case 'g': case ',':  acted = this._pickUp(); break;
        case 'B':            this._reopenMerchantBuy(); return;   // v1.20.22 Buy re-show
        case 'i':            this._showInventory(); return;
        case 'e':            this._showEquipment(); return;
        case 'E':            acted = this._eat(); break;
        case 'q':            acted = this._quaff(); break;
        case 'r':            acted = this._read(); break;
        case 'w':            acted = this._wield(); break;
        case 'T':            acted = this._tunnel(); break;
        case 't':            acted = this._throw(); break;
        case 'a':            acted = this._aimWand(); break;   // v0.8.20 zap a wand
        case 'P':            acted = this._putOnRing(); break; // v0.8.20 put on ring
        case 'R':            acted = this._removeRing(); break;// v0.8.20 remove ring
        case 'A':            acted = this._applyTorch(); break;// v0.8.20 light torch
        case 'L':            this._look(); return;             // v0.8.20 look around
        case 'x':            this._examine(); return;          // v0.9.4 examine an item
        case 's':            acted = this._search(); break;
        case '#':            this._pray(); return;             // v1.21.21 pray (NetHack-style)
        case 'f':            this._fireOrLoad(); return;        // v1.19 fire/load missile
        case 'o':
          this._promptDirection('Open which direction?',
            (dx, dy) => this._openDoor(dx, dy));
          return;
        case 'c':
          this._promptDirection('Close which direction?',
            (dx, dy) => this._closeDoor(dx, dy));
          return;

        // World
        case '>':            this._tryDescend(); acted = true; break;
        case 'F5':           this._save(); return;
        case 'S':            this._beginNamedSave(); return;  // v0.9.1 named save
        case 'Escape': case 'Backspace':  this._confirmAbort(); return;

        // Help & meta
        case '?':            this.helpOverlay.show(); return;
        case 'M': case 'm':  global.MUSIC.shuffle(); return;
        case 'N':            if (global.SFX) global.SFX.toggleMuted(); return;

        default: return;
      }

      if (dx !== 0 || dy !== 0) {
        // v1.20.25: free_step (Voidkeel Ring) — if the player wears the
        // ring AND no hostile is adjacent BEFORE the move, an actual
        // step (position change, not an attack) costs no turn (the world
        // does not tick). This lets an unthreatened Rixlor cover ground
        // freely — effectively a double-move. Attacking, or moving while
        // a foe is adjacent, still costs a normal turn so it can't be
        // abused in a fight. Capped at one free step per real turn via
        // _freeStepUsed so it can't loop infinitely.
        const threatenedBefore = this._hostileAdjacent();
        const px0 = this.player.x, py0 = this.player.y;
        acted = this._tryMove(dx, dy);
        const actuallyMoved = (this.player.x !== px0 || this.player.y !== py0);
        if (acted && actuallyMoved && this.player._freeStep &&
            !threatenedBefore && !this._freeStepUsed) {
          // Free step: skip the world tick this once; re-arm on the
          // next turn-consuming action.
          this._freeStepUsed = true;
          this._addMessage('(The Voidkeel Ring quickens thy step — free move.)');
          this._computeVisibility();
          this._redrawMap();
          this._updateHud();
          return;
        }
      }
      if (acted) {
        this._freeStepUsed = false;   // a real turn passed; re-arm free step
        this._tickWorld();
      }
    }

    // v1.20.25: is any hostile (untamed, alive, non-merchant) entity
    // adjacent (8-way) to the player? Gates the free_step.
    _hostileAdjacent() {
      if (!Array.isArray(this.entities)) return false;
      for (const e of this.entities) {
        if (e.hp > 0 && !e.tame && !e.merchant &&
            Math.abs(e.x - this.player.x) <= 1 &&
            Math.abs(e.y - this.player.y) <= 1) {
          return true;
        }
      }
      return false;
    }

    _tryMove(dx, dy) {
      const nx = this.player.x + dx;
      const ny = this.player.y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) return false;
      const dest = this.map.grid[ny][nx];
      if (dest === '#') return false;
      if (dest === '+') {
        this._addMessage('A closed door bars thy way. (Press o, then a direction.)');
        return false;  // turn does NOT pass
      }
      // Attack if enemy in target. v1.13: merchants and tame pets are
      // NOT attackable on bump — bumping into one just blocks movement.
      const enemy = this.entities.find(e => e.hp > 0 && e.x === nx && e.y === ny);
      if (enemy) {
        if (enemy.merchant) {
          this._addMessage('The elf-merchant steps aside; thou canst not pass through her.');
          return;
        }
        if (enemy.tame) {
          // v1.20.12: SWAP positions with the blocking pet so Rixlor
          // is never stuck. User had to quit a run because a pet
          // had cornered him in an aftermath scene. Pets don't lose a
          // turn from the swap.
          this._addMessage('Thy ' + enemy.name + ' moves aside for thee.');
          enemy.x = this.player.x;
          enemy.y = this.player.y;
          this.player.x = nx;
          this.player.y = ny;
          return true;
        }
        let dmg = Math.max(1, this.player.atk + Math.floor(Math.random() * 3) - 1);
        // v1.20.21: Deepforge Axe (vorpal_earth) — bonus vs earth/stone
        // creatures (cave grubs, lichen stalkers, stone horrors).
        const EARTH_KINDS = ['cave_grub', 'lichen_stalker', 'stone_lurker', 'grub', 'rockworm'];
        if (this.player._vorpalEarth &&
            (EARTH_KINDS.includes(enemy.kind) || (enemy.horror && enemy.horror.indexOf('earth') >= 0))) {
          const bonus = 4 + Math.floor(Math.random() * 4);
          dmg += bonus;
          this._addMessage('  (The Deepforge Axe bites earth-flesh! +' + bonus + ')');
        }
        // v1.20.21: Pyrelord Gauntlets (fire_touch) — small fire bonus
        // on every strike.
        if (this.player._fireTouch) {
          const fire = 2 + Math.floor(Math.random() * 3);
          dmg += fire;
          this._addMessage('  (Pyrelord fire kindles on the blow! +' + fire + ')');
        }
        enemy.hp -= dmg;
        this._addMessage('Rixlor strikes the ' + enemy.name + ' for ' + dmg + '.');
        this._popTileFloat(enemy.x, enemy.y, '-' + dmg, '#ffe490');
        // v1.7: surface horror behaviors carry forward from the
        // BattleScene v1.5 bestiary. Glass Reflective mirrors half the
        // damage back to the attacker (still-living case); Cinder-Husk
        // explodes on death (handled below). Funeral Shoal morale immunity
        // is already implicit since we don't run morale checks here in MinesScene.
        if (enemy.hp > 0 && enemy.horror === 'glass_reflective') {
          const mirror = Math.max(1, Math.floor(dmg * 0.5));
          this.player.hp = Math.max(0, this.player.hp - mirror);
          this._addMessage('  (Thy reflection returns the blow. -' + mirror + ' HP)');
          if (this.player.hp <= 0) return this._gameOver('mirrored');
        }
        if (enemy.hp <= 0) {
          this._addMessage('The ' + enemy.name + ' falls.');
          this.player.xp += enemy.kind === 'listener' ? 50 : 5;
          this.player.score += enemy.kind === 'listener' ? 500 : 25;
          this.player.kills += 1;
          this.corpses.push({ x: enemy.x, y: enemy.y, kind: enemy.kind });
          // v1.7: Cinder-Husk death-explosion. Splash 4-7 to player if adjacent.
          if (enemy.horror === 'cinder_husk') {
            this._addMessage('  (The husk\'s last ember bursts.)');
            const adj = Math.abs(enemy.x - this.player.x) + Math.abs(enemy.y - this.player.y) <= 1;
            if (adj) {
              const splash = 4 + Math.floor(Math.random() * 4);
              this.player.hp = Math.max(0, this.player.hp - splash);
              this._addMessage('  Thou art scorched for ' + splash + '. (HP ' + this.player.hp + '/' + this.player.maxhp + ')');
              if (this.player.hp <= 0) return this._gameOver('cinder');
            }
            // Also damage any other adjacent entities.
            this.entities.forEach(e2 => {
              if (e2 === enemy || e2.hp <= 0) return;
              if (Math.abs(e2.x - enemy.x) <= 1 && Math.abs(e2.y - enemy.y) <= 1) {
                e2.hp -= 4 + Math.floor(Math.random() * 4);
                if (e2.hp <= 0) {
                  this._addMessage('  The blast also takes the ' + e2.name + '.');
                  this.corpses.push({ x: e2.x, y: e2.y, kind: e2.kind });
                }
              }
            });
          }
          // v0.8.19: feed the persistent cross-genre core. A kill awards
          // Renown (the shared currency every genre feeds), which can
          // promote Rixlor's rank and eventually grant the elite mantle.
          if (global.RIXLOR) {
            const res = global.RIXLOR.gainFromKill(enemy.kind);
            this._announceRenown(res);
          }
          // Whetstone engrave (orc trainees and kobolds get generic-faction
          // marks; the Listener gets its proper name)
          if (enemy.kind === 'listener') {
            global.WHETSTONE.add('rixlor', 'witnessed');  // marker
            this._addMessage('The Listener is silenced. Bargrivyek notes this.');
          }
          // Level-up check
          if (this.player.xp >= this.player.level * 20) {
            this.player.level += 1;
            this.player.maxhp += 3;
            this.player.hp = this.player.maxhp;
            this.player.atk += 1;
            this._popTileFloat(this.player.x, this.player.y, 'LVL ' + this.player.level + '!', '#88f0c8');
            this._addMessage('Rixlor advanceth in skill (lvl ' + this.player.level + ').');
          }
        }
        return true;
      }
      // Move
      this.player.x = nx;
      this.player.y = ny;
      return true;
    }

    // v1.12: pet AI. Follows Rixlor at follow-distance; attacks any
    // adjacent hostile entity each turn. Pet kills attribute XP/Renown
    // to Rixlor (the pet is an extension of his force).
    //
    // v1.13: pet breeding. After moving, if this pet is adjacent to
    // ANOTHER tame pet of the same species (its mate), and conditions
    // permit, spawn an offspring on a free adjacent tile. NetHack-style
    // — rare, comedic, but real. Cougar-cubs guarding the fortress.
    _petTurn(pet) {
      // Step 1: find adjacent hostile target.
      // v1.20.12: NEVER target merchants. User explicitly: "pets
      // should not regard merchants as Rixlor's enemy ever." This
      // includes the post-purchase _merchant_gone glyph just in case.
      const adjacent = this.entities.find(e =>
        e !== pet && e.hp > 0 && !e.tame &&
        !e.merchant && e.kind !== '_merchant_gone' &&
        Math.abs(e.x - pet.x) + Math.abs(e.y - pet.y) === 1);
      if (adjacent) {
        // Attack — slightly weaker than Rixlor's solo attacks.
        const dmg = Math.max(1, pet.atk + Math.floor(Math.random() * 2));
        adjacent.hp -= dmg;
        this._addMessage('Thy ' + pet.name + ' bites the ' + adjacent.name + ' for ' + dmg + '.');
        if (adjacent.hp <= 0) {
          this._addMessage('  The ' + adjacent.name + ' falls to thy companion.');
          this.player.xp += 3;             // pets give slightly less XP than solo kills
          this.player.score += 15;
          this.player.kills += 1;          // counts on Rixlor's tally
          this.corpses.push({ x: adjacent.x, y: adjacent.y, kind: adjacent.kind });
          if (global.RIXLOR) {
            const res = global.RIXLOR.gainFromKill(adjacent.kind);
            this._announceRenown(res);
          }
          // v1.19: pet also gains its own xp; level-up cascade matches
          // the BattleScene formula (100xp/level, +2 maxhp, +1 atk per
          // even level).
          pet.xp = (pet.xp || 0) + 20 + Math.floor(Math.random() * 10);
          while (pet.xp >= 100) {
            pet.xp -= 100;
            pet.level = (pet.level || 1) + 1;
            pet.maxhp += 2;
            pet.hp = Math.min(pet.maxhp, pet.hp + 2);
            if (pet.level % 2 === 0) pet.atk += 1;
            this._addMessage('  ✦ Thy ' + pet.name + ' rises to level ' + pet.level + '.');
          }
        }
        return;
      }
      // Step 2: move toward Rixlor if too far, OR toward nearest hostile
      // if Rixlor is close enough.
      const distToPlayer = Math.abs(pet.x - this.player.x) + Math.abs(pet.y - this.player.y);
      let targetX, targetY;
      if (distToPlayer > (pet._followDist || 2)) {
        // Follow Rixlor.
        targetX = this.player.x;
        targetY = this.player.y;
      } else {
        // Find nearest hostile in visible range.
        // v1.20.12: NEVER seek merchants.
        let nearest = null, bestD = 999;
        for (const f of this.entities) {
          if (f === pet || f.hp <= 0 || f.tame || f.merchant || f.kind === '_merchant_gone') continue;
          const d = Math.abs(f.x - pet.x) + Math.abs(f.y - pet.y);
          if (d < bestD) { bestD = d; nearest = f; }
        }
        if (nearest && bestD < 8) {
          targetX = nearest.x;
          targetY = nearest.y;
        } else {
          targetX = this.player.x;
          targetY = this.player.y;
        }
      }
      // Move one step toward target.
      const dx = Math.sign(targetX - pet.x);
      const dy = Math.sign(targetY - pet.y);
      const nx = pet.x + dx, ny = pet.y + dy;
      const dest = this.map.grid[ny] && this.map.grid[ny][nx];
      if ((dest === '.' || dest === "'") &&
          !this.entities.some(e2 => e2 !== pet && e2.hp > 0 && e2.x === nx && e2.y === ny) &&
          !(this.player.x === nx && this.player.y === ny)) {
        pet.x = nx;
        pet.y = ny;
      }
      // v1.13: pet breeding. If this pet is adjacent to another tame
      // pet of the same kind, roll for breeding. Conditions: both at
      // full or near-full HP, fewer than 2 same-kind pets already,
      // and a free adjacent floor tile. Rate ~3% per such turn.
      // Both parents need to be tame and adult (we use _bredAt cooldown
      // to prevent every-turn baby spam).
      if (!pet._bredAt) pet._bredAt = -999;
      const cooldown = (this.player.turn || 0) - pet._bredAt;
      if (cooldown < 30) return;
      const mate = this.entities.find(e =>
        e !== pet && e.tame && e.kind === pet.kind && e.hp > e.maxhp * 0.7 &&
        Math.abs(e.x - pet.x) + Math.abs(e.y - pet.y) === 1 &&
        (((this.player.turn || 0) - (e._bredAt || -999)) >= 30));
      if (!mate) return;
      // Count existing same-kind tame pets.
      const sameKindCount = this.entities.filter(e =>
        e.tame && e.kind === pet.kind && e.hp > 0).length;
      if (sameKindCount >= 4) return;   // cap at 4 to keep things sane
      if (Math.random() >= 0.03) return;
      // Find a free adjacent tile for the offspring.
      const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
      let placed = false;
      for (const [ddx, ddy] of dirs) {
        const ox = pet.x + ddx, oy = pet.y + ddy;
        const cell = this.map.grid[oy] && this.map.grid[oy][ox];
        if (cell !== '.' && cell !== "'") continue;
        if (this.entities.some(e2 => e2.x === ox && e2.y === oy)) continue;
        if (this.player.x === ox && this.player.y === oy) continue;
        // Offspring: half HP/atk of parent, tame from birth.
        const parentEg = G[pet.kind];
        this.entities.push({
          x: ox, y: oy,
          kind: pet.kind,
          name: 'young ' + (parentEg ? parentEg.name || pet.kind : pet.kind),
          hp: Math.floor(pet.maxhp / 2), maxhp: Math.floor(pet.maxhp / 2),
          atk: Math.max(1, Math.floor((pet.atk || 4) / 2)),
          tame: true,
          _followDist: 2
        });
        this._addMessage('★ Two of thy ' + pet.kind + ' companions hath bred. A young one joins thy fold!');
        pet._bredAt = this.player.turn || 0;
        mate._bredAt = this.player.turn || 0;
        placed = true;
        break;
      }
    }

    _enemyTurn() {
      for (const e of this.entities) {
        if (e.hp <= 0) continue;
        // v0.8.20: frost-slowed foes lose this turn.
        if (e.slowed && e.slowed > 0) {
          e.slowed -= 1;
          continue;
        }
        // v1.12: pet behavior. Tame entities skip the hostile-AI path
        // entirely and run a follow-and-defend routine instead.
        if (e.tame) {
          this._petTurn(e);
          continue;
        }
        // v1.16: merchants are STATIC non-combatants. They never move,
        // never attack, never approach. The hostile AI path would have
        // them charge Rixlor — explicitly skip it here. The only way a
        // merchant changes state is via greet (g key) or charm (throw
        // tripe at them) — neither runs through _enemyTurn.
        if (e.merchant) continue;
        // Skip turns if not visible to player (cheap AI)
        const k = e.x + ',' + e.y;
        if (!this.visible.has(k)) continue;
        // v1.12: distracted (just-tripe-fed) enemies lose this turn.
        if (e._distracted && e._distracted > 0) {
          e._distracted -= 1;
          continue;
        }
        // Listener doesn't approach; it sits and watches
        if (e.kind === 'listener') {
          if (this.player.turn % 8 === 0) {
            this._addMessage('The Listener turns its head slightly toward thee.');
          }
          continue;
        }
        // Approach player
        const dx = Math.sign(this.player.x - e.x);
        const dy = Math.sign(this.player.y - e.y);
        // If adjacent, attack
        if (Math.abs(this.player.x - e.x) + Math.abs(this.player.y - e.y) === 1) {
          // v0.8.20: an active ward (from a warding-scroll) turns the next
          // blow that would land, then is spent.
          if (this.ward) {
            this.ward = false;
            this._addMessage('The warding-runes flare — the ' + e.name + '\'s blow turns aside!');
            if (global.SFX) global.SFX.clash();
            continue;
          }
          let dmg = Math.max(1, e.atk + Math.floor(Math.random() * 3) - 1 - this.player.def);
          // v1.34: Salt-Breath intrinsic reduces water/Mire/Vael creature damage by 30%.
          if (global.RIXLOR && global.RIXLOR.hasIntrinsic && global.RIXLOR.hasIntrinsic('salt_breath') &&
              (this.biome === 'vael' || this.biome === 'mire' || e.kind === 'murmurer' || e.kind === 'shoal' || e.kind === 'listener_tide')) {
            dmg = Math.max(1, Math.round(dmg * 0.7));
          }
          this.player.hp = Math.max(0, this.player.hp - dmg);
          this._addMessage('The ' + e.name + ' strikes Rixlor for ' + dmg + '.');
          if (this._popTileFloat) this._popTileFloat(this.player.x, this.player.y, '-' + dmg, '#ff6868');
          // v1.34: Last Ember intrinsic flares once per level if Rixlor drops <= 25% HP.
          if (!this._lastEmberLevelFired && this.player.hp > 0 &&
              this.player.hp <= Math.ceil(this.player.maxhp * 0.25) &&
              global.RIXLOR && global.RIXLOR.hasIntrinsic && global.RIXLOR.hasIntrinsic('last_ember')) {
            this._lastEmberLevelFired = true;
            this._addMessage('✦ Last Ember flares from thy veins — adjacent foes are scorched!');
            this.entities.forEach(en => {
              if (en.hp > 0 && !en.tame && !en.merchant &&
                  Math.abs(en.x - this.player.x) <= 1 && Math.abs(en.y - this.player.y) <= 1) {
                const sp = 6;
                en.hp -= sp;
                if (this._popTileFloat) this._popTileFloat(en.x, en.y, 'EMBER -' + sp, '#fa8c4c');
                if (en.hp <= 0) {
                  this._addMessage('  The ' + en.name + ' burns to ash.');
                  this.player.kills += 1;
                  this.player.score += 25;
                  this.corpses.push({ x: en.x, y: en.y, kind: en.kind });
                }
              }
            });
          }
          // v0.8.14: kobolds carry envenomed blades — chance to poison
          if (e.kind === 'kobold' && Math.random() < 0.30) {
            this.player.poison += 8;
            this._addMessage('The kobold\'s blade was venomed! Thou art poisoned.');
            if (global.SFX) global.SFX.break_();
          }
          if (this.player.hp === 0) return this._gameOver('killed');
          continue;
        }
        // Try to move toward player (floor or open door)
        const nx = e.x + dx, ny = e.y + dy;
        const dest = this.map.grid[ny] && this.map.grid[ny][nx];
        if ((dest === '.' || dest === "'") &&
            !this.entities.some(o => o !== e && o.hp > 0 && o.x === nx && o.y === ny) &&
            !(this.player.x === nx && this.player.y === ny)) {
          e.x = nx; e.y = ny;
        }
      }
    }

    // ─── Items & inventory ────────────────────────────────────────────────
    // v0.8.13: full Moria/Angband-style inventory & action vocabulary.
    // _pickUp puts items into this.inventory (capped at INV_CAP).
    // _eat, _quaff, _read, _wield, _takeOff, _throw all consume or use
    // items from inventory by letter (a-h).

    _pickUp() {
      // v1.16: 'g' overload. If an elf-merchant is in an adjacent tile
      // and Rixlor hasn't yet greeted them, [g] greets them.
      // v1.17: merchant-context now takes PRIORITY over pickup, even
      // when standing on an item. Function overloading: merchant
      // interactions outrank get/search until disengaged. The item
      // waits on the floor; the player can return for it after.
      // v1.17.1: if the merchant was already greeted AND the player
      // declined the pet, route [g] to sell-mode directly so the
      // pet pitch doesn't replay.
      // v1.20.12: also re-engage if transmissionDelivered=true AND
      // _sellOnlyMode — the user reported being locked out of merchants
      // after one accidental walk-away. Per-greet-scene semantics:
      // walking back + pressing [g] should always reopen the sell tray.
      const merchant = this.entities.find(e =>
        e.merchant && e.hp > 0 &&
        (!e.transmissionDelivered || e._sellOnlyMode) &&
        Math.abs(e.x - this.player.x) <= 1 && Math.abs(e.y - this.player.y) <= 1);
      if (merchant) {
        merchant.transmissionDelivered = true;
        if (merchant._sellOnlyMode) {
          this._openMerchantSellMode(merchant);
        } else {
          this._offerMerchantPet(merchant);
        }
        return false;   // greet doesn't consume a turn
      }
      // v1.17.2: easter-egg — greet a charmed ex-merchant for the
      // friend-discount sale. She remembers being a merchant and offers
      // her tray at 1cp per piece "for thee."
      const exMerchant = this.entities.find(e =>
        e.tame && e._charmedMerchant && e.hp > 0 &&
        Math.abs(e.x - this.player.x) <= 1 && Math.abs(e.y - this.player.y) <= 1);
      if (exMerchant) {
        this._offerCharmedDiscount(exMerchant);
        return false;   // doesn't consume a turn
      }
      const it = this.items.find(i => i.x === this.player.x && i.y === this.player.y);
      if (!it) {
        this._addMessage('Nothing to take here.');
        return false;  // does NOT consume a turn
      }
      // v1.14: COINS go straight to MONEY; never enter inventory.
      if (it.kind === 'coin_pile') {
        const cp = it.coinCp || 0;
        if (global.MONEY) global.MONEY.gain({ cp });
        // Display as the most-natural denomination.
        let display;
        if (cp >= 100)      display = (cp / 100).toFixed(1) + ' gp';
        else if (cp >= 10)  display = (cp / 10).toFixed(1) + ' sp';
        else                display = cp + ' cp';
        // v1.15: if Takalu's omen is in effect, hint that her riddle
        // came true here.
        const omenTag = (global.RIXLOR && global.RIXLOR.takaluOmen) ?
          '  (Takalu\'s omen sweetens it.)' : '';
        this._addMessage('Rixlor pockets the coin pile. (+' + display + ')' + omenTag);
        this.items = this.items.filter(i => i !== it);
        if (global.SFX) global.SFX.click && global.SFX.click();
        return true;
      }
      // v1.14: GEMS also go straight to MONEY (their value is locked
      // in at spawn time). Future v1.15+: keep gems as inventory items
      // and let player sell them to merchants for variable rates.
      if (it.kind === 'gem') {
        const cp = it.gemCp || 0;
        const name = it.gemName || 'gem';
        if (global.MONEY) global.MONEY.gain({ cp });
        const omenTag = (global.RIXLOR && global.RIXLOR.takaluOmen) ?
          '  (Takalu\'s omen lit it.)' : '';
        this._addMessage('★ Rixlor finds a ' + name + '. (' + (cp / 100).toFixed(1) + ' gp value, added to purse)' + omenTag);
        this.items = this.items.filter(i => i !== it);
        if (global.SFX) global.SFX.click && global.SFX.click();
        return true;
      }
      const def = G[it.kind];
      // Whetstone fragments apply immediately on pickup (don't take a slot)
      if (def && def.slot === 'use_immediate') {
        if (def.atk_perm) {
          this.player.atk += def.atk_perm;
          this._addMessage('Rixlor presses the ' + def.name + ' to his blade. (+' + def.atk_perm + ' ATK)');
        }
        this.items = this.items.filter(i => i !== it);
        return true;
      }
      // v1.4: stack-aware add. Refuses only if the pack is genuinely full
      // (would need a new slot AND no existing stack accepts this kind).
      const added = this._addToInventory(it.kind);
      if (!added) {
        this._addMessage('Thy pack is full (' + INV_CAP + ' stacks).');
        return false;
      }
      // Index of where it ended up (for the letter hint)
      const placedIdx = this.inventory.findIndex(s => s.kind === it.kind);
      const letter = placedIdx >= 0 ? String.fromCharCode(97 + placedIdx) : '?';
      this._addMessage('Rixlor pockets ' + def.name + '. [' + letter + ']');
      this.items = this.items.filter(i => i !== it);
      return true;
    }

    _eat() {
      // Priority 1: if a corpse lies under thee, prompt to eat it.
      const corpseHere = this.corpses.find(c =>
        c.x === this.player.x && c.y === this.player.y);
      if (corpseHere) {
        this._addMessage('Thou rendest meat from the corpse. (+30 hunger, -1 HP)');
        this.player.hunger = Math.min(100, this.player.hunger + 30);
        this.player.hp = Math.max(1, this.player.hp - 1);  // never kill via this
        this.corpses = this.corpses.filter(c => c !== corpseHere);
        if (global.SFX) global.SFX.break_();
        // Eating raw orc-flesh carries a small poison risk (rotten meat)
        if (Math.random() < 0.20) {
          this.player.poison += 6;
          this._addMessage('The meat was foul. Poison seeps into thee.');
        }
        // v1.10: intrinsics from species. NetHack-style — each species
        // grants a permanent ability that matters in BattleScene later.
        // Only granted on FIRST eating; repeat-eating is just food.
        this._maybeGrantIntrinsicFromCorpse(corpseHere.kind);
        return true;
      }
      // Priority 2: prompt for an EATABLE item (food glyph , — has hunger
      // OR is a medical herb with cure_poison/hp). Potions are quaffed (q),
      // not eaten, matching Umoria's , vs ! distinction.
      const edibles = this._invByPredicate(it => {
        const def = G[it.kind];
        if (!def || def.slot !== 'consumable') return false;
        // Eat the ',' foods AND the tripe ration ('%' glyph). Tripe is
        // still throwable (t) to tame creatures, but Rixlor can also just
        // eat it — inferior, variable satiety (11 + 1d8), handled in
        // _applyConsumable.
        return def.ch === ',' || it.kind === 'tripe_ration';
      });
      if (edibles.length === 0) {
        this._addMessage('Thou hast nothing to eat, and no corpse lieth under thee.');
        return false;
      }
      this._promptItem('Eat which?', edibles, (idx) => {
        this._applyConsumable(idx, 'eats');
        this._tickWorld();
      });
      return false;  // turn passes inside the callback
    }

    // v1.10: species → intrinsic mapping. First-time eating grants the
    // ability. The intrinsic is persistent (RIXLOR.intrinsics, serialized
    // across saves) and queried by BattleScene + MinesScene to modify
    // combat behavior.
    _maybeGrantIntrinsicFromCorpse(kind) {
      if (!global.RIXLOR || !kind) return;
      const INTRINSIC_TABLE = {
        murmurer: {
          id: 'salt_breath', name: 'Salt-Breath', kind: 'defense',
          source: 'murmurer',
          desc: '+20% resist to water/cold tactics; reverses first water tactic per battle'
        },
        reflective: {
          id: 'mirror_skin', name: 'Mirror-Skin', kind: 'defense',
          source: 'reflective',
          desc: '10% chance per battle hit to reflect half damage to attacker'
        },
        shoal: {
          id: 'tide_memory', name: 'Tide-Memory', kind: 'utility',
          source: 'shoal',
          desc: '+1 TP per turn in tactical battles'
        },
        husk: {
          id: 'last_ember', name: 'Last Ember', kind: 'offense',
          source: 'husk',
          desc: 'On Rixlor\'s death, splash 6 damage to all adjacent enemies'
        },
        listener: {
          id: 'heard_truth', name: 'Heard-Truth', kind: 'offense',
          source: 'listener',
          desc: '+2 ATK against any tactician-class enemy'
        }
        // orc / kobold deliberately omitted — eating kin emits taboo
        // message, but no intrinsic gained.
      };
      // Taboo: eating an orc-trainee. Bargrivyek notices.
      if (kind === 'orc') {
        this._addMessage('Thou hast eaten of thy kin. Bargrivyek marks it. Thy renown is dimmed.');
        if (global.RIXLOR && global.RIXLOR.renown !== undefined) {
          global.RIXLOR.renown = Math.max(0, global.RIXLOR.renown - 5);
        }
        return;
      }
      if (kind === 'kobold') {
        this._addMessage('The kobold-flesh is sour. Thy stomach reels but nothing else.');
        return;
      }
      const intr = INTRINSIC_TABLE[kind];
      if (!intr) return;
      if (global.RIXLOR.hasIntrinsic(intr.id)) {
        this._addMessage('Thou hast already taken what this flesh can give.');
        return;
      }
      const gained = global.RIXLOR.gainIntrinsic(intr);
      if (gained) {
        this._addMessage('★ Thou hast taken the intrinsic ' + intr.name + '.');
        this._addMessage('  ' + intr.desc);
      }
    }

    _quaff() {
      // Quaffable = potion glyph ! consumables (has hp and/or cure_poison)
      const flasks = this._invByPredicate(it => {
        const def = G[it.kind];
        return def && def.ch === '!' && def.slot === 'consumable';
      });
      if (flasks.length === 0) {
        this._addMessage('Thou hast nothing to drink.');
        return false;
      }
      this._promptItem('Quaff which?', flasks, (idx) => {
        this._applyConsumable(idx, 'drinks');
        if (global.SFX) global.SFX.water();
        this._tickWorld();
      });
      return false;
    }

    // Shared: apply a consumable's hp / hunger / cure_poison effects, then
    // remove ONE instance from inventory (stack count -1; splice on empty).
    _applyConsumable(idx, verb) {
      const it = this.inventory[idx];
      const def = G[it.kind];
      const parts = [];
      if (def.hunger) {
        // v1.20.22: tripe ration is inferior + variable food — the user
        // wants 11 + 1d8 (12-19) instead of a flat 15. Other foods keep
        // their flat hunger value.
        let gain = def.hunger;
        if (it.kind === 'tripe_ration') {
          gain = 11 + (1 + Math.floor(Math.random() * 8));
        }
        this.player.hunger = Math.min(100, this.player.hunger + gain);
        parts.push('+' + gain + ' hunger');
      }
      if (def.hp) {
        const healed = Math.min(def.hp, this.player.maxhp - this.player.hp);
        this.player.hp = Math.min(this.player.maxhp, this.player.hp + def.hp);
        parts.push('+' + healed + ' HP');
        if (global.SFX) global.SFX.click();
      }
      if (def.cure_poison && this.player.poison > 0) {
        this.player.poison = 0;
        parts.push('poison cured');
      } else if (def.cure_poison) {
        parts.push('no poison to cure');
      }
      const suffix = parts.length ? ' (' + parts.join(', ') + ')' : '';
      this._addMessage('Rixlor ' + verb + ' ' + def.name + '.' + suffix);
      this._consumeOne(idx);
    }

    _read() {
      const scrolls = this._invByPredicate(it => {
        const def = G[it.kind];
        return def && def.slot === 'scroll';
      });
      if (scrolls.length === 0) {
        this._addMessage('Thou hast no scroll to read.');
        return false;
      }
      this._promptItem('Read which?', scrolls, (idx) => {
        const it = this.inventory[idx];
        const def = G[it.kind];
        if (def.reveal) {
          // Reveal the entire level on the map
          for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
              this.seen.add(x + ',' + y);
            }
          }
          this._addMessage('The runes burn briefly. The level is revealed unto thee.');
        }
        if (def.ward) {
          // v0.8.20: warding-scroll sets a one-time shield.
          this.ward = true;
          this._addMessage('Runes of Hands-On-The-Wall settle over thee. The next blow will turn.');
        }
        if (def.recall) {
          // v1.34 fix: scroll_recall was defined & spawned, never wired!
          // Gently folds Rixlor to an open cell beside the level's stairs / beacon.
          let dest = null;
          if (this.stairs) {
            const offsets = [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
            for (const [ox, oy] of offsets) {
              const tx = this.stairs.x + ox, ty = this.stairs.y + oy;
              const cell = this.map && this.map.grid && this.map.grid[ty] && this.map.grid[ty][tx];
              if ((cell === '.' || cell === "'" || cell === '>') &&
                  !this.entities.some(e => e.hp > 0 && e.x === tx && e.y === ty)) {
                dest = { x: tx, y: ty };
                break;
              }
            }
          }
          if (dest) {
            this.player.x = dest.x;
            this.player.y = dest.y;
            this._computeVisibility && this._computeVisibility();
            if (this._popTileFloat) this._popTileFloat(dest.x, dest.y, 'RECALL!', '#a8f0c0');
            this._addMessage('Folding-script ink flares — space folds and sets thee beside the ' +
              (this.surface ? 'beacon.' : 'staircase.'));
          } else {
            this._addMessage('The recall-scroll flickers, finding no clearer threshold.');
          }
        }
        this._consumeOne(idx);
        if (global.SFX) global.SFX.click();
        this._redrawMap();
        this._tickWorld();
      });
      return false;
    }

    _wield() {
      // v1.4: 'w' is wear/wield for ANY equippable kind — weapons, armor,
      // helmets, gauntlets, greaves, boots, sleeves, cloaks, belts, shields,
      // rings, amulets, bracelets, wands, lights. The destination slot is
      // resolved from the item's def.slot via SLOT_OF.
      const wearables = this._invByPredicate(it => {
        const def = G[it.kind];
        // v1.21.7: also accept items whose slot is a WEAR-slot name
        // directly (the unique tunneling items: wield/body/neck/wrist/
        // finger). Previously these were filtered out of the equip menu
        // entirely — fixing _resolveWearSlot wasn't enough because they
        // never even appeared here to be selected.
        const ALIAS = { wield: 1, body: 1, neck: 1, wrist: 1, finger: 1 };
        return def && (SLOT_OF[def.slot] !== undefined || ALIAS[def.slot]);
      });
      if (wearables.length === 0) {
        this._addMessage('Thou hast nothing to wear or wield.');
        return false;
      }
      this._promptItem('Wear / wield which?', wearables, (idx) => {
        const def = G[this.inventory[idx].kind];
        // Remove the equipped-stats of the slot we're about to occupy.
        const targetSlot = this._resolveWearSlot(def.slot);
        if (!targetSlot) {
          this._addMessage('There is no slot for that on thy person.');
          return;
        }
        // v1.18.2: _equipFromInventory now deducts prior stats internally.
        // The block that used to do it here would have double-deducted.
        const newSlot = this._equipFromInventory(idx);
        if (!newSlot) { this._tickWorld(); return; }   // swap-failed, _equip already messaged
        // Apply new equipment's stats (v1.34: includes def.maxhp alongside def.hp & def.max_hp_bonus).
        if (def.atk) this.player.atk += def.atk;
        if (def.def) this.player.def += def.def;
        const hpBoost = (def.hp || 0) + (def.maxhp || 0);
        if (hpBoost > 0) {
          this.player.maxhp += hpBoost;
          this.player.hp = Math.min(this.player.hp + hpBoost, this.player.maxhp);
        }
        // v1.20.25: rains_relic — the desc promises "+1 ATK in storm
        // biomes." The base atk:1 above is granted unconditionally by
        // the slot; here we ADD a second +1 only when worn in a storm
        // biome (Vael's storm-coast, Mire's tide). So it's +2 ATK in a
        // storm, +1 elsewhere — the relic "hums when storms gather."
        if (def.kind === 'rains_relic' || this.inventory[idx] && this.inventory[idx].kind === 'rains_relic') {
          const stormBiomes = { vael: true, mire: true };
          if (stormBiomes[this.biome]) {
            this.player.atk += 1;
            this.player._rainsRelicStormBonus = true;
            this._addMessage('The rains-relic hums — the storm lends thee strength. (+1 ATK)');
          }
        }
        // v1.20.21: wire the tunneling-only unique-item special abilities
        // that were defined but never applied.
        if (def.max_hp_bonus) {
          this.player.maxhp += def.max_hp_bonus;
          this.player.hp = Math.min(this.player.hp + def.max_hp_bonus, this.player.maxhp);
        }
        if (def.ignore_poison) this.player._ignorePoison = true;
        if (def.far_sight) this.player._farSight = true;
        if (def.fire_touch) this.player._fireTouch = true;
        if (def.vorpal_earth) this.player._vorpalEarth = true;
        if (def.free_step) this.player._freeStep = true;
        const verb = (def.slot === 'weapon' || def.slot === 'wand') ? 'wields'
                   : (def.slot === 'light') ? 'lifts'
                   : 'dons';
        const bonus = [];
        if (def.atk) bonus.push('+' + def.atk + ' ATK');
        if (def.def) bonus.push('+' + def.def + ' DEF');
        const totalHp = (def.hp || 0) + (def.maxhp || 0) + (def.max_hp_bonus || 0);
        if (totalHp) bonus.push('+' + totalHp + ' HP');
        this._addMessage('Rixlor ' + verb + ' ' + def.name +
          ' (' + SLOT_LABEL[newSlot] + ')' +
          (bonus.length ? ' [' + bonus.join(', ') + ']' : '') + '.');
        if (def.slot === 'light') this.litTorch = true;
        if (global.SFX) global.SFX[def.slot === 'weapon' ? 'clash' : 'click']();
        this._tickWorld();
      }, { showSlotDeltas: true });
      return false;
    }

    _takeOff() {
      // v1.4: list every occupied wear-slot.
      const occupied = WEAR_SLOTS.filter(s => this.equipment[s]);
      if (occupied.length === 0) {
        this._addMessage('Thou wearest and wieldest nothing.');
        return false;
      }
      // Build a letter-prompt over the occupied slots (a/b/c…).
      this._pendingSlotPrompt = { slots: occupied };
      const labelLines = occupied.map((slot, i) => {
        const def = G[this.equipment[slot].kind];
        const letter = String.fromCharCode(97 + i);
        return letter + ') ' + (def ? def.name : this.equipment[slot].kind) + ' [' + SLOT_LABEL[slot] + ']';
      });
      this._addMessage('Take off which?  ' + labelLines.join(', ') + '  ([Backspace] to cancel)');
      return false;
    }

    // v1.20.17: drop an item from inventory. Letter-prompt over the
    // current pack; selected item drops onto the player's tile (added
    // to this.items at the player's position). Re-pickup is via [,].
    _dropFromInventory() {
      if (!this.inventory || this.inventory.length === 0) {
        this._addMessage('Thy pack is empty; naught to drop.');
        return false;
      }
      const indices = this.inventory.map((_, i) => i);
      this._pendingPrompt = {
        indices: indices,
        callback: (idx) => this._resolveDropItem(idx)
      };
      const labelLines = this.inventory.map((it, i) => {
        const def = G[it.kind];
        const letter = String.fromCharCode(97 + i);
        return letter + ') ' + (def ? def.name : it.kind);
      });
      this._addMessage('Drop which?  ' + labelLines.join(', ') + '  ([Backspace] to cancel)');
      return false;
    }

    _resolveDropItem(idx) {
      const it = this.inventory[idx];
      if (!it) return;
      const def = G[it.kind];
      // Drop ONE instance (decrement count if stackable, else splice).
      if (it.count && it.count > 1) {
        it.count -= 1;
      } else if (it.charges !== undefined && it.charges > 0) {
        // Wand-style: drop the entire entry (charges go with it).
        this.inventory.splice(idx, 1);
      } else {
        this.inventory.splice(idx, 1);
      }
      // Place a fresh item on the player's tile.
      const x = this.player.x, y = this.player.y;
      this.items.push({ x, y, kind: it.kind });
      this._addMessage('Thou dost drop the ' + (def ? def.name : it.kind) + '.');
    }

    // Helper for _takeOff key-handling — defers to _onKey routing.
    _resolveTakeOff(slotIdx) {
      const slots = this._pendingSlotPrompt && this._pendingSlotPrompt.slots;
      if (!slots || !slots[slotIdx]) return;
      const slot = slots[slotIdx];
      const eq = this.equipment[slot];
      if (!eq) return;
      const def = G[eq.kind];
      // v1.18.2: _unequipSlot now deducts stats internally; we used to
      // pre-deduct here and would have double-deducted.
      const ok = this._unequipSlot(slot);
      if (!ok) return;
      this._addMessage('Rixlor removes the ' + (def ? def.name : eq.kind) + '.');
      if (def && def.slot === 'light') this.litTorch = false;
      this._tickWorld();
    }

    _search() {
      // v1.17: merchant-context overload. If an elf-merchant is in an
      // adjacent tile and Rixlor hasn't yet greeted them, [s] opens
      // sell mode directly (skipping the pet offer). The search action
      // is deferred until the merchant moves away. Same priority logic
      // as [g] for greet.
      const merchant = this.entities.find(e =>
        e.merchant && !e.transmissionDelivered && e.hp > 0 &&
        Math.abs(e.x - this.player.x) <= 1 && Math.abs(e.y - this.player.y) <= 1);
      if (merchant) {
        merchant.transmissionDelivered = true;
        this._openMerchantSellMode(merchant);
        return false;   // sell-mode doesn't consume a turn
      }
      // Check the 8 cells around the player for hidden things.
      // For now: re-mark adjacent unseen cells as seen + reveal corpses
      // (this is a placeholder for the more elaborate trap/hidden-door
      // mechanics promised in the post-jam roadmap §B12).
      let revealed = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const tx = this.player.x + dx, ty = this.player.y + dy;
          const k = tx + ',' + ty;
          if (!this.seen.has(k)) {
            this.seen.add(k);
            revealed++;
          }
        }
      }
      if (revealed > 0) {
        this._addMessage('Rixlor searches the walls. (' + revealed + ' cells noted.)');
      } else {
        this._addMessage('Rixlor searches. Nothing new.');
      }
      return true;
    }

    _openDoor(dx, dy) {
      const tx = this.player.x + dx, ty = this.player.y + dy;
      if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) {
        this._addMessage('No door there.');
        return false;
      }
      const cell = this.map.grid[ty][tx];
      if (cell === '+') {
        this.map.grid[ty][tx] = "'";
        this._addMessage('The door opens.');
        if (global.SFX) global.SFX.click();
        return true;
      } else if (cell === "'") {
        this._addMessage('That door is already open. (c to close)');
        return false;
      } else {
        this._addMessage('No door there.');
        return false;
      }
    }

    _closeDoor(dx, dy) {
      const tx = this.player.x + dx, ty = this.player.y + dy;
      if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) {
        this._addMessage('No door there.');
        return false;
      }
      const cell = this.map.grid[ty][tx];
      // Can't close a door with someone standing in it
      if (cell === "'") {
        const blocked = this.entities.some(e => e.hp > 0 && e.x === tx && e.y === ty);
        if (blocked) {
          this._addMessage('Something blocks the door.');
          return false;
        }
        this.map.grid[ty][tx] = '+';
        this._addMessage('The door closes.');
        if (global.SFX) global.SFX.click();
        return true;
      } else if (cell === '+') {
        this._addMessage('That door is already closed.');
        return false;
      } else {
        this._addMessage('No door there.');
        return false;
      }
    }

    _throw() {
      // v1.12: throw is currently tripe-only (the pet-taming flow). The
      // generic-throw command (rocks, daggers) can come later in
      // v1.12+; this version answers the user's pet-taming request.
      const tripeIdx = this.inventory.findIndex(it => it.kind === 'tripe_ration');
      if (tripeIdx < 0) {
        this._addMessage('Thou hast no tripe ration to throw. (% glyph)');
        return false;
      }
      this._promptDirection('Throw the tripe which direction?',
        (dx, dy) => this._throwTripe(tripeIdx, dx, dy));
      return false;  // turn passes inside the callback
    }

    // v1.20.18: T — Angband-style bare-hands tunneling. Player digs
    // through a wall in a chosen direction. Costs 4x the usual hunger
    // (4 hunger per dig instead of 1). On the dig, any embedded treasure
    // or tunneling-only item placed in that cell is revealed: treasures
    // auto-pickup as coin into MONEY; tunneling-only items drop as a
    // floor pickup the player can step onto.
    _tunnel() {
      this._promptDirection('Tunnel which direction?',
        (dx, dy) => this._performTunnel(dx, dy));
      return false;
    }

    // v1.21.0: guarantee the player isn't sealed in solid stone. If no
    // orthogonally-adjacent cell is walkable, carve the best opening (the
    // direction with the most open ground beyond it), and — if a wand of
    // sparks is carried — consume it into a wand of stone-to-mud.
    _ensureNotStuck() {
      if (!this.map || !this.map.grid || !this.player) return;
      const grid = this.map.grid;
      const px = this.player.x, py = this.player.y;
      const passable = (x, y) => {
        if (y < 0 || y >= ROWS || x < 0 || x >= COLS) return false;
        const c = grid[y] && grid[y][x];
        return c === '.' || c === "'" || c === '>' || c === '<';
      };
      const DIRS = [[1,0],[-1,0],[0,1],[0,-1]];
      if (DIRS.some(([dx, dy]) => passable(px + dx, py + dy))) return;  // not stuck
      // Walled in. Score each direction by how much open ground lies a
      // few tiles out, and carve toward the most promising.
      let best = null, bestScore = -1;
      for (const [dx, dy] of DIRS) {
        let score = 0;
        for (let s = 1; s <= 4; s++) {
          const nx = px + dx * s, ny = py + dy * s;
          if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) break;
          if (passable(nx, ny)) score += (5 - s);   // nearer open ground scores higher
        }
        if (score > bestScore) { bestScore = score; best = [dx, dy]; }
      }
      if (!best) best = [1, 0];
      // Carve up to 3 tiles outward (guaranteeing at least one opening).
      let carved = 0;
      for (let s = 1; s <= 3; s++) {
        const nx = px + best[0] * s, ny = py + best[1] * s;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) break;
        if (grid[ny][nx] === '#') { grid[ny][nx] = '.'; carved++; }
        if (passable(nx + best[0], ny + best[1])) break;  // reached open ground
      }
      if (carved <= 0) return;
      // Consume a wand of sparks → wand of stone-to-mud, if held.
      const sparkIdx = this.inventory
        ? this.inventory.findIndex(it => it.kind === 'wand_spark')
        : -1;
      if (sparkIdx >= 0) {
        this.inventory.splice(sparkIdx, 1);
        this._addToInventory('wand_stone_to_mud');
        this._addMessage('✦ Walled in by the raw stone, Rixlor digs out in desperation — and his wand of sparks burns itself hollow, its wood reshaping into a wand of stone-to-mud.');
      } else {
        this._addMessage('✦ Walled in by the raw stone, Rixlor claws and digs his way out in desperation, opening a way through.');
      }
      if (global.SFX) global.SFX.dig ? global.SFX.dig() : (global.SFX.clash && global.SFX.clash());
    }

    // v1.21.11: reveal any embedded treasure at (tx,ty). Coins auto-bank;
    // unique tunneling items drop on the tile to be picked up. Returns
    // true if something was revealed. Shared by hand-tunneling and the
    // stone-to-mud wand.
    _revealEmbeddedAt(tx, ty) {
      if (!this.embedded) this.embedded = [];
      const ei = this.embedded.findIndex(t => t.x === tx && t.y === ty);
      if (ei < 0) return false;
      const e = this.embedded[ei];
      const def = G[e.kind];
      if (def && def.slot === 'embedded_treasure') {
        const cp = def.valueCp || 100;
        if (global.MONEY && typeof global.MONEY.gain === 'function') global.MONEY.gain({ cp: cp });
        this._addMessage('The collapse reveals a ' + def.name + '! (+' +
          (cp / 100).toFixed(0) + ' gp)  [purse: ' +
          (global.MONEY ? (global.MONEY.totalCp() / 100).toFixed(1) : '?') + ' gp]');
        if (global.SFX) global.SFX.click && global.SFX.click();
      } else if (def) {
        this.items.push({ x: tx, y: ty, kind: e.kind });
        this._addMessage('The collapse reveals a hollow — a ' + def.name + ' lies within!');
        if (global.SFX) global.SFX.click && global.SFX.click();
      }
      this.embedded.splice(ei, 1);
      return true;
    }

    _performTunnel(dx, dy) {
      if (dx === 0 && dy === 0) return;
      const tx = this.player.x + dx;
      const ty = this.player.y + dy;
      if (!this.map || !this.map.grid[ty] || tx < 0 || tx >= this.map.grid[0].length) {
        this._addMessage('Thou dost strike air. There is naught to dig.');
        return;
      }
      const cell = this.map.grid[ty][tx];
      if (cell !== '#') {
        this._addMessage('That cell is open already. Tunneling needs a wall.');
        return;
      }
      // 4x hunger cost — the user explicitly asked for this.
      const HUNGER_COST = 4;
      if (this.player.hunger < HUNGER_COST) {
        this._addMessage('Thou art too famished to swing — first eat.');
        return;
      }
      this.player.hunger = Math.max(0, this.player.hunger - HUNGER_COST);
      // Convert wall to floor.
      this.map.grid[ty][tx] = '.';
      // Check for embedded treasure at this cell.
      if (!this.embedded) this.embedded = [];
      if (!this._revealEmbeddedAt(tx, ty)) {
        this._addMessage('Thou diggest through the stone. (4 hunger spent.)');
      }
      this._computeVisibility && this._computeVisibility();
      this._tickWorld();
    }

    // v1.12: tripe-throwing → pet taming. Picks the FIRST entity in the
    // thrown direction (line-of-sight, up to 5 tiles). If the entity is
    // tame-eligible (kobold/murmurer/husk by default; expandable via the
    // TAMEABLE table), rolls for taming. Mated-pair tames the partner
    // too if nearby.
    _throwTripe(tripeIdx, dx, dy) {
      // Tame-eligibility table: which species respond to tripe.
      // Listener, Reflective, Shoal are too horror-coded to tame.
      // 'orc' is kin — emits a different message.
      const TAMEABLE = {
        kobold:   { baseChance: 0.55, label: 'kobold',          mated: false },
        murmurer: { baseChance: 0.30, label: 'drowned murmurer', mated: true },
        husk:     { baseChance: 0.40, label: 'cinder-husk',      mated: false }
      };
      // Trace from player along (dx,dy) up to 5 tiles, looking for any
      // entity that's tameable.
      let target = null;
      for (let step = 1; step <= 5; step++) {
        const tx = this.player.x + dx * step;
        const ty = this.player.y + dy * step;
        // Stop at a wall.
        if (!this.map.grid[ty] || this.map.grid[ty][tx] === '#') break;
        target = this.entities.find(e => e.hp > 0 && e.x === tx && e.y === ty);
        if (target) break;
      }
      if (!target) {
        this._addMessage('The tripe lands on bare floor. No creature was in its path.');
        // Consume the tripe regardless — once thrown, gone.
        this._consumeOne(tripeIdx);
        this._tickWorld();
        return;
      }
      // Special: thrown at an orc-trainee (kin) — emits taboo message,
      // does NOT tame. The orc eats the tripe and is non-plussed.
      if (target.kind === 'orc') {
        this._addMessage('The orc trainee picks up thy tripe, eats it, and stares at thee. Bargrivyek\'s order forbids the binding of kin.');
        this._consumeOne(tripeIdx);
        this._tickWorld();
        return;
      }
      // v1.16: easter egg — thrown at a MERCHANT. Low-success charm
      // that, if it works, makes the merchant a follower with
      // formidable combat power and grants Rixlor a race-unique rare
      // tactic usable in TTRPG battles. Each race has its own
      // difficulty — none easy.
      if (target.merchant && !target.tame) {
        this._attemptMerchantCharm(target);
        this._consumeOne(tripeIdx);
        this._tickWorld();
        return;
      }
      const profile = TAMEABLE[target.kind];
      if (!profile) {
        this._addMessage('The ' + target.name + ' regards the tripe with horror. Its kind cannot be bound.');
        this._consumeOne(tripeIdx);
        this._tickWorld();
        return;
      }
      // Already tame?
      if (target.tame) {
        this._addMessage(target.name + ' is already thy bound companion. It eats the tripe gratefully.');
        this._consumeOne(tripeIdx);
        this._tickWorld();
        return;
      }
      // Compute taming probability.
      // Base + bonus for wounds + bonus for empty hands (no existing pets
      // reduces resistance because the others wait their turn).
      let p = profile.baseChance;
      if (target.hp < target.maxhp) p += 0.20;
      const existingPets = this.entities.filter(e => e.tame).length;
      if (existingPets === 0) p += 0.10;
      else p -= existingPets * 0.05;     // diminishing returns past 2-3 pets
      p = Math.max(0.05, Math.min(0.95, p));
      const roll = Math.random();
      if (roll < p) {
        this._tameEntity(target);
        // Mated-pair check: if the species mates, scan for a same-kind
        // adjacent partner within 3 tiles and tame them too.
        if (profile.mated) {
          const partner = this.entities.find(e =>
            e !== target && e.kind === target.kind && e.hp > 0 && !e.tame &&
            Math.abs(e.x - target.x) + Math.abs(e.y - target.y) <= 3);
          if (partner) {
            this._addMessage('  Its mate emerges and joins it. Both are bound to thee.');
            this._tameEntity(partner);
          }
        }
      } else {
        // Failure: the creature eats the tripe and stays hostile, but
        // is briefly distracted (1-2 turn `_distracted` flag).
        target._distracted = 2;
        this._addMessage('The ' + target.name + ' devours the tripe but does not bend. (Distracted briefly.)');
      }
      this._consumeOne(tripeIdx);
      this._tickWorld();
    }

    // v1.12: convert a hostile entity into a tame companion. Sets the
    // `tame: true` flag (the AI loop reads this) and adjusts color.
    _tameEntity(e) {
      e.tame = true;
      // Reset any hostile combat state.
      e._distracted = 0;
      // Bind the pet to follow-distance behavior.
      e._followDist = 2;
      this._addMessage('★ The ' + e.name + ' is bound to thee. (Tame; follows.)');
      if (global.SFX) global.SFX.click && global.SFX.click();
      // Award a small Renown for the binding — orc tradition values it.
      if (global.RIXLOR) {
        global.RIXLOR.renown = (global.RIXLOR.renown || 0) + 8;
      }
    }

    // v1.13: present an elf-merchant's caged-exotic-pet offer.
    // Greet-scene flavor, weird/horror-tinged.
    // v1.14: now charges in gold. Player must have enough purse to bind.
    // v1.17: also offers a sell-back path. The player can press [S]
    // to enter sell mode (pick inventory items by letter to sell).
    // v1.20.22: B-key re-opens an adjacent merchant's full BUY offer
    // (pet + goods). The user wanted "b-key for Buy will bring the
    // offerings up again." Persistent staples reappear; sold/ephemeral
    // uniques stay gone.
    _reopenMerchantBuy() {
      const merchant = this.entities.find(e =>
        e.merchant && e.hp > 0 &&
        Math.abs(e.x - this.player.x) <= 1 && Math.abs(e.y - this.player.y) <= 1);
      if (!merchant) {
        this._addMessage('No merchant stands near to buy from. (Stand adjacent, then press B.)');
        return;
      }
      merchant.transmissionDelivered = true;
      merchant._sellOnlyMode = false;   // force the full BUY offer
      this._offerMerchantPet(merchant);
    }

    _offerMerchantPet(merchant) {
      // v1.20.31: support the full 1-5 pet cage array. Fall back to a
      // single-pet array if an older save only has cageContents.
      if (!merchant.cagePets || !merchant.cagePets.length) {
        merchant.cagePets = merchant.cageContents
          ? [Object.assign({ sold: false }, merchant.cageContents)] : [];
      }
      const pets = merchant.cagePets.filter(p => !p.sold);
      const purseGp = global.MONEY ? (global.MONEY.totalCp() / 100) : 0;
      if (!merchant._goods) {
        merchant._goods = this._rollMerchantGoods(merchant);
      }
      const offerLines = [
        '═══════════════════════════════',
        merchant.name.charAt(0).toUpperCase() + merchant.name.slice(1) + ' raises a hand.',
        '  "Sayy — I might have a deal for you, orc."  (Thou hast ' + purseGp.toFixed(1) + ' gp.)'
      ];
      // List the caged pets as [Y1]..[Y5].
      if (pets.length) {
        offerLines.push(pets.length === 1
          ? '  A wicker cage at the merchant\'s feet holds a beast:'
          : '  ' + pets.length + ' wicker cages hold beasts for sale:');
        merchant.cagePets.forEach((p, i) => {
          if (p.sold) return;
          offerLines.push('  ▶ [' + (i + 1) + '] ' + p.name + ' — ' + (p.priceGp || 50) + ' gp');
          offerLines.push('       ' + p.blurb);
        });
      }
      // List goods with letter keys starting at A.
      merchant._goods.forEach((g, i) => {
        if (g.sold) return;
        const letter = String.fromCharCode(65 + i);  // A, B, C...
        const def = G[g.kind];
        const nm = def ? def.name : g.kind;
        const mark = g.unique ? '✦ ' : '';
        const note = g.unique ? '  (rare — gone if thou leavest!)' : '';
        offerLines.push('  ▶ [' + letter + '] ' + mark + nm + ' — ' + g.priceGp + ' gp' + note);
      });
      offerLines.push('  ▶ [S] SELL goods to her  (offload loot for coin)');
      offerLines.push('  ▶ [?] re-show this offer · [Backspace] (or Esc) leaves (she stays)');
      // v1.20.31: grow the log so EVERY pet/goods choice is visible.
      this._setLogExpanded(offerLines.length + 2);
      offerLines.forEach(L => this._addMessage(L));

      // v1.20.6: spy-merchant slip-up tell.
      if (merchant._isSpy && Math.random() < 0.40) {
        merchant._slipupShown = true;
        const SLIPUPS = [
          '  (Rixlor marks: her glance flicks to thy belt twice while she speaks. The way a quartermaster checks fit.)',
          '  (Rixlor marks: she pronounces "bonds for" the way the Sere Legion drill-sergeants pronounce it — Yshan-soft on the consonant.)',
          '  (Rixlor marks: the cage-latch is a Forgemaster-pattern brass cam. Asru work. He has seen one before.)',
          '  (Rixlor marks: under her cloak-hem, a wrist-band of woven mire-silk. Mire-silk is contraband on Jord. Mire-silk is issued.)',
          '  (Rixlor marks: she has not once asked his name. A merchant always asks.)'
        ];
        const tell = SLIPUPS[Math.floor(Math.random() * SLIPUPS.length)];
        this._addMessage(tell);
        this._addMessage('  ★ Thou suspectest this merchant is no merchant.');
      }

      const firstPet = (merchant.cagePets || []).find(p => !p.sold) || null;
      this._pendingMerchantOffer = {
        merchant,
        exotic: firstPet,
        priceGp: firstPet ? (firstPet.priceGp || 50) : 0,
        offerLines
      };
      // v1.21.20 (#7): build the clickable button panel alongside the
      // text offer, so the player can buy/sell with the mouse as well as
      // the keyboard. Both paths call the same _doMerchant* methods.
      this._buildMerchantButtons(merchant);
    }

    // v1.21.20 (#7): shared BUY-PET action (keyboard + click).
    _doMerchantBuyPet(merchant, petIdx) {
      const offer = this._pendingMerchantOffer;
      if (!offer) return;
      const pet = merchant.cagePets && merchant.cagePets[petIdx];
      if (!pet || pet.sold) { this._addMessage('No beast in that cage. Pick another.'); return; }
      this._pendingMerchantOffer = null;
      this._clearMerchantButtons();
      this._acceptMerchantOffer(Object.assign({}, offer, { exotic: pet, priceGp: pet.priceGp || 50, _petIdx: petIdx }));
    }

    // v1.21.20 (#7): shared BUY-GOOD action (keyboard + click).
    _doMerchantBuyGood(merchant, idx) {
      const goods = merchant._goods || [];
      const g = goods[idx];
      if (!g || g.sold) {
        this._addMessage('She spreads her hands. "That one\'s gone, orc. Pick another."');
        return;
      }
      const def = G[g.kind];
      const priceCp = (g.priceGp || 10) * 100;
      if (!global.MONEY || !global.MONEY.pay({ cp: priceCp })) {
        this._addMessage('"Thy purse is too light for that. Come back richer."');
        return;
      }
      this._addToInventory(g.kind);
      g.sold = true;
      this._addMessage('Thou buy the ' + (def ? def.name : g.kind) +
        ' for ' + g.priceGp + ' gp.' + (g.unique ? '  (A rare find — she has no other.)' : ''));
      if (global.SFX) global.SFX.click && global.SFX.click();
      // Re-show the remaining offer (also rebuilds the button panel).
      this._pendingMerchantOffer = null;
      this._offerMerchantPet(merchant);
    }

    // v1.21.20 (#7): tear down the clickable merchant panel.
    _clearMerchantButtons() {
      if (this._merchantButtons) {
        for (const b of this._merchantButtons) { try { b.destroy(); } catch (e) {} }
      }
      this._merchantButtons = null;
    }

    // v1.21.20 (#7): build a fixed-position strip of clickable buttons
    // for the current offer — pets, goods, SELL, LEAVE — each wired to
    // the same actions the keyboard uses. Fixed position (not tied to the
    // scrolling log) so hit-zones stay accurate.
    _buildMerchantButtons(merchant) {
      this._clearMerchantButtons();
      this._merchantButtons = [];
      const W = this.scale.width;
      const x = W - 250;
      let y = 96;
      const mk = (label, color, onClick) => {
        const t = this.add.text(x, y, label, {
          fontFamily: '"Courier New", monospace', fontSize: '13px',
          color: color, backgroundColor: '#1a1410',
          padding: { x: 6, y: 3 }, fixedWidth: 236
        }).setDepth(80).setScrollFactor(0).setInteractive({ useHandCursor: true });
        t.on('pointerover', () => t.setBackgroundColor('#2e2418'));
        t.on('pointerout', () => t.setBackgroundColor('#1a1410'));
        t.on('pointerdown', () => { if (this._pendingMerchantOffer) onClick(); });
        this._merchantButtons.push(t);
        y += 22;
      };
      this._merchantButtons.push(this.add.text(x, y - 22,
        '— click to trade —', { fontFamily: '"Courier New", monospace',
        fontSize: '11px', color: '#8a7a5a' }).setDepth(80).setScrollFactor(0));
      (merchant.cagePets || []).forEach((p, i) => {
        if (p.sold) return;
        mk('[' + (i + 1) + '] ' + p.name + ' — ' + (p.priceGp || 50) + ' gp', '#a8d0e0',
          () => this._doMerchantBuyPet(merchant, i));
      });
      (merchant._goods || []).forEach((g, i) => {
        if (g.sold) return;
        const def = G[g.kind];
        mk('[' + String.fromCharCode(65 + i) + '] ' + (def ? def.name : g.kind) +
          ' — ' + g.priceGp + ' gp', g.unique ? '#fad080' : '#cfcfcf',
          () => this._doMerchantBuyGood(merchant, i));
      });
      mk('[S] SELL goods to her', '#c8e0a0', () => {
        this._pendingMerchantOffer = null;
        this._clearMerchantButtons();
        this._openMerchantSellMode(merchant);
      });
      mk('[Esc] leave', '#c0a0a0', () => {
        this._pendingMerchantOffer = null;
        this._clearMerchantButtons();
        this._resetLog();
        if (Array.isArray(merchant._goods)) {
          for (const g of merchant._goods) { if (g.unique && !g.sold) g.sold = true; }
        }
        merchant._sellOnlyMode = true;
        this._addMessage('Thou step back from the wares. (Walk adjacent + [g] to return.)');
      });
    }

    // v1.20.22: roll a merchant's goods stock. Returns an array of
    // { kind, priceGp, unique, sold }. Most are persistent staples;
    // 1-2 are unique first-time-only (gone if the player leaves).
    _rollMerchantGoods(merchant) {
      const goods = [];
      // v1.21.7: FOOD is now always offered (the user wanted merchants
      // to sell food far more often). A miner's ration (kind 'ration' —
      // edible, persists across scenes) is guaranteed, and a second food
      // is frequently added on top of the staple roll.
      goods.push({ kind: 'ration', priceGp: 6, unique: false, sold: false });
      if (Math.random() < 0.6) {
        goods.push({ kind: (Math.random() < 0.5 ? 'house_ration' : 'kelp_ration'),
          priceGp: 7, unique: false, sold: false });
      }
      // v1.21.18: SPECIES-CHARACTERISTIC stock. Each merchant race leans
      // toward wares that fit its people, so the network feels varied.
      const SPECIES_GOODS = {
        dwarf:    [ { kind: 'iron_mace', priceGp: 22 }, { kind: 'iron_helm', priceGp: 18 },
                    { kind: 'iron_hauberk', priceGp: 28 }, { kind: 'bronze_buckler', priceGp: 14 } ],
        elf:      [ { kind: 'wand_frost', priceGp: 55 }, { kind: 'glass_orb', priceGp: 40 },
                    { kind: 'ring_jade', priceGp: 30 }, { kind: 'glasssilk_cape', priceGp: 26 } ],
        halfling: [ { kind: 'house_ration', priceGp: 7 }, { kind: 'heal_potion', priceGp: 10 },
                    { kind: 'smoked_fish', priceGp: 6 }, { kind: 'ration', priceGp: 5 } ],
        gnome:    [ { kind: 'wand_spark', priceGp: 48 }, { kind: 'wand_stone_to_mud', priceGp: 60 },
                    { kind: 'bone_focus', priceGp: 24 }, { kind: 'starmetal_focus', priceGp: 70 } ],
        tiefling: [ { kind: 'ring_starmetal', priceGp: 64 }, { kind: 'starmetal_blade', priceGp: 75 },
                    { kind: 'amulet_warding', priceGp: 58 }, { kind: 'tk_infernite_coin', priceGp: 30 } ]
      };
      const race = merchant && merchant.race;
      const pool = SPECIES_GOODS[race];
      if (pool) {
        const sh = pool.slice();
        for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
        const n = 1 + Math.floor(Math.random() * 2);   // 1-2 species goods
        for (let i = 0; i < n && i < sh.length; i++) {
          goods.push({ kind: sh[i].kind, priceGp: sh[i].priceGp, unique: false, sold: false });
        }
      }
      // Persistent staples — always available, restocked each visit.
      const STAPLES = [
        { kind: 'heal_potion', priceGp: 12 },
        { kind: 'scroll_ward', priceGp: 18 },
        { kind: 'torch', priceGp: 8 },
        { kind: 'antidote_herb', priceGp: 10 }
      ];
      // Pick 3-4 staples.
      const shuffled = STAPLES.slice();
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const staplePick = 3 + Math.floor(Math.random() * 2);
      for (let i = 0; i < staplePick && i < shuffled.length; i++) {
        goods.push({ kind: shuffled[i].kind, priceGp: shuffled[i].priceGp, unique: false, sold: false });
      }
      // 1-2 unique first-time-only items — pricier, special.
      const UNIQUES = [
        { kind: 'wand_frost', priceGp: 55 },
        { kind: 'wand_spark', priceGp: 48 },
        { kind: 'cure_potion', priceGp: 40 },
        { kind: 'focus_stone', priceGp: 65 }
      ];
      const uShuf = UNIQUES.slice();
      for (let i = uShuf.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [uShuf[i], uShuf[j]] = [uShuf[j], uShuf[i]];
      }
      const uPick = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < uPick && i < uShuf.length; i++) {
        goods.push({ kind: uShuf[i].kind, priceGp: uShuf[i].priceGp, unique: true, sold: false });
      }
      // v1.21.7: cap at 6 goods — the buyable [A]-[F] range. The
      // guaranteed ration (index 0) is always kept.
      return goods.slice(0, 6);
    }

    _acceptMerchantOffer(offer) {
      const e = offer.exotic;
      const priceCp = (offer.priceGp || 50) * 100;
      // v1.14: charge purse. If insufficient, refuse with shame.
      if (!global.MONEY || !global.MONEY.pay({ cp: priceCp })) {
        this._addMessage('Thou hast not the coin. The elf snorts. "Come back when thy belt jingles, orc."');
        return;
      }
      // Place the exotic adjacent to Rixlor (try several offsets).
      const offsets = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
      let placed = false;
      for (const [dx, dy] of offsets) {
        const tx = this.player.x + dx, ty = this.player.y + dy;
        const cell = this.map.grid[ty] && this.map.grid[ty][tx];
        if (cell !== '.' && cell !== "'") continue;
        if (this.entities.some(en => en.x === tx && en.y === ty)) continue;
        this.entities.push({
          x: tx, y: ty,
          kind: e.kind,
          name: e.name,
          hp: e.hp, maxhp: e.hp,
          atk: e.atk,
          tame: true,
          _followDist: 2,
          exotic: true
        });
        placed = true;
        break;
      }
      if (!placed) {
        // Fallback: place at merchant's tile (if she's leaving).
        this.entities.push({
          x: offer.merchant.x, y: offer.merchant.y,
          kind: e.kind, name: e.name,
          hp: e.hp, maxhp: e.hp,
          atk: e.atk,
          tame: true, _followDist: 2, exotic: true
        });
      }
      this._addMessage('★ The cage opens. The ' + e.name + ' regards thee, then steps to thy side.');
      this._addMessage('  Bound. Permanently. (-' + offer.priceGp + ' gp)');
      // v1.21.7: BREEDING PAIR. Two different merchants selling the same
      // one-off species is rare — so when it happens, favour the player:
      // the new beast and the one already at his side become a breeding
      // pair (flagged for any future litter system + a fond note now).
      const mate = (this.entities || []).find(en =>
        en.tame && en.exotic && en.hp > 0 && en.kind === e.kind && en !== this.entities[this.entities.length - 1]);
      const carriedMate = !mate && global.RIXLOR && Array.isArray(global.RIXLOR.pets) &&
        global.RIXLOR.pets.some(p => p.kind === e.kind);
      if (mate || carriedMate) {
        const justBought = this.entities[this.entities.length - 1];
        if (justBought) justBought.breedingPair = true;
        if (mate) mate.breedingPair = true;
        this._addMessage('★ A second ' + e.name + '! The two beasts circle, then settle nose to nose — a breeding pair. Fortune favours thee.');
      }
      // v1.20.31: mark THIS pet sold; the merchant STAYS so the player
      // can buy her other caged beasts (up to 5) and goods. She departs
      // only when the player walks away (the decline handler).
      if (offer.merchant.cagePets && offer._petIdx != null && offer.merchant.cagePets[offer._petIdx]) {
        offer.merchant.cagePets[offer._petIdx].sold = true;
      }
      const petsLeft = (offer.merchant.cagePets || []).some(p => !p.sold);
      // v1.20.6: if the merchant was a spy AND no slip-up was shown,
      // queue a delayed reveal. The next major transition (battle
      // entry, scene boundary) will surface it via "word reaches
      // thee" with whatever planet's enemy line tipped Rixlor off.
      if (offer.merchant._isSpy && !offer.merchant._slipupShown) {
        if (global.RIXLOR) {
          global.RIXLOR._pendingSpyReveals = (global.RIXLOR._pendingSpyReveals || 0) + 1;
          global.RIXLOR._pendingSpyReveal_pet = e.name;
          global.RIXLOR._pendingSpyReveal_biome = this.biome || 'the field';
        }
      }
      // Pet binding renown.
      if (global.RIXLOR) {
        global.RIXLOR.renown = (global.RIXLOR.renown || 0) + 20;
        // v1.20.7: flag for Takalu's Dream 2 spy warning — she only
        // surfaces it if Rixlor has actually engaged with merchants.
        global.RIXLOR._metMerchant = true;
      }
      if (global.SFX) global.SFX.click && global.SFX.click();
      // v1.20.31: re-open the offer so the player can buy remaining
      // pets/goods. The merchant stays put; walking away ends it.
      offer.merchant.transmissionDelivered = true;
      offer.merchant._sellOnlyMode = false;
      this._offerMerchantPet(offer.merchant);
    }

    // v1.17: open sell-back mode. Merchant buys saleable items at
    // ~40% of their armory price (matches AD&D merchant convention).
    // The player picks letters; sales process immediately; ESC closes.
    // Coins/gems aren't saleable (already in purse). Equipped items
    // can't be sold without taking off first.
    _openMerchantSellMode(merchant) {
      const saleable = [];
      const indices = [];
      this.inventory.forEach((it, i) => {
        const def = G[it.kind];
        if (!def) return;
        // Skip special slots — coins/gems already credit on pickup.
        if (def.slot === '__coin__' || def.slot === '__gem__') return;
        // Can't sell whetstone fragments (use_immediate) — they apply
        // on pickup, never enter inventory in the standard path.
        if (def.slot === 'use_immediate') return;
        const sellGp = this._sellPriceGp(it.kind, def);
        if (sellGp <= 0) return;
        saleable.push({ idx: i, item: it, def, sellGp });
        indices.push(i);
      });
      if (saleable.length === 0) {
        this._addMessage('She looks over thy pack. "Nothing here that I haggle for."');
        return;
      }
      // v1.20.12: cache the formatted offering so we can re-show it
      // whenever the player asks (invalid letter, or [?]). This fixes
      // the UX problem where the tray scrolls off the log and the
      // player can't remember what was offered.
      const offeringLines = ['───────────────',
        'The merchant lays out a brass tray. "Show me. I name a fair price."'];
      saleable.forEach(s => {
        const letter = String.fromCharCode(97 + s.idx);
        const qty = (s.item.count && s.item.count > 1) ? ' ×' + s.item.count : '';
        offeringLines.push('  ' + letter + ') ' + s.def.name + qty +
                         '   — ' + s.sellGp + ' gp' +
                         (s.item.count && s.item.count > 1 ? ' each' : ''));
      });
      offeringLines.push('  [?] re-show tray  ·  [Backspace] leaves');
      this._setLogExpanded(offeringLines.length + 2);
      offeringLines.forEach(L => this._addMessage(L));
      this._pendingSellPrompt = { merchant, indices, offeringLines };
      // v1.21.20 (#7): clickable sell buttons (same panel infrastructure).
      this._clearMerchantButtons();
      this._merchantButtons = [];
      const Wsell = this.scale.width;
      const sx = Wsell - 250; let sy = 96;
      this._merchantButtons.push(this.add.text(sx, sy - 22, '— click to sell —', {
        fontFamily: '"Courier New", monospace', fontSize: '11px', color: '#8a7a5a'
      }).setDepth(80).setScrollFactor(0));
      const mkSell = (label, color, onClick) => {
        const t = this.add.text(sx, sy, label, {
          fontFamily: '"Courier New", monospace', fontSize: '13px', color: color,
          backgroundColor: '#1a1410', padding: { x: 6, y: 3 }, fixedWidth: 236
        }).setDepth(80).setScrollFactor(0).setInteractive({ useHandCursor: true });
        t.on('pointerover', () => t.setBackgroundColor('#2e2418'));
        t.on('pointerout', () => t.setBackgroundColor('#1a1410'));
        t.on('pointerdown', () => { if (this._pendingSellPrompt) onClick(); });
        this._merchantButtons.push(t); sy += 22;
      };
      saleable.forEach(s => {
        const qty = (s.item.count && s.item.count > 1) ? ' ×' + s.item.count : '';
        mkSell(s.def.name + qty + ' — ' + s.sellGp + ' gp', '#c8e0a0',
          () => this._sellInventoryItem(s.idx));
      });
      mkSell('[Esc] done selling', '#c0a0a0', () => {
        const m = this._pendingSellPrompt && this._pendingSellPrompt.merchant;
        this._pendingSellPrompt = null;
        this._clearMerchantButtons();
        this._resetLog();
        if (m) { m._sellOnlyMode = true; this._addMessage('She returns thy goods. "When thou art ready."'); }
      });
    }

    // v1.17: derive a fair sell price for an inventory kind. Roughly
    // 40% of the armory buy price for kinds that ARE sold in the
    // armory; for biome-tier weapons/armor and other "found in the
    // wild" gear, derive from atk/def with a flat-rate per point.
    _sellPriceGp(kind, def) {
      // Hand-tuned table for items with armory analogs. Numbers are
      // sell-prices in gp (player receives this much per unit).
      const TABLE = {
        // Consumables — small but real
        ration:         1,
        dried_meat:     0,    // ~3sp — round down
        tripe_ration:   0,    // 1sp — round down
        healherb:       0,    // 1sp
        antidote_herb:  2,
        heal_potion:    4,
        cure_potion:   10,
        small_flask:    1,
        // Scrolls
        scroll:         3,
        scroll_ward:    7,
        // Utility
        focus_stone:    8,
        torch:          1,
        whet:           5,
        // Wands (player-instance charges retained on sell? no — flat)
        wand_spark:    10,
        wand_frost:    14,
        // v1.20.1: Imperium-flavored items
        spice_extract: 12,    // valuable consumable
        house_ration:   2,
        smoked_fish:    1,
        folding_token:  0,    // sentimental / status — refuses to buy
        signet_low:    15,    // signets retain value
        signet_upper:  35,
        veiled_charm:  18,
        scroll_recall:  9,
        // v1.20.4: per-biome flavor items
        kelp_ration:    3,
        rain_charm:    11,
        pane_lens:      6,    // sentimental — kept at lens-grade value
        fracture_oil:   8,
        tide_lantern:  10,
        pool_token:     0,    // small-voice token — refuses to buy
        ember_lump:     7,
        slag_buckle:   14,
        // Starter gear — chump change
        rusted_dagger:  0,    // ~3sp
        crude_leather:  0,    // ~3sp
        family_charm:   0,    // sentimental — refuses to buy
        // Biome-tier weapons & armor (about 40% of armory buy)
        salt_spear:        12,
        oilskin_cuirass:   14,
        obsidian_edge:     22,
        glass_panoply:     26,
        coral_trident:     28,
        barnacle_helm:     18,
        pyre_blade:        38,
        sun_iron_buckler:  30,
        hinge_sword:       72,
        wraith_mail:       66,
        // Rings & accessories
        ring_vigor:        10,
        ring_edge:         12,
        ring_warding:      10,
        bone_bracelet:      4,
        iron_bracelet:      6,
        wool_cloak:         5,
        leather_belt:       3,
        leather_boots:      4,
        leather_gloves:     4,
        wooden_shield:      6,
        iron_cap:           7,
        iron_greaves:       8,
        bone_bracers:       6
      };
      if (Object.prototype.hasOwnProperty.call(TABLE, kind)) {
        return TABLE[kind];
      }
      // Fallback: derive from atk/def stats. 6 gp per atk, 4 gp per def.
      let derived = 0;
      if (def.atk) derived += def.atk * 6;
      if (def.def) derived += def.def * 4;
      return derived;
    }

    _sellInventoryItem(idx) {
      const it = this.inventory[idx];
      if (!it) return;
      const def = G[it.kind];
      if (!def) return;
      const sellGp = this._sellPriceGp(it.kind, def);
      if (sellGp <= 0) {
        this._addMessage('"That? I would give thee copper, but my honor refuses."');
        return;
      }
      // Pay player; consume one from stack.
      if (global.MONEY) global.MONEY.gain({ gp: sellGp });
      const qtyBefore = it.count || 1;
      this._addMessage('Sold: 1 × ' + def.name + '. (+' + sellGp + ' gp)');
      this._consumeOne(idx);
      if (global.SFX) global.SFX.click && global.SFX.click();
      // v1.20.6: selling to a spy merchant ALSO queues a reveal — the
      // QA agent gets to study Rixlor's gear in the abstract (item
      // make, mass, balance). One sale is enough; we don't increment
      // per-sale.
      const m = this._pendingSellPrompt && this._pendingSellPrompt.merchant;
      // v1.20.7: also flag _metMerchant on any sale (spy or not).
      if (m && global.RIXLOR) global.RIXLOR._metMerchant = true;
      if (m && m._isSpy && !m._slipupShown && !m._spyRevealQueued) {
        m._spyRevealQueued = true;
        if (global.RIXLOR) {
          global.RIXLOR._pendingSpyReveals = (global.RIXLOR._pendingSpyReveals || 0) + 1;
          global.RIXLOR._pendingSpyReveal_pet = def.name;
          global.RIXLOR._pendingSpyReveal_biome = this.biome || 'the field';
        }
      }
      // Refresh the sell prompt's index list — _consumeOne may have
      // shifted indices when a stack ran out. Rebuild from scratch.
      if (this._pendingSellPrompt && qtyBefore <= 1) {
        // Item is gone from inventory; need to rebuild the prompt.
        const merchant = this._pendingSellPrompt.merchant;
        this._pendingSellPrompt = null;
        this._addMessage('───────────────');
        this._openMerchantSellMode(merchant);
      }
    }

    // v1.16: EASTER EGG — charm a merchant by throwing tripe at them.
    // Low base chance, varied by race. Successful charm turns them
    // into a formidable companion (high HP, high ATK) and unlocks
    // a race-unique rare TTRPG tactic. Failed charm doesn't anger
    // them (merchants don't fight), but they lose their offer
    // immediately ("She wipes tripe-grease off her coat and walks")
    // — you can't try again on the same merchant.
    _attemptMerchantCharm(merchant) {
      // Per-race charm profile. Each race has a base charm chance
      // (NONE are high — this is an easter egg, not a strategy) and
      // a rare tactic granted on success. The tactic is unique to
      // each race so a player who lucks out gets a different
      // unlock each time.
      const MERCHANT_CHARM_TABLE = {
        // Halfling — friendliest, most receptive to gift-food
        halfling: {
          baseChance: 0.18,
          petHp: 28, petAtk: 9,
          tacticId: 'halfling_whisper',
          tacticName: "Halfling's Whisper",
          tacticDesc: '6 TP · enemy tactician loses 4 TP, cannot cast next turn',
          flavor: 'She pockets the tripe with a grin. "Oh, bless you. I do like a man who travels with snacks." A hand-clasp seals it.'
        },
        // Dwarf — pragmatic, hard to bribe with food but respects boldness
        dwarf: {
          baseChance: 0.12,
          petHp: 40, petAtk: 11,
          tacticId: 'dwarf_anvil',
          tacticName: "Dwarf's Anvil-Stance",
          tacticDesc: '7 TP · all friendly squads halve incoming damage for 2 turns',
          flavor: 'He glares at the tripe. Then at thee. Then he eats it, slowly. "Aye. Aye, I see thy weight. Walk wi\' me."'
        },
        // Gnome — eccentric, charm depends on whim
        gnome: {
          baseChance: 0.10,
          petHp: 22, petAtk: 8,
          tacticId: 'gnome_glamour',
          tacticName: "Gnome's Glamour",
          tacticDesc: '5 TP · one enemy squad fights for thee for 2 turns (turncoat-strong)',
          flavor: 'She inspects the tripe through a tiny brass loupe. "Acceptable! Acceptable. The bond is irregular, but legal." A wink, a bow, a step beside thee.'
        },
        // Elf — distant, hardest of the common races
        elf: {
          baseChance: 0.07,
          petHp: 32, petAtk: 10,
          tacticId: 'elf_silver_word',
          tacticName: "Elf's Silver Word",
          tacticDesc: '8 TP · ALL enemy squads roll morale (heavy break chance)',
          flavor: 'She touches the tripe once, weighs it, and lets it fall. But she follows after thee, three steps behind. Thou hast bound her by some old custom thou didst not know.'
        },
        // Tiefling — alien, rarest, fearsomely strong if charmed
        tiefling: {
          baseChance: 0.04,
          petHp: 50, petAtk: 14,
          tacticId: 'tiefling_pact',
          tacticName: "Tiefling's Pact",
          tacticDesc: '10 TP · 25 damage to one enemy + Rixlor takes 5 (the cost of the pact)',
          flavor: 'He laughs — a low, copper laugh. The tripe is gone before thou seest his hand move. "An offering, then. A friend, then. For now."'
        }
      };
      const race = merchant.race || 'elf';
      const profile = MERCHANT_CHARM_TABLE[race];
      if (!profile) {
        this._addMessage('The merchant catches the tripe, baffled. Nothing else happens.');
        return;
      }
      const roll = Math.random();
      if (roll >= profile.baseChance) {
        // Failed charm. Merchant pockets the tripe and walks off.
        // She doesn't get angry — but you can't try this on her again.
        this._addMessage('Thou throw\'st the tripe. The ' + race + '-merchant catches it absently, frowns, and pockets it.');
        this._addMessage('  She wipes her coat and walks. Her offer is withdrawn.');
        merchant.hp = 0;
        merchant.kind = '_merchant_gone';
        return;
      }
      // SUCCESS — merchant is bound. Tames into a high-stat companion
      // and grants Rixlor the race-unique tactic.
      this._addMessage('★ ' + profile.flavor);
      this._addMessage('  (Charmed! The ' + race + '-merchant is now thy companion.)');
      // Convert the merchant entity in place into a tame pet with the
      // racial high-stat profile.
      merchant.tame = true;
      merchant.merchant = false;
      merchant.hp = profile.petHp;
      merchant.maxhp = profile.petHp;
      merchant.atk = profile.petAtk;
      merchant._followDist = 2;
      merchant._charmedMerchant = true;   // flag for any later code
      // v1.17.2: preserve merchant context for the post-charm "everything
      // for a copper" easter egg. The pet retains race + (if any) cage
      // contents — greet them with [g] after the charm to invoke the
      // friend-discount sale.
      merchant._exMerchantRace = race;
      merchant._exMerchantCage = merchant.cageContents || null;
      merchant.name = 'thy ' + race + '-companion';
      // Award a chunk of Renown — this is a hard-won binding.
      if (global.RIXLOR) {
        global.RIXLOR.renown = (global.RIXLOR.renown || 0) + 35;
        // Unlock the race-unique tactic. Stored on RIXLOR for
        // BattleScene to read. We use unlockedTactics as an array.
        if (!global.RIXLOR.unlockedTactics) global.RIXLOR.unlockedTactics = [];
        const exists = global.RIXLOR.unlockedTactics.some(t => t.id === profile.tacticId);
        if (!exists) {
          global.RIXLOR.unlockedTactics.push({
            id: profile.tacticId,
            name: profile.tacticName,
            desc: profile.tacticDesc,
            source: race + '-charm'
          });
          this._addMessage('  ✦ Unlocked tactic: ' + profile.tacticName);
          this._addMessage('     ' + profile.tacticDesc);
        }
      }
      if (global.SFX) global.SFX.click && global.SFX.click();
    }

    // ─── v0.8.20: new roguelike commands ──────────────────────────────────
    // a — aim/zap a wand at the nearest visible enemy in line of sight.
    _aimWand() {
      const wands = this._invByPredicate(it => {
        const def = G[it.kind];
        return def && def.slot === 'wand' && (it.charges === undefined ? def.charges : it.charges) > 0;
      });
      if (wands.length === 0) {
        this._addMessage('Thou hast no charged wand to aim.');
        return false;
      }
      this._promptItem('Aim which wand?', wands, (idx) => {
        const it = this.inventory[idx];
        const def = G[it.kind];
        // v1.21.0: DIG WANDS (stone-to-mud) don't strike foes — they
        // soften walls. Prompt for a direction and collapse up to 5
        // wall tiles in a straight line.
        if (def.dig_wand) {
          if (it.charges === undefined) it.charges = def.charges;
          if (it.charges <= 0) { this._addMessage('The ' + def.name + ' is spent.'); return; }
          this._promptDirection('Soften stone in which direction?', (dx, dy) => {
            if (dx === 0 && dy === 0) { this._addMessage('— held —'); return; }
            it.charges -= 1;
            let cleared = 0, cx = this.player.x, cy = this.player.y;
            for (let step = 0; step < 5; step++) {
              cx += dx; cy += dy;
              if (cy < 0 || cy >= ROWS || cx < 0 || cx >= COLS) break;
              const cell = this.map.grid[cy] && this.map.grid[cy][cx];
              if (cell === '#') {
                this.map.grid[cy][cx] = '.';
                cleared++;
                this._revealEmbeddedAt && this._revealEmbeddedAt(cx, cy);  // v1.21.11
              }
            }
            if (cleared > 0) {
              this._addMessage('The wall runs to mud and slumps — ' + cleared +
                ' tile(s) collapse. (' + it.charges + ' charges left)');
              if (global.SFX) global.SFX.dig ? global.SFX.dig() : (global.SFX.clash && global.SFX.clash());
              this._computeVisibility && this._computeVisibility();
              this._redrawMap && this._redrawMap();
            } else {
              this._addMessage('Naught but open air that way. The charge is spent on nothing. Thou hast a strange feeling for a moment, then it passes.');
            }
            if (it.charges <= 0) this._addMessage('The ' + def.name + ' is spent. Its clay flakes away.');
            this._tickWorld();
          });
          return;
        }
        // Find nearest visible enemy with line of sight
        let target = null, bestD = 1e9;
        for (const en of this.entities) {
          if (en.hp <= 0) continue;
          // v1.16: wands don't auto-target merchants (non-combatants) or
          // tame pets (allies). Auto-aim only locks onto hostiles.
          if (en.merchant) continue;
          if (en.tame) continue;
          const k = en.x + ',' + en.y;
          if (!this.visible.has(k)) continue;
          if (!this._hasLineOfSight(this.player.x, this.player.y, en.x, en.y)) continue;
          const d = Math.abs(en.x - this.player.x) + Math.abs(en.y - this.player.y);
          if (d < bestD) { bestD = d; target = en; }
        }
        if (!target) {
          this._addMessage('No foe in line of sight. The charge is held.');
          return;
        }
        // Track charges on the instance (fall back to def default)
        if (it.charges === undefined) it.charges = def.charges;
        it.charges -= 1;
        const dmg = def.wand_dmg + Math.floor(Math.random() * 3);
        target.hp -= dmg;
        this._popTileFloat(target.x, target.y, (it.kind === 'wand_frost' ? 'FROST -' : 'ZAP -') + dmg,
          it.kind === 'wand_frost' ? '#90e0ff' : '#ffe878');
        const verb = (it.kind === 'wand_frost') ? 'A lance of frost' : 'A bolt of sparks';
        this._addMessage(verb + ' strikes the ' + target.name + ' for ' + dmg + '. (' + it.charges + ' charges left)');
        if (it.kind === 'wand_frost') {
          target.slowed = 2;  // skips its next move
        }
        if (global.SFX) global.SFX.clash();
        if (target.hp <= 0) {
          this._addMessage('The ' + target.name + ' falls to the wand.');
          this.player.kills += 1;
          this.player.score += 25;
          this.corpses.push({ x: target.x, y: target.y, kind: target.kind });
          if (global.RIXLOR) this._announceRenown(global.RIXLOR.gainFromKill(target.kind));
        }
        if (it.charges <= 0) {
          this._addMessage('The ' + def.name + ' is spent. Its wood goes grey.');
        }
        this._tickWorld();
      });
      return false;
    }

    // P — put on a ring. v1.4: two finger slots; auto-picks the empty one
    // (finger1 first), or swaps with finger1 if both occupied.
    _putOnRing() {
      const rings = this._invByPredicate(it => G[it.kind] && G[it.kind].slot === 'ring');
      if (rings.length === 0) {
        this._addMessage('Thou hast no ring to put on.');
        return false;
      }
      this._promptItem('Put on which ring?', rings, (idx) => {
        const def = G[this.inventory[idx].kind];
        // v1.18.2: _equipFromInventory deducts prior stats internally.
        const slot = this._equipFromInventory(idx);
        if (!slot) { this._tickWorld(); return; }
        if (def.atk) this.player.atk += def.atk;
        if (def.def) this.player.def += def.def;
        if (def.maxhp) { this.player.maxhp += def.maxhp; this.player.hp += def.maxhp; }
        this._addMessage('Rixlor slips on the ' + def.name + ' (' + SLOT_LABEL[slot] + ').');
        if (global.SFX) global.SFX.click();
        this._tickWorld();
      }, { showSlotDeltas: true });
      return false;
    }

    _removeRing() {
      // v1.4: remove ring from whichever finger is wearing one. Prefers
      // finger1, falls back to finger2.
      const slot = this.equipment.finger1 ? 'finger1'
                : this.equipment.finger2 ? 'finger2' : null;
      if (!slot) {
        this._addMessage('Thou wearest no ring.');
        return false;
      }
      const eq = this.equipment[slot];
      const def = G[eq.kind];
      // v1.18.2: _unequipSlot deducts stats internally.
      const ok = this._unequipSlot(slot);
      if (!ok) return false;
      this._addMessage('Rixlor removes the ' + def.name + '.');
      return true;
    }

    _unapplyRing() {
      // v1.4 legacy stub: callers expect old single-ring behavior; just
      // call _removeRing if any finger has a ring.
      if (this.equipment.finger1 || this.equipment.finger2) this._removeRing();
    }

    // A — apply (light) a torch: extends vision while lit.
    _applyTorch() {
      const torches = this._invByPredicate(it => G[it.kind] && G[it.kind].slot === 'light');
      if (torches.length === 0) {
        this._addMessage('Thou hast no torch to light.');
        return false;
      }
      if (this.litTorch) {
        this._addMessage('A torch already burns in thy off-hand.');
        return false;
      }
      this.litTorch = true;
      this._addMessage('Rixlor lights a pitch torch. The deep draws back.');
      if (global.SFX) global.SFX.flame();
      this._computeVisibility();
      this._redrawMap();
      return true;
    }

    // L — look: describe what is visible around Rixlor.
    _look() {
      const seenKinds = {};
      for (const en of this.entities) {
        if (en.hp > 0 && this.visible.has(en.x + ',' + en.y)) {
          seenKinds[en.name] = (seenKinds[en.name] || 0) + 1;
        }
      }
      const items = this.items.filter(it => this.visible.has(it.x + ',' + it.y));
      const parts = [];
      const foes = Object.keys(seenKinds);
      if (foes.length) parts.push('foes: ' + foes.map(f => seenKinds[f] > 1 ? (seenKinds[f] + '× ' + f) : f).join(', '));
      if (items.length) parts.push('items: ' + items.map(it => G[it.kind].name).slice(0, 4).join(', '));
      const onStairs = (this.player.x === this.stairs.x && this.player.y === this.stairs.y);
      if (onStairs) parts.push('the down-stairs are beneath thee (> to descend)');
      this._showDropPanel('— Look —',
        parts.length ? parts.map(p => '  ' + p) : ['  Naught stirs in sight.']);
    }

    // v0.9.4 (#16): examine a held item — reads its description in the
    // mock-archaic register. Item `desc` fields already exist; this surfaces
    // them. Word-wraps into the drop-panel.
    // v1.19: fire/load missile weapon. The 19th slot 'loaded' holds the
    // ammunition. Slothmud-flavor trick: load while bow is wielded, then
    // unwield bow and wield a melee — the loaded arrow remains. When [f]
    // is pressed:
    //   - If loaded slot is empty: prompt for ammo from inventory to load
    //   - If loaded slot has ammo AND wielded is a ranged weapon: fire
    //     in chosen direction (consumes 1 from loaded stack)
    //   - If loaded but NO ranged wielded: tell player they have ammo
    //     ready but nothing to launch it
    _fireOrLoad() {
      const RANGED_KINDS = new Set(['short_bow', 'long_bow', 'light_crossbow', 'sling']);
      const wielded = this.equipment && this.equipment.wielded;
      const wieldedKind = wielded ? wielded.kind : null;
      const isRangedWielded = wieldedKind && RANGED_KINDS.has(wieldedKind);
      const loaded = this.equipment && this.equipment.loaded;

      if (!loaded) {
        // Load mode — pick ammo from inventory.
        const ammoIdx = this._invByPredicate(it => {
          const def = G[it.kind];
          return def && def.slot === 'ammo';
        });
        if (ammoIdx.length === 0) {
          this._addMessage('Thou hast no missile-ammunition to load.');
          return;
        }
        this._promptItem('Load which ammunition?', ammoIdx, (idx) => {
          const it = this.inventory[idx];
          const def = G[it.kind];
          // Move one copy into the loaded slot. Loaded slot can stack.
          const existing = this.equipment.loaded;
          if (existing && existing.kind === it.kind) {
            existing.count = (existing.count || 1) + 1;
          } else if (!existing) {
            this.equipment.loaded = { kind: it.kind, count: 1 };
          } else {
            this._addMessage('The loaded slot already holds ' +
              (G[existing.kind] ? G[existing.kind].name : existing.kind) +
              '. Fire or empty it first.');
            return;
          }
          this._consumeOne(idx);
          this._addMessage('Rixlor nocks a ' + def.name + '. (Loaded slot, ×' +
                           this.equipment.loaded.count + ')');
          if (!isRangedWielded) {
            this._addMessage('  (Wield a bow or sling to fire it. The arrow waits.)');
          }
          if (global.SFX) global.SFX.click && global.SFX.click();
        });
        return;
      }
      // Loaded has ammo — try to fire.
      if (!isRangedWielded) {
        this._addMessage('Thou hast a ' +
          (G[loaded.kind] ? G[loaded.kind].name : loaded.kind) +
          ' nocked, but no bow or sling in hand.');
        return;
      }
      // Prompt direction, fire, consume one.
      this._promptDirection('Fire which way?', (dx, dy) => {
        // Trace up to 8 cells, hit first hostile entity in line.
        let tx = this.player.x, ty = this.player.y;
        let target = null;
        for (let r = 1; r <= 8; r++) {
          tx += dx; ty += dy;
          if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) break;
          const t = this.map.grid[ty] && this.map.grid[ty][tx];
          if (t === '#') break;
          const blocker = this.entities.find(e => e.hp > 0 && e.x === tx && e.y === ty);
          if (blocker) { target = blocker; break; }
        }
        // Consume one ammo regardless of hit/miss.
        const ammoDef = G[loaded.kind];
        loaded.count = (loaded.count || 1) - 1;
        if (loaded.count <= 0) this.equipment.loaded = null;
        const ammoName = ammoDef ? ammoDef.name : 'missile';
        if (!target) {
          this._addMessage('The ' + ammoName + ' flies into the dark.');
        } else if (target.tame || target.merchant) {
          this._addMessage('Rixlor pulls the shot. (Thou wouldst not loose at a friend.)');
        } else {
          // Damage: wielded bow ATK + 1d3
          const wieldedDef = G[wieldedKind] || {};
          const dmg = Math.max(1, (wieldedDef.atk || 1) + Math.floor(Math.random() * 3));
          target.hp -= dmg;
          this._addMessage('The ' + ammoName + ' strikes the ' + target.name + ' (-' + dmg + ').');
          if (target.hp <= 0) {
            this._addMessage('  The ' + target.name + ' falls.');
            this.player.kills = (this.player.kills || 0) + 1;
            this.player.score = (this.player.score || 0) + (target.maxhp || 5);
            this.corpses.push({ x: target.x, y: target.y, kind: target.kind });
          }
        }
        if (global.SFX) global.SFX.click && global.SFX.click();
        this._tickWorld();
      });
    }

    _examine() {
      if (!this.inventory || this.inventory.length === 0) {
        this._addMessage('Thou bearest naught to examine.');
        return;
      }
      this._promptItem('Examine which?', this.inventory.map((it, i) => i), (idx) => {
        const it = this.inventory[idx];
        const def = G[it.kind] || {};
        const name = def.name || it.kind;
        const desc = def.desc || 'Thou turnest it over, and it tells thee nothing.';
        // Append live state for charged/worn items.
        const extra = [];
        if (def.slot === 'wand' || def.slot === 'rod' || def.slot === 'staff') {
          const ch = (it.charges === undefined) ? def.charges : it.charges;
          extra.push('Charges remaining: ' + ch + '.');
        }
        // v1.4: equipment lives in this.equipment, not this.inventory, so a
        // "currently worn" hint here would never fire for an inventory item.
        // Inventory stack note instead.
        if (it.count && it.count > 1) extra.push('Thou hast ' + it.count + ' of these.');
        // v1.20.16: provenance — moved from inline display to here, where
        // the player can opt-in see it for one item without cluttering
        // the main inventory listing.
        if (it.sources && it.sources.length) {
          extra.push('Origin: ' + it.sources.join(', ') + '.');
        }
        // Wrap the description across lines for the panel.
        const words = desc.split(' ');
        const wrapped = [];
        let cur = '';
        for (const w of words) {
          if ((cur + ' ' + w).trim().length > 44) { wrapped.push('  ' + cur.trim()); cur = w; }
          else cur += ' ' + w;
        }
        if (cur.trim()) wrapped.push('  ' + cur.trim());
        const lines = ['  ' + def.ch + '  ' + name, ''].concat(wrapped);
        if (extra.length) { lines.push(''); extra.forEach(e => lines.push('  ' + e)); }
        this._showDropPanel('— Examine —', lines);
        // v1.3: also pop a 3D inspector showing a procedural model of the
        // item. Hidden when the drop panel closes.
        if (global.Inspect3D) global.Inspect3D.show(def.slot || 'box', name);
      });
    }

    // ─── Center-top dropdown panels (v0.8.18) ─────────────────────────────
    // Inventory (i) and Equipment (e) now drop down from the top-center of
    // the screen instead of crowding the right-edge HUD. Any key closes.
    _showDropPanel(title, lines, mode) {
      this._closeDropPanel();  // only one at a time
      // v1.20.17: mode tracks what kind of panel this is, so context
      // keys can fire from it ([d] drop in inventory, [t] take-off
      // in equipment). Other panels (look/examine) have no context key.
      this._panelMode = mode || null;
      const W = this.W;
      const panelW = 460;
      const panelX = W / 2;
      const lineH = 22;
      const padTop = 46, padBot = 20;
      const panelH = padTop + Math.max(1, lines.length) * lineH + padBot;
      const panelY = 8 + panelH / 2;  // hangs from the very top, centered

      this.dropPanel = this.add.container(0, 0).setDepth(8000);
      const bg = this.add.rectangle(panelX, panelY, panelW, panelH, 0x14110d, 0.97)
        .setStrokeStyle(2, 0xb8893c, 1).setDepth(8000);
      this.dropPanel.add(bg);
      const titleTxt = this.add.text(panelX, 8 + 22, title, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '18px', color: '#b8893c', fontStyle: 'italic'
      }).setOrigin(0.5, 0.5).setDepth(8001);
      this.dropPanel.add(titleTxt);
      for (let i = 0; i < lines.length; i++) {
        const t = this.add.text(panelX - panelW/2 + 28, padTop + i * lineH,
          lines[i], {
            fontFamily: '"Courier New", monospace',
            fontSize: '13px', color: '#d8c9a7',
            wordWrap: { width: panelW - 56 }
          }).setDepth(8001);
        this.dropPanel.add(t);
      }
      const hint = this.add.text(panelX, panelY + panelH/2 - 14,
        '— press any key to close —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '11px', color: '#6a5a44', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(8001);
      this.dropPanel.add(hint);
      this.dropPanelOpen = true;
    }

    _closeDropPanel() {
      if (this.dropPanel) {
        try { this.dropPanel.destroy(); } catch (e) {}
        this.dropPanel = null;
      }
      this.dropPanelOpen = false;
      if (global.Inspect3D) global.Inspect3D.hide();
    }

    _showInventory() {
      if (!this.inventory || this.inventory.length === 0) {
        this._showDropPanel('— Inventory —', ['  (thy pack is empty)']);
        return;
      }
      const lines = [];
      for (let i = 0; i < this.inventory.length; i++) {
        const def = G[this.inventory[i].kind];
        const letter = String.fromCharCode(97 + i);
        // v1.20.16: wand charges shown after the name; consumable counts as before.
        let qty = '';
        if (this.inventory[i].count && this.inventory[i].count > 1) {
          qty = '  ×' + this.inventory[i].count;
        } else if (this.inventory[i].charges !== undefined && this.inventory[i].charges > 0) {
          qty = '  (' + this.inventory[i].charges + ' charges)';
        }
        lines.push('  ' + letter + ')  ' + def.ch + '  ' + def.name + qty);
      }
      // v1.20.16: sources moved out of inline display (the user found
      // it obnoxious). They're now surfaced via the examine path
      // (_promptItem on a specific letter shows the item's provenance).
      lines.push('');
      lines.push('  [d]  drop an item    [x]  examine an item    [Backspace] close');
      this._showDropPanel('— Inventory  (' + this.inventory.length + '/' + INV_CAP + ' stacks) —', lines, 'inventory');
    }

    _showEquipment() {
      // v1.4: display every SlothMUD wear position. Empty slots show "(nothing)".
      // Two columns for readability (18 slots is a lot).
      const lines = [];
      const colA = [];
      const colB = [];
      const half = Math.ceil(WEAR_SLOTS.length / 2);
      WEAR_SLOTS.forEach((slot, i) => {
        const eq = this.equipment[slot];
        const def = eq ? G[eq.kind] : null;
        const label = SLOT_LABEL[slot].padEnd(18);
        const body = def ? def.ch + ' ' + def.name : '—';
        const line = '  ' + label + body;
        if (i < half) colA.push(line); else colB.push(line);
      });
      // Interleave for two-column layout
      const rows = Math.max(colA.length, colB.length);
      for (let r = 0; r < rows; r++) {
        const a = (colA[r] || '').padEnd(46);
        const b = colB[r] || '';
        lines.push(a + b);
      }
      lines.push('');
      lines.push('  ATK ' + this.player.atk + '   DEF ' + this.player.def);
      if (this.ward) lines.push('  Ward    :  active (next blow turns)');
      lines.push('');
      lines.push('  [t]  take off an item    [Backspace] close');
      this._showDropPanel('— Equipment —', lines, 'equipment');
    }

    // ─── Inventory helpers ────────────────────────────────────────────────
    _invByPredicate(pred) {
      const out = [];
      for (let i = 0; i < this.inventory.length; i++) {
        if (pred(this.inventory[i])) out.push(i);
      }
      return out;
    }

    // v1.4: legacy helper, now equivalent to consuming one stack instance.
    // Kept as an alias so any straggler callers still work.
    _removeFromInventory(idx) { this._consumeOne(idx); }

    _promptItem(prompt, indices, callback, opts) {
      // Set up a one-shot key listener that maps a-z to inventory indices.
      this._pendingPrompt = { prompt, indices, callback };
      // v1.8/v1.10: show names + brief description for each offered item,
      // not just the letters. v1.10 also marks the prompt-block with a
      // visible separator so the player can tell where their action log
      // ends and the menu begins — fixes the "log seems stale" complaint
      // where prompt listings were pushed onto the main log and pushed
      // earlier real events out of view.
      // v1.19: when opts.showSlotDeltas is true, each candidate is
      // followed by the stat delta vs whatever currently occupies its
      // target slot — so the player can compare gear at the moment of
      // decision. Example:
      //   c) salt-honed spear (+2 ATK)
      //        Δ vs rusted dagger: +1 ATK
      this._addMessage('───────────────');
      this._addMessage(prompt);
      const showSlotDeltas = !!(opts && opts.showSlotDeltas);
      for (const i of indices) {
        const it = this.inventory[i];
        if (!it) continue;
        const def = G[it.kind];
        if (!def) continue;
        const letter = String.fromCharCode(97 + i);
        const qty = (it.count && it.count > 1) ? ' ×' + it.count : '';
        const fx = [];
        if (def.hp)    fx.push('+' + def.hp + ' HP');
        if (def.hunger) fx.push('+' + def.hunger + ' hunger');
        if (def.cure_poison) fx.push('cures poison');
        if (def.atk)   fx.push('+' + def.atk + ' ATK');
        if (def.def)   fx.push('+' + def.def + ' DEF');
        if (def.maxhp) fx.push('+' + def.maxhp + ' max HP');
        if (def.charges !== undefined) fx.push((it.charges !== undefined ? it.charges : def.charges) + ' charges');
        const fxStr = fx.length ? ' (' + fx.join(', ') + ')' : '';
        this._addMessage('  ' + letter + ') ' + def.name + qty + fxStr);
        // v1.19: slot-diff for wearable comparisons.
        if (showSlotDeltas && SLOT_OF[def.slot] !== undefined) {
          const targetSlot = this._resolveWearSlot(def.slot);
          if (targetSlot) {
            const prior = this.equipment[targetSlot];
            const oldDef = prior ? G[prior.kind] : null;
            const dAtk = (def.atk || 0) - (oldDef && oldDef.atk || 0);
            const dDef = (def.def || 0) - (oldDef && oldDef.def || 0);
            const dHp  = (def.hp  || 0) - (oldDef && oldDef.hp  || 0);
            const parts = [];
            if (dAtk) parts.push((dAtk > 0 ? '+' : '') + dAtk + ' ATK');
            if (dDef) parts.push((dDef > 0 ? '+' : '') + dDef + ' DEF');
            if (dHp)  parts.push((dHp  > 0 ? '+' : '') + dHp  + ' HP');
            const vs = prior ? (oldDef ? oldDef.name : prior.kind) : 'empty slot';
            if (parts.length > 0) {
              this._addMessage('       Δ vs ' + vs + ': ' + parts.join(', '));
            } else if (prior) {
              this._addMessage('       Δ vs ' + vs + ': no change');
            } else {
              this._addMessage('       Δ vs ' + vs + ': fills slot');
            }
          }
        }
      }
      this._addMessage('  [Backspace] (or Esc) to cancel.');
    }

    _promptDirection(prompt, callback) {
      this._pendingDirPrompt = { prompt, callback };
      this._addMessage(prompt + ' (direction: hjkl/yubn/arrows, [Backspace] to cancel)');
    }

    // v1.20.18: place embedded treasures + tunneling-only unique items
    // in wall cells. Algorithm: collect every '#' wall cell, score by
    // its "wall depth" (how many adjacent walls it has — 4 = pure
    // interior wall, fewer = closer to a corridor), then pick treasure
    // sites from highest-depth cells preferentially. Place 4-6 treasures
    // and 1 unique tunneling-only item (only on later biomes).
    _spawnEmbeddedTreasures() {
      if (!this.map || !this.map.grid) return [];
      const grid = this.map.grid;
      const rows = grid.length;
      const cols = grid[0] ? grid[0].length : 0;
      // Score wall cells by adjacency depth.
      const shallow = [];   // depth 4-5: adjacent to corridor, the
                            // "vein-tip" that hints at the mechanic
      const deep = [];      // depth 6+: pure interior, the rich finds
      for (let y = 1; y < rows - 1; y++) {
        for (let x = 1; x < cols - 1; x++) {
          if (grid[y][x] !== '#') continue;
          let walls = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              if (grid[y + dy] && grid[y + dy][x + dx] === '#') walls++;
            }
          }
          if (walls >= 6) deep.push({ x, y, depth: walls });
          else if (walls >= 4) shallow.push({ x, y, depth: walls });
        }
      }
      // Shuffle both pools.
      function shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
      }
      shuffle(shallow);
      shuffle(deep);
      if (shallow.length === 0 && deep.length === 0) return [];
      const out = [];
      // Treasure kinds — biased toward gems (high-value cycling)
      const TREASURE_KINDS = ['embedded_coins', 'embedded_coins',
                              'embedded_diamond', 'embedded_ruby',
                              'embedded_sapphire', 'embedded_emerald'];
      // Place 1-2 shallow (visible vein-tips) so player discovers the
      // mechanic, plus 3-4 deep ones (the real rewards).
      const shallowCount = Math.min(shallow.length, 1 + Math.floor(Math.random() * 2));
      const deepCount = Math.min(deep.length, 3 + Math.floor(Math.random() * 2));
      for (let i = 0; i < shallowCount; i++) {
        const kind = TREASURE_KINDS[Math.floor(Math.random() * TREASURE_KINDS.length)];
        out.push({ x: shallow[i].x, y: shallow[i].y, kind });
      }
      for (let i = 0; i < deepCount; i++) {
        const kind = TREASURE_KINDS[Math.floor(Math.random() * TREASURE_KINDS.length)];
        out.push({ x: deep[i].x, y: deep[i].y, kind });
      }
      // 1 unique tunneling-only item per biome (placed deep, never
      // on a shallow vein-tip — the player has to commit to digging).
      const UNIQUE_BY_BIOME = {
        vael:    'veinwarden_mail',
        yshan:   'mirestone_amulet',
        mire:    'deepforge_axe',
        asru:    'pyrelord_gauntlets',
        cinder:  'voidkeel_ring'
      };
      const uniqueKind = UNIQUE_BY_BIOME[this.biome];
      if (uniqueKind && deep.length > deepCount) {
        const c = deep[deepCount];
        out.push({ x: c.x, y: c.y, kind: uniqueKind });
      }
      return out;
    }

    _tickWorld() {
      // Called after a successful action that consumes a turn.
      const p = this.player;
      p.turn += 1;
      p.hunger = Math.max(0, p.hunger - 1);
      // v1.21.19 (#9): NetHack-spirit ambient rumors — rare "you hear /
      // you feel / you sense" lines (reworded for this setting). Non-
      // infringing nods to the classic roguelike sound/rumor idiom.
      if (!this._RUMORS) this._RUMORS = [
        'You hear the distant rustle of papers being filed.',
        'You hear a faint squeak, as of an unoiled cart far off.',
        'You hear the chink of coin counted behind a wall.',
        'You feel a draught, as though a door stood open somewhere below.',
        'You hear water dripping in a measured, patient rhythm.',
        'You sense that you are being inventoried.',
        'You hear something gnawing at the dark.',
        'You feel briefly that the dead are keeping accounts.',
        'You hear a bell, very far away, and then nothing.',
        'You sense the weight of a ledger you have not yet read.',
        'You hear the scrape of a quill that does not stop.',
        'You feel watched by something that does not blink.'
      ];
      if (!this._aftermath && p.turn > 3 && Math.random() < 0.04) {
        this._addMessage(this._RUMORS[Math.floor(Math.random() * this._RUMORS.length)]);
      }
      // v1.5: advance ambient overlay phase so per-cell weather drifts
      // (rain specks, ash, etc.) instead of being a static pattern.
      this._ambientPhase = (this._ambientPhase || 0) + 1;

      // v1.16: passively HINT at an unspoken-to merchant in adjacent
      // range — but DO NOT auto-trigger the greet. Player must press
      // [g] (greet) explicitly. This matches the player's expectation
      // and prevents the "I just wanted to walk past" griping.
      // v1.17.1: the hint is now more prominent (star prefix), and
      // sell-only-mode merchants (already-declined pet) get a periodic
      // refresh-hint every 5 turns so the [s] option doesn't fall off
      // the bottom of the message log and get forgotten.
      const merchant = this.entities.find(e =>
        e.merchant && !e.transmissionDelivered && e.hp > 0 &&
        Math.abs(e.x - p.x) <= 1 && Math.abs(e.y - p.y) <= 1);
      if (merchant) {
        if (!merchant._hintGiven) {
          merchant._hintGiven = true;
          if (merchant._sellOnlyMode) {
            this._addMessage('✦ The ' + (merchant.race || 'elf') + '-merchant remains. ▶ [S] to sell goods to her.');
          } else {
            this._addMessage('✦ An ' + (merchant.race || 'elf') + '-merchant inclines her head.');
            this._addMessage('   ▶ [G] to GREET     ▶ [S] to SELL goods');
          }
        } else if (merchant._sellOnlyMode) {
          // Periodic refresh for sell-only mode. Re-emit every 5 turns
          // so the option stays visible in the scrolling log.
          merchant._lastHintTurn = merchant._lastHintTurn || 0;
          if ((p.turn - merchant._lastHintTurn) >= 5) {
            merchant._lastHintTurn = p.turn;
            this._addMessage('  ✦ (The merchant\'s tray is still set out. [S] to sell.)');
          }
        }
      }

      // ── v1.18: aftermath checks ───────────────────────────────────────
      // Two passes per turn during an aftermath scene:
      //   1) hidden-ambusher reveal — entities flagged with `hidden:true`
      //      and a `revealDist` become hostile when the player draws
      //      close. They were spawned looking like ordinary corpses on
      //      the map (rendered as the husk/corpse glyph) but the
      //      _redrawMap path already shows them as their entity glyph;
      //      what changes here is the narrative "the body wasn't quite
      //      dead" cue + the loss of the hidden tag so AI can move them.
      //   2) dying-tactician proximity — adjacent walk fires their final
      //      transmission once. They have atk:0 and never become hostile.
      if (this.aftermath) {
        for (const e of this.entities) {
          if (e.hp <= 0) continue;
          if (e.hidden && e.revealDist) {
            const d = Math.max(Math.abs(e.x - p.x), Math.abs(e.y - p.y));
            if (d <= e.revealDist) {
              e.hidden = false;
              const verb = e.kind === 'husk' ? 'kindles' :
                           e.kind === 'reflective' ? 'shifts' :
                           e.kind === 'shoal' ? 'rises' :
                           e.kind === 'murmurer' ? 'sits up' : 'stirs';
              this._addMessage('★ The ' + e.name + ' ' + verb + '. (Not dead.)');
              if (global.SFX) global.SFX.break_ && global.SFX.break_();
            }
          }
          if (e.kind === 'tactician_dying' && !e._farewellGiven) {
            const dx = Math.abs(e.x - p.x);
            const dy = Math.abs(e.y - p.y);
            if (dx <= 1 && dy <= 1) {
              e._farewellGiven = true;
              this._showDyingTacticianTransmission(e);
            }
          }
        }
      }

      // ── Poison (Angband-style): deals 1 HP every other turn while active ──
      // v1.20.21: Veinwarden Mail (ignore_poison) makes the wearer immune.
      if (p.poison > 0 && p._ignorePoison) {
        p.poison = 0;
        this._addMessage('The Veinwarden Mail drinks the poison cold. Thy blood runs clean.');
      } else if (p.poison > 0) {
        p.poison -= 1;
        if (p.turn % 2 === 0) {
          p.hp = Math.max(0, p.hp - 1);
          this._addMessage('The poison burns in thy veins. (-1 HP)');
          if (p.hp === 0) return this._gameOver('poison');
        }
        if (p.poison === 0) this._addMessage('The poison passes. Thy blood runs clean.');
      }

      // ── Natural HP regeneration (Angband-style: slow) ──
      // Rixlor recovers 1 HP roughly every 12 turns, but ONLY when:
      //   - not currently poisoned, and
      //   - not starving (hunger > 0), and
      //   - below max HP.
      // Orc-barbarian flavor: hardy but not magical. Resting (waiting with
      // '.') is the practical way to heal up between fights.
      if (p.poison === 0 && p.hunger > 0 && p.hp < p.maxhp) {
        p.regenTick += 1;
        // v0.8.18: the family clan-charm, while carried, quickens the knit
        // (period 12 → 9). _carryCharmBonus() returns 0 if it's been lost.
        // v0.8.19: the elite Kensai-edge shaves it further (regenShave).
        const eliteShave = (this._eliteRogue && this._eliteRogue.active)
          ? this._eliteRogue.regenShave : 0;
        const REGEN_PERIOD = Math.max(4, 12 - this._carryCharmBonus() - eliteShave);
        if (p.regenTick >= REGEN_PERIOD) {
          p.regenTick = 0;
          p.hp = Math.min(p.maxhp, p.hp + 1);
        }
      } else {
        // Starving or poisoned interrupts the slow knit
        p.regenTick = 0;
      }

      // ── Hunger damage ──
      if (p.hunger === 0 && p.turn % 4 === 0) {
        p.hp = Math.max(0, p.hp - 1);
        this._addMessage('Hunger gnaws at thee.');
        if (p.hp === 0) return this._gameOver('hunger');
      }

      this._enemyTurn();
      this._computeVisibility();
      this._redrawMap();
      this._updateHud();
    }

    _tryDescend() {
      if (this.player.x !== this.stairs.x || this.player.y !== this.stairs.y) {
        this._addMessage('No stairs here.');
        return;
      }
      this.player.score += 200;
      // v1.6: SURFACE MODE — the "stairs" glyph is the planet beacon.
      // Reaching it exits to the configured next scene (e.g. the Vael
      // surface → Battle of the Rains). No multi-level descent.
      if (this.surface && this.exitsTo) {
        this._addMessage('Rixlor reaches the beacon. The host gathers behind him.');
        if (global.RIXLOR) global.RIXLOR.gainFromDescent(1); // small renown bump
        const beaconKey = this.biome + '_surface_beacon';
        const beaconLines = (global.BARGRIVYEK_TRANSMISSIONS &&
                             global.BARGRIVYEK_TRANSMISSIONS[beaconKey]) ||
          ['Good, Hewer. The beacon flares; the host gathers. Stand the line now.'];
        // v1.14: Bargrivyek's mission stipend for reaching the beacon
        // scales by planet (deeper planes pay more). The coin lands in
        // MONEY on transmission-close via the new coinReward channel.
        const BEACON_PAYOUTS = {
          vael:  { gp: 20 },
          yshan: { gp: 30 },
          mire:  { gp: 40 },
          asru:  { gp: 50 },
          cinder:{ gp: 75 },     // Cinder Ladder — mercenary pricing
          lastdoor:{ gp: 100 }   // Last Door — climactic
        };
        const coinReward = BEACON_PAYOUTS[this.biome] || { gp: 15 };
        this.transmissionCard = new TransmissionCard(this);
        this.transmissionCard.show({
          speaker: 'bargrivyek',
          lines: beaconLines,
          coinReward: coinReward,
          onClose: () => {
            // v1.14: log the actual coin transfer so the player sees it
            // (HUD updates next turn but the message log catches it now).
            const payoutGp = coinReward.gp || 0;
            this._addMessage('Bargrivyek\'s coin-bearer presses a purse into thy hand. (+' + payoutGp + ' gp)');
            // v1.9: stash the player's inventory onto the persistent
            // RIXLOR entity so BattleScene can use items (heal_potion,
            // scroll_ward) via the new q/r keys in battle.
            if (global.RIXLOR && this.inventory) {
              global.RIXLOR.inventory = this.inventory.map(it => ({ ...it }));
            }
            // v1.12: stash tame entities as pets — BattleScene spawns
            // them as friendly squads.
            // v1.19: pets now also carry level + xp + race for cross-
            // scene leveling. The pet's race (for charmed merchants) and
            // _charmedMerchant flag also travel.
            if (global.RIXLOR && this.entities) {
              global.RIXLOR.pets = this.entities
                .filter(e => e.tame && e.hp > 0)
                .map(e => ({
                  kind: e.kind,
                  // v1.16: don't double-"thy" — charmed merchants already
                  // got their name set to "thy <race>-companion" by the
                  // charm path. Regular tame creatures get the prefix.
                  name: /^thy /i.test(e.name) ? e.name : ('thy ' + e.name),
                  hp: e.hp, maxhp: e.maxhp,
                  atk: e.atk,
                  level: e.level || 1,
                  xp: e.xp || 0,
                  race: e.race || null,
                  _charmedMerchant: !!e._charmedMerchant
                }));
            }
            // v1.15: tick Takalu's omen — this scene counted.
            if (global.MONEY && global.MONEY.tickOmenOnSceneExit()) {
              // (Expired this scene — the message log already captured
              // the boon that was paid out, no further notification needed
              // here since the scene is fading out anyway.)
            }
            this.cameras.main.fade(900, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
              // v1.18→v1.19: propagate FULL player state forward. Not
              // just stats — inventory, equipment, status (poison/hunger/
              // ward/litTorch), and the pets are also stashed on RIXLOR
              // for the next scene to consume.
              const carry = Object.assign({}, this.exitsToData || {});
              carry.playerState = this._packPlayerState();
              this.scene.start(this.exitsTo, carry);
            });
          }
        });
        return;
      }
      // Parse current level number out of "Mines L<n>"
      const curN = parseInt(this.player.chapter.split('L')[1] || '1', 10);

      // v0.8: after Mines L3 the "trial of the deep" routes to Dream 1
      // (Takālu's first appearance). For levels 1 and 2 we descend normally.
      if (curN >= 3) {
        this._addMessage('A great weight cometh over thee. Thou slumberest…');
        global.MUSIC.playKey('bgm01');
        // Pre-dream Bargrivyek transmission
        this.transmissionCard = new TransmissionCard(this);
        this.transmissionCard.show({
          speaker: 'bargrivyek',
          lines: global.BARGRIVYEK_TRANSMISSIONS.mines_lv3_trial ||
                 ['Sleep cometh upon thee, Hewer. It is well. Listen to what speaketh in the dark.'],
          onClose: () => {
            // v1.15: this scene counted — tick omen.
            if (global.MONEY) global.MONEY.tickOmenOnSceneExit();
            this.cameras.main.fade(900, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
              this.scene.start('DreamScene', {
                dreamId: 1,
                playerState: this._exportState()
              });
            });
          }
        });
        return;
      }
      // Otherwise descend normally — but first, a distinct Bargrivyek
      // transmission for each descent (v0.8.16). These are written to
      // double as foreshadowing: innocuous mentorship on first read,
      // dense spoilers on re-read once the player knows the whole arc.
      const nextN = curN + 1;
      const descentKey = (curN === 1) ? 'mines_lv2_descent'
                       : (curN === 2) ? 'mines_lv3_descent'
                       : null;
      const descendNow = () => {
        // v0.8.17: carry the full player state + inventory forward through
        // the restart. Setting chapter to the next level here, then passing
        // it via the `descent` payload, is what stops the level-1 loop.
        // v0.8.19: descending is genre progress — award renown.
        if (global.RIXLOR) {
          this._announceRenown(global.RIXLOR.gainFromDescent(nextN));
          global.RIXLOR.pushCore(this.player);
        }
        // v1.15: tick Takalu's omen — this level counted.
        if (global.MONEY) global.MONEY.tickOmenOnSceneExit();
        this.player.chapter = 'Mines L' + nextN;
        this.scene.restart({
          descent: {
            player: this.player,
            inventory: this.inventory,
            equipment: this.equipment,
            litTorch: this.litTorch,
            ward: this.ward,
            biome: this.biome
          }
        });
      };
      if (descentKey && global.BARGRIVYEK_TRANSMISSIONS[descentKey]) {
        this.transmissionCard = new TransmissionCard(this);
        this.transmissionCard.show({
          speaker: 'bargrivyek',
          lines: global.BARGRIVYEK_TRANSMISSIONS[descentKey],
          onClose: descendNow
        });
      } else {
        descendNow();
      }
    }

    // v0.8.18: a single uniform "carried state" object used both for
    // cross-scene playerState handoff and for save slots. Keeping the
    // shape identical everywhere means inventory + the family talisman
    // persist through the ENTIRE game, not just within the Mines.
    _exportState() {
      // v0.8.19: keep the persistent core's body in sync on every handoff.
      if (global.RIXLOR) global.RIXLOR.pushCore(this.player);
      return {
        // flatten the player fields at the top level (legacy consumers
        // like HighScoreScene read playerState.score directly)…
        hp: this.player.hp, maxhp: this.player.maxhp,
        atk: this.player.atk, def: this.player.def,
        xp: this.player.xp, level: this.player.level,
        kills: this.player.kills, score: this.player.score,
        hunger: this.player.hunger, poison: this.player.poison,
        regenTick: this.player.regenTick,
        chapter: this.player.chapter,
        // …and also nest the whole thing so MinesScene can rehydrate fully.
        player: Object.assign({}, this.player),
        inventory: this.inventory.map(it => ({ ...it })),
        equipment: JSON.parse(JSON.stringify(this.equipment || {})),
        litTorch: this.litTorch,
        ward: this.ward
      };
    }

    _save(slotName) {
      if (global.RIXLOR) global.RIXLOR.pushCore(this.player);
      const ok = global.SAVE.saveSlot(slotName || 'autosave', {
        scene: 'MinesScene',
        chapter: this.player.chapter,
        // v1.21.4: persist the SCENE POSITION, not just the player.
        // Without these, load always regenerated the default jord
        // underground L1 (the "beginning") even though Rixlor kept his
        // level/gear. Now load restores the right biome, mode, depth,
        // and onward exit so the run resumes at the saved stage.
        biome: this.biome,
        surface: !!this.surface,
        aftermath: !!this.aftermath,
        depth: this.player.depth,
        exitsTo: this.exitsTo || null,
        exitsToData: this.exitsToData || null,
        player: this.player,
        inventory: this.inventory,
        equipment: this.equipment,
        litTorch: this.litTorch,
        ward: this.ward,
        whetstone: global.WHETSTONE.engraved,
        rixlor: global.RIXLOR ? global.RIXLOR.serialize() : null,  // v0.8.19
        money: global.MONEY ? global.MONEY.serialize() : null      // v1.34: preserve coin purse
      });
      const label = (slotName && slotName !== 'autosave') ? ('"' + slotName + '"') : '';
      this._addMessage(ok ? ('Saved ' + label).trim() + '.' : 'Save failed.');
    }

    // v0.9.1: named save — prompt the player for a slot name, then save.
    // Uses a free-text capture mode (this._nameEntry) distinct from the
    // single-letter _pendingPrompt state-machine.
    _beginNamedSave() {
      this._nameEntry = { buffer: '', kind: 'save' };
      this._addMessage('Name this save (type, ENTER to confirm, ESC to cancel): _');
    }

    _nameEntryKey(e) {
      const ne = this._nameEntry;
      if (e.key === 'Escape') {
        this._nameEntry = null;
        this._addMessage('Save cancelled.');
        return;
      }
      if (e.key === 'Enter') {
        const name = (ne.buffer || '').trim().slice(0, 20) || 'autosave';
        this._nameEntry = null;
        this._save(name);
        return;
      }
      if (e.key === 'Backspace') {
        ne.buffer = ne.buffer.slice(0, -1);
      } else if (e.key.length === 1 && /[A-Za-z0-9 _\-]/.test(e.key) && ne.buffer.length < 20) {
        ne.buffer += e.key;
      }
      this._addMessage('Name this save: ' + ne.buffer + '_', true);
    }

    // v1.18: dying-tactician adjacent trigger — show their final words
    // via TransmissionCard. Lines come from
    // global.AFTERMATH_TRANSMISSIONS[transmissionKey] (lore.js).
    _showDyingTacticianTransmission(entity) {
      const key = entity.transmissionKey;
      const lines = (global.AFTERMATH_TRANSMISSIONS && global.AFTERMATH_TRANSMISSIONS[key])
                 || ['(They look at thee. They die without speaking.)'];
      if (!this.transmissionCard) {
        // Fallback: drop the lines into the message log.
        this._addMessage('───────────────');
        for (const ln of lines) this._addMessage(ln);
        return;
      }
      this.transmissionCard.show({
        speaker: 'enemy',
        lines: lines,
        onClose: () => {
          // The tactician dies AFTER speaking. Replace them on the map
          // with a corpse marker that's no longer interactive.
          entity.hp = 0;
          entity.kind = 'corpse';
          entity.name = entity.name.replace(/ \(.*\)$/, '') + ' (dead)';
          this._redrawMap && this._redrawMap();
        }
      });
    }

    // v1.21.21 (#9): NetHack-style prayer. Help-only by design — it never
    // punishes (so it can't grief a struggling player) but answers only
    // when Rixlor is genuinely in trouble, and not often.
    _pray() {
      const p = this.player;
      const now = p.turn || 0;
      if (p._prayedTurn != null && (now - p._prayedTurn) < 250) {
        this._addMessage('Thou hast prayed too recently. Bargrivyek\'s ledger is closed to thee for now.');
        return;
      }
      p._prayedTurn = now;
      const inTrouble = (p.hp <= Math.ceil(p.maxhp * 0.25)) || (p.hunger <= 25);
      if (inTrouble) {
        const heal = Math.ceil(p.maxhp * 0.4);
        p.hp = Math.min(p.maxhp, p.hp + heal);
        let msg = 'Thou kneelest and pray to Bargrivyek. A cold accounting-light settles over thee — thy wounds close (+' + heal + ' HP)';
        if (p.hunger <= 25) { p.hunger = Math.min(100, p.hunger + 55); msg += ', and thy hunger eases'; }
        this._addMessage(msg + '. "The account is not yet closed," it seems to say.');
        if (global.SFX) global.SFX.click && global.SFX.click();
      } else {
        this._addMessage('Thou pray to Bargrivyek. The silence is orderly. "Thy account is in balance — ask again when it is not."');
      }
    }

    _gameOver(reason) {
      this._addMessage('Rixlor falleth. (' + reason + ')');
      // v1.21.20 (#9): a gravestone epitaph, NetHack-style (reworded).
      const EPITAPHS = [
        'Here lies Rixlor. He should not have eaten that.',
        'Here lies Rixlor, who counted on one more turn.',
        'R.I.P. Rixlor — killed by ' + reason + ', as the ledger foretold.',
        'Here lies Rixlor. The cisterns kept his name; the war kept the rest.',
        'Here lies Rixlor, a fine orc, undone by arithmetic.',
        'Rest in peace, Rixlor. Bargrivyek\'s books are balanced.',
        'Here lies Rixlor. He hoarded tripe and trusted no merchant.',
        'Here lies an orc who looked, but did not look long enough.'
      ];
      this._addMessage('  ⚰  ' + EPITAPHS[Math.floor(Math.random() * EPITAPHS.length)]);
      this.time.delayedCall(800, () => {
        this.cameras.main.fade(900, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          // Save score, jump to hi-score scene
          this.scene.start('HighScoreScene', {
            score: this.player.score,
            chapter: this.player.chapter,
            kills: this.player.kills
          });
        });
      });
    }

    _returnToSplash() {
      if (global.Inspect3D) global.Inspect3D.hide();
      this.cameras.main.fade(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('SplashScene');
      });
    }

    // v1.8: ESC always confirms before quitting (per user directive).
    // First ESC arms; second ESC within 3 seconds aborts. Score is still
    // eligible for the high-scores list — we route through ReportCard,
    // which forwards qualifying scores to the initials-entry screen.
    _confirmAbort() {
      if (this._abortArmed) {
        this._abortArmed = false;
        this._abortToScore();
        return;
      }
      this._abortArmed = true;
      this._addMessage('Press ESC again to abandon the run. Thy score will be recorded.');
      this.time.delayedCall(3000, () => { this._abortArmed = false; });
    }

    _abortToScore() {
      if (global.Inspect3D) global.Inspect3D.hide();
      this.cameras.main.fade(600, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        // Carry the player's current score + renown into the report card.
        // The report card forwards qualifying scores to HighScoreScene's
        // initials-entry path. Pure aborts (where they ESC'd) still count.
        const score = this.player ? (this.player.score || 0) : 0;
        const kills = this.player ? (this.player.kills || 0) : 0;
        const turns = this.player ? (this.player.turn || 0) : 0;
        this.scene.start('ReportCardScene', {
          cause: 'abandoned-run',
          finalScore: score,
          kills, turns,
          fromAbort: true
        });
      });
    }
  }

  global.MinesScene = MinesScene;
})(window);
