/* TransmissionCard.js — Life of Rixlor v0.7
 *
 * Renders Bargrivyek's archaic transmissions (and Takālu's softer counter-voice)
 * as full-screen overlay cards with the RTCH GLORIANT_TRANSMISSIONS pattern:
 * brass-on-black, CP437 double-line border, auto-scroll, no skip until 80% read,
 * player must press B (Bargrivyek) or T (Takālu) to acknowledge.
 *
 * Usage:
 *   const card = new TransmissionCard(scene);
 *   card.show({
 *     speaker: 'bargrivyek',  // or 'takalu'
 *     lines: BARGRIVYEK_TRANSMISSIONS['mines_lv1_arrival'],
 *     onClose: () => { ... }
 *   });
 */

(function (global) {
  'use strict';

  class TransmissionCard {
    constructor(scene) {
      this.scene = scene;
      this.active = false;
    }

    show({ speaker = 'bargrivyek', lines = [], onClose = null,
           coinReward = null } = {}) {
      if (this.active) return;
      this.active = true;
      this.speaker = speaker;
      this.lines = lines;
      this.onClose = onClose;
      // v1.14: optional coin payout. If set (e.g. { gp: 50 } from
      // Bargrivyek's mission grant), MONEY.gain() runs on close and
      // the close handler logs it. Used for mission stipends, bribery
      // accepts, court grants, etc.
      this.coinReward = coinReward;

      const cam = this.scene.cameras.main;
      const W = cam.width;
      const H = cam.height;

      // Dimmer
      this.dimmer = this.scene.add.rectangle(W/2, H/2, W, H, 0x000000, 0.84)
        .setScrollFactor(0).setDepth(9000);

      // Card geometry
      const cardW = Math.min(900, W - 80);
      const cardH = Math.min(560, H - 80);
      const cx = W / 2;
      const cy = H / 2;

      // Background paper
      const isBarg = speaker === 'bargrivyek';
      const bgColor = isBarg ? 0x1a140e : 0x0b1614;
      const borderColor = isBarg ? 0xb8893c : 0x88c8c0;
      const titleColor = isBarg ? '#b8893c' : '#88c8c0';
      const bodyColor  = isBarg ? '#d8c9a7' : '#cfeae6';

      this.bg = this.scene.add.rectangle(cx, cy, cardW, cardH, bgColor, 0.96)
        .setScrollFactor(0).setDepth(9001)
        .setStrokeStyle(2, borderColor, 1);

      // Inner border (CP437 double-line look)
      this.bg2 = this.scene.add.rectangle(cx, cy, cardW - 14, cardH - 14, bgColor, 0)
        .setScrollFactor(0).setDepth(9002)
        .setStrokeStyle(1, borderColor, 0.7);

      // Title
      const titleText = isBarg
        ? '⚔  BARGRIVYEK, the Peacemaker, speaks  ⚔'
        : '✦  TAKĀLU, in the dreaming, says  ✦';
      this.title = this.scene.add.text(cx, cy - cardH/2 + 28, titleText, {
        fontFamily: '"Cormorant Garamond", "EB Garamond", Georgia, serif',
        fontSize: '20px',
        color: titleColor,
        fontStyle: 'italic',
        align: 'center'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(9003);

      // Body — typewriter-stream the lines.
      // v1.10: dynamic substitution. Per-line tokens {…} are replaced
      // with current game state. Lets Bargrivyek and Takālu refer to
      // Rixlor by his CURRENT rank instead of a hard-coded "Decanus".
      // Twenty+ substitution tokens supported (see _substituteLine).
      const bodyX = cx - cardW/2 + 36;
      const bodyY = cy - cardH/2 + 70;
      const bodyW = cardW - 72;
      const subbedLines = lines.map(l => this._substituteLine(l));
      this.bodyFullText = subbedLines.join('\n\n');
      this.body = this.scene.add.text(bodyX, bodyY, '', {
        fontFamily: '"Cormorant Garamond", "EB Garamond", Georgia, serif',
        fontSize: '17px',
        color: bodyColor,
        lineSpacing: 7,
        wordWrap: { width: bodyW }
      }).setScrollFactor(0).setDepth(9003);

      // Footer hint — shown immediately so the player knows the skip key.
      // While streaming it reads "[B] skip"; once fully streamed the
      // _streamTick swaps it to "[B] acknowledge".
      const ackKey = isBarg ? 'B' : 'T';
      this.ackKeyLabel = ackKey;
      this.footer = this.scene.add.text(cx, cy + cardH/2 - 26,
        '— press [' + ackKey + '] to skip —', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '13px',
        color: '#6a5a44',
        fontStyle: 'italic'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(9003).setAlpha(0.7);

      // Stream the text
      this.charIdx = 0;
      this.streamRate = 28; // chars per second
      this.lastTick = 0;
      this._streamTween = this.scene.time.addEvent({
        delay: Math.round(1000 / this.streamRate),
        loop: true,
        callback: () => this._streamTick()
      });

      // Acknowledgement / fast-forward key binding.
      // v0.8.16: two-stage skip (classic roguelike feel). If the text is
      // still streaming, the first [B]/[T] press FAST-FORWARDS to the end
      // of the stream instantly; the next press closes the card. If the
      // text has already fully streamed, a single press closes it.
      const ackKeyCode = isBarg ? 'B' : 'T';
      this._keyHandler = (e) => {
        if (!this.active) return;
        if (e.key.toUpperCase() !== ackKeyCode) return;
        if (this.charIdx < this.bodyFullText.length) {
          this.revealAll();
          return;
        }
        // Fully streamed — this press closes.
        this._close();
      };
      window.addEventListener('keydown', this._keyHandler);

      // v1.34: guarantee zero leaked window keydown listeners if a scene
      // shuts down or restarts while a card is still open.
      this._shutdownCleanup = () => this._cleanupOnly();
      if (this.scene && this.scene.events) {
        this.scene.events.once('shutdown', this._shutdownCleanup);
        this.scene.events.once('destroy', this._shutdownCleanup);
      }
    }

    /** v1.34: snap the full card body and update footer cleanly. */
    revealAll() {
      if (!this.active) return;
      this.charIdx = this.bodyFullText.length;
      if (this.body && this.body.scene && this.body.active !== false) {
        try { this.body.setText(this.bodyFullText); } catch (e) {}
      }
      if (this.footer && this.footer.scene && this.footer.active !== false) {
        try {
          this.footer.setAlpha(1);
          this.footer.setText('— press [' + this.ackKeyLabel + '] to acknowledge —');
        } catch (e) {}
      }
      if (this._streamTween) {
        try { this._streamTween.remove(false); } catch (e) {}
        this._streamTween = null;
      }
    }

    _cleanupOnly() {
      if (this._keyHandler) {
        window.removeEventListener('keydown', this._keyHandler);
        this._keyHandler = null;
      }
      if (this._streamTween) {
        try { this._streamTween.remove(false); } catch (e) {}
        this._streamTween = null;
      }
      if (this._shutdownCleanup && this.scene && this.scene.events) {
        try {
          this.scene.events.off('shutdown', this._shutdownCleanup);
          this.scene.events.off('destroy', this._shutdownCleanup);
        } catch (e) {}
        this._shutdownCleanup = null;
      }
      this.active = false;
    }

    _streamTick() {
      if (this.charIdx >= this.bodyFullText.length) {
        // Streaming complete. Show the acknowledge prompt and cancel the
        // ticker. v1.10 fix: guard `this._streamTween` because the user
        // may have already fast-forwarded (B/T key handler nulled it out)
        // before this tick fired. The crash was:
        //   Uncaught TypeError: Cannot read properties of null
        //     (reading 'remove') at TransmissionCard._streamTick
        // …seen after the lava battle when the player pressed B to
        // acknowledge Bargrivyek mid-stream.
        if (this.footer) {
          this.footer.setAlpha(1);
          this.footer.setText('— press [' + this.ackKeyLabel + '] to acknowledge —');
        }
        if (this._streamTween) {
          try { this._streamTween.remove(false); } catch (e) {}
          this._streamTween = null;
        }
        return;
      }
      this.charIdx += 1;
      if (this.body) this.body.setText(this.bodyFullText.slice(0, this.charIdx));
    }

    // v1.10: dynamic transmission text substitution.
    //
    // Tokens (case-sensitive, in {curlies}):
    //   {rank}            — current rank name (Hewer, Decanus, Centurion, Bashar, …)
    //   {rankLower}       — lowercase form
    //   {nextRank}        — the rank after current (or "the next rung" at top)
    //   {firstRank}       — "Hewer" — the starting rank, useful for "remember when…"
    //   {clan}            — "Digal Clan" (Rixlor's clan)
    //   {kills}           — total kills this run
    //   {turn}            — current Mines/scene turn
    //   {level}           — Rixlor's character level
    //   {renown}          — current Renown value
    //   {listenerKills}   — how many Listeners have been silenced (Mines bosses)
    //   {whetstoneCount}  — number of names engraved on the Whetstone
    //   {fallenCount}     — number of squad archetypes permanently lost
    //   {doctrines}       — comma-list of doctrines Rixlor has learned ("fire, water")
    //   {doctrineCount}   — count of learned doctrines
    //   {hasPrescience}   — "yes" / "no" — whether Takālu's gift is active
    //   {hp}              — current HP
    //   {maxhp}           — max HP
    //   {atk}             — current ATK
    //   {def}             — current DEF
    //   {hunger}          — current hunger value
    //   {chapter}         — current chapter string (e.g. "Mines L2", "Vael Surface")
    //   {biome}           — current biome key (jord/vael/yshan/mire/asru)
    //   {biomeName}       — pretty biome name ("the Storm-Coast of Vael")
    //   {pronoun}         — "thee" (kept for future genderable variants)
    //   {pronounPoss}     — "thy"
    //   {addressed}       — Rixlor's full address form: "{rank} Rixlor"
    //
    // Unknown tokens are left as-is (visible {token}) so missing data is
    // diagnosable rather than silently empty.
    _substituteLine(line) {
      if (typeof line !== 'string') return line;
      const R = global.RIXLOR;
      const WS = global.WHETSTONE;
      // Compute everything lazily / defensively — any of these may be
      // null in test environments or very early scenes.
      const rank = R ? (R.rankName ? R.rankName() : 'Hewer') : 'Hewer';
      const ranks = R && R.RANKS ? R.RANKS.map(r => r.name) : ['Hewer'];
      const curIdx = ranks.indexOf(rank);
      const nextRank = (curIdx >= 0 && curIdx < ranks.length - 1)
        ? ranks[curIdx + 1] : 'the next rung';
      const core = (R && R.core) ? R.core : {};
      const learned = (R && R.knownDoctrines) ? R.knownDoctrines : [];
      // Listener kills: count entries in the Whetstone with valence
      // 'witnessed' that mention 'Listener' (the Mines silences each
      // Listener with a Whetstone mark — see MinesScene line ~1485).
      let listenerKills = 0;
      let whetstoneCount = 0;
      if (WS && Array.isArray(WS.engraved)) {
        whetstoneCount = WS.engraved.length;
        // Marks from Listener silencing live as a 'witnessed'-valence
        // entry; count them by name match.
        listenerKills = WS.engraved.filter(e =>
          (e && (e.valence === 'witnessed') &&
           (typeof e.name === 'string') &&
           e.name.toLowerCase().indexOf('listener') >= 0)).length;
      }
      const fallenCount = (R && Array.isArray(R.fallen)) ? R.fallen.length : 0;
      const subs = {
        rank: rank,
        rankLower: rank.toLowerCase(),
        nextRank: nextRank,
        firstRank: 'Hewer',
        clan: 'Digal Clan',
        kills: (core.kills !== undefined ? core.kills : 0),
        turn: (core.turn !== undefined ? core.turn : 0),
        level: (core.level !== undefined ? core.level : 1),
        renown: (R ? R.renown : 0),
        listenerKills: listenerKills,
        whetstoneCount: whetstoneCount,
        fallenCount: fallenCount,
        doctrines: learned.join(', ') || 'none',
        doctrineCount: learned.length,
        hasPrescience: (R && R.learnedPrescience) ? 'yes' : 'no',
        // v1.15: omen state — does Rixlor currently carry one of Takalu's
        // prescient riddles, and what is its remaining window? Useful for
        // future Bargrivyek transmissions that might react to the
        // dream-counselor's intervention.
        hasOmen: (R && R.takaluOmen && R.takaluOmen.remaining > 0) ? 'yes' : 'no',
        omenRemaining: (R && R.takaluOmen) ? R.takaluOmen.remaining : 0,
        omenRiddle: (R && R.takaluOmen) ? R.takaluOmen.riddle : '',
        hp: (core.hp !== undefined ? core.hp : 0),
        maxhp: (core.maxhp !== undefined ? core.maxhp : 0),
        atk: (core.atk !== undefined ? core.atk : 0),
        def: (core.def !== undefined ? core.def : 0),
        hunger: (core.hunger !== undefined ? core.hunger : 100),
        chapter: (core.chapter || 'the field'),
        biome: this._stateBiome || 'jord',
        biomeName: this._stateBiomeName || 'Jord',
        pronoun: 'thee',
        pronounPoss: 'thy',
        addressed: rank + ' Rixlor'
      };
      return line.replace(/\{([a-zA-Z_]+)\}/g, (m, key) =>
        Object.prototype.hasOwnProperty.call(subs, key) ? String(subs[key]) : m
      );
    }

    _close() {
      this._cleanupOnly();
      [this.dimmer, this.bg, this.bg2, this.title, this.body, this.footer].forEach(o => {
        try { if (o) o.destroy(); } catch (e) {}
      });
      // v1.14: payout any coin reward configured on this transmission.
      // Bargrivyek / Takālu / court figures use this to grant mission
      // stipends after the speech ends.
      if (this.coinReward && global.MONEY) {
        global.MONEY.gain(this.coinReward);
      }
      if (this.onClose) this.onClose();
    }
  }

  global.TransmissionCard = TransmissionCard;
})(window);
