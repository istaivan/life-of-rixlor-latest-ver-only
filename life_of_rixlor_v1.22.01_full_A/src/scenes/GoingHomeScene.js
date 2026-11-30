/* GoingHomeScene.js — Life of Rixlor v0.8.8
 *
 * The final-act chase scene. Rixlor is Supreme Bashar of the Outer Planes
 * army; everything looks fine career-wise. But Takālu warned him long ago,
 * before she left for good, that the political infighting among
 * Bargrivyek's demigod-generals would eventually circle back to him, and
 * a squad would be sent. From his Supreme-Bashar office window he sees
 * the 2x2 diamond of orcs crossing the quad below — the classic assassin
 * formation. He knows.
 *
 * The player's job: run through the corridors to the shuttle pad before
 * the diamond reaches the office. Three corridor segments, each with a
 * small spatial puzzle (avoid the diamond's line-of-sight, slip past
 * an orderly, time the courtyard crossing). Tark Bog-Foot is in the
 * shuttle warming the engines.
 *
 * Music: bgm07 — Going Home. The dramatic register matches: the track
 * is wistful, not panicked; this isn't a flight in fear, this is a
 * professional officer recognizing the moment and executing the prepared
 * extraction plan.
 *
 * On scene complete: transition to EpilogueScene (or directly into the
 * Old Thalos SE Tower acceptance once that scene exists in Act V).
 */

