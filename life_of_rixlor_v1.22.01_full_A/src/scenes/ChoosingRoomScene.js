/* ChoosingRoomScene.js — Life of Rixlor v0.8
 *
 * The structural climax. After Battle of the Lava, Supreme Bashar Rixlor is
 * brought to a room with two doorways. Ghaur stands at the right doorway.
 * Takālu stands at the left, in the waking world for the first time.
 *
 * Bonus Challenge #3 (Make Your Choice) — the player chooses with LEFT or
 * RIGHT arrow. The choice cannot be undone. Music: bgm06 plays in full.
 *
 * The two outcomes route to different epilogue framings (both go to the
 * Tower epilogue, but with different Whetstone valences applied).
 */

(function (global) {
  'use strict';

  class ChoosingRoomScene extends Phaser.Scene {
    constructor() { super({ key: 'ChoosingRoomScene' }); }

    init(data) {
      this.playerState = (data && data.playerState) || null;
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      // Background — dim chamber
      this.add.rectangle(W/2, H/2, W, H, 0x0a0805).setDepth(0);
      // Floor — radial gloom
      const floor = this.add.graphics().setDepth(1);
      floor.fillStyle(0x1a0e08, 0.85);
      floor.fillRect(W*0.05, H*0.55, W*0.9, H*0.4);

      // The two doorways — left (Takālu) and right (Ghaur)
      const leftX = W * 0.25, rightX = W * 0.75, doorY = H * 0.55;
      const doorH = H * 0.25, doorW = 110;
      this.leftDoor = this.add.rectangle(leftX, doorY, doorW, doorH, 0x0e1a1c)
        .setStrokeStyle(2, 0x88c8c0, 0.9).setDepth(3);
      this.rightDoor = this.add.rectangle(rightX, doorY, doorW, doorH, 0x1a140e)
        .setStrokeStyle(2, 0xb8893c, 0.9).setDepth(3);

      // Door labels
      this.add.text(leftX, doorY - doorH/2 - 18, 'TAKĀLU', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '24px', color: '#88c8c0', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(rightX, doorY - doorH/2 - 18, 'GHAUR', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '24px', color: '#b8893c', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);

      // Figures in the doorways — drawn as glyphs
      this.takaluGlyph = this.add.text(leftX, doorY + doorH/2 - 24, '✦', {
        fontFamily: '"Courier New", monospace', fontSize: '36px',
        color: '#88c8c0'
      }).setOrigin(0.5).setDepth(4);
      this.tweens.add({ targets: this.takaluGlyph, alpha: { from: 1, to: 0.5 },
        duration: 1800, yoyo: true, repeat: -1 });

      this.ghaurGlyph = this.add.text(rightX, doorY + doorH/2 - 24, '⚔', {
        fontFamily: '"Courier New", monospace', fontSize: '36px',
        color: '#b8893c'
      }).setOrigin(0.5).setDepth(4);
      this.tweens.add({ targets: this.ghaurGlyph, scale: { from: 1, to: 1.08 },
        duration: 1100, yoyo: true, repeat: -1 });

      // Title
      this.add.text(W/2, 60, 'THE CHOOSING ROOM', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '38px', color: '#b8893c', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);

      this.add.text(W/2, 100, 'Bonus Challenge #3 — Make Your Choice', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '13px', color: '#6a5a44', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);

      // Lower prompt
      this.prompt = this.add.text(W/2, H * 0.90,
        '— press ← to choose Takālu      |      press → to choose Ghaur —', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '17px', color: '#d8c9a7', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.tweens.add({ targets: this.prompt, alpha: { from: 1, to: 0.5 },
        duration: 1400, yoyo: true, repeat: -1 });

      // Music — bgm06
      global.MUSIC.playKey('bgm06');

      // Sequence: Bargrivyek speaks → marrow aside → Ghaur speaks → Takālu speaks → silence → choice
      this.tCard = new TransmissionCard(this);
      this._sequenceStep = 0;
      this._advanceSequence();

      this.input.keyboard.on('keydown', (e) => this._onKey(e));
    }

    _advanceSequence() {
      const steps = [
        { speaker: 'bargrivyek', lines: global.BARGRIVYEK_TRANSMISSIONS.choosing_room },
        { speaker: 'bargrivyek', lines: global.BARGRIVYEK_TRANSMISSIONS.choosing_marrow_aside },
        { speaker: 'takalu', lines: global.TAKALU_LINES.choosing_ghaur },
        { speaker: 'takalu', lines: global.TAKALU_LINES.choosing_takalu_speaks },
        { speaker: 'takalu', lines: global.TAKALU_LINES.choosing_takalu_silence },
      ];
      if (this._sequenceStep >= steps.length) {
        this.choiceUnlocked = true;
        this.prompt.setColor('#d8c9a7');
        return;
      }
      const s = steps[this._sequenceStep++];
      this.time.delayedCall(this._sequenceStep === 1 ? 800 : 400, () => {
        this.tCard.show({
          speaker: s.speaker,
          lines: s.lines,
          onClose: () => this._advanceSequence()
        });
      });
    }

    _onKey(e) {
      if (this.tCard && this.tCard.active) return;
      if (!this.choiceUnlocked) {
        // Allow skipping the lead-in if the player insists, but mark them
        this.choiceUnlocked = true;
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'h') {
        this._chooseTakalu();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'l') {
        this._chooseGhaur();
      } else if (e.key === 'M' || e.key === 'm') {
        global.MUSIC.shuffle();
      } else if (e.key === 'Escape' || e.key === 'Backspace') {
        this._returnToSplash();
      }
    }

    _chooseGhaur() {
      this.choiceUnlocked = false;
      // Engrave Takālu on Whetstone (lost to court)
      global.WHETSTONE.engraved.push({
        name: 'Takālu',
        when: Date.now(),
        by_player: true,
        valence: 'lost-to-court'
      });
      // Tween Takālu glyph to fade
      this.tweens.add({ targets: this.takaluGlyph, alpha: 0, scale: 0.4,
                       duration: 1400 });
      this.tweens.add({ targets: this.ghaurGlyph, scale: 1.5,
                       duration: 1400 });
      this.tCard.show({
        speaker: 'bargrivyek',
        lines: global.BARGRIVYEK_TRANSMISSIONS.choosing_ghaur_chosen,
        onClose: () => this._goToEpilogue('ghaur')
      });
    }

    _chooseTakalu() {
      this.choiceUnlocked = false;
      global.WHETSTONE.engraved.push({
        name: 'Decanus Ghaur Ironbond',
        when: Date.now(),
        by_player: true,
        valence: 'sent-to-lamp-below'
      });
      this.tweens.add({ targets: this.ghaurGlyph, alpha: 0, scale: 0.4,
                       duration: 1400 });
      this.tweens.add({ targets: this.takaluGlyph, scale: 1.5,
                       duration: 1400 });
      this.tCard.show({
        speaker: 'bargrivyek',
        lines: global.BARGRIVYEK_TRANSMISSIONS.choosing_takalu_chosen,
        onClose: () => this._goToEpilogue('takalu')
      });
    }

    _goToEpilogue(branch) {
      // v0.8.8: both branches now route through GoingHomeScene first,
      // which dramatizes the Supreme-Bashar-promoted-then-purged moment.
      // After GoingHome's shuttle escape, control passes to EpilogueScene
      // (the Tower of Gr'Valdh capstone), which now reads as the
      // post-return tower-guardian acceptance rather than direct succession.
      this.cameras.main.fade(1400, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        // v0.8.20: the post-Takālu intrigue interlude now sits between the
        // Choosing and the GoingHome extraction.
        this.scene.start('InterludeScene', {
          interludeId: 'post_takalu',
          branch,
          playerState: this.playerState
        });
      });
    }

    _returnToSplash() {
      this.cameras.main.fade(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('SplashScene');
      });
    }
  }

  global.ChoosingRoomScene = ChoosingRoomScene;
})(window);
