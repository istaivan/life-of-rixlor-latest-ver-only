/* RixlorEntity.js — Life of Rixlor v0.8.19
 *
 * THE PERSISTENT CROSS-GENRE CHARACTER CORE.
 *
 * The problem this solves: Life of Rixlor is a roguelike that periodically
 * becomes other genres (Total-War-style mass battles, a dream tactic-puzzle,
 * a social Firenight, a stealth chase) and finally becomes ALL of them at
 * once in Act V (Old Thalos vs Undead Midgaard, with the scribe betrayal).
 * Rixlor must feel like ONE growing character across all of it — the way a
 * Shogun: Total War general can train into an elite Kensai whose personal
 * prowess then matters on the strategic map, not just in one battle.
 *
 * The model:
 *
 *   CORE (the roguelike projection)
 *     hp / maxhp / atk / def / level — what MinesScene reads & writes
 *     directly. This is "Rixlor's body."
 *
 *   RENOWN (the shared currency)
 *     A single number every genre feeds into, regardless of how that genre
 *     measures achievement. Killing in the Mines, mastering a dream
 *     doctrine, winning a Total-War battle, surviving the chase — all award
 *     Renown via genre-specific converters. Renown is "Rixlor's legend."
 *     Crossing Renown thresholds promotes his RANK and, past a high tier,
 *     awards the elite KENSAI mantle (an analogue applied per-genre).
 *
 *   GENRE LAYERS (activate only in their stage, accumulate forever)
 *     kensai      — battle/Total-War layer: duel + command ratings
 *     oneiromancy — dream layer: doctrine mastery (fire / water / ...)
 *     courtcraft  — Firenight/social layer: standing
 *     flight      — chase layer: nerve
 *     Each layer is dormant outside its stage but its accumulated value
 *     persists and, at Act V, ALL layers are read at once.
 *
 *   THE ELITE ("Kensai") MANTLE
 *     Past Renown tier 4, Rixlor is "elite." What that MEANS is genre-
 *     specific (see eliteEffect(genre)): in a battle he becomes a
 *     duelist-hero unit; in the Mines he gets a combat edge; in the chase
 *     he moves more surely; in Act V, all at once.
 *
 * This module is a global singleton (like WHETSTONE / MUSIC / SAVE),
 * created in BootScene. Scenes pull/push through it instead of inventing
 * their own stat bookkeeping. It serializes into save slots.
 */