(function (global) {
  'use strict';

  const TILE = 22;
  const COLS = 42;
  const ROWS = 22;

  // Map glyphs: # wall, . floor, " grass (quad), > shuttle pad,
  // W window-view-out (Rixlor's office), D doorway
  const MAP = [
    '##########################################',
    '#.................#......................#',
    '#.RIXLOR.OFFICE...#......AIDES.HALL......#',
    '#.................#......................#',
    '#.W..............D#D.....................#',
    '#.W.......T......D.D...................D.#',
    '#.W..............D#D..............k......#',
    '#.................#......................#',
    '###D#D#####D######D######D#D###D#######D##',
    '..."""""""""""""""""""""""""""""""""""....',
    '..."""""""""""""""""""""""""""""""""""....',
    '..."""""""""""""o"""""""""""""""""""""....',
    '..."""""""""""""o"o"""""""""""""""""""....',
    '..."""""""""""""""o"""""""""""""""""""....',
    '..."""""""""""""""""""""""""""""""""""....',
    '..."""""""""""""""""""""""""""""""""""....',
    '###D####D########################D########',
    '#.......................#................#',
    '#....SHUTTLE.BAY........#....EAST.HALL...#',
    '#......>...........d....#................#',
    '#.......................#................#',
    '##########################################',
  ];

  class GoingHomeScene extends Phaser.Scene {
    constructor() { super({ key: 'GoingHomeScene' }); }

    init(data) {
      this.afterScene = (data && data.afterScene) || 'EpilogueScene';
      this.branch = (data && data.branch) || 'ghaur';
      this.playerState = (data && data.playerState) || null;  // v0.8.18
      this.phase = 'prelude';  // 'prelude' → 'chase'
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      // Background
      this.bg = this.add.rectangle(W/2, H/2, W, H, 0x0a0a0e).setDepth(0);

      // Start in the prelude phase. The chase map is built only after
      // the player advances past the prelude.
      this._buildPrelude();
    }

    // ─────────────────────────────────────────────────────────────────
    //  PRELUDE: Rixlor at his desk. He's tapping his fingers. The
    //  Supreme-Bashar rank flag stands at one side of the desk; the
    //  Digal Clan heraldic banner stands at the other. Three file
    //  cabinets line the back wall. A floor lamp. The window with the
    //  view of the quad below. No one would think anything amiss.
    //  But Rixlor has been tipped off, and the player needs to see
    //  what he's seeing before the chase begins.
    // ─────────────────────────────────────────────────────────────────
    _buildPrelude() {
      const W = this.W, H = this.H;
      this.preludeLayer = this.add.container(0, 0).setDepth(5);

      // Title strip
      // v1.20.22: name Bargrivyek's capital planet — Gorrhast, "the
      // Nail" (the world that holds the goblinoid factions together,
      // the way a nail holds boards). This is the Orcs' Kaitain: the
      // seat of high command and the demigod-generals' court. The
      // GoingHome chase plays out in the Supreme-Bashar wing here.
      this.preludeLayer.add(this.add.text(W/2, 32,
        'GORRHAST · the Nail · capital world of Bargrivyek\'s high command', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '18px', color: '#88c8c0', fontStyle: 'italic'
        }).setOrigin(0.5));

      this.preludeLayer.add(this.add.text(W/2, 58,
        'The Supreme-Bashar wing · Acting Supreme Bashar Rixlor, fourth year of service', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '13px', color: '#6a5a44'
        }).setOrigin(0.5));

      // ── Floor: a long horizontal line of stone ────────────────────
      const floorY = H - 110;
      const floorGfx = this.add.graphics();
      floorGfx.lineStyle(1, 0x3a3024, 1);
      for (let x = 60; x < W - 60; x += 14) {
        floorGfx.moveTo(x, floorY);
        floorGfx.lineTo(x + 8, floorY);
      }
      floorGfx.strokePath();
      this.preludeLayer.add(floorGfx);

      // ── Back wall stones (CP437 ▓▒░ texture) ──────────────────────
      const wallY = floorY - 200;
      const wallStripe = '▓▒░▓▒░░▒▓▒░▓░▒▓▒░▓░▒▓▒░▓▒░░▒▓▒░▓░▒▓▒░▓░▒▓▒░▓▒░░▒▓';
      const wallText = this.add.text(W/2, wallY, wallStripe, {
        fontFamily: '"Courier New", monospace',
        fontSize: '17px', color: '#2a2418'
      }).setOrigin(0.5, 0).setAlpha(0.45);
      this.preludeLayer.add(wallText);

      // ── File cabinets behind the desk (3 of them, CP437 boxes) ─────
      const cabX = [W * 0.18, W * 0.30, W * 0.42];
      for (const cx of cabX) {
        // Body
        const cab = this.add.text(cx, floorY - 16,
          '╔═══╗\n║▤▤▤║\n╠═══╣\n║▤▤▤║\n╠═══╣\n║▤▤▤║\n╚═══╝', {
            fontFamily: '"Courier New", monospace',
            fontSize: '15px', color: '#5a4a30', align: 'center'
          }).setOrigin(0.5, 1);
        this.preludeLayer.add(cab);
      }

      // ── The window (left side, looking out at the quad) ────────────
      const winX = W * 0.65, winY = floorY - 120;
      const winFrame = this.add.text(winX, winY,
        '┌─────────┐\n│░░░░░░░░░│\n│░░░░░░░░░│\n│░░░░░░░░░│\n│░░░░░░░░░│\n└─────────┘', {
          fontFamily: '"Courier New", monospace',
          fontSize: '16px', color: '#88c8c0', align: 'center'
        }).setOrigin(0.5);
      this.preludeLayer.add(winFrame);
      // Tiny diamond formation visible through the window — VERY small
      this.preludeLayer.add(this.add.text(winX, winY,
        '◆\n◆◆\n◆', {
          fontFamily: '"Courier New", monospace',
          fontSize: '8px', color: '#6a1212', align: 'center', fontStyle: 'bold'
        }).setOrigin(0.5).setAlpha(0.0));  // Will fade in later

      // ── Floor lamp to the right of the window ──────────────────────
      const lampX = W * 0.79, lampY = floorY - 8;
      this.preludeLayer.add(this.add.text(lampX, lampY,
        '╔╗\n╚╣\n░║\n░║\n░║', {
          fontFamily: '"Courier New", monospace',
          fontSize: '14px', color: '#b8893c', align: 'center'
        }).setOrigin(0.5, 1));

      // ── The desk (center-bottom of screen, with two flags) ─────────
      const deskCenterX = W / 2;
      const deskTopY = floorY - 60;
      // Desk surface
      const desk = this.add.text(deskCenterX, deskTopY,
        '┌─────────────────────────────────┐\n│                                 │\n│                                 │\n└─────────────────────────────────┘', {
          fontFamily: '"Courier New", monospace',
          fontSize: '14px', color: '#8a6a3a', align: 'center'
        }).setOrigin(0.5);
      this.preludeLayer.add(desk);

      // Some clutter on the desk: an inkpot, a folded letter, a writing-quill
      this.preludeLayer.add(this.add.text(deskCenterX - 90, deskTopY - 4,
        '¤', { fontFamily: '"Courier New", monospace', fontSize: '16px',
                color: '#5a3030' }).setOrigin(0.5));  // inkpot
      this.preludeLayer.add(this.add.text(deskCenterX - 60, deskTopY - 2,
        '═══', { fontFamily: '"Courier New", monospace', fontSize: '14px',
                color: '#d8c9a7' }).setOrigin(0.5));  // letter
      this.preludeLayer.add(this.add.text(deskCenterX + 80, deskTopY - 6,
        '\\', { fontFamily: '"Courier New", monospace', fontSize: '18px',
                color: '#88c8c0' }).setOrigin(0.5));  // quill

      // ── Rixlor's HAND on the desk (the @ glyph stands in for him,  ─
      //    seated; we'll animate a tiny finger-tap glyph above the desk) ─
      this.preludeLayer.add(this.add.text(deskCenterX, deskTopY - 30,
        '@', { fontFamily: '"Courier New", monospace', fontSize: '28px',
                color: '#d8c9a7' }).setOrigin(0.5));  // Rixlor's head

      // The tapping finger glyph — animated below
      this.tappingFinger = this.add.text(deskCenterX + 40, deskTopY - 4,
        '\'', { fontFamily: '"Courier New", monospace', fontSize: '20px',
                color: '#d8c9a7' }).setOrigin(0.5);
      this.preludeLayer.add(this.tappingFinger);
      // Idle finger-tap tween: drops the glyph 2px then lifts it
      this.tappingTween = this.tweens.add({
        targets: this.tappingFinger,
        y: { from: deskTopY - 4, to: deskTopY - 1 },
        duration: 280,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        onYoyo: () => {
          // Subtle 'click' tap sound via the SFX module
          if (global.SFX) global.SFX.click();
        }
      });

      // ── Rank flag (Supreme Bashar) on the LEFT of the desk ─────────
      // Like a US brigadier general's one-star flag, but for this game:
      // a maroon banner with a circle of 13 small stars around a central
      // brass disk. Drawn entirely from CP437 + box-drawing.
      const rankFlagX = deskCenterX - 200;
      const rankPoleY = floorY - 4;
      // Pole
      const rankPole = this.add.graphics();
      rankPole.lineStyle(2, 0x5a4a30, 1);
      rankPole.moveTo(rankFlagX, rankPoleY);
      rankPole.lineTo(rankFlagX, rankPoleY - 140);
      rankPole.strokePath();
      this.preludeLayer.add(rankPole);
      // Pole finial
      this.preludeLayer.add(this.add.text(rankFlagX, rankPoleY - 142,
        '♦', { fontFamily: '"Courier New", monospace', fontSize: '14px',
                color: '#b8893c' }).setOrigin(0.5, 1));
      // Flag rectangle (maroon background)
      this.preludeLayer.add(this.add.rectangle(rankFlagX + 50, rankPoleY - 96,
        100, 64, 0x6a1212).setOrigin(0.5).setStrokeStyle(1, 0xb8893c));
      // The circle of 13 stars + central disk — rendered as a glyph composite
      // The 13 stars form a ring; central glyph is the brass disk (◉)
      const ringText = '·★·★·\n★·★·★\n★◉★\n★·★·★\n·★·★·';
      this.preludeLayer.add(this.add.text(rankFlagX + 50, rankPoleY - 96,
        ringText, {
          fontFamily: '"Courier New", monospace',
          fontSize: '10px', color: '#d8c9a7', align: 'center', lineSpacing: -2
        }).setOrigin(0.5));
      // Caption under the rank flag
      this.preludeLayer.add(this.add.text(rankFlagX + 50, rankPoleY + 12,
        'Supreme Bashar', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '11px', color: '#6a5a44', fontStyle: 'italic'
        }).setOrigin(0.5));

      // ── Heraldic flag (Digal Clan) on the RIGHT of the desk ────────
      const herFlagX = deskCenterX + 200;
      const herPole = this.add.graphics();
      herPole.lineStyle(2, 0x5a4a30, 1);
      herPole.moveTo(herFlagX, rankPoleY);
      herPole.lineTo(herFlagX, rankPoleY - 140);
      herPole.strokePath();
      this.preludeLayer.add(herPole);
      this.preludeLayer.add(this.add.text(herFlagX, rankPoleY - 142,
        '♦', { fontFamily: '"Courier New", monospace', fontSize: '14px',
                color: '#b8893c' }).setOrigin(0.5, 1));
      // Heraldic banner (dark green; the Digal Clan colors).
      this.preludeLayer.add(this.add.rectangle(herFlagX - 50, rankPoleY - 96,
        100, 64, 0x1a3a2a).setOrigin(0.5).setStrokeStyle(1, 0xb8893c));
      // Charge: a cross-pickaxe-and-axe of the orcish miners, with a tusk
      // motif above. Drawn from box-drawing characters.
      const herText = ' ◊◊◊\nX═══X\n  ║  \n ≡≡≡';
      this.preludeLayer.add(this.add.text(herFlagX - 50, rankPoleY - 96,
        herText, {
          fontFamily: '"Courier New", monospace',
          fontSize: '13px', color: '#b8893c', align: 'center', lineSpacing: -3
        }).setOrigin(0.5));
      this.preludeLayer.add(this.add.text(herFlagX - 50, rankPoleY + 12,
        'Digal Clan, Dino Island, Jord', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '11px', color: '#6a5a44', fontStyle: 'italic'
        }).setOrigin(0.5));

      // ── Bottom prompt line ────────────────────────────────────────
      this.preludePrompt = this.add.text(W/2, H - 36,
        '— press SPACE to look out the window —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '13px', color: '#6a5a44', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(30);
      this.preludeLayer.add(this.preludePrompt);

      // Floating italics narration line (replaces over time)
      this.preludeNarration = this.add.text(W/2, H - 70,
        '', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '16px', color: '#d8c9a7', fontStyle: 'italic',
          wordWrap: { width: W * 0.7, useAdvancedWrap: true }, align: 'center'
        }).setOrigin(0.5).setDepth(30);
      this.preludeLayer.add(this.preludeNarration);

      // The prelude advances through 4 narration beats on SPACE.
      this.preludeBeat = 0;
      this.preludeBeats = [
        "Thou hast tapped thy fingers for the better part of an hour. The quarter-report is signed; the courier hath gone. Outside, the capital is quiet in the manner that capitals only become when they are conspiring.",
        "Thou risest from the chair. The Supreme Bashar's rank-flag stirs in the window-draft. Thirteen brass stars about a brass disk — a circle, like a verdict.",
        "At the window thou seest the quad below. Four figures. Walking slowly. The points of a diamond. Northward. Toward this wing. They are not lost.",
        "Takālu told thee this. Before she left for good. Tark hath the shuttle warm in the south wing. Drova and Kelder are aboard. Thou shouldst go.  Thou shouldst go *now*."
      ];

      // Install the prelude keyboard listener
      this.input.keyboard.on('keydown', (e) => this._onPreludeKey(e));

      // v0.8.10 fix: bulletproof tween/timer cleanup on scene shutdown
      this.events.once('shutdown', this._cleanupAll, this);
      this.events.once('destroy', this._cleanupAll, this);
    }

    _cleanupAll() {
      if (this.tappingTween) {
        try { this.tappingTween.stop(); this.tappingTween.remove(); } catch (e) {}
        this.tappingTween = null;
      }
      if (this.diamondTimer) {
        try { this.diamondTimer.remove(); } catch (e) {}
        this.diamondTimer = null;
      }
    }

    _onPreludeKey(e) {
      if (this.phase !== 'prelude') return;
      if (e.key === 'Escape' || e.key === 'Backspace') { this._returnToSplash(); return; }
      if (e.key === 'M' || e.key === 'm') {
        if (global.MUSIC) global.MUSIC.shuffle();
        return;
      }
      if (e.key === 'N' || e.key === 'n') {
        if (global.SFX) global.SFX.toggleMuted();
        return;
      }
      if (e.key !== ' ' && e.key !== 'Enter') return;

      if (this.preludeBeat < this.preludeBeats.length) {
        // Show the next narration beat
        this.preludeNarration.setText(this.preludeBeats[this.preludeBeat]);
        // Each beat changes the prompt slightly
        if (this.preludeBeat === 0) {
          this.preludePrompt.setText('— press SPACE to rise from the chair —');
        } else if (this.preludeBeat === 1) {
          this.preludePrompt.setText('— press SPACE to step to the window —');
          // The tiny diamond inside the window begins to fade in
          const tinyDiamond = this.preludeLayer.list.find(o =>
            o.text === '◆\n◆◆\n◆');
          if (tinyDiamond) {
            this.tweens.add({ targets: tinyDiamond, alpha: 1, duration: 600 });
          }
          // Start the bgm07 — Going Home track at this dramatic beat
          if (global.MUSIC) {
            global.MUSIC.playKey('bgm07');
            global.MUSIC.resumeIfNeeded();
          }
        } else if (this.preludeBeat === 2) {
          this.preludePrompt.setText('— press SPACE to break for the shuttle —');
          // Stop the finger-tapping; the moment of decision has arrived
          if (this.tappingTween) {
            this.tappingTween.stop();
            this.tappingFinger.setVisible(false);
          }
        } else {
          this.preludePrompt.setText('— press SPACE to begin —');
        }
        this.preludeBeat++;
      } else {
        // Advance to the chase
        this._enterChase();
      }
    }

    _enterChase() {
      this.phase = 'chase';
      // v0.8.19: register the stealth-chase genre with the persistent core
      // and capture the elite effect (surer footing → shorter spot range).
      if (global.RIXLOR) {
        global.RIXLOR.enterGenre('chase');
        this._eliteChase = global.RIXLOR.eliteEffect('chase');
      } else {
        this._eliteChase = { active: false, spotShrink: 0 };
      }
      // Remove all prelude listeners by clearing the keyboard event entirely;
      // the chase handler will be reinstalled inside _buildChase.
      this.input.keyboard.removeAllListeners('keydown');
      // v0.8.10 fix: kill the finger-tapping tween BEFORE we destroy
      // the finger glyph. Otherwise the tween outlives its target and
      // Phaser's renderer dereferences a null Frame.
      if (this.tappingTween) {
        try { this.tappingTween.stop(); this.tappingTween.remove(); } catch (e) {}
        this.tappingTween = null;
      }
      // Fade the prelude layer out
      this.tweens.add({
        targets: this.preludeLayer,
        alpha: 0,
        duration: 800,
        onComplete: () => {
          // Defensive: ensure no other tweens are still bound to anything
          // inside the layer before we destroy it.
          try {
            this.tweens.killTweensOf(this.preludeLayer.list || []);
          } catch (e) {}
          if (this.preludeLayer && this.preludeLayer.scene) {
            this.preludeLayer.destroy();
          }
          this._buildChase();
        }
      });
    }

    // ─────────────────────────────────────────────────────────────────
    //  CHASE: the corridor escape. (Renamed from create() body; the
    //  prelude calls this after the player presses through all beats.)
    // ─────────────────────────────────────────────────────────────────
    _buildChase() {
      const W = this.W;
      const H = this.H;

      // Background
      this.add.rectangle(W/2, H/2, W, H, 0x0a0a0e).setDepth(0);

      // ── Title strip ────────────────────────────────────────────
      this.add.text(W/2, 28,
        'Outer Plane Capital — the Supreme-Bashar wing', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '20px', color: '#88c8c0', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(20);

      // ── Map grid ───────────────────────────────────────────────
      const offsetX = (W - COLS * TILE) / 2;
      const offsetY = 64;
      this.offsetX = offsetX;
      this.offsetY = offsetY;
      this.grid = [];
      for (let y = 0; y < ROWS; y++) {
        const row = [];
        for (let x = 0; x < COLS; x++) {
          const ch = MAP[y][x] || ' ';
          row.push(ch);
          let color = '#3a3024';
          let glyph = ch;
          if (ch === '.') { glyph = '·'; color = '#2a2418'; }
          else if (ch === '"') { glyph = '"'; color = '#3a4a2e'; }
          else if (ch === '#') { glyph = '#'; color = '#5a4a30'; }
          else if (ch === 'D' || ch === 'd') { glyph = '+'; color = '#b8893c'; }
          else if (ch === 'W') { glyph = '◫'; color = '#88c8c0'; }
          else if (ch === '>') { glyph = '>'; color = '#c46a18'; }
          else if (ch === 'T') { /* Rixlor's seat — invisible decor */ glyph = '·'; color = '#2a2418'; }
          else if (ch === 'o' || ch === 'k') { /* placed dynamically below */ glyph = '·'; color = '#2a2418'; }
          else if (/[A-Z]/.test(ch)) {
            // Inline label letters in dimly-lit room signs
            glyph = ch; color = '#6a5a3a';
          }
          this.add.text(offsetX + x * TILE + TILE/2,
                        offsetY + y * TILE + TILE/2,
                        glyph, {
            fontFamily: '"Courier New", monospace',
            fontSize: '16px', color
          }).setOrigin(0.5).setDepth(2);
        }
        this.grid.push(row);
      }

      // ── Rixlor sprite ──────────────────────────────────────────
      this.player = { x: 8, y: 4 };  // starts at his office, near window
      this.playerGlyph = this.add.text(
        offsetX + this.player.x * TILE + TILE/2,
        offsetY + this.player.y * TILE + TILE/2,
        '@', {
          fontFamily: '"Courier New", monospace',
          fontSize: '22px', color: '#d8c9a7'
        }).setOrigin(0.5).setDepth(10);

      // ── The 2x2 diamond assassin squad ─────────────────────────
      // Walks NORTH across the quad toward Rixlor's office. If they
      // reach the office door, game-over (return to splash).
      // Diamond formation: front, two flanks, rear.
      this.diamond = [
        { x: 16, y: 11, role: 'front' },
        { x: 15, y: 12, role: 'left'  },
        { x: 17, y: 12, role: 'right' },
        { x: 16, y: 13, role: 'rear'  },
      ];
      this.diamondGlyphs = this.diamond.map(d =>
        this.add.text(
          offsetX + d.x * TILE + TILE/2,
          offsetY + d.y * TILE + TILE/2,
          '◆', {
            fontFamily: '"Courier New", monospace',
            fontSize: '18px', color: '#6a1212'
          }).setOrigin(0.5).setDepth(9));

      // ── Hint label: the orderly + Tark glyph ──────────────────
      // 'k' in the map = an orderly (Kelder-stand-in) Rixlor must walk past;
      // 'T' was the office chair (cosmetic).
      // We add Tark as the 'd' shuttle attendant.
      const tark = this.add.text(
        offsetX + 22 * TILE + TILE/2,
        offsetY + 19 * TILE + TILE/2,
        'T', {
          fontFamily: '"Courier New", monospace',
          fontSize: '18px', color: '#b8893c'
        }).setOrigin(0.5).setDepth(9);
      this.tark = tark;

      // ── HUD: a brief action card (the prelude already established context) ─
      this.tCard = new TransmissionCard(this);
      this.time.delayedCall(220, () => {
        this.tCard.show({
          speaker: 'takalu',
          lines: [
            "[Arrows / WASD to move. Reach the > glyph in the SHUTTLE BAY (south wing) before the ◆ diamond reaches thine office door. The diamond can only see thee when both of you stand in the open quad.]"
          ],
          onClose: () => {
            this._installInput();
            // Music is already playing from beat 2 of the prelude; no replay needed.
            // (MusicManager's same-track no-op would handle it anyway.)
            // Start the diamond's slow march
            this._scheduleDiamond();
          }
        });
      });

      // ── Status line at bottom ────────────────────────────────
      this.statusLine = this.add.text(W/2, H - 32,
        'Reach the > glyph. Avoid being seen by the ◆ formation.', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '15px', color: '#6a5a44', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(20);

      this.gameOver = false;
    }

    _installInput() {
      this.input.keyboard.on('keydown', (e) => this._onKey(e));
      // v0.8.13: shared Umoria-style help overlay (? to open)
      if (!this.helpOverlay) this.helpOverlay = new HelpOverlay(this, 'chase');
    }

    _onKey(e) {
      if (this.tCard && this.tCard.active) return;
      if (this.helpOverlay && this.helpOverlay.active) return;
      if (this.gameOver) {
        if (e.key === ' ' || e.key === 'Enter') this._proceed();
        return;
      }
      let dx = 0, dy = 0;
      if (e.key === 'ArrowUp' || e.key === 'k') dy = -1;
      else if (e.key === 'ArrowDown' || e.key === 'j') dy = 1;
      else if (e.key === 'ArrowLeft' || e.key === 'h') dx = -1;
      else if (e.key === 'ArrowRight' || e.key === 'l') dx = 1;
      else if (e.key === 'y') { dx = -1; dy = -1; }
      else if (e.key === 'u') { dx = 1; dy = -1; }
      else if (e.key === 'b') { dx = -1; dy = 1; }
      else if (e.key === 'n') { dx = 1; dy = 1; }
      else if (e.key === '?') { this.helpOverlay.show(); return; }
      else if (e.key === 'M' || e.key === 'm') { if (global.MUSIC) global.MUSIC.shuffle(); return; }
      else if (e.key === 'N') { if (global.SFX) global.SFX.toggleMuted(); return; }
      else if (e.key === 'Escape' || e.key === 'Backspace') { this._returnToSplash(); return; }
      else return;

      this._movePlayer(dx, dy);
    }

    _movePlayer(dx, dy) {
      const nx = this.player.x + dx;
      const ny = this.player.y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) return;
      const tile = this.grid[ny][nx];
      // Block on solid walls only. Doorways (D, d), windows (W), grass ("),
      // floor (.), the shuttle pad (>), the chair (T), other orcs (o/k),
      // and the room-name signage letters are all walkable — Rixlor strides
      // through his own office and the labeled corridors freely.
      if (tile === '#') return;
      this.player.x = nx;
      this.player.y = ny;
      this.playerGlyph.x = this.offsetX + nx * TILE + TILE/2;
      this.playerGlyph.y = this.offsetY + ny * TILE + TILE/2;
      if (global.SFX) global.SFX.footstep();

      // Check shuttle reached
      if (tile === '>') this._reachedShuttle();

      // Check if a diamond member sees Rixlor (only when outdoors in the quad)
      this._checkSpotted();
    }

    _scheduleDiamond() {
      // The diamond marches one tile north every 2 seconds.
      this.diamondTimer = this.time.addEvent({
        delay: 2000,
        loop: true,
        callback: () => this._stepDiamond(),
      });
    }

    _stepDiamond() {
      if (this.gameOver) return;
      // Move all four north by one tile
      for (let i = 0; i < this.diamond.length; i++) {
        const d = this.diamond[i];
        d.y -= 1;
        this.diamondGlyphs[i].y = this.offsetY + d.y * TILE + TILE/2;
      }
      // If the front of the diamond reaches Rixlor's office row (row 5-6), game over
      const front = this.diamond[0];
      if (front.y <= 5) {
        this._declareCaught('the diamond reached the office before thou didst');
      }
      this._checkSpotted();
    }

    _checkSpotted() {
      // Rixlor in the outdoor grass row (rows 9-15)? Then check line-of-sight to diamond.
      if (this.player.y < 9 || this.player.y > 15) return;
      // v0.8.19: an elite Rixlor (renown tier) moves more surely — the
      // diamond spots him at shorter range (spotShrink reduces the y-reach).
      const shrink = (this._eliteChase && this._eliteChase.active)
        ? this._eliteChase.spotShrink : 0;
      const yReach = Math.max(1, 4 - shrink);
      for (const d of this.diamond) {
        if (Math.abs(d.x - this.player.x) <= 1 && Math.abs(d.y - this.player.y) <= yReach) {
          // Spotted: an assassin breaks formation and intercepts
          this._declareCaught('a flanker broke from the diamond and saw thee in the quad');
          return;
        }
      }
    }

    _reachedShuttle() {
      this.gameOver = true;
      if (this.diamondTimer) this.diamondTimer.remove();
      if (global.SFX) global.SFX.victory();
      // v0.8.19: surviving the extraction feeds the persistent core's
      // flight (nerve) layer + a renown chunk.
      if (global.RIXLOR) global.RIXLOR.gainFromEscape();
      this.add.rectangle(this.W/2, this.H/2, this.W, 200, 0x000000, 0.82).setDepth(40);
      this.add.text(this.W/2, this.H/2 - 28, 'GOING HOME', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '50px', color: '#88c8c0', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(41);
      this.add.text(this.W/2, this.H/2 + 24,
        'Tark closeth the shuttle door. Drova and Kelder bow their heads.', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '17px', color: '#d8c9a7', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(41);
      this.add.text(this.W/2, this.H/2 + 52,
        '— press SPACE to journey back to Jord —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '14px', color: '#6a5a44', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(41);
    }

    _declareCaught(reason) {
      if (this.gameOver) return;
      this.gameOver = true;
      if (this.diamondTimer) this.diamondTimer.remove();
      if (global.SFX) global.SFX.defeat();
      this.add.rectangle(this.W/2, this.H/2, this.W, 200, 0x000000, 0.82).setDepth(40);
      this.add.text(this.W/2, this.H/2 - 28, 'CAUGHT', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '50px', color: '#6a1212', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(41);
      this.add.text(this.W/2, this.H/2 + 24, '— ' + reason + ' —', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '17px', color: '#aa6a4a', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(41);
      this.add.text(this.W/2, this.H/2 + 52,
        '— press SPACE to try again from the window —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '14px', color: '#6a5a44', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(41);
      // Set up restart on space
      this.restartOnProceed = true;
    }

    _proceed() {
      if (this.restartOnProceed) {
        this.scene.restart({ afterScene: this.afterScene, branch: this.branch,
                             playerState: this.playerState });
      } else {
        // v1.20.22: after the shuttle escape from Gorrhast, show a
        // Jord-landing cutscene (the shuttle descending to Jord) BEFORE
        // the Gr'Valdh epilogue. User: "he runs to the shuttle, then he
        // lands on jord and i want that visual cutscene prior to
        // gr'valdh, then gr'valdh." Route through SpelljammerScene with
        // a jord-landing liftoff-style beat, then on to afterScene.
        this.scene.start('SpelljammerScene', {
          planet: 'jord_return',
          jordReturn: true,
          liftoffFromBiome: 'gorrhast',   // v1.21.10: takeoff FROM the capital
          nextScene: this.afterScene || 'EpilogueScene',
          nextSceneData: { branch: this.branch, viaGoingHome: true,
                           playerState: this.playerState }
        });
      }
    }

    _returnToSplash() {
      if (this.diamondTimer) this.diamondTimer.remove();
      this.scene.start('SplashScene');
    }
  }

  global.GoingHomeScene = GoingHomeScene;
})(window);
