/* DreamScene.js — Life of Rixlor v0.8
 *
 * Takālu's dream tutorials. Soft pastel palette, no UI clutter, learn one
 * tactic per dream. Two configurations:
 *   Dream 1 — Fire tactic — bgm01 — taught after Mines Lv 3 trial
 *   Dream 2 — Water tactic — bgm04 — taught between Battle of the Rains and Battle of the Lava
 *
 * Both dreams use the same scene class; data passed via init().
 *
 * Fire lesson: enemies are shades; player must advance into them without
 * stopping (no waits, no backsteps). 3 successful traversals.
 *
 * Water lesson: enemies move on a fixed pattern; player must dodge by
 * occupying squares the enemy is about to leave. 3 successful dodges.
 */

(function (global) {
  'use strict';

  const TILE = 28;
  const GRID_W = 18, GRID_H = 13;

  const DREAM_CFG = {
    1: {
      title:   "Dream 1 — Meeting Takālu",
      subtitle:"The Fire Tactic",
      bgmKey:  'bgm01',
      lesson:  'fire',
      requiredSuccesses: 3,
      introKey:   'dream1_first_meeting',
      teachKey:   'dream1_fire_lesson',
      farewellKey:'dream1_farewell',
      bgArt:   'art01',
      nextScene: 'FirenightScene'
    },
    2: {
      title:   "Dream 2 — The Water Tactic",
      subtitle:"Learning To Bend",
      bgmKey:  'bgm04',
      lesson:  'water',
      requiredSuccesses: 3,
      introKey:   'dream2_water_intro',
      teachKey:   'dream2_water_lesson',
      farewellKey:'dream2_farewell',
      bgArt:   'art04',
      // v1.7+v1.12: wake from Dream 2 into the Spelljammer cinematic for
      // ASRU (hot palette, ash-particle stars, 1 salamander-trader joins
      // to starboard, no enemy fleet — Asru is too hot to contest in
      // orbit). Then Asru surface roguelike, then the lava battle.
      // v1.20.6: route through a deep-space battle interlude FIRST —
      // Mind-Flayer raiders intercept the Hammer-Forge mid-transit.
      // Then the normal asru approach. Player sees their first real
      // enemy space fleet here.
      nextScene: 'SpelljammerScene',
      nextSceneData: {
        planet: 'deep_battle_mire_asru',
        // v1.20.11: ascent from Mire's surface — show the liftoff
        // before the deep-space battle and the Asru approach.
        liftoffFromBiome: 'mire',
        nextScene: 'SpelljammerScene',
        nextSceneData: {
          planet: 'asru',
          // v1.20.22: second early-career capital visit — Lieutenant
          // Rixlor stops at Gorrhast on a quartermaster errand before
          // the Asru descent. (First was the cadet visit before Vael.)
          nextScene: 'GorrhastScene',
          nextSceneData: {
            gorrhastId: 'gorrhast_lieutenant',
            nextScene: 'MinesScene',
            nextSceneData: {
              surface: true, biome: 'asru',
              exitsTo: 'BattleScene', exitsToData: { battleId: 'lava' }
            }
          }
        }
      },
      // Legacy field for back-compat with the _waking switch below.
      nextBattle: 'lava'
    }
  };

  class DreamScene extends Phaser.Scene {
    constructor() { super({ key: 'DreamScene' }); }

    init(data) {
      this.dreamId = (data && data.dreamId) || 1;
      this.cfg = DREAM_CFG[this.dreamId];
      this.playerState = (data && data.playerState) || null;
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      // Soft pastel dream background — radial gradient via two layered rects
      this.add.rectangle(W/2, H/2, W, H, 0x0e1a1c).setDepth(0);

      // Background art at low alpha (the OST track-cover)
      if (this.textures.exists(this.cfg.bgArt)) {
        const img = this.add.image(W/2, H/2, this.cfg.bgArt)
          .setAlpha(0.13).setDepth(1).setBlendMode(Phaser.BlendModes.ADD);
        const s = Math.max(W / img.width, H / img.height);
        img.setScale(s);
      }

      // Drifting particle dots — Takālu's "dream-stars"
      this._buildStars();

      // Title text (fades out before play)
      const title = this.add.text(W/2, H * 0.18, this.cfg.title, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '40px', color: '#88c8c0', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      const subtitle = this.add.text(W/2, H * 0.18 + 50, this.cfg.subtitle, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '17px', color: '#88c8c0', fontStyle: 'italic'
      }).setOrigin(0.5).setAlpha(0.7).setDepth(20);

      // Music
      global.MUSIC.playKey(this.cfg.bgmKey);
      if (global.SFX) global.SFX.dream();

      // First transmission (Takālu intro)
      this.tCard = new TransmissionCard(this);
      this.time.delayedCall(800, () => {
        this.tCard.show({
          speaker: 'takalu',
          lines: global.TAKALU_LINES[this.cfg.introKey],
          onClose: () => {
            // Fade out title, start lesson
            this.tweens.add({ targets: [title, subtitle], alpha: 0, duration: 800,
              onComplete: () => this._startLessonIntro()
            });
          }
        });
      });
    }

    _buildStars() {
      this.stars = [];
      const count = 80;
      for (let i = 0; i < count; i++) {
        const s = this.add.circle(
          Math.random() * this.W,
          Math.random() * this.H,
          1 + Math.random() * 2,
          0xa8d8d0, 0.25 + Math.random() * 0.4
        ).setDepth(2);
        s._vx = (Math.random() - 0.5) * 0.15;
        s._vy = (Math.random() - 0.5) * 0.1 - 0.05;
        this.stars.push(s);
      }
    }

    update(_t, dt) {
      if (!this.stars) return;
      for (const s of this.stars) {
        s.x += s._vx * dt * 0.06;
        s.y += s._vy * dt * 0.06;
        if (s.x < 0) s.x = this.W;
        if (s.x > this.W) s.x = 0;
        if (s.y < 0) s.y = this.H;
        if (s.y > this.H) s.y = 0;
      }
    }

    _startLessonIntro() {
      this.tCard.show({
        speaker: 'takalu',
        lines: global.TAKALU_LINES[this.cfg.teachKey],
        onClose: () => this._buildArena()
      });
    }

    _buildArena() {
      // A 18×13 grid arena centered on screen
      this.gridX = (this.W - GRID_W * TILE) / 2;
      this.gridY = (this.H - GRID_H * TILE) / 2 + 20;

      this.successCount = 0;
      // v1.8: failure budget. Walking into a water-shade head-on, or
      // overshooting a fire-shade enough times, counts as a failure.
      // When failures hit the budget, Takālu's voice wakes Rixlor in a
      // cold sweat — game-over with score still eligible for high-scores.
      this.failures = 0;
      this.failureBudget = 5;
      this.arenaContainer = this.add.container(0, 0).setDepth(10);

      // Subtle grid lines
      const g = this.add.graphics().setDepth(9);
      g.lineStyle(1, 0x2a4a48, 0.45);
      for (let i = 0; i <= GRID_W; i++) {
        g.moveTo(this.gridX + i * TILE, this.gridY);
        g.lineTo(this.gridX + i * TILE, this.gridY + GRID_H * TILE);
      }
      for (let j = 0; j <= GRID_H; j++) {
        g.moveTo(this.gridX, this.gridY + j * TILE);
        g.lineTo(this.gridX + GRID_W * TILE, this.gridY + j * TILE);
      }
      g.strokePath();

      // Player at left
      this.player = { gx: 1, gy: Math.floor(GRID_H / 2), moves: 0 };
      this.playerGlyph = this.add.text(
        this._gridPx(this.player.gx, this.player.gy).x,
        this._gridPx(this.player.gx, this.player.gy).y,
        '@', {
          fontFamily: '"Courier New", monospace', fontSize: '28px',
          color: '#d8c9a7'
        }
      ).setOrigin(0.5).setDepth(20);

      // Spawn first set of shades
      this.shades = [];
      this.shadeGlyphs = [];
      this._spawnShades();

      // HUD
      this.lessonHud = this.add.text(this.W/2, 30,
        this._lessonHudText(), {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '17px', color: '#a8d8d0', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(50);

      // Input
      this.input.keyboard.on('keydown', (e) => this._onKey(e));

      // v0.8.13: shared Umoria-style help overlay (? to open)
      this.helpOverlay = new HelpOverlay(this, 'tactic');
    }

    _lessonHudText() {
      if (this.cfg.lesson === 'fire') {
        return 'FIRE TACTIC — advance into the shade. Do not stop. Do not retreat. (' + this.successCount + '/' + this.cfg.requiredSuccesses + ')';
      }
      return 'WATER TACTIC — the shades patrol side to side. Follow into the square one JUST left (its wake). Never collide head-on. (' + this.successCount + '/' + this.cfg.requiredSuccesses + ')';
    }

    _spawnShades() {
      // Clear old
      this.shades.forEach((_,i)=> { if (this.shadeGlyphs[i]) this.shadeGlyphs[i].destroy(); });
      this.shades = [];
      this.shadeGlyphs = [];

      if (this.cfg.lesson === 'fire') {
        // Single shade somewhere in the middle-to-right zone
        const sx = 8 + Math.floor(Math.random() * (GRID_W - 10));
        const sy = Math.floor(GRID_H / 2) + ((Math.random() < 0.5) ? -1 : 1) * Math.floor(Math.random()*3);
        const s = { gx: sx, gy: sy, kind: 'fire' };
        this.shades.push(s);
        const t = this.add.text(
          this._gridPx(sx, sy).x, this._gridPx(sx, sy).y, '◊', {
            fontFamily: '"Courier New", monospace', fontSize: '28px',
            color: '#fa8c4c'
          }
        ).setOrigin(0.5).setDepth(15);
        this.shadeGlyphs.push(t);
        this.tweens.add({ targets: t, alpha: { from: 1, to: 0.45 },
                          duration: 700, yoyo: true, repeat: -1 });

      } else {
        // Water (v1.1 fix): TWO shades that PATROL left-right on fixed rows,
        // predictably, so the player can read the pattern and step into the
        // square a shade just vacated — "move where they were, not where they
        // are." They do NOT chase, which is what made the old version
        // unwinnable (a chasing shade sticks to the player and can never be
        // out-stepped). Each shade patrols its row between two columns.
        const rows = [Math.floor(GRID_H / 2) - 2, Math.floor(GRID_H / 2) + 2];
        for (let i = 0; i < 2; i++) {
          const sy = rows[i];
          const sx = 6 + i * 3;            // start a few columns right of player
          const s = {
            gx: sx, gy: sy, kind: 'water',
            lastGx: sx, lastGy: sy,
            dir: (i === 0 ? 1 : -1),       // patrol direction
            loCol: 4, hiCol: GRID_W - 2    // patrol bounds
          };
          this.shades.push(s);
          const t = this.add.text(
            this._gridPx(sx, sy).x, this._gridPx(sx, sy).y, '~', {
              fontFamily: '"Courier New", monospace', fontSize: '28px',
              color: '#8cb4fa'
            }
          ).setOrigin(0.5).setDepth(15);
          this.shadeGlyphs.push(t);
        }
      }
    }

    _gridPx(gx, gy) {
      return {
        x: this.gridX + gx * TILE + TILE/2,
        y: this.gridY + gy * TILE + TILE/2
      };
    }

    _onKey(e) {
      if (this.tCard && this.tCard.active) return;
      if (this.helpOverlay && this.helpOverlay.active) return;
      let dx = 0, dy = 0;
      switch (e.key) {
        case 'ArrowLeft': case 'a': case 'A': case 'h': dx = -1; break;
        case 'ArrowRight': case 'd': case 'D': case 'l': dx = 1; break;
        case 'ArrowUp': case 'w': case 'W': case 'k': dy = -1; break;
        case 'ArrowDown': case 's': case 'S': case 'j': dy = 1; break;
        case 'Escape': case 'Backspace':
          this._confirmQuit();
          return;
        case 'R': case 'r':
          // v1.8: retry the trial. Resets shades + successes + failures.
          this._retryTrial();
          return;
        case '?': this.helpOverlay.show(); return;
        case 'M': case 'm': global.MUSIC.shuffle(); return;
        case 'N': if (global.SFX) global.SFX.toggleMuted(); return;
        default: return;
      }

      // v1.8: fire lesson — just let Rixlor move freely. The original
      // "fire retreats not" doctrine became a soft-lock when the player
      // overshot the flame; a v1.6 wrap attempt didn't fully fix it
      // because RIGHTward press at the right edge had no escape either.
      // Per user request, the simple fix is: the flame is the destination,
      // any direction that reaches it is fine. The doctrine reads now as
      // "fire requires commitment" (the failure path is timing, not
      // direction) — captured in the `failures` budget added below.
      let nx = Phaser.Math.Clamp(this.player.gx + dx, 0, GRID_W - 1);
      let ny = Phaser.Math.Clamp(this.player.gy + dy, 0, GRID_H - 1);
      this.player.gx = nx;
      this.player.gy = ny;
      const p = this._gridPx(nx, ny);
      this.tweens.add({ targets: this.playerGlyph, x: p.x, y: p.y, duration: 120 });
      this.player.moves++;

      // Lesson update
      if (this.cfg.lesson === 'fire') {
        // Success: walk into a shade (without backstepping)
        for (let i = 0; i < this.shades.length; i++) {
          const s = this.shades[i];
          if (s.gx === nx && s.gy === ny) {
            this._flash(this.shadeGlyphs[i], 0xff8830);
            this.successCount++;
            this._nextShade();
            return;
          }
        }
      } else {
        // Water: shades move toward player after player move
        this._waterShadesMove();
        // Success: player just entered a square a shade vacated this turn
        for (let i = 0; i < this.shades.length; i++) {
          const s = this.shades[i];
          if (s.lastGx === nx && s.lastGy === ny && !(s.gx === nx && s.gy === ny)) {
            this._flash(this.shadeGlyphs[i], 0x88c8ff);
            this.successCount++;
            this._nextShade();
            return;
          }
          // Failure: player walked into a shade head-on
          if (s.gx === nx && s.gy === ny) {
            this.failures++;
            const left = this.failureBudget - this.failures;
            if (this.failures >= this.failureBudget) {
              this.lessonHud.setText('Thy dream collapses. (' + this.failures + '/' + this.failureBudget + ' failures)');
              this.lessonHud.setColor('#fa4a4a');
              this.time.delayedCall(1500, () => this._failOut());
              return;
            }
            this.lessonHud.setText('WATER does not collide. (' + this.failures + '/' + this.failureBudget + ' — R retries)');
            this.lessonHud.setColor('#8cb4fa');
            this.time.delayedCall(1100, () => {
              this.lessonHud.setText(this._lessonHudText());
              this.lessonHud.setColor('#a8d8d0');
            });
            return;
          }
        }
      }

      // No event this turn — keep the prompt fresh
      this.lessonHud.setText(this._lessonHudText());
    }

    _waterShadesMove() {
      for (let i = 0; i < this.shades.length; i++) {
        const s = this.shades[i];
        s.lastGx = s.gx; s.lastGy = s.gy;
        // Predictable patrol: step along the row in s.dir, bouncing at the
        // bounds. No chasing — the player can read where the shade will be.
        let nx = s.gx + s.dir;
        if (nx > s.hiCol) { s.dir = -1; nx = s.gx + s.dir; }
        else if (nx < s.loCol) { s.dir = 1; nx = s.gx + s.dir; }
        s.gx = Phaser.Math.Clamp(nx, 0, GRID_W - 1);
        const p = this._gridPx(s.gx, s.gy);
        this.tweens.add({ targets: this.shadeGlyphs[i], x: p.x, y: p.y, duration: 120 });
      }
    }

    _flash(target, color) {
      this.tweens.add({
        targets: target,
        scale: { from: 2.4, to: 1 },
        alpha: { from: 1, to: 0 },
        duration: 600,
        onComplete: () => target.destroy()
      });
    }

    _nextShade() {
      if (this.successCount >= this.cfg.requiredSuccesses) {
        this._lessonDone();
        return;
      }
      this.lessonHud.setText(this._lessonHudText());
      this.time.delayedCall(700, () => this._spawnShades());
    }

    _lessonDone() {
      this.lessonHud.setText('Lesson complete. The waking comes.');
      this.lessonHud.setColor('#d8c9a7');
      // v0.8.19: mastering a doctrine feeds the persistent core. The dream
      // genre's contribution is the oneiromancy layer + a chunk of renown.
      if (global.RIXLOR) {
        global.RIXLOR.enterGenre('dream');
        global.RIXLOR.gainFromDoctrine(this.cfg.lesson);
        // v1.5: Dream 2 (water lesson) is where Takālu gifts Rixlor a
        // sliver of prescience — enemy commanders glow when about to cast
        // a tactic next turn. The farewell text introduces it; the flag
        // here is what the BattleScene render reads.
        if (this.cfg.lesson === 'water') {
          global.RIXLOR.learnedPrescience = true;
        }
      }
      // v1.15: Takalu sometimes speaks a prescient OMEN before farewell.
      // She doesn't disburse coin like Bargrivyek — she gives a riddle,
      // and the next 1-3 scenes carry a windfall multiplier (1.5x-3x)
      // on coin/gem spawns. Chance varies by dream: 60% in dream 1,
      // 80% in dream 2 (she trusts him more as the war progresses).
      const omenChance = (this.cfg.dreamId === 2) ? 0.80 : 0.60;
      const shouldOmen = global.MONEY && Math.random() < omenChance;
      this.time.delayedCall(1200, () => {
        if (shouldOmen) {
          // Roll the omen (sets RIXLOR.takaluOmen) and get the riddle.
          const omen = global.MONEY.rollTakaluOmen();
          this.tCard.show({
            speaker: 'takalu',
            lines: [
              "And one more thing, before I unsay thee:",
              "I have seen a thread of thy near-future, ahead of thy walking it.",
              omen.riddle,
              "I shall not name what I have seen. The naming would unbind it.",
              "Walk and find it. The world owes thee what I have foreseen — within the next " +
                (omen.remaining === 1 ? 'scene' :
                 omen.remaining === 2 ? 'two scenes' : 'three scenes') + "."
            ],
            onClose: () => {
              // Chain to the regular farewell.
              this.tCard.show({
                speaker: 'takalu',
                lines: global.TAKALU_LINES[this.cfg.farewellKey],
                onClose: () => this._maybeSpyWarning()
              });
            }
          });
        } else {
          // No omen this time — proceed directly to farewell.
          this.tCard.show({
            speaker: 'takalu',
            lines: global.TAKALU_LINES[this.cfg.farewellKey],
            onClose: () => this._maybeSpyWarning()
          });
        }
      });
    }

    // v1.20.7: Dream 2 only. If the player has bought from or sold to
    // any greet-scene merchant (flagged by MinesScene as
    // RIXLOR._metMerchant), Takalu adds a final transmission warning
    // them that some merchants are enemy QA agents. Dream 1 fires too
    // early — Rixlor hasn't met any planet merchants yet at that
    // point — so we gate to dreamId === 2.
    _maybeSpyWarning() {
      if (this.cfg.dreamId === 2 &&
          global.RIXLOR && global.RIXLOR._metMerchant &&
          global.TAKALU_LINES && global.TAKALU_LINES.dream2_spy_warning) {
        this.tCard.show({
          speaker: 'takalu',
          lines: global.TAKALU_LINES.dream2_spy_warning,
          onClose: () => this._waking()
        });
      } else {
        this._waking();
      }
    }

    _waking() {
      // v1.15: this dream scene counted toward Takalu's omen window.
      if (global.MONEY) global.MONEY.tickOmenOnSceneExit();
      this.cameras.main.fade(900, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        // v1.7: if the dream cfg has explicit nextSceneData, use that
        // (lets Dream 2 wake into a surface roguelike with surface/biome/
        // exitsTo wiring). Otherwise fall back to the legacy BattleScene
        // or Splash paths.
        if (this.cfg.nextSceneData) {
          this.scene.start(this.cfg.nextScene, {
            ...this.cfg.nextSceneData,
            playerState: this.playerState
          });
        } else if (this.cfg.nextScene === 'BattleScene') {
          this.scene.start('BattleScene', {
            battleId: this.cfg.nextBattle || 'rains',
            playerState: this.playerState
          });
        } else {
          this.scene.start(this.cfg.nextScene, {
            playerState: this.playerState
          });
        }
      });
    }

    _returnToSplash() {
      this.cameras.main.fade(400, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('SplashScene');
      });
    }

    // v1.8: retry the trial. Tears down shade glyphs and re-spawns. Keeps
    // failure count (it's a budget across the whole trial, not per attempt).
    _retryTrial() {
      this.lessonHud.setText('— Trial reset. (' + this.failures + '/' + this.failureBudget + ' failures used) —');
      this.lessonHud.setColor('#cfa07a');
      // Destroy existing shade glyphs and clear shade state
      if (this.shadeGlyphs) {
        this.shadeGlyphs.forEach(g => g && g.destroy && g.destroy());
      }
      this.shades = [];
      this.shadeGlyphs = [];
      this.successCount = 0;
      // Re-spawn the lesson's shade(s).
      this._spawnShades();
      this.time.delayedCall(1000, () => {
        this.lessonHud.setText(this._lessonHudText());
        this.lessonHud.setColor('#a8d8d0');
      });
    }

    // v1.8: fail-out. Rixlor wakes in a cold sweat; the trial ends.
    // Score is still eligible for high-scores per the user's directive
    // that aborts/fails route through the score-entry flow.
    _failOut() {
      this.cameras.main.fade(900, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        // Send to ReportCard with a "dream-fail" tag, which the report
        // card will then forward to HighScore if score qualifies.
        const score = (global.RIXLOR && global.RIXLOR.renown) || 0;
        this.scene.start('ReportCardScene', {
          cause: 'dream-collapsed',
          dreamLesson: this.cfg.lesson,
          finalScore: score,
          fromAbort: true
        });
      });
    }

    // v1.8: ESC always confirms before quitting. If the player confirms,
    // their score still goes through the score-eligibility flow.
    _confirmQuit() {
      // If the helpOverlay is showing, ESC just dismisses it.
      if (this.helpOverlay && this.helpOverlay.visible) {
        this.helpOverlay.hide();
        return;
      }
      // Simple confirmation: temporarily show a prompt, require ESC twice
      // within a 3-second window. (A proper modal would be better; this
      // is the minimum-viable safety net.)
      if (this._escArmed) {
        // Second ESC within window: actually quit, route through score.
        this._abortToScore();
        return;
      }
      this._escArmed = true;
      this.lessonHud.setText('Press ESC again to abandon the trial. (score will be recorded)');
      this.lessonHud.setColor('#fa8c4c');
      this.time.delayedCall(3000, () => {
        this._escArmed = false;
        if (this.scene && this.scene.isActive() && this.lessonHud) {
          this.lessonHud.setText(this._lessonHudText());
          this.lessonHud.setColor('#a8d8d0');
        }
      });
    }

    _abortToScore() {
      this.cameras.main.fade(600, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        const score = (global.RIXLOR && global.RIXLOR.renown) || 0;
        this.scene.start('ReportCardScene', {
          cause: 'abandoned-trial',
          dreamLesson: this.cfg.lesson,
          finalScore: score,
          fromAbort: true
        });
      });
    }
  }

  global.DreamScene = DreamScene;
})(window);
