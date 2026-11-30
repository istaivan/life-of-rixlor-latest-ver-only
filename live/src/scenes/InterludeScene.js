/* InterludeScene.js — Life of Rixlor v0.8.20
 *
 * Lightweight story-intrigue scenes that sit between the big set-pieces.
 * They are not playable in the roguelike/tactical sense; they are a framed
 * still image + a chain of transmission cards (Bargrivyek, the demigod-
 * generals' court, Takālu), advancing on a keypress. This is the "intrigue"
 * connective tissue the campaign needed:
 *
 *   pre_takalu  — "The Counsel That Was Not Asked For"
 *                 After the Battle of the Last Door, before the Choosing
 *                 Room. The demigod-generals' court begins to turn on a
 *                 risen orc. Takālu warns Rixlor; the seeds of the purge.
 *
 *   post_takalu — "The Empty Chair"
 *                 After the Choosing Room (Takālu has left). The political
 *                 turn completes: the order to remove Rixlor is implied.
 *                 This sets up the GoingHome extraction.
 *
 * Config is data-driven so more interludes can be slotted in cheaply.
 */

(function (global) {
  'use strict';

  const INTERLUDE_CFG = {
    pre_takalu: {
      title: 'THE COUNSEL THAT WAS NOT ASKED FOR',
      subtitle: 'The court of the demigod-generals, between wars',
      bgmKey: 'bgm05',
      bgArt: 'art06',
      bgColor: 0x12100a,
      speaker: 'takalu',
      transmissionKey: 'interlude_pre_takalu',
      nextScene: 'SquadSelectScene',
      nextSceneData: { nextScene: 'ChoosingRoomScene' }
    },
    // v1.5: a new high-court interlude shown AFTER the Last Door battle
    // and BEFORE pre_takalu. The full demigod-generals' assembly convenes:
    // Takālu, Ozomalk the Five-Mouthed, Barozek the Quiet Engine,
    // Arandulia of the Unread Pages. The fifth seat — the Hollowing One —
    // is wreckage. Lines come from lore.COURT_ASSEMBLY_ONE; if absent the
    // scene degrades to a brief notice.
    // ── v1.20.19 PRE-SIEGE ACT V INTRO — Gr'Valdh → journey → council ──
    // Triggered from SpelljammerScene(jord_return).onProceed by setting
    // nextScene='InterludeScene', interludeId='pre_siege_gr_valdh'.
    // Three beats run in sequence, each routing to the next:
    //   1. Gr'Valdh — Rixlor and Ozomalk meet (Ozomalk fleeing Sess'Inek)
    //   2. The Journey — geographic route Gr'Valdh→Thalassas→Lagoon→
    //      Mines→Midgaard→Aggrynthia→Lake Mem→East Gate Old Thalos
    //   3. The Council — Rixlor sworn as 4th tower-guardian; first
    //      meeting of Arandulia and Barozek
    // Then routes to BattleScene(siege).
    pre_siege_gr_valdh: {
      title: 'THE TOWER OF GR\'VALDH',
      subtitle: 'A modest distance south-west of Old Thalos · the south gate · the bell ringing',
      bgmKey: 'bgm04',
      bgArt: 'art05',
      bgColor: 0x140a08,
      speaker: 'bargrivyek',
      transmissionKey: 'pre_siege_gr_valdh_ozomalk_meet',
      // v1.21.12/13: the road north is now WALKABLE end to end. This
      // intro card hands off to the walkable Tower interior (meet
      // Ozomalk, climb the up-stair past the red Watcher) → the overland
      // Dino-Island run → the council → the siege.
      nextScene: 'GrValdhTowerScene',
      nextSceneData: {
        nextScene: 'OverlandScene',
        nextSceneData: { nextScene: 'InterludeScene', nextSceneData: { interludeId: 'pre_siege_council' } }
      }
    },
    pre_siege_journey: {
      title: 'THE ROAD NORTH',
      subtitle: 'Gr\'Valdh → Thalassas → the Dinosaur Lagoon → orc-mines → Midgaard → Aggrynthia → Lake Mem → Old Thalos',
      bgmKey: 'bgm04',
      bgArt: 'art05',
      bgColor: 0x0a0e10,
      speaker: 'bargrivyek',
      transmissionKey: 'pre_siege_journey_to_old_thalos',
      nextScene: 'InterludeScene',
      nextSceneData: { interludeId: 'pre_siege_council' }
    },
    pre_siege_council: {
      title: 'THE COUNCIL OF OLD THALOS',
      subtitle: 'The Tower of Verdict · four corners · the southern well begins to flicker',
      bgmKey: 'bgm05',
      bgArt: 'art06',
      bgColor: 0x100a18,
      speaker: 'bargrivyek',
      transmissionKey: 'pre_siege_council_hires_rixlor',
      // After the council, the siege begins immediately.
      nextScene: 'BattleScene',
      nextSceneData: { battleId: 'siege' }
    },
    court_assembly_one: {
      title: 'THE COURT OF THE DEMIGOD-GENERALS',
      subtitle: 'Four seats filled. The fifth, wreckage.',
      bgmKey: 'bgm05',
      bgArt: 'art06',
      bgColor: 0x0c0a14,
      speaker: 'bargrivyek',
      transmissionKey: 'court_assembly_one',
      // After the high court, proceed to the regular pre_takalu interlude.
      nextScene: 'InterludeScene',
      nextSceneData: { interludeId: 'pre_takalu' }
    },
    // v1.17: second high-court assembly. Happens after the Siege but
    // before the Ash Court. The Hollowing Seat is no longer wholly
    // wreckage — something stands in it. Takālu's tone has shifted.
    court_assembly_two: {
      title: 'THE SECOND ASSEMBLY',
      subtitle: 'The sixth seat is no longer empty.',
      bgmKey: 'bgm05',
      bgArt: 'art06',
      bgColor: 0x0a0814,
      speaker: 'bargrivyek',
      transmissionKey: 'court_assembly_two',
      // After the second assembly, return to the Ash Court path.
      // The caller scene should specify what comes next — fallback is
      // to GoingHome (the post-Siege procession).
      nextScene: 'GoingHomeScene',
      nextSceneData: { afterScene: 'EpilogueScene' }
    },
    // v1.19: third high-court assembly — the final court. Happens
    // between the Ash Court and the Epilogue. By this point Rixlor
    // has chosen his branch (Ghaur or Lamp-Below); the sixth seat
    // is FULL; the Hollowing One has a name (Vendarro). Takālu's
    // tone is closer to weeping than command.
    court_assembly_three: {
      title: 'THE THIRD ASSEMBLY',
      subtitle: 'The court testifies, one last time.',
      bgmKey: 'bgm05',
      bgArt: 'art06',
      bgColor: 0x080612,
      speaker: 'bargrivyek',
      transmissionKey: 'court_assembly_three',
      // Caller (AshCourtScene) supplies afterAssembly redirect to
      // route to Epilogue with the right branch/siege flags.
      nextScene: 'EpilogueScene',
      nextSceneData: { courtDone: true }
    },
    post_takalu: {
      title: 'THE EMPTY CHAIR',
      subtitle: 'After the Choosing — the counsel-seat sits cold',
      bgmKey: 'bgm06',
      bgArt: 'art06',
      bgColor: 0x0a0e12,
      speaker: 'bargrivyek',
      transmissionKey: 'interlude_post_takalu',
      // v1.21.3: Rixlor now TRANSITS to Gorrhast like any other world —
      // a deep-space engagement on the home approach, then the capital
      // descent — BEFORE walking the lower city. (Was a hard cut
      // straight into GorrhastScene.) Then the three capital stages →
      // GoingHome (file cabinet) → Jord landing → epilogue.
      nextScene: 'SpelljammerScene',
      nextSceneData: {
        planet: 'deep_battle_gorrhast',
        nextScene: 'SpelljammerScene',
        nextSceneData: {
          planet: 'gorrhast_approach',
          nextScene: 'GorrhastScene',
          nextSceneData: {
            gorrhastId: 'gorrhast_explore',
            nextScene: 'GorrhastScene',
            nextSceneData: {
              gorrhastId: 'gorrhast_promotion',
              nextScene: 'GorrhastScene',
              nextSceneData: {
                gorrhastId: 'gorrhast_court',
                nextScene: 'GorrhastScene',
                nextSceneData: {
                  gorrhastId: 'gorrhast_farewell',
                  nextScene: 'GoingHomeScene',
                  nextSceneData: { afterScene: 'EpilogueScene' }
                }
              }
            }
          }
        }
      }
    }
  };

  class InterludeScene extends Phaser.Scene {
    constructor() { super({ key: 'InterludeScene' }); }

    init(data) {
      this.interludeId = (data && data.interludeId) || 'pre_takalu';
      this.cfg = INTERLUDE_CFG[this.interludeId] || INTERLUDE_CFG.pre_takalu;
      this.branch = (data && data.branch) || null;
      this.playerState = (data && data.playerState) || null;
      // v1.17: optional redirect for chained-interlude paths (Siege →
      // court_assembly_two → AshCourt). If set, _proceed honors this
      // instead of cfg.nextScene.
      this.afterAssembly = (data && data.afterAssembly) || null;
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      this.cameras.main.fadeIn(500, 0, 0, 0);
      this.add.rectangle(W/2, H/2, W, H, this.cfg.bgColor).setDepth(0);

      // Background art at low alpha if present
      if (this.cfg.bgArt && this.textures.exists(this.cfg.bgArt)) {
        const img = this.add.image(W/2, H/2, this.cfg.bgArt)
          .setAlpha(0.14).setDepth(1);
        const s = Math.max(W / img.width, H / img.height);
        img.setScale(s);
      }

      // Title
      this.add.text(W/2, H * 0.16, this.cfg.title, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '30px', color: '#b8893c', fontStyle: 'italic',
        align: 'center', wordWrap: { width: W * 0.8 }
      }).setOrigin(0.5).setDepth(20);
      this.add.text(W/2, H * 0.16 + 44, this.cfg.subtitle, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '17px', color: '#88c8c0', fontStyle: 'italic',
        align: 'center', wordWrap: { width: W * 0.8 }
      }).setOrigin(0.5).setDepth(20);

      if (this.cfg.bgmKey && global.MUSIC) global.MUSIC.playKey(this.cfg.bgmKey);

      // Drive the intrigue via a transmission card chain.
      this.tCard = new TransmissionCard(this);
      this.helpOverlay = (global.HelpOverlay) ? new HelpOverlay(this, 'tactic') : null;

      this.time.delayedCall(700, () => this._showIntrigue());

      this.input.keyboard.on('keydown', (e) => {
        if (this.helpOverlay && this.helpOverlay.active) return;
        if (e.key === '?') { if (this.helpOverlay) this.helpOverlay.show(); return; }
        if (e.key === 'M' || e.key === 'm') { if (global.MUSIC) global.MUSIC.shuffle(); return; }
        if (e.key === 'N') { if (global.SFX) global.SFX.toggleMuted(); return; }
        if (e.key === 'Escape' || e.key === 'Backspace') { this._proceed(); return; }
      });
    }

    _showIntrigue() {
      // v1.5: the new high-court interlude reads its lines from
      // global.COURT_ASSEMBLY_ONE (defined in lore.js). Other interludes
      // continue to use INTERLUDE_LINES.
      // v1.17: court_assembly_two added — same pattern.
      let lines;
      if (this.cfg.transmissionKey === 'court_assembly_one' && global.COURT_ASSEMBLY_ONE) {
        lines = global.COURT_ASSEMBLY_ONE;
      } else if (this.cfg.transmissionKey === 'court_assembly_two' && global.COURT_ASSEMBLY_TWO) {
        lines = global.COURT_ASSEMBLY_TWO;
      } else if (this.cfg.transmissionKey === 'court_assembly_three' && global.COURT_ASSEMBLY_THREE) {
        lines = global.COURT_ASSEMBLY_THREE;
      // v1.20.19: SIEGE_LINES carries the new pre_siege_* keys
      } else if (this.cfg.transmissionKey && this.cfg.transmissionKey.indexOf('pre_siege_') === 0
                 && global.SIEGE_LINES && global.SIEGE_LINES[this.cfg.transmissionKey]) {
        lines = global.SIEGE_LINES[this.cfg.transmissionKey];
      } else {
        lines = (global.INTERLUDE_LINES && global.INTERLUDE_LINES[this.cfg.transmissionKey])
              || ['(The court murmurs. Nothing is written down.)'];
      }
      this.tCard.show({
        speaker: this.cfg.speaker,
        lines: lines,
        onClose: () => this._proceed()
      });
    }

    _proceed() {
      this.cameras.main.fade(900, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        // v1.17: if the caller passed an `afterAssembly` redirect (used
        // when chaining Siege → court_assembly_two → AshCourt), honor
        // it instead of the default cfg.nextScene.
        if (this.afterAssembly && this.afterAssembly.scene) {
          const data = Object.assign({}, this.afterAssembly.data || {});
          if (this.branch) data.branch = this.branch;
          if (this.playerState) data.playerState = this.playerState;
          this.scene.start(this.afterAssembly.scene, data);
          return;
        }
        const data = Object.assign({}, this.cfg.nextSceneData || {});
        if (this.branch) data.branch = this.branch;
        if (this.playerState) data.playerState = this.playerState;
        this.scene.start(this.cfg.nextScene, data);
      });
    }
  }

  global.InterludeScene = InterludeScene;
})(window);
