/* EpilogueScene.js — Life of Rixlor v0.8
 *
 * Tower of Gr'Valdh epilogue. Branch-specific framing (ghaur or takalu).
 * Music: bgm07 — Going Home. Final Whetstone scroll. v0.6 capstone line.
 */

(function (global) {
  'use strict';

  class EpilogueScene extends Phaser.Scene {
    constructor() { super({ key: 'EpilogueScene' }); }

    init(data) {
      this.branch = (data && data.branch) || 'ghaur';
      this.siegeWon = !!(data && data.siegeWon);  // v0.8.21: returning from Act V
      this.thalosWon = !!(data && data.thalosWon);  // v1.20.18: returning from Act VI
      this.courtDone = !!(data && data.courtDone); // v0.8.24: after the Ash Court
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      // Background — predawn
      this.add.rectangle(W/2, H/2, W, H, 0x0e1216).setDepth(0);

      // Background art — bgm07 cover
      if (this.textures.exists('art07')) {
        const img = this.add.image(W/2, H/2, 'art07')
          .setAlpha(0.18).setDepth(1);
        const s = Math.max(W / img.width, H / img.height);
        img.setScale(s);
      }
      this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.40).setDepth(2);

      // Music — bgm07 Going Home
      global.MUSIC.playKey('bgm07');

      // Title
      this.add.text(W/2, H * 0.10, 'EPILOGUE', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '32px', color: '#b8893c', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);
      this.add.text(W/2, H * 0.10 + 38, 'The Tower of Gr\'Valdh', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '20px', color: '#88c8c0', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(20);

      // Compose epilogue text per branch
      const bodyLines = this._composeEpilogue();

      this.bodyText = this.add.text(W/2, H * 0.32, '', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '17px', color: '#d8c9a7', lineSpacing: 8,
        align: 'center', wordWrap: { width: W * 0.7 }
      }).setOrigin(0.5, 0).setDepth(20);

      // Stream the body text
      this.streamText = bodyLines.join('\n\n');
      this.streamIdx = 0;
      this.streamTimer = this.time.addEvent({
        delay: 32, loop: true,
        callback: () => {
          if (this.streamIdx >= this.streamText.length) {
            this.streamTimer.remove(false);
            this._showWhetstoneReveal();
            return;
          }
          this.streamIdx++;
          this.bodyText.setText(this.streamText.slice(0, this.streamIdx));
        }
      });

      this.input.keyboard.on('keydown', (e) => this._onKey(e));
    }

    _composeEpilogue() {
      const lines = [];

      // v0.8.24: if we are returning from the Ash Court's silent inquiry,
      // open the final epilogue with the verdict's after-tone before the
      // ordinary tower coda.
      if (this.courtDone && global.WHETSTONE && global.WHETSTONE.courtVerdict) {
        const v = global.WHETSTONE.courtVerdict;
        if (v === 'high') {
          lines.push("The Ash Court is behind thee now. The names thou carried spoke for thee, and the Five were satisfied — which few of the Five have ever been.");
        } else if (v === 'heavy') {
          lines.push("The Ash Court is behind thee now. The ledger weighed heavy, and the Five did not soften it — but thou hadst hidden no name, and that honesty was the whole of the mercy.");
        } else {
          lines.push("The Ash Court is behind thee now. The ledger weighed true and mixed, as a true ledger must, and the Five respected the honesty of it more than any innocence.");
        }
        lines.push("");
        if (global.WHETSTONE.courtVirtue) {
          lines.push("The word the Five kept for thee was " + global.WHETSTONE.courtVirtue + ".");
          lines.push("");
        }
      }

      if (this.thalosWon) {
        // v1.21.29: TRUE END. Old Thalos has fallen; the player has just
        // walked Lake Mem. The old tower-assignment coda would be both a
        // repeat and a contradiction (one cannot still 'guard' a ruin).
        if (this.branch === 'ghaur') {
          lines.push("Ghaur Ironbond held the southern well to the last — as he had held thy right hand since the third deep of the Mines.");
        } else {
          lines.push("Ghaur Ironbond held the Lamp Below to the last; word of it came south on the wind, the way his name always did.");
        }
        lines.push("Old Thalos is a ruin now, and the lamia-brood walks its broken corners. The four posts are kept only in the telling.");
        lines.push("But the line did not all die. Down at Lake Mem the remnant raised rough houses on the shore — Ugarit at the water, Nikkal at the spear — and the dark keeps its distance still.");
        lines.push("");
        lines.push("Bargrivyek's court speaks of thee now in the past tense: one who walked all ten planes and spent them at the last door of the war.");
      } else if (this.siegeWon) {
        // v1.21.29: after the FEINT. The siege held, but the Hollow Empress
        // was never in it — the true blow at Old Thalos is still to fall.
        if (this.branch === 'ghaur') {
          lines.push("Decanus Ghaur Ironbond stands at thy right hand, as he has since the third deep of the Mines. The southern oath is taken.");
        } else {
          lines.push("Takālu walks at thy side in the waking world now; Ghaur Ironbond keeps the Lamp Below, far down.");
        }
        lines.push("The siege held — but the Hollow Empress was never in it. The blow at Old Thalos is still to fall, and the road to it is short.");
        lines.push("");
        lines.push("The wells hum beneath the tower. The court watches to see what thou wilt spend, and upon whom.");
      } else if (this.branch === 'ghaur') {
        lines.push("Decanus Ghaur Ironbond stands at thy right hand, as he has stood since the third deep of the Mines.");
        lines.push("Together thou take the south-tower oath. Together thou guard the southern well of Old Thalos.");
        lines.push("Takālu walks now in Bargrivyek's court, in whatever capacity the god requires.");
        lines.push("Thou shalt not see her again, in this life, or in the dreams of this life.");
        lines.push("");
        lines.push("Time passeth. The wells hum beneath the tower. The four corner-guardians hold their posts.");
        lines.push("Bargrivyek's court speaks of thee as one who walked all ten planes and chose the southern well.");
        lines.push("");
        lines.push("The court does not yet know that this was Takālu's design.");
      } else {
        lines.push("Takālu walks at thy side, in the waking world now. She is smaller than she seemed.");
        lines.push("Ghaur Ironbond stands corner-guard at the Lamp Below, in the planes far down.");
        lines.push("Once a year his name passeth to thee on the wind, where the Kjeldari readers walk south.");
        lines.push("Once a year thou rememberest he was thy first follower, from the deep dark.");
        lines.push("");
        lines.push("Time passeth. The wells hum beneath the tower. The four corner-guardians hold their posts.");
        lines.push("Bargrivyek's court speaks of thee as one who walked all ten planes and chose the southern well.");
        lines.push("");
        lines.push("The court does not yet know that this was Takālu's design.");
      }

      // v0.8.19: the "all at once" payoff. Everything Rixlor became across
      // every genre — the Mines body, the dream doctrines, the Total-War
      // command, the Firenight standing, the chase nerve — is read here at
      // once, as the Tower of Gr'Valdh assignment that bridges into Act V.
      if (global.RIXLOR) {
        const R = global.RIXLOR;
        const fin = R.eliteEffect('finale');
        lines.push("");
        lines.push("— — —");
        lines.push("They name thee " + R.rankName() + ", " + fin.label + ".");
        const earned = [];
        if (R.layers.oneiromancy.doctrinesMastered > 0)
          earned.push(R.layers.oneiromancy.doctrinesMastered + " dream-doctrine(s) mastered");
        if (R.layers.kensai.battlesWon > 0)
          earned.push(R.layers.kensai.battlesWon + " field(s) won, command " + R.layers.kensai.command);
        if (R.layers.courtcraft.namesEngraved > 0)
          earned.push(R.layers.courtcraft.namesEngraved + " name(s) engraved in kindness");
        if (R.layers.flight.escapes > 0)
          earned.push("the long flight home survived");
        if (earned.length) {
          lines.push("All of it is one ledger now: " + earned.join("; ") + ".");
        }
        lines.push("Renown " + R.renown + ". The southern well does not care for renown. It will, soon enough.");
        if (R.isElite()) {
          lines.push("(When the dead come south, the Kensai-of-the-deep will be needed all at once.)");
        }
      }
      return lines;
    }

    _showWhetstoneReveal() {
      const W = this.W, H = this.H;
      this.time.delayedCall(1200, () => {
        // Whetstone scroll header
        const head = this.add.text(W/2, H * 0.78,
          '— THE WHETSTONE BEARS THESE NAMES —', {
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '16px', color: '#b8893c', fontStyle: 'italic'
          }).setOrigin(0.5).setDepth(30);

        // Pick 6 names to display, with Mehet always included. v0.8.23:
        // after the siege, prefer her RESOLVED engraving (the chosen mark)
        // over the original 'mystery' one, so the stone shows the verdict.
        const all = global.WHETSTONE.engraved.slice();
        let mehet;
        if (this.siegeWon && global.WHETSTONE.mehetValence) {
          mehet = all.slice().reverse().find(e =>
            e.name && e.name.indexOf('Mehet') >= 0 && e.valence === global.WHETSTONE.mehetValence)
            || all.find(e => e.name && e.name.indexOf('Mehet') >= 0);
        } else {
          mehet = all.find(e => e.name && e.name.indexOf('Mehet') >= 0);
        }
        const others = all.filter(e => !mehet || e !== mehet);
        others.sort(() => Math.random() - 0.5);
        const picks = (mehet ? [mehet] : []).concat(others.slice(0, 5));

        let y = H * 0.78 + 22;
        for (const p of picks) {
          const colorMap = {
            'mystery':      '#88c8c0',
            'kindness':     '#a0d8a0',
            'tragic-collaborator': '#c8b86a',
            'traitor':      '#c85a4a',
            'killed':       '#aa5a5a',
            'lost-to-court':'#88c8c0',
            'sent-to-lamp-below':'#fa8c4c',
            'witnessed':    '#a89878'
          };
          const c = colorMap[p.valence] || '#a89878';
          // v0.8.23: annotate Mehet's resolved mark inline.
          let label = p.name;
          if (this.siegeWon && p === mehet && global.WHETSTONE.mehetValence) {
            const markName = { 'kindness': 'in kindness',
                               'tragic-collaborator': 'as she truly was',
                               'traitor': 'as traitor' }[global.WHETSTONE.mehetValence] || '';
            if (markName) label = p.name + '  — marked ' + markName;
          }
          const t = this.add.text(W/2, y, label, {
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: '14px', color: c, fontStyle: 'italic'
          }).setOrigin(0.5).setDepth(30).setAlpha(0);
          this.tweens.add({ targets: t, alpha: 1, duration: 600 });
          y += 17;
        }

        // Final prompt
        this.time.delayedCall(2200, () => {
          // v0.8.21: on the first arrival (not yet having fought the siege),
          // offer Act V. After the siege, just return to the title.
          // v1.20.18: after the Tower of Gr'Valdh siege, ALSO offer
          // Act VI — the Old Thalos siege against Midgaard. User
          // reported: "i got back to Jord and the tower of Gr'Valdh
          // didnt have an exit taking me to the Old Thalos siege and
          // battle with Midgaard yet."
          let promptText;
          if (this.siegeWon && !this.thalosWon) {
            promptText = '— [O]: Act VI, the Old Thalos siege   ·   SPACE: return to the title   ·   [V]: kneel at the shrine —';
          } else if (this.thalosWon) {
            promptText = '— Old Thalos has fallen. The Reckoner records all. Press SPACE to return to the title —';
          } else {
            promptText = '— press SPACE: return to title   ·   [S]: Act V, the Siege   ·   [V]: kneel at the shrine of cooperation —';
          }
          this.finalPrompt = this.add.text(W/2, H - 30, promptText, {
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: '14px', color: '#88c8c0', fontStyle: 'italic',
              align: 'center', wordWrap: { width: W * 0.9 }
            }).setOrigin(0.5).setDepth(30);
          this.tweens.add({ targets: this.finalPrompt, alpha: { from: 1, to: 0.4 },
            duration: 1200, yoyo: true, repeat: -1 });
        });
      });
    }

    // v1.1 (#19): the shrine of cooperation. Convert the most recent
    // player-marked valence to a kinder/harsher one. Limited to 2 uses/run.
    _openShrine() {
      if (this._shrineOpen) return;
      if (this._shrineUses === undefined) this._shrineUses = 0;
      const W = this.W, H = this.H;
      if (this._shrineUses >= 2) {
        this._flash('The shrine has given thee all the grace it will. (2/2 used.)');
        return;
      }
      // Find the most recent player-engraved, convertible name.
      const eng = (global.WHETSTONE && global.WHETSTONE.engraved) || [];
      this._shrineTarget = eng.slice().reverse().find(e =>
        e.by_player && ['killed', 'traitor', 'kindness', 'tragic-collaborator'].indexOf(e.valence) >= 0);
      if (!this._shrineTarget) { this._flash('Thou hast marked no name the shrine can soften.'); return; }
      this._shrineOpen = true;
      const t = this._shrineTarget;
      this._shrineObjs = [];
      const bg = this.add.rectangle(W/2, H/2, W*0.7, 200, 0x0a0c10, 0.95)
        .setStrokeStyle(2, 0xb8893c).setDepth(60);
      const head = this.add.text(W/2, H/2 - 74,
        'SHRINE OF COOPERATION   (' + this._shrineUses + '/2 used)', {
          fontFamily: '"Courier New", monospace', fontSize: '14px', color: '#e8c878'
        }).setOrigin(0.5).setDepth(61);
      const body = this.add.text(W/2, H/2 - 30,
        'Re-mark "' + t.name + '"  (now: ' + t.valence + ')\n' +
        '[1] kindness   [2] the truth between   [3] traitor   [Esc] leave it', {
          fontFamily: '"Cormorant Garamond", Georgia, serif', fontSize: '15px',
          color: '#cfc7b8', align: 'center', fontStyle: 'italic', wordWrap: { width: W*0.62 }
        }).setOrigin(0.5).setDepth(61);
      this._shrineObjs.push(bg, head, body);
    }

    _closeShrine() {
      this._shrineOpen = false;
      if (this._shrineObjs) { this._shrineObjs.forEach(o => { try { o.destroy(); } catch(e){} }); this._shrineObjs = null; }
    }

    _shrineKey(e) {
      const map = { '1': 'kindness', '2': 'tragic-collaborator', '3': 'traitor' };
      if (e.key === 'Backspace' || e.key === 'Escape') { this._closeShrine(); return; }
      const v = map[e.key];
      if (!v) return;
      if (this._shrineTarget) {
        this._shrineTarget.valence = v;
        // Keep the special Mehet pointer in sync if applicable.
        if (global.WHETSTONE && this._shrineTarget.name &&
            this._shrineTarget.name.indexOf('Mehet') >= 0) {
          global.WHETSTONE.mehetValence = v;
        }
        this._shrineUses = (this._shrineUses || 0) + 1;
        if (global.SFX) global.SFX.whetstone && global.SFX.whetstone();
      }
      this._closeShrine();
      this._flash('The shrine accepts thy penance. The mark is re-cut.');
    }

    _flash(msg) {
      const W = this.W, H = this.H;
      const t = this.add.text(W/2, H - 56, msg, {
        fontFamily: '"Cormorant Garamond", Georgia, serif', fontSize: '14px',
        color: '#88c8c0', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(40);
      this.tweens.add({ targets: t, alpha: { from: 1, to: 0 }, duration: 2600,
        onComplete: () => { try { t.destroy(); } catch(e){} } });
    }

    _onKey(e) {
      // v1.1 (#19): the shrine of cooperation — convert one Whetstone
      // valence to another. First pass only, limited uses.
      if (!this.siegeWon && (e.key === 'v' || e.key === 'V')) {
        this._openShrine();
        return;
      }
      if (this._shrineOpen) { this._shrineKey(e); return; }
      // v0.8.21: press S to enter Act V — the siege — but only on the first
      // arrival (not after returning from a won siege).
      // v1.20.4: route through a brief jord_return Spelljammer cinematic
      // before the siege. The first departure from Jord was the
      // jord_first ascent (Caladan-leaving). The siege approach is its
      // emotional inverse — Rixlor returning, fewer ships, gravity
      // pulling rather than releasing him.
      if (!this.siegeWon && (e.key === 's' || e.key === 'S')) {
        this.cameras.main.fade(900, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          // v1.21.0: Rixlor has ALREADY come back to the Bargrivyek
          // capital (the GoingHome file-cabinet + death-squad shuttle
          // escape) and ridden the gamma-class shuttle down to the Tower
          // of Gr'Valdh (the jord_return landing cutscene that precedes
          // this epilogue). So [S] no longer flies to Jord a second
          // time — it continues straight into the Gr'Valdh / Ozomalk
          // meeting, then journey → council → siege. This enforces the
          // canon order: capital intrigues + file cabinet + shuttle
          // escape ALWAYS precede any arrival at Gr'Valdh.
          this.scene.start('InterludeScene', {
            interludeId: 'pre_siege_gr_valdh',
            branch: this.branch,
            playerState: { score: 5000 }
          });
        });
        return;
      }
      // v1.20.18: [O] launches Act VI — the Old Thalos siege. Only
      // offered AFTER siegeWon (Tower of Gr'Valdh victory) and before
      // thalosWon (haven't already done Act VI).
      if (this.siegeWon && !this.thalosWon && (e.key === 'o' || e.key === 'O')) {
        this.cameras.main.fade(900, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('BattleScene', {
            battleId: 'thalos',
            branch: this.branch,
            playerState: { score: 10000 }
          });
        });
        return;
      }
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape' || e.key === 'Backspace') {
        // v1.21.7: the Tower-of-Gr'Valdh epilogue is a WAYPOINT before
        // Act V (the siege) and Act VI (Old Thalos), NOT the end of the
        // game. Pressing SPACE here used to score the run and dump the
        // player at the initials/high-score screen — cutting off the
        // entire last third of the game. Now SPACE/Enter CONTINUES the
        // story exactly like the [S]/[O] keys, and the game only truly
        // ends after the Thalos finale (thalosWon) or the Ash-Court
        // report path.
        if (!this.siegeWon) {
          // Pre-siege: continue to Gr'Valdh / Ozomalk → journey → council
          // → siege. (Same as pressing [S].)
          this.cameras.main.fade(900, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('InterludeScene', {
              interludeId: 'pre_siege_gr_valdh',
              branch: this.branch,
              playerState: { score: 5000 }
            });
          });
          return;
        }
        if (this.siegeWon && !this.thalosWon) {
          // Post-siege: continue to Act VI, the Old Thalos finale.
          // (Same as pressing [O].)
          this.cameras.main.fade(900, 0, 0, 0);
          this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('BattleScene', {
              battleId: 'thalos',
              branch: this.branch,
              playerState: { score: 10000 }
            });
          });
          return;
        }
        // thalosWon (or the courtDone report path) — THIS is the true end.
        // Score the run; if qualifies, do hi-entry first.
        let score = 5000 + global.WHETSTONE.countKills() * 50
                     + global.WHETSTONE.engraved.length * 25;
        if (global.RIXLOR && Array.isArray(global.RIXLOR.inventory) &&
            global.RIXLOR.inventory.find(it => it.kind === 'siege_charter')) {
          score += 50;
        }
        if (this.thalosWon) score += 500;
        const chapter = this.branch === 'ghaur'
          ? "Tower of Gr'Valdh (Ghaur branch)"
          : "Tower of Gr'Valdh (Takālu branch)";
        this.cameras.main.fade(900, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          if (this.courtDone) {
            this.scene.start('ReportCardScene', {
              branch: this.branch, score, chapter,
              kills: global.WHETSTONE.countKills()
            });
          } else if (global.SAVE.qualifies(score)) {
            this.scene.start('HighScoreScene', {
              score, chapter, kills: global.WHETSTONE.countKills()
            });
          } else {
            this.scene.start('SplashScene');
          }
        });
      }
    }
  }

  global.EpilogueScene = EpilogueScene;
})(window);
