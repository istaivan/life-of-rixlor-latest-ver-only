/* MoneyManager.js — Life of Rixlor v1.14
 *
 * THE COIN SYSTEM.
 *
 * Multi-denomination money handling (copper / silver / electrum / gold /
 * platinum) modeled on the AD&D / Wyrm Blaster / Clover Delve tradition.
 * Rixlor's purse is persistent across scenes and saves; every shop in the
 * game (elf-merchant, Spelljammer armory, future Firenight stalls) reads
 * and writes this singleton.
 *
 * The conversion ratios are the canonical D&D ones:
 *
 *   1 platinum = 5 gold       = 50 electrum  = 500 silver  = 5000 copper
 *   1 gold     = 10 electrum  = 100 silver   = 1000 copper
 *   1 electrum = 10 silver    = 100 copper
 *   1 silver   = 100 copper          ... wait no, 10 copper. The actual chart:
 *
 *   1 cp                              (copper piece)
 *   1 sp = 10 cp                      (silver piece)
 *   1 ep = 5 sp = 50 cp               (electrum piece)
 *   1 gp = 10 sp = 2 ep = 100 cp      (gold piece)
 *   1 pp = 5 gp = 50 sp = 500 cp      (platinum piece)
 *
 * Internally we store as a single `_totalCp` integer (everything in copper).
 * Display routines split it back out for the HUD. This keeps arithmetic
 * exact — no float drift, no rounding errors when paying 47cp into a
 * 50cp purchase.
 *
 * Globals: `MONEY` is the singleton, attached on BootScene like MUSIC/SAVE/
 * WHETSTONE/RIXLOR.
 */

