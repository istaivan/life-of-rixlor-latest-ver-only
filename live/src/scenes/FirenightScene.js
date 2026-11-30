/* FirenightScene.js — Life of Rixlor v0.8
 *
 * The First Firenight reconnaissance. After Dream 1, Rixlor's clan
 * dispatches him to Thalassas under festival amnesty to walk the lower
 * palace and the harbor square. ~5-7 minutes of player-controlled
 * exploration with 5 named-NPC encounters:
 *
 *   Miss Krissa (laundress, harbor edge)        — gives a wharf-bend napkin
 *   Onnyk the Wandering Druid                   — gives an herbal pouch
 *   Lady Tova-Mar Quench (protocol officer)     — formal greeting
 *   Princess Helmaris (at the second-floor stairs) — nods
 *   Captain Unai (guard post)                   — watches, does not speak
 *
 * Music: bgm00 continues from splash, layered with subtle crowd hum (white
 * noise via WebAudio). This is the structural fulcrum — only place where
 * the title track replays in-game.
 *
 * Map: a fixed, hand-laid layout. Not procedural — this is a "city level"
 * not a dungeon level.
 */

(function (global) {
  'use strict';

  const TILE = 18;
  const MAP_W = 60;
  const MAP_H = 32;

  // Glyph palette — slightly warmer than the mines to convey "outdoors under
  // lamps at festival night"
  const G = {
    floor:   { ch: '·', color: '#3a3026' },
    cobble:  { ch: ',', color: '#4a3a2a' },
    wall:    { ch: '#', color: '#7a5a3a' },
    door:    { ch: '+', color: '#d8a060' },
    stairs:  { ch: '<', color: '#88c8c0' },  // back-out
    palace_up: { ch: '>', color: '#fa8c4c' }, // toward palace 2nd floor (blocked by Unai)
    water:   { ch: '~', color: '#5a7a8a' },
    grass:   { ch: '"', color: '#3a5a3a' },
    lamp:    { ch: '*', color: '#fad080' },
    table:   { ch: 'T', color: '#aa7a3a' },
    krissa:  { ch: 'K', color: '#d8c9a7' },
    onnyk:   { ch: 'O', color: '#88aa6a' },
    tova:    { ch: 'L', color: '#e0c0e0' },
    helmaris:{ ch: 'H', color: '#f0d0f0' },
    unai:    { ch: 'U', color: '#a0a0a0' },
    // v1.20.5: festival merchant — Stein the trinket-seller. A small
    // wharf merchant who sets up a folding-table at the Fire Festival
    // every year. Offers low-tier consumables and one rare item to
    // open a player's purse. Lore says he was once a sailor on a
    // Folding-Guild barque that went off-record.
    stein:   { ch: 'S', color: '#c8a878' },
    crowd:   { ch: 'o', color: '#5a5040' },
    player:  { ch: '@', color: '#d8c9a7' }
  };

  class FirenightScene extends Phaser.Scene {
    constructor() { super({ key: 'FirenightScene' }); }

    init(data) {
      this.playerState = (data && data.playerState) || null;
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      this.add.rectangle(W/2, H/2, W, H, 0x0a0805).setDepth(0);

      // Music — bgm00 continues / restarts. Distinct from gameplay/combat.
      global.MUSIC.playKey('bgm00');

      // Build map
      this._buildMap();

      // Player at south entrance
      this.player = { x: 30, y: 28, encounters: new Set() };

      // Render grid
      this._buildMapTexts();

      // HUD
      this._buildHud();

      // Welcome message
      this.messages = [];
      this._addMessage('Rixlor walketh under First Firenight amnesty.');
      this._addMessage('The harbor square is lit with lamps. Crowds murmur.');
      this._addMessage('Walk among them. Be civil. Mark what thou seest.');

      // Initial render
      this._redrawMap();
      this._updateHud();

      // Input
      this.input.keyboard.on('keydown', (e) => this._onKey(e));

      // v0.8.13: shared Umoria-style help overlay (? to open)
      this.helpOverlay = new HelpOverlay(this, 'firenight');

      // Transmission card holder
      this.tCard = new TransmissionCard(this);

      // Optional intro from Bargrivyek
      this.time.delayedCall(700, () => {
        this.tCard.show({
          speaker: 'bargrivyek',
          lines: global.BARGRIVYEK_TRANSMISSIONS.firenight_amnesty,
          onClose: () => {}
        });
      });
    }

    // ─── Map ────────────────────────────────────────────────────────────
    _buildMap() {
      // Fill with cobble outdoors, then carve in features
      const g = Array.from({length: MAP_H}, () => Array(MAP_W).fill(','));

      // Palace wall (north side) — solid wall row 6, gateway col 30
      for (let x = 8; x < MAP_W - 8; x++) g[6][x] = '#';
      g[6][29] = '+'; g[6][30] = '+'; g[6][31] = '+';

      // Lamp pillars in the square
      for (let x = 6; x < MAP_W - 6; x += 8) {
        g[14][x] = '*'; g[18][x+3] = '*';
      }

      // Harbor west — water beyond col 4
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < 4; x++) g[y][x] = '~';
      }
      // Harbor pier at row 22
      for (let x = 4; x < 8; x++) g[22][x] = ',';

      // Laundry hut (Krissa) at west harbor edge
      for (let y = 20; y < 26; y++) {
        for (let x = 5; x < 11; x++) g[y][x] = ',';
      }
      g[20][5]='#'; g[20][6]='#'; g[20][7]='#'; g[20][8]='#'; g[20][9]='#'; g[20][10]='#';
      g[25][5]='#'; g[25][6]='#'; g[25][7]='#'; g[25][8]='#'; g[25][9]='#'; g[25][10]='#';
      g[21][5]='#'; g[22][5]='#'; g[23][5]='#'; g[24][5]='#';
      g[21][10]='#'; g[22][10]='+'; g[23][10]='#'; g[24][10]='#';

      // Grass park (north-east corner) where Onnyk wanders
      for (let y = 10; y < 14; y++) {
        for (let x = 44; x < 56; x++) g[y][x] = '"';
      }

      // Festival tables (south of palace gate)
      for (let x = 25; x < 36; x++) g[10][x] = 'T';

      // South entrance — block by water on a strip
      for (let x = 0; x < MAP_W; x++) {
        if (x !== 30) g[31][x] = '~';
      }
      g[31][30] = '<';  // exit cell at south
      g[30][30] = ',';

      // Palace front-step (interior) and one step up at gate
      g[5][30] = '>'; // a stair-up tile that the Unai guard occupies effectively

      this.grid = g;

      // Place NPCs (positions chosen to bracket the player's path)
      this.npcs = [
        { id: 'krissa',  x: 8,  y: 23, kind: 'krissa',  line: 'firenight_krissa',
                                                       gift: 'wharf_bend_napkin' },
        { id: 'onnyk',   x: 49, y: 12, kind: 'onnyk',   line: 'firenight_onnyk',
                                                       gift: 'herbal_pouch' },
        { id: 'tova',    x: 26, y: 8,  kind: 'tova',    line: 'firenight_tova_mar' },
        { id: 'helmaris',x: 30, y: 5,  kind: 'helmaris',line: 'firenight_helmaris_nod' },
        { id: 'unai',    x: 33, y: 7,  kind: 'unai',    line: 'firenight_unai_watching' },
        // v1.20.5: Stein the trinket-merchant. Set up at the festival
        // wharf, between Krissa and the central concourse.
        { id: 'stein',   x: 14, y: 18, kind: 'stein',   line: 'firenight_stein_offers',
                                                       merchant: true },
      ];
      this.crowd = [];
      // Scatter background "crowd" markers
      for (let i = 0; i < 14; i++) {
        const x = 12 + Math.floor(Math.random() * 36);
        const y = 12 + Math.floor(Math.random() * 17);
        if (g[y][x] === ',' || g[y][x] === '"' || g[y][x] === '.') {
          this.crowd.push({ x, y, drift: Math.random() < 0.5 ? -1 : 1 });
        }
      }
    }

    _buildMapTexts() {
      this.mapTexts = {};
      const offX = 18, offY = 30;
      this.mapOffset = { x: offX, y: offY };
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          const t = this.add.text(
            offX + x * TILE,
            offY + y * TILE,
            ' ',
            { fontFamily: '"Courier New", monospace', fontSize: '16px', color: '#3a3026' }
          ).setDepth(5);
          this.mapTexts[x + ',' + y] = t;
        }
      }
    }

    _redrawMap() {
      // Render whole map (no fog-of-war in Firenight; it's a public festival)
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          const cell = this.grid[y][x];
          const glyph = G[this._cellName(cell)] || G.floor;
          const t = this.mapTexts[x + ',' + y];
          t.setText(glyph.ch);
          t.setColor(glyph.color);
        }
      }
      // Crowd overlay
      for (const c of this.crowd) {
        const t = this.mapTexts[c.x + ',' + c.y];
        if (t) {
          t.setText(G.crowd.ch);
          t.setColor(G.crowd.color);
        }
      }
      // NPCs
      for (const n of this.npcs) {
        const t = this.mapTexts[n.x + ',' + n.y];
        if (t) {
          t.setText(G[n.kind].ch);
          t.setColor(G[n.kind].color);
        }
      }
      // Player on top
      const tp = this.mapTexts[this.player.x + ',' + this.player.y];
      if (tp) { tp.setText(G.player.ch); tp.setColor(G.player.color); }
    }

    _cellName(ch) {
      switch (ch) {
        case '.': return 'floor';
        case ',': return 'cobble';
        case '#': return 'wall';
        case '+': return 'door';
        case '<': return 'stairs';
        case '>': return 'palace_up';
        case '~': return 'water';
        case '"': return 'grass';
        case '*': return 'lamp';
        case 'T': return 'table';
        default:  return 'floor';
      }
    }

    _buildHud() {
      const W = this.W, H = this.H;
      const x0 = 18 + MAP_W * TILE + 14;
      this.hudTitle = this.add.text(x0, 30, 'THALASSAS — First Firenight', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '17px', color: '#b8893c', fontStyle: 'italic'
      });
      this.hudSub = this.add.text(x0, 56, 'Festival of the Lady Sea Returning', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '13px', color: '#88c8c0', fontStyle: 'italic'
      });
      this.hudStats = this.add.text(x0, 86, '', {
        fontFamily: '"Courier New", monospace', fontSize: '12px', color: '#a89878', lineSpacing: 3
      });
      this.hudMsg = this.add.text(x0, H - 280, '', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '12px', color: '#a89878', lineSpacing: 4,
        wordWrap: { width: W - x0 - 14 }
      });
      this.hudHelp = this.add.text(x0, H - 80,
        'h j k l   ←↓↑→     move\n' +
        '. wait    g talk to nearest NPC\n' +
        '<  leave the city (continue)', {
        fontFamily: '"Courier New", monospace', fontSize: '11px', color: '#6a5a44', lineSpacing: 3
      });
    }

    _updateHud() {
      const list = this.npcs.map(n =>
        (this.player.encounters.has(n.id) ? '✓ ' : '  ') + n.id.padEnd(10, ' ')
      );
      this.hudStats.setText(
        'Encounters:\n' + list.join('\n') + '\n\n' +
        '(' + this.player.encounters.size + ' / ' + this.npcs.length + ')'
      );
      this.hudMsg.setText(this.messages.slice(-7).join('\n'));
    }

    _addMessage(s) {
      this.messages.push('· ' + s);
      this._updateHud();
    }

    _onKey(e) {
      if (this.tCard && this.tCard.active) return;
      if (this.helpOverlay && this.helpOverlay.active) return;
      global.MUSIC.resumeIfNeeded();

      let dx = 0, dy = 0;
      switch (e.key) {
        case 'ArrowLeft': case 'a': case 'A': case 'h': dx = -1; break;
        case 'ArrowRight': case 'd': case 'D': case 'l': dx = 1; break;
        case 'ArrowUp': case 'w': case 'W': case 'k': dy = -1; break;
        case 'ArrowDown': case 's': case 'S': case 'j': dy = 1; break;
        case 'y': dx = -1; dy = -1; break;
        case 'u': dx = 1; dy = -1; break;
        case 'b': dx = -1; dy = 1; break;
        case 'n': dx = 1; dy = 1; break;
        case '.': case ' ': break;
        case 'g': case ',': this._talkToNearest(); return;
        case '<': this._leaveCity(); return;
        case 'Escape': case 'Backspace': this._quitToTitle(); return;
        case '?': this.helpOverlay.show(); return;
        case 'M': case 'm': global.MUSIC.shuffle(); return;
        case 'N': if (global.SFX) global.SFX.toggleMuted(); return;
        default: return;
      }
      if (dx === 0 && dy === 0) {
        this._driftCrowd();
        this._redrawMap();
        return;
      }
      const nx = this.player.x + dx, ny = this.player.y + dy;
      if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) return;
      const cell = this.grid[ny][nx];
      // Block on walls and water
      if (cell === '#' || cell === '~') return;
      // Block on NPC (talk via 'g')
      if (this.npcs.find(n => n.x === nx && n.y === ny)) {
        this._addMessage('Press [g] to greet this person.');
        return;
      }
      // Captain Unai blocks the palace gate-up
      if (cell === '>') {
        this._addMessage("Captain Unai's gaze stops thee. Festival amnesty ends at the stair.");
        return;
      }
      this.player.x = nx; this.player.y = ny;
      this._driftCrowd();
      this._redrawMap();
      this._proximityHint();
    }

    _driftCrowd() {
      for (const c of this.crowd) {
        if (Math.random() < 0.2) {
          const nx = c.x + c.drift;
          if (nx > 11 && nx < MAP_W - 6 && this.grid[c.y][nx] === ',') c.x = nx;
          else c.drift *= -1;
        }
      }
    }

    _proximityHint() {
      for (const n of this.npcs) {
        if (Math.abs(n.x - this.player.x) <= 1 && Math.abs(n.y - this.player.y) <= 1) {
          if (!this.player.encounters.has(n.id)) {
            this._addMessage('Thou art near ' + this._npcName(n) + '. Press [g] to greet.');
          }
          return;
        }
      }
    }

    _npcName(n) {
      switch (n.id) {
        case 'krissa': return 'Miss Krissa the laundress';
        case 'onnyk':  return 'Onnyk the Wandering Druid';
        case 'tova':   return 'Lady Tova-Mar Quench';
        case 'helmaris':return 'Princess Helmaris';
        case 'unai':   return 'Captain Unai of the Palace Guard';
        default:       return n.id;
      }
    }

    _talkToNearest() {
      let nearest = null;
      let bestD = 999;
      for (const n of this.npcs) {
        const d = Math.abs(n.x - this.player.x) + Math.abs(n.y - this.player.y);
        if (d <= 2 && d < bestD) { bestD = d; nearest = n; }
      }
      if (!nearest) {
        this._addMessage('No one here to greet.');
        return;
      }
      this.player.encounters.add(nearest.id);
      this._addMessage('Thou speakest with ' + this._npcName(nearest) + '.');
      this._updateHud();
      const lines = global.TAKALU_LINES[nearest.line];  // re-used storage
      this.tCard.show({
        speaker: 'takalu',  // soft palette for civilian voice
        lines,
        onClose: () => {
          // Add Whetstone valence
          if (nearest.gift) {
            this._addMessage('(' + nearest.gift.replace('_', ' ') + ' added to inventory)');
          }
          // v1.20.5: Stein the merchant actually pushes an item to
          // RIXLOR.inventory so the player carries the festival charm
          // into the rest of the game. (Other gift NPCs use text-only
          // gifts for atmosphere; Stein is a real merchant.)
          if (nearest.merchant && nearest.id === 'stein' &&
              global.RIXLOR && Array.isArray(global.RIXLOR.inventory)) {
            global.RIXLOR.inventory.push({ kind: 'bone_bracelet' });
            this._addMessage('(bone bracelet added to thy pack)');
          }
          if (nearest.id === 'krissa') {
            // Mark Krissa positively on the Whetstone (engrave with valence)
            if (global.SFX) global.SFX.whetstone();
            global.WHETSTONE.engraved.push({
              name: 'Miss Krissa',
              when: Date.now(),
              by_player: true,
              valence: 'kindness'
            });
            // v0.8.19: a meaningful engraving feeds the persistent core's
            // courtcraft (social) layer.
            if (global.RIXLOR) {
              global.RIXLOR.enterGenre('firenight');
              global.RIXLOR.gainFromEngraving();
            }
          }
          // If all NPCs greeted, prompt to leave
          if (this.player.encounters.size === this.npcs.length) {
            this._addMessage('Thou hast met them all. Walk to < to leave the city.');
          }
        }
      });
    }

    _leaveCity() {
      this.cameras.main.fade(900, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        // v1.6: planefall on Vael now routes through the Vael surface
        // roguelike (storm-coast tide-pool flats) before the Battle of
        // the Rains. The surface scene reuses MinesScene with biome='vael'
        // — biome cfg is in v1.4's BIOMES table; map generator is the
        // new Vael open-flats generator added in v1.6. Reaching the
        // beacon at the east edge triggers the rains battle.
        // v1.20.22: before the first off-world deployment, Rixlor —
        // still a junior officer — reports to Gorrhast (the capital)
        // for the first time. This is the first of two early-career
        // capital visits the player walks before the three late ones.
        // v1.21.10: arrive by TRANSIT, not a hard cut. A descent
        // cinematic to the capital first (no picket battle this early —
        // he's just reporting in), then the walkable capital stages.
        this.scene.start('SpelljammerScene', {
          planet: 'gorrhast_approach',
          playerState: this.playerState,
          nextScene: 'GorrhastScene',
          nextSceneData: {
            playerState: this.playerState,
            gorrhastId: 'gorrhast_explore',
            nextScene: 'GorrhastScene',
            nextSceneData: {
              gorrhastId: 'gorrhast_cadet',
              nextScene: 'SpelljammerScene',
              nextSceneData: {
                nextScene: 'MinesScene',
                nextSceneData: {
                  fresh: false,
                  biome: 'vael',
                  surface: true,            // single-level (not multi-descent)
                  exitsTo: 'BattleScene',
                  exitsToData: { battleId: 'rains' }
                }
              }
            }
          }
        });
      });
    }

    // v1.1: ESC always quits to the title (consistent across the game).
    // v1.8: ESC now confirms (double-tap within 3s) and routes through
    // ReportCard so the player's run score still qualifies for high-scores.
    _quitToTitle() {
      if (this._abortArmed) {
        this._abortArmed = false;
        this.cameras.main.fade(600, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          const score = (global.RIXLOR && global.RIXLOR.renown) || 0;
          this.scene.start('ReportCardScene', {
            cause: 'abandoned-firenight',
            finalScore: score,
            fromAbort: true
          });
        });
        return;
      }
      this._abortArmed = true;
      if (this._hintText) this._hintText.setText('Press ESC again to abandon the night. Thy score will be recorded.');
      this.time.delayedCall(3000, () => { this._abortArmed = false; });
    }
  }

  global.FirenightScene = FirenightScene;
})(window);
