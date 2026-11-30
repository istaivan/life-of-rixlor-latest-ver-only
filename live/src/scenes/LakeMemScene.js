/* LakeMemScene.js — Life of Rixlor v1.21.27
 *
 * THE LAKE MEM CODA (walkable). The present-day living settlement and the
 * substantive closing image of the game. The small Thalosian remnant did
 * NOT gate away to New Thalos; they fell back to the long mountain-fed
 * lake NE of Old Thalos, beat off the Infernite Queen's lamia-brood, and
 * raised crude rubble-houses on the shore. Ugarit keeps the water; Nikkal
 * keeps the spear; their four sons grow up by the reeds; the lamias hold
 * the far dark and come no nearer.
 *
 * The player walks Rixlor (@) through the settlement, greets the family,
 * and rests at the hearth (✺) — which closes the game out to the epilogue.
 * The settlement SIZE scales with how many of Rixlor's command survived
 * the Fall (thalosSurvivors), so good play is reflected in a fuller shore.
 *
 * Canon: New Thalos stays a MYSTERY (never walkable); Old Thalos is the
 * lamia-patrolled ruin; Lake Mem is this — the living "present day".
 *
 * Walking framework modeled on GrValdhTowerScene / OverlandScene.
 */

(function (global) {
  'use strict';

  const TILE = 22;
  const MAP_W = 34;
  const MAP_H = 18;

  const GLYPHS = {
    '.': { color: '#5a4a36', pass: true },    // sandy shore
    ',': { color: '#5a7a3a', pass: true },    // reeds
    '~': { color: '#2a4a72', pass: false },   // lake water
    '#': { color: '#6a5a48', pass: false },   // rubble-house wall
    '+': { color: '#3a2a1a', pass: true },    // house doorway
    '^': { color: '#2a3a24', pass: false },   // dark treeline
    '\u273a': { color: '#fa9a3a', pass: true },// hearth ✺ (rest = conclude)
    '@': { color: '#ffe0a0', pass: true }
  };

  class LakeMemScene extends Phaser.Scene {
    constructor() { super({ key: 'LakeMemScene' }); }

    init(data) {
      this.playerState = (data && data.playerState) || null;
      this.branch = (data && data.branch) || 'ghaur';
      this._survivors = (data && typeof data.thalosSurvivors === 'number') ? data.thalosSurvivors : 3;
      this._nextScene = (data && data.nextScene) || 'EpilogueScene';
      this._nextSceneData = (data && data.nextSceneData) ||
        { siegeWon: true, thalosWon: true, branch: this.branch };
      this.mapTexts = null;
      this.messages = null;
      this.npcs = null;
      this.lamias = null;
      this.grid = null;
      this._quitArmed = false;
      this._greetedCount = 0;
    }

    create() {
      const W = this.cameras.main.width, H = this.cameras.main.height;
      this.W = W; this.H = H;
      this.cameras.main.fadeIn(900, 0, 0, 0);
      this.cameras.main.setBackgroundColor(0x14202a);

      // dusk sky band + low sun behind the title
      this.add.rectangle(W / 2, 70, W, 140, 0x2a3a52, 1).setDepth(1);
      this.add.circle(W * 0.16, 64, 22, 0xe8c878, 0.8).setDepth(1);

      this.add.text(W / 2, 18, 'LAKE MEM', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '22px', color: '#cfe7d8', fontStyle: 'italic',
        stroke: '#2a5a4a', strokeThickness: 2
      }).setOrigin(0.5).setDepth(20);
      this.add.text(W / 2, 44,
        'The living remnant — they fell back to the lake, beat off the brood, and raised rough houses on the shore.', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '12px', color: '#9ab0a0', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(W / 2, 62,
        '◆ Walk the shore · greet the family [g] · rest at the hearth [✺] to close the long road ◆', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '13px', color: '#fad080', fontStyle: 'italic',
        backgroundColor: '#10201a', padding: { x: 8, y: 3 }
      }).setOrigin(0.5).setDepth(21);

      if (global.MUSIC) global.MUSIC.playKey('bgm07');   // 'Going Home' — the closing theme

      this._buildMap();
      this.player = { x: 6, y: MAP_H - 2 };
      this._ensureSpawnClear();
      this._buildRoster();
      this._clearExitCell();   // v1.21.28: never let an NPC block the hearth
      this._buildMapTexts();
      this._buildHud();

      this.messages = [];
      this._addMessage('Rixlor comes down to the lakeshore at dusk. Smoke rises from the rubble-houses; the water is calm.');
      this._addMessage('[arrows/vi/wasd] move · [g] greet · [L] look · rest at the hearth [✺] · [Backspace] quit');
      this._redrawMap();
      this._updateHud();

      if (global.TransmissionCard) this.tCard = new global.TransmissionCard(this);
      this.input.keyboard.on('keydown', (e) => this._onKey(e));
    }

    _buildMap() {
      const g = Array.from({ length: MAP_H }, () => Array(MAP_W).fill('.'));
      // dark treeline along the very top (the lamias' edge)
      for (let x = 0; x < MAP_W; x++) { g[0][x] = '^'; g[1][x] = (x % 3 === 0) ? '^' : '.'; }
      // the lake fills the right third, with a reed fringe
      const lakeX = Math.floor(MAP_W * 0.66);
      for (let y = 2; y < MAP_H; y++) {
        for (let x = lakeX; x < MAP_W; x++) g[y][x] = '~';
        g[y][lakeX - 1] = ','; // reed fringe
        if (y % 2 === 0 && lakeX - 2 > 0) g[y][lakeX - 2] = ',';
      }
      // rubble houses on the shore (walls with a doorway)
      const house = (bx, by, bw, bh) => {
        for (let y = by; y < by + bh; y++) {
          for (let x = bx; x < bx + bw; x++) {
            if (x <= 0 || y <= 1 || x >= MAP_W - 1 || y >= MAP_H - 1) continue;
            const edge = (x === bx || x === bx + bw - 1 || y === by || y === by + bh - 1);
            if (edge && g[y][x] !== '~') g[y][x] = '#';
          }
        }
        // doorway at the bottom-center
        const dx = bx + Math.floor(bw / 2);
        if (g[by + bh - 1] && g[by + bh - 1][dx] === '#') g[by + bh - 1][dx] = '+';
      };
      house(3, 4, 5, 4);
      house(10, 5, 6, 4);
      house(4, 10, 5, 4);
      // survivor-scaled extra houses (good play = a fuller settlement)
      const extra = Math.max(0, Math.min(9, this._survivors - 3));
      if (extra >= 3) house(13, 11, 5, 4);
      if (extra >= 6) house(18, 6, 5, 4);

      // THE HEARTH — the settlement's gathering fire (the conclude tile).
      // Placed in the open center so it's always reachable.
      let hx = 12, hy = MAP_H - 3;
      while (g[hy][hx] !== '.' && hx > 1) hx--;
      g[hy][hx] = '\u273a';
      this._exitCell = { x: hx, y: hy };

      this.grid = g;
    }

    // v1.21.28: keep the hearth (exit) tile and a step around it free of
    // figures so the player can always reach it — no soft-lock.
    _clearExitCell() {
      if (!this._exitCell) return;
      const ex = this._exitCell;
      const onExit = (o) => o && o.x === ex.x && o.y === ex.y;
      const nudge = (o) => {
        for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1]]) {
          const nx = o.x + dx, ny = o.y + dy;
          if (this._pass(nx, ny) && !(nx === ex.x && ny === ex.y) &&
              !this.npcs.some(n => n !== o && n.x === nx && n.y === ny)) {
            o.x = nx; o.y = ny; return;
          }
        }
      };
      (this.npcs || []).forEach(n => { if (onExit(n)) nudge(n); });
      (this._extraFigures || []).forEach(f => { if (onExit(f)) nudge(f); });
    }

    _pass(x, y) {
      if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return false;
      const def = GLYPHS[this.grid[y] && this.grid[y][x]];
      return !!(def && def.pass);
    }

    _ensureSpawnClear() {
      const px = this.player.x, py = this.player.y;
      if (!this._pass(px, py)) this.grid[py][px] = '.';
      const dirs = [[1, 0], [-1, 0], [0, -1], [0, 1]];
      if (!dirs.some(([dx, dy]) => this._pass(px + dx, py + dy))) this.grid[py][px - 1] = '.';
    }

    _buildRoster() {
      this.npcs = [];
      // Ugarit (keeps the water) — near the reed fringe.
      const lakeX = Math.floor(MAP_W * 0.66);
      const place = (x, y) => {
        let ax = x, ay = y, guard = 0;
        while (!this._pass(ax, ay) && guard++ < 40) { ax = Math.max(1, ax - 1); if (ax <= 1) { ax = x; ay = Math.max(2, ay - 1); } }
        return { x: ax, y: ay };
      };
      const up = place(lakeX - 3, MAP_H - 5);
      this.npcs.push({ id: 'ugarit', glyph: 'U', color: '#9ad0e0', name: 'Ugarit', greeted: false,
        x: up.x, y: up.y, lines: [
          "UGARIT: 'Rixlor. Thou camest to a lake, not a grave — that is thy doing as much as ours.'",
          "UGARIT: 'I keep the water now. The mill turns at the north head; the dwarves see to the penstock. We drink, we fish, we hold.'",
          "(Ugarit clasps thy forearm, the orc way. The lake is quiet behind him.)"
        ] });
      // Nikkal (keeps the spear) — a step from Ugarit.
      const np = place(up.x - 2, up.y);
      this.npcs.push({ id: 'nikkal', glyph: 'N', color: '#e0b890', name: 'Nikkal', greeted: false,
        x: np.x, y: np.y, lines: [
          "NIKKAL: 'I am Nikkal, Ugarit's wife, and I keep the spear so he can keep the water. The brood tried the treeline twice. Twice they learned.'",
          "NIKKAL: 'Our four boys grow up knowing the dark has an edge and we are standing on it. That is enough to raise them on.'",
          "(She grounds the spear-butt and nods, soldier to soldier.)"
        ] });
      // four sons — small figures near the houses.
      this._sons = [];
      for (let k = 0; k < 4; k++) {
        const sp = place(6 + k, MAP_H - 4);
        const s = { id: 'son' + k, glyph: '\u00b7', color: '#c8b890', name: 'one of the four sons',
          x: sp.x, y: sp.y, greeted: false, son: true, lines: [
            "(A Thalosian child looks up at the orc twice his height, and — to his mother's alarm — grins.)"
          ] };
        this.npcs.push(s); this._sons.push(s);
      }
      // survivor-scaled extra figures along the shore.
      const extra = Math.max(0, Math.min(9, this._survivors - 3));
      this._extraFigures = [];
      for (let k = 0; k < extra; k++) {
        const ex = place(4 + (k * 2) % 16, MAP_H - 6 - (k % 2));
        this._extraFigures.push({ x: ex.x, y: ex.y, glyph: (k % 3 === 0 ? '\u2617' : '\u00b7'), color: '#c8b890' });
      }
      // the lamias — held at bay in the treeline (top). Stationary, non-hostile.
      this.lamias = [];
      for (let k = 0; k < 3; k++) this.lamias.push({ x: 4 + k * 9, y: 1, glyph: '\u03b6', color: '#9a5ac0' });
    }

    _buildMapTexts() {
      const cellW = TILE, cellH = TILE;
      const offsetX = (this.W - MAP_W * cellW) / 2 + cellW / 2;
      const offsetY = 88;
      this.mapTexts = [];
      for (let y = 0; y < MAP_H; y++) {
        const row = [];
        for (let x = 0; x < MAP_W; x++) {
          const t = this.add.text(offsetX + x * cellW, offsetY + y * cellH, '.', {
            fontFamily: '"Courier New", monospace', fontSize: '17px', color: '#5a4a36'
          }).setOrigin(0.5, 0).setDepth(5);
          row.push(t);
        }
        this.mapTexts.push(row);
      }
    }

    _buildHud() {
      this.hudText = this.add.text(this.W / 2, this.H - 50, '', {
        fontFamily: '"Courier New", monospace', fontSize: '13px',
        color: '#a8c0b0', align: 'center', wordWrap: { width: this.W * 0.9 }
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
      const fire = (this._phase % 2 === 0) ? '#fa9a3a' : '#ffd23f';
      const lamiaPulse = (this._phase % 2 === 0) ? '#9a5ac0' : '#7a3aa0';
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          let ch = this.grid[y][x];
          let color = (GLYPHS[ch] && GLYPHS[ch].color) || '#5a4a36';
          if (ch === '\u273a') color = fire;
          // extra survivor figures
          const ef = this._extraFigures && this._extraFigures.find(f => f.x === x && f.y === y);
          if (ef) { ch = ef.glyph; color = ef.color; }
          // lamias at the treeline
          const lm = this.lamias && this.lamias.find(l => l.x === x && l.y === y);
          if (lm) { ch = lm.glyph; color = lamiaPulse; }
          // named npcs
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
        this._addMessage('Stay a while, then.');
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
        case 'L': this._look(); return;
        case 'M': case 'm': if (global.MUSIC) global.MUSIC.shuffle(); return;
        case 'N': if (global.MUSIC) global.MUSIC.toggleMute(); return;
        case 'Escape': case 'Backspace':
          this._quitArmed = true;
          this._addMessage('Leave the lake for the title screen? Press Esc/Backspace again to confirm.');
          return;
        default: return;
      }
      if (dx === 0 && dy === 0) return;
      const nx = this.player.x + dx, ny = this.player.y + dy;
      // lamias block the treeline edge but do not attack — held at bay.
      if (this.lamias && this.lamias.some(l => l.x === nx && l.y === ny)) {
        this._addMessage('A lamia (ζ) watches from the trees — and comes no nearer. The edge holds.');
        return;
      }
      if (!this._pass(nx, ny)) {
        const c = this.grid[ny] && this.grid[ny][nx];
        if (c === '~') this._addMessage('The lake. Cold and deep and quiet. Ugarit keeps it.');
        else if (c === '^') this._addMessage('The dark treeline. Nikkal\'s spear faces it. Thou dost not go in.');
        else if (c === '#') this._addMessage('A rubble wall, stacked by hand.');
        else this._addMessage('No way through there.');
        return;
      }
      const onNpc = this.npcs.find(n => n.x === nx && n.y === ny);
      if (onNpc) { this._addMessage('Press [g] to greet ' + onNpc.name + '.'); return; }
      this.player.x = nx; this.player.y = ny;
      this._redrawMap();
      this._proximityHint();
      if (this.grid[ny][nx] === '\u273a') this._restAtHearth();
    }

    _proximityHint() {
      const near = this.npcs.find(n => !n.greeted &&
        Math.abs(n.x - this.player.x) <= 1 && Math.abs(n.y - this.player.y) <= 1);
      if (near) this._addMessage('Near: ' + near.name + ' — press [g] to greet.');
      if (this._exitCell && Math.abs(this._exitCell.x - this.player.x) <= 1 &&
          Math.abs(this._exitCell.y - this.player.y) <= 1) {
        this._addMessage('The hearth [✺] burns low. Step onto it to rest, and close the long road.');
      }
    }

    _greetNearest() {
      let best = null, bd = 99;
      for (const n of this.npcs) {
        const d = Math.abs(n.x - this.player.x) + Math.abs(n.y - this.player.y);
        if (d < bd) { bd = d; best = n; }
      }
      if (!best || bd > 2) { this._addMessage('No-one is near. Walk closer.'); return; }
      if (best.greeted) { this._addMessage(best.name + ' has already spoken with thee.'); return; }
      if (this.tCard) this.tCard.show({ speaker: 'bargrivyek', lines: best.lines });
      best.greeted = true;
      this._greetedCount += 1;
      if (best.son) this._addMessage('The child runs back to the others, delighted and unharmed.');
      else this._addMessage(best.name + ' has spoken with thee. The hearth [✺] waits when thou art ready.');
      this._redrawMap();
    }

    _look() {
      const px = this.player.x, py = this.player.y;
      const dirOf = (x, y) => {
        const dx = x - px, dy = y - py;
        if (dx === 0 && dy === 0) return 'here';
        const ns = dy < 0 ? 'N' : (dy > 0 ? 'S' : '');
        const ew = dx < 0 ? 'W' : (dx > 0 ? 'E' : '');
        return (ns + ew) + ' ' + Math.max(Math.abs(dx), Math.abs(dy));
      };
      const bits = [];
      const ug = this.npcs.find(n => n.id === 'ugarit');
      const ni = this.npcs.find(n => n.id === 'nikkal');
      if (ug) bits.push('Ugarit (' + dirOf(ug.x, ug.y) + ')');
      if (ni) bits.push('Nikkal (' + dirOf(ni.x, ni.y) + ')');
      bits.push('the four sons (' + dirOf(this._sons[0].x, this._sons[0].y) + ')');
      if (this.lamias && this.lamias[0]) bits.push('lamias at the treeline (' + dirOf(this.lamias[0].x, this.lamias[0].y) + ')');
      if (this._exitCell) bits.push('the hearth (' + dirOf(this._exitCell.x, this._exitCell.y) + ')');
      this._addMessage('Thou seest: ' + bits.join(' · ') + '. (L to look again)');
    }

    _restAtHearth() {
      if (this._concluding) return;
      this._concluding = true;
      const survN = this._survivors || 3;
      const tally = (survN <= 3)
        ? 'Of all Rixlor led, only the named few reached the lake — but the line held.'
        : 'Of all Rixlor led, ' + survN + ' reached the lake alive — every one a house-fire lit on this shore.';
      this._addMessage('Rixlor sits at the hearth. The fire is small and steady. So it stands, to this day.');
      this._addMessage(tally);
      // a closing card via the transmission overlay, then the epilogue.
      const lines = (global.thalos_lakemem_lore || []).slice(0, 4).concat([
        "(Rixlor stays the night by the lake. In the morning the mill is turning and the children are at the water. The dark keeps its distance.)"
      ]);
      const go = () => {
        this.cameras.main.fade(1400, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          const data = Object.assign({}, this._nextSceneData || {});
          if (this.playerState) data.playerState = this.playerState;
          if (this.branch) data.branch = this.branch;
          this.scene.start(this._nextScene, data);
        });
      };
      if (this.tCard) { try { this.tCard.show({ speaker: 'bargrivyek', lines: lines, onClose: go }); return; } catch (e) {} }
      this.time.delayedCall(2600, go);
    }
  }

  global.LakeMemScene = LakeMemScene;
})(window);
