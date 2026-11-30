/* OverlandScene.js — Life of Rixlor v1.21.12
 *
 * THE ROAD NORTH — a walkable overland leg of the march to Old Thalos.
 * After meeting Ozomalk at the Tower of Gr'Valdh, Rixlor crosses Dino
 * Island on the plain road: past the Dinosaur Lagoon, through forest and
 * cliffs, west into the Aggrynthian Expanse. Along the way Barozek the
 * Dwarf, Captain Unai of Thalassas (and his green-grey marines), and the
 * Canaa relief contingent fall in and march with him. Reaching the east
 * gate carries the whole host on to the pre-siege council.
 *
 * Config-driven walking map, modeled on GorrhastScene/DeckGreetScene.
 * Greet the four companions [g], then take the bright gate [<] east.
 */

(function (global) {
  'use strict';

  const TILE = 22;
  // v1.21.29: multi-screen overland. The logical map is far larger than
  // the screen; a player-centred VIEWPORT scrolls over it as Rixlor walks
  // the winding canon route (E to Thalassas, N to the lagoon, up the
  // mountains, E through Midgaard, S, W through Aggrynthia across Lake
  // Mem, then SW to the east gate of Old Thalos).
  const MAP_W = 92;
  const MAP_H = 60;
  const VIEW_W = 54;   // visible columns
  const VIEW_H = 22;   // visible rows

  // Terrain palette (gentle overland wilderness, line-drawing idiom).
  const GLYPHS = {
    '.': { color: '#3a5a32', pass: true },    // grass
    ',': { color: '#4a6a3a', pass: true },    // scrub
    '=': { color: '#9a875a', pass: true },    // the plain road (dirt)
    ':': { color: '#8a774a', pass: true },    // road edge / ruts
    '~': { color: '#3a6a9a', pass: false },   // lagoon / lake water
    '\u2248': { color: '#2a589a', pass: false },// deep water
    'T': { color: '#2a6a3a', pass: false },   // tree
    '\u2663': { color: '#2a6a3a', pass: false },// tree (broadleaf)
    '\u25b2': { color: '#6a6a72', pass: false },// cliff / crag / mountain
    'n': { color: '#6a8a4a', pass: true },    // reeds (passable)
    '\u2302': { color: '#c8a878', pass: false },// town building (Thalassas/Midgaard)
    '#': { color: '#7a7066', pass: false },   // Old Thalos ruin-wall
    '<': { color: '#ffe080', pass: true },    // east gate of Old Thalos (proceed)
    '@': { color: '#ffe0a0', pass: true }
  };

  class OverlandScene extends Phaser.Scene {
    constructor() { super({ key: 'OverlandScene' }); }

    init(data) {
      this.playerState = (data && data.playerState) || null;
      this.branch = (data && data.branch) || null;
      this._nextScene = (data && data.nextScene) || 'InterludeScene';
      this._nextSceneData = (data && data.nextSceneData) || { interludeId: 'pre_siege_council' };
      // Clear stale refs (Phaser reuses scene instances by key).
      this.mapTexts = null;
      this.messages = null;
      this.npcs = null;
      this.grid = null;
      this.dinos = null;
      this._quitArmed = false;
      this._joined = 0;
    }

    create() {
      const W = this.cameras.main.width, H = this.cameras.main.height;
      this.W = W; this.H = H;
      this.cameras.main.fadeIn(700, 0, 0, 0);
      this.cameras.main.setBackgroundColor(0x0c1410);

      if (this.textures.exists('art05')) {
        const img = this.add.image(W / 2, H / 2, 'art05');
        const s = Math.max(W / img.width, H / img.height) * 1.05;
        img.setScale(s).setAlpha(0.12).setDepth(0);
      }

      this.add.text(W / 2, 20, 'THE ROAD NORTH', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '20px', color: '#d8c9a7', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(W / 2, 44,
        "East across the Moors of Gr'Valdh (the Tower stands at their north edge) to the savanna crossroads north of Thalassas, north to the Dinosaur Lagoon at the Saurian Frontier (orc-mines and Native Village a short way west), over the mountains, east through Midgaard, then south and west across the Aggrynthian Expanse and Lake Mem to the east gate of Old Thalos.", {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '11px', color: '#9a8870', fontStyle: 'italic',
        wordWrap: { width: W * 0.88 }, align: 'center'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(this.W / 2, 64,
        '◆ Follow the road · greet thy companions [g] · the view scrolls as thou marchest · take the gate [<] at Old Thalos ◆', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '13px', color: '#fad080', fontStyle: 'italic',
        backgroundColor: '#101a08', padding: { x: 8, y: 3 }
      }).setOrigin(0.5).setDepth(21);

      if (global.MUSIC) global.MUSIC.playKey('bgm04');

      this._buildMap();
      this.player = { x: 2, y: Math.floor(MAP_H / 2) };
      this._ensureSpawnClear();
      this._buildRoster();
      this._buildMapTexts();
      this._buildHud();

      this.messages = [];
      this._addMessage("Rixlor descends from the Tower at the north edge of the Moors of Gr'Valdh and sets out east across the moors with Ozomalk.");
      this._addMessage('[arrows/vi/wasd] move · [g] greet · walk EAST to the gate [<] · [Backspace] quit');
      this._redrawMap();
      this._updateHud();

      if (global.TransmissionCard) this.tCard = new global.TransmissionCard(this);
      this.input.keyboard.on('keydown', (e) => this._onKey(e));

      // The dinosaurs of the lagoon amble a little (pure flavour).
      this.time.addEvent({ delay: 900, loop: true, callback: () => this._wanderDinos() });
    }

    _buildMap() {
      const g = Array.from({ length: MAP_H }, () => Array(MAP_W).fill('.'));
      const inb = (x, y) => x > 0 && y > 0 && x < MAP_W - 1 && y < MAP_H - 1;
      // Border crags.
      for (let x = 0; x < MAP_W; x++) { g[0][x] = '\u25b2'; g[MAP_H - 1][x] = '\u25b2'; }
      for (let y = 0; y < MAP_H; y++) { g[y][0] = '\u25b2'; g[y][MAP_W - 1] = '\u25b2'; }
      // Scatter scrub for texture across the larger map.
      for (let i = 0; i < 700; i++) {
        const x = 1 + Math.floor(Math.random() * (MAP_W - 2));
        const y = 1 + Math.floor(Math.random() * (MAP_H - 2));
        if (g[y][x] === '.') g[y][x] = ',';
      }

      // ── THE CANON ROUTE — waypoints in world coords, in march order. ──
      const WP = {
        tower:    { x: 4,  y: 30 },   // start: the Tower of Gr'Valdh side (west)
        thal_x:   { x: 30, y: 30 },   // intersection just NORTH of Thalassas
        lagoon:   { x: 30, y: 13 },   // NORTH to the Dinosaur Lagoon
        mtns:     { x: 30, y: 5  },   // UP the mountains
        midgaard: { x: 72, y: 6  },   // EAST through Midgaard
        south:    { x: 72, y: 36 },   // then SOUTH
        lakemem:  { x: 30, y: 46 },   // WEST through Aggrynthia, across Lake Mem
        gate:     { x: 10, y: 52 }    // SW to the EAST GATE of Old Thalos
      };
      this._wp = WP;
      const lay = (x, y) => {
        if (!inb(x, y)) return;
        if (g[y][x] === '\u25b2') return;        // never pave a border crag
        g[y][x] = '=';
        if (g[y - 1] && (g[y - 1][x] === '.' || g[y - 1][x] === ',')) g[y - 1][x] = ':';
        if (g[y + 1] && (g[y + 1][x] === '.' || g[y + 1][x] === ',')) g[y + 1][x] = ':';
      };
      // L-path carve (horizontal then vertical) between two waypoints.
      const carve = (a, b) => {
        let x = a.x, y = a.y; lay(x, y);
        const sx = Math.sign(b.x - x), sy = Math.sign(b.y - y);
        while (x !== b.x) { x += sx; lay(x, y); }
        while (y !== b.y) { y += sy; lay(x, y); }
      };
      const order = [WP.tower, WP.thal_x, WP.lagoon, WP.mtns, WP.midgaard, WP.south, WP.lakemem, WP.gate];
      for (let i = 0; i < order.length - 1; i++) carve(order[i], order[i + 1]);

      // Landmark helpers (placed AFTER the road so they never break it).
      const blot = (cx, cy, rx, ry, ch, prob) => {
        for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
          if (!inb(x, y)) continue;
          const cell = g[y][x];
          if (cell === '=' || cell === ':') continue;          // keep the road
          const d = Math.hypot((x - cx) / (rx || 1), (y - cy) / (ry || 1));
          if (d <= 1 && (prob == null || Math.random() < prob)) g[y][x] = ch;
        }
      };
      // THALASSAS — a coastal town just SOUTH of the first intersection.
      blot(30, 40, 4, 3, '\u2302', 0.55);
      blot(30, 44, 6, 2, '~', 0.7);                            // the sea below it
      // THE DINOSAUR LAGOON — water N of the intersection (the edge of
      // the Saurian Frontier, where the great saurs come down to drink).
      blot(30, 13, 5, 3, '~'); blot(30, 13, 3, 2, '\u2248');
      blot(30, 16, 6, 1, 'n', 0.6);                            // reed fringe

      // v1.21.30: DINO-ISLAND DETAIL (SlothMUD's Island). A WEST SPUR off
      // the lagoon road: a short way WEST of the lagoon stand the
      // ORC-MINES (a Galavan-era working the warbands later took over);
      // WEST of those, the NATIVE VILLAGE of the Island's first peoples,
      // who keep the old ways and the old fear of Sess'Inek's jungle.
      for (let x = 7; x <= 30; x++) lay(x, 17);                // the spur (laid after the lagoon, so it stays clear)
      blot(18, 15, 3, 2, '#', 0.65);                           // orc-mine works, W of the lagoon
      if (inb(18, 15)) g[15][18] = '+';                        // the mine adit (passable)
      blot(8, 16, 3, 2, '\u2302', 0.6);                        // the Native Village, W of the mines

      // THE MOUNTAINS — a crag band across the north; the road threads it.
      for (let x = 6; x < MAP_W - 6; x++) {
        for (let y = 2; y <= 7; y++) {
          if (inb(x, y) && g[y][x] !== '=' && g[y][x] !== ':' && Math.random() < 0.5) g[y][x] = '\u25b2';
        }
      }
      // MIDGAARD — a walled town in the north-east.
      blot(72, 6, 4, 3, '\u2302', 0.6);
      // THE AGGRYNTHIAN EXPANSE — open scrub/forest on the western return.
      const clumps = [[50, 40], [56, 48], [44, 50], [60, 30], [38, 50], [64, 44], [48, 34]];
      for (const [cxk, cyk] of clumps) blot(cxk, cyk, 2, 2, (Math.random() < 0.5 ? 'T' : '\u2663'), 0.7);
      // LAKE MEM — a long water body the road crosses on the western leg.
      blot(28, 46, 7, 2, '~'); blot(24, 46, 3, 1, '\u2248');
      blot(34, 46, 2, 2, 'n', 0.6);
      // OLD THALOS — ruined walls around the east gate (SW corner).
      blot(8, 52, 5, 4, '#', 0.6);

      // v1.21.31: THE MOORS OF GR'VALDH — the chilly, windy, prehistoric
      // expanse that forms the FIRST leg: the eastern route FROM the
      // Tower (which stands at the moors' NORTH EDGE) to the savanna
      // crossroads north of Thalassas. Ruins of the cursed Gr'Valdhic
      // civilisation dot the western start of the march.
      blot(9, 26, 2, 2, '#', 0.5);
      blot(15, 35, 2, 1, '#', 0.5);
      blot(6, 36, 2, 1, '#', 0.5);
      blot(12, 24, 1, 1, '#', 0.6);
      if (inb(4, 23)) g[23][4] = '\u2302';                     // the Tower, north edge of the moors
      this._towerCell = { x: 4, y: 23 };

      // v1.21.32: more of the Island, placed per its true geography.
      // RAINBOW VALLEY — the lush valley NORTH of the lagoon, between it
      // and the mountains. The Saurian Frontier (the lagoon) opens SOUTH
      // out of the valley's south end; the road threads up through it.
      blot(30, 9, 6, 2, '\u2663', 0.55);
      blot(25, 10, 2, 1, 'T', 0.5); blot(35, 10, 2, 1, 'T', 0.5);
      // THE FORSAKEN SWAMP — a boggy wetland EAST of the lagoon.
      blot(42, 15, 4, 3, '~', 0.7); blot(42, 15, 3, 2, 'n', 0.6);
      blot(46, 13, 2, 1, '\u2663', 0.5);
      // THE JUNGLES OF SESS'INEK — dense dark forest WEST of the moors,
      // hugging the western edge (Ozomalk's reptilian homeland).
      blot(2, 25, 1, 2, '\u2663', 0.7); blot(2, 35, 1, 2, '\u2663', 0.7);
      blot(3, 27, 1, 1, 'T', 0.6); blot(3, 33, 1, 1, 'T', 0.6);

      // THE EAST GATE of Old Thalos — the plot-advance exit.
      g[WP.gate.y][WP.gate.x] = '<';
      // make sure the gate's approach is clear road
      lay(WP.gate.x + 1, WP.gate.y); lay(WP.gate.x, WP.gate.y - 1);
      this._exitCell = { x: WP.gate.x, y: WP.gate.y };

      this.grid = g;

      // Region zones for on-entry labels (rough bounding boxes along route).
      this._regions = [
        { name: "the Jungles of Sess'Inek (west of the moors)", x0: 1,  y0: 22, x1: 4,  y1: 38 },
        { name: "the Moors of Gr'Valdh (the road east from the Tower)", x0: 1,  y0: 22, x1: 22, y1: 38 },
        { name: 'the savanna crossroads, north of Thalassas', x0: 23, y0: 24, x1: 37, y1: 38 },
        { name: 'the orc-mines, a short way west of the lagoon', x0: 12, y0: 11, x1: 24, y1: 19 },
        { name: 'the Native Village of the Island folk', x0: 1,  y0: 11, x1: 12, y1: 20 },
        { name: 'the Forsaken Swamp (east of the lagoon)', x0: 38, y0: 11, x1: 50, y1: 20 },
        { name: 'the Dinosaur Lagoon, edge of the Saurian Frontier', x0: 22, y0: 12, x1: 40, y1: 21 },
        { name: 'Rainbow Valley (the Saurian Frontier opens south of it)', x0: 22, y0: 8, x1: 40, y1: 11 },
        { name: 'the northern mountains', x0: 1,  y0: 1,  x1: MAP_W - 2, y1: 8 },
        { name: 'Midgaard', x0: 60, y0: 2,  x1: MAP_W - 2, y1: 16 },
        { name: 'the eastern downs', x0: 60, y0: 17, x1: MAP_W - 2, y1: 40 },
        { name: 'the Aggrynthian Expanse', x0: 36, y0: 38, x1: 70, y1: 56 },
        { name: 'Lake Mem', x0: 18, y0: 42, x1: 38, y1: 52 },
        { name: 'the east gate of Old Thalos', x0: 1,  y0: 46, x1: 18, y1: MAP_H - 2 }
      ];
      this._curRegion = null;

      // v1.21.30: landmark registry (for the look command + flavour).
      this._landmarks = [
        { name: "the Tower of Gr'Valdh (north edge of the moors)", x: 4, y: 23 },
        { name: "the Jungles of Sess'Inek (west)", x: 2, y: 30 },
        { name: 'Rainbow Valley (north of the lagoon)', x: 30, y: 9 },
        { name: 'the Saurian Frontier', x: 30, y: 18 },
        { name: 'the Forsaken Swamp', x: 42, y: 15 },
        { name: 'the Dinosaur Lagoon', x: 30, y: 13 },
        { name: 'the orc-mines', x: 18, y: 15 },
        { name: 'the Native Village', x: 8, y: 16 },
        { name: 'Thalassas (south)', x: 30, y: 40 },
        { name: 'Midgaard', x: 72, y: 6 },
        { name: 'Old Thalos (the east gate)', x: this._wp.gate.x, y: this._wp.gate.y }
      ];

      // DINOSAURS — flavour denizens around the lagoon (non-hostile).
      this.dinos = [
        { x: 25, y: 14, glyph: 'Y', color: '#7aa84a', name: 'a long-necked saur' },
        { x: 35, y: 13, glyph: 'D', color: '#a88a4a', name: 'a crested saur' },
        { x: 31, y: 16, glyph: 'd', color: '#9a7a3a', name: 'a saur calf' }
      ];
    }

    _buildRoster() {
      // Companions met along the road; greeting each falls them in.
      const proto = [
        { id: 'ozomalk', glyph: 'O', color: '#7ad08a', name: 'Ozomalk the Lizardman',
          x: 6, y: 30,
          lines: [
            "OZOMALK: 'So. The orc the council bought. Walk where I walk and we may both see Old Thalos again.'",
            "OZOMALK: 'West of these moors lie the Jungles of Sess'Inek — dark, and mine by birth. West of the lagoon-road, by contrast, sits the Native Village: the Island's first folk, who kept these cartpaths long before Thalassas raised a wall. They still teach their children to fear my jungle. They are not wrong to.'",
            "(The Lizardman of Sess'Inek keeps an easy, reptilian pace beside thee. He does not tire.)"
          ] },
        { id: 'barozek', glyph: 'B', color: '#c8b888', name: 'Barozek the Dwarf',
          x: 28, y: 30,
          lines: [
            "BAROZEK: 'East from the Tower across the Moors of Gr'Valdh — old cursed ground, mind the ruins — to the savanna crossroads north of Thalassas. Then north to the lagoon (keep wide of the saurs that drink there), up over the mountains, east through Midgaard, and the long way south and west to Old Thalos.'",
            "BAROZEK: 'North of the lagoon the ground greens into Rainbow Valley — the Saurian Frontier opens south out of its lower end, which is the lagoon thou'lt skirt. East of the water lies the Forsaken Swamp; we want none of that. A short way WEST of the lagoon are the orc-mines: a Galavan working your warbands took over a war or two ago. Useful holes. I am the oldest of the four watch-towers, and I have counted every one of them.'",
            "(The Dwarf falls in, axe across his back.)"
          ] },
        { id: 'unai', glyph: 'U', color: '#7ab0d0', name: 'Capt. Unai of Thalassas',
          x: 31, y: 22,
          lines: [
            "UNAI: 'Captain Unai, Thalassas marines — forty green-grey coats, three runners, a wagon of salt-pork. We come up from the town below to join the road.'",
            "(He is younger than thou expected. He salutes Barozek and takes the seaward flank.)"
          ] },
        { id: 'canaa', glyph: 'C', color: '#d8b070', name: 'the Canaa contingent',
          x: 48, y: 46,
          lines: [
            "CANAA SERJEANT: 'The Canaa host meets thee on the Aggrynthian road, west-bound for Old Thalos. Scribes, slingers, and the ziggurat's blessing — for whatever a blessing buys.'",
            "(Sun-dark soldiers in linen fall in, standards of the river-cities lifted.)"
          ] }
      ];
      this.npcs = [];
      for (const n of proto) {
        // ensure the tile is passable
        if (!(this.grid[n.y] && this._pass(n.x, n.y))) {
          // nudge to nearest passable
          for (let r = 1; r < 6; r++) {
            let placed = false;
            for (let dy = -r; dy <= r && !placed; dy++) for (let dx = -r; dx <= r && !placed; dx++) {
              if (this._pass(n.x + dx, n.y + dy)) { n.x += dx; n.y += dy; placed = true; }
            }
            if (placed) break;
          }
        }
        n.greeted = false;
        this.npcs.push(n);
      }
    }

    _pass(x, y) {
      if (x < 1 || y < 1 || x >= MAP_W - 1 || y >= MAP_H - 1) return false;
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
      // carve a small clearing
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = px + dx, y = py + dy;
        if (x > 0 && y > 0 && x < MAP_W - 1 && y < MAP_H - 1) this.grid[y][x] = '.';
      }
    }

    _buildMapTexts() {
      const offsetX = (this.W - VIEW_W * TILE) / 2 + TILE / 2;
      const offsetY = 84;
      this._viewOX = offsetX; this._viewOY = offsetY;
      this.mapTexts = [];
      for (let vy = 0; vy < VIEW_H; vy++) {
        const row = [];
        for (let vx = 0; vx < VIEW_W; vx++) {
          const t = this.add.text(offsetX + vx * TILE, offsetY + vy * TILE, '.', {
            fontFamily: '"Courier New", monospace', fontSize: '16px', color: '#3a5a32'
          }).setOrigin(0.5, 0).setDepth(5);
          row.push(t);
        }
        this.mapTexts.push(row);
      }
    }

    _buildHud() {
      this.hudText = this.add.text(this.W / 2, this.H - 52, '', {
        fontFamily: '"Courier New", monospace', fontSize: '13px',
        color: '#b8c8a0', align: 'center', wordWrap: { width: this.W * 0.9 }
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
      this._gatePhase = (this._gatePhase || 0) + 1;
      const gateBright = (this._gatePhase % 2 === 0) ? '#ffe080' : '#fa9a3a';
      // Player-centred camera origin (top-left world cell), clamped.
      let camX = this.player.x - Math.floor(VIEW_W / 2);
      let camY = this.player.y - Math.floor(VIEW_H / 2);
      camX = Math.max(0, Math.min(MAP_W - VIEW_W, camX));
      camY = Math.max(0, Math.min(MAP_H - VIEW_H, camY));
      this._camX = camX; this._camY = camY;
      for (let vy = 0; vy < VIEW_H; vy++) {
        for (let vx = 0; vx < VIEW_W; vx++) {
          const wx = camX + vx, wy = camY + vy;
          const t = this.mapTexts[vy][vx];
          if (wy < 0 || wy >= MAP_H || wx < 0 || wx >= MAP_W) { t.setText(' '); continue; }
          let ch = this.grid[wy][wx];
          let color = (GLYPHS[ch] && GLYPHS[ch].color) || '#3a5a32';
          if (ch === '<') color = gateBright;
          const dino = this.dinos && this.dinos.find(d => d.x === wx && d.y === wy);
          if (dino) { ch = dino.glyph; color = dino.color; }
          const npc = this.npcs.find(n => n.x === wx && n.y === wy);
          if (npc) { ch = npc.glyph; color = npc.greeted ? '#8a8a8a' : npc.color; }
          if (this.player.x === wx && this.player.y === wy) { ch = '@'; color = '#ffe0a0'; }
          t.setText(ch); t.setColor(color);
        }
      }
    }

    _wanderDinos() {
      if (!this.dinos || (this.tCard && this.tCard.active)) return;
      for (const d of this.dinos) {
        if (Math.random() < 0.5) continue;
        const dx = [-1, 0, 1][Math.floor(Math.random() * 3)];
        const dy = [-1, 0, 1][Math.floor(Math.random() * 3)];
        const nx = d.x + dx, ny = d.y + dy;
        // dinos wander only on water/reed/grass near the lagoon, never on
        // the player/npcs/gate
        const c = this.grid[ny] && this.grid[ny][nx];
        if ((c === '~' || c === '≈' || c === 'n' || c === '.' || c === ',') &&
            !(this.player.x === nx && this.player.y === ny) &&
            !this.npcs.some(n => n.x === nx && n.y === ny) &&
            !this.dinos.some(o => o !== d && o.x === nx && o.y === ny)) {
          d.x = nx; d.y = ny;
        }
      }
      this._redrawMap();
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
        this._addMessage('Quit cancelled. The march continues.');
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
        case 'N': if (global.MUSIC) global.MUSIC.toggleMute(); return;
        case 'Escape': case 'Backspace':
          this._quitArmed = true;
          this._addMessage('Quit to title? Press Esc/Backspace again to confirm, any other key to cancel.');
          return;
        default: return;
      }
      if (dx === 0 && dy === 0) return;
      const nx = this.player.x + dx, ny = this.player.y + dy;
      if (!this._pass(nx, ny)) {
        const c = this.grid[ny] && this.grid[ny][nx];
        if (c === '~' || c === '\u2248') this._addMessage('Water bars the way — the road bridges it further along.');
        else if (c === 'T' || c === '\u2663') this._addMessage('Dense forest. No way through there.');
        else if (c === '\u25b2') this._addMessage('A crag rises sheer. Around it, then — the road finds the pass.');
        else if (c === '\u2302') this._addMessage('Walls and roofs — the road keeps clear of them.');
        else if (c === '#') this._addMessage('Old stonework — a ruined wall. The road threads past it.');
        return;
      }
      // block onto an NPC (greet instead)
      const onNpc = this.npcs.find(n => n.x === nx && n.y === ny);
      if (onNpc) { this._addMessage('Press [g] to greet ' + onNpc.name + '.'); return; }
      const onDino = this.dinos.find(d => d.x === nx && d.y === ny);
      if (onDino) { this._addMessage('Thou givest ' + onDino.name + ' a wide berth.'); return; }
      this.player.x = nx; this.player.y = ny;
      this._redrawMap();
      this._announceRegion();
      this._proximityHint();
      if (this.grid[ny][nx] === '<') this._proceed();
    }

    // v1.21.29: name the leg of the road Rixlor has just entered.
    _announceRegion() {
      if (!this._regions) return;
      const px = this.player.x, py = this.player.y;
      let here = null;
      for (const r of this._regions) {
        if (px >= r.x0 && px <= r.x1 && py >= r.y0 && py <= r.y1) { here = r.name; break; }
      }
      if (here && here !== this._curRegion) {
        this._curRegion = here;
        this._addMessage('— ' + here + ' —');
      }
    }

    _proximityHint() {
      for (const n of this.npcs) {
        if (!n.greeted && Math.abs(n.x - this.player.x) <= 1 && Math.abs(n.y - this.player.y) <= 1) {
          this._addMessage('Near: ' + n.name + ' — press [g] to greet.');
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
      if (nearest.greeted) { this._addMessage(nearest.name + ' marches at thy side.'); return; }
      if (this.tCard) this.tCard.show({ speaker: nearest.id === 'unai' ? 'takalu' : 'bargrivyek', lines: nearest.lines });
      nearest.greeted = true;
      this._joined += 1;
      this._addMessage(nearest.name + ' falls in. (' + this._joined + '/' + this.npcs.length + ' joined)');
      if (this.npcs.every(n => n.greeted)) {
        this._addMessage('The host is gathered. Take the bright gate [<] east — on to Old Thalos.');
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
        n.name + ' (' + dirOf(n.x, n.y) + (n.greeted ? ', joined' : '') + ')');
      this._addMessage('Thou seest: ' + (people.length ? people.join(' · ') : 'no companions near'));
      const saurs = (this.dinos || []).map(d => d.name + ' (' + dirOf(d.x, d.y) + ')');
      let line = '';
      if (saurs.length) line += 'Saurs: ' + saurs.join(' · ') + '. ';
      // v1.21.30: nearby Island landmarks, by direction.
      if (this._landmarks) {
        const marks = this._landmarks
          .map(m => ({ m, d: Math.max(Math.abs(m.x - px), Math.abs(m.y - py)) }))
          .sort((a, b) => a.d - b.d).slice(0, 3)
          .map(o => o.m.name + ' (' + dirOf(o.m.x, o.m.y) + ')');
        if (marks.length) line += 'Landmarks: ' + marks.join(' · ') + '.';
      }
      if (line) this._addMessage(line + ' (L to look again)');
    }
  }

  global.OverlandScene = OverlandScene;
})(window);