(function (global) {
  'use strict';

  // Denomination → cp value.
  const VAL = {
    cp: 1,
    sp: 10,
    ep: 50,
    gp: 100,
    pp: 500
  };

  class MoneyManager {
    constructor() {
      // The single source of truth — everything in cp internally.
      this._totalCp = 0;
      // Lifetime earnings + spendings for accounting / Whetstone marks.
      this.lifetimeEarned = 0;
      this.lifetimeSpent = 0;
    }

    // ─── Reading ──────────────────────────────────────────────────────────
    totalCp() { return this._totalCp; }
    totalGp() { return this._totalCp / VAL.gp; }   // returns float

    // Split current total into denominations greedy-large-first.
    // Returns {pp, gp, ep, sp, cp}.
    split() {
      let rem = this._totalCp;
      const pp = Math.floor(rem / VAL.pp); rem -= pp * VAL.pp;
      const gp = Math.floor(rem / VAL.gp); rem -= gp * VAL.gp;
      const ep = Math.floor(rem / VAL.ep); rem -= ep * VAL.ep;
      const sp = Math.floor(rem / VAL.sp); rem -= sp * VAL.sp;
      const cp = rem;
      return { pp, gp, ep, sp, cp };
    }

    // Short one-line summary: "12 gp 4 sp 3 cp" or "(empty purse)".
    // Skips zero denominations. Used in HUD + transmission substitution.
    statusLine() {
      if (this._totalCp <= 0) return '(empty purse)';
      const s = this.split();
      const parts = [];
      if (s.pp) parts.push(s.pp + ' pp');
      if (s.gp) parts.push(s.gp + ' gp');
      if (s.ep) parts.push(s.ep + ' ep');
      if (s.sp) parts.push(s.sp + ' sp');
      if (s.cp) parts.push(s.cp + ' cp');
      return parts.join(' ');
    }

    // Compact one-line summary in just gp (rounded down). For HUDs that
    // need a single number — "Purse: 14 gp" rather than the full split.
    statusGpOnly() {
      const g = Math.floor(this._totalCp / VAL.gp);
      const r = this._totalCp - g * VAL.gp;
      if (r === 0) return g + ' gp';
      // Show fractional gp with sp precision: e.g. 14.3 gp
      return (this._totalCp / VAL.gp).toFixed(1) + ' gp';
    }

    // ─── Writing ──────────────────────────────────────────────────────────

    // Convenience: add a sum given in mixed denominations.
    // e.g. gain({ gp: 5, sp: 4, cp: 2 }) adds 542 cp.
    gain(denoms) {
      let cp = 0;
      if (denoms && typeof denoms === 'object') {
        for (const k in VAL) {
          if (denoms[k]) cp += denoms[k] * VAL[k];
        }
      }
      this._totalCp += cp;
      this.lifetimeEarned += cp;
      return cp;
    }

    // Convenience: add an amount in gold directly.
    gainGold(g) { return this.gain({ gp: g }); }

    // Pay a cost. Returns true if successful, false if insufficient funds.
    pay(denoms) {
      let cp = 0;
      if (typeof denoms === 'number') {
        cp = denoms;   // raw cp
      } else if (denoms && typeof denoms === 'object') {
        for (const k in VAL) {
          if (denoms[k]) cp += denoms[k] * VAL[k];
        }
      }
      if (this._totalCp < cp) return false;
      this._totalCp -= cp;
      this.lifetimeSpent += cp;
      return true;
    }

    // Check affordability without paying.
    canAfford(denoms) {
      let cp = 0;
      if (typeof denoms === 'number') {
        cp = denoms;
      } else if (denoms && typeof denoms === 'object') {
        for (const k in VAL) {
          if (denoms[k]) cp += denoms[k] * VAL[k];
        }
      }
      return this._totalCp >= cp;
    }

    // ─── Coin-pile and gem spawn helpers (called by MinesScene) ───────────

    // Given a level (deeper = richer) return a fair coin-pile value in cp.
    // Used when generating $ glyph drops in roguelike levels.
    rollCoinPile(level) {
      level = level || 1;
      // Base: 4-12 cp, scaled by level. At lvl 6 you average ~50cp.
      const base = 4 + Math.floor(Math.random() * 9);
      const scale = 1 + level * 0.6;
      return Math.round(base * scale);
    }

    // Gems (the * glyph from Wyrm Blaster / Clover Delve) are big gold
    // boosts. Returns a cp-value derived from a gem-class roll.
    rollGemValue(level) {
      level = level || 1;
      // Gems are rare and chunky — 1-5 gold base + level scaling.
      const tiers = [
        { name: 'agate',        gp:  1 + Math.floor(Math.random() * 2) },
        { name: 'amethyst',     gp:  3 + Math.floor(Math.random() * 4) },
        { name: 'emerald',      gp:  8 + Math.floor(Math.random() * 8) },
        { name: 'ruby',         gp: 18 + Math.floor(Math.random() * 12) },
        { name: 'star-diamond', gp: 40 + Math.floor(Math.random() * 25) }
      ];
      // Higher levels skew the tier roll upward.
      const tierRoll = Math.random() + level * 0.10;
      const idx = Math.min(tiers.length - 1, Math.floor(tierRoll * tiers.length));
      const t = tiers[idx];
      return { name: t.name, cp: t.gp * VAL.gp };
    }

    // ─── v1.15: Takalu's omens ───────────────────────────────────────────
    //
    // Takalu doesn't disburse coin like Bargrivyek's quartermaster — she's
    // oracular. When she speaks an omen, the next 1-3 scenes carry a
    // multiplier on coin/gem spawns. The riddle is intentionally oblique;
    // it hints at money without naming it. The directional truth is real:
    // the multiplier is honest, but WHICH room contains the windfall is
    // random, so the player must explore to find it.
    //
    // Riddles are written so the imagery aligns roughly with the planar
    // setting (salt → Vael; glass → Yshan; tide → Mire; ash → Asru) but
    // none of them maps cleanly to a single mechanic. They favor
    // archaic register matching Takalu's voice elsewhere in the game.

    static get OMEN_RIDDLES() {
      return [
        // ── Riddles that point at the COUNT (how many scenes) ──
        "I saw the ground keeping faith with thee, in three pieces and a fourth that hides.",
        "Two doors open before thee bear the same weight. The third does not.",
        "Count thy steps as thou walkest, but do not count thy luck. The third footfall is the heavy one.",

        // ── Riddles that point at LOCATION (room/cell) ──
        "Salt is heavier in some places than in others. Walk where it is heaviest.",
        "A coin and the rain it falls in are both round; mind where the rain ends.",
        "The wall that does not echo is the wall to stand beside.",
        "Look not where the light is brightest. Look where the dark thickens, and reach into it.",
        "A door opens twice for him who waits before knocking the first time.",

        // ── Riddles that point at the NATURE of the boon ──
        "I saw thee carrying weight thou hadst not earned, and the bearing of it became thy earning.",
        "A round thing fell out of a square thing. Thou wert there.",
        "Stones that remember being water shall remember thee also. Pick up the ones that gleam.",
        "Thou shalt find what the dead did not need to keep. They will not begrudge thee.",

        // ── Riddles that are pure mood — directional, not specific ──
        "Glass does not weep, but it sweats coin when thou passest near.",
        "The ash holds an old promise. Brush it; the promise pays."
      ];
    }

    // Take the omen state off RIXLOR and apply its multiplier to a cp
    // value at spawn time. Mutates the omen's "boon ledger" so the
    // amplification doesn't compound multiple times per pickup.
    //
    // Returns the (possibly amplified) cp value to use for the spawn.
    // Honest direction-of-truth: every coin pile / gem spawned during
    // the omen's active window gets multiplied — the riddle's "the
    // third room" or "where the dark thickens" is FLAVOR; mechanically
    // the omen acts on every drop. (Future v1.16+: room-tagged
    // weighting so some riddles really are localized.)
    amplifyByOmen(cp) {
      const R = global.RIXLOR;
      if (!R || !R.takaluOmen) return cp;
      const om = R.takaluOmen;
      if (om.remaining > 0 && om.multiplier > 1) {
        return Math.round(cp * om.multiplier);
      }
      return cp;
    }

    // Create a fresh omen and stash it on RIXLOR. Returns the riddle text
    // for the caller to display (typically a TransmissionCard). Multiplier
    // and duration are randomized within bands to give the dramatic
    // variability the player experiences.
    rollTakaluOmen() {
      const riddles = MoneyManager.OMEN_RIDDLES;
      const riddle = riddles[Math.floor(Math.random() * riddles.length)];
      // Duration: 1-3 scenes (weighted toward 2 — the median feel).
      const durRoll = Math.random();
      const remaining = durRoll < 0.30 ? 1
                      : durRoll < 0.80 ? 2
                      : 3;
      // Multiplier: 1.5x to 3.0x, weighted toward 2x (the dramatic mid).
      const multRoll = Math.random();
      const multiplier = multRoll < 0.30 ? 1.5
                       : multRoll < 0.85 ? 2.0
                       : 3.0;
      const omen = { remaining, multiplier, riddle };
      if (global.RIXLOR) global.RIXLOR.takaluOmen = omen;
      return omen;
    }

    // Called by scene transitions when a scene ENDS. Decrements the
    // omen's remaining count; clears it at 0. Returns true if the omen
    // just expired (so the caller can log a "fades" message).
    tickOmenOnSceneExit() {
      const R = global.RIXLOR;
      if (!R || !R.takaluOmen) return false;
      R.takaluOmen.remaining -= 1;
      if (R.takaluOmen.remaining <= 0) {
        R.takaluOmen = null;
        return true;
      }
      return false;
    }
    // ─── end omens ───────────────────────────────────────────────────────

    // ─── Save/load ────────────────────────────────────────────────────────
    serialize() {
      return JSON.stringify({
        totalCp: this._totalCp,
        lifetimeEarned: this.lifetimeEarned,
        lifetimeSpent: this.lifetimeSpent
      });
    }

    static deserialize(str) {
      const m = new MoneyManager();
      try {
        const o = JSON.parse(str);
        if (typeof o.totalCp === 'number') m._totalCp = o.totalCp;
        if (typeof o.lifetimeEarned === 'number') m.lifetimeEarned = o.lifetimeEarned;
        if (typeof o.lifetimeSpent === 'number') m.lifetimeSpent = o.lifetimeSpent;
      } catch (err) { /* fresh purse on parse failure */ }
      return m;
    }
  }

  // Expose denomination constants for callers that want to construct
  // costs without remembering the chart.
  MoneyManager.VAL = VAL;

  global.MoneyManager = MoneyManager;
})(window);
