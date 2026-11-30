/* SquadSelectScene.js — Life of Rixlor v1.1
 *
 * Feature #15: the explicit four-of-eight squad choice. Rixlor (F1) is
 * locked in as the Hewer-line commander; the player picks THREE of the
 * remaining SEVEN orcish archetypes to fight beside him for the rest of the
 * campaign. The choice is stored on RIXLOR.chosenSquad and read by every
 * subsequent BattleScene.
 *
 * Shown once, after the pre_takalu interlude, before the Choosing Room —
 * the "graduation" moment the design calls for. If a party is already
 * chosen (e.g. on a reload), it pre-selects it and lets the player confirm
 * or re-pick.
 */

(function (global) {
  'use strict';

  class SquadSelectScene extends Phaser.Scene {
    constructor() { super({ key: 'SquadSelectScene' }); }

    init(data) {
      this.branch = (data && data.branch) || null;
      this.playerState = (data && data.playerState) || null;
      this.nextScene = (data && data.nextScene) || 'ChoosingRoomScene';
    }

    create() {
      const W = this.cameras.main.width, H = this.cameras.main.height;
      this.W = W; this.H = H;
      this.cameras.main.fadeIn(500, 0, 0, 0);
      this.add.rectangle(W/2, H/2, W, H, 0x0d0c10).setDepth(0);

      if (global.MUSIC) global.MUSIC.playKey('bgm05');

      this.add.text(W/2, 40, 'CHOOSE THY WAR-LINE', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '30px', color: '#b8893c', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(10);
      this.add.text(W/2, 74,
        'Rixlor leads. Choose THREE to stand beside him. [↑/↓] move · [Space] toggle · [Enter] confirm', {
        fontFamily: '"Courier New", monospace', fontSize: '13px', color: '#88c8c0'
      }).setOrigin(0.5).setDepth(10);

      // The seven choosable archetypes (Rixlor's Hewer line is F1, locked).
      this.order = (global.SquadRoster ? global.SquadRoster.ORDER : []).filter(id => id !== 'hewer');
      // Pre-select from a prior choice, else default trio.
      const prior = (global.RIXLOR && global.RIXLOR.chosenSquad) || ['spearsworn','skirmisher','drumbearer'];
      this.selected = {};
      prior.forEach(id => { this.selected[id] = true; });
      this.cursor = 0;

      // Rixlor (locked) header line.
      this.add.text(W * 0.12, 108, '✦ Rixlor — Hewer-line commander (always with thee)', {
        fontFamily: '"Courier New", monospace', fontSize: '13px', color: '#e8c878'
      }).setDepth(10);

      this.rows = [];
      let y = 140;
      this.order.forEach((id, i) => {
        const a = global.SquadRoster.archetype(id);
        const t = this.add.text(W * 0.12, y, '', {
          fontFamily: '"Courier New", monospace', fontSize: '14px',
          color: '#cfc7b8', wordWrap: { width: W * 0.78 }
        }).setDepth(10);
        this.rows.push({ id, a, text: t, y });
        y += 50;
      });

      this.footer = this.add.text(W/2, H - 30, '', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '15px', color: '#88c8c0', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(10);

      this._render();
      this.input.keyboard.on('keydown', (e) => this._onKey(e));
    }

    _count() { return Object.keys(this.selected).filter(k => this.selected[k]).length; }

    _render() {
      this.rows.forEach((row, i) => {
        const on = !!this.selected[row.id];
        const cur = (i === this.cursor);
        const box = on ? '[✓]' : '[ ]';
        const a = row.a;
        const head = (cur ? '▶ ' : '  ') + box + ' ' + a.name +
          '   (' + a.role + ' · hp' + a.hp + ' atk' + a.atk + ' def' + a.def + ')';
        row.text.setText(head + '\n      ' + a.blurb);
        row.text.setColor(cur ? '#ffe8a0' : (on ? '#a0d0b0' : '#8a8276'));
      });
      const n = this._count();
      this.footer.setText(n === 3
        ? 'Three chosen. [Enter] to seal thy war-line.'
        : 'Choose ' + (3 - n) + ' more.   (' + n + '/3)');
    }

    _onKey(e) {
      if (e.key === 'ArrowUp' || e.key === 'k' || e.key === 'w') {
        this.cursor = (this.cursor + this.rows.length - 1) % this.rows.length; this._render();
      } else if (e.key === 'ArrowDown' || e.key === 'j' || e.key === 's') {
        this.cursor = (this.cursor + 1) % this.rows.length; this._render();
      } else if (e.key === ' ') {
        const id = this.order[this.cursor];
        if (this.selected[id]) { delete this.selected[id]; }
        else if (this._count() < 3) { this.selected[id] = true; }
        if (global.SFX) global.SFX.click && global.SFX.click();
        this._render();
      } else if (e.key === 'Enter') {
        if (this._count() !== 3) {
          this.footer.setText('Choose exactly three before sealing the line.');
          return;
        }
        const chosen = this.order.filter(id => this.selected[id]);
        if (global.RIXLOR) global.RIXLOR.chosenSquad = chosen;
        if (global.SFX) global.SFX.whetstone && global.SFX.whetstone();
        this.cameras.main.fade(700, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          const data = {};
          if (this.branch) data.branch = this.branch;
          if (this.playerState) data.playerState = this.playerState;
          this.scene.start(this.nextScene, data);
        });
      } else if (e.key === 'Escape' || e.key === 'Backspace') {
        this.cameras.main.fade(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('SplashScene'));
      }
    }
  }

  global.SquadSelectScene = SquadSelectScene;
})(window);
