/* FestivalScene.js — Life of Rixlor v1.20.10
 *
 * v1.20.10: PROMOTED to a walking-map scene (was transmission-only).
 * Modeled on FirenightScene's pattern:
 *   - 40x20 character-grid map
 *   - Player @ moves with cursor/vi keys
 *   - 4-5 NPCs at scattered positions; walking adjacent + [g] talks
 *   - 1 merchant per festival (gifts a planet-flavor item)
 *   - The festival-keeper holds the central Y/N choice (walk through
 *     the pane / strike the bell)
 *   - Press [<] at the south exit to depart (when festival-keeper
 *     has been greeted)
 *   - ESC quits to splash
 *
 * Two festivals: yshan_pane (after Yshan aftermath, before Mire
 * deep-space crossing) and asru_cooling (after Asru aftermath,
 * before Cinder deep-space crossing).
 */

(function (global) {
  'use strict';

  const MAP_W = 40, MAP_H = 20;

  // ── Festival configurations ──────────────────────────────────────────
  // Each festival defines map terrain, NPC roster, the festival-keeper's
  // intro/branch lore keys, the merchant identity, the exotic-drop kind,
  // and the next-scene chain.
  const FESTIVAL_CFG = {
    yshan_pane: {
      title: 'THE FESTIVAL OF PANES',
      subtitle: 'On Yshan, between aftermath and departure',
      bgArt: 'art04',
      bgColor: 0x1a1a26,
      bgmKey: 'bgm05',
      // Terrain glyphs — used by _buildMap() per-festival.
      terrain: 'yshan',         // tells _buildMap which biome paint to use
      // The keeper is the central festival figure with the Y/N choice.
      keeperId: 'pane_keeper',
      introKey: 'FESTIVAL_YSHAN_PANE',
      walkedKey: 'FESTIVAL_YSHAN_PANE_WALKED',
      declinedKey: 'FESTIVAL_YSHAN_PANE_DECLINED',
      loreTagOnYes: 'GLASS-CROSSED',
      merchantId: 'vellis',
      merchantGift: 'pane_lens',
      exoticDrop: 'pane_shard',
      // Where to go after departure.
      nextScene: 'DeckGreetScene',
      nextSceneDataDefault: {
        deckId: 'mire_arrival',
        nextScene: 'SpelljammerScene',
        nextSceneData: {
          planet: 'mire',
          nextScene: 'MinesScene',
          nextSceneData: {
            surface: true, biome: 'mire',
            exitsTo: 'BattleScene', exitsToData: { battleId: 'hollow' }
          }
        }
      }
    },
    asru_cooling: {
      title: 'THE COOLING FESTIVAL',
      subtitle: 'On Asru, between aftermath and departure',
      bgArt: 'art03',
      bgColor: 0x14080a,
      bgmKey: 'bgm05',
      terrain: 'asru',
      keeperId: 'bell_keeper',
      introKey: 'FESTIVAL_ASRU_COOLING',
      struckKey: 'FESTIVAL_ASRU_COOLING_STRUCK',
      waitedKey: 'FESTIVAL_ASRU_COOLING_WAITED',
      loreTagOnYes: 'LAST-STRIKER',
      merchantId: 'karak',
      merchantGift: 'ember_lump',
      exoticDrop: 'bell_echo',
      // Asru → deep-space battle (mind-flayer raiders) → cinder.
      // v1.20.6 wiring routes through deep_battle_asru_cinder
      nextScene: 'SpelljammerScene',
      nextSceneDataDefault: {
        planet: 'deep_battle_asru_cinder',
        nextScene: 'BattleScene',
        nextSceneData: { battleId: 'cinder' }
      }
    }
  };

  // Glyph dictionary — per-glyph color used by the map renderer.
  const GLYPHS = {
    '.': { color: '#3a3a4a' },   // open ground
    ',': { color: '#4a4a5a' },   // dust
    '#': { color: '#6a6a7a' },   // wall / pane edge
    '~': { color: '#2a4a4a' },   // water (Yshan oasis pools)
    '"': { color: '#3a5a3a' },   // grass / lichen
    '*': { color: '#fad080' },   // lamp / lantern
    '|': { color: '#c0d8e8' },   // standing glass pane (Yshan)
    'B': { color: '#c8a070' },   // bell (Asru)
    '%': { color: '#8a4a3a' },   // brazier / fire
    '/': { color: '#aa8a4a' },   // wood pole / tripod leg
    '<': { color: '#d8c9a7' },   // exit (back to ship)
    '@': { color: '#d8c9a7' }    // player
  };

  // NPC roster per festival. Each NPC has glyph, color, name, and either
  // a `loreKey` (transmission to fire on adjacency+g) or `merchant: true`
  // (uses the festival's merchant flow).
  const NPC_ROSTERS = {
    yshan_pane: [
      // The pane-keeper (center, with the choice)
      { id: 'pane_keeper', x: 20, y: 10, glyph: 'K', color: '#d8c9a7',
        name: 'the pane-keeper', isKeeper: true },
      // Vellis the pane-cutter merchant (east edge)
      { id: 'vellis', x: 32, y: 11, glyph: 'V', color: '#e0d8c8',
        name: 'Vellis the pane-cutter', merchant: true,
        loreKey: 'festival_yshan_vellis_offer' },
      // Yshan festival-goers / mourners
      { id: 'mourner_a', x: 12, y: 8, glyph: 'm', color: '#9a8a70',
        name: 'a quiet Yshan mourner', loreKey: 'festival_yshan_mourner_a' },
      { id: 'mourner_b', x: 14, y: 14, glyph: 'm', color: '#9a8a70',
        name: 'another mourner', loreKey: 'festival_yshan_mourner_b' },
      // Old crystallographer (lore figure)
      { id: 'crystallographer', x: 27, y: 6, glyph: 'C', color: '#c8c8d0',
        name: 'an old crystallographer', loreKey: 'festival_yshan_crystallographer' }
    ],
    asru_cooling: [
      { id: 'bell_keeper', x: 18, y: 10, glyph: 'K', color: '#d8c9a7',
        name: 'the bell-keeper', isKeeper: true },
      { id: 'karak', x: 30, y: 12, glyph: 'K', color: '#c8a070',
        name: 'Karak the bell-foundry assistant', merchant: true,
        loreKey: 'festival_asru_karak_offer' },
      // Asru folk gathered around the bell
      { id: 'silent_a', x: 16, y: 8, glyph: 'a', color: '#7a6a5a',
        name: 'a silent Asru-folk', loreKey: 'festival_asru_silent_a' },
      { id: 'silent_b', x: 24, y: 13, glyph: 'a', color: '#7a6a5a',
        name: 'another silent figure', loreKey: 'festival_asru_silent_b' },
      // The child weeping (referenced in the lore)
      { id: 'child', x: 22, y: 14, glyph: 'c', color: '#aa7a5a',
        name: 'a small child', loreKey: 'festival_asru_weeping_child' }
    ]
  };

  class FestivalScene extends Phaser.Scene {
    constructor() { super({ key: 'FestivalScene' }); }

    init(data) {
      this.festivalId = (data && data.festivalId) || 'yshan_pane';
      this.cfg = FESTIVAL_CFG[this.festivalId] || FESTIVAL_CFG.yshan_pane;
      this.playerState = (data && data.playerState) || null;
      this.branch = (data && data.branch) || null;
      this._nextScene = (data && data.nextScene) || this.cfg.nextScene;
      this._nextSceneData = (data && data.nextSceneData) || this.cfg.nextSceneDataDefault || {};
      // Clear stale refs from prior scene runs (per v1.20.9 lessons).
      this.mapTexts = null;
      this.messages = null;
      this.npcs = null;
      this.grid = null;
    }

    create() {
      const W = this.cameras.main.width, H = this.cameras.main.height;
      this.W = W; this.H = H;
      this.cameras.main.fadeIn(700, 0, 0, 0);
      this.cameras.main.setBackgroundColor(this.cfg.bgColor || 0x0a0a14);

      // Faint bg art behind everything
      if (this.cfg.bgArt && this.textures.exists(this.cfg.bgArt)) {
        const img = this.add.image(W / 2, H / 2, this.cfg.bgArt);
        const s = Math.max(W / img.width, H / img.height) * 1.05;
        img.setScale(s).setAlpha(0.18).setDepth(0);
      }

      // Title bar
      this.add.text(W / 2, 20, this.cfg.title, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '20px', color: '#d8c9a7', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(W / 2, 44, this.cfg.subtitle, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '12px', color: '#9a8870', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);

      if (global.MUSIC && this.cfg.bgmKey) global.MUSIC.playKey(this.cfg.bgmKey);

      // Map state
      this._buildMap();
      // Spawn the player near the south edge.
      this.player = { x: 20, y: 17 };
      // v1.21.0: stuck-in-wall guard (precaution on this authored map).
      // If no orthogonal neighbour is walkable, open one.
      (() => {
        const blocked = (x, y) => {
          if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return true;
          const c = this.grid[y][x];
          return c === '#' || c === '|' || c === 'B' || c === '/';
        };
        const px = this.player.x, py = this.player.y;
        const ds = [[1,0],[-1,0],[0,1],[0,-1]];
        if (!ds.some(([dx, dy]) => !blocked(px + dx, py + dy))) {
          for (const [dx, dy] of ds) {
            const nx = px + dx, ny = py + dy;
            if (nx > 0 && ny > 0 && nx < MAP_W - 1 && ny < MAP_H - 1) { this.grid[ny][nx] = '.'; break; }
          }
        }
      })();
      this._keeperGreeted = false;
      this._merchantGreeted = false;
      // NPC roster (clone so per-NPC state doesn't bleed across runs).
      this.npcs = NPC_ROSTERS[this.festivalId].map(n => Object.assign({ greeted: false }, n));

      this._buildMapTexts();
      this._buildHud();
      this.messages = [];
      this._addMessage('Rixlor walketh the festival ground.');
      this._addMessage('[arrows/vi] move  ·  [g] greet · [<] depart · [Backspace] (or Esc) quit');
      this._redrawMap();
      this._updateHud();

      // Transmission card
      if (global.TransmissionCard) this.tCard = new global.TransmissionCard(this);

      // Pending choice (yes/no) — set by keeper greet
      this._choicePending = false;

      this.input.keyboard.on('keydown', (e) => this._onKey(e));
    }

    // ─── Map ────────────────────────────────────────────────────────────
    _buildMap() {
      // Initialize with biome-flavored ground.
      const groundCh = this.cfg.terrain === 'asru' ? ',' : '.';
      const g = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(groundCh));

      // Border walls
      for (let x = 0; x < MAP_W; x++) { g[0][x] = '#'; g[MAP_H - 1][x] = '#'; }
      for (let y = 0; y < MAP_H; y++) { g[y][0] = '#'; g[y][MAP_W - 1] = '#'; }

      if (this.cfg.terrain === 'yshan') {
        // Standing glass panes scattered across the field.
        const paneCols = [10, 18, 26, 34];
        const paneRows = [4, 7, 12, 15];
        for (const r of paneRows) for (const c of paneCols) {
          if (Math.random() < 0.55) g[r][c] = '|';
        }
        // A central tall pane next to the keeper (the chosen pane).
        g[10][22] = '|'; g[9][22] = '|';
        // Lanterns along central path
        for (let x = 6; x < MAP_W - 6; x += 6) {
          g[3][x] = '*'; g[16][x] = '*';
        }
        // Sere grass patches
        for (let i = 0; i < 8; i++) {
          const x = 2 + Math.floor(Math.random() * (MAP_W - 4));
          const y = 2 + Math.floor(Math.random() * (MAP_H - 4));
          if (g[y][x] === '.') g[y][x] = '"';
        }
      } else if (this.cfg.terrain === 'asru') {
        // Central bell tripod
        g[10][20] = 'B';
        g[9][19] = '/'; g[9][21] = '/';
        g[11][19] = '/'; g[11][21] = '/';
        // Braziers around the ring
        const braziers = [[6, 6], [6, 14], [34, 6], [34, 14], [20, 4], [20, 16]];
        for (const [x, y] of braziers) g[y][x] = '%';
        // Ash drift — char-darkening
        for (let i = 0; i < 18; i++) {
          const x = 2 + Math.floor(Math.random() * (MAP_W - 4));
          const y = 2 + Math.floor(Math.random() * (MAP_H - 4));
          if (g[y][x] === ',') g[y][x] = '.';
        }
      }

      // South exit (always at x=20 on the bottom wall)
      g[MAP_H - 1][20] = '<';

      this.grid = g;
    }

    _buildMapTexts() {
      const cellW = 16, cellH = 22;
      const offsetX = (this.W - MAP_W * cellW) / 2;
      const offsetY = 78;
      this.mapOriginX = offsetX;
      this.mapOriginY = offsetY;
      this.cellW = cellW; this.cellH = cellH;
      this.mapTexts = [];
      for (let y = 0; y < MAP_H; y++) {
        const row = [];
        for (let x = 0; x < MAP_W; x++) {
          const t = this.add.text(offsetX + x * cellW, offsetY + y * cellH, '.', {
            fontFamily: '"Courier New", monospace',
            fontSize: '18px',
            color: '#3a3a4a'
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
          // NPC overlay
          const npc = this.npcs.find(n => n.x === x && n.y === y);
          if (npc) {
            ch = npc.glyph;
            color = npc.greeted ? '#666666' : npc.color;
          }
          // Player overlay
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

    // ─── HUD / messages ─────────────────────────────────────────────────
    _buildHud() {
      const y0 = 78 + MAP_H * 22 + 12;
      this.hudLog = this.add.text(40, y0, '', {
        fontFamily: '"Courier New", monospace',
        fontSize: '13px',
        color: '#c8c0b0',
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

    // ─── Input ──────────────────────────────────────────────────────────
    _onKey(e) {
      // v1.20.14: Esc confirmation — first Esc shows quit prompt,
      // second within 2s quits. Defends against browser-Esc accidents.
      if (this._quitArmed) {
        if (e.key === 'Escape' || e.key === 'Backspace') {
          this.cameras.main.fade(500, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('SplashScene');
          });
          return;
        }
        this._quitArmed = false;
        this._addMessage('Quit cancelled. The festival continues.');
      }
      if (this._choicePending) {
        // The keeper's pane / bell choice.
        if (e.key === ' ' || e.key === 'Enter' || e.key === 'y' || e.key === 'Y') {
          this._choicePending = false;
          this._resolveKeeperChoice(true);
        } else if (e.key === 'n' || e.key === 'N') {
          this._choicePending = false;
          this._resolveKeeperChoice(false);
        }
        return;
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
          this._addMessage('— press Esc/Backspace again to leave the festival and return to the title —');
          this.time.delayedCall(2000, () => { this._quitArmed = false; });
          return;
        default: return;
      }
      if (dx === 0 && dy === 0) return;
      const nx = this.player.x + dx, ny = this.player.y + dy;
      if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) return;
      const cell = this.grid[ny][nx];
      // Block on walls + panes + bell + tripod
      if (cell === '#' || cell === '|' || cell === 'B' || cell === '/') return;
      // Block on NPC (must use 'g' to greet)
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
          if (!n.greeted) {
            this._addMessage('Near: ' + n.name + ' — press [g] to greet.');
          }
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
      this._addMessage('Thou seest: ' + (people.length ? people.join(' · ') : 'no-one of note') + '. (L to look again)');
    }

    _greetNearest() {
      let nearest = null, bestDist = 99;
      for (const n of this.npcs) {
        const d = Math.abs(n.x - this.player.x) + Math.abs(n.y - this.player.y);
        if (d <= 2 && d < bestDist) { nearest = n; bestDist = d; }
      }
      if (!nearest) {
        this._addMessage('No-one is near.');
        return;
      }
      if (nearest.greeted) {
        this._addMessage(nearest.name + ' has nothing more to say.');
        return;
      }
      // Dispatch by NPC role
      if (nearest.isKeeper) {
        this._greetKeeper(nearest);
      } else if (nearest.merchant) {
        this._greetMerchant(nearest);
      } else {
        this._greetGeneric(nearest);
      }
    }

    _greetGeneric(npc) {
      const lines = (global[npc.loreKey] || global.BARGRIVYEK_TRANSMISSIONS && global.BARGRIVYEK_TRANSMISSIONS[npc.loreKey])
                 || ['(They nod in passing. No words.)'];
      if (this.tCard) {
        this.tCard.show({ speaker: 'takalu', lines: lines, onClose: () => {} });
      }
      npc.greeted = true;
      this._addMessage('Thou hast spoken with ' + npc.name + '.');
      this._redrawMap();
    }

    _greetMerchant(npc) {
      const lines = (global[npc.loreKey] || global.BARGRIVYEK_TRANSMISSIONS && global.BARGRIVYEK_TRANSMISSIONS[npc.loreKey])
                 || ['(The merchant nods and offers a small charm.)'];
      if (this.tCard) {
        this.tCard.show({
          speaker: 'takalu',
          lines: lines,
          onClose: () => {
            // Gift the festival item to RIXLOR.inventory.
            const giftKind = this.cfg.merchantGift;
            if (giftKind && global.RIXLOR && Array.isArray(global.RIXLOR.inventory)) {
              global.RIXLOR.inventory.push({ kind: giftKind });
              global.RIXLOR._metMerchant = true;
              this._addMessage('(' + giftKind.replace('_', ' ') + ' added to thy pack)');
            }
            // v1.21.10: greet-scene food — a festival vendor often
            // presses a ration on a passing soldier. Persistent (kind
            // 'ration' = miner's ration), so it survives the descent.
            if (global.RIXLOR && Array.isArray(global.RIXLOR.inventory) &&
                !global.RIXLOR._festivalRationGiven && Math.random() < 0.5) {
              global.RIXLOR.inventory.push({ kind: 'ration' });
              global.RIXLOR._festivalRationGiven = true;
              this._addMessage('(a miner\'s ration, pressed on thee by a vendor, added to thy pack)');
            }
            // v1.21.11: very rarely a festival-goer gifts a curio.
            if (global.tryGrantTrinket) {
              const tk = global.tryGrantTrinket(0.12);
              if (tk) this._addMessage('(a festival-goer presses an odd little curio on thee — check thy pack)');
            }
          }
        });
      }
      npc.greeted = true;
      this._merchantGreeted = true;
      this._redrawMap();
    }

    _greetKeeper(npc) {
      const introKey = this.cfg.introKey;
      const lines = global[introKey] || ['(The keeper gestures. The custom opens.)'];
      if (this.tCard) {
        this.tCard.show({
          speaker: 'enemy',
          lines: lines,
          onClose: () => {
            this._choicePending = true;
            this._addMessage('— SPACE/Y: accept the custom    ·    N: decline —');
          }
        });
      }
      npc.greeted = true;
      this._keeperGreeted = true;
      this._redrawMap();
    }

    _resolveKeeperChoice(yes) {
      let key;
      if (this.festivalId === 'yshan_pane') {
        key = yes ? this.cfg.walkedKey : this.cfg.declinedKey;
      } else {
        key = yes ? this.cfg.struckKey : this.cfg.waitedKey;
      }
      const lines = global[key] || ['(The custom is observed.)'];

      // Whetstone tag on yes
      if (yes && this.cfg.loreTagOnYes && global.WHETSTONE) {
        try {
          if (typeof global.WHETSTONE.engrave === 'function') {
            global.WHETSTONE.engrave({
              name: this.cfg.loreTagOnYes, valence: 'neutral',
              source: 'festival_' + this.festivalId
            });
          } else if (global.WHETSTONE.engraved) {
            global.WHETSTONE.engraved.push({
              name: this.cfg.loreTagOnYes,
              source: 'festival_' + this.festivalId
            });
          }
        } catch (e) {}
      }

      // 8% exotic drop
      if (Math.random() < 0.08 && this.cfg.exoticDrop &&
          global.RIXLOR && Array.isArray(global.RIXLOR.inventory)) {
        global.RIXLOR.inventory.push({ kind: this.cfg.exoticDrop });
        this._addMessage('(thou hast found a ' + this.cfg.exoticDrop.replace('_', ' ') + ')');
      }

      if (this.tCard) {
        this.tCard.show({
          speaker: 'enemy', lines: lines,
          onClose: () => {
            this._addMessage('The festival continues. Walk south [<] to depart when ready.');
          }
        });
      }
    }

    _tryDepart() {
      if (!this._keeperGreeted) {
        this._addMessage('Walk to the festival-keeper first. The custom must be observed.');
        return;
      }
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

  global.FestivalScene = FestivalScene;
})(window);
