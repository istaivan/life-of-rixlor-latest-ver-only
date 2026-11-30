/* HighScoreScene.js — Life of Rixlor v0.7
 *
 * Tidal Genesis-style rotary initials entry on a death/game-over, then the
 * final hi-score splash with Whetstone preview (3 sampled names). Reuses
 * the HTML overlay in index.html driven by Phaser scene logic.
 *
 * Music: hi-entry phase. We slow Track 06 — Demigods Don't Need Counselors —
 * via the playbackRate property to roughly -30% (rate 0.70) for the
 * mechanically-appropriate dismissal feel (per ROADMAP v0.3 §15.3).
 */

(function (global) {
  'use strict';

  const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  class HighScoreScene extends Phaser.Scene {
    constructor() { super({ key: 'HighScoreScene' }); }

    init(data) {
      this.score = (data && data.score) | 0;
      this.chapter = (data && data.chapter) || '?';
      this.kills = (data && data.kills) | 0;
      this.qualifies = global.SAVE.qualifies(this.score);
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      // Background
      this.add.rectangle(W/2, H/2, W, H, 0x0a0805).setDepth(0);

      // Death banner
      this.add.text(W/2, H * 0.18, 'RIXLOR FELL', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '52px',
        color: '#6a1212',
        fontStyle: 'italic'
      }).setOrigin(0.5);

      const subline = this.add.text(W/2, H * 0.26,
        'Chapter: ' + this.chapter + '   ·   Score: ' + this.score + '   ·   Kills: ' + this.kills, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '17px',
          color: '#88c8c0',
          fontStyle: 'italic'
        }).setOrigin(0.5);

      // Switch to hi-entry music (Track 06 at slowed playback)
      // Stop current and start bgm06 with rate 0.70
      this._playSlowedBgm06();

      if (this.qualifies) {
        this._showInitialsEntry();
      } else {
        this._showFinalSplash(null, -1);
      }
    }

    _playSlowedBgm06() {
      // v1.34: respect atomic track lock if active (e.g. playthrough capture).
      if (global.MUSIC && global.MUSIC.isTrackLocked && global.MUSIC.isTrackLocked()) return;
      // We bypass MusicManager's normal phase logic here so we can set
      // playbackRate on the underlying <audio>.
      const t = global.RIXLOR_OST.find(x => x.key === 'bgm06');
      if (!t || !t.url) return;
      // Stop any existing
      if (global.MUSIC.currentAudio) {
        try { global.MUSIC.currentAudio.pause(); } catch (e) {}
      }
      const a = new Audio(t.url);
      a.loop = true;
      a.playbackRate = 0.70;
      a.preservesPitch = false;  // let the pitch drop too, for the dirge feel
      a.volume = 0;
      a.play().catch(() => {});
      global.MUSIC.currentAudio = a;
      global.MUSIC.currentTrack = t;
      global.MUSIC._updateBand(t);
      global.MUSIC._fade(a, 0, 0.40, 1200);
    }

    _showInitialsEntry() {
      this.initials = ['A', 'A', 'A'];
      this.slotIdx = 0;
      this._renderOverlay();
      document.getElementById('initials-overlay').classList.add('active');

      // Slot click handlers
      const slots = document.querySelectorAll('#initials-overlay .slot');
      slots.forEach((slotEl, idx) => {
        slotEl.onclick = () => {
          this.slotIdx = idx;
          this._renderOverlay();
        };
        slotEl.onwheel = (ev) => {
          ev.preventDefault();
          const dir = ev.deltaY > 0 ? 1 : -1;
          this._rollChar(idx, dir);
        };
      });

      this._keyHandler = (e) => {
        if (e.key === 'ArrowUp')   this._rollChar(this.slotIdx, -1);
        if (e.key === 'ArrowDown') this._rollChar(this.slotIdx, +1);
        if (e.key === 'ArrowLeft') {
          this.slotIdx = (this.slotIdx + 2) % 3;
          this._renderOverlay();
        }
        if (e.key === 'ArrowRight') {
          this.slotIdx = (this.slotIdx + 1) % 3;
          this._renderOverlay();
        }
        if (e.key === 'Enter') this._confirmInitials();
      };
      window.addEventListener('keydown', this._keyHandler);
      this.events.once('shutdown', () => {
        if (this._keyHandler) {
          window.removeEventListener('keydown', this._keyHandler);
          this._keyHandler = null;
        }
        const ov = document.getElementById('initials-overlay');
        if (ov) ov.classList.remove('active');
      });
    }

    _rollChar(slotIdx, dir) {
      const curr = this.initials[slotIdx];
      let i = CHARS.indexOf(curr);
      if (i < 0) i = 0;
      i = (i + dir + CHARS.length) % CHARS.length;
      this.initials[slotIdx] = CHARS[i];
      this._renderOverlay();
    }

    _renderOverlay() {
      const slots = document.querySelectorAll('#initials-overlay .slot');
      slots.forEach((s, i) => {
        s.textContent = this.initials[i];
        if (i === this.slotIdx) s.classList.add('active');
        else s.classList.remove('active');
      });
    }

    _confirmInitials() {
      window.removeEventListener('keydown', this._keyHandler);
      const initials = this.initials.join('');
      const idx = global.SAVE.addHiScore({
        initials,
        score: this.score,
        chapter: this.chapter,
        kills: this.kills,
        date: new Date().toISOString().slice(0, 10)
      });
      document.getElementById('initials-overlay').classList.remove('active');
      this._showFinalSplash(initials, idx);
    }

    _showFinalSplash(initials, position) {
      const W = this.W, H = this.H;

      const list = global.SAVE.getHiScores();
      const head = this.add.text(W/2, H * 0.36,
        position >= 0
          ? 'Thy name is engraved at position #' + (position + 1)
          : 'Thy name doth not yet earn the stone',
        {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '22px',
          color: '#b8893c',
          fontStyle: 'italic'
        }
      ).setOrigin(0.5);

      // Show top 10 with the new entry highlighted
      const startY = H * 0.43;
      for (let i = 0; i < Math.min(10, list.length); i++) {
        const e = list[i];
        const isMe = position >= 0 && i === position;
        const text = ' ' + String(i + 1).padStart(2, ' ') + '.  ' +
          e.initials + '   ' +
          String(e.score).padStart(6, ' ') + '   ' +
          e.chapter.padEnd(18, ' ').slice(0, 18) +
          String(e.kills).padStart(4, ' ');
        const t = this.add.text(W/2, startY + i * 20, text, {
          fontFamily: '"Courier New", monospace',
          fontSize: '14px',
          color: isMe ? '#d8c9a7' : (i < 3 ? '#a89878' : '#5a4a36')
        }).setOrigin(0.5);
        if (isMe) {
          this.tweens.add({
            targets: t, alpha: { from: 1, to: 0.45 },
            duration: 900, yoyo: true, repeat: -1
          });
        }
      }

      // Whetstone preview — 3 sampled names
      const sample = global.WHETSTONE.sample(3);
      const wsHead = this.add.text(W/2, H * 0.78,
        '— from the Whetstone of Bargrivyek —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '14px',
          color: '#6a5a44',
          fontStyle: 'italic'
        }).setOrigin(0.5);
      let py = H * 0.81;
      for (const s of sample) {
        const txt = this.add.text(W/2, py, s.name, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '15px',
          color: s.valence === 'mystery' ? '#88c8c0' : '#a89878',
          fontStyle: 'italic'
        }).setOrigin(0.5);
        py += 19;
      }

      // Hint
      this.add.text(W/2, H - 30,
        '— press SPACE to return to the title —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '14px',
          color: '#88c8c0',
          fontStyle: 'italic'
        }).setOrigin(0.5);

      this.input.keyboard.on('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape' || e.key === 'Backspace') {
          this.cameras.main.fade(600, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('SplashScene');
          });
        }
      });
    }
  }

  global.HighScoreScene = HighScoreScene;
})(window);
