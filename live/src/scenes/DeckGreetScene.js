/* DeckGreetScene.js — Life of Rixlor v1.20.10
 *
 * v1.20.10: PROMOTED to walking-map scene (was transmission-only).
 * Rixlor walks the Hammer-Forge top deck between planets, greets
 * fleet officers, court figures, and an ally — same pattern as
 * FirenightScene and FestivalScene.
 *
 *   - 40x20 character-grid deck layout
 *   - Player @ moves with cursor/vi keys
 *   - 5-6 NPCs on the deck; walking adjacent + [g] talks
 *   - [<] at the bow exit departs to the next scene
 *   - ESC quits to splash
 */

(function (global) {
  'use strict';

  const MAP_W = 40, MAP_H = 20;

  // Glyph palette for deck features.
  const GLYPHS = {
    '.': { color: '#3a3a4a' },   // deck-plank
    ' ': { color: '#0a0a14' },   // outside the hull (sky/void)
    '#': { color: '#6a5a3a' },   // hull / stern
    '=': { color: '#8a7a5a' },   // brass rail (gunwale)
    '\\':{ color: '#6a5a3a' },   // CP437 backslash hull
    '/': { color: '#6a5a3a' },   // CP437 forward-slash hull
    '>': { color: '#a89070' },   // prow (forward point)
    '-': { color: '#aa8a4a' },   // bowsprit
    '|': { color: '#8a7050' },   // mast
    'O': { color: '#b88a4a' },   // capstan
    '"': { color: '#aa8a4a' },   // coil of rope
    '%': { color: '#c8a070' },   // brass nav-table
    'T': { color: '#9a8a6a' },   // gun-turret (v1.21.18)
    '<': { color: '#d8c9a7' },   // forward exit
    '*': { color: '#fad080' },   // lamp
    '@': { color: '#d8c9a7' }
  };

  // NPC pools — random selection per visit so each Spelljammer-deck
  // walk feels different (the user wants variety across runs).
  const FLEET_NPCS = ['bosun_thunoss', 'nav_omen', 'gunny_thaal'];
  const COURT_NPCS = ['watchwoman_idrelis', 'quartermaster_vehn', 'reckoners_clerk'];

  const NPC_DEFS = {
    bosun_thunoss: {
      glyph: 'B', color: '#a8a888', name: 'Bosun Thunoss',
      speaker: 'takalu', loreKey: 'deck_bosun_thunoss'
    },
    nav_omen: {
      glyph: 'N', color: '#c8b888', name: 'Navigator-by-Omen Sasilla',
      speaker: 'takalu', loreKey: 'deck_nav_omen'
    },
    gunny_thaal: {
      glyph: 'G', color: '#a89888', name: 'Gunnery Sergeant Thaal',
      speaker: 'takalu', loreKey: 'deck_gunny_thaal'
    },
    watchwoman_idrelis: {
      glyph: 'I', color: '#9090a8', name: 'Court-Watchwoman Idrelis',
      speaker: 'bargrivyek', loreKey: 'deck_watchwoman_idrelis'
    },
    quartermaster_vehn: {
      glyph: 'Q', color: '#a89060', name: 'Quartermaster Vehn',
      speaker: 'bargrivyek', loreKey: 'deck_quartermaster_vehn',
      // v1.21.10: the quartermaster provisions Rixlor for the descent
      // with a miner's ration. Kind 'ration' is the edible, persistent
      // food kind — pushed to RIXLOR.inventory it survives into the next
      // roguelike level (the prior "ship food vanishes" complaint).
      merchant: true, gift: 'ration'
    },
    reckoners_clerk: {
      glyph: 'C', color: '#888a8a', name: "the Reckoner's Clerk",
      speaker: 'bargrivyek', loreKey: 'deck_reckoners_clerk'
    },
    // Always-present allies
    ghaur: {
      glyph: 'g', color: '#c8c8a8', name: 'Ghaur Ironbond',
      speaker: 'takalu', loreKey: 'deck_ghaur'
    },
    // Deck merchant (always present)
    deck_merchant: {
      glyph: 'M', color: '#d8a888', name: 'Mirsk the deck-trinketeer',
      speaker: 'takalu', loreKey: 'deck_merchant_mirsk', merchant: true,
      gift: 'spice_extract'
    }
  };

  class DeckGreetScene extends Phaser.Scene {
    constructor() { super({ key: 'DeckGreetScene' }); }

    init(data) {
      this.playerState = (data && data.playerState) || null;
      this.branch = (data && data.branch) || null;
      this._nextScene = (data && data.nextScene) || 'SpelljammerScene';
      this._nextSceneData = (data && data.nextSceneData) || {};
      this.deckId = (data && data.deckId) || 'mire_arrival';
      // Clear stale refs
      this.mapTexts = null;
      this.messages = null;
      this.npcs = null;
      this.grid = null;
    }

    create() {
      const W = this.cameras.main.width, H = this.cameras.main.height;
      this.W = W; this.H = H;
      this.cameras.main.fadeIn(700, 0, 0, 0);
      this.cameras.main.setBackgroundColor(0x080812);

      if (this.textures.exists('art05')) {
        const img = this.add.image(W / 2, H / 2, 'art05');
        const s = Math.max(W / img.width, H / img.height) * 1.05;
        img.setScale(s).setAlpha(0.15).setDepth(0);
      }

      this.add.text(W / 2, 20, 'BETWEEN PLANETS', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '20px', color: '#d8c9a7', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(W / 2, 44,
        'The Hammer-Forge holds station. Rixlor walks the top deck.', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '12px', color: '#9a8870', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);

      if (global.MUSIC) global.MUSIC.playKey('bgm05');

      this._buildMap();
      // v1.20.14: spawn at aft taper, centerline, well inside hull.
      this.player = { x: 8, y: 10 };
      // v1.21.2: never spawn boxed-in. The deck PASSABLE set is the same
      // as movement uses.
      (() => {
        const PASSABLE = { '.': true, '<': true, '*': true };
        const inb = (x, y) => x >= 1 && y >= 1 && x < MAP_W - 1 && y < MAP_H - 1;
        const ok = (x, y) => inb(x, y) && this.grid[y] && PASSABLE[this.grid[y][x]];
        let px = this.player.x, py = this.player.y;
        if (!ok(px, py)) {
          let found = null;
          for (let r = 1; r < Math.max(MAP_W, MAP_H) && !found; r++)
            for (let dy = -r; dy <= r && !found; dy++)
              for (let dx = -r; dx <= r && !found; dx++) {
                if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
                if (ok(px + dx, py + dy)) found = { x: px + dx, y: py + dy };
              }
          if (found) { this.player.x = found.x; this.player.y = found.y; }
          else { this.grid[py][px] = '.'; }
          px = this.player.x; py = this.player.y;
        }
        const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
        if (!dirs.some(([dx, dy]) => ok(px + dx, py + dy))) {
          for (const [dx, dy] of dirs) if (inb(px + dx, py + dy)) { this.grid[py + dy][px + dx] = '.'; break; }
        }
      })();
      this._rosterReady = false;
      this._buildRoster();
      this._buildMapTexts();
      this._buildHud();
      this.messages = [];
      this._addMessage('Rixlor walks the deck of the Hammer-Forge.');
      this._addMessage('[arrows/vi] move  ·  [g] greet · [<] depart · [Backspace] (or Esc) quit');
      this._redrawMap();
      this._updateHud();

      if (global.TransmissionCard) this.tCard = new global.TransmissionCard(this);

      this.input.keyboard.on('keydown', (e) => this._onKey(e));
    }

    _buildMap() {
      // v1.20.14: ship-shaped deck using CP437-style diagonal hull
      // lines for fore/aft taper. The Hammer-Forge has narrow stern
      // (left) and prow (right) so we mark the deck with diagonals
      // sweeping inward toward each end, like a sailing-ship silhouette
      // viewed from above.
      //
      // Layout zones (left to right): aft taper (cols 0-6),
      // main deck (cols 7-32), forecastle taper (cols 33-39).
      const g = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(' '));
      const cy = Math.floor(MAP_H / 2);    // 10
      const sternStart = 6;                 // x where aft taper meets midship
      const bowStart   = 33;                // x where forecastle taper begins

      // Mark deck-floor inside the ship shape. For each column, the
      // ship's width tapers at the ends.
      for (let x = 0; x < MAP_W; x++) {
        let halfWidth;
        if (x < sternStart) {
          // Aft taper: half-width grows linearly from 1 to MAP_H/2-1
          halfWidth = 1 + Math.floor((x / sternStart) * (cy - 2));
        } else if (x > bowStart) {
          // Bow taper: half-width shrinks toward the prow
          const t = (x - bowStart) / (MAP_W - 1 - bowStart);
          halfWidth = (cy - 1) - Math.floor(t * (cy - 2));
        } else {
          halfWidth = cy - 1;     // full beam amidships
        }
        for (let y = cy - halfWidth; y <= cy + halfWidth; y++) {
          if (y < 0 || y >= MAP_H) continue;
          g[y][x] = '.';
        }
      }

      // Now draw the hull edges using CP437 diagonals at the taper.
      // Aft (left) taper: backslash on top half, forward-slash on bottom
      for (let x = 0; x <= sternStart; x++) {
        const halfW = 1 + Math.floor((x / sternStart) * (cy - 2));
        const topY = cy - halfW;
        const botY = cy + halfW;
        if (topY >= 0) g[topY][x] = (x < sternStart) ? '\\' : '=';
        if (botY < MAP_H) g[botY][x] = (x < sternStart) ? '/' : '=';
      }
      // Bow (right) taper: forward-slash on top, backslash on bottom
      for (let x = bowStart; x < MAP_W; x++) {
        const t = (x - bowStart) / (MAP_W - 1 - bowStart);
        const halfW = (cy - 1) - Math.floor(t * (cy - 2));
        const topY = cy - halfW;
        const botY = cy + halfW;
        if (topY >= 0) g[topY][x] = (x > bowStart) ? '/' : '=';
        if (botY < MAP_H) g[botY][x] = (x > bowStart) ? '\\' : '=';
      }
      // Amidships: flat top/bottom rails along the gunwale.
      for (let x = sternStart; x <= bowStart; x++) {
        g[cy - (cy - 1)][x] = '=';
        g[cy + (cy - 1)][x] = '=';
      }

      // Stern (transom): vertical hull glyph at the very aft point
      g[cy][0] = '#';
      // Bow point: forward-pointing prow
      g[cy][MAP_W - 1] = '>';

      // ── deck features ──
      // v1.21.18: per-play RIGGING. Three masts along the centerline,
      // but their columns jitter a little each run (kept ordered and
      // spaced, always inside the midship deck) so no two voyages are
      // rigged identically. The hull shape itself never changes.
      const jit = (base) => Math.max(sternStart + 2, Math.min(bowStart - 1,
        base + (Math.floor(Math.random() * 5) - 2)));
      let mastCols = [jit(12), jit(20), jit(28)].sort((a, b) => a - b);
      // guarantee at least 3 columns of separation so they read as 3 masts
      if (mastCols[1] - mastCols[0] < 3) mastCols[1] = mastCols[0] + 3;
      if (mastCols[2] - mastCols[1] < 3) mastCols[2] = mastCols[1] + 3;
      mastCols[2] = Math.min(bowStart - 1, mastCols[2]);
      for (const mc of mastCols) { g[cy - 1][mc] = '|'; g[cy + 1][mc] = '|'; }
      this._mastCols = mastCols;
      // Central capstan amidships (near the main mast)
      g[cy][mastCols[1]] = 'O';
      // v1.21.18: per-play GUN-TURRETS. 3-5 turrets sit just inside the
      // gunwale at varied columns, split port/starboard, so the ship is
      // armed differently each run. Never placed on a mast or the exit.
      const turretN = 3 + Math.floor(Math.random() * 3);   // 3-5
      const railTop = cy - (cy - 2), railBot = cy + (cy - 2);
      let placed = 0, guard = 0;
      while (placed < turretN && guard++ < 40) {
        const tx = sternStart + 2 + Math.floor(Math.random() * (bowStart - sternStart - 3));
        const ty = (Math.random() < 0.5) ? railTop : railBot;
        if (g[ty] && g[ty][tx] === '.' && mastCols.indexOf(tx) === -1) {
          g[ty][tx] = 'T'; placed++;
        }
      }
      // Brass navigation table near the bow (just before forecastle)
      g[8][32] = '%'; g[8][33] = '%';
      // Coil of rope by the aft capstan
      g[12][6] = '"'; g[12][7] = '"';
      // Lamps along the deck — port and starboard
      g[4][8] = '*'; g[4][24] = '*'; g[15][8] = '*'; g[15][24] = '*';
      // Bowsprit extending forward through the prow
      g[cy][MAP_W - 2] = '-';
      g[cy][MAP_W - 3] = '-';

      // Forward (bow) exit — gangway just inside the prow
      g[cy][MAP_W - 4] = '<';
      this.grid = g;
    }

    _buildRoster() {
      // Roster includes: Ghaur (always), Mirsk the merchant (always),
      // 1 random fleet officer, 1 random court figure. Total 4 NPCs.
      // Per-visit randomness so each playthrough is different.
      const fleetId = FLEET_NPCS[Math.floor(Math.random() * FLEET_NPCS.length)];
      const courtId = COURT_NPCS[Math.floor(Math.random() * COURT_NPCS.length)];
      // v1.20.14: positions chosen to sit inside the new ship-tapered
      // hull. Amidships beam runs roughly y=2..18, between sternStart=6
      // and bowStart=33 at full width.
      const positions = {
        ghaur:           { x: 30, y: 12 },   // starboard rail, near bow
        deck_merchant:   { x: 18, y: 6 },    // amidships, near main mast
        [fleetId]:       { x: 24, y: 13 },   // starboard, abaft main
        [courtId]:       { x: 14, y: 7 }     // port, between mizzen and main
      };
      this.npcs = [];
      for (const id of ['ghaur', 'deck_merchant', fleetId, courtId]) {
        const def = NPC_DEFS[id];
        const pos = positions[id];
        this.npcs.push(Object.assign({ id: id, greeted: false }, def, pos));
      }
    }

    _buildMapTexts() {
      const cellW = 16, cellH = 22;
      const offsetX = (this.W - MAP_W * cellW) / 2;
      const offsetY = 78;
      this.mapTexts = [];
      for (let y = 0; y < MAP_H; y++) {
        const row = [];
        for (let x = 0; x < MAP_W; x++) {
          const t = this.add.text(offsetX + x * cellW, offsetY + y * cellH, '.', {
            fontFamily: '"Courier New", monospace',
            fontSize: '18px', color: '#3a3a4a'
          }).setOrigin(0.5, 0).setDepth(5);
          row.push(t);
        }
        this.mapTexts.push(row);
      }
    }

    _redrawMap() {
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          let ch = this.grid[y][x];
          let color = (GLYPHS[ch] && GLYPHS[ch].color) || '#888888';
          const npc = this.npcs.find(n => n.x === x && n.y === y);
          if (npc) {
            ch = npc.glyph;
            color = npc.greeted ? '#666666' : npc.color;
          }
          if (this.player.x === x && this.player.y === y) {
            ch = '@'; color = '#ffffff';
          }
          const t = this.mapTexts[y][x];
          if (t && t.scene) {
            try { t.setText(ch); t.setColor(color); } catch (e) {}
          }
        }
      }
    }

    _buildHud() {
      const y0 = 78 + MAP_H * 22 + 12;
      this.hudLog = this.add.text(40, y0, '', {
        fontFamily: '"Courier New", monospace',
        fontSize: '13px', color: '#c8c0b0',
        wordWrap: { width: this.W - 80 }
      }).setDepth(15);
    }

    _addMessage(s) {
      if (!this.messages) this.messages = [];
      this.messages.push(s);
      if (this.messages.length > 5) this.messages.shift();
      this._updateHud();
    }

    _updateHud() {
      if (this.hudLog && this.hudLog.scene) {
        try { this.hudLog.setText(this.messages.join('\n')); } catch (e) {}
      }
    }

    _onKey(e) {
      // v1.20.14: Esc confirmation flow — first Esc shows a quit prompt,
      // second Esc within 2 seconds actually quits. Prevents browser-Esc
      // (e.g. exiting fullscreen) from kicking the player out of the
      // game by accident.
      if (this._quitArmed) {
        if (e.key === 'Escape' || e.key === 'Backspace') {
          this.cameras.main.fade(500, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('SplashScene');
          });
          return;
        }
        // ANY other key cancels the quit-arm.
        this._quitArmed = false;
        this._addMessage('Quit cancelled. Continue thy walk.');
      }
      let dx = 0, dy = 0;
      switch (e.key) {
        case 'ArrowLeft': case 'a': case 'A': case 'h': case '4': dx = -1; break;
        case 'ArrowRight': case 'd': case 'D': case 'l': case '6': dx = 1; break;
        case 'ArrowUp': case 'w': case 'W': case 'k': case '8': dy = -1; break;
        case 'ArrowDown': case 's': case 'S': case 'j': case '2': dy = 1; break;
        // Diagonals: vi keys + numpad 7/9/1/3
        case 'y': case '7': dx = -1; dy = -1; break;
        case 'u': case '9': dx = 1; dy = -1; break;
        case 'b': case '1': dx = -1; dy = 1; break;
        case 'n': case '3': dx = 1; dy = 1; break;
        case 'g': case ',': this._greetNearest(); return;
        case 'L': this._look(); return;   // v1.21.18 look around
        case '<': this._tryDepart(); return;
        case 'Escape': case 'Backspace':
          this._quitArmed = true;
          this._addMessage('— press Esc/Backspace again to leave the ship and return to the title —');
          this.time.delayedCall(2000, () => { this._quitArmed = false; });
          return;
        default: return;
      }
      if (dx === 0 && dy === 0) return;
      const nx = this.player.x + dx, ny = this.player.y + dy;
      if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) return;
      const cell = this.grid[ny][nx];
      // v1.20.14: block on ANY non-deck cell. The ship-shape hull
      // chars include diagonals, the prow, and the bowsprit; everything
      // outside the hull is ' ' (sky/void) and impassable.
      const PASSABLE = { '.': true, '<': true, '*': true };
      if (!PASSABLE[cell]) return;
      const onNpc = this.npcs.find(n => n.x === nx && n.y === ny);
      if (onNpc) {
        this._addMessage('Press [g] to greet ' + onNpc.name + '.');
        return;
      }
      this.player.x = nx; this.player.y = ny;
      this._redrawMap();
      this._proximityHint();
    }

    _proximityHint() {
      for (const n of this.npcs) {
        if (Math.abs(n.x - this.player.x) <= 1 && Math.abs(n.y - this.player.y) <= 1) {
          if (!n.greeted) this._addMessage('Near: ' + n.name + ' — press [g] to greet.');
          return;
        }
      }
    }

    // v1.21.18: look around (capital L), Angband/NetHack-style.
    _look() {
      const px = this.player.x, py = this.player.y;
      const dirOf = (x, y) => {
        const dx = x - px, dy = y - py;
        if (dx === 0 && dy === 0) return 'here';
        const ns = dy < 0 ? 'N' : (dy > 0 ? 'S' : '');
        const ew = dx < 0 ? 'W' : (dx > 0 ? 'E' : '');
        return (ns + ew) + ' ' + Math.max(Math.abs(dx), Math.abs(dy));
      };
      const people = (this.npcs || []).map(n =>
        n.name + ' (' + dirOf(n.x, n.y) + (n.greeted ? ', met' : '') + ')');
      this._addMessage('On deck: ' + (people.length ? people.join(' · ') : 'no-one near'));
      const masts = this._mastCols ? this._mastCols.length : 3;
      this._addMessage('The ship carries ' + masts + ' masts and her gun-turrets stand to. Bow gangway forward. (L to look again)');
    }

    _greetNearest() {
      let nearest = null, bestDist = 99;
      for (const n of this.npcs) {
        const d = Math.abs(n.x - this.player.x) + Math.abs(n.y - this.player.y);
        if (d <= 2 && d < bestDist) { nearest = n; bestDist = d; }
      }
      if (!nearest) { this._addMessage('No-one is near.'); return; }
      if (nearest.greeted) { this._addMessage(nearest.name + ' has nothing more to say.'); return; }
      // v1.21.29: later deck visits use a varied line-set when one exists
      // (so allies like Ghaur don't replay the identical flask-and-mother
      // beat at every arrival). The Last Door is the second/last deck stop.
      let loreKey = nearest.loreKey;
      if (this.deckId === 'lastdoor_arrival' && global[loreKey + '_2']) loreKey = loreKey + '_2';
      const lines = global[loreKey] || ['(They nod silently.)'];
      const onClose = () => {
        if (nearest.merchant && nearest.gift &&
            global.RIXLOR && Array.isArray(global.RIXLOR.inventory)) {
          global.RIXLOR.inventory.push({ kind: nearest.gift });
          global.RIXLOR._metMerchant = true;
          this._addMessage('(' + nearest.gift.replace('_', ' ') + ' added to thy pack)');
        }
        // v1.21.11: very rarely, a deck-hand presses some curio on Rixlor.
        if (global.tryGrantTrinket) {
          const tk = global.tryGrantTrinket(0.12);
          if (tk) this._addMessage('(a stranger presses an odd little curio into thy hand — check thy pack)');
        }
      };
      if (this.tCard) {
        this.tCard.show({ speaker: nearest.speaker || 'takalu', lines: lines, onClose: onClose });
      }
      nearest.greeted = true;
      this._addMessage('Thou hast spoken with ' + nearest.name + '.');
      this._redrawMap();
    }

    _tryDepart() {
      // Bow exit: allow departing freely. Optionally we could require
      // Ghaur greeted (the always-present ally), but the user wants
      // organic flow, so any departure is fine.
      this._proceed();
    }

    _proceed() {
      this.cameras.main.fade(900, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        const data = Object.assign({}, this._nextSceneData || {});
        if (this.playerState) data.playerState = this.playerState;
        if (this.branch) data.branch = this.branch;
        this.scene.start(this._nextScene, data);
      });
    }
  }

  global.DeckGreetScene = DeckGreetScene;
})(window);
