/* ReportCardScene.js — Life of Rixlor v0.9.4
 *
 * Roadmap feature #20: the end-of-game ranking screen, in the spirit of
 * Wizardry 1's final-screen "report card." Reached at the victorious end of
 * the run (after the Epilogue's final, post-Ash-Court pass), before the
 * hi-score table / title.
 *
 * It summarizes the WHOLE song from data the game already tracks:
 *   - Rank + Renown (RixlorEntity)
 *   - Planes walked / fields won (kensai.battlesWon)
 *   - Doctrines mastered (oneiromancy)
 *   - Nerve, command, standing (the other genre layers)
 *   - Names carried on the Whetstone + the kill count
 *   - The Ash Court verdict + the dominant virtue
 *   - The full eight-virtue tally as a bar chart
 *
 * This is the numeric mirror of the Ash Court's moral verdict: the Court
 * told you who you were; the report card tells you what you did.
 */

(function (global) {
  'use strict';

  class ReportCardScene extends Phaser.Scene {
    constructor() { super({ key: 'ReportCardScene' }); }

    init(data) {
      this.branch = (data && data.branch) || 'ghaur';
      // v1.8: aborted runs pass finalScore directly; normal endings use score.
      this.score = (data && (data.finalScore !== undefined ? data.finalScore : data.score)) | 0;
      this.chapter = (data && data.chapter) || "Tower of Gr'Valdh";
      this.kills = (data && data.kills) | 0;
      this.fromAbort = !!(data && data.fromAbort);
      this.abortCause = (data && data.cause) || null;
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      this.cameras.main.fadeIn(600, 0, 0, 0);
      this.add.rectangle(W/2, H/2, W, H, 0x0d0b08).setDepth(0);
      // A framed parchment panel.
      this.add.rectangle(W/2, H/2, W * 0.82, H * 0.86, 0x16120b, 1)
        .setStrokeStyle(2, 0xb8893c).setDepth(1);

      if (global.MUSIC) global.MUSIC.playKey('bgm06');

      this.add.text(W/2, H * 0.10, 'THE RECKONING OF RIXLOR', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '30px', color: '#b8893c', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(10);
      this.add.text(W/2, H * 0.10 + 34, 'a full accounting of the long song', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '14px', color: '#88c8c0', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(10);

      const R = global.RIXLOR;
      const WS = global.WHETSTONE;

      // ── Left column: the deeds ledger ──
      const leftX = W * 0.16;
      let ly = H * 0.24;
      const line = (label, value, x, y, color) => {
        this.add.text(x, y,
          label.padEnd(22, ' ') + String(value), {
            fontFamily: '"Courier New", monospace', fontSize: '14px',
            color: color || '#d8c9a7'
          }).setDepth(10);
      };

      this.add.text(leftX, ly - 24, '— DEEDS —', {
        fontFamily: '"Courier New", monospace', fontSize: '12px', color: '#b8893c'
      }).setDepth(10);

      if (R) {
        line('Rank', R.rankName() + (R.isElite() ? '  ★' : ''), leftX, ly); ly += 22;
        line('Renown', R.renown, leftX, ly); ly += 22;
        line('Fields won', R.layers.kensai.battlesWon, leftX, ly); ly += 22;
        line('Command rating', R.layers.kensai.command, leftX, ly); ly += 22;
        line('Doctrines mastered', R.layers.oneiromancy.doctrinesMastered, leftX, ly); ly += 22;
        line('Standing (court)', R.layers.courtcraft.standing, leftX, ly); ly += 22;
        line('Nerve (the flight)', R.layers.flight.nerve, leftX, ly); ly += 22;
      }
      line('Foes felled', (WS ? WS.countKills() : this.kills), leftX, ly); ly += 22;
      line('Names carried', (WS ? WS.engraved.length : 0), leftX, ly); ly += 22;
      line('Final score', this.score, leftX, ly, '#e8c878'); ly += 22;

      // ── Right column: the moral verdict + virtue bars ──
      const rightX = W * 0.54;
      let ry = H * 0.24;
      this.add.text(rightX, ry - 24, '— THE ASH COURT —', {
        fontFamily: '"Courier New", monospace', fontSize: '12px', color: '#b8893c'
      }).setDepth(10);

      const verdict = WS && WS.courtVerdict;
      const verdictText = {
        'high':  'The names spoke FOR thee. The Five were satisfied.',
        'mixed': 'A true, mixed ledger. The Court respected its honesty.',
        'heavy': 'The cost outweighed — but no name was hidden.'
      }[verdict] || 'The inquiry was not held.';
      const verdictColor = { 'high': '#9ad89a', 'mixed': '#c8b86a', 'heavy': '#e08a7a' }[verdict] || '#a89878';
      this.add.text(rightX, ry, verdictText, {
        fontFamily: '"Cormorant Garamond", Georgia, serif', fontSize: '14px',
        color: verdictColor, fontStyle: 'italic',
        wordWrap: { width: W * 0.30 }
      }).setDepth(10);
      ry += 52;

      if (WS && WS.courtVirtue) {
        this.add.text(rightX, ry, 'The word kept for thee: ' + WS.courtVirtue, {
          fontFamily: '"Courier New", monospace', fontSize: '13px', color: '#e8c878'
        }).setDepth(10);
        ry += 30;
      }

      // Virtue bar chart from the Whetstone tally.
      this.add.text(rightX, ry, '— VIRTUES UPHELD —', {
        fontFamily: '"Courier New", monospace', fontSize: '12px', color: '#b8893c'
      }).setDepth(10);
      ry += 22;
      const tally = (WS && WS.virtueTally) ? WS.virtueTally() : {};
      const order = global.BARGRIVYEK_VIRTUES || Object.keys(tally);
      const present = order.filter(v => tally[v]);
      const maxN = present.reduce((m, v) => Math.max(m, tally[v]), 1);
      const dom = (WS && WS.dominantVirtue) ? WS.dominantVirtue() : null;
      for (const v of present) {
        const n = tally[v];
        const bars = '▓'.repeat(n) + '░'.repeat(Math.max(0, maxN - n));
        const isDom = (v === dom);
        this.add.text(rightX, ry,
          (isDom ? '★ ' : '  ') + v.padEnd(18, ' ') + ' ' + bars, {
            fontFamily: '"Courier New", monospace', fontSize: '12px',
            color: isDom ? '#e8c878' : '#a89878'
          }).setDepth(10);
        ry += 17;
      }
      if (present.length === 0) {
        this.add.text(rightX, ry, '  (the stone bears no marks)', {
          fontFamily: '"Courier New", monospace', fontSize: '12px', color: '#6a5a44'
        }).setDepth(10);
      }

      // Prompt
      this.time.delayedCall(1400, () => {
        this.prompt = this.add.text(W/2, H - 26,
          '— press SPACE to close the ledger —', {
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '14px', color: '#88c8c0', fontStyle: 'italic'
          }).setOrigin(0.5).setDepth(10);
        this.tweens.add({ targets: this.prompt, alpha: { from: 1, to: 0.4 },
          duration: 1200, yoyo: true, repeat: -1 });
        this._ready = true;
      });

      this.input.keyboard.on('keydown', (e) => {
        if (!this._ready) return;
        if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape' || e.key === 'Backspace') {
          this._proceed();
        }
      });
    }

    _proceed() {
      this.cameras.main.fade(900, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        if (global.SAVE && global.SAVE.qualifies(this.score)) {
          this.scene.start('HighScoreScene', {
            score: this.score, chapter: this.chapter,
            kills: (global.WHETSTONE ? global.WHETSTONE.countKills() : this.kills)
          });
        } else {
          this.scene.start('SplashScene');
        }
      });
    }
  }

  global.ReportCardScene = ReportCardScene;
})(window);
