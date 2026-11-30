/* AshCourtScene.js — Life of Rixlor v0.8.24
 *
 * THE SILENT INQUIRY. The Act V coda, reached after a won siege.
 *
 * This is what the Whetstone was always for. The Five Figures of the Ash
 * Court summon Rixlor at the end of his long song and weigh it — but not
 * by his deeds. By the NAMES he carried on his Whetstone. Each engraved
 * name is called as a witness; its VALENCE decides whether it speaks FOR
 * him, AGAINST him (the cost), or merely WITNESSES.
 *
 * The Five never speak (reserved/faceless per docs/09). Bargrivyek frames
 * the inquiry. The names drift toward the Five and settle on a side; a
 * running tally renders as two columns; the final balance picks one of
 * three verdicts (high / mixed / heavy). The Court "erases nothing" — even
 * a heavy verdict honors the honesty of having carried every name.
 *
 * Valence → side mapping:
 *   FOR     : kindness, witnessed, tragic-collaborator, lost-to-court,
 *             sent-to-lamp-below
 *   AGAINST : killed, traitor
 *   NEUTRAL : mystery, neutral, anything else
 *
 * Mehet's player-chosen mark (WHETSTONE.mehetValence) is weighted x2 — it
 * is the decision the whole game built toward, so it speaks loudest.
 */

