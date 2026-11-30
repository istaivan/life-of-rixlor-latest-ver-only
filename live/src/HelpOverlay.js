/* HelpOverlay.js — Life of Rixlor v0.8.13
 *
 * A shared Umoria/Moria/Angband-style command-reference overlay.
 * Instantiated by each roguelike scene. Pressing `?` opens it;
 * pressing any key closes it. The overlay is drawn at a depth above
 * everything else (9000+).
 *
 * The overlay knows three command tables:
 *   - 'mines'       — full warrior/explorer vocabulary (MinesScene)
 *   - 'tactic'      — Fire/Water/etc. lesson scenes (DreamScene)
 *   - 'firenight'   — social-infiltration vocabulary (FirenightScene)
 *   - 'battle'      — squad-tactical vocabulary (BattleScene)
 *   - 'chase'       — minimal movement vocabulary (GoingHomeScene)
 *
 * Scenes pass `kind` at construction; if no kind is given, a generic
 * combined reference is used.
 */

(function (global) {
  'use strict';

  const COMMAND_TABLES = {
    mines: {
      title: 'COMMAND REFERENCE — Mines',
      sections: [
        ['Movement', [
          ['h j k l',         'west, south, north, east'],
          ['↑ ↓ ← →',          'same as above (arrow keys)'],
          ['y u b n',          'NW, NE, SW, SE diagonals'],
          ['.  or  space',     'wait one turn'],
          ['bump into enemy',  'attack in melee'],
        ]],
        ['Items',   [
          ['g  or  ,',         'pick up item under thee'],
          ['i',                'show inventory (drops from top-center)'],
          ['e',                'show equipment (wielded / worn / amulet)'],
          ['E',                'eat (from inventory or corpse here)'],
          ['q',                'quaff a potion / flask'],
          ['r',                'read a scroll'],
          ['w',                'wear / wield a weapon OR armor'],
          ['T',                'take off worn armor or wielded weapon'],
          ['t',                'throw an item (prompts for direction)'],
          ['a',                'aim/zap a wand at nearest foe in sight'],
          ['f',                'fire / load missile (bow + arrow flow)'],
          ['P / R',            'put on / remove a ring'],
          ['A',                'apply (light) a torch — see farther'],
          ['L',                'look around (what is in sight)'],
          ['x',                'examine a held item (its lore)'],
          ['#',                'pray to Bargrivyek (answered only in dire need)'],
        ]],
        ['Doors & Search', [
          ['o + dir',          'open door in direction'],
          ['c + dir',          'close door in direction'],
          ['s',                'search adjacent cells for hidden doors/traps'],
        ]],
        ['World', [
          ['>',                'descend stairs'],
          ['F5',               'quick-save (autosave slot)'],
          ['S',                'named save (type a slot name)'],
          ['Esc',              'quit to title'],
        ]],
        ['Status & Symbols', [
          ['rest with  .',     'Rixlor heals slowly over time (about 1 HP / 12 turns)'],
          ['poison',           'kobold blades & foul meat poison thee; cure it fast'],
          ['!  potion',        'quaff with q  (red = heal, clear = antivenin)'],
          [',  herb/food',     'eat with E  (green = wound-herb, yellow = bitterroot)'],
          ['?  scroll',        'read with r (reveal-map or one-time ward)'],
          [')  [  weapon/armor','wear/wield with w, take off with T'],
          ['=  ring',          'put on with P, remove with R (passive boon)'],
          ['-  wand',          'aim with a (ranged; limited charges)'],
          ['~  torch',         'light with A (wider sight in the deep)'],
          ['"  amulet',        'the family clan-charm; keep it — it speeds healing'],
        ]],
        ['Meta',  [
          ['?',                'show this help'],
          ['M',                'shuffle music'],
          ['N',                'toggle SFX'],
        ]],
      ],
      footer: '— press any key to dismiss —'
    },
    firenight: {
      title: 'COMMAND REFERENCE — Firenight',
      sections: [
        ['Movement', [
          ['h j k l / arrows', 'move through the gathering'],
          ['y u b n',          'diagonals'],
        ]],
        ['Social', [
          ['e + dir',          'engrave on the Whetstone with chisel'],
          ['Space',            'listen (advance dialogue)'],
        ]],
        ['Meta', [
          ['?',                'show this help'],
          ['Esc',              'leave the gathering'],
          ['M  /  N',          'shuffle music / toggle SFX'],
        ]],
      ],
      footer: '— press any key to dismiss —'
    },
    tactic: {
      title: 'COMMAND REFERENCE — Dream Lesson',
      sections: [
        ['Movement', [
          ['h j k l / arrows', 'move'],
          ['y u b n',          'diagonals'],
        ]],
        ['Tactics', [
          ['F',                'invoke Fire doctrine (advance)'],
          ['W',                'invoke Water doctrine (flow)'],
          ['Space',            'continue narration'],
        ]],
        ['Meta', [
          ['?',                'show this help'],
          ['Esc',              'wake from the dream'],
          ['M  /  N',          'shuffle music / toggle SFX'],
        ]],
      ],
      footer: '— press any key to dismiss —'
    },
    battle: {
      title: 'COMMAND REFERENCE — Battle',
      sections: [
        ['Selection & Movement', [
          ['Click squad',      'select that squad'],
          ['Click tile',       'move selected squad'],
          ['Click enemy',      'attack selected squad → enemy'],
        ]],
        ['Doctrine', [
          ['F',                'declare Fire stance (this squad)'],
          ['W',                'declare Water stance (this squad)'],
        ]],
        ['Actions', [
          ['T',                'tactics menu (then 1-9 to cast)'],
          ['J',                'skirmisher/pet leap behind the line (jumped foes may counter at 75% — worse late)'],
          ['H',                'hinge-key taunt — challenge enemy commander to single combat (when worn)'],
          ['I',                'issue supplies from Rixlor\'s pack (surplus healing is auto-used on the wounded each turn)'],
          ['Z',                'zap a handed-out wand (ranged bolt)'],
          ['q  /  r',          'quaff a potion / read a scroll'],
          ['O',                'open the Lake-Mem sluice (finale only)'],
        ]],
        ['Attacks per round', [
          ['(capped)',         'each unit gets a set number of attacks'],
          ['beasts',           'pets strike several times (rare ones most)'],
          ['rank',             'Rixlor\'s renown raises his line\'s cap'],
        ]],
        ['Quartermaster', [
          ['(auto)',           'spare worn-gear in thy pack is lent to the'],
          ['',                 'line at the start, returned to thee after'],
          ['I → wands',        'a stock of wands = repeated ranged bolts'],
        ]],
        ['Flow', [
          ['E',                'end turn (enemy moves)'],
        ]],
        ['Meta', [
          ['?',                'show this help'],
          ['Esc',              'forfeit and retreat'],
          ['M  /  N',          'shuffle music / toggle SFX'],
        ]],
      ],
      footer: '— press any key to dismiss —'
    },
    chase: {
      title: 'COMMAND REFERENCE — Going Home',
      sections: [
        ['Movement', [
          ['h j k l / arrows', 'move through corridors'],
          ['y u b n',          'diagonals'],
        ]],
        ['Goal', [
          ['Reach  >',         'the shuttle bay glyph'],
          ['Avoid  ◆',         'the assassin diamond formation'],
        ]],
        ['Meta', [
          ['?',                'show this help'],
          ['Esc',              'abandon (returns to title)'],
          ['M  /  N',          'shuffle music / toggle SFX'],
        ]],
      ],
      footer: '— press any key to dismiss —'
    }
  };

  class HelpOverlay {
    constructor(scene, kind) {
      this.scene = scene;
      this.kind = kind || 'mines';
      this.active = false;
      this.layer = null;
    }

    show() {
      if (this.active) return;
      const W = this.scene.cameras.main.width;
      const H = this.scene.cameras.main.height;
      const table = COMMAND_TABLES[this.kind] || COMMAND_TABLES.mines;

      this.layer = this.scene.add.container(0, 0).setDepth(9000);

      // Backdrop — dark with subtle parchment-ring tint
      const backdrop = this.scene.add.rectangle(W/2, H/2, W, H, 0x000000, 0.86)
        .setDepth(9000);
      this.layer.add(backdrop);

      // Card frame
      const cardW = Math.min(720, W - 80);
      const cardH = Math.min(560, H - 80);
      const cardX = W/2;
      const cardY = H/2;
      const card = this.scene.add.rectangle(cardX, cardY, cardW, cardH, 0x14110d, 1)
        .setStrokeStyle(2, 0xb8893c, 1).setDepth(9001);
      this.layer.add(card);

      // Title (NOT scrolled)
      const titleText = this.scene.add.text(cardX, cardY - cardH/2 + 26,
        table.title, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '22px', color: '#b8893c', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(9002);
      this.layer.add(titleText);

      // v1.8: scroll container for body content. The title and footer
      // stay fixed; everything else lives in this container which is
      // pannable via PgUp/PgDn/arrows/wheel. A visible scrollbar on the
      // right edge shows position.
      const bodyTop    = cardY - cardH/2 + 56;
      const bodyBottom = cardY + cardH/2 - 32;
      const bodyHeight = bodyBottom - bodyTop;
      // The container itself has no clipping in stock Phaser containers;
      // we have to mask it. Use a Geom.Rectangle mask.
      const scrollContainer = this.scene.add.container(0, 0).setDepth(9002);
      this.layer.add(scrollContainer);
      // Build the mask AFTER positioning so the maskGfx is at the right
      // place. The mask is a Geom rectangle drawn into a Graphics object.
      const maskGfx = this.scene.make.graphics({ x: 0, y: 0, add: false });
      maskGfx.fillStyle(0xffffff);
      maskGfx.fillRect(cardX - cardW/2 + 4, bodyTop, cardW - 30, bodyHeight);
      const mask = maskGfx.createGeometryMask();
      scrollContainer.setMask(mask);

      // Sections rendered as two-column lists inside the scroll container.
      let yCursor = bodyTop;     // absolute Y of first row at scroll=0
      const leftX = cardX - cardW/2 + 32;
      const colKey = leftX + 12;
      const colDesc = leftX + 152;
      for (const [sectionName, rows] of table.sections) {
        const sectionH = this.scene.add.text(leftX, yCursor,
          '— ' + sectionName + ' —', {
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '14px', color: '#88c8c0', fontStyle: 'italic'
          }).setDepth(9002);
        scrollContainer.add(sectionH);
        yCursor += 22;
        for (const [key, desc] of rows) {
          const keyTxt = this.scene.add.text(colKey, yCursor, key, {
            fontFamily: '"Courier New", monospace',
            fontSize: '12px', color: '#d8c9a7'
          }).setDepth(9002);
          const descTxt = this.scene.add.text(colDesc, yCursor, desc, {
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '12px', color: '#a89878', fontStyle: 'italic',
            wordWrap: { width: cardW - 200 }
          }).setDepth(9002);
          scrollContainer.add(keyTxt);
          scrollContainer.add(descTxt);
          yCursor += 17;
        }
        yCursor += 6;
      }
      // Total content height for scroll bounds.
      const contentBottomY = yCursor;
      const overscroll = Math.max(0, contentBottomY - bodyBottom);
      // Scroll state on the container itself.
      this._scrollY = 0;
      this._maxScrollY = overscroll;

      // Scrollbar track and thumb (drawn outside the masked area).
      const sbX = cardX + cardW/2 - 18;
      const trackH = bodyHeight;
      const track = this.scene.add.rectangle(sbX, bodyTop + trackH/2, 6, trackH, 0x2a2218, 1)
        .setDepth(9003);
      this.layer.add(track);
      // Thumb size proportional to visible vs content; minimum 24 px.
      const thumbH = overscroll > 0
        ? Math.max(24, trackH * (bodyHeight / contentBottomY))
        : trackH;
      const thumb = this.scene.add.rectangle(sbX, bodyTop + thumbH/2, 6, thumbH, 0xb8893c, 1)
        .setDepth(9004);
      this.layer.add(thumb);

      // Update function for scroll → container offset + thumb position.
      const applyScroll = () => {
        scrollContainer.y = -this._scrollY;
        if (overscroll > 0) {
          const t = this._scrollY / this._maxScrollY;
          thumb.y = bodyTop + thumbH/2 + t * (trackH - thumbH);
        }
      };

      // Footer (NOT scrolled)
      const footer = this.scene.add.text(cardX, cardY + cardH/2 - 18,
        table.footer + (overscroll > 0 ? '   ·   ↑/↓ PgUp/PgDn scroll' : ''), {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '12px', color: '#6a5a44', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(9002);
      this.layer.add(footer);

      this.active = true;

      // Install scroll + dismiss handlers. Arrows/PgUp/PgDn scroll;
      // ESC or non-arrow keys dismiss. Mouse wheel also scrolls.
      const STEP = 24;
      const PAGE = bodyHeight - 48;
      this._dismissHandler = (e) => {
        const k = e.key;
        if (k === 'ArrowDown' || k === 'j') {
          this._scrollY = Math.min(this._maxScrollY, this._scrollY + STEP);
          applyScroll();
          this._rearmDismiss();
          return;
        }
        if (k === 'ArrowUp' || k === 'k') {
          this._scrollY = Math.max(0, this._scrollY - STEP);
          applyScroll();
          this._rearmDismiss();
          return;
        }
        if (k === 'PageDown' || k === ' ') {
          this._scrollY = Math.min(this._maxScrollY, this._scrollY + PAGE);
          applyScroll();
          this._rearmDismiss();
          return;
        }
        if (k === 'PageUp') {
          this._scrollY = Math.max(0, this._scrollY - PAGE);
          applyScroll();
          this._rearmDismiss();
          return;
        }
        if (k === 'Home') {
          this._scrollY = 0;
          applyScroll();
          this._rearmDismiss();
          return;
        }
        if (k === 'End') {
          this._scrollY = this._maxScrollY;
          applyScroll();
          this._rearmDismiss();
          return;
        }
        // Anything else dismisses.
        e.stopImmediatePropagation && e.stopImmediatePropagation();
        this.hide();
      };
      this._rearmDismiss = () => {
        if (this.active && this.scene && this.scene.input && this.scene.input.keyboard) {
          this.scene.input.keyboard.once('keydown', this._dismissHandler);
        }
      };
      // Mouse wheel scroll
      this._wheelHandler = (pointer, gameObjs, dx, dy) => {
        if (!this.active) return;
        this._scrollY = Math.max(0, Math.min(this._maxScrollY, this._scrollY + dy));
        applyScroll();
      };
      this.scene.input.on('wheel', this._wheelHandler);
      // Defer one frame so the keypress that opened this doesn't immediately close it.
      this.scene.time.delayedCall(50, () => { this._rearmDismiss(); });
    }

    hide() {
      if (!this.active) return;
      if (this._wheelHandler && this.scene && this.scene.input) {
        try { this.scene.input.off('wheel', this._wheelHandler); } catch (e) {}
        this._wheelHandler = null;
      }
      if (this.layer) {
        try { this.layer.destroy(); } catch (e) {}
        this.layer = null;
      }
      this.active = false;
    }
  }

  global.HelpOverlay = HelpOverlay;
})(window);
