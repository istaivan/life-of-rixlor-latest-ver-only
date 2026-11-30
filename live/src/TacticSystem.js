/* TacticSystem.js — Life of Rixlor v1.1
 *
 * The battle-tactic system, derived from Capcom's Destiny of an Emperor
 * (NES, 1989). See docs/11_battle_tactics.md for the full design and the
 * DoaE → Rixlor mapping. Takālu (the strategist / Zhuge Liang role) teaches
 * Rixlor doctrines in the dreams and before the battles that need them; on
 * the field Rixlor spends TACTIC POINTS (TP) to cast them.
 *
 * IP discipline: mechanics and the Three-Kingdoms-tactician flavor only —
 * never the Chinese tactic names. All names here are orcish/Bargrivyek
 * register originals.
 *
 * This module is pure data + pure functions (no Phaser): the canonical
 * roster, a TP model, "what can I cast right now" filtering, and an effect
 * resolver that returns a plain descriptor the BattleScene applies. Kept
 * Phaser-free so it can be unit-smoke-tested in Node.
 */

(function (global) {
  'use strict';

  // Each tactic: id, name (orcish), doctrine family, tp cost, minRank (the
  // RixlorEntity rank index required), target ('enemy1'|'enemyAll'|'ally1'|
  // 'allyAll'|'self'|'enemyLeader'), kind, and a short archaic blurb.
  // `tier` orders escalation within a family (DoaE single→all progression).
  const TACTICS = [
    // ── FIRE (Lian Huo → Huo Shen) ──
    { id: 'spark',     name: 'Single-Spark',  doctrine: 'fire',  tp: 2,  minRank: 0, tier: 1,
      target: 'enemy1',   kind: 'damage', power: 6,
      blurb: 'A gout of flame upon one foe.' },
    { id: 'sereburn',  name: 'Sere-Burn',     doctrine: 'fire',  tp: 4,  minRank: 1, tier: 2,
      target: 'enemy1',   kind: 'damage', power: 11,
      blurb: 'Fire that clings and will not be beaten out.' },
    { id: 'pyrewind',  name: 'Pyre-Wind',     doctrine: 'fire',  tp: 6,  minRank: 2, tier: 3,
      target: 'enemyAll', kind: 'damage', power: 7,
      blurb: 'A wind of fire across the whole enemy line.' },
    { id: 'ashstorm',  name: 'Ash-Storm',     doctrine: 'fire',  tp: 12, minRank: 4, tier: 4,
      target: 'enemyAll', kind: 'damage', power: 13,
      blurb: 'The sky itself comes down burning.' },

    // ── WATER (Shui Tu → Shui Long) — stronger near water terrain ──
    { id: 'drown',     name: 'Drowning-Hand', doctrine: 'water', tp: 3,  minRank: 0, tier: 1,
      target: 'enemy1',   kind: 'damage', power: 8,  water: true,
      blurb: 'The ground turns to water beneath one foe.' },
    { id: 'undertow',  name: 'Undertow',      doctrine: 'water', tp: 6,  minRank: 2, tier: 2,
      target: 'enemy1',   kind: 'damage', power: 13, water: true,
      blurb: 'A current that pulls a rank under.' },
    { id: 'floodtide',  name: 'Flood-Tide',   doctrine: 'water', tp: 8,  minRank: 3, tier: 3,
      target: 'enemyAll', kind: 'damage', power: 10, water: true,
      blurb: 'A wall of water across the field.' },
    { id: 'rivergod',  name: 'River-God',     doctrine: 'water', tp: 15, minRank: 5, tier: 4,
      target: 'enemyAll', kind: 'damage', power: 18, water: true,
      blurb: 'The river itself rises to answer thee.' },

    // ── SUPPORT (Chi Xin → Jin Xian) ──
    { id: 'knit',      name: 'Knit-Ranks',    doctrine: 'support', tp: 3, minRank: 0, tier: 1,
      target: 'ally1',    kind: 'heal', power: 12,
      blurb: 'Wounds close; a battered squad stands again.' },
    { id: 'knitline',  name: 'Knit-The-Line', doctrine: 'support', tp: 10, minRank: 3, tier: 2,
      target: 'allyAll',  kind: 'heal', power: 14,
      blurb: 'The whole line is made whole.' },

    // ── CONTROL ──
    { id: 'ironskin',  name: 'Iron-Skin',     doctrine: 'control', tp: 5, minRank: 1,
      target: 'allyAll',  kind: 'shield', dur: 99,
      blurb: 'For this battle, blows fall by half upon thy line.' },
    { id: 'stillhand', name: 'Still-Hand',    doctrine: 'control', tp: 7, minRank: 3,
      target: 'enemyAll', kind: 'disable_attack', dur: 3,
      blurb: 'The enemy hands go still; they cannot strike.' },
    { id: 'sapwill',   name: 'Sap-Will',      doctrine: 'control', tp: 5, minRank: 2,
      target: 'enemy1',   kind: 'stun', dur: 2,
      blurb: 'Doubt takes one foe; it loses its turns.' },
    { id: 'turncoat',  name: 'Turn-Coat',     doctrine: 'control', tp: 6, minRank: 3,
      target: 'enemy1',   kind: 'turncoat', dur: 2,
      blurb: 'One foe turns its blade upon its own.' },
    { id: 'sealcounsel',name: 'Seal-Counsel', doctrine: 'control', tp: 17, minRank: 5,
      target: 'enemyAll', kind: 'disable_tactic', dur: 99,
      blurb: 'No enemy strategist may speak a tactic again.' },

    // ── FORCE MULTIPLIERS ──
    { id: 'doublededge',name: 'Doubled-Edge', doctrine: 'force', tp: 10, minRank: 3,
      target: 'ally1',    kind: 'empower', dur: 99,
      blurb: 'One squad strikes with twice its strength.' },
    { id: 'quicken',   name: 'Quicken',       doctrine: 'force', tp: 4, minRank: 1,
      target: 'ally1',    kind: 'haste', dur: 99,
      blurb: 'A squad moves first, and fast.' },
    { id: 'behead',    name: 'Behead',        doctrine: 'force', tp: 10, minRank: 4,
      target: 'enemy1',   kind: 'behead', chance: 0.45,
      blurb: 'If fortune holds, one foe simply ends.' },

    // ── COUNTERS / SIEGE ──
    { id: 'unbinding', name: 'Unbinding',     doctrine: 'counter', tp: 5, minRank: 2,
      target: 'self',     kind: 'dispel',
      blurb: 'All foeward tactics are struck from the air.' },
    { id: 'breachwall',name: 'Breach-Wall',   doctrine: 'siege', tp: 5, minRank: 2,
      target: 'enemyAll', kind: 'sunder', power: 2, dur: 99,
      blurb: 'The wall remembers it is only stone. Its shelter fails.' }
  ];

  const BY_ID = {};
  TACTICS.forEach(t => { BY_ID[t.id] = t; });

  // Which doctrine families a tactic belongs to, for "have I learned this?"
  // The entity tracks learnedDoctrines (a set of family names). Fire & water
  // are taught in the dreams; the rest are taught by Takālu before the
  // battles that need them (or, post-jam, found/earned).
  function tacticById(id) { return BY_ID[id] || null; }

  // Starting TP for a battle, scaled by Rixlor's renown rank (the DoaE MTP
  // analogue — a more legendary commander sustains more tactics).
  // v1.20.26: REBALANCED for difficulty. The old curve (10 + rank*4)
  // gave a rank-0 commander 10 TP — enough to spam Sere-Burn/Pyre-Wind
  // and trivially win. TP is now SCARCE in the first two-thirds and
  // only becomes plentiful as Rixlor approaches Supreme Bashar. New
  // curve: rank 0 → 5, rank 1 → 7, rank 2 → 10, rank 3 → 14, rank 4 →
  // 20, rank 5 → 28, rank 6 (Hammer) → 38. Quadratic-ish: power is
  // earned, not given.
  function startingTP(rankIndex) {
    const CURVE = [5, 7, 10, 14, 20, 28, 38];
    const i = Math.max(0, Math.min(CURVE.length - 1, rankIndex | 0));
    return CURVE[i];
  }

  // v1.20.26: per-turn TP regen, also rank-scaled. Early commanders
  // recover slowly (the cheese was +3/turn flat, which refilled a spam
  // loop). rank 0 → +1, rank 2 → +2, rank 4 → +3, rank 6 → +5.
  function tpRegen(rankIndex) {
    const i = Math.max(0, rankIndex | 0);
    if (i >= 6) return 5;
    if (i >= 4) return 3;
    if (i >= 2) return 2;
    return 1;
  }

  // v1.20.26: escalating cost. Repeating the SAME tactic within one
  // battle costs progressively more — "the enemy adapts to a pattern."
  // First cast = base; second = base + ceil(base*0.6); third = base +
  // 2*ceil(base*0.6); etc. This is the primary anti-spam rule: casting
  // Pyre-Wind four times in a row becomes ruinously expensive, forcing
  // doctrine variety and positioning instead of one-button victory.
  function escalatingCost(tactic, timesAlreadyCast) {
    const base = tactic.tp;
    const step = Math.ceil(base * 0.6);
    return base + step * Math.max(0, timesAlreadyCast | 0);
  }

  // v1.20.27: late-stage cost inflation. By the time Rixlor is a near-
  // demigod laying siege at Old Thalos, "he can't go small if he tried"
  // — every tactic is expensive, period. The battle supplies a
  // stageCostMult (1.0 early; ramps up in the last third) applied on
  // top of escalatingCost. The compensation lives in resolve(): the
  // same late tactics hit much harder, just not enough to out-pace the
  // cost (no restored cheese).
  function stageCostMult(battleId) {
    const M = {
      rains: 1.0, glass: 1.0, hollow: 1.05, lava: 1.1, cinder: 1.2,
      lastdoor: 1.35, siege: 1.5, thalos: 1.7
    };
    return M[battleId] || 1.0;
  }

  // The full TP price of a cast: base, escalated by prior casts this
  // battle, then inflated by the battle's stage. Rounded up.
  function fullCost(tactic, timesAlreadyCast, battleId) {
    const esc = escalatingCost(tactic, timesAlreadyCast);
    return Math.ceil(esc * stageCostMult(battleId));
  }

  // What can Rixlor cast right now: known doctrine, rank met, enough TP
  // against the ACTUAL fullCost (repeat escalation × stage inflation).
  function castable(opts) {
    const known = opts.knownDoctrines || ['fire', 'water'];
    const rank = opts.rankIndex || 0;
    const tp = (opts.tp === undefined) ? 999 : opts.tp;
    const castCounts = opts.castCounts || null;
    const battleId = opts.battleId || null;
    return TACTICS.filter(t => {
      if (known.indexOf(t.doctrine) < 0 || rank < t.minRank) return false;
      const already = castCounts ? (castCounts[t.id] || 0) : 0;
      const cost = (castCounts || battleId) ? fullCost(t, already, battleId) : t.tp;
      return tp >= cost;
    });
  }

  // Resolve a tactic's numeric effect for application. Returns a descriptor
  // the BattleScene applies to squads. `ctx` = { casterIntel, nearWater,
  // rankIndex, timesAlreadyCast, stageEffMult }.
  // v1.20.27: effectiveness now scales with Rixlor's level/stage AND
  // gives a small "bone" each time the same tactic is repeated — but
  // ALWAYS slower than the cost rises, so power is genuine without
  // reviving the one-button win.
  function resolve(tactic, ctx) {
    ctx = ctx || {};
    const intel = 1 + (ctx.casterIntel || 0) * 0.15;   // rank/mastery multiplier
    const r = 0.85 + Math.random() * 0.3;               // ±15% variance
    // v1.20.27 effectiveness multipliers:
    //  - rankEff: tactics get modestly stronger as Rixlor rises in rank
    //    (1 + rankIndex*0.06; rank 6 = +36%). By the demigod stages his
    //    tactics are amazing.
    //  - escEff: +8% per prior cast of THIS tactic this battle — the
    //    "bone": a repeated, pricier cast is also a bit stronger. Cost
    //    rises ~60-67% per repeat while power rises 8%, so spamming is
    //    still strictly inefficient.
    //  - stageEff: small per-battle bump for the late, set-piece fights.
    const rankEff = 1 + (ctx.rankIndex || 0) * 0.06;
    const escEff = 1 + 0.08 * Math.max(0, ctx.timesAlreadyCast | 0);
    const stageEff = ctx.stageEffMult || 1;
    const eff = intel * rankEff * escEff * stageEff;
    const out = { id: tactic.id, kind: tactic.kind, target: tactic.target };
    if (tactic.kind === 'damage') {
      let p = tactic.power;
      if (tactic.water && ctx.nearWater) p = Math.round(p * 1.4);  // DoaE water-region rule
      out.amount = Math.max(1, Math.round(p * eff * r));
    } else if (tactic.kind === 'heal') {
      out.amount = Math.max(1, Math.round(tactic.power * eff * r));
    } else if (tactic.kind === 'behead') {
      // Higher intellect improves the behead chance, capped.
      out.success = Math.random() < Math.min(0.8, tactic.chance + (ctx.casterIntel || 0) * 0.03);
    } else {
      out.dur = tactic.dur || 1;
      if (tactic.power) out.power = tactic.power;
    }
    return out;
  }

  global.TacticSystem = {
    TACTICS, tacticById, startingTP, tpRegen, escalatingCost,
    stageCostMult, fullCost, castable, resolve
  };
})(window);
