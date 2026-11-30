/* GrValdhTowerScene.js — Life of Rixlor v1.21.13
 *
 * THE TOWER OF GR'VALDH (walkable interior). A modest fort south-west of
 * Old Thalos, where Rixlor first meets Ozomalk of Sess'Inek. The player
 * walks the tower's lower hall and chambers, greets Ozomalk (who falls
 * in), and climbs the UP-staircase out to the surface — which leads into
 * the overland Dino-Island run (OverlandScene).
 *
 * A RED WATCHER stands by the stair, exactly as the very first mines put
 * a watcher beside each descent: a stationary, non-hostile landmark that
 * makes the exit unmistakable.
 *
 * Walking framework modeled on OverlandScene/GorrhastScene.
 */

(function (global) {
  'use strict';

  const TILE = 22;
  const MAP_W = 32;
  const MAP_H = 18;

  const GLYPHS = {
    '.': { color: '#3a3340', pass: true },    // flagstone floor
    '#': { color: '#5a5060', pass: false },   // tower wall
    "'": { color: '#8a7a5a', pass: true },    // door (open)
    '*': { color: '#fad080', pass: false },   // brazier
    '=': { color: '#6a6a7a', pass: false },   // rail / furniture
    '<': { color: '#ffe080', pass: true },    // UP-stair to the surface
    '@': { color: '#ffe0a0', pass: true }
  };

  class GrValdhTowerScene extends Phaser.Scene {
    constructor() { super({ key: 'GrValdhTowerScene' }); }

    init(data) {
      this.playerState = (data && data.playerState) || null;
      this.branch = (data && data.branch) || null;
      this._nextScene = (data && data.nextScene) || 'OverlandScene';
      this._nextSceneData = (data && data.nextSceneData) ||
        { nextScene: 'InterludeScene', nextSceneData: { interludeId: 'pre_siege_council' } };
      this.mapTexts = null;
      this.messages = null;
      this.npcs = null;
      this.grid = null;
      this._quitArmed = false;
      this._ozJoined = false;
    }

    create() {
      const W = this.cameras.main.width, H = this.cameras.main.height;
      this.W = W; this.H = H;
      this.cameras.main.fadeIn(700, 0, 0, 0);
      this.cameras.main.setBackgroundColor(0x100a14);

      if (this.textures.exists('art05')) {
        const img = this.add.image(W / 2, H / 2, 'art05');
        const s = Math.max(W / img.width, H / img.height) * 1.05;
        img.setScale(s).setAlpha(0.12).setDepth(0);
      }

      this.add.text(W / 2, 20, 'THE TOWER OF GR\'VALDH', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '20px', color: '#d8c9a7', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(W / 2, 44,
        'A fort south-west of Old Thalos. Rixlor meets Ozomalk, then climbs out to the road north.', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '12px', color: '#9a8870', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(this.W / 2, 62,
        '◆ Greet Ozomalk [g], then climb the UP-stair [<] (top) — the red Watcher marks it, as in the deep mines ◆', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '13px', color: '#fad080', fontStyle: 'italic',
        backgroundColor: '#181020', padding: { x: 8, y: 3 }
      }).setOrigin(0.5).setDepth(21);

      if (global.MUSIC) global.MUSIC.playKey('bgm04');

      this._buildMap();
      this.player = { x: Math.floor(MAP_W / 2), y: MAP_H - 2 };   // enter at south gate
      this._ensureSpawnClear();
      this._buildRoster();
      this._buildMapTexts();
      this._buildHud();

      this.messages = [];
      this._addMessage('Rixlor enters the Tower of Gr\'Valdh. The bell is still ringing somewhere above.');
      this._addMessage('[arrows/vi/wasd] move · [g] greet · climb the UP-stair [<] · [Backspace] quit');
      this._redrawMap();
      this._updateHud();

      if (global.TransmissionCard) this.tCard = new global.TransmissionCard(this);
      this.input.keyboard.on('keydown', (e) => this._onKey(e));
    }

    _buildMap() {
      const g = Array.from({ length: MAP_H }, () => Array(MAP_W).fill('#'));
      // Carve the lower hall (a tall central chamber) + two side rooms.
      const carve = (x0, y0, x1, y1) => {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
          if (g[y] && g[y][x] !== undefined) g[y][x] = '.';
      };
      // central hall, full height
      carve(MAP_W / 2 - 4, 4, MAP_W / 2 + 4, MAP_H - 2);
      // west chamber (Ozomalk's)
      carve(4, 6, MAP_W / 2 - 6, 11);
      // east chamber (armory feel)
      carve(MAP_W / 2 + 6, 6, MAP_W - 5, 11);
      // doorways connecting side chambers to the central hall
      g[8][MAP_W / 2 - 5] = "'";
      g[8][MAP_W / 2 + 5] = "'";
      // the south gate (entry) at the bottom-center
      g[MAP_H - 1][MAP_W / 2] = "'";

      // braziers flanking the hall + chamber corners (flavour)
      g[5][MAP_W / 2 - 3] = '*'; g[5][MAP_W / 2 + 3] = '*';
      g[10][6] = '*'; g[10][MAP_W - 6] = '*';
      // a council table / rail in the east chamber
      g[9][MAP_W / 2 + 8] = '='; g[9][MAP_W / 2 + 9] = '=';

      // THE UP-STAIR — top-center, leading out to the surface. Make it
      // unmistakable and put a Watcher right beside it.
      const sx = MAP_W / 2, sy = 4;
      g[sy][sx] = '<';
      this._exitCell = { x: sx, y: sy };

      this.grid = g;

      // THE RED WATCHER — stationary landmark by the stair (as the first
      // mines did at each descent). Non-hostile; just marks the way out.
      this.watcher = { x: sx + 1, y: sy, glyph: 'W', color: '#ff4a4a',
        name: 'the red Watcher' };
      // ensure its tile is floor
      if (this.grid[this.watcher.y][this.watcher.x] === '#')
        this.grid[this.watcher.y][this.watcher.x] = '.';
    }

    _pass(x, y) {
      if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return false;
      const c = this.grid[y] && this.grid[y][x];
      const def = GLYPHS[c];
      return !!(def && def.pass);
    }

    _ensureSpawnClear() {
      const px = this.player.x, py = this.player.y;
      if (this._pass(px, py)) {
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        if (dirs.some(([dx, dy]) => this._pass(px + dx, py + dy))) return;
      }
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = px + dx, y = py + dy;
        if (x > 0 && y > 0 && x < MAP_W - 1 && y < MAP_H - 1) this.grid[y][x] = '.';
      }
    }

    _buildRoster() {
      this.npcs = [];
      const oz = { id: 'ozomalk', glyph: 'O', color: '#7ad08a', name: 'Ozomalk of Sess\'Inek',
        x: 7, y: 8, greeted: false,
        lines: [
          "OZOMALK: 'Rixlor. The council's bought orc. I am Ozomalk, of the Lizard-folk of Sess'Inek — SW corner of the watch, as thou art the SE.'",
          "OZOMALK: 'The road north runs east first — out from this Tower across the Moors of Gr'Valdh, the cursed prehistoric ground this keep stands at the north edge of, to the savanna crossroads above Thalassas. Then up to the lagoon at the edge of the Saurian Frontier. West of the lagoon are thy people's orc-mines, and past them the Native Village of the Island folk — old neighbours of my jungle. We keep to the road and leave both be.'",
          "OZOMALK: 'Stay at my shoulder and we will see Old Thalos together. Up the stair, then.'",
          "(The Lizardman rises, unhurried. He will keep thy pace from here.)"
        ] };
      // make sure he's on floor
      if (!this._pass(oz.x, oz.y)) { oz.x = 8; oz.y = 8; if (!this._pass(oz.x, oz.y)) this.grid[oz.y][oz.x] = '.'; }
      this.npcs.push(oz);
    }

    _buildMapTexts() {
      const cellW = TILE, cellH = TILE;
      const offsetX = (this.W - MAP_W * cellW) / 2 + cellW / 2;
      const offsetY = 86;
      this.mapTexts = [];
      for (let y = 0; y < MAP_H; y++) {
        const row = [];
        for (let x = 0; x < MAP_W; x++) {
          const t = this.add.text(offsetX + x * cellW, offsetY + y * cellH, '.', {
            fontFamily: '"Courier New", monospace', fontSize: '17px', color: '#3a3340'
          }).setOrigin(0.5, 0).setDepth(5);
          row.push(t);
        }
        this.mapTexts.push(row);
      }
    }

    _buildHud() {
      this.hudText = this.add.text(this.W / 2, this.H - 52, '', {
        fontFamily: '"Courier New", monospace', fontSize: '13px',
        color: '#b8a8c0', align: 'center', wordWrap: { width: this.W * 0.9 }
      }).setOrigin(0.5).setDepth(20);
    }

    _addMessage(m) {
      if (!this.messages) this.messages = [];
      this.messages.push(m);
      if (this.messages.length > 3) this.messages.shift();
      this._updateHud();
    }
    _updateHud() { if (this.hudText && this.messages) this.hudText.setText(this.messages.join('\n')); }

    _redrawMap() {
      if (!this.mapTexts) return;
      this._phase = (this._phase || 0) + 1;
      const gateBright = (this._phase % 2 === 0) ? '#ffe080' : '#fa9a3a';
      const watcherPulse = (this._phase % 2 === 0) ? '#ff4a4a' : '#c83030';
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          let ch = this.grid[y][x];
          let color = (GLYPHS[ch] && GLYPHS[ch].color) || '#3a3340';
          if (ch === '<') color = gateBright;
          if (this.watcher && this.watcher.x === x && this.watcher.y === y) {
            ch = this.watcher.glyph; color = watcherPulse;
          }
          const npc = this.npcs.find(n => n.x === x && n.y === y);
          if (npc) { ch = npc.glyph; color = npc.greeted ? '#8a8a8a' : npc.color; }
          if (this.player.x === x && this.player.y === y) { ch = '@'; color = '#ffe0a0'; }
          const t = this.mapTexts[y][x];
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
        this._addMessage('Quit cancelled.');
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
        case '<': this._tryClimb(); return;
        case 'M': case 'm': if (global.MUSIC) global.MUSIC.shuffle(); return;
        case 'N': if (global.MUSIC) global.MUSIC.toggleMute(); return;
        case 'Escape': case 'Backspace':
          this._quitArmed = true;
          this._addMessage('Quit to title? Press Esc/Backspace again to confirm, any other key to cancel.');
          return;
        default: return;
      }
      if (dx === 0 && dy === 0) return;
      const nx = this.player.x + dx, ny = this.player.y + dy;
      if (this.watcher && this.watcher.x === nx && this.watcher.y === ny) {
        this._addMessage('The red Watcher does not stir. Its eye is on the stair. (It marks the way out, as in the mines.)');
        return;
      }
      if (!this._pass(nx, ny)) {
        const c = this.grid[ny] && this.grid[ny][nx];
        if (c === '*') this._addMessage('A brazier. Thou steppest around the flame.');
        else if (c === '=') this._addMessage('The council table bars the way.');
        else this._addMessage('Tower stone. No way through there.');
        return;
      }
      const onNpc = this.npcs.find(n => n.x === nx && n.y === ny);
      if (onNpc) { this._addMessage('Press [g] to greet ' + onNpc.name + '.'); return; }
      this.player.x = nx; this.player.y = ny;
      this._redrawMap();
      this._proximityHint();
      if (this.grid[ny][nx] === '<') this._tryClimb();
    }

    _proximityHint() {
      const oz = this.npcs[0];
      if (oz && !oz.greeted && Math.abs(oz.x - this.player.x) <= 1 && Math.abs(oz.y - this.player.y) <= 1) {
        this._addMessage('Near: ' + oz.name + ' — press [g] to greet.');
      }
      if (this.watcher && Math.abs(this.watcher.x - this.player.x) <= 1 &&
          Math.abs(this.watcher.y - this.player.y) <= 1) {
        this._addMessage('The red Watcher marks the UP-stair [<]. Climb it to take the road north.');
      }
    }

    _greetNearest() {
      const oz = this.npcs[0];
      if (!oz) return;
      const d = Math.abs(oz.x - this.player.x) + Math.abs(oz.y - this.player.y);
      if (d > 2) { this._addMessage('No-one is near.'); return; }
      if (oz.greeted) { this._addMessage('Ozomalk waits at thy shoulder. The stair is above.'); return; }
      if (this.tCard) this.tCard.show({ speaker: 'bargrivyek', lines: oz.lines });
      oz.greeted = true;
      this._ozJoined = true;
      this._addMessage('Ozomalk falls in beside thee. Now climb the UP-stair [<] by the red Watcher.');
      this._redrawMap();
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
      const oz = this.npcs[0];
      const bits = [];
      if (oz) bits.push(oz.name + ' (' + dirOf(oz.x, oz.y) + (oz.greeted ? ', with thee' : '') + ')');
      if (this.watcher) bits.push('the red Watcher (' + dirOf(this.watcher.x, this.watcher.y) + ')');
      if (this._exitCell) bits.push('the UP-stair (' + dirOf(this._exitCell.x, this._exitCell.y) + ')');
      this._addMessage('Thou seest: ' + bits.join(' · ') + '. (L to look again)');
    }

    _tryClimb() {
      // must be standing on (or adjacent to) the stair
      const onStair = (this.player.x === this._exitCell.x && this.player.y === this._exitCell.y);
      if (!onStair) { this._addMessage('Stand on the UP-stair [<] (top, by the red Watcher) to climb.'); return; }
      if (!this._ozJoined) {
        this._addMessage('Not without Ozomalk. Greet him [g] first — thou dost not walk to Old Thalos alone.');
        return;
      }
      this._addMessage('Rixlor and Ozomalk climb out of the Tower into open air. The road north lies before them.');
      this.cameras.main.fade(900, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        const data = Object.assign({}, this._nextSceneData || {});
        if (this.playerState) data.playerState = this.playerState;
        if (this.branch) data.branch = this.branch;
        this.scene.start(this._nextScene, data);
      });
    }
  }

  global.GrValdhTowerScene = GrValdhTowerScene;
})(window);