(function (global) {
  'use strict';

  const FOR_VALENCES     = ['kindness', 'witnessed', 'tragic-collaborator',
                            'lost-to-court', 'sent-to-lamp-below'];
  const AGAINST_VALENCES = ['killed', 'traitor'];

  function sideFor(valence) {
    if (FOR_VALENCES.indexOf(valence) >= 0) return 'for';
    if (AGAINST_VALENCES.indexOf(valence) >= 0) return 'against';
    return 'neutral';
  }

  class AshCourtScene extends Phaser.Scene {
    constructor() { super({ key: 'AshCourtScene' }); }

    init(data) {
      this.branch = (data && data.branch) || 'ghaur';
      this.playerState = (data && data.playerState) || null;
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      this.cameras.main.fadeIn(700, 0, 0, 0);
      // A hall of grey ash.
      this.add.rectangle(W/2, H/2, W, H, 0x14110d).setDepth(0);
      this.add.rectangle(W/2, H * 0.30, W, 2, 0x3a3026).setDepth(1);

      if (global.MUSIC) global.MUSIC.playKey('bgm06');  // demigods theme

      // Title
      this.add.text(W/2, 30, 'THE ASH COURT', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '30px', color: '#b8893c', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(W/2, 62, 'The Silent Inquiry', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '16px', color: '#88c8c0', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);

      // The Five Figures — faceless seated forms across the top.
      this.figures = [];
      const fy = H * 0.20;
      for (let i = 0; i < 5; i++) {
        const fx = W * (0.30 + i * 0.10);
        const fig = this.add.text(fx, fy, '☖', {
          fontFamily: '"Courier New", monospace', fontSize: '34px',
          color: '#5a4a36'
        }).setOrigin(0.5).setDepth(10);
        this.figures.push(fig);
      }

      // Column headers
      this.add.text(W * 0.24, H * 0.36, 'SPEAKS FOR', {
        fontFamily: '"Courier New", monospace', fontSize: '12px', color: '#6aaa6a'
      }).setOrigin(0.5).setDepth(15);
      this.add.text(W * 0.76, H * 0.36, 'SPEAKS OF THE COST', {
        fontFamily: '"Courier New", monospace', fontSize: '12px', color: '#c85a4a'
      }).setOrigin(0.5).setDepth(15);

      this._forY = H * 0.40;
      this._againstY = H * 0.40;
      this._forCount = 0;
      this._againstCount = 0;
      this._neutralCount = 0;

      this.tCard = new TransmissionCard(this);
      this.helpOverlay = (global.HelpOverlay) ? new HelpOverlay(this, 'tactic') : null;

      // Build the witness roster from the Whetstone, de-duplicated by name,
      // with Mehet's chosen mark weighted to speak loudest.
      this._roster = this._buildRoster();

      this.input.keyboard.on('keydown', (e) => {
        if (this.helpOverlay && this.helpOverlay.active) return;
        if (e.key === '?') { if (this.helpOverlay) this.helpOverlay.show(); return; }
        if (e.key === 'M' || e.key === 'm') { if (global.MUSIC) global.MUSIC.shuffle(); return; }
        if (e.key === 'N') { if (global.SFX) global.SFX.toggleMuted(); return; }
        if ((e.key === ' ' || e.key === 'Enter') && this._verdictReady) {
          this._toEpilogue();
        }
      });

      // Open with Bargrivyek's framing, then call the witnesses.
      this.time.delayedCall(800, () => {
        this.tCard.show({
          speaker: 'bargrivyek',
          lines: (global.ASH_COURT_LINES && global.ASH_COURT_LINES.court_open) || [],
          onClose: () => this._callNext(0)
        });
      });
    }

    _buildRoster() {
      const seen = {};
      const roster = [];
      const engraved = (global.WHETSTONE && global.WHETSTONE.engraved) || [];
      for (const e of engraved) {
        if (!e.name) continue;
        // Prefer a resolved Mehet mark over the pre-engraved mystery one.
        const isMehet = e.name.indexOf('Mehet') >= 0;
        if (isMehet && global.WHETSTONE.mehetValence && e.valence === 'mystery') {
          continue; // skip the mystery placeholder; the resolved one is elsewhere
        }
        if (seen[e.name]) continue;
        seen[e.name] = true;
        roster.push({
          name: e.name,
          valence: e.valence || 'neutral',
          weight: isMehet ? 2 : 1
        });
      }
      // Cap the roster so the inquiry stays paced (most-meaningful first:
      // for/against before neutral, Mehet always included).
      roster.sort((a, b) => {
        const rank = v => (v === 'mystery' || v === 'neutral') ? 1 : 0;
        return rank(a.valence) - rank(b.valence);
      });
      return roster.slice(0, 12);
    }

    _callNext(i) {
      if (i >= this._roster.length) { this._deliverVerdict(); return; }
      const w = this._roster[i];
      const side = sideFor(w.valence);
      const callKey = side === 'for' ? 'court_call_for'
                    : side === 'against' ? 'court_call_against'
                    : 'court_call_neutral';

      // Place the witness name in its column (or center for neutral).
      const W = this.W, H = this.H;
      let x, y, color;
      if (side === 'for') {
        x = W * 0.24; y = this._forY; this._forY += 18; color = '#9ad89a';
        this._forCount += w.weight;
      } else if (side === 'against') {
        x = W * 0.76; y = this._againstY; this._againstY += 18; color = '#e08a7a';
        this._againstCount += w.weight;
      } else {
        x = W * 0.50; y = Math.max(this._forY, this._againstY); color = '#a89878';
        this._neutralCount += w.weight;
      }

      const label = w.name + (w.weight > 1 ? '  ✦' : '');
      const t = this.add.text(x, y, label, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '13px', color, fontStyle: 'italic',
        align: 'center', wordWrap: { width: W * 0.30 }
      }).setOrigin(0.5).setDepth(16).setAlpha(0);
      this.tweens.add({ targets: t, alpha: 1, duration: 400 });
      (this._witnessTexts = this._witnessTexts || []).push(t);
      if (global.SFX) global.SFX.whetstone && global.SFX.whetstone();

      // A short call card only for the FIRST for/against/neutral, to teach
      // the mechanic; afterward, names rise silently to keep the pace.
      const firstOfKind = (side === 'for' && this._forCount <= w.weight)
                       || (side === 'against' && this._againstCount <= w.weight)
                       || (side === 'neutral' && this._neutralCount <= w.weight);
      if (firstOfKind && global.ASH_COURT_LINES[callKey]) {
        this.tCard.show({
          speaker: 'bargrivyek',
          lines: global.ASH_COURT_LINES[callKey],
          onClose: () => this.time.delayedCall(250, () => this._callNext(i + 1))
        });
      } else {
        this.time.delayedCall(420, () => this._callNext(i + 1));
      }
    }

    _deliverVerdict() {
      // v0.9: before the verdict, the Court reads Rixlor's VIRTUE PROFILE —
      // what he most consistently upheld, drawn from the engraving valences.
      this._showVirtueProfile(() => this._renderVerdict());
    }

    _showVirtueProfile(then) {
      const W = this.W, H = this.H;
      // Clear the witness columns first so the virtue chart never overlaps
      // them (a column of many names can reach into the chart's band).
      if (this._witnessTexts) {
        this._witnessTexts.forEach(t => {
          this.tweens.add({ targets: t, alpha: 0, duration: 400,
            onComplete: () => { try { t.destroy(); } catch (e) {} } });
        });
      }
      const tally = (global.WHETSTONE && global.WHETSTONE.virtueTally)
        ? global.WHETSTONE.virtueTally() : {};
      const order = global.BARGRIVYEK_VIRTUES || Object.keys(tally);
      const present = order.filter(v => tally[v]);
      const dominant = (global.WHETSTONE && global.WHETSTONE.dominantVirtue)
        ? global.WHETSTONE.dominantVirtue() : null;

      this.tCard.show({
        speaker: 'bargrivyek',
        lines: (global.ASH_COURT_LINES && global.ASH_COURT_LINES.court_virtue) || [],
        onClose: () => {
          // Render the virtue bars beneath the columns.
          let y = H * 0.62;
          this.add.text(W/2, y, '— THE VIRTUES THOU UPHELD —', {
            fontFamily: '"Courier New", monospace', fontSize: '12px', color: '#b8893c'
          }).setOrigin(0.5).setDepth(18);
          y += 20;
          const maxN = present.reduce((m, v) => Math.max(m, tally[v]), 1);
          for (const v of present) {
            const n = tally[v];
            const bars = '▓'.repeat(n) + '░'.repeat(Math.max(0, maxN - n));
            const isDom = (v === dominant);
            const t = this.add.text(W/2, y,
              (isDom ? '★ ' : '  ') + v.padEnd(18, ' ') + ' ' + bars, {
                fontFamily: '"Courier New", monospace', fontSize: '12px',
                color: isDom ? '#e8c878' : '#a89878'
              }).setOrigin(0.5).setDepth(18).setAlpha(0);
            this.tweens.add({ targets: t, alpha: 1, duration: 350 });
            y += 16;
          }
          this._dominantVirtue = dominant;
          this.time.delayedCall(900 + present.length * 120, then);
        }
      });
    }

    _renderVerdict() {
      // Weigh the ledger. The Court erases nothing — neutral names don't
      // cancel, they simply stand present.
      const net = this._forCount - this._againstCount;
      let key;
      if (net >= 2) key = 'court_verdict_high';
      else if (net <= -2) key = 'court_verdict_heavy';
      else key = 'court_verdict_mixed';
      this._verdictKey = key;

      // The Five react: tint heads toward the verdict.
      const tint = key === 'court_verdict_high' ? '#9ad89a'
                 : key === 'court_verdict_heavy' ? '#c85a4a' : '#c8b86a';
      this.figures.forEach((f, idx) => {
        this.time.delayedCall(120 * idx, () => f.setColor(tint));
      });

      this.time.delayedCall(700, () => {
        const baseLines = ((global.ASH_COURT_LINES && global.ASH_COURT_LINES[key]) || []).slice();
        if (this._dominantVirtue) {
          baseLines.push('Above all, the names name thee for one virtue: ' +
            this._dominantVirtue + '. That is the word the Ash Court will keep for thee.');
        }
        this.tCard.show({
          speaker: 'bargrivyek',
          lines: baseLines,
          onClose: () => {
            this._verdictReady = true;
            const W = this.W, H = this.H;
            this.prompt = this.add.text(W/2, H - 28,
              '— press SPACE: the long quiet —', {
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontSize: '14px', color: '#88c8c0', fontStyle: 'italic'
              }).setOrigin(0.5).setDepth(30);
            this.tweens.add({ targets: this.prompt, alpha: { from: 1, to: 0.4 },
              duration: 1200, yoyo: true, repeat: -1 });
          }
        });
      });
    }

    _toEpilogue() {
      // Stash the verdict so the final Epilogue pass can acknowledge it.
      if (global.WHETSTONE) {
        global.WHETSTONE.courtVerdict =
          this._verdictKey === 'court_verdict_high' ? 'high'
          : this._verdictKey === 'court_verdict_heavy' ? 'heavy' : 'mixed';
        global.WHETSTONE.courtVirtue = this._dominantVirtue || null;
      }
      this.cameras.main.fade(1100, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        // v1.19: route through court_assembly_three (the final court,
        // where Vendarro of the Hollowing Seat speaks his name) before
        // the Epilogue. Previously AshCourt went straight to Epilogue.
        this.scene.start('InterludeScene', {
          interludeId: 'court_assembly_three',
          afterAssembly: {
            scene: 'EpilogueScene',
            data: { branch: this.branch, siegeWon: true, courtDone: true }
          }
        });
      });
    }
  }

  global.AshCourtScene = AshCourtScene;
})(window);
