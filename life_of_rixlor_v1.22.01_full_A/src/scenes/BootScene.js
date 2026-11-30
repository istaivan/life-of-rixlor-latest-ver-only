/* BootScene.js — Life of Rixlor v0.7
 *
 * Preloads the 8 Rixlor OST tracks (audio) and 8 chapter-card art images,
 * then hands off to SplashScene. Shows a CP437-flavored loading bar.
 */

(function (global) {
  'use strict';

  class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }

    preload() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;

      // Loading visuals
      this.add.text(W/2, H/2 - 60, 'LIFE OF RIXLOR', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '38px',
        color: '#b8893c',
        fontStyle: 'italic',
        align: 'center'
      }).setOrigin(0.5);

      this.add.text(W/2, H/2 - 22, '— a half-orc descends —', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '14px',
        color: '#6a5a44',
        fontStyle: 'italic'
      }).setOrigin(0.5);

      const barW = 420, barH = 6;
      const barX = (W - barW) / 2, barY = H/2 + 20;
      this.add.rectangle(barX + barW/2, barY, barW + 4, barH + 4, 0x000000)
        .setStrokeStyle(1, 0xb8893c);
      const fillBar = this.add.rectangle(barX, barY, 0, barH, 0xb8893c)
        .setOrigin(0, 0.5);

      const status = this.add.text(W/2, barY + 22, '', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '12px',
        color: '#8a7a64',
        fontStyle: 'italic'
      }).setOrigin(0.5);

      this.load.on('progress', (p) => {
        fillBar.width = barW * p;
      });
      this.load.on('fileprogress', (f) => {
        status.setText('loading: ' + f.key);
      });
      this.load.on('complete', () => {
        status.setText('ready.');
      });

      // ─── Audio (the 8 OST tracks) ─────────────────────────────────────
      // Phaser preloads here, but MusicManager uses raw <audio> elements
      // to maintain cross-scene continuity. We load these in Phaser anyway
      // for the cache to warm the browser's audio decoder.
      this.load.audio('bgm00', 'assets/music/bgm00_intro.mp3');
      this.load.audio('bgm01', 'assets/music/bgm01_meeting_takalu.mp3');
      this.load.audio('bgm02', 'assets/music/bgm02_rains.mp3');
      this.load.audio('bgm03', 'assets/music/bgm03_lava.mp3');
      this.load.audio('bgm04', 'assets/music/bgm04_water.mp3');
      this.load.audio('bgm05', 'assets/music/bgm05_martial_ladder.mp3');
      this.load.audio('bgm06', 'assets/music/bgm06_demigods.mp3');
      this.load.audio('bgm07', 'assets/music/bgm07_going_home.mp3');

      // ─── Track-card art ───────────────────────────────────────────────
      this.load.image('art00', 'assets/art/art00_intro.jpg');
      this.load.image('art01', 'assets/art/art01_meeting_takalu.jpg');
      this.load.image('art02', 'assets/art/art02_rains.jpg');
      this.load.image('art03', 'assets/art/art03_lava.jpg');
      this.load.image('art04', 'assets/art/art04_water.jpg');
      this.load.image('art05', 'assets/art/art05_martial_ladder.jpg');
      this.load.image('art06', 'assets/art/art06_demigods.jpg');
      this.load.image('art07', 'assets/art/art07_going_home.jpg');
      // v1.21.33: tactical-insert battle backdrops (rotated so the long
      // axis is horizontal, to fill the wide battle grid).
      this.load.image('battlemap_rains', 'assets/art/battlemap_rains.jpg');
      this.load.image('battlemap_lava',  'assets/art/battlemap_lava.jpg');
      this.load.image('battlemap_glass',    'assets/art/battlemap_glass.jpg');
      this.load.image('battlemap_hollow',   'assets/art/battlemap_hollow.jpg');
      this.load.image('battlemap_cinder',   'assets/art/battlemap_cinder.jpg');
      this.load.image('battlemap_lastdoor', 'assets/art/battlemap_lastdoor.jpg');
    }

    create() {
      // Initialize the global singleton services
      global.MUSIC = new MusicManager();
      global.SAVE  = new SaveSystem();
      global.WHETSTONE = new Whetstone();
      // v0.8.19: the persistent cross-genre character core. One Rixlor,
      // many genres; renown earned anywhere promotes him everywhere.
      global.RIXLOR = new RixlorEntity();
      // v1.14: the persistent coin purse. Every shop/transmission/
      // bribery uses this singleton (MONEY.pay, MONEY.gain, ...).
      // Start with a small stipend so the player has something to
      // spend at the first elf-merchant if they hit one.
      global.MONEY = new MoneyManager();
      global.MONEY.gain({ gp: 2, sp: 5 });   // "Hewer's first wages"

      // Brief delay so the "ready" text registers, then splash
      this.time.delayedCall(420, () => {
        this.scene.start('SplashScene');
      });
    }
  }

  global.BootScene = BootScene;
})(window);
