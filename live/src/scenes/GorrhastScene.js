/* GorrhastScene.js — Life of Rixlor v1.20.22
 *
 * Bargrivyek's capital world — GORRHAST, "the Nail" — the Orcs' Kaitain.
 * A config-driven walking map (modeled on DeckGreetScene). Rixlor walks
 * a colonnade-district of the high-command seat, greeting officers,
 * clerks, demigod-generals, and (at the end) Takalu before she leaves.
 *
 * Five stages, selected by data.gorrhastId:
 *   EARLY CAREER (junior officer):
 *     gorrhast_cadet      — first posting to the Nail
 *     gorrhast_lieutenant — a mid-career errand
 *   LATE (just before the assassin-squad chase / GoingHomeScene):
 *     gorrhast_promotion  — raised to Acting Supreme Bashar
 *     gorrhast_court      — received by the demigod-generals
 *     gorrhast_farewell   — Takalu bids farewell (OST track 7)
 *
 * Each stage chains to the next via data.nextScene / nextSceneData.
 * The three late stages run in sequence and the last hands off to
 * GoingHomeScene (the file-cabinet / assassin scene), which is now
 * firmly preceded by these capital walks.
 */

(function (global) {
  'use strict';

  const TILE = 22;
  const MAP_W = 40;
  const MAP_H = 20;

  // Glyph palette for the colonnade district.
  const GLYPHS = {
    '.': { color: '#2f2f3a' },   // marble floor
    '#': { color: '#5a5a6a' },   // wall
    '=': { color: '#6a6a7a' },   // balustrade
    'I': { color: '#8a8a9a' },   // column
    '*': { color: '#fad080' },   // brazier
    '%': { color: '#c8a070' },   // table / desk
    '<': { color: '#d8c9a7' },   // exit gate
    '~': { color: '#5a6a8a' },   // reflecting pool
    '@': { color: '#d8c9a7' }
  };

  // Stage configs.
  const STAGES = {
    gorrhast_cadet: {
      title: 'GORRHAST · the Nail',
      subtitle: 'Cadet Rixlor reports to the capital for the first time.',
      bgm: 'bgm06',
      art: 'art06',
      bg: 0x0a0a14,
      npcs: [
        { id: 'gate', glyph: 'S', color: '#a8a888', name: 'the Gate-Sergeant', speaker: 'bargrivyek', loreKey: 'gorrhast_gate_sergeant', x: 10, y: 10 },
        { id: 'pesh', glyph: 'P', color: '#c8b888', name: 'Cadet Pesh', speaker: 'takalu', loreKey: 'gorrhast_fellow_cadet', x: 28, y: 8 }
      ]
    },
    gorrhast_lieutenant: {
      title: 'GORRHAST · the Nail',
      subtitle: 'Lieutenant Rixlor, returned on a quartermaster errand.',
      bgm: 'bgm06',
      art: 'art06',
      bg: 0x0a0c16,
      npcs: [
        { id: 'clerk', glyph: 'C', color: '#888a8a', name: 'a Quartermaster-Clerk', speaker: 'bargrivyek', loreKey: 'gorrhast_clerk_minor', x: 14, y: 7 },
        { id: 'oldsoldier', glyph: 'V', color: '#a89888', name: 'an Old Soldier', speaker: 'bargrivyek', loreKey: 'gorrhast_old_soldier', x: 30, y: 12 }
      ]
    },
    gorrhast_promotion: {
      title: 'GORRHAST · the Nail · the colonnade of raising',
      subtitle: 'Rixlor is raised to Acting Supreme Bashar.',
      bgm: 'bgm05',
      art: 'art06',
      bg: 0x100a18,
      npcs: [
        { id: 'herald', glyph: 'H', color: '#d8c060', name: 'the Court-Herald', speaker: 'bargrivyek', loreKey: 'gorrhast_promotion_herald', x: 20, y: 6 },
        { id: 'pesh', glyph: 'P', color: '#c8b888', name: 'now-Captain Pesh', speaker: 'takalu', loreKey: 'gorrhast_fellow_cadet', x: 30, y: 12 }
      ]
    },
    gorrhast_court: {
      title: 'GORRHAST · the Nail · the ceilingless hall',
      subtitle: 'The demigod-generals receive the new Supreme Bashar.',
      bgm: 'bgm05',
      art: 'art06',
      bg: 0x080612,
      npcs: [
        { id: 'general', glyph: 'R', color: '#9090a8', name: 'the Reckoner', speaker: 'bargrivyek', loreKey: 'gorrhast_court_general', x: 20, y: 8 }
      ]
    },
    gorrhast_farewell: {
      title: 'GORRHAST · the Nail · the shuttle-colonnade',
      subtitle: 'Takālu waits by the colonnade, already half-turned to go.',
      bgm: 'bgm07',
      art: 'art06',
      bg: 0x0a0810,
      npcs: [
        { id: 'takalu', glyph: 'T', color: '#e0c8a8', name: 'Takālu', speaker: 'takalu', loreKey: 'gorrhast_takalu_farewell', x: 24, y: 9 }
      ]
    },
    // v1.20.24: FREE-ROAM city district. A larger explorable area
    // OUTSIDE the palace-capital where Rixlor wanders Gorrhast's lower
    // city. Landmark NPCs to greet, and a clearly-marked exit gate up
    // the hill ('< TO THE PALACE & SHUTTLE') so the player never loses
    // the plot thread — stepping through it advances to the next stage
    // (the file-cabinet scene chain). Drawn from the open-town beats of
    // classic roguelikes (the Angband town, NetHack's Minetown, ADOM's
    // Terinyo) — wander, talk, then take the marked stairs out.
    gorrhast_explore: {
      title: 'GORRHAST · the Nail · the lower city',
      subtitle: 'Rixlor walks the lower city. (The palace & shuttle are UP THE HILL — the bright gate.)',
      bgm: 'bgm06',
      art: 'art06',
      bg: 0x0a0a16,
      explore: true,
      npcs: [
        { id: 'market', glyph: 'm', color: '#d8a060', name: 'a Market-Orc', speaker: 'bargrivyek', loreKey: 'gorrhast_market_orc', x: 8, y: 6 },
        { id: 'shrine', glyph: 's', color: '#6aa8d8', name: 'a Shrine-Keeper', speaker: 'bargrivyek', loreKey: 'gorrhast_shrine_keeper', x: 13, y: 15 },
        { id: 'dock', glyph: 'd', color: '#a8c888', name: 'a Dock-Hand', speaker: 'bargrivyek', loreKey: 'gorrhast_dock_hand', x: 31, y: 13 },
        { id: 'recruit', glyph: 'r', color: '#c8c8a8', name: 'a Lost Recruit', speaker: 'takalu', loreKey: 'gorrhast_lost_recruit', x: 22, y: 16 }
      ]
    }
  };

  class GorrhastScene extends Phaser.Scene {
    constructor() { super({ key: 'GorrhastScene' }); }

    init(data) {
      this.playerState = (data && data.playerState) || null;
      // v1.21.25: a stay in the capital = a decent heal (Gorrhast's healers).
      if (global.RIXLOR && typeof global.RIXLOR.infirmaryHeal === 'function') {
        global.RIXLOR.infirmaryHeal(0.9, this.playerState);
      }
      this.branch = (data && data.branch) || null;
      this.gorrhastId = (data && data.gorrhastId) || 'gorrhast_cadet';
      this._nextScene = (data && data.nextScene) || 'SplashScene';
      this._nextSceneData = (data && data.nextSceneData) || {};
      this.cfg = STAGES[this.gorrhastId] || STAGES.gorrhast_cadet;
      // Clear stale refs (Phaser reuses scene instances by key)
      this.mapTexts = null;
      this.messages = null;
      this.npcs = null;
      this.grid = null;
      this._quitArmed = false;
    }

    create() {
      const W = this.cameras.main.width, H = this.cameras.main.height;
      this.W = W; this.H = H;
      this.cameras.main.fadeIn(700, 0, 0, 0);
      this.cameras.main.setBackgroundColor(this.cfg.bg || 0x0a0a14);

      if (this.cfg.art && this.textures.exists(this.cfg.art)) {
        const img = this.add.image(W / 2, H / 2, this.cfg.art);
        const s = Math.max(W / img.width, H / img.height) * 1.05;
        img.setScale(s).setAlpha(0.13).setDepth(0);
      }

      this.add.text(W / 2, 20, this.cfg.title, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '20px', color: '#d8c9a7', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(W / 2, 44, this.cfg.subtitle, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '12px', color: '#9a8870', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);

      if (global.MUSIC && this.cfg.bgm) global.MUSIC.playKey(this.cfg.bgm);

      this._buildMap();
      this.player = { x: 5, y: 10 };
      this._ensureGorrhastSpawnClear();   // v1.21.2: never spawn in a wall
      this._buildRoster();
      this._buildMapTexts();
      this._buildHud();

      // v1.20.24: in free-roam explore mode, show a persistent
      // plot-advance banner so the player never loses the thread.
      if (this.cfg.explore) {
        this.add.text(this.W / 2, 62,
          '◆ Explore freely — when ready, take the bright gate UP THE HILL (top-right) to the palace & shuttle ◆', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '13px', color: '#fad080', fontStyle: 'italic',
          backgroundColor: '#1a1408', padding: { x: 8, y: 3 }
        }).setOrigin(0.5).setDepth(21);
      }

      this.messages = [];
      if (this.cfg.explore) {
        this._addMessage('Rixlor walks the lower city of Gorrhast — free to wander.');
        this._addMessage('When ready: the bright gate [<] up the hill leads to the palace & shuttle (advances the story).');
      } else {
        this._addMessage('Rixlor walks the colonnades of Gorrhast, the Nail.');
        this._addMessage('[arrows/vi] move · [g] greet · [<] proceed · [Backspace] (or Esc) quit');
      }
      this._redrawMap();
      this._updateHud();

      if (global.TransmissionCard) this.tCard = new global.TransmissionCard(this);
      this.input.keyboard.on('keydown', (e) => this._onKey(e));
    }

    _buildMap() {
      const g = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(' '));
      // Floor everywhere inside a border wall.
      for (let y = 1; y < MAP_H - 1; y++) {
        for (let x = 1; x < MAP_W - 1; x++) g[y][x] = '.';
      }
      // Border walls
      for (let x = 0; x < MAP_W; x++) { g[0][x] = '#'; g[MAP_H - 1][x] = '#'; }
      for (let y = 0; y < MAP_H; y++) { g[y][0] = '#'; g[y][MAP_W - 1] = '#'; }

      if (this.cfg.explore) {
        // ── v1.20.24 LOWER-CITY free-roam layout ──
        // Roguelike open-town feel: a few building blocks (walls) the
        // player threads between, market stalls, a shrine, dock-ramps,
        // and a clearly-marked palace gate UP THE HILL (north-east).
        // Building blocks (impassable clusters).
        const blocks = [
          { x: 4, y: 9, w: 5, h: 3 },    // market hall
          { x: 16, y: 4, w: 4, h: 3 },   // a tenement row
          { x: 25, y: 8, w: 4, h: 4 },   // warehouse
          { x: 10, y: 13, w: 3, h: 2 }   // shrine wall
        ];
        // v1.21.18: moderate per-play jitter — each building shifts a
        // little so no two runs lay out identically, but the town keeps
        // its shape (small offsets, clamped in-bounds; the exit gate and
        // spawn-clear guard are applied afterwards so nothing traps).
        for (const b of blocks) {
          b.x = Math.max(2, Math.min(MAP_W - 2 - b.w, b.x + (Math.floor(Math.random() * 5) - 2)));
          b.y = Math.max(2, Math.min(MAP_H - 2 - b.h, b.y + (Math.floor(Math.random() * 3) - 1)));
        }
        for (const b of blocks) {
          for (let y = b.y; y < b.y + b.h; y++) {
            for (let x = b.x; x < b.x + b.w; x++) {
              if (g[y] && g[y][x] === '.') g[y][x] = '#';
            }
          }
        }
        // Market stalls (decorative tables)
        g[6][7] = '%'; g[6][9] = '%';
        // Shrine flame
        g[15][12] = '*';
        // Dock-ramps along the east edge (lantern-string ramp).
        g[12][33] = '='; g[13][33] = '='; g[14][33] = '=';
        // Reflecting channel through the middle.
        for (let x = 14; x <= 20; x++) g[10][x] = '~';
        // THE PALACE GATE — top-right, the plot-advance exit. Make it
        // unmistakable: a run of bright gate glyphs with braziers.
        g[1][MAP_W - 3] = '<';
        g[1][MAP_W - 4] = '<';
        g[2][MAP_W - 3] = '*';
        g[2][MAP_W - 4] = '*';
        // A guide-path of braziers leading the eye up the hill to it.
        g[8][30] = '*'; g[5][32] = '*';
        this.grid = g;
        // Stash the gate cell for proximity hinting.
        this._exitCell = { x: MAP_W - 3, y: 1 };
        return;
      }

      // ── Default: palace colonnade (the original stages) ──
      // Two colonnade rows of columns (the Nail's signature look).
      for (let x = 6; x < MAP_W - 4; x += 4) {
        g[5][x] = 'I';
        g[MAP_H - 6][x] = 'I';
      }
      // A reflecting pool down the center spine (a few tiles).
      for (let x = 16; x <= 23; x++) g[10][x] = '~';
      // Braziers at the corners of the central court.
      g[7][14] = '*'; g[7][25] = '*'; g[13][14] = '*'; g[13][25] = '*';
      // A desk / table near the entrance (for clerk/herald stages).
      g[9][9] = '%';
      // Exit gate at the far east, mid-row.
      g[10][MAP_W - 2] = '<';
      this._exitCell = { x: MAP_W - 2, y: 10 };
      this.grid = g;
    }

    _buildRoster() {
      this.npcs = [];
      for (const n of (this.cfg.npcs || [])) {
        // Ensure the NPC tile is floor (not a column/pool/wall).
        if (this.grid[n.y] && this.grid[n.y][n.x] &&
            this.grid[n.y][n.x] !== '.') {
          this.grid[n.y][n.x] = '.';
        }
        this.npcs.push(Object.assign({ greeted: false }, n));
      }
    }

    _buildMapTexts() {
      const cellW = 16, cellH = 22;
      const offsetX = (this.W - MAP_W * cellW) / 2;
      const offsetY = 78;
      this.mapOffset = { x: offsetX, y: offsetY, cw: cellW, ch: cellH };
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

    _buildHud() {
      this.hudText = this.add.text(this.W / 2, this.H - 54, '', {
        fontFamily: '"Courier New", monospace',
        fontSize: '13px', color: '#b8a888', align: 'center',
        wordWrap: { width: this.W * 0.9 }
      }).setOrigin(0.5).setDepth(20);
    }

    _addMessage(m) {
      if (!this.messages) this.messages = [];
      this.messages.push(m);
      if (this.messages.length > 3) this.messages.shift();
      this._updateHud();
    }

    _updateHud() {
      if (this.hudText && this.messages) this.hudText.setText(this.messages.join('\n'));
    }

    _redrawMap() {
      if (!this.mapTexts) return;
      // v1.20.24: pulse phase for the bright exit gate in explore mode.
      this._gatePhase = (this._gatePhase || 0) + 1;
      const gateBright = (this._gatePhase % 2 === 0) ? '#ffe080' : '#fa9a3a';
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          let ch = this.grid[y][x];
          let color = (GLYPHS[ch] && GLYPHS[ch].color) || '#3a3a4a';
          // Make the plot-advance gate pulse so it's unmistakable.
          if (ch === '<') color = gateBright;
          const npc = this.npcs.find(n => n.x === x && n.y === y);
          if (npc) { ch = npc.glyph; color = npc.color; }
          if (this.player.x === x && this.player.y === y) { ch = '@'; color = '#ffe0a0'; }
          const t = this.mapTexts[y][x];
          if (ch === ' ') { t.setText(' '); continue; }
          t.setText(ch); t.setColor(color);
        }
      }
    }

    _onKey(e) {
      if (this.tCard && this.tCard.active) return;
      if (this._quitArmed) {
        if (e.key === 'Escape' || e.key === 'Backspace') {
          this.cameras.main.fade(500, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('SplashScene'));
          return;
        }
        this._quitArmed = false;
        this._addMessage('Quit cancelled. Continue thy walk.');
      }
      let dx = 0, dy = 0;
      switch (e.key) {
        case 'ArrowLeft': case 'a': case 'A': case 'h': case '4': dx = -1; break;
        case 'ArrowRight': case 'd': case 'D': case 'l': case '6': dx = 1; break;
        case 'ArrowUp': case 'w': case 'W': case 'k': case '8': dy = -1; break;
        case 'ArrowDown': case 's': case 'S': case 'j': case '2': dy = 1; break;
        case 'y': case '7': dx = -1; dy = -1; break;
        case 'u': case '9': dx = 1; dy = -1; break;
        case 'b': case '1': dx = -1; dy = 1; break;
        case 'n': case '3': dx = 1; dy = 1; break;
        case 'g': case ',': this._greetNearest(); return;
        case 'L': this._look(); return;   // v1.21.18 look around
        case '<': this._proceed(); return;
        case 'M': case 'm': if (global.MUSIC) global.MUSIC.shuffle(); return;
        case 'Escape': case 'Backspace':
          this._quitArmed = true;
          this._addMessage('— press Esc/Backspace again to leave Gorrhast and return to the title —');
          this.time.delayedCall(2000, () => { this._quitArmed = false; });
          return;
        default: return;
      }
      if (dx === 0 && dy === 0) return;
      const nx = this.player.x + dx, ny = this.player.y + dy;
      if (nx < 1 || ny < 1 || nx >= MAP_W - 1 || ny >= MAP_H - 1) return;
      const cell = this.grid[ny][nx];
      const PASSABLE = { '.': true, '<': true, '*': true, '%': true };
      if (!PASSABLE[cell]) return;
      const onNpc = this.npcs.find(n => n.x === nx && n.y === ny);
      if (onNpc) { this._addMessage('Press [g] to greet ' + onNpc.name + '.'); return; }
      this.player.x = nx; this.player.y = ny;
      this._redrawMap();
      this._proximityHint();
      // Stepping onto the exit gate proceeds.
      if (cell === '<') this._proceed();
    }

    // v1.21.2: guarantee the player never spawns inside a wall (the
    // explore-mode market-hall block used to swallow the (5,10) spawn,
    // boxing the player in on all sides). If the intended spawn cell is
    // not passable, spiral outward to the nearest passable floor; then
    // ensure at least one orthogonal neighbour is open.
    _ensureGorrhastSpawnClear() {
      const PASSABLE = { '.': true, '<': true, '*': true, '%': true };
      const inb = (x, y) => x >= 1 && y >= 1 && x < MAP_W - 1 && y < MAP_H - 1;
      const ok = (x, y) => inb(x, y) && PASSABLE[this.grid[y][x]];
      let px = this.player.x, py = this.player.y;
      if (!ok(px, py)) {
        let found = null;
        for (let r = 1; r < Math.max(MAP_W, MAP_H) && !found; r++) {
          for (let dy = -r; dy <= r && !found; dy++) {
            for (let dx = -r; dx <= r && !found; dx++) {
              if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
              if (ok(px + dx, py + dy)) found = { x: px + dx, y: py + dy };
            }
          }
        }
        if (found) { px = found.x; py = found.y; }
        else { this.grid[py][px] = '.'; }
        this.player.x = px; this.player.y = py;
      }
      const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      if (!dirs.some(([dx, dy]) => ok(px + dx, py + dy))) {
        const ex = this._exitCell ? this._exitCell.x : MAP_W - 2;
        const ey = this._exitCell ? this._exitCell.y : 10;
        dirs.sort((a, b) =>
          (Math.abs(px + a[0] - ex) + Math.abs(py + a[1] - ey)) -
          (Math.abs(px + b[0] - ex) + Math.abs(py + b[1] - ey)));
        for (const [dx, dy] of dirs) {
          if (inb(px + dx, py + dy)) { this.grid[py + dy][px + dx] = '.'; break; }
        }
      }
    }

    _proximityHint() {
      for (const n of this.npcs) {
        if (Math.abs(n.x - this.player.x) <= 1 && Math.abs(n.y - this.player.y) <= 1) {
          if (!n.greeted) this._addMessage('Near: ' + n.name + ' — press [g] to greet.');
          return;
        }
      }
    }

    _greetNearest() {
      let nearest = null, bestDist = 99;
      for (const n of this.npcs) {
        const d = Math.abs(n.x - this.player.x) + Math.abs(n.y - this.player.y);
        if (d <= 2 && d < bestDist) { nearest = n; bestDist = d; }
      }
      if (!nearest) { this._addMessage('No-one is near.'); return; }
      if (nearest.greeted) { this._addMessage(nearest.name + ' has nothing more to say.'); return; }
      const lines = global[nearest.loreKey] || ['(They nod silently.)'];
      if (this.tCard) {
        this.tCard.show({ speaker: nearest.speaker || 'bargrivyek', lines: lines });
      }
      nearest.greeted = true;
      this._addMessage('Thou hast spoken with ' + nearest.name + '.');
      // v1.21.11: rarely, a market-orc or passer-by gifts a curio.
      if (global.tryGrantTrinket) {
        const tk = global.tryGrantTrinket(0.13);
        if (tk) this._addMessage('(thou art handed an odd little curio — check thy pack)');
      }
      // Once everyone is greeted, hint that the gate is open.
      if (this.npcs.every(n => n.greeted)) {
        this._addMessage('All here have spoken. Walk east to the gate [<] to proceed.');
      }
      this._redrawMap();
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

    // v1.21.18: look around (capital L) — names what is in view by
    // direction, in the spirit of Angband/Moria/NetHack's look command.
    _look() {
      const px = this.player.x, py = this.player.y;
      const dirOf = (x, y) => {
        const dx = x - px, dy = y - py;
        if (dx === 0 && dy === 0) return 'here';
        const ns = dy < 0 ? 'N' : (dy > 0 ? 'S' : '');
        const ew = dx < 0 ? 'W' : (dx > 0 ? 'E' : '');
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        return (ns + ew) + ' ' + dist;
      };
      const people = (this.npcs || []).map(n =>
        n.name + ' (' + dirOf(n.x, n.y) + (n.greeted ? ', met' : '') + ')');
      this._addMessage('Thou seest: ' + (people.length ? people.join(' · ') : 'no-one of note'));
      // notable features: the gate, water, stalls, shrine flame
      const feats = [];
      for (let y = 0; y < this.grid.length; y++) for (let x = 0; x < this.grid[y].length; x++) {
        const c = this.grid[y][x];
        if (c === '<') feats.push('the palace gate (' + dirOf(x, y) + ')');
      }
      if (feats.length) this._addMessage('Also: ' + feats.slice(0, 2).join(' · ') + '. (L to look again)');
    }
  }

  global.GorrhastScene = GorrhastScene;
})(window);
