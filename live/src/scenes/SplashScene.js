/* SplashScene.js — Life of Rixlor v1.6
 *
 * The persistent 6-page title splash. Pages cycle on ← → arrows or auto every
 * 12 seconds. SPACE → NEW GAME. L → LOAD GAME. Pattern lifted from Tidal
 * Genesis and Cask of Amontillado.
 *
 * Pages:
 *  [0] TITLE       — logo, version, animated cascading-wave credit line
 *  [1] CONTROLS    — keyboard reference
 *  [2] STORY       — Rixlor's brief, no spoilers, Takālu hinted
 *  [3] HIGH SCORES — top 20, scrollable
 *  [4] CREDITS     — composer, code, MUD acknowledgement
 *  [5] LOAD GAME   — slot picker
 */

(function (global) {
  'use strict';

  const PAGE_TITLES = ['TITLE', 'CONTROLS', 'STORY', 'HIGH SCORES', 'CREDITS', 'LOAD GAME'];
  const PAGE_COUNT = PAGE_TITLES.length;
  const AUTO_CYCLE_MS = 12000;

  class SplashScene extends Phaser.Scene {
    constructor() { super({ key: 'SplashScene' }); }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      // Background
      this.add.rectangle(W/2, H/2, W, H, 0x0b0805).setDepth(0);

      // Background art rotates: use the OST chapter art as ambient
      this.bgArtKey = 'art00';
      this.bgArt = this.add.image(W/2, H/2, this.bgArtKey)
        .setAlpha(0.18)
        .setDepth(1);
      this._scaleArt(this.bgArt);

      // Dim layer over art
      this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.45).setDepth(2);

      // Page container (rebuilt per page render)
      this.pageContainer = this.add.container(0, 0).setDepth(10);

      // Page indicator row (bottom)
      // v1.19.2: was a single Text with all dots; now a row of individual
      // clickable Text objects so the player can mouse-click any dot to
      // jump to that page. The auto-cycle continues normally after a
      // click. Hand cursor on hover for affordance.
      this._dotGap = 18;
      this._dotTexts = [];
      const dotsTotalW = (PAGE_COUNT - 1) * this._dotGap;
      const dotsStartX = (W / 2) - (dotsTotalW / 2);
      for (let i = 0; i < PAGE_COUNT; i++) {
        const t = this.add.text(dotsStartX + i * this._dotGap, H - 24,
          i === 0 ? '●' : '○', {
            fontFamily: '"Courier New", monospace',
            fontSize: '14px',
            color: '#8a7a64'
          }).setOrigin(0.5).setDepth(20);
        t.setInteractive({ useHandCursor: true });
        t.on('pointerdown', (() => {
          const targetIdx = i;
          return () => {
            this._switchToPage(targetIdx);
            this._resetAutoTimer();
          };
        })());
        this._dotTexts.push(t);
      }
      // Backward-compat: keep this.pageIndicator referencing the dot row
      // so _switchToPage's setText call (which we'll patch) doesn't crash
      // any older code path. We use the array internally for renders.
      this.pageIndicator = { setText: (s) => this._renderDotRow(this.currentPage) };

      // Page-name label (bottom-left)
      this.pageLabel = this.add.text(20, H - 26, '', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '14px',
        color: '#b8893c',
        fontStyle: 'italic'
      }).setDepth(20);

      // Hint row (top-right)
      this.hint = this.add.text(W - 20, 20,
        '[←/→ or X] page  ·  [SPACE] new game  ·  [L] load  ·  click dot to jump', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '13px',
          color: '#6a5a44',
          fontStyle: 'italic'
        }).setOrigin(1, 0).setDepth(20);

      // Start music — title phase
      // Browsers may block autoplay until user input; first keypress will
      // resume via MUSIC.resumeIfNeeded.
      global.MUSIC.playPhase('title');

      // Page 0 first
      this.currentPage = 0;
      this._renderPage(0);

      // Input
      this.input.keyboard.on('keydown', (e) => this._onKey(e));

      // Auto-cycle
      this._autoTimer = this.time.addEvent({
        delay: AUTO_CYCLE_MS, loop: true,
        callback: () => this._cyclePage(1)
      });

      // v0.8.10 fix: bulletproof tween-cleanup on scene shutdown/destroy
      // so the credit-roll never outlives its Text targets.
      this.events.once('shutdown', this._cleanupTweens, this);
      this.events.once('destroy', this._cleanupTweens, this);
    }

    _cleanupTweens() {
      if (this._creditTween) {
        try { this._creditTween.stop(); this._creditTween.remove(); } catch (e) {}
        this._creditTween = null;
      }
      if (this._autoTimer) {
        try { this._autoTimer.remove(); } catch (e) {}
        this._autoTimer = null;
      }
    }

    _scaleArt(img) {
      const W = this.W, H = this.H;
      const scale = Math.max(W / img.width, H / img.height);
      img.setScale(scale);
    }

    _indicatorString(active) {
      return Array.from({ length: PAGE_COUNT }, (_, i) =>
        i === active ? '●' : '○'
      ).join('  ');
    }

    _onKey(e) {
      // Resume audio on first input
      global.MUSIC.resumeIfNeeded();

      const k = e.key;
      if (k === 'ArrowRight' || k === 'd' || k === 'D') {
        this._cyclePage(1); this._resetAutoTimer();
      } else if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
        this._cyclePage(-1); this._resetAutoTimer();
      } else if ((k === 'x' || k === 'X') && this.currentPage !== 5) {
        // v1.19.2: X advances the splash cycle by one dot (same as
        // arrow-right but on the home row). On page 5 (hi-scores), X
        // is reserved for delete-save and the page-5 block below
        // handles it.
        this._cyclePage(1); this._resetAutoTimer();
      } else if (k === ' ' || k === 'Enter') {
        if (this.currentPage === 5) {
          this._loadSelectedSlot();
        } else {
          this._startNewGame();
        }
      } else if (k === 'l' || k === 'L') {
        this._switchToPage(5);
      } else if (k === 'm' || k === 'M') {
        global.MUSIC.shuffle();
      } else if (k === 'n' || k === 'N') {
        global.MUSIC.mute();
      } else if (k === ',') {
        global.MUSIC.volDown();
      } else if (k === '.') {
        global.MUSIC.volUp();
      } else if (e.shiftKey && k === '~') {
        global.SAVE.resetHiScores();
        if (this.currentPage === 3) this._renderPage(3);
      }

      // Hi-score slot navigation
      if (this.currentPage === 5) {
        if (k === 'ArrowUp' || k === 'w' || k === 'W') {
          this._slotIdx = Math.max(0, (this._slotIdx || 0) - 1);
          this._renderPage(5);
        } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
          const max = (global.SAVE.listSlots().length) - 1;
          this._slotIdx = Math.min(max, (this._slotIdx || 0) + 1);
          this._renderPage(5);
        } else if (k === 'x' || k === 'X' || k === 'Delete') {
          // v0.9.1: delete the selected save slot.
          const slots = global.SAVE.listSlots();
          const idx = this._slotIdx || 0;
          if (slots.length && slots[idx]) {
            global.SAVE.deleteSlot(slots[idx].name);
            this._slotIdx = Math.max(0, idx - 1);
            this._renderPage(5);
          }
        }
      }
    }

    _resetAutoTimer() {
      if (this._autoTimer) this._autoTimer.remove(false);
      this._autoTimer = this.time.addEvent({
        delay: AUTO_CYCLE_MS, loop: true,
        callback: () => this._cyclePage(1)
      });
    }

    _cyclePage(dir) {
      this._switchToPage((this.currentPage + dir + PAGE_COUNT) % PAGE_COUNT);
    }

    _switchToPage(idx) {
      this.currentPage = idx;
      this._renderPage(idx);
      this._renderDotRow(idx);
      this.pageLabel.setText('· ' + PAGE_TITLES[idx] + ' ·');
      // Rotate the background art
      const artKey = 'art0' + (idx % 8);
      if (this.bgArt && this.textures.exists(artKey)) {
        this.bgArt.setTexture(artKey);
        this._scaleArt(this.bgArt);
      }
    }

    // v1.19.2: paint each dot in the clickable indicator row.
    _renderDotRow(activeIdx) {
      if (!this._dotTexts) return;
      for (let i = 0; i < this._dotTexts.length; i++) {
        const t = this._dotTexts[i];
        if (!t) continue;
        t.setText(i === activeIdx ? '●' : '○');
        t.setColor(i === activeIdx ? '#d8c9a7' : '#8a7a64');
      }
    }

    _renderPage(idx) {
      // v0.8.10 fix: stop any long-running tween bound to this page's
      // children BEFORE we destroy them. Without this, the credit-roll
      // tween keeps trying to write y/alpha to destroyed Text objects,
      // and Phaser's renderer hits a null Frame.cutX on the next tick.
      if (this._creditTween) {
        this._creditTween.stop();
        this._creditTween.remove();
        this._creditTween = null;
      }
      this.pageContainer.removeAll(true);
      switch (idx) {
        case 0: this._renderTitle(); break;
        case 1: this._renderControls(); break;
        case 2: this._renderStory(); break;
        case 3: this._renderHiScores(); break;
        case 4: this._renderCredits(); break;
        case 5: this._renderLoad(); break;
      }
    }

    _renderTitle() {
      const W = this.W, H = this.H;
      const title = this.add.text(W/2, H * 0.30, 'LIFE OF RIXLOR', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '78px',
        color: '#b8893c',
        fontStyle: 'italic',
        align: 'center'
      }).setOrigin(0.5);

      const subtitle = this.add.text(W/2, H * 0.30 + 60,
        '— a half-orc descends; a god promotes; a friend waits in the dream —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '17px',
          color: '#88c8c0',
          fontStyle: 'italic'
        }).setOrigin(0.5);

      const version = this.add.text(W/2, H * 0.30 + 92,
        'v1.34 — Days of Horror Edition  ·  theme: Death Game', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '13px',
          color: '#6a5a44',
          fontStyle: 'italic'
        }).setOrigin(0.5);

      // Animated cascading-wave credit line (Tax Romance / Cosmo-Balanced pattern)
      //
      // v0.8.1 crash fix: previously this used a 60Hz onUpdate calling
      // `setColor()` on 36 Text objects. setColor internally triggers
      // updateText → canvas re-draw → texture frame churn, which is
      // exactly the path that hits the Phaser ".cut" / ".length" null
      // crash when the GC or a browser extension evicts a frame. We
      // now use only `alpha`, `y`, and `tint` for the per-letter wave —
      // none of these touch the Text's canvas. setTint() multiplies a
      // mask against the GPU-rendered glyph at draw time, so we can
      // safely cycle colors at 60Hz without the re-render churn.
      //
      // v1.6: matches the color-cycling pattern from other istaivan
      // games (Tax Romance, Cosmo-Balanced, etc.) while biasing the
      // palette toward this game's orange/brown identity. Year is in
      // the copyright line.
      const creditStr = '© 2026 Douglas P. Stoothoff  ·  Music · Code · World';
      const creditChars = [];
      const startX = W/2 - (creditStr.length * 6.4) / 2;
      // Base color is a neutral warm-light so the tint can cycle freely
      // across the palette. Without this, the per-letter `color` style
      // would multiply against the tint and dim the cycle.
      const baseColor = '#e8d8b0';
      for (let i = 0; i < creditStr.length; i++) {
        const ch = this.add.text(startX + i * 6.4, H * 0.62, creditStr[i], {
          fontFamily: '"Courier New", monospace',
          fontSize: '14px',
          color: baseColor
        }).setOrigin(0.5);
        creditChars.push(ch);
      }
      // Orange/brown-biased palette. The cycle moves through these in
      // order, with a sine-wave phase offset per letter so the colors
      // cascade left-to-right like a wave.
      // RGB ints (NOT strings — setTint takes 0xRRGGBB).
      const TINT_PALETTE = [
        0xb8893c,  // brass (the existing title color)
        0xd8a060,  // amber
        0xfa8c4c,  // ember
        0xe0b070,  // pale gold
        0xcf7a48,  // rust
        0xaa5a3c,  // dark rust
        0xe8a878,  // peach
        0x9a4828   // blood-orange
      ];
      // Helper: lerp between two RGB ints by t ∈ [0,1]. Used to smooth
      // the cycle so neighboring palette indices fade through each other
      // instead of stepping abruptly.
      const lerpRgb = (a, b, t) => {
        const ar = (a >> 16) & 0xff, ag = (a >> 8) & 0xff, ab = a & 0xff;
        const br = (b >> 16) & 0xff, bg = (b >> 8) & 0xff, bb = b & 0xff;
        const r = Math.round(ar + (br - ar) * t);
        const g = Math.round(ag + (bg - ag) * t);
        const bl = Math.round(ab + (bb - ab) * t);
        return (r << 16) | (g << 8) | bl;
      };
      // Tween: sine-wave vertical bob + per-letter alpha shimmer + a
      // smooth palette cycle via setTint() (the GPU-fast path). No
      // setColor, no setFill, no canvas re-render.
      // v0.8.10 fix: keep a handle so we can stop it before pageContainer
      // gets removeAll'd by _renderPage. Otherwise the tween outlives its
      // Text targets and triggers the .cut crash inside Phaser's renderer.
      this._creditTween = this.tweens.add({
        targets: { t: 0 },
        t: 1,
        duration: 4000,
        repeat: -1,
        onUpdate: (tw) => {
          const t = tw.progress;
          for (let i = 0; i < creditChars.length; i++) {
            const ch = creditChars[i];
            // Defensive guards: skip if destroyed/inactive OR detached from scene
            if (!ch || !ch.active || !ch.scene) continue;
            const phase = (t * Math.PI * 2) + i * 0.32;
            ch.y = H * 0.62 + Math.sin(phase) * 4;
            ch.alpha = 0.7 + 0.3 * Math.sin(phase);
            // Color cycle: pick two adjacent palette entries by the
            // letter's cycle position, lerp between them by the fractional
            // part. Letter i is offset so the cycle cascades like the bob.
            const cycle = (t + i * 0.04) * TINT_PALETTE.length;
            const idx0 = Math.floor(cycle) % TINT_PALETTE.length;
            const idx1 = (idx0 + 1) % TINT_PALETTE.length;
            const frac = cycle - Math.floor(cycle);
            const tinted = lerpRgb(TINT_PALETTE[idx0], TINT_PALETTE[idx1], frac);
            ch.setTint(tinted);
          }
        }
      });
      this.pageContainer.add([title, subtitle, version, ...creditChars]);

      // Center bottom prompt
      const prompt = this.add.text(W/2, H * 0.84,
        '— press SPACE to begin —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '18px',
          color: '#d8c9a7',
          fontStyle: 'italic'
        }).setOrigin(0.5);
      this.tweens.add({
        targets: prompt, alpha: { from: 1, to: 0.4 },
        duration: 1200, yoyo: true, repeat: -1
      });
      this.pageContainer.add(prompt);
    }

    _renderControls() {
      const W = this.W, H = this.H;
      const head = this.add.text(W/2, H * 0.18, 'CONTROLS', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '38px',
        color: '#b8893c',
        fontStyle: 'italic'
      }).setOrigin(0.5);

      const rows = [
        ['Move',           '↑ ↓ ← →   or   W A S D   or   vi-keys h j k l'],
        ['Move diagonally','y u b n  (vi diagonals)'],
        ['Attack',         'bump into enemy'],
        ['Wait one turn',  '. (period)   or   Space'],
        ['Pick up / Use',  ', (comma)   or   G'],
        ['Inventory / Equipment', 'i  /  e'],
        ['Eat / Quaff / Read', 'E  /  q  /  r'],
        ['Wield weapon',   'w        Take off:  (via e list)  t'],
        ['Put on / Remove ring', 'P  /  R'],
        ['Aim a wand',     'a   (dig wands prompt a direction)'],
        ['Tunnel / dig',   'T   (stone-to-mud wand also via  a)'],
        ['Throw (tame pet)', 't   (toss tripe at a beast)'],
        ['Light torch',    'A          Look / Examine:  L  /  x'],
        ['Search',         's          Fire / load missile:  f'],
        ['Descend stairs', '>   (when standing on  >  or beacon)'],
        ['Merchant',       'g greet · 1-5 buy pet · A-F buy goods · S sell · Backspace leave'],
        ['In battle',      'T tactics · J skirmisher/pet leap · I supplies · Z zap wand · E end turn'],
        ['Acknowledge transmission', 'B (Bargrivyek)   or   T (Takālu)'],
        ['Help screen',    '?'],
        ['Music shuffle / mute', 'M  /  N'],
        ['Volume',         ', (down)   . (up)'],
        ['Save game',      'S (named)   or   F5 (any safe room)'],
        ['Reset hiscores', 'Shift + ~'],
      ];

      let y = H * 0.255;
      const objs = [head];
      for (const [label, key] of rows) {
        const l = this.add.text(W * 0.30, y, label, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '15px',
          color: '#d8c9a7'
        }).setOrigin(1, 0.5);
        const k = this.add.text(W * 0.32, y, key, {
          fontFamily: '"Courier New", monospace',
          fontSize: '13px',
          color: '#b8893c'
        }).setOrigin(0, 0.5);
        objs.push(l, k);
        y += 21;
      }
      this.pageContainer.add(objs);
    }

    _renderStory() {
      const W = this.W, H = this.H;
      const head = this.add.text(W/2, H * 0.16, 'STORY', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '38px',
        color: '#b8893c',
        fontStyle: 'italic'
      }).setOrigin(0.5);

      const body = [
        "You are Rixlor, an orc of the Digal Clan, born in the deep workings of Dino Island.",
        "",
        "Your god has chosen you. So have twenty-three other candidates. The death game is on.",
        "",
        "Climb the rank ladder. Pass the trials. Cross the storm-coast and the burning steps.",
        "",
        "And when you sleep, listen carefully — someone soft will be there to teach you what",
        "you need to know to live one more day.",
        "",
        "Her name is Takālu.",
        "",
        "You will, in time, be asked to choose between her and your closest friend.",
        "",
        "Choose carefully. The Whetstone remembers."
      ].join('\n');

      const txt = this.add.text(W/2, H * 0.52, body, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '18px',
        color: '#d8c9a7',
        align: 'center',
        lineSpacing: 6,
        wordWrap: { width: W * 0.7 }
      }).setOrigin(0.5);

      this.pageContainer.add([head, txt]);
    }

    _renderHiScores() {
      const W = this.W, H = this.H;
      const head = this.add.text(W/2, H * 0.10, 'HIGH SCORES — The Whetstone of Bargrivyek', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '26px',
        color: '#b8893c',
        fontStyle: 'italic'
      }).setOrigin(0.5);

      const list = global.SAVE.getHiScores();
      const colHead = this.add.text(W/2, H * 0.18,
        '  #   INI    SCORE   CHAPTER             KILLS   DATE', {
          fontFamily: '"Courier New", monospace',
          fontSize: '13px',
          color: '#88c8c0'
        }).setOrigin(0.5);

      const startY = H * 0.22;
      const lineH = 19;
      const lines = [];
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        const text = ' ' + String(i + 1).padStart(2, ' ') + '.  ' +
          e.initials + '   ' +
          String(e.score).padStart(6, ' ') + '   ' +
          e.chapter.padEnd(20, ' ').slice(0, 20) +
          String(e.kills).padStart(4, ' ') + '   ' +
          e.date;
        const t = this.add.text(W/2, startY + i * lineH, text, {
          fontFamily: '"Courier New", monospace',
          fontSize: '13px',
          color: i < 3 ? '#d8c9a7' : '#8a7a64'
        }).setOrigin(0.5);
        lines.push(t);
      }
      this.pageContainer.add([head, colHead, ...lines]);
    }

    _renderCredits() {
      const W = this.W, H = this.H;
      const head = this.add.text(W/2, H * 0.14, 'CREDITS', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '38px',
        color: '#b8893c',
        fontStyle: 'italic'
      }).setOrigin(0.5);

      const body = [
        '— Composer, world, lead code —',
        'Douglas P. Stoothoff',
        '',
        '— Music —',
        '"Life of Rixlor" original soundtrack, 8 tracks',
        'composed for LoneRabbit OST Composing Jam #7, 2024.',
        '',
        '— Engine —',
        'Phaser 3 (HTML5 + Canvas)',
        '',
        '— Inspirations & acknowledgements —',
        'SlothMUD (a free DikuMUD descendant) — toponyms and world flavor',
        'AD&D 1st-edition Manual of the Planes — structural inspiration only',
        'The public-domain mythological corpora Gygax & Arneson also drew from',
        '',
        'Built with the istaivan codebase corpus: Clover Delve, RTCH,',
        'Cask of Amontillado, Flight of the Flightless, spiracle, Tidal Genesis,',
        'Tax Romance, Wyrm Blaster, Puddlefish Saga.',
      ].join('\n');

      const txt = this.add.text(W/2, H * 0.52, body, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '15px',
        color: '#d8c9a7',
        align: 'center',
        lineSpacing: 4
      }).setOrigin(0.5);

      this.pageContainer.add([head, txt]);
    }

    _renderLoad() {
      const W = this.W, H = this.H;
      const head = this.add.text(W/2, H * 0.16, 'LOAD GAME', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '38px',
        color: '#b8893c',
        fontStyle: 'italic'
      }).setOrigin(0.5);

      const slots = global.SAVE.listSlots();
      const objs = [head];

      if (slots.length === 0) {
        const empty = this.add.text(W/2, H * 0.45,
          '(no saved games yet — press SPACE on the title page to start a new game)', {
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '17px',
            color: '#8a7a64',
            fontStyle: 'italic',
            align: 'center'
          }).setOrigin(0.5);
        objs.push(empty);
      } else {
        const idx = this._slotIdx || 0;
        const startY = H * 0.30;
        for (let i = 0; i < slots.length; i++) {
          const s = slots[i];
          const txt = (i === idx ? '▶ ' : '  ') +
            s.name.padEnd(20, ' ').slice(0, 20) +
            '  ·  ' + (s.chapter || '?').padEnd(16, ' ') +
            '  ·  ' + s.savedAt.slice(0, 10);
          const t = this.add.text(W/2, startY + i * 24, txt, {
            fontFamily: '"Courier New", monospace',
            fontSize: '14px',
            color: i === idx ? '#d8c9a7' : '#8a7a64'
          }).setOrigin(0.5);
          objs.push(t);
        }
        const hint = this.add.text(W/2, H * 0.78,
          '[↑/↓] select  ·  [SPACE/ENTER] load  ·  [X] delete', {
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '14px',
            color: '#88c8c0',
            fontStyle: 'italic'
          }).setOrigin(0.5);
        objs.push(hint);
      }
      this.pageContainer.add(objs);
    }

    _loadSelectedSlot() {
      const slots = global.SAVE.listSlots();
      const idx = this._slotIdx || 0;
      if (slots.length === 0) return this._startNewGame();
      const state = global.SAVE.loadSlot(slots[idx].name);
      if (state) {
        // v0.8.19: restore the persistent cross-genre entity if present.
        if (state.rixlor && global.RixlorEntity) {
          global.RIXLOR = global.RixlorEntity.deserialize(state.rixlor);
        }
        // v1.34: restore persistent coin purse if saved.
        if (state.money && global.MoneyManager) {
          global.MONEY = global.MoneyManager.deserialize(state.money);
        }
        // Continue from where the player left off
        this.scene.start(state.scene || 'MinesScene', { resumed: state });
      }
    }

    _startNewGame() {
      // Stop the auto-cycle, fire the first Bargrivyek transmission, then
      // hand off to the Mines.
      if (this._autoTimer) this._autoTimer.remove(false);
      this.cameras.main.fade(800, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('MinesScene', { fresh: true });
      });
    }

    _hslToHex(h, s, l) {
      s /= 100; l /= 100;
      const k = n => (n + h / 30) % 12;
      const a = s * Math.min(l, 1 - l);
      const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      const toHex = n => Math.round(255 * f(n)).toString(16).padStart(2, '0');
      return '#' + toHex(0) + toHex(8) + toHex(4);
    }
  }

  global.SplashScene = SplashScene;
})(window);