(function (global) {
  'use strict';

  // Renown thresholds → rank. Mirrors the in-fiction rank ladder.
  const RANKS = [
    { at: 0,    name: 'Hewer' },
    { at: 40,   name: 'Spear-Sworn' },
    { at: 100,  name: 'Decanus' },
    { at: 200,  name: 'Centurion' },
    { at: 340,  name: 'Bashar' },
    { at: 520,  name: 'Supreme Bashar' },
    { at: 760,  name: 'Hammer' }
  ];

  // Renown tier (0..6) gates the elite mantle. Tier 4 = "elite".
  const ELITE_TIER = 4;

  class RixlorEntity {
    constructor() {
      // ── CORE (roguelike projection) ──
      this.core = {
        level: 1,
        xp: 0,         // legacy roguelike xp (Mines level-ups)
        hp: 18, maxhp: 18,
        atk: 4, def: 1
      };

      // ── RENOWN (shared currency) ──
      this.renown = 0;

      // ── GENRE LAYERS ──
      this.layers = {
        kensai:      { duel: 0, command: 0, battlesWon: 0 },
        oneiromancy: { fire: 0, water: 0, doctrinesMastered: 0 },
        courtcraft:  { standing: 0, namesEngraved: 0 },
        flight:      { nerve: 0, escapes: 0 }
      };

      // Which genre stage is currently active (set by each scene on enter).
      this.activeGenre = 'roguelike';

      // v1.1: the doctrine families Rixlor has learned, gating which battle
      // tactics he can cast. Fire & water come from the two dream lessons;
      // the rest are taught by Takālu before the battles that need them.
      this.knownDoctrines = ['fire', 'water'];

      // v1.1 (#15): the three archetypes the player picks to fight beside
      // Rixlor (F2-F4). Null until chosen at the Choosing Room; battles fall
      // back to a default trio if unset.
      this.chosenSquad = null;

      // v1.1 (#9): archetypes permanently lost this run (permadeath
      // consequence). Filtered out of future parties.
      this.fallen = [];

      // v1.5: Takālu's small prescience gift. Set true after Dream 2
      // ("the underneath of things") completes. In every battle from then
      // on, an enemy commander gathers a visible glow when their next-turn
      // TP is enough to cast a tactic. Mechanic-thin, narrative-heavy.
      this.learnedPrescience = false;

      // v1.9: inventory snapshot from MinesScene, used by BattleScene q/r
      // keys for in-battle item use. Stays empty until MinesScene exits
      // to a battle (it copies its inventory here on the way out).
      this.inventory = [];

      // v1.10: intrinsic abilities gained from eating corpses (NetHack-
      // style). Each entry: { id, name, kind: 'offense'|'defense'|'utility',
      // source: '<species>', desc: '<short>' }. Persistent across saves
      // and used by BattleScene + MinesScene to modify combat behavior.
      this.intrinsics = [];

      // v1.12: pets stashed by MinesScene on exit-to-battle. BattleScene
      // deploys them as friendly squads. Each entry: { kind, name, hp,
      // maxhp, atk }. Reset when a new Mines scene begins.
      this.pets = [];

      // v1.15: Takalu's prescient omens. She doesn't disburse coin like
      // Bargrivyek's quartermaster — she speaks a riddle, and the next
      // 1-3 scenes carry a windfall multiplier on coin/gem spawns. The
      // multiplier expires when `remaining` hits 0.
      // Shape: { remaining: int, multiplier: float, riddle: string }
      // or null when no omen is active.
      this.takaluOmen = null;

      // v1.16: rare tactics unlocked by easter-egg events (currently only
      // merchant-charm by tripe — see MinesScene._attemptMerchantCharm).
      // Each entry: { id, name, desc, source }. BattleScene reads this
      // list when populating the tactic menu.
      this.unlockedTactics = [];
    }

    // v1.1: learn a doctrine family (idempotent).
    learnDoctrine(family) {
      if (this.knownDoctrines.indexOf(family) < 0) this.knownDoctrines.push(family);
    }

    // ─── Genre activation ────────────────────────────────────────────────
    enterGenre(genre) {
      this.activeGenre = genre;
    }

    // ─── Renown & rank ───────────────────────────────────────────────────
    /**
     * Award renown from a genre achievement. `source` is a short tag for
     * logging. Returns an object describing any rank-up / elite-unlock that
     * the award triggered, so the calling scene can announce it.
     */
    awardRenown(amount, source) {
      const beforeRank = this.rankName();
      const beforeElite = this.isElite();
      this.renown += amount;
      const afterRank = this.rankName();
      const afterElite = this.isElite();
      const rankedUp = beforeRank !== afterRank;
      // v1.1 (#10): each promotion grants the next doctrine in a fixed
      // ladder, so a higher-ranked Rixlor commands more of the tactic tree.
      // (Fire/water come from the dreams; promotions add the rest.)
      let learnedDoctrine = null;
      if (rankedUp) {
        const ladder = ['control', 'support', 'force', 'counter', 'siege'];
        for (const d of ladder) {
          if (this.knownDoctrines.indexOf(d) < 0) { this.learnDoctrine(d); learnedDoctrine = d; break; }
        }
      }
      return {
        amount, source,
        rankedUp,
        newRank: afterRank,
        becameElite: !beforeElite && afterElite,
        learnedDoctrine
      };
    }

    rankIndex() {
      let idx = 0;
      for (let i = 0; i < RANKS.length; i++) {
        if (this.renown >= RANKS[i].at) idx = i;
      }
      return idx;
    }
    rankName() { return RANKS[this.rankIndex()].name; }

    // 0..(RANKS.length-1) — used both as rank and as the elite gate.
    tier() { return this.rankIndex(); }
    isElite() { return this.tier() >= ELITE_TIER; }

    /** Progress (0..1) toward the next rank, for HUD bars. */
    rankProgress() {
      const i = this.rankIndex();
      if (i >= RANKS.length - 1) return 1;
      const lo = RANKS[i].at, hi = RANKS[i + 1].at;
      return Math.max(0, Math.min(1, (this.renown - lo) / (hi - lo)));
    }

    // ─── GENRE CONVERTERS ────────────────────────────────────────────────
    // Each converts a genre-native achievement into renown + the relevant
    // layer growth. These are the ONLY way renown is earned, so the
    // "how does he gain XP across genre shifts" question has a single,
    // legible answer per genre.

    // Roguelike (Mines): a kill. Listener kills are worth far more.
    gainFromKill(kind) {
      const r = (kind === 'listener') ? 30 : 4;
      this.layers.kensai.duel += (kind === 'listener') ? 3 : 1;
      return this.awardRenown(r, 'mines:kill:' + kind);
    }

    // Roguelike (Mines): descending a level is progress.
    gainFromDescent(levelN) {
      return this.awardRenown(8, 'mines:descend:L' + levelN);
    }

    // Dream: mastering a doctrine (fire/water/...).
    gainFromDoctrine(doctrine) {
      if (this.layers.oneiromancy[doctrine] !== undefined) {
        this.layers.oneiromancy[doctrine] += 1;
      }
      this.layers.oneiromancy.doctrinesMastered += 1;
      return this.awardRenown(25, 'dream:doctrine:' + doctrine);
    }

    // Total-War battle: a won battle. `margin` 0..1 = how cleanly (squads
    // surviving) — feeds command rating and scales renown.
    gainFromBattle(battleId, margin) {
      const m = Math.max(0, Math.min(1, margin || 0.5));
      const r = Math.round(40 + 40 * m);
      this.layers.kensai.command += Math.round(2 + 3 * m);
      this.layers.kensai.duel += 2;
      this.layers.kensai.battlesWon += 1;
      return this.awardRenown(r, 'battle:' + battleId);
    }

    // Firenight: an engraving / meaningful conversation.
    gainFromEngraving() {
      this.layers.courtcraft.standing += 2;
      this.layers.courtcraft.namesEngraved += 1;
      return this.awardRenown(6, 'firenight:engrave');
    }

    // Chase: surviving the GoingHome extraction.
    gainFromEscape() {
      this.layers.flight.nerve += 5;
      this.layers.flight.escapes += 1;
      return this.awardRenown(30, 'chase:escape');
    }

    // ─── THE ELITE MANTLE, projected per genre ───────────────────────────
    /**
     * What being elite MEANS in the currently-relevant genre. Returns a
     * small descriptor the scene can apply. Genres consult this; non-elite
     * Rixlor gets the null/!active form.
     */
    eliteEffect(genre) {
      const elite = this.isElite();
      switch (genre) {
        case 'roguelike':
          // A Kensai-like edge: small flat bonus to atk and a better
          // regen cadence. Applied as advisory numbers the scene can add.
          return { active: elite, atkBonus: elite ? 2 : 0, regenShave: elite ? 2 : 0,
                   label: elite ? 'Kensai-Edge' : null };
        case 'battle':
          // Rixlor's own squad becomes a duelist-hero: bonus atk + morale
          // aura to adjacent friendly squads.
          return { active: elite, heroAtk: elite ? 4 : 0, moraleAura: elite ? 15 : 0,
                   label: elite ? 'Kensai (hero unit)' : null };
        case 'chase':
          // Surer footing: the diamond spots him at shorter range.
          return { active: elite, spotShrink: elite ? 1 : 0,
                   label: elite ? 'Unflinching' : null };
        case 'firenight':
          // Standing opens doors: more dialogue is available.
          return { active: elite, extraOptions: elite ? 1 : 0,
                   label: elite ? 'Renowned' : null };
        case 'finale':
          // Act V: everything at once. The scene reads all layers.
          return {
            active: elite,
            heroAtk: 4 + Math.floor(this.layers.kensai.duel / 4),
            command: this.layers.kensai.command,
            moraleAura: 15 + this.layers.courtcraft.standing,
            doctrines: this.layers.oneiromancy.doctrinesMastered,
            nerve: this.layers.flight.nerve,
            label: elite ? 'Supreme Bashar of Jord' : 'Tower-Guardian'
          };
        default:
          return { active: elite, label: elite ? 'Elite' : null };
      }
    }

    // ─── CORE <-> roguelike sync ─────────────────────────────────────────
    // MinesScene owns the live roguelike player object during play; on
    // exit it pushes the core stats here, and on entry it pulls them. This
    // keeps the body (hp/atk/def/level) consistent across Mines descents
    // AND any future roguelike-genre stage.
    // v1.21.25: a decent rest at a real infirmary (the spelljammer's
    // surgeons, the capital's healers) — heals Rixlor and his pets UP TO
    // a fraction of their max (never reduces). `ps` is the optional
    // cross-scene transport state to heal in lockstep.
    infirmaryHeal(frac, ps) {
      frac = (frac == null) ? 0.9 : frac;
      if (this.core && this.core.maxhp) {
        const tgt = Math.round(this.core.maxhp * frac);
        if ((this.core.hp || 0) < tgt) this.core.hp = tgt;
      }
      if (ps && ps.maxhp) {
        const tgt = Math.round(ps.maxhp * frac);
        if ((ps.hp || 0) < tgt) ps.hp = tgt;
      }
      if (Array.isArray(this.pets)) {
        for (const p of this.pets) {
          if (!p.maxhp) continue;
          const tgt = Math.round(p.maxhp * frac);
          if ((p.hp || 0) < tgt) p.hp = tgt;
        }
      }
    }

    pullCore() { return Object.assign({}, this.core); }
    pushCore(p) {
      this.core.level = p.level;
      this.core.xp    = p.xp;
      this.core.hp    = p.hp;
      this.core.maxhp = p.maxhp;
      this.core.atk   = p.atk;
      this.core.def   = p.def;
    }

    // ─── Serialization (save slots) ──────────────────────────────────────
    serialize() {
      return JSON.stringify({
        core: this.core, renown: this.renown,
        layers: this.layers, activeGenre: this.activeGenre,
        knownDoctrines: this.knownDoctrines,
        chosenSquad: this.chosenSquad,
        fallen: this.fallen,
        learnedPrescience: this.learnedPrescience,
        // v1.9: persist the inventory snapshot so it survives save/load
        // and can be used in BattleScene (q/r keys for potions/scrolls).
        inventory: this.inventory || [],
        // v1.10: persistent intrinsics from eating corpses.
        intrinsics: this.intrinsics || [],
        // v1.12: pets carried into the next battle.
        pets: this.pets || [],
        // v1.15: Takalu's active omen state.
        takaluOmen: this.takaluOmen || null,
        // v1.16: rare tactics from easter-egg unlocks.
        unlockedTactics: this.unlockedTactics || []
      });
    }
    static deserialize(str) {
      const e = new RixlorEntity();
      try {
        const o = JSON.parse(str);
        if (o.core) e.core = o.core;
        if (typeof o.renown === 'number') e.renown = o.renown;
        if (o.layers) e.layers = Object.assign(e.layers, o.layers);
        if (o.activeGenre) e.activeGenre = o.activeGenre;
        if (Array.isArray(o.knownDoctrines)) e.knownDoctrines = o.knownDoctrines;
        if (Array.isArray(o.chosenSquad)) e.chosenSquad = o.chosenSquad;
        if (Array.isArray(o.fallen)) e.fallen = o.fallen;
        if (typeof o.learnedPrescience === 'boolean') e.learnedPrescience = o.learnedPrescience;
        if (Array.isArray(o.inventory)) e.inventory = o.inventory;
        if (Array.isArray(o.intrinsics)) e.intrinsics = o.intrinsics;
        if (Array.isArray(o.pets)) e.pets = o.pets;
        if (o.takaluOmen && typeof o.takaluOmen === 'object') e.takaluOmen = o.takaluOmen;
        if (Array.isArray(o.unlockedTactics)) e.unlockedTactics = o.unlockedTactics;
      } catch (err) { /* fresh entity on parse failure */ }
      return e;
    }

    // ─── A one-line status string for HUDs ───────────────────────────────
    statusLine() {
      const elite = this.isElite() ? '  ★' : '';
      return this.rankName() + elite + '   Renown ' + this.renown;
    }

    // ─── v1.10: Intrinsic abilities ──────────────────────────────────────
    // Granted by eating species' corpses (NetHack-style). Carried across
    // saves; queried by BattleScene + MinesScene to modify combat.
    hasIntrinsic(id) {
      return this.intrinsics && this.intrinsics.some(x => x.id === id);
    }
    gainIntrinsic(intr) {
      if (!this.intrinsics) this.intrinsics = [];
      if (this.hasIntrinsic(intr.id)) return false;  // already have it
      this.intrinsics.push(intr);
      return true;
    }
    intrinsicTpRegen() {
      // Sum the TP/turn regen bonus from all owned intrinsics.
      // Currently only tide_memory grants +1.
      if (!this.intrinsics) return 0;
      let bonus = 0;
      for (const x of this.intrinsics) {
        if (x.id === 'tide_memory') bonus += 1;
      }
      return bonus;
    }
  }

  global.RixlorEntity = RixlorEntity;
})(window);
