/* BattleScene.js — Life of Rixlor v0.8
 *
 * Total War-style tactical battle. Handles both:
 *   battleId='rains' — Battle of the Rains (Trial 1, bgm02, Thalassan militia)
 *   battleId='lava'  — Battle of the Lava (Trial 2, bgm03, Canaa fire-cultists)
 *
 * Mechanics (Cask of Amontillado TacticalCombatSystem-style):
 *   - Top-down grid map, ~40x22 cells
 *   - Player commands 4 friendly squads; enemy has 4-6 squads
 *   - Each squad: position, facing, HP, morale, type (infantry/skirmisher/etc)
 *   - Turn-based: player issues moves to all squads, then resolves enemy turn
 *   - Combat: facing matters; rear attack +50% damage; flank +25%
 *   - Morale: low morale → flee; squads at <30% HP roll morale check
 *   - Time control: SPACE pauses; arrow keys still issue commands during pause
 *   - Tactical doctrines learned in dreams give passive bonuses:
 *       Fire (after Dream 1) → +20% damage on direct advance attacks
 *       Water (after Dream 2) → +30% morale on dodge-around moves
 *
 * Victory: reduce all enemy squads to 0 HP or morale-broken.
 * Defeat: all player squads broken.
 */

(function (global) {
  'use strict';

  const TILE = 22;
  const MAP_W = 36;
  const MAP_H = 22;

  const BATTLE_CFG = {
    rains: {
      title: 'BATTLE OF THE RAINS',
      subtitle: 'Sphere of Korven · the storm-coast of Vael · first off-world plane',
      planet: 'Vael',
      relief: { kind: 'ridge_coast', highX: 0.18, lowX: 0.82, levels: 5, jitter: 1.4 },
      bgmKey: 'bgm02',
      bgArt: 'art02',
      battleMapKey: 'battlemap_rains',   // v1.21.33: tactical insert
      bgColor: 0x0a1622,  // dark blue-grey rain
      terrainTint: 0x4a6a82,
      terrainSym: '.',
      transmissionKey: 'pre_rains',
      enemyName: 'Thalassan militia',
      enemyGlyphColor: '#8aa8c0',
      friendlies: [
        { id: 'F1', name: "Rixlor's Spear-Sworn", x: 3, y: 11, type: 'infantry',  hp: 30, morale: 100, atk: 8, def: 4 },
        { id: 'F2', name: 'Ghaur Ironbond',       x: 4, y: 8,  type: 'infantry',  hp: 28, morale: 100, atk: 7, def: 4 },
        { id: 'F3', name: 'Khazh-rin Hammer-Hand',x: 4, y: 14, type: 'infantry',  hp: 25, morale: 90,  atk: 9, def: 3 },
        { id: 'F4', name: 'Iagha Soft-Foot',      x: 6, y: 11, type: 'skirmisher',hp: 20, morale: 95,  atk: 6, def: 2 }
      ],
      enemies: [
        { id: 'E1', name: 'Thal. Spearmen-A', x: 30, y: 7,  type: 'infantry', hp: 25, morale: 80, atk: 6, def: 3 },
        { id: 'E2', name: 'Thal. Spearmen-B', x: 30, y: 11, type: 'infantry', hp: 25, morale: 80, atk: 6, def: 3 },
        { id: 'E3', name: 'Thal. Spearmen-C', x: 30, y: 15, type: 'infantry', hp: 25, morale: 80, atk: 6, def: 3 },
        { id: 'E4', name: 'Thal. Slingers',   x: 32, y: 4,  type: 'skirmisher',hp: 18, morale: 70, atk: 7, def: 1, ranged: true, range: 4 },
        { id: 'E5', name: 'Thal. Slingers-B', x: 32, y: 18, type: 'skirmisher',hp: 18, morale: 70, atk: 7, def: 1, ranged: true, range: 4 },
        // v1.5: HORROR — a Drowned Murmurer pulled from the Vael bestiary.
        { id: 'E6', name: 'Drowned Murmurer', x: 33, y: 11, type: 'skirmisher',hp: 22, morale: 60, atk: 7, def: 2, ranged: true, range: 5, horror: 'drowned_murmurer' },
        // v1.5: named tactician — Korven the Salt-Drowned (per ENEMY_TACTICIANS.rains).
        { id: 'E7', name: 'Korven the Salt-Drowned', x: 34, y: 11, type: 'skirmisher', hp: 28, morale: 100, atk: 8, def: 3, ranged: true, range: 5, horror: 'tactician' }
      ],
      enemyCaster: true,                  // v1.5: every off-world battle is a duel
      tacticianKey: 'rains',              // looks up ENEMY_TACTICIANS[tacticianKey]
      doctrine: 'fire',
      // v1.7+v1.12+v1.18: post-Rains chain now visits the aftermath
      // roguelike on Vael (walk the field, meet the dying tactician,
      // get loot, beware the hidden survivor) BEFORE the Yshan
      // cinematic.
      nextScene: 'MinesScene',
      nextSceneData: {
        surface: true, aftermath: true, biome: 'vael',
        exitsTo: 'SpelljammerScene',
        exitsToData: {
          // v1.20.22: a sector-transit zodiac cutscene precedes the
          // Yshan approach. The fleet sails the Korven Drift past the
          // lit spring signs.
          planet: 'sector_korven_drift',
          liftoffFromBiome: 'vael',
          nextScene: 'SpelljammerScene',
          nextSceneData: {
            planet: 'yshan',
            nextScene: 'MinesScene',
            nextSceneData: {
              surface: true, biome: 'yshan',
              exitsTo: 'BattleScene', exitsToData: { battleId: 'glass' }
            }
          }
        }
      }
    },
    // ── v0.8.20: two battles after the Rains (Edgehill is not the only
    // battle of the war). Bargrivyek the Peacemaker wars across the Outer
    // Planes to unite goblinkind by conquering its enemies — fiends of the
    // lower planes, filed off into Rixlor's fan-canon. ──
    glass: {
      title: 'BATTLE OF THE GLASS MARCHES',
      subtitle: 'Sphere of Yshan · the Sere Plain · fused-glass shield-plate',
      battleMapKey: 'battlemap_glass',   // v1.21.34: tactical insert
      planet: 'Yshan',
      relief: { kind: 'shield', centerX: 0.50, centerY: 0.50, levels: 5, jitter: 1.0, cracked: true },
      bgmKey: 'bgm02',
      bgArt: 'art02',
      bgColor: 0x16140a,
      terrainTint: 0x8a8a5a,
      terrainSym: '.',
      transmissionKey: 'pre_glass',
      enemyName: 'the Sere Legion',
      enemyGlyphColor: '#cfc070',
      friendlies: [
        { id: 'F1', name: "Rixlor's Spear-Sworn",  x: 3, y: 11, type: 'infantry',  hp: 32, morale: 100, atk: 9, def: 4 },
        { id: 'F2', name: 'Ghaur Ironbond',        x: 4, y: 8,  type: 'infantry',  hp: 30, morale: 100, atk: 8, def: 4 },
        { id: 'F3', name: 'Khazh-rin Hammer-Hand', x: 4, y: 14, type: 'infantry',  hp: 27, morale: 90,  atk: 9, def: 3 },
        { id: 'F4', name: 'Iagha Soft-Foot',       x: 6, y: 11, type: 'skirmisher',hp: 22, morale: 95,  atk: 7, def: 2 }
      ],
      enemies: [
        { id: 'E1', name: 'Sere Rankers-A',  x: 30, y: 7,  type: 'infantry', hp: 27, morale: 88, atk: 7, def: 4 },
        { id: 'E2', name: 'Sere Rankers-B',  x: 30, y: 11, type: 'infantry', hp: 27, morale: 88, atk: 7, def: 4 },
        { id: 'E3', name: 'Sere Rankers-C',  x: 30, y: 15, type: 'infantry', hp: 27, morale: 88, atk: 7, def: 4 },
        { id: 'E4', name: 'Sere Glass-Archers', x: 32, y: 4, type: 'skirmisher', hp: 19, morale: 78, atk: 8, def: 2, ranged: true, range: 5 },
        { id: 'E5', name: 'Sere Iron-Decurion', x: 28, y: 11, type: 'infantry', hp: 33, morale: 100, atk: 9, def: 5 },
        // v1.5: HORROR — a Glass Reflective.
        { id: 'E6', name: 'Glass Reflective', x: 33, y: 12, type: 'skirmisher', hp: 24, morale: 80, atk: 9, def: 3, horror: 'glass_reflective' },
        // v1.5: named tactician — the Pale Geometer.
        { id: 'E7', name: 'The Pale Geometer', x: 34, y: 9, type: 'skirmisher', hp: 30, morale: 100, atk: 8, def: 4, ranged: true, range: 6, horror: 'tactician' }
      ],
      enemyCaster: true,
      tacticianKey: 'glass',
      doctrine: 'fire',
      // v1.7+v1.12+v1.18: post-glass aftermath on Yshan, then Mire
      // CONTESTED cinematic.
      // v1.20.2: route through Yshan Pane Festival between aftermath
      // and Mire transit. Festival has Y/N choice, may drop pane_shard.
      nextScene: 'MinesScene',
      nextSceneData: {
        surface: true, aftermath: true, biome: 'yshan',
        exitsTo: 'FestivalScene',
        exitsToData: {
          festivalId: 'yshan_pane',
          // v1.20.7: route through DeckGreetScene (Hammer-Forge deck
          // walk) before the Mire cinematic. Ghaur, a fleet officer,
          // and a court figure are met along the way.
          nextScene: 'DeckGreetScene',
          nextSceneData: {
            deckId: 'mire_arrival',
            // v1.20.22: sector_glass_reach transit cutscene before Mire.
            nextScene: 'SpelljammerScene',
            nextSceneData: {
              planet: 'sector_glass_reach',
              liftoffFromBiome: 'yshan',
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
          }
        }
      }
    },
    hollow: {
      title: 'BATTLE OF THE HOLLOW TIDE',
      subtitle: 'Sphere of Mire · the Hollow Tide · drowned outer plane',
      battleMapKey: 'battlemap_hollow',   // v1.21.34: tactical insert
      planet: 'Mire',
      relief: { kind: 'basin', centerX: 0.50, centerY: 0.55, levels: 5, jitter: 1.2 },
      bgmKey: 'bgm03',
      bgArt: 'art03',
      bgColor: 0x07150f,
      terrainTint: 0x2a6a52,
      terrainSym: '~',
      transmissionKey: 'pre_hollow',
      enemyName: 'the Mirebound swarm',
      enemyGlyphColor: '#5aca8a',
      friendlies: [
        { id: 'F1', name: 'Decanus Rixlor',         x: 3, y: 11, type: 'infantry',  hp: 36, morale: 100, atk: 10, def: 5 },
        { id: 'F2', name: 'Ghaur Ironbond',         x: 4, y: 8,  type: 'infantry',  hp: 32, morale: 100, atk: 9,  def: 4 },
        { id: 'F3', name: 'Hrol Pale-Tusk',         x: 4, y: 14, type: 'infantry',  hp: 30, morale: 95,  atk: 9,  def: 4 },
        { id: 'F4', name: 'Iagha Soft-Foot',        x: 6, y: 11, type: 'skirmisher',hp: 24, morale: 95,  atk: 7,  def: 3 }
      ],
      enemies: [
        { id: 'E1', name: 'Mirebound-A', x: 29, y: 6,  type: 'infantry',  hp: 20, morale: 70, atk: 7, def: 2 },
        { id: 'E2', name: 'Mirebound-B', x: 31, y: 9,  type: 'infantry',  hp: 20, morale: 70, atk: 7, def: 2 },
        { id: 'E3', name: 'Mirebound-C', x: 30, y: 13, type: 'infantry',  hp: 20, morale: 70, atk: 7, def: 2 },
        { id: 'E4', name: 'Mirebound-D', x: 32, y: 16, type: 'infantry',  hp: 20, morale: 70, atk: 7, def: 2 },
        { id: 'E5', name: 'Tide-Caller',  x: 33, y: 4,  type: 'skirmisher',hp: 18, morale: 80, atk: 9, def: 1, ranged: true, range: 5 },
        { id: 'E6', name: 'Tide-Caller-B',x: 33, y: 18, type: 'skirmisher',hp: 18, morale: 80, atk: 9, def: 1, ranged: true, range: 5 },
        // v1.5: HORROR — a Funeral Shoal (swarm, doesn't break to morale).
        { id: 'E8', name: 'Funeral Shoal', x: 32, y: 11, type: 'infantry', hp: 30, morale: 200, atk: 6, def: 2, horror: 'funeral_shoal' },
        // v1.5: named tactician — Ophanot the Listening Tide.
        { id: 'E7', name: 'Ophanot the Listening Tide', x: 34, y: 11, type: 'skirmisher', hp: 28, morale: 100, atk: 8, def: 3, ranged: true, range: 6, horror: 'tactician' }
      ],
      enemyCaster: true,
      tacticianKey: 'hollow',
      doctrine: 'water',
      // v1.18: post-hollow aftermath on Mire (walk among the lingering
      // shoals, hear Ophanot's last words), then Dream 2 with Takālu.
      nextScene: 'MinesScene',
      nextSceneData: {
        surface: true, aftermath: true, biome: 'mire',
        exitsTo: 'DreamScene',
        exitsToData: { dreamId: 2 }
      }
    },
    lava: {
      title: 'BATTLE OF THE LAVA',
      subtitle: 'Sphere of Asru · caldera of the Pyre-Wind · the Fire Plane',
      planet: 'Asru',
      relief: { kind: 'caldera', centerX: 0.62, centerY: 0.48, levels: 6, jitter: 0.8 },
      bgmKey: 'bgm03',
      bgArt: 'art03',
      battleMapKey: 'battlemap_lava',   // v1.21.33: tactical insert
      bgColor: 0x1a0a06,  // dark red
      terrainTint: 0x8a3a18,
      terrainSym: '.',
      transmissionKey: 'pre_lava',
      enemyName: 'Canaa fire-cultists',
      enemyGlyphColor: '#fa8c4c',
      friendlies: [
        { id: 'F1', name: 'Centurion Rixlor',    x: 3, y: 11, type: 'infantry',  hp: 38, morale: 100, atk: 10, def: 5 },
        { id: 'F2', name: 'Ghaur Ironbond',      x: 4, y: 8,  type: 'infantry',  hp: 32, morale: 100, atk: 9,  def: 4 },
        { id: 'F3', name: 'Centurion Hrol Pale-Tusk', x: 4, y: 14, type: 'infantry',  hp: 30, morale: 95,  atk: 9, def: 4 },
        { id: 'F4', name: 'Decanus Mara Salt-Voice',  x: 6, y: 11, type: 'skirmisher',hp: 25, morale: 95,  atk: 7, def: 3 }
      ],
      enemies: [
        { id: 'E1', name: 'Cult. Flamewalkers-A', x: 30, y: 7,  type: 'infantry',  hp: 28, morale: 85, atk: 8, def: 3 },
        { id: 'E2', name: 'Cult. Flamewalkers-B', x: 30, y: 11, type: 'infantry',  hp: 28, morale: 85, atk: 8, def: 3 },
        { id: 'E3', name: 'Cult. Flamewalkers-C', x: 30, y: 15, type: 'infantry',  hp: 28, morale: 85, atk: 8, def: 3 },
        { id: 'E4', name: 'Cult. Ember-throwers', x: 32, y: 4,  type: 'skirmisher',hp: 22, morale: 75, atk: 9, def: 1, ranged: true, range: 5 },
        { id: 'E5', name: 'Cult. Ember-throwers-B',x: 32, y: 18, type: 'skirmisher',hp: 22, morale: 75, atk: 9, def: 1, ranged: true, range: 5 },
        { id: 'E6', name: 'Cult. High-Flame Apostate', x: 28, y: 11, type: 'infantry', hp: 35, morale: 100, atk: 10, def: 4 },
        // v1.5: HORROR — Cinder-Husk (never breaks morale, explodes on death).
        { id: 'E8', name: 'Cinder-Husk', x: 31, y: 13, type: 'infantry', hp: 18, morale: 200, atk: 11, def: 1, horror: 'cinder_husk' },
        // v1.5: named tactician — the Forgemaster Without Mouth.
        { id: 'E7', name: 'The Forgemaster Without Mouth', x: 34, y: 11, type: 'infantry', hp: 36, morale: 100, atk: 11, def: 5, horror: 'tactician' }
      ],
      enemyCaster: true,
      tacticianKey: 'lava',
      doctrine: 'water',  // bonus from Dream 2
      // v1.18: post-lava aftermath on Asru (walk among the cooling
      // husks, the Forgemaster lays out his last shapes), then the
      // cinder battle.
      // v1.20.2: route through Asru Cooling Festival between aftermath
      // and cinder. Festival has Y/N choice, may drop bell_echo.
      nextScene: 'MinesScene',
      nextSceneData: {
        surface: true, aftermath: true, biome: 'asru',
        exitsTo: 'FestivalScene',
        exitsToData: {
          festivalId: 'asru_cooling',
          // v1.20.6: route through deep-space battle interlude before
          // cinder — Concord Coin dreadnoughts bar the Cinder approach.
          // v1.20.10: ALSO chain through a deck-greet between the
          // deep-space battle and the cinder battle, so the player
          // sees deck activity between contested arrivals.
          nextScene: 'SpelljammerScene',
          nextSceneData: {
            planet: 'deep_battle_asru_cinder',
            // v1.20.11: ascent from Asru's caldera before the
            // dreadnought interception.
            liftoffFromBiome: 'asru',
            // v1.20.25: sector_ash_marches zodiac transit before the
            // Cinder deck-greet (the autumn/winter signs, Hinge-Cult
            // procession crossing far ahead).
            nextScene: 'SpelljammerScene',
            nextSceneData: {
              planet: 'sector_ash_marches',
              nextScene: 'DeckGreetScene',
              nextSceneData: {
                deckId: 'cinder_arrival',
                nextScene: 'BattleScene',
                nextSceneData: { battleId: 'cinder' }
              }
            }
          }
        }
      }
    },
    // ── v0.8.20: two battles after the Lava, climbing toward Supreme
    // Bashar. The yugoloth-analogue mercenary fiends, then a named
    // fiend-lord's guard at the last door before the Choosing. ──
    cinder: {
      title: 'BATTLE OF THE CINDER LADDER',
      subtitle: 'The Cinder Ladder · ash-stepped terrace world · between planes',
      battleMapKey: 'battlemap_cinder',   // v1.21.34: tactical insert
      planet: 'the Cinder Ladder',
      relief: { kind: 'terraces', steps: 5, axis: 'y', jitter: 1.1 },
      bgmKey: 'bgm05',
      bgArt: 'art03',
      bgColor: 0x1a1208,
      terrainTint: 0x6a4a22,
      terrainSym: '.',
      transmissionKey: 'pre_cinder',
      enemyName: 'the Ash Concordat',
      enemyGlyphColor: '#c89a5a',
      friendlies: [
        { id: 'F1', name: 'Bashar Rixlor',          x: 3, y: 11, type: 'infantry',  hp: 44, morale: 100, atk: 12, def: 6 },
        { id: 'F2', name: 'Ghaur Ironbond',         x: 4, y: 8,  type: 'infantry',  hp: 36, morale: 100, atk: 10, def: 5 },
        { id: 'F3', name: 'Hrol Pale-Tusk',         x: 4, y: 14, type: 'infantry',  hp: 34, morale: 95,  atk: 10, def: 5 },
        { id: 'F4', name: 'Mara Salt-Voice',        x: 6, y: 11, type: 'skirmisher',hp: 28, morale: 95,  atk: 8,  def: 3 }
      ],
      enemies: [
        { id: 'E1', name: 'Concord Hire-Spears-A', x: 30, y: 7,  type: 'infantry', hp: 30, morale: 90, atk: 9, def: 4 },
        { id: 'E2', name: 'Concord Hire-Spears-B', x: 30, y: 11, type: 'infantry', hp: 30, morale: 90, atk: 9, def: 4 },
        { id: 'E3', name: 'Concord Hire-Spears-C', x: 30, y: 15, type: 'infantry', hp: 30, morale: 90, atk: 9, def: 4 },
        { id: 'E4', name: 'Concord Coin-Archers',  x: 32, y: 4,  type: 'skirmisher',hp: 24, morale: 80, atk: 10, def: 2, ranged: true, range: 5 },
        { id: 'E5', name: 'Concord Coin-Archers-B', x: 32, y: 18, type: 'skirmisher',hp: 24, morale: 80, atk: 10, def: 2, ranged: true, range: 5 },
        // v1.5: HORROR — a Broker's Tally (ranged, debt-bind).
        { id: 'E6', name: "Broker's Tally", x: 33, y: 11, type: 'skirmisher', hp: 26, morale: 75, atk: 8, def: 4, ranged: true, range: 5, horror: 'brokers_tally' },
        // v1.5: the Broker-of-Blood promoted to tactician (E7) — was E6 in v1.4.
        { id: 'E7', name: 'The Broker-of-Blood', x: 28, y: 11, type: 'infantry', hp: 40, morale: 100, atk: 11, def: 5, horror: 'tactician' }
      ],
      enemyCaster: true,
      tacticianKey: 'cinder',
      doctrine: 'water',
      // v1.18: post-cinder aftermath on the Cinder Ladder (the smallest
      // tactician, Ashalan, gives her last testimony — the nine villages),
      // then the Last Door battle.
      // v1.20.6: route through deep-space battle interlude before
      // lastdoor — the Hinge-Cult throws a vanguard across the
      // causeway. The pre-gate void engagement.
      // v1.20.10: ALSO chain through a final deck-greet — the last
      // walk among friends on the Hammer-Forge before Last Door.
      nextScene: 'MinesScene',
      nextSceneData: {
        surface: true, aftermath: true, biome: 'cinder',
        exitsTo: 'SpelljammerScene',
        exitsToData: {
          planet: 'deep_battle_cinder_lastdoor',
          // v1.20.11: ascent from the Cinder Ladder — last departure
          // before the gate-causeway engagement.
          liftoffFromBiome: 'cinder',
          nextScene: 'DeckGreetScene',
          nextSceneData: {
            deckId: 'lastdoor_arrival',
            // v1.20.25: sector_last_approach zodiac transit (the Serpent,
            // Whale, Crown, and the Hammer burning lowest and brightest)
            // before the Last Door gate-causeway cinematic.
            nextScene: 'SpelljammerScene',
            nextSceneData: {
              planet: 'sector_last_approach',
              // v1.20.15: then the gate-causeway approach.
              nextScene: 'SpelljammerScene',
              nextSceneData: {
                planet: 'lastdoor',
                nextScene: 'BattleScene',
                nextSceneData: { battleId: 'lastdoor' }
              }
            }
          }
        }
      }
    },
    lastdoor: {
      title: 'BATTLE OF THE LAST DOOR',
      subtitle: "The Last Door · the outermost outer plane · Vehnmaw's gate-causeway",
      planet: 'the Last Door',
      relief: { kind: 'causeway', axisX: 0.50, levels: 4, jitter: 0.6 },
      bgmKey: 'bgm03',
      bgArt: 'art03',
      battleMapKey: 'battlemap_lastdoor',   // v1.21.34: tactical insert
      bgColor: 0x200808,
      terrainTint: 0x9a2a2a,
      terrainSym: '.',
      transmissionKey: 'pre_lastdoor',
      enemyName: "Vehnmaw's Own",
      enemyGlyphColor: '#e85a4a',
      friendlies: [
        { id: 'F1', name: 'Bashar Rixlor',          x: 3, y: 11, type: 'infantry',  hp: 48, morale: 100, atk: 13, def: 7 },
        { id: 'F2', name: 'Ghaur Ironbond',         x: 4, y: 8,  type: 'infantry',  hp: 38, morale: 100, atk: 11, def: 5 },
        { id: 'F3', name: 'Hrol Pale-Tusk',         x: 4, y: 14, type: 'infantry',  hp: 36, morale: 95,  atk: 11, def: 5 },
        { id: 'F4', name: 'Mara Salt-Voice',        x: 6, y: 11, type: 'skirmisher',hp: 30, morale: 95,  atk: 9,  def: 4 }
      ],
      enemies: [
        { id: 'E1', name: 'Maw-Guard-A',  x: 29, y: 7,  type: 'infantry', hp: 34, morale: 95, atk: 10, def: 5 },
        { id: 'E2', name: 'Maw-Guard-B',  x: 31, y: 11, type: 'infantry', hp: 34, morale: 95, atk: 10, def: 5 },
        { id: 'E3', name: 'Maw-Guard-C',  x: 29, y: 15, type: 'infantry', hp: 34, morale: 95, atk: 10, def: 5 },
        { id: 'E4', name: 'Maw-Lancers',  x: 33, y: 5,  type: 'skirmisher',hp: 26, morale: 85, atk: 11, def: 3, ranged: true, range: 5 },
        { id: 'E5', name: 'Maw-Lancers-B',x: 33, y: 17, type: 'skirmisher',hp: 26, morale: 85, atk: 11, def: 3, ranged: true, range: 5 },
        // v1.5: HORROR — a Hinge-Wraith (teleports, only exists at thresholds).
        { id: 'E8', name: 'Hinge-Wraith', x: 31, y: 13, type: 'skirmisher', hp: 14, morale: 100, atk: 13, def: 0, horror: 'hinge_wraith' },
        // v1.5: Vehnmaw the Hinge is the named tactician (E7), promoted up from a plain infantry slot.
        { id: 'E7', name: 'Vehnmaw, the Hinge of Planes', x: 27, y: 11, type: 'infantry', hp: 52, morale: 100, atk: 13, def: 6, horror: 'tactician' }
      ],
      enemyCaster: true,
      tacticianKey: 'lastdoor',
      doctrine: 'water',
      nextScene: 'InterludeScene',
      // v1.5: route through the high-court demigod-generals' assembly
      // first, which then auto-chains into pre_takalu via its own
      // nextSceneData. Lengthens Rixlor's high-officer career arc with
      // a real beat from the Outer Planes residents.
      nextSceneData: { interludeId: 'court_assembly_one' }
    },
    // ── v0.8.21: ACT V CLIMAX — the siege of Old Thalos. The Black Queen
    // of Midgaard (prideful, not yet wholly undead) lends enough of its host
    // to the Infernite Queen; the four corner-guardians hold; Canaa (east)
    // and Thalassas (south) send relief; Mehet the girl-scribe is revealed,
    // then FUSES with the Queen, unmaking both hosts into wraiths. This
    // battle reads ALL of Rixlor's genre layers at once (finale projection)
    // — the payoff the cross-genre entity was for. Reached post-jam from
    // the Epilogue via [S]. ──
    siege: {
      title: 'THE SIEGE OF OLD THALOS',
      subtitle: 'Act V · the Queen\'s FEINT · a wraith-tide probes the walls — she does not yet come herself',
      planet: 'Jord (return)',
      relief: { kind: 'walls', centerX: 0.50, centerY: 0.50, rings: 3, jitter: 0.4 },
      bgmKey: 'bgm03',
      bgArt: 'art03',
      bgColor: 0x0a0610,
      terrainTint: 0x4a3a6a,
      terrainSym: '.',
      transmissionKey: 'siege_open_bargrivyek',  // Bargrivyek opener
      enemyName: 'the Infernite Queen & proud Midgaard',
      enemyGlyphColor: '#9a6aca',
      isSiege: true,   // flag for special finale handling
      enemyCaster: true,  // v1.1: the Crowned Wraith casts tactics (the duel)
      friendlies: [
        { id: 'F1', name: 'Rixlor, SE Guardian',    x: 3, y: 11, type: 'infantry',  hp: 52, morale: 100, atk: 14, def: 8 },
        { id: 'F2', name: 'Barozek the Dwarf (NW)', x: 4, y: 6,  type: 'infantry',  hp: 46, morale: 100, atk: 12, def: 8 },
        { id: 'F3', name: 'Ozomalk the Lizardman (SW)', x: 4, y: 16, type: 'infantry', hp: 42, morale: 100, atk: 13, def: 6 },
        { id: 'F4', name: 'Arandulia the Elf-Maia (NE)', x: 6, y: 11, type: 'skirmisher', hp: 36, morale: 100, atk: 11, def: 5 },
        // v0.8.22: relief-hosts — Canaa up the east road, Thalassas by sea.
        { id: 'F5', name: 'Canaa Relief-host (east)',    x: 2, y: 3,  type: 'infantry',  hp: 30, morale: 90, atk: 9, def: 4 },
        { id: 'F6', name: 'Capt. Unai (Thalassan relief)',x: 2, y: 20, type: 'skirmisher',hp: 26, morale: 90, atk: 9, def: 3 }
      ],
      enemies: [
        // The proud living Midgaardian host (turns to wraiths after the fusion)
        { id: 'E1', name: 'Midgaard Proud-A', x: 28, y: 5,  type: 'infantry', hp: 30, morale: 100, atk: 9,  def: 4 },
        { id: 'E2', name: 'Midgaard Proud-B', x: 30, y: 8,  type: 'infantry', hp: 30, morale: 100, atk: 9,  def: 4 },
        { id: 'E3', name: 'Midgaard Proud-C', x: 30, y: 14, type: 'infantry', hp: 30, morale: 100, atk: 9,  def: 4 },
        { id: 'E4', name: 'Midgaard Proud-D', x: 28, y: 17, type: 'infantry', hp: 30, morale: 100, atk: 9,  def: 4 },
        { id: 'E5', name: 'Infernite Archers',  x: 33, y: 4,  type: 'skirmisher',hp: 24, morale: 100, atk: 10, def: 2 },
        { id: 'E6', name: 'Infernite Archers-B',x: 33, y: 18, type: 'skirmisher',hp: 24, morale: 100, atk: 10, def: 2 },
        { id: 'E7', name: 'The Infernite Queen', x: 26, y: 11, type: 'infantry', hp: 64, morale: 100, atk: 15, def: 7 }
      ],
      doctrine: 'fire',
      // v1.17: Siege victory now flows through the second court assembly
      // (where the Hollowing Seat becomes legible) BEFORE the Ash Court.
      // The chain: Siege → court_assembly_two interlude → AshCourtScene.
      nextScene: 'InterludeScene',
      nextSceneData: {
        interludeId: 'court_assembly_two',
        afterAssembly: { scene: 'AshCourtScene', data: { branch: 'ghaur', siegeWon: true } }
      }
    },
    // v1.20.18: Act VI — Old Thalos siege. Triggered from EpilogueScene
    // [O] after Tower of Gr'Valdh win. User reported missing this exit:
    // "i got back to Jord and the tower of Gr'Valdh didnt have an exit
    // taking me to the Old Thalos siege and battle with Midgaard yet."
    // Tougher than the Act V siege — Midgaard's infernites have
    // ascended; the Queen is now the Hollow Empress.
    thalos: {
      title: 'THE FALL OF OLD THALOS',
      subtitle: 'Act VI · the Midgaard host descends the Infernite Mountains upon the walled keep',
      planet: 'Jord (Old Thalos)',
      relief: { kind: 'walls', centerX: 0.50, centerY: 0.78, rings: 4, jitter: 0.5 },
      bgmKey: 'bgm03',
      bgArt: 'art03',
      bgColor: 0x140618,
      terrainTint: 0x5a3a7a,
      terrainSym: '.',
      transmissionKey: 'thalos_open',
      enemyName: 'the Hollow Empress & the Midgaard host',
      enemyGlyphColor: '#c878ea',
      isSiege: true,
      enemyCaster: true,
      // v1.20.27: VERTICAL orientation. The keep sits at the BOTTOM
      // (high y); the Midgaard / Infernite host pours DOWN from the
      // mountains at the TOP (low y). The four corner-guardians hold
      // the keep's towers and are MOVE-RESTRICTED (towerBound + a small
      // moveRadius) — they defend their post, they do not roam. North
      // is up, so the compass corners map: NW = keep top-left, NE =
      // top-right, SW = bottom-left, SE = bottom-right.
      reservoirTP: 28,        // the Hall of Reservoirs floods the keep with TP
      reservoirRegen: 4,      // and sustains it each turn
      friendlies: [
        { id: 'F2', name: 'Barozek the Dwarf (NW tower)',   x: 11, y: 15, type: 'infantry',  hp: 56, morale: 100, atk: 15, def: 11, towerBound: true, moveRadius: 1 },
        { id: 'F4', name: 'Arandulia the Elf-Maia (NE tower)',x: 25, y: 15, type: 'skirmisher',hp: 44, morale: 100, atk: 14, def: 8,  towerBound: true, moveRadius: 1 },
        { id: 'F3', name: 'Ozomalk the Lizardman (SW tower)',x: 11, y: 20, type: 'infantry',  hp: 52, morale: 100, atk: 16, def: 9,  towerBound: true, moveRadius: 1 },
        { id: 'F1', name: 'Rixlor, SE Guardian (SE tower)',  x: 25, y: 20, type: 'infantry',  hp: 64, morale: 100, atk: 18, def: 11, towerBound: true, moveRadius: 1 },
        // Thalosian ARCHERS — the city's strength is its bowmen on the
        // walls. Ranged, holding the curtain between the towers.
        { id: 'F5', name: 'Thalosian Archers (W wall)',     x: 14, y: 16, type: 'skirmisher',hp: 30, morale: 95, atk: 11, def: 4, ranged: true, range: 6 },
        { id: 'F6', name: 'Thalosian Archers (E wall)',     x: 22, y: 16, type: 'skirmisher',hp: 30, morale: 95, atk: 11, def: 4, ranged: true, range: 6 },
        { id: 'F7', name: 'Thalosian Archers (gatehouse)',  x: 18, y: 17, type: 'skirmisher',hp: 28, morale: 95, atk: 12, def: 3, ranged: true, range: 6 },
        // The relief / civilian-defenders, free to roam the courtyard.
        { id: 'F8', name: 'Canaa Relief-host',              x: 16, y: 19, type: 'infantry',  hp: 38, morale: 95, atk: 12, def: 6 },
        { id: 'F9', name: 'Capt. Unai (Thalassan relief)',  x: 20, y: 19, type: 'skirmisher',hp: 34, morale: 95, atk: 12, def: 5 },
        // Lake Mem mill-dwarves — came down the mountain with the host
        // bearing down, and stood the Thalosian wall. Tough, slow.
        { id: 'F10', name: 'Lake-Mem Mill-Dwarves',         x: 18, y: 18, type: 'infantry',  hp: 46, morale: 100, atk: 14, def: 10 },
        // Ugarit (council water-keeper, survives) + Nikkal (his martial
        // wife, the real fighter). They hold near the east sally-port.
        { id: 'F11', name: 'Ugarit (water-keeper)',         x: 23, y: 18, type: 'infantry',  hp: 26, morale: 85, atk: 8,  def: 5 },
        { id: 'F12', name: 'Nikkal (Ugarit\'s spear-dancer wife)', x: 24, y: 17, type: 'skirmisher', hp: 36, morale: 100, atk: 15, def: 6 }
      ],
      enemies: [
        // Midgaard PIKEMEN — long spears, the host's strength. They
        // descend the Infernite Mountains from the top of the field.
        { id: 'E1', name: 'Midgaard Pikemen-A',  x: 9,  y: 2,  type: 'infantry', hp: 40, morale: 100, atk: 12, def: 7, pike: true },
        { id: 'E2', name: 'Midgaard Pikemen-B',  x: 14, y: 1,  type: 'infantry', hp: 40, morale: 100, atk: 12, def: 7, pike: true },
        { id: 'E3', name: 'Midgaard Pikemen-C',  x: 20, y: 1,  type: 'infantry', hp: 40, morale: 100, atk: 12, def: 7, pike: true },
        { id: 'E4', name: 'Midgaard Pikemen-D',  x: 26, y: 2,  type: 'infantry', hp: 40, morale: 100, atk: 12, def: 7, pike: true },
        // The Infernite Queen's LAMIA legion — her serpent-daughters,
        // bred in the cisterns. Fast, venomous, many.
        { id: 'E5', name: 'Infernite Lamia-brood', x: 6,  y: 3, type: 'skirmisher',hp: 28, morale: 200, atk: 13, def: 4, horror: 'lamia' },
        { id: 'E6', name: 'Infernite Lamia-brood', x: 30, y: 3, type: 'skirmisher',hp: 28, morale: 200, atk: 13, def: 4, horror: 'lamia' },
        { id: 'E7', name: 'Infernite Lamia-brood', x: 17, y: 3, type: 'skirmisher',hp: 28, morale: 200, atk: 13, def: 4, horror: 'lamia' },
        { id: 'E8', name: 'Infernite Hierarchs',   x: 12, y: 4, type: 'skirmisher',hp: 30, morale: 100, atk: 13, def: 3 },
        { id: 'E9', name: 'The Hollow Empress',    x: 22, y: 4, type: 'infantry', hp: 88, morale: 100, atk: 19, def: 9 }
      ],
      doctrine: 'force',
      // v1.21.27: win exit now goes through the WALKABLE Lake Mem coda
      // (LakeMemScene), which then continues to the epilogue itself.
      nextScene: 'LakeMemScene',
      nextSceneData: { siegeWon: true, thalosWon: true, branch: 'ghaur' }
    }
  };

  class BattleScene extends Phaser.Scene {
    constructor() { super({ key: 'BattleScene' }); }

    init(data) {
      this.battleId = (data && data.battleId) || 'rains';
      this.cfg = BATTLE_CFG[this.battleId];
      this.playerState = (data && data.playerState) || null;
      this.branch = (data && data.branch) || null;  // v0.8.21 siege carries branch
      // v1.20.9: clear stale references from prior scene runs. Phaser
      // re-uses the scene instance by key, and references to destroyed
      // text objects from a previous battle were causing _addLog to
      // crash when called during pet integration (which fires BEFORE
      // _buildHud creates the fresh hudLog). Same for logLines.
      this.hudLog = null;
      this.logLines = null;
      this.squads = null;
      this.entities = null;
    }

    create() {
      const W = this.cameras.main.width;
      const H = this.cameras.main.height;
      this.W = W; this.H = H;

      // Background
      this.add.rectangle(W/2, H/2, W, H, this.cfg.bgColor).setDepth(0);

      // Background art at low alpha
      if (this.textures.exists(this.cfg.bgArt)) {
        const img = this.add.image(W/2, H/2, this.cfg.bgArt)
          .setAlpha(0.12).setDepth(1);
        const s = Math.max(W / img.width, H / img.height);
        img.setScale(s);
      }

      // State.
      // v1.1 (#15): for normal battles, the friendly line is the player's
      // CHOSEN four-of-eight party (from the Choosing Room), mapped onto the
      // cfg's grid positions so layout/balance is preserved. The siege keeps
      // its canon named corner-guardians + relief, so it opts out.
      let friendlies = this.cfg.friendlies;
      if (!this.cfg.isSiege && global.SquadRoster && global.RIXLOR) {
        const party = global.SquadRoster.buildParty(global.RIXLOR.chosenSquad, global.RIXLOR.fallen);
        // Map each chosen squad onto the cfg slot of the same index (keeps
        // the designed x/y, but swaps in the archetype's identity + stats).
        friendlies = this.cfg.friendlies.map((slot, i) => {
          const p = party[i];
          if (!p) return slot;
          return {
            id: slot.id, x: slot.x, y: slot.y,
            name: p.isRixlor ? 'Rixlor' : p.name,
            type: p.type, hp: p.hp, maxhp: p.hp,
            morale: p.morale, atk: p.atk, def: p.def,
            quirk: p.quirk, archetype: p.archetype
          };
        });
      }
      this.squads = friendlies.map(s => ({ ...s, side: 'F', active: false }))
                  .concat(this.cfg.enemies.map(s => ({ ...s, side: 'E', active: false })));

      // v1.20.25: wire the battle-only item SPECIAL effects. These
      // items grant stat bonuses via equipment, but their named powers
      // (ignore-first-5, auto-pass-morale, full-ally-heal, taunt) were
      // never applied in battle. Scan the carried equipment and apply
      // the self-contained battle-start effects to the friendly line.
      this._battleSpecials = { funeralBell: false, hingeKey: false };
      try {
        const equip = (this.playerState && this.playerState.equipment) || null;
        if (equip) {
          const kinds = [];
          for (const slot in equip) {
            if (equip[slot] && equip[slot].kind) kinds.push(equip[slot].kind);
          }
          const fSquads = this.squads.filter(s => s.side === 'F');
          if (kinds.indexOf('pyre_seal') >= 0) {
            // Each friendly squad ignores the first 5 damage this battle.
            for (const s of fSquads) s._dmgShield = 5;
            this._battleStartNote = (this._battleStartNote || []);
            this._battleStartNote.push('The pyre-seal glows — thy squads shrug off the first blows. (ignore first 5 damage each)');
          }
          if (kinds.indexOf('funeral_bell_token') >= 0) {
            this._battleSpecials.funeralBell = true;   // one auto-pass morale
            this._battleStartNote = (this._battleStartNote || []);
            this._battleStartNote.push('The funeral-bell token hums — once this battle, a wavering squad will hold.');
          }
          if (kinds.indexOf('cinder_step') >= 0) {
            // Restore the most-wounded friendly squad to full HP.
            let worst = null;
            for (const s of fSquads) {
              if (s.hp < s.maxhp && (!worst || (s.maxhp - s.hp) > (worst.maxhp - worst.hp))) worst = s;
            }
            if (worst) {
              worst.hp = worst.maxhp;
              this._battleStartNote = (this._battleStartNote || []);
              this._battleStartNote.push('Cinder-step flares — ' + worst.name + ' is restored to full strength.');
            }
          }
          if (kinds.indexOf('hinge_key') >= 0) {
            this._battleSpecials.hingeKey = true;   // taunt available (flagged)
          }
        }
      } catch (e) {}

      // v1.20.26: EARLY-MID DIFFICULTY PASS. The user reported the TTRPG
      // battles were too easy — fire-spam to instant victory. Alongside
      // the TP-scarcity rebalance (TacticSystem), the opposition in the
      // first two-thirds is now meaningfully tougher and more tactical.
      // The final third is left at designed strength (Rixlor is powerful
      // by then; the challenge there is canon-driven, e.g. the solo
      // siege). Buffs: +HP, +atk, +def, +morale on enemy squads, and a
      // faster enemy-caster TP economy so the enemy commander actually
      // contests the duel.
      const EARLY_DIFFICULTY = {
        rains:  { hp: 1.15, atk: 1.10, def: 1, morale: 10, casterTp: 1.0 },
        glass:  { hp: 1.20, atk: 1.12, def: 1, morale: 10, casterTp: 1.2 },
        hollow: { hp: 1.25, atk: 1.15, def: 1, morale: 15, casterTp: 1.3 },
        lava:   { hp: 1.30, atk: 1.18, def: 1, morale: 15, casterTp: 1.4 },
        cinder: { hp: 1.35, atk: 1.20, def: 1, morale: 20, casterTp: 1.5 }
      };
      const diff = EARLY_DIFFICULTY[this.battleId];
      if (diff) {
        for (const s of this.squads) {
          if (s.side !== 'E') continue;
          if (s.morale >= 200) continue;   // horrors keep their hand-tuned stats
          s.hp = Math.round(s.hp * diff.hp);
          s.maxhp = s.hp;
          s.atk = Math.round(s.atk * diff.atk);
          if (diff.def > 1) s.def = Math.round(s.def * diff.def);
          s.morale = Math.min(199, s.morale + diff.morale);
        }
        // Beef the enemy-caster economy (set below at ~834) via a stash
        // the init reads.
        this._earlyCasterTpMult = diff.casterTp;
      }

      // v1.20.5: scale the enemy line proportionally to Rixlor's pet
      // power. Rixlor walking in with five leveled exotic pets needs
      // the enemy to feel impressed — otherwise the battle reads as
      // trivial and the pets feel cosmetic. The scaling is conservative:
      // small buffs from low-power pets; ONE extra enemy squad from a
      // moderately powerful retinue; at most TWO extra squads even
      // with a maxed-out pet line. Sieges (cfg.isSiege) skip this —
      // Rixlor stands alone at Gr'Valdh by canon, so no pets, no scale.
      if (!this.cfg.isSiege && global.RIXLOR && Array.isArray(global.RIXLOR.pets) && global.RIXLOR.pets.length) {
        let petPower = 0;
        for (const p of global.RIXLOR.pets) {
          petPower += (p.maxhp || 12) + (p.atk || 3) * 3 + (p.level || 1) * 2;
        }
        // petPower for 1 fresh pet ≈ 12 + 9 + 2 = 23.
        // For 3 leveled-up pets (lvl 3, maxhp 18, atk 6): ≈ (18 + 18 + 6) * 3 = 126.
        // For 5 maxed pets at lvl 5+: ≈ 200+.
        //
        // Reinforcement budget:
        //  - 0-49:   no scaling (a single fresh pet is the noise floor)
        //  - 50-99:  +1 to all enemy atk & def & maxhp (small stat buff)
        //  - 100-149: stat buff + 1 extra enemy squad cloned from existing
        //  - 150+:   stat buff +2 + 2 extra enemy squads
        const enemySquads = this.squads.filter(s => s.side === 'E');
        let buffsApplied = [];
        let reinforcements = 0;
        if (petPower >= 50) {
          // Stat buff phase. Apply to ALL existing enemy squads.
          const buff = petPower >= 150 ? 2 : 1;
          enemySquads.forEach(s => {
            s.atk = (s.atk || 0) + buff;
            s.def = (s.def || 0) + buff;
            s.hp = (s.hp || 0) + buff * 2;
            s.maxhp = (s.maxhp || s.hp);
          });
          buffsApplied.push('+' + buff + ' ATK/DEF, +' + (buff * 2) + ' HP');
        }
        if (petPower >= 100) reinforcements = 1;
        if (petPower >= 150) reinforcements = 2;
        // Add extra squads. Clone from existing enemies (avoid the
        // tactician/horror entries — those are hand-tuned set-pieces).
        const cloneCandidates = enemySquads.filter(s =>
          !s.horror || (s.horror !== 'tactician' && s.horror !== 'cinder_husk' && s.horror !== 'funeral_shoal' && s.horror !== 'glass_reflective')
        );
        for (let r = 0; r < reinforcements && cloneCandidates.length > 0; r++) {
          const template = cloneCandidates[r % cloneCandidates.length];
          // Place the new squad near the original. Offset by a few cells.
          const newId = 'E' + (enemySquads.length + 1 + r);
          const clone = {
            ...template,
            id: newId,
            name: template.name + ' (reinforcement)',
            x: (template.x || 30) + (r % 2 === 0 ? 1 : -1),
            y: (template.y || 11) + (r === 0 ? 2 : -2),
            side: 'E',
            active: false
          };
          this.squads.push(clone);
        }
        // Log this in the battle's pre-game so the player sees why.
        // (The log only renders if there were buffs or reinforcements.)
        if (buffsApplied.length || reinforcements) {
          this._petScaleLog = {
            petPower,
            petCount: global.RIXLOR.pets.length,
            buffStr: buffsApplied.join(', '),
            reinforcements
          };
        }
      }

      // v0.8.21: Rixlor's roguelike body PROJECTS into his battle squad.
      // The atk/def/level he built in the Mines (via weapons, whetstones,
      // rings, level-ups) make his personal Spear-Sworn (F1) measurably
      // harder. We pull the core if present, else fall back to playerState.
      // Scaling is deliberately modest so gear augments rather than trivializes.
      const core = (global.RIXLOR && global.RIXLOR.pullCore)
        ? global.RIXLOR.pullCore()
        : (this.playerState || null);
      if (core) {
        // Baseline Mines kit is atk≈5, def≈1 at L1; measure the surplus.
        const atkSurplus = Math.max(0, (core.atk || 5) - 5);
        const defSurplus = Math.max(0, (core.def || 1) - 1);
        const lvlSurplus = Math.max(0, (core.level || 1) - 1);
        // v0.8.25: Rixlor's deep-won prowess lifts his WHOLE veteran line,
        // not just his own squad. F1 (Rixlor himself) carries the gear
        // directly at full weight; the squads that campaigned alongside him
        // get a diminished "drilled-by-a-veteran" share. Relief / newcomer
        // squads (siege F5 Canaa, F6 Thalassas) joined too late to benefit.
        const NEWCOMER_IDS = ['F5', 'F6'];
        const heroBonus = {
          atk: Math.round(atkSurplus * 0.6),
          def: Math.round(defSurplus * 0.8),
          hp:  Math.round(lvlSurplus * 4 + defSurplus * 2)
        };
        const lineBonus = {
          atk: Math.round(atkSurplus * 0.3),
          def: Math.round(defSurplus * 0.4),
          hp:  Math.round(lvlSurplus * 2 + defSurplus)
        };
        this.squads.filter(s => s.side === 'F').forEach(s => {
          if (NEWCOMER_IDS.indexOf(s.id) >= 0) return;     // relief: no carry
          const b = (s.id === 'F1') ? heroBonus : lineBonus;
          s.atk += b.atk;
          s.def += b.def;
          s.hp  += b.hp;
          s.maxhp = (s.maxhp || s.hp);
        });
        this._minesGearBonus = heroBonus;       // headline (Rixlor's own)
        this._minesLineBonus = lineBonus;       // the line's share
      }

      // v1.21.25: CARRY THE WOUND into battle. Rixlor enters as hurt as he
      // left the previous scene — the carried HP fraction (from the
      // transport state, else the persistent core) is applied to his
      // (larger) battle HP pool, with only a little heal-back. Ship and
      // Gorrhast infirmaries are where he actually mends. F1 only — the
      // abstract line musters fresh; pets carry their own wound below.
      {
        const ps = this.playerState;
        let frac = 1;
        if (ps && typeof ps.hp === 'number' && ps.maxhp) frac = ps.hp / ps.maxhp;
        else if (core && core.hp && core.maxhp) frac = core.hp / core.maxhp;
        frac = Math.max(0.1, Math.min(1, frac));
        if (frac < 1) {
          const f1 = this.squads.find(s => s.id === 'F1');
          if (f1) {
            const fm = f1.maxhp || f1.hp || 1;
            let h = fm * frac;
            h = h + (fm - h) * 0.15;   // a little heal-back
            f1.hp = Math.max(1, Math.min(fm, Math.round(h)));
          }
        }
      }

      // ── v1.13: pets join the line ─────────────────────────────────────
      // The user requirement is ironclad: tame pets carried in RIXLOR.pets
      // (stashed by MinesScene on the way out) MUST appear in every
      // tactical battle as friendly squads. They get IDs P1, P2, P3...
      // distinct from the regular F-line so they're visually identifiable.
      //
      // Pet stats are derived from their MinesScene state. They occupy
      // map positions adjacent to Rixlor's F1 squad.
      //
      // v1.19 EXCEPTION: the Tower-of-Thalos Siege (cfg.isSiege) is
      // the one battle where Rixlor stands alone as a corner-guardian.
      // Pets are kept on RIXLOR but not DEPLOYED here. After the siege
      // is over, the pets are still there for whatever comes next.
      if (this.cfg.isSiege) {
        if (this.battleId === 'thalos') {
          this._addLog && this._addLog('The earlier wraith-tide was only her FEINT. Now the Infernite Queen comes herself — and the Midgaard host pours DOWN the Infernite Mountains from the north (top): pikemen, hierarchs, and the Queen\'s LAMIA brood.');
          this._addLog && this._addLog('Hold the keep below. Thalosian ARCHERS line the walls; the four guardians are tower-bound; the Lake-Mem mill-dwarves and Nikkal\'s spear stand with thee. Beware the lamia-brood (ζ) — their bite is venomous.');
          this._addLog && this._addLog('To the NE: Lake Mem (mountain-fed, draining south) and its watermill. The Hall of Reservoirs floods thee with TP (' + (this.cfg.reservoirTP || 0) + ').');
          this._addLog && this._addLog('The Aggrynthian road comes in from the east, bridges the lake\'s foot, and bends to the city\'s East Gate. Old Thalos\' walls, scriptorium, and ziggurat stand below thy line.');
          this._addLog && this._addLog('◆ Press [O] to throw the Lake-Mem SLUICE (twice this battle): a flood roars down the channel and sweeps any of the Queen\'s host caught in it. ◆');
          // Drop the deeper lore via the transmission card if present.
          if (this.tCard && global.thalos_lamia_lore) {
            this.time.delayedCall(700, () => {
              try { this.tCard.show({ speaker: 'bargrivyek', lines:
                (global.thalos_lakemem_lore || []).concat(global.thalos_lamia_lore || []) }); } catch (e) {}
            });
          }
        } else {
          // v1.21.9: the FIRST Old-Thalos battle is the Infernite Queen's
          // FEINT — a probing wraith-tide she throws at the defences to
          // measure them before committing. She does NOT take the field
          // here; she watches from the mountains and will come in person
          // for the true assault (the vertical Fall of Old Thalos).
          this._addLog && this._addLog('This is a FEINT. The Infernite Queen has not taken the field — she throws a wraith-tide at the walls to measure thy guard, watching from the mountains.');
          this._addLog && this._addLog('Thou standest the corner-watch alone, by old custom. Blunt her probe, and she will be forced to come herself.');
        }
      } else if (global.RIXLOR && Array.isArray(global.RIXLOR.pets) && global.RIXLOR.pets.length) {
        const rixlorPos = (() => {
          const r = this.squads.find(s => s.side === 'F' && s.id === 'F1');
          return r ? { x: r.x || 8, y: r.y || 12 } : { x: 8, y: 12 };
        })();
        global.RIXLOR.pets.forEach((pet, i) => {
          // Lay them out in a small cluster around F1's flank.
          const offsets = [
            { dx:  1, dy:  1 }, { dx: -1, dy:  1 },
            { dx:  1, dy: -1 }, { dx: -1, dy: -1 },
            { dx:  2, dy:  0 }, { dx: -2, dy:  0 },
          ];
          const off = offsets[i % offsets.length];
          // v1.21.19: resolve the pet's ability (by kind) and fold it in.
          // v1.21.28: fall back to the void-ability table (so rare bazaar
          // beasts keep their gift even on a save loaded straight to battle).
          const ab = (global.PET_ABILITIES && global.PET_ABILITIES[pet.kind]) ||
                     (global.VOID_PET_ABILITIES && global.VOID_PET_ABILITIES[pet.kind]) || null;
          const baseHp = pet.hp || pet.maxhp || 12;
          const baseMax = pet.maxhp || pet.hp || 12;
          const sq = {
            id: 'P' + (i + 1),
            side: 'F',
            isPet: true,                  // flag for tinted glyph + log prefix
            kind: pet.kind,
            name: pet.name || 'thy companion',
            type: 'skirmisher',
            hp: baseHp + (ab && ab.maxhp ? ab.maxhp : 0),
            maxhp: baseMax + (ab && ab.maxhp ? ab.maxhp : 0),
            morale: 100,
            atk: (pet.atk || 4) + (ab && ab.atk ? ab.atk : 0),
            def: 1 + (ab && ab.def ? ab.def : 0),
            active: false,
            _void: !!pet._void,           // v1.21.26: rare void-bazaar beast
            x: rixlorPos.x + off.dx,
            y: rixlorPos.y + off.dy
          };
          if (ab) {
            sq.petAbility = ab.ability;
            if (ab.venom) sq._petVenom = true;     // poison-on-hit
            if (ab.burn) sq._petBurn = true;       // fire-tick on hit (uses venom upkeep)
            if (ab.regen) sq._petRegen = ab.regen; // heal/turn in upkeep
            if (ab.packAtk) sq._petPack = true;    // +ATK per nearby ally
          }
          // v1.21.25: pets carry their wound between fights too — only a
          // little heal-back at muster (the real mending is dockside).
          if (sq.hp < sq.maxhp) {
            sq.hp = Math.min(sq.maxhp, sq.hp + Math.round((sq.maxhp - sq.hp) * 0.15));
          }
          this.squads.push(sq);
        });
        this._addLog && this._addLog(global.RIXLOR.pets.length + ' tame companion(s) join thy line.');
        // v1.21.21: name each companion's ability so it isn't a secret.
        this.squads.filter(s => s.isPet && s.petAbility).forEach(s => {
          this._addLog && this._addLog('  ' + s.name + ' — ' + s.petAbility + '.');
        });
        // v1.20.5: surface the pet-scaling so the player sees why the
        // enemy looks bigger / tougher. The scaling itself happened
        // earlier during squad assembly.
        if (this._petScaleLog) {
          const psl = this._petScaleLog;
          if (psl.buffStr) {
            this._addLog && this._addLog('The enemy line takes thy menagerie in stride: ' + psl.buffStr + ' across the board.');
          }
          if (psl.reinforcements > 0) {
            this._addLog && this._addLog('Additional enemy squads detach to meet thee — ' +
                                         psl.reinforcements + ' reinforcement-line' +
                                         (psl.reinforcements > 1 ? 's' : '') + '.');
          }
        }
      }
      // ── end pet integration ───────────────────────────────────────────

      // v0.8.19: the persistent core projects into this Total-War genre.
      // If Rixlor has reached the elite tier (renown earned in ANY genre),
      // his own squad (F1) becomes a Kensai-style duelist-hero: bonus atk,
      // and a morale aura applied to friendly squads. This is the
      // Shogun:Total-War "elite general" analogue the design calls for.
      // v0.8.21: in the Act V siege, we use the FINALE projection — ALL
      // genre layers at once — and lift every guardian, not just F1.
      if (global.RIXLOR) {
        global.RIXLOR.enterGenre(this.cfg.isSiege ? 'finale' : 'battle');
        this._eliteBattle = global.RIXLOR.eliteEffect(this.cfg.isSiege ? 'finale' : 'battle');
        if (this.cfg.isSiege) {
          // Everything Rixlor became, fired at once.
          const fin = this._eliteBattle;
          const hero = this.squads.find(s => s.id === 'F1');
          if (hero) {
            hero.atk += (fin.heroAtk || 0);
            hero.def += Math.floor((fin.doctrines || 0));      // doctrines harden him
            hero.name = '★ ' + hero.name;
          }
          // Command rating lifts every friendly squad's atk; courtcraft
          // standing + nerve lift morale across the line.
          const cmdBonus = Math.floor((fin.command || 0) / 3);
          this.squads.filter(s => s.side === 'F').forEach(s => {
            s.atk += cmdBonus;
            s.morale = Math.min(130, s.morale + (fin.moraleAura || 0) + Math.floor((fin.nerve || 0) / 4));
          });
          this._siegeFinaleSummary = fin;
        } else if (this._eliteBattle.active) {
          const hero = this.squads.find(s => s.id === 'F1');
          if (hero) {
            hero.atk += this._eliteBattle.heroAtk;
            hero.name = '★ ' + hero.name + ' (Kensai)';
          }
          // Morale aura: lift all friendly squads' starting morale.
          this.squads.filter(s => s.side === 'F').forEach(s => {
            s.morale = Math.min(120, s.morale + this._eliteBattle.moraleAura);
          });
        }
      } else {
        this._eliteBattle = { active: false };
      }

      this.selectedId = null;
      this.turn = 'player';  // 'player' or 'enemy'
      this.turnCount = 1;
      this.victory = null;   // null | 'win' | 'loss'
      this._supplyMenuOpen = false; this._supplyOptions = null;  // v1.21.22
      this._distributeSpareGear();   // v1.21.23: loan spare worn-gear to the line

      // v1.1: tactic-point economy (DoaE TP/MTP analogue). TP scales with
      // Rixlor's renown rank; intellect (rank + doctrine mastery) scales
      // tactic power. The enemy leader has its own TP for the tactician duel.
      const rankIdx = (global.RIXLOR && global.RIXLOR.rankIndex) ? global.RIXLOR.rankIndex() : 0;
      this._rankIdx = rankIdx;   // v1.20.26: used by rank-scaled regen
      // v1.20.27: per-battle effectiveness bump. Late set-piece fights
      // make tactics genuinely powerful (the compensation for the
      // high stage cost). Rises a touch slower than stageCostMult so
      // efficiency-per-TP still degrades — no restored cheese.
      this._stageEffMult = ({
        rains: 1.0, glass: 1.0, hollow: 1.03, lava: 1.06, cinder: 1.12,
        lastdoor: 1.20, siege: 1.30, thalos: 1.42
      })[this.battleId] || 1.0;
      this._tp = (global.TacticSystem) ? global.TacticSystem.startingTP(rankIdx) : 10;
      // v1.20.27: the Hall of Reservoirs floods the Old Thalos keep with
      // TP. This battle overrides the normal scarce economy — the
      // guardians are bonded to the cisterns, so tactics flow freely
      // even though each costs a great deal at this stage.
      if (this.cfg.reservoirTP) {
        this._tp = Math.max(this._tp, this.cfg.reservoirTP);
        this._reservoirRegen = this.cfg.reservoirRegen || 4;
      }
      // v1.21.17: the Lake-Mem watermill penstock. Twice in the finale,
      // Rixlor may order the sluice thrown — a flood roars down the
      // south-draining channel and sweeps whatever stands in it.
      if (this.battleId === 'thalos') this._sluiceCharges = 2;
      this._tpMax = this._tp;
      this._casterIntel = rankIdx +
        ((global.RIXLOR && global.RIXLOR.layers) ? global.RIXLOR.layers.oneiromancy.doctrinesMastered : 0);
      this._knownDoctrines = (global.RIXLOR && global.RIXLOR.knownDoctrines)
        ? global.RIXLOR.knownDoctrines.slice() : ['fire', 'water'];
      // Enemy strategist TP. v1.5: every off-world battle has a named
      // tactician with its own starting_tp + tp_per_turn from
      // ENEMY_TACTICIANS. Siege/legacy fallback uses the old formula.
      let tCfgInit = null;
      if (global.ENEMY_TACTICIANS && this.cfg.tacticianKey) {
        tCfgInit = global.ENEMY_TACTICIANS[this.cfg.tacticianKey];
      }
      if (tCfgInit) {
        this._enemyTP = tCfgInit.starting_tp || 14;
        this._enemyTPPerTurn = tCfgInit.tp_per_turn || 5;
      } else {
        this._enemyTP = this.cfg.enemyCaster ? (12 + rankIdx * 2) : 0;
        this._enemyTPPerTurn = 0;
      }
      // v1.20.26: early-mid battles boost the enemy caster economy so
      // the commander actually contests the duel rather than being
      // out-spammed.
      if (this._earlyCasterTpMult && this._enemyTPPerTurn) {
        this._enemyTPPerTurn = Math.round(this._enemyTPPerTurn * this._earlyCasterTpMult);
        this._enemyTP = Math.round(this._enemyTP * this._earlyCasterTpMult);
      }
      this._tacticMenuOpen = false;
      this._tacticDisableAttack = 0;   // enemy turns with attacks suppressed
      this._tacticEnemyTacticsSealed = false;

      // Grid
      this.gridX = 12;
      this.gridY = 80;
      this._buildGridGfx();
      this._buildSquadSprites();
      this._buildHud();

      // Music
      global.MUSIC.playKey(this.cfg.bgmKey);

      // Pre-battle transmission
      this.tCard = new TransmissionCard(this);
      this.time.delayedCall(700, () => {
        this.tCard.show({
          speaker: 'bargrivyek',
          lines: global.BARGRIVYEK_TRANSMISSIONS[this.cfg.transmissionKey] ||
                 (global.SIEGE_LINES && global.SIEGE_LINES[this.cfg.transmissionKey]) || [],
          onClose: () => {
            // v0.8.21: the siege chains two more cards — the guardians
            // rallying, then Mehet's revelation — before the fight proper.
            if (this.cfg.isSiege && global.SIEGE_LINES) {
              this.tCard.show({
                speaker: 'bargrivyek',
                lines: global.SIEGE_LINES.siege_guardians,
                onClose: () => {
                  this.tCard.show({
                    speaker: 'bargrivyek',
                    lines: global.SIEGE_LINES.siege_mehet_reveal,
                    onClose: () => this._siegeBegins()
                  });
                }
              });
            } else {
              this._addLog('Battle begins. The doctrine of ' + this.cfg.doctrine + ' is in effect.');
              // v1.20.6: surface delayed spy-merchant reveals. If
              // Rixlor bought from (or sold to) a spy merchant whose
              // slip-up he didn't catch, word reaches him as combat
              // opens: the enemy line already studied the gear. He
              // can still win, but he knows the merchant betrayed him.
              if (global.RIXLOR && global.RIXLOR._pendingSpyReveals > 0) {
                const planet = global.RIXLOR._pendingSpyReveal_biome || 'the field';
                const tellAbout = global.RIXLOR._pendingSpyReveal_pet || 'the gear';
                const REVEALS = [
                  '⌬  Word reaches thee, mid-march: the merchant on ' + planet + ' was no merchant. The cage was bait — they had thee measured for fit. The line opposite thee knows what thou wearest.',
                  '⌬  A drill-sergeant in the enemy line wears the same buckle-pattern thou bought on ' + planet + '. The merchant was a quartermaster. The quartermaster was patient.',
                  '⌬  In a captured tally-roll: thy purchase on ' + planet + ' was logged. The "' + tellAbout + '" entry has a column for "subject\'s reach: confirmed."',
                  '⌬  An enemy banner-bearer salutes thee, ironically, as the lines close. The salute is the one the Sere Legion gives a successful field-test subject. Thou wert their field-test, Hewer.',
                  '⌬  A captured runner carried a thin folded note. It reads only: "The orc bought the bait. Knows nothing." It is signed in a merchant\'s hand.'
                ];
                const reveal = REVEALS[Math.floor(Math.random() * REVEALS.length)];
                this._addLog(reveal);
                // Reset the queue — one reveal per battle.
                global.RIXLOR._pendingSpyReveals = 0;
                global.RIXLOR._pendingSpyReveal_pet = null;
                global.RIXLOR._pendingSpyReveal_biome = null;
              }
              // v1.5: announce the named tactician + horrors on this field.
              const tactician = this.squads.find(s => s.side === 'E' && s.horror === 'tactician');
              if (tactician) {
                this._addLog('✦  ' + tactician.name + ' takes the field. The duel is opened.');
              }
              const horrors = this.squads.filter(s => s.side === 'E' && s.horror && s.horror !== 'tactician');
              if (horrors.length) {
                const names = [...new Set(horrors.map(h => h.name))];
                this._addLog('⚠  Among them walk: ' + names.join(', ') + '.');
              }
              if (this._minesGearBonus &&
                  (this._minesGearBonus.atk || this._minesGearBonus.def || this._minesGearBonus.hp)) {
                const b = this._minesGearBonus;
                const parts = [];
                if (b.atk) parts.push('+' + b.atk + ' atk');
                if (b.def) parts.push('+' + b.def + ' def');
                if (b.hp)  parts.push('+' + b.hp + ' hp');
                this._addLog("Rixlor's deep-won gear strengthens his squad: " + parts.join(', ') + '.');
              }
              if (this._minesLineBonus &&
                  (this._minesLineBonus.atk || this._minesLineBonus.def || this._minesLineBonus.hp)) {
                const l = this._minesLineBonus;
                const lp = [];
                if (l.atk) lp.push('+' + l.atk + ' atk');
                if (l.def) lp.push('+' + l.def + ' def');
                if (l.hp)  lp.push('+' + l.hp + ' hp');
                this._addLog('His veteran line, drilled by his example, also gains ' + lp.join(', ') + '.');
              }
              if (this._eliteBattle && this._eliteBattle.active) {
                this._addLog('★ The Kensai mantle is upon him — his squad is a duelist-hero.');
              }
              // v1.20.25: announce any battle-only item specials that
              // fired at battle start (pyre-seal / funeral-bell / cinder-step).
              if (this._battleStartNote && this._battleStartNote.length) {
                for (const note of this._battleStartNote) this._addLog('✦  ' + note);
              }
              // v1.5: seed the prescience-glow at battle start so it shows
              // from turn 1 if Rixlor has the gift and the tactician is
              // already at cast-threshold (starting_tp on most is ≥ cheapest).
              this._refreshPrescienceGlow();
            }
          }
        });
      });

      // Input
      this.input.keyboard.on('keydown', (e) => this._onKey(e));
      this.input.on('pointerdown', (p) => this._onPointer(p));

      // v0.8.13: shared Umoria-style help overlay (? to open)
      this.helpOverlay = new HelpOverlay(this, 'battle');
    }

    _buildGridGfx() {
      // v1.2: Strachey-style relief — each planet's terrain is rendered as
      // a geodetic CONTOUR overlay, hand-drawn topo-map fashion. Elevation
      // is computed per cell from the cfg.relief recipe; contour lines are
      // drawn between cells of different elevation bands; band fills are
      // tinted by elevation (lighter = higher). This replaces the prior
      // flat tinted grid + random sprinkles.
      const relief = this.cfg.relief || { kind: 'flat', levels: 1 };
      const cells = this._computeElevation(relief);   // [MAP_H][MAP_W] integer bands 0..levels-1
      const levels = relief.levels || 5;
      const base = this.cfg.terrainTint || 0x6a6a6a;

      // v1.21.33: TACTICAL INSERT. If this battle has a painted map, lay it
      // under the field — it's already rotated so its long axis is
      // horizontal — sized to cover the logical grid rect exactly so the
      // cells align to the art's bounds. The procedural topo overlay
      // (band fills, contours, terrain glyphs) is suppressed where the
      // insert shows; a thin scrim keeps the unit glyphs readable.
      const hasInsert = !!(this.cfg.battleMapKey && this.textures.exists(this.cfg.battleMapKey));
      if (hasInsert) {
        const gw = MAP_W * TILE, gh = MAP_H * TILE;
        this.add.image(this.gridX, this.gridY, this.cfg.battleMapKey)
          .setOrigin(0, 0).setDepth(1).setDisplaySize(gw, gh);
        this.add.rectangle(this.gridX, this.gridY, gw, gh, 0x000000, 0.24)
          .setOrigin(0, 0).setDepth(1.4);
      }

      // Band fills: light additive tint at higher elevations, slight dark
      // shadow at the very lowest. Drawn under everything. (Skipped when a
      // painted insert is present.)
      if (!hasInsert) {
        const fills = this.add.graphics().setDepth(2);
        for (let y = 0; y < MAP_H; y++) {
          for (let x = 0; x < MAP_W; x++) {
            const v = cells[y][x];
            const ratio = v / Math.max(1, (levels - 1));   // 0..1
            // Alpha rises with elevation; mid-grey, NOT recoloured, so dark bgs stay dark.
            const alpha = 0.04 + ratio * 0.18;
            fills.fillStyle(base, alpha);
            fills.fillRect(this.gridX + x * TILE, this.gridY + y * TILE, TILE, TILE);
          }
        }
      }

      // Gridlines: keep, but very faint (a touch stronger over a painted
      // insert so the tactical cells stay legible against the art).
      const grid = this.add.graphics().setDepth(2.5);
      grid.lineStyle(1, hasInsert ? 0xffffff : base, hasInsert ? 0.18 : 0.15);
      for (let i = 0; i <= MAP_W; i++) {
        grid.moveTo(this.gridX + i * TILE, this.gridY);
        grid.lineTo(this.gridX + i * TILE, this.gridY + MAP_H * TILE);
      }
      for (let j = 0; j <= MAP_H; j++) {
        grid.moveTo(this.gridX, this.gridY + j * TILE);
        grid.lineTo(this.gridX + MAP_W * TILE, this.gridY + j * TILE);
      }
      grid.strokePath();

      // Contour lines: drawn between adjacent cells of different bands.
      // Higher-elevation edges drawn brighter; this gives the Strachey look.
      // (Skipped when a painted insert supplies its own relief.)
      const contours = this.add.graphics().setDepth(3);
      if (!hasInsert) for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          const v = cells[y][x];
          // East neighbor
          if (x < MAP_W - 1) {
            const ve = cells[y][x + 1];
            if (ve !== v) {
              const hi = Math.max(v, ve);
              const a = 0.32 + (hi / Math.max(1, levels - 1)) * 0.45;
              contours.lineStyle(1.5, base, a);
              contours.moveTo(this.gridX + (x + 1) * TILE, this.gridY + y * TILE);
              contours.lineTo(this.gridX + (x + 1) * TILE, this.gridY + (y + 1) * TILE);
              contours.strokePath();
            }
          }
          // South neighbor
          if (y < MAP_H - 1) {
            const vs = cells[y + 1][x];
            if (vs !== v) {
              const hi = Math.max(v, vs);
              const a = 0.32 + (hi / Math.max(1, levels - 1)) * 0.45;
              contours.lineStyle(1.5, base, a);
              contours.moveTo(this.gridX + x * TILE, this.gridY + (y + 1) * TILE);
              contours.lineTo(this.gridX + (x + 1) * TILE, this.gridY + (y + 1) * TILE);
              contours.strokePath();
            }
          }
        }
      }

      // Sparse terrain glyphs as before — but place them on the LOW band
      // (the basin floor / coastal flats), so they read as a feature of the
      // terrain rather than random sprinkle.
      const lowBand = 0;
      let placed = 0;
      if (!hasInsert) for (let tries = 0; tries < 300 && placed < 40; tries++) {
        const x = Math.floor(Math.random() * MAP_W);
        const y = Math.floor(Math.random() * MAP_H);
        if (cells[y][x] !== lowBand) continue;
        this.add.text(
          this.gridX + x * TILE + TILE/2,
          this.gridY + y * TILE + TILE/2,
          this.cfg.terrainSym,
          { fontFamily: '"Courier New", monospace', fontSize: '14px',
            color: '#' + base.toString(16).padStart(6,'0') }
        ).setOrigin(0.5).setDepth(4).setAlpha(0.35);
        placed++;
      }

      // Tiny "compass + planet label" in the corner so the player sees WHICH
      // world this is — the off-world identity we want surfaced.
      if (this.cfg.planet) {
        const lblTxt = '· ' + this.cfg.planet + ' ·';
        if (hasInsert) {
          // Over painted art the dim terrain-tint label disappears — give
          // it a small dark chip and light text so it stays readable.
          const lbl = this.add.text(this.gridX + 6, this.gridY + 5, lblTxt, {
            fontFamily: '"Courier New", monospace', fontSize: '11px',
            color: '#e8e2d0', backgroundColor: '#000000', padding: { x: 4, y: 2 }
          }).setDepth(4.5).setAlpha(0.82);
          lbl.setName && lbl.setName('planetLabel');
        } else {
          this.add.text(this.gridX + 4, this.gridY + 4, lblTxt, {
            fontFamily: '"Courier New", monospace', fontSize: '11px',
            color: '#' + base.toString(16).padStart(6, '0')
          }).setDepth(4).setAlpha(0.7);
        }
      }

      // v1.20.28: DWARF-FORTRESS-STYLE LAKE MEM + WATERMILL (thalos only).
      // A long north-south lake to the NE of the keep, fed from the
      // Infernite Mountains at its head (north) and spilling south into
      // a river. DF map conventions: ≈ deep water, ~ shallows, , reed-
      // shore (shallow east bank), ▲ stone-shore (steep west bank), and
      // a small rectangular watermill (█ walls, ‡ wheel, = penstock) at
      // the lake's north head.
      if (this.battleId === 'thalos') {
        this._drawThalosTerrain();   // v1.21.9: road, bridge, walls, town
        this._drawLakeMem();
      }
    }

    // v1.21.9: Old Thalos surrounds — drawn UNDER the allied units (low
    // depth) in a gray, 1980s-arcade line-drawing idiom: the city walls,
    // a tiny town (scriptorium + ziggurat), and the Aggrynthian road that
    // comes in from the east, bridges the south end of Lake Mem, bends
    // once south, then runs west into the city's east gate.
    _drawThalosTerrain() {
      const cx = MAP_W - 5;                 // Lake Mem column (matches _drawLakeMem)
      const GRAY = '#6a6a72', GRAYD = '#52525a';
      const ROAD = '#9a875a', BRIDGE = '#b89a6a';
      const put = (gx, gy, ch, color, alpha, size) => {
        if (gx < 0 || gy < 0 || gx >= MAP_W || gy >= MAP_H) return;
        this.add.text(this.gridX + gx * TILE + TILE / 2,
                      this.gridY + gy * TILE + TILE / 2, ch, {
          fontFamily: '"Courier New", monospace', fontSize: (size || 13) + 'px',
          color: color
        }).setOrigin(0.5).setDepth(3).setAlpha(alpha == null ? 0.5 : alpha);
      };
      const label = (gx, gy, txt, color, size) => {
        this.add.text(this.gridX + gx * TILE + TILE / 2,
                      this.gridY + gy * TILE + TILE / 2, txt, {
          fontFamily: '"Courier New", monospace', fontSize: (size || 8) + 'px',
          color: color, align: 'center' }).setOrigin(0.5).setDepth(5).setAlpha(0.6);
      };

      // ── OLD THALOS CITY WALLS (gray line-drawing) enclosing the keep ──
      // The allied units start inside this box (x11..25, y15..20); the
      // wall frames them and opens an EAST GATE where the road arrives.
      const wx0 = 9, wy0 = 13, wx1 = 27, wy1 = 21;
      for (let x = wx0; x <= wx1; x++) {            // N & S curtain
        put(x, wy0, '─', GRAY, 0.45);
        put(x, wy1, '─', GRAY, 0.45);
      }
      for (let y = wy0; y <= wy1; y++) {            // W & E curtain
        put(wx0, y, '│', GRAY, 0.45);
        if (y < 17 || y > 19) put(wx1, y, '│', GRAY, 0.45);   // gate gap y17-19
      }
      put(wx0, wy0, '┌', GRAY, 0.55); put(wx1, wy0, '┐', GRAY, 0.55);
      put(wx0, wy1, '└', GRAY, 0.55); put(wx1, wy1, '┘', GRAY, 0.55);
      // east-gate flanking towers + a faint portcullis bar
      put(wx1, 16, '╔', GRAYD, 0.6); put(wx1, 20, '╚', GRAYD, 0.6);
      put(wx1, 18, '╫', GRAYD, 0.5);    // the open gate (portcullis raised)
      label(18, wy0 - 0.0, 'OLD  THALOS', '#8a8a92', 9);
      label(wx1 + 0.2, 15, 'E.\nGate', '#9a9aa2', 7);

      // ── THE TOWN (very simple, procedural line-drawing) ──
      // Scriptorium: a small hall in the SW interior.
      const sx = 11, sy = 20;
      put(sx,   sy, '┌', GRAY, 0.5); put(sx+1, sy, '─', GRAY, 0.5); put(sx+2, sy, '┐', GRAY, 0.5);
      put(sx,   sy+1, '└', GRAY, 0.45); put(sx+1, sy+1, '─', GRAY, 0.45); put(sx+2, sy+1, '┘', GRAY, 0.45);
      label(sx+1, sy + 1.7, 'scriptorium', '#9a9aa2', 7);
      // Ziggurat: stepped tiers immediately EAST of the scriptorium
      // (adjacent, as asked) — three shrinking courses.
      const zx = 15, zy = 20;
      put(zx,   zy,   '▙', GRAY,  0.5); put(zx+1, zy,   '█', GRAYD, 0.45); put(zx+2, zy,   '▟', GRAY, 0.5);
      put(zx,   zy-1, ' ', GRAY,  0);   put(zx+1, zy-1, '▆', GRAYD, 0.5);
      put(zx+1, zy-2, '▂', GRAY,  0.45);
      label(zx+1, zy + 0.9, 'ziggurat', '#9a9aa2', 7);

      // ── THE AGGRYNTHIAN ROAD ──
      // Enters from the EAST edge, bridges the SOUTH end of Lake Mem,
      // bends once SOUTH, then turns WEST into the east gate.
      const roadY = 12;                     // crossing row (near lake bottom=13)
      for (let x = MAP_W - 1; x >= cx + 2; x--) put(x, roadY, '═', ROAD, 0.55);
      label(MAP_W - 2, roadY - 1, 'to\nAggrynthia →', '#b8a572', 7);
      // bridge across the lake channel (cx-1..cx+1)
      for (let x = cx - 1; x <= cx + 1; x++) put(x, roadY, '╪', BRIDGE, 0.8);
      label(cx, roadY - 1, 'bridge', '#caa874', 7);
      // west of the lake, a short run then a bend south
      for (let x = cx - 2; x >= 28; x--) put(x, roadY, '═', ROAD, 0.55);
      put(28, roadY, '╗', ROAD, 0.7);
      for (let y = roadY + 1; y < 18; y++) put(28, y, '║', ROAD, 0.55);   // southward bend
      put(28, 18, '╝', ROAD, 0.7);
      for (let x = 27; x >= wx1; x--) put(x, 18, '═', ROAD, 0.6);          // west into the gate
    }

    // v1.20.28: render Lake Mem + the mill in the NE of the battlefield.
    _drawLakeMem() {
      const cx = MAP_W - 5;           // lake column (NE)
      const top = 0, bot = 13;        // long N-S extent (head north → river south)
      const put = (gx, gy, ch, color, alpha, size) => {
        if (gx < 0 || gy < 0 || gx >= MAP_W || gy >= MAP_H) return;
        this.add.text(this.gridX + gx * TILE + TILE / 2,
                      this.gridY + gy * TILE + TILE / 2, ch, {
          fontFamily: '"Courier New", monospace', fontSize: (size || 15) + 'px',
          color: color
        }).setOrigin(0.5).setDepth(4).setAlpha(alpha == null ? 0.8 : alpha);
      };
      // Water body: a 3-wide channel, deep in the middle, shallows at edge.
      for (let y = top + 1; y <= bot; y++) {
        put(cx - 1, y, '~', '#3a6a9a', 0.6);     // shallow west
        put(cx,     y, '≈', '#2a589a', 0.85);    // deep
        put(cx + 1, y, '~', '#3a6a9a', 0.6);     // shallow east
      }
      // Shores: stone-shore (steep) on the west, reed-shore on the east.
      for (let y = top + 1; y <= bot; y++) {
        if (y % 2 === 0) put(cx - 2, y, '▲', '#6a6a72', 0.5);   // stone west bank
        if (y % 2 === 1) put(cx + 2, y, ',', '#5a7a3a', 0.55);  // reed east bank
      }
      // Head (north): mountain-fed inflow.
      put(cx, top, '≋', '#a0c8e0', 0.8);
      put(cx - 1, top, '▲', '#7a7a82', 0.6);
      put(cx + 1, top, '▲', '#7a7a82', 0.6);
      // South end: lake narrows and SPILLS into a river running off-map.
      put(cx, bot + 1, '~', '#2a589a', 0.8);
      put(cx, bot + 2, '≈', '#2a589a', 0.7);
      put(cx - 1, bot + 2, '~', '#3a6a9a', 0.5);
      // The WATERMILL: a small rectangle just NORTH of the lake head,
      // with a penstock intake (=) drawing water down to the wheel (‡).
      const mx = cx - 1, my = top;   // mill sits at/above the head, slightly west
      // tiny 3x2 rectangular works above the head
      for (let dx = -1; dx <= 1; dx++) {
        put(mx + dx, my - 2, '█', '#7a6a4a', 0.7, 13);
        put(mx + dx, my - 1, (dx === 0 ? '‡' : '█'), dx === 0 ? '#c8c8d0' : '#7a6a4a', 0.8, 13);
      }
      // penstock intake leading water from the mill down into the lake head
      put(mx + 2, my - 1, '=', '#9a9aa8', 0.7, 13);
      put(cx, top - 0, '≋', '#a0c8e0', 0.8);
      // labels (faint, DF-map style)
      this.add.text(this.gridX + (cx) * TILE + TILE / 2,
                    this.gridY + (Math.floor((top + bot) / 2)) * TILE + TILE / 2,
        'Lake\nMem', { fontFamily: '"Courier New", monospace', fontSize: '9px',
          color: '#a0c0d8', align: 'center' }).setOrigin(0.5).setDepth(5).setAlpha(0.55);
      this.add.text(this.gridX + (mx) * TILE,
                    this.gridY + (my - 3) * TILE + TILE / 2,
        'mill', { fontFamily: '"Courier New", monospace', fontSize: '8px',
          color: '#c8b890' }).setDepth(5).setAlpha(0.6);
    }

    // v1.2: build an elevation field for the battle's grid from the cfg
    // recipe. Each cell gets an integer band 0..(levels-1). The functions
    // here are the per-planet relief shapes; new planets can drop in new
    // kinds without touching _buildGridGfx.
    //
    // v1.3: dispatches through ReliefWasm if available (significantly faster
    // numeric inner loop, deterministic noise). JS path below is the spec
    // reference and the fallback.
    _computeElevation(relief) {
      const levels = relief.levels || 5;
      const cx = MAP_W * (relief.centerX !== undefined ? relief.centerX : 0.5);
      const cy = MAP_H * (relief.centerY !== undefined ? relief.centerY : 0.5);
      const maxR = Math.hypot(MAP_W, MAP_H) * 0.55;
      const jitter = relief.jitter || 0.8;

      // ── WASM fast path ─────────────────────────────────────────────────
      if (global.ReliefWasm && global.ReliefWasm.available()) {
        let raw = null;
        try {
          const RAD = ['basin', 'caldera', 'shield', 'walls'];
          const LIN = ['ridge_coast', 'causeway', 'terraces'];
          if (RAD.indexOf(relief.kind) >= 0) {
            const ringsOrCrack = (relief.kind === 'walls') ? (relief.rings || 3)
                                : (relief.kind === 'shield' && relief.cracked ? 1 : 0);
            raw = global.ReliefWasm.computeRadial(relief.kind, cx, cy, maxR, ringsOrCrack, jitter, MAP_W, MAP_H);
          } else if (LIN.indexOf(relief.kind) >= 0) {
            let p0 = 0, p1 = 0, axisIsX = 0;
            if (relief.kind === 'ridge_coast')      { p0 = relief.highX || 0.18; p1 = relief.lowX || 0.82; }
            else if (relief.kind === 'causeway')    { p0 = relief.axisX || 0.50; }
            else if (relief.kind === 'terraces')    { p0 = relief.steps || 5;     axisIsX = relief.axis === 'x' ? 1 : 0; }
            raw = global.ReliefWasm.computeLinear(relief.kind, p0, p1, axisIsX, jitter, MAP_W, MAP_H);
          }
        } catch (e) {
          console.warn('[BattleScene] WASM elevation failed for', relief.kind, '→ JS fallback:', e.message);
          raw = null;
        }
        if (raw) {
          const cells2D = [];
          for (let y = 0; y < MAP_H; y++) {
            const row = [];
            for (let x = 0; x < MAP_W; x++) {
              const v = raw[y * MAP_W + x];
              const banded = Math.round(v * (levels - 1));
              row.push(Math.max(0, Math.min(levels - 1, banded)));
            }
            cells2D.push(row);
          }
          return cells2D;
        }
        // Unrecognised kind or WASM threw → drop through to JS path.
      }

      // ── JS reference path (fallback) ──────────────────────────────────
      const cells = [];

      const noise = (x, y) => {
        // Cheap deterministic hash so reloads look the same.
        const s = Math.sin((x * 12.9898 + y * 78.233) * 43758.5453);
        return (s - Math.floor(s) - 0.5) * jitter;
      };

      const bandFromRatio = (r) => {
        const v = Math.round(r * (levels - 1));
        return Math.max(0, Math.min(levels - 1, v));
      };

      for (let y = 0; y < MAP_H; y++) {
        const row = [];
        for (let x = 0; x < MAP_W; x++) {
          let h;
          switch (relief.kind) {
            case 'ridge_coast': {
              // High at relief.highX, sloping to low at relief.lowX.
              const hx = MAP_W * relief.highX;
              const lx = MAP_W * relief.lowX;
              const t = (x - hx) / (lx - hx);
              h = 1 - Math.max(0, Math.min(1, t));   // 1 at ridge, 0 at coast
              h += noise(x, y) * 0.18;
              break;
            }
            case 'shield': {
              // Radial shield plate: high near center, falling off.
              const d = Math.hypot(x - cx, y - cy);
              h = 1 - d / maxR;
              h += noise(x, y) * 0.15;
              // Cracked: a few fissures cutting through bands.
              if (relief.cracked) {
                const crack = Math.abs(Math.sin((x + y * 0.7) * 0.6));
                if (crack < 0.06) h -= 0.25;
              }
              break;
            }
            case 'basin': {
              // Low center, ringed: invert shield.
              const d = Math.hypot(x - cx, y - cy);
              h = d / maxR;
              h += noise(x, y) * 0.16;
              break;
            }
            case 'caldera': {
              // Volcanic cone with a LOW crater at the very center.
              const d = Math.hypot(x - cx, y - cy);
              const cone = 1 - d / maxR;
              const crater = (d < maxR * 0.18) ? (1 - d / (maxR * 0.18)) * 0.55 : 0;
              h = cone - crater;
              h += noise(x, y) * 0.12;
              break;
            }
            case 'terraces': {
              // Parallel rises along the chosen axis.
              const steps = relief.steps || 5;
              const along = (relief.axis === 'x') ? x / MAP_W : y / MAP_H;
              h = Math.floor(along * steps) / Math.max(1, steps - 1);
              h += noise(x, y) * 0.10;
              break;
            }
            case 'causeway': {
              // A sheer ridge bisecting the map; sharp drop either side.
              const ax = MAP_W * relief.axisX;
              const d = Math.abs(x - ax);
              h = 1 - Math.min(1, d / (MAP_W * 0.18));
              h += noise(x, y) * 0.10;
              break;
            }
            case 'walls': {
              // Annular city walls — concentric rings at integer radii.
              const d = Math.hypot(x - cx, y - cy);
              const rings = relief.rings || 3;
              const t = d / maxR;
              h = 0.5 + 0.5 * Math.cos(t * Math.PI * rings);
              h += noise(x, y) * 0.08;
              break;
            }
            default:
              h = 0.5 + noise(x, y) * 0.3;
          }
          row.push(bandFromRatio(h));
        }
        cells.push(row);
      }
      return cells;
    }

    _attachHpBar(s, px, py) {
      const bw = 18;
      s.hpBg = this.add.rectangle(px, py + 14, bw + 2, 4, 0x0b0806, 0.85)
        .setOrigin(0.5).setDepth(10.5);
      s.hpBar = this.add.rectangle(px - bw / 2, py + 14, bw, 2,
        s.side === 'F' ? 0x6ad08a : 0xe06a5a, 0.95)
        .setOrigin(0, 0.5).setDepth(10.6);
      this._updateHpBar(s);
    }

    _updateHpBar(s) {
      if (!s || !s.hpBar || !s.hpBg) return;
      const alive = s.hp > 0;
      s.hpBg.setVisible(alive);
      s.hpBar.setVisible(alive);
      if (!alive) return;
      const max = Math.max(1, this._maxHp(s));
      const frac = Math.max(0, Math.min(1, s.hp / max));
      s.hpBar.width = Math.max(1, Math.round(18 * frac));
      const col = frac >= 0.6 ? (s.side === 'F' ? 0x6ad08a : 0xe07058)
                : frac >= 0.3 ? 0xe8b848 : 0xe03a3a;
      s.hpBar.setFillStyle(col, 0.95);
    }

    _popFloat(sq, text, color, dy) {
      if (!sq) return;
      const px = (sq.glyph && sq.glyph.x) || (this.gridX + sq.x * TILE + TILE / 2);
      const py = (sq.glyph && sq.glyph.y) || (this.gridY + sq.y * TILE + TILE / 2);
      const t = this.add.text(px, py - 10, text, {
        fontFamily: '"Courier New", monospace',
        fontSize: '12px', fontStyle: 'bold',
        color: color || '#ffe7a0',
        stroke: '#000000', strokeThickness: 3
      }).setOrigin(0.5).setDepth(42);
      this.tweens.add({
        targets: t, y: py - (dy || 34), alpha: 0,
        duration: 720, ease: 'Quad.easeOut',
        onComplete: () => { try { t.destroy(); } catch (e) {} }
      });
    }

    _battleArrowFlash(ax, ay, bx, by, color) {
      const x1 = this.gridX + ax * TILE + TILE / 2, y1 = this.gridY + ay * TILE + TILE / 2;
      const x2 = this.gridX + bx * TILE + TILE / 2, y2 = this.gridY + by * TILE + TILE / 2;
      const ln = this.add.line(0, 0, x1, y1, x2, y2, color || 0xffe098, 0.9)
        .setOrigin(0, 0).setLineWidth(2).setDepth(38);
      this.tweens.add({
        targets: ln, alpha: 0, duration: 280,
        onComplete: () => { try { ln.destroy(); } catch (e) {} }
      });
    }

    _buildSquadSprites() {
      for (const s of this.squads) {
        const px = this.gridX + s.x * TILE + TILE/2;
        const py = this.gridY + s.y * TILE + TILE/2;
        // Selection ring
        s.ring = this.add.circle(px, py, TILE * 0.55, 0xb8893c, 0)
                        .setStrokeStyle(2, 0xb8893c, 1).setVisible(false).setDepth(8);
        // Glyph. v1.5: horror creatures get distinct glyphs (Ψ, Σ, Ω, ʘ)
        // and a violet/sickly color so the player reads them as horror.
        // Named tacticians get a crown ✦ + a brighter ember color.
        let glyph;
        let glyphColor = s.side === 'F' ? '#d8c9a7' : this.cfg.enemyGlyphColor;
        if (s.side === 'E' && s.horror === 'tactician') {
          glyph = '✦';
          glyphColor = '#e85aff';
        } else if (s.side === 'E' && s.horror) {
          // pick a glyph per horror kind for at-a-glance read
          const HG = {
            drowned_murmurer: 'Ψ',
            glass_reflective: 'Δ',
            funeral_shoal:    '≈',
            cinder_husk:      'ʘ',
            brokers_tally:    '§',
            hinge_wraith:     'Σ',
            lamia:            'ζ'   // serpent-coil (the Queen's brood) — distinct from brokers_tally
          };
          glyph = HG[s.horror] || 'Ω';
          glyphColor = '#c878e0';      // sickly violet — reads as "wrong"
        } else {
          glyph = s.side === 'F'
            ? (s.type === 'skirmisher' ? '▲' : '■')
            : (s.type === 'skirmisher' ? '△' : '□');
        }
        s.glyph = this.add.text(px, py, glyph, {
          fontFamily: '"Courier New", monospace', fontSize: '22px',
          color: glyphColor
        }).setOrigin(0.5).setDepth(10);
        // Label
        s.label = this.add.text(px, py - 16,
          s.id, {
            fontFamily: '"Courier New", monospace', fontSize: '9px',
            color: s.side === 'F' ? '#b8893c' : '#aa6a4a'
          }).setOrigin(0.5).setDepth(11);
        this._attachHpBar(s, px, py);
      }
    }

    // v0.8.22: recolor surviving enemy glyphs to a wraith hue after fusion.
    _refreshSquadGlyphs() {
      this.squads.filter(s => s.side === 'E' && s.hp > 0 && s.glyph).forEach(s => {
        s.glyph.setColor(s.id === 'E7' ? '#d0b0ff' : '#8a7ab0');
      });
    }

    _buildHud() {
      const W = this.W;
      const headerY = 14;
      // v1.20.29: the FINALE (thalos) gets a shinier, brighter, more
      // colourful HUD than the earlier battles. Gold title with a glow
      // backing, jewel-toned subtitle, a corner gem-frame, and a pulsing
      // reservoir-TP banner.
      const finale = (this.battleId === 'thalos');
      if (finale) {
        // glowing backing bar behind the title
        const bar = this.add.rectangle(W / 2, headerY + 14, W * 0.66, 56, 0x2a1438, 0.55).setDepth(19);
        this.tweens.add({ targets: bar, fillAlpha: { from: 0.55, to: 0.30 }, duration: 1600, yoyo: true, repeat: -1 });
        const title = this.add.text(W / 2, headerY, this.cfg.title, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '28px', color: '#ffe7a0', fontStyle: 'italic',
          stroke: '#a8501a', strokeThickness: 2,
          shadow: { offsetX: 0, offsetY: 0, color: '#ffb030', blur: 18, fill: true }
        }).setOrigin(0.5).setDepth(21);
        // v1.34 CRASH-002 fix: NEVER call title.setColor() on a repeating timer
        // (canvas redraw churn). Use pure GPU alpha/scale shimmer instead.
        this.tweens.add({
          targets: title, alpha: { from: 1, to: 0.82 }, scale: { from: 1, to: 1.02 },
          duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });
        this.add.text(W / 2, headerY + 30, this.cfg.subtitle, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '13px', color: '#e0b0ff', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(21);
        // jewelled corner gems — each corner a distinct jewel tone
        const gemPal = ['#ff6080', '#60c0ff', '#ffd060', '#80ffa0'];  // ruby/sapphire/topaz/emerald
        [[18, 18], [W - 18, 18], [18, this.H - 18], [W - 18, this.H - 18]].forEach((p, i) => {
          const g = this.add.text(p[0], p[1], '✦', {
            fontFamily: '"Courier New", monospace', fontSize: '18px',
            color: gemPal[i % gemPal.length]
          }).setOrigin(0.5).setDepth(22);
          this.tweens.add({ targets: g, alpha: { from: 1, to: 0.4 }, scale: { from: 1, to: 1.3 },
            duration: 900 + i * 120, yoyo: true, repeat: -1 });
        });
      } else {
        this.add.text(W/2, headerY, this.cfg.title, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '24px', color: '#b8893c', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(20);
        this.add.text(W/2, headerY + 28, this.cfg.subtitle, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '13px', color: '#88c8c0', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(20);
      }

      // Squad-info panel (right side)
      const x0 = this.gridX + MAP_W * TILE + 18;
      this.hudSquadInfo = this.add.text(x0, 80, 'Click a squad to select.', {
        fontFamily: '"Courier New", monospace', fontSize: '11px',
        color: finale ? '#fce8c0' : '#d8c9a7', lineSpacing: 2,
        wordWrap: { width: W - x0 - 14 }
      }).setDepth(20);

      // Log (v1.34: dynamically positioned below hudSquadInfo and clipped above #np-band)
      this.hudLog = this.add.text(x0, 356, '', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '11px', color: finale ? '#c8b0e0' : '#a89878', lineSpacing: 3,
        wordWrap: { width: W - x0 - 14 }
      }).setDepth(20);
      if (!this.logLines) this.logLines = [];
      this._layoutHudLog();

      // v1.20.29: finale reservoir-TP banner — a bright, pulsing strip.
      if (finale) {
        this._reservoirBanner = this.add.text(x0, 60,
          '◆ HALL OF RESERVOIRS — TP flows ◆', {
          fontFamily: '"Courier New", monospace', fontSize: '11px',
          color: '#9af0ff', backgroundColor: '#10324a', padding: { x: 6, y: 2 }
        }).setDepth(21);
        this.tweens.add({ targets: this._reservoirBanner, alpha: { from: 1, to: 0.55 },
          duration: 1100, yoyo: true, repeat: -1 });
      }

      // Help — v1.34: docked cleanly beneath the battlefield map (bottom-left)
      // so the bottom-right #np-band Music Display never obscures battle controls.
      const helpY = Math.min(this.H - 36, this.gridY + MAP_H * TILE + 12);
      this.add.text(this.gridX, helpY,
        'Click squad: select  ·  Click tile: move  ·  Click enemy: attack/shoot\n' +
        '[T] tactics   [F/W] stance   [J] leap   [H] taunt   [I] items   [Z] zap   [E] end   [M] music   [ESC] quit', {
        fontFamily: '"Courier New", monospace', fontSize: '10px',
        color: finale ? '#a696d0' : '#8a7a62', lineSpacing: 4
      }).setDepth(20);
    }

    _onKey(e) {
      if (this.tCard && this.tCard.active) return;
      if (this.helpOverlay && this.helpOverlay.active) return;
      if (this.victory) {
        if (this._awaitingMehetChoice) return;  // v0.8.23: must choose first
        // v1.20.29: the Thalos climax cinematic ('climax') only accepts
        // SPACE once the New Thalos vision has fully rendered.
        if (this.victory === 'climax') {
          if (this._climaxDone && (e.key === ' ' || e.key === 'Enter')) {
            if (global.SFX) global.SFX.click();
            // v1.20.30: two-stage tail — New Thalos glimpse, then the
            // Lake Mem coda (the present-day final image), then epilogue.
            if (this._climaxStage === 'newthalos') {
              this._climaxStage = 'transition';
              this._lakeMemCoda();
              return;
            }
            this._proceedAfterBattle();
          }
          return;
        }
        if (e.key === ' ' || e.key === 'Enter') {
          if (global.SFX) global.SFX.click();
          this._proceedAfterBattle();
        }
        return;
      }
      global.MUSIC.resumeIfNeeded();
      if (e.key === '?') { this.helpOverlay.show(); return; }
      // v1.21.22: supply menu (issue items). Modal while open.
      if (this._supplyMenuOpen) {
        if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'I' || e.key === 'i') {
          this._closeSupplyMenu(); return;
        }
        if (/^[1-9]$/.test(e.key)) { this._useSupply(parseInt(e.key, 10) - 1); return; }
        return;  // modal
      }
      if (e.key === 'I' || e.key === 'i') { this._openSupplyMenu(); return; }
      if (e.key === 'Z' || e.key === 'z') { this._battleZapWand(); return; }   // v1.21.24
      // v1.1: tactic menu. T opens/closes; 1-9 cast the listed tactic.
      if (this._tacticMenuOpen) {
        if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'T' || e.key === 't') {
          this._closeTacticMenu(); return;
        }
        if (/^[1-9]$/.test(e.key)) {
          this._castFromMenu(parseInt(e.key, 10) - 1); return;
        }
        return;  // menu is modal
      }
      if (e.key === 'T' || e.key === 't') { this._openTacticMenu(); return; }
      // v1.34: per-squad Fire / Water doctrine stance (promised in HelpOverlay).
      if (e.key === 'F' || e.key === 'f') { this._setSquadStance('fire'); return; }
      if (e.key === 'W' || e.key === 'w') { this._setSquadStance('water'); return; }
      // v1.34: hinge_key single-combat taunt (previously flagged at battle start, now wired).
      if (e.key === 'H' || e.key === 'h') { this._hingeKeyTaunt(); return; }
      // v1.20.26: J = skirmisher jump-behind (Wizardry thief-style leap
      // behind the enemy line for a backstab).
      if (e.key === 'J' || e.key === 'j') { this._skirmisherJump(); return; }
      // v1.21.17: O = open the Lake-Mem sluice (Thalos finale only).
      if ((e.key === 'O' || e.key === 'o') && this.battleId === 'thalos') {
        this._openSluice(); return;
      }
      if (e.key === 'E' || e.key === 'e') {
        if (global.SFX) global.SFX.click();
        this._endPlayerTurn();
        return;
      }
      // v1.9: in-battle item use. Pulls from RIXLOR.inventory if present
      // (Mines inventory carried through scenes). Effects are simplified
      // from the Mines version — a heal_potion fully restores Rixlor;
      // an antidote_herb or cure_potion clears his stun/turncoat; a
      // scroll_ward applies a 1-turn damage shield to the friendly line.
      if (e.key === 'q' || e.key === 'Q') { this._battleQuaff(); return; }
      if (e.key === 'r') { this._battleReadScroll(); return; }
      if (e.key === 'M' || e.key === 'm') { global.MUSIC.shuffle(); return; }
      if (e.key === 'N') {
        if (global.SFX) global.SFX.toggleMuted();
        return;
      }
      if (e.key === 'Escape' || e.key === 'Backspace') { this._confirmAbort(); return; }
    }

    // v1.34: declare per-squad Fire or Water tactical stance (promised in HelpOverlay).
    _setSquadStance(stance) {
      if (this.turn !== 'player' || this.victory) return;
      const sel = this._selectedSquad();
      if (!sel) { this._addLog('Select a friendly squad first, then press [F] Fire or [W] Water.'); return; }
      sel._stance = stance;
      if (stance === 'fire') {
        this._addLog('✦ ' + sel.name + ' takes FIRE stance (+20% advance strike).');
        this._popFloat(sel, 'FIRE!', '#fa9a3a');
        if (global.SFX && global.SFX.flame) global.SFX.flame();
      } else {
        this._addLog('✦ ' + sel.name + ' takes WATER stance (+25% flank, braced guard).');
        this._popFloat(sel, 'WATER!', '#70c8f0');
        if (global.SFX && global.SFX.water) global.SFX.water();
      }
      this._refreshSquadInfo();
    }

    // v1.34: wire the promised hinge_key single-combat taunt special.
    _hingeKeyTaunt() {
      if (this.turn !== 'player' || this.victory) return;
      if (!this._battleSpecials || !this._battleSpecials.hingeKey) {
        this._addLog('Thou dost not wear the hinge-key (earned at the Last Door) to issue a single-combat challenge.');
        return;
      }
      if (this._battleSpecials.hingeKeyUsed) {
        this._addLog('The hinge-key has already sung its challenge in this battle.');
        return;
      }
      const rix = this.squads.find(s => s.side === 'F' && s.id === 'F1' && s.hp > 0);
      if (!rix) return;
      const foes = this.squads.filter(s => s.side === 'E' && s.hp > 0);
      if (!foes.length) return;
      const boss = foes.find(s => s.id === 'E7' || s.id === 'E9' || s.horror === 'tactician')
        || foes.reduce((a, b) => (b.atk > a.atk ? b : a));
      this._battleSpecials.hingeKeyUsed = true;
      boss._tauntedBy = rix.id;
      boss._tauntTurns = 2;
      rix._duelTurns = 2;
      // Pull boss up to 2 tiles closer toward Rixlor if clear
      for (let step = 0; step < 2; step++) {
        const nx = boss.x + Math.sign(rix.x - boss.x);
        const ny = boss.y + Math.sign(rix.y - boss.y);
        if (nx === rix.x && ny === rix.y) break;
        if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) break;
        if (this.squads.some(s => s.hp > 0 && s.x === nx && s.y === ny)) break;
        boss.x = nx; boss.y = ny;
      }
      const bpx = this.gridX + boss.x * TILE + TILE / 2;
      const bpy = this.gridY + boss.y * TILE + TILE / 2;
      this._tweenSquadVisuals(boss, bpx, bpy);
      this._battleArrowFlash(rix.x, rix.y, boss.x, boss.y, 0xc890ff);
      this._popFloat(rix, 'DUEL!', '#ffe7a0');
      this._popFloat(boss, 'TAUNTED!', '#c890ff');
      this._addLog('✦ Rixlor strikes the hinge-key and challenges ' + boss.name + ' to single combat! (2 turns: +4 ATK/+3 DEF duel brace; foe draws in)');
      if (global.SFX && global.SFX.whetstone) global.SFX.whetstone();
      this._refreshSquadInfo();
    }

    _tweenSquadVisuals(sq, px, py) {
      if (!sq) return;
      if (sq.glyph) this.tweens.add({ targets: sq.glyph, x: px, y: py, duration: 220, ease: 'Quad.easeOut' });
      if (sq.ring)  this.tweens.add({ targets: sq.ring,  x: px, y: py, duration: 220, ease: 'Quad.easeOut' });
      if (sq.label) this.tweens.add({ targets: sq.label, x: px, y: py - 16, duration: 220, ease: 'Quad.easeOut' });
      if (sq.hpBg)  this.tweens.add({ targets: sq.hpBg,  x: px, y: py + 14, duration: 220, ease: 'Quad.easeOut' });
      if (sq.hpBar) this.tweens.add({ targets: sq.hpBar, x: px - 9, y: py + 14, duration: 220, ease: 'Quad.easeOut' });
    }

    _onPointer(p) {
      if (this.tCard && this.tCard.active) return;
      if (this._supplyMenuOpen) return;   // v1.21.22 modal
      if (this.victory) return;
      if (this.turn !== 'player') return;
      // Convert pointer → grid
      const gx = Math.floor((p.x - this.gridX) / TILE);
      const gy = Math.floor((p.y - this.gridY) / TILE);
      if (gx < 0 || gy < 0 || gx >= MAP_W || gy >= MAP_H) return;
      // Click on squad → select
      const here = this.squads.find(s => s.hp > 0 && s.x === gx && s.y === gy);
      if (here && here.side === 'F') {
        this._select(here.id);
        return;
      }
      if (here && here.side === 'E') {
        const sel = this._selectedSquad();
        if (sel) {
          const dist = Math.abs(sel.x - here.x) + Math.abs(sel.y - here.y);
          const inRanged = !!(sel.ranged && dist <= (sel.range || 4));
          if (this._adjacent(sel, here) || inRanged) {
            this._attack(sel, here);
            return;
          }
          this._addLog(sel.name + (sel.ranged
            ? (' is out of bowshot (' + dist + ' > ' + (sel.range || 4) + ') of ')
            : ' is not adjacent to ') + here.name + '.');
        }
        return;
      }
      // Click empty → move selected
      const sel = this._selectedSquad();
      if (sel && this._reachable(sel, gx, gy)) {
        this._moveSquad(sel, gx, gy);
        return;
      }
    }

    _select(id) {
      this.selectedId = id;
      for (const s of this.squads) {
        s.ring.setVisible(s.id === id && s.hp > 0);
      }
      this._refreshSquadInfo();
    }

    _selectedSquad() {
      return this.squads.find(s => s.id === this.selectedId && s.hp > 0) || null;
    }

    _adjacent(a, b) {
      return Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1 &&
             !(a.x === b.x && a.y === b.y);
    }

    _reachable(sq, gx, gy) {
      // v1.20.27: tower-bound guardians (the Old Thalos corner-towers)
      // hold their post — they may shift at most moveRadius tiles from
      // the tower they started in. Record the home tile on first check.
      if (sq.towerBound) {
        if (sq._homeX == null) { sq._homeX = sq.x; sq._homeY = sq.y; }
        const r = sq.moveRadius == null ? 1 : sq.moveRadius;
        const homeD = Math.abs(sq._homeX - gx) + Math.abs(sq._homeY - gy);
        if (homeD > r) return false;   // can't leave the tower's reach
      }
      const moveRange = sq.type === 'skirmisher' ? 5 : 3;
      const d = Math.abs(sq.x - gx) + Math.abs(sq.y - gy);
      if (d > moveRange) return false;
      // Occupied?
      const occ = this.squads.find(s => s.hp > 0 && s.x === gx && s.y === gy);
      return !occ && !sq.active;  // can't move twice this turn
    }

    // v1.20.26: PROFESSION MOVEMENT HACK — skirmisher jump-behind.
    // The selected friendly skirmisher leaps clear over the line to a
    // cell just behind a chosen enemy, like the Wizardry thief slipping
    // v1.21.17: OPEN THE SLUICE — the Lake-Mem watermill penstock as a
    // battlefield weapon. Twice in the finale, Rixlor can throw the
    // sluice: a flood roars down the south-draining channel (the lake
    // column at cx=MAP_W-5 and the rows below it) and sweeps any ENEMY
    // squad standing in the water's path, dealing heavy damage and
    // shoving survivors one tile south. Rewards letting the Midgaard
    // host push down the eastern flank toward the lake.
    _openSluice() {
      if (this.turn !== 'player') { this._addLog('The sluice waits — open it on thy own turn.'); return; }
      if (!this._sluiceCharges || this._sluiceCharges <= 0) {
        this._addLog('The penstock is spent — the head-race runs dry.'); return;
      }
      this._sluiceCharges -= 1;
      const cx = MAP_W - 5;
      // The flood channel: the lake column +/-1, from the lake's south
      // foot (y~12) down through the bridge/road band to the keep line.
      const chanXs = [cx - 1, cx, cx + 1];
      const floodTopY = 11, floodBotY = MAP_H - 3;
      let hit = 0;
      this.squads.forEach(s => {
        if (s.hp <= 0 || s.side !== 'E') return;
        if (chanXs.indexOf(s.x) === -1) return;
        if (s.y < floodTopY || s.y > floodBotY) return;
        const dmg = 14 + Math.floor(Math.random() * 9);   // 14-22
        s.hp = Math.max(0, s.hp - dmg);
        this._addLog('  The flood batters ' + s.name + ' for ' + dmg + '.');
        hit++;
        if (s.hp <= 0) { this._killSquadVisual(s); return; }
        // shove one tile south if the cell is clear and in-bounds
        const ny = s.y + 1;
        if (ny <= MAP_H - 2 && !this.squads.some(o => o.hp > 0 && o.x === s.x && o.y === ny)) {
          s.y = ny;
          const px = this.gridX + s.x * TILE + TILE / 2;
          const py = this.gridY + ny * TILE + TILE / 2;
          this._tweenSquadVisuals(s, px, py);
        }
      });
      // ── water-surge animation down the channel ──
      for (const x of chanXs) {
        for (let y = floodTopY; y <= floodBotY; y++) {
          const surge = this.add.text(this.gridX + x * TILE + TILE / 2,
            this.gridY + y * TILE + TILE / 2, (y % 2 ? '≈' : '~'), {
              fontFamily: '"Courier New", monospace', fontSize: '16px', color: '#5ab0e8'
            }).setOrigin(0.5).setDepth(14).setAlpha(0);
          this.tweens.add({ targets: surge, alpha: 0.9, duration: 160,
            delay: (y - floodTopY) * 45, yoyo: true, hold: 120,
            onComplete: () => { try { surge.destroy(); } catch (e) {} } });
        }
      }
      if (global.SFX) (global.SFX.whoosh ? global.SFX.whoosh() : (global.SFX.clash && global.SFX.clash()));
      this._addLog('✦ Rixlor throws the Lake-Mem sluice! A flood roars down the channel' +
        (hit ? ' — ' + hit + ' of the Queen\'s host are swept.' : ', but the channel stands empty.') +
        ' (' + this._sluiceCharges + ' release(s) left)');
      this._refreshSquadInfo && this._refreshSquadInfo();
      this._checkVictory && this._checkVictory();
    }

    // to the back rank. Once per battle per squad. Grants a backstab
    // bonus (_backstab) consumed by the next attack for big damage, and
    // bypasses the front line entirely. The cost: it ends the squad's
    // move and lands it deep in enemy territory — high risk, high reward.
    _skirmisherJump() {
      const sel = this._selectedSquad();
      if (!sel) { this._addLog('Select a skirmisher first (▲), then press J to leap.'); return; }
      if (sel.type !== 'skirmisher' && !sel.isPet) {
        this._addLog(sel.name + ' is no skirmisher — only light foot and quick beasts can make the leap.');
        return;
      }
      if (sel.towerBound) {
        this._addLog(sel.name + ' holds the tower — a sworn guardian does not abandon the wall.');
        return;
      }
      if (sel._jumped) { this._addLog(sel.name + ' has already made the leap this battle.'); return; }
      if (sel.active) { this._addLog(sel.name + ' has already acted this turn.'); return; }
      const foes = this.squads.filter(s => s.side === 'E' && s.hp > 0);
      if (!foes.length) { this._addLog('No enemy to leap behind.'); return; }
      let target = foes[0];
      for (const f of foes) if (f.x > target.x) target = f;   // rearmost (largest x)
      const cands = [
        { x: target.x + 1, y: target.y },
        { x: target.x + 1, y: target.y - 1 },
        { x: target.x + 1, y: target.y + 1 },
        { x: target.x, y: target.y - 1 },
        { x: target.x, y: target.y + 1 }
      ];
      let land = null;
      for (const c of cands) {
        if (c.x < 0 || c.y < 0 || c.x >= MAP_W || c.y >= MAP_H) continue;
        if (this.squads.find(s => s.hp > 0 && s.x === c.x && s.y === c.y)) continue;
        land = c; break;
      }
      if (!land) { this._addLog('No clear ground behind the enemy line to land.'); return; }
      const sx = this.gridX + sel.x * TILE + TILE / 2;
      const sy = this.gridY + sel.y * TILE + TILE / 2;
      const lx = this.gridX + land.x * TILE + TILE / 2;
      const ly = this.gridY + land.y * TILE + TILE / 2;
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        const ax = sx + (lx - sx) * u;
        const ay = sy + (ly - sy) * u - Math.sin(u * Math.PI) * 40;
        this._bob(ax, ay, '▲', '#d8e890', { dur: 360, delay: i * 28, size: 16, alpha: 0.9 });
      }
      sel._jumped = true;
      sel._backstab = true;
      this._moveSquad(sel, land.x, land.y);
      this._addLog('✦ ' + sel.name + ' leaps the line and lands BEHIND ' + target.name + '! (backstab ready — strike now)');
      if (global.SFX) global.SFX.footstep && global.SFX.footstep();
    }

    _moveSquad(sq, gx, gy) {
      // Direction-of-advance check for Fire doctrine bonus carryover (next attack)
      sq._lastDx = Math.sign(gx - sq.x);
      sq._lastDy = Math.sign(gy - sq.y);
      sq.x = gx; sq.y = gy;
      sq.active = true;
      const px = this.gridX + gx * TILE + TILE/2;
      const py = this.gridY + gy * TILE + TILE/2;
      if (global.SFX) global.SFX.footstep();
      // v1.34 fix: smoothly tween glyph/ring, label (py-16), and micro-HP bar (py+14)
      // without the old snap-overwrite that slid labels onto unit glyphs.
      this._tweenSquadVisuals(sq, px, py);
      this._addLog(sq.name + ' advances.');
      this._refreshSquadInfo();
    }

    // ════ v1.21.32: "REGAIN BEARINGS" reciprocal counter ═══════════════
    // Skirmishers and pets that jump into a formation used to strike with
    // impunity. Now the disoriented defender has a chance to recover and
    // hit back at 75% power. The chance grows over the campaign — small
    // in the first battle, treacherous in the last two — so skirmishers
    // don't have it too easy late, and BOTH sides react to infiltration
    // better as the war drags on (the player's line included).
    _battleProgressT() {
      const ORDER = ['rains', 'glass', 'hollow', 'lava', 'cinder', 'lastdoor', 'siege', 'thalos'];
      const i = ORDER.indexOf(this.battleId);
      if (i < 0) return (this.cfg && this.cfg.isSiege) ? 0.85 : 0.35;
      return i / (ORDER.length - 1);    // 0 (first) .. 1 (last)
    }
    _regainBearingsChance() {
      const t = this._battleProgressT();
      let c = 0.10 + t * 0.40;          // 0.10 early → 0.50 by the last
      if (t >= 0.80) c += 0.15;         // the last two battles: really bad for the skirmisher
      return Math.min(0.7, c);
    }
    _regainBearingsCounter(defender, attacker) {
      if (!defender || !attacker) return;
      if (defender.hp <= 0 || attacker.hp <= 0) return;
      if (!(defender.atk > 0)) return;
      if (Math.random() >= this._regainBearingsChance()) return;
      const cdmg = Math.max(1, Math.round((defender.atk - Math.floor((attacker.def || 0) / 2)) * 0.75));
      attacker.hp = Math.max(0, attacker.hp - cdmg);
      this._addLog('\u21ba ' + defender.name + ' regains its bearings and strikes back at ' +
        attacker.name + ' for ' + cdmg + ' (75%).');
      if (global.SFX) global.SFX.clash && global.SFX.clash();
      if (attacker.hp <= 0) {
        this._addLog(attacker.name + ' falls to the counter!');
        if (attacker.glyph) attacker.glyph.setColor('#5a3030');
        if (attacker.label) attacker.label.setColor('#3a2020');
        this._recordSquadLoss(attacker);
      }
    }

    _attack(att, def) {
      // v1.21.24: per-round attack budget (caps the formerly-infinite
      // melee). Initialise lazily; block when spent; spend one per blow.
      if (att._atkLeft === undefined) att._atkLeft = this._maxAttacks(att);
      if (att._atkLeft <= 0) {
        if (att.side === 'F') this._addLog(att.name + ' has struck all it can this round. (end turn to renew)');
        return;
      }
      att._atkLeft -= 1;
      const effAtk = att.atk + (att._duelTurns > 0 ? 4 : 0);
      const effDef = (def.def || 0) + (def._duelTurns > 0 ? 3 : 0);
      let dmg = Math.max(1, effAtk - Math.floor(effDef / 2));
      let popTag = '';
      // Draw ranged volley streak if shooting from >1 tile away
      const dist = Math.abs(att.x - def.x) + Math.abs(att.y - def.y);
      if (att.ranged && dist > 1) {
        this._battleArrowFlash(att.x, att.y, def.x, def.y, att.side === 'F' ? 0xffe490 : 0xd090ff);
      }
      // v1.20.26: skirmisher backstab — after a jump-behind, the next
      // attack strikes the unguarded back and deals double damage.
      if (att._backstab) {
        dmg = Math.round(dmg * 2);
        att._backstab = false;
        popTag = 'BACKSTAB ';
        this._addLog('✦ Backstab! ' + att.name + ' strikes ' + def.name + ' from behind for double.');
        if (global.SFX) global.SFX.clash && global.SFX.clash();
      }
      // Doctrine bonuses (battle doctrine OR per-squad [F]/[W] stance)
      if ((this.cfg.doctrine === 'fire' || att._stance === 'fire') && att.side === 'F') {
        // +20% if last move was a forward (positive-x or toward enemy) advance
        if ((att._lastDx && att._lastDx > 0) || (this.battleId === 'thalos' && att._lastDy && att._lastDy < 0)) {
          dmg = Math.round(dmg * 1.2);
          if (!popTag) popTag = 'FIRE ';
          if (global.SFX) global.SFX.flame();
        }
      }
      if ((this.cfg.doctrine === 'water' || att._stance === 'water') && att.side === 'F') {
        // +25% if attacking from defender's flank (different axis)
        const dxAxis = Math.abs(att.x - def.x);
        const dyAxis = Math.abs(att.y - def.y);
        if (dxAxis !== dyAxis) {
          dmg = Math.round(dmg * 1.25);
          if (!popTag) popTag = 'FLANK ';
          if (global.SFX) global.SFX.water();
        }
      }
      // Water stance defensive brace on defender
      if (def._stance === 'water') {
        dmg = Math.max(1, Math.round(dmg * 0.85));
      }
      // Random variance
      dmg += Math.floor(Math.random() * 3) - 1;
      // v1.34: wire Salt-Breath intrinsic (-30% water/cold/Mire/Vael attacks on Rixlor)
      if (def.id === 'F1' && att.side === 'E' &&
          global.RIXLOR && global.RIXLOR.hasIntrinsic && global.RIXLOR.hasIntrinsic('salt_breath') &&
          (this.battleId === 'rains' || this.battleId === 'hollow' || att.horror === 'drowned_murmurer' || att.horror === 'funeral_shoal')) {
        dmg = Math.max(1, Math.round(dmg * 0.7));
      }
      // v1.1: Iron-Skin halves incoming physical damage for the battle.
      if (def._ironskin) dmg = Math.max(1, Math.round(dmg * 0.5));
      // v1.9: scroll_ward halves incoming damage on this hit, then expires.
      if (def._warded && def._warded > 0) {
        dmg = Math.max(1, Math.round(dmg * 0.5));
        def._warded -= 1;
      }
      // v1.10: heard_truth intrinsic (from eating a Listener corpse) —
      // Rixlor inflicts +2 damage against any tactician-class enemy.
      if ((att.id === 'F1' || att.name === 'Rixlor') && def.horror === 'tactician' &&
          global.RIXLOR && global.RIXLOR.hasIntrinsic &&
          global.RIXLOR.hasIntrinsic('heard_truth')) {
        dmg += 2;
      }
      // v1.20.25: pyre_seal damage shield. If the defending FRIENDLY
      // squad still has shield points, absorb up to that much damage.
      if (def.side === 'F' && def._dmgShield && def._dmgShield > 0 && dmg > 0) {
        const absorbed = Math.min(def._dmgShield, dmg);
        dmg -= absorbed;
        def._dmgShield -= absorbed;
        this._addLog(def.name + '\'s pyre-seal absorbs ' + absorbed + ' damage.');
      }
      // v1.21.19 (#4): PACK ability — a pack pet fights harder with allies
      // at its side: +1 damage per adjacent friendly squad, capped at +3.
      if (att.isPet && att._petPack && dmg > 0) {
        let allies = 0;
        for (const o of this.squads) {
          if (o === att || o.side !== 'F' || o.hp <= 0) continue;
          if (Math.abs(o.x - att.x) <= 1 && Math.abs(o.y - att.y) <= 1) allies++;
        }
        const bonus = Math.min(3, allies);
        if (bonus > 0) { dmg += bonus; this._addLog('  (' + att.name + ' presses the pack — +' + bonus + '.)'); }
      }
      def.hp = Math.max(0, def.hp - dmg);
      if (global.SFX) global.SFX.clash();
      this._popFloat(def, popTag + '-' + dmg, def.side === 'E' ? '#ffda78' : '#ff6a6a');
      this._addLog(att.name + ' hits ' + def.name + ' for ' + dmg + ' (HP ' + def.hp + '/' + this._maxHp(def) + ')' +
        (att.side === 'F' && att._atkLeft !== undefined ? '  [atk left: ' + att._atkLeft + ']' : ''));
      // v1.34: wire Last Ember intrinsic (from eating Cinder-Husk) — when Rixlor
      // drops <= 25% HP (once per battle) or falls, scorch adjacent foes for 6-9.
      if (def.id === 'F1' && !this._lastEmberFired &&
          global.RIXLOR && global.RIXLOR.hasIntrinsic && global.RIXLOR.hasIntrinsic('last_ember') &&
          def.hp <= Math.ceil(this._maxHp(def) * 0.25)) {
        this._lastEmberFired = true;
        this._addLog('✦ Last Ember flares from Rixlor\'s blood — adjacent foes are scorched!');
        this.squads.forEach(s => {
          if (s.side === 'E' && s.hp > 0 && Math.abs(s.x - def.x) <= 1 && Math.abs(s.y - def.y) <= 1) {
            const sp = 6 + Math.floor(Math.random() * 4);
            s.hp = Math.max(0, s.hp - sp);
            this._popFloat(s, 'EMBER -' + sp, '#fa8c4c');
            this._addLog('  ' + s.name + ' takes ' + sp + ' ember-splash.');
            if (s.hp <= 0) this._killSquadVisual(s);
          }
        });
      }
      // v1.20.28: PIKE reach counter. If a pikeman is struck in melee by
      // a non-ranged attacker, its long spears jab back first for a
      // small counter (the attacker eats reach damage). Ranged attackers
      // — the Thalosian archers — strike from outside the reach and take
      // no counter, which is exactly why the city fields so many bows
      // against a pike host.
      if (def.pike && def.hp > 0 && !att.ranged && att.hp > 0) {
        const jab = Math.max(1, Math.round(def.atk * 0.4));
        att.hp = Math.max(0, att.hp - jab);
        this._addLog('  (' + def.name + '\'s pikes jab back — ' + att.name + ' takes ' + jab + ' on the points.)');
        if (att.hp <= 0) this._killSquadVisual(att);
      }
      // v1.5: Glass Reflective — when struck while still alive, mirrors a
      // fraction of the damage straight back to the attacker. The pane
      // shows the attacker's blow returning.
      if (def.hp > 0 && def.horror === 'glass_reflective' && att.side === 'F') {
        const mirror = Math.max(1, Math.floor(dmg * 0.5));
        att.hp = Math.max(0, att.hp - mirror);
        this._addLog('  (The reflection of ' + att.name + ' returns the blow. -' + mirror + ' HP)');
        if (att.hp <= 0) {
          this._addLog(att.name + ' is broken by its own reflection!');
          if (att.glyph) att.glyph.setColor('#5a3030');
          if (att.label) att.label.setColor('#3a2020');
          this._recordSquadLoss(att);
        }
      }
      // v1.21.14: LAMIA VENOM. The Queen's lamia-brood are venomous —
      // a hit that lands on a surviving friendly squad injects poison
      // that gnaws for 2 turns (reuses the _venom upkeep system).
      if (def.hp > 0 && att.side === 'E' && att.horror === 'lamia' &&
          def.side === 'F' && dmg > 0) {
        def._venom = Math.max(def._venom || 0, 2);
        this._addLog('  (' + att.name + '\'s fangs leave venom in ' + def.name + ' — it will gnaw for 2 turns.)');
      }
      // v1.21.19 (#4): PET on-hit abilities. A venomous or ember pet
      // that lands a blow on a surviving enemy leaves poison/burn that
      // gnaws via the same upkeep the lamia venom uses.
      if (def.hp > 0 && att.side === 'F' && att.isPet && def.side === 'E' && dmg > 0) {
        if (att._petVenom) {
          def._venom = Math.max(def._venom || 0, 2);
          this._addLog('  (' + att.name + '\'s bite festers in ' + def.name + ' — poison, 2 turns.)');
        } else if (att._petBurn) {
          def._venom = Math.max(def._venom || 0, 2);
          this._addLog('  (' + att.name + ' leaves ' + def.name + ' smouldering — burn, 2 turns.)');
        }
      }
      // v1.10: Mirror-Skin intrinsic (from eating Glass Reflective corpse) —
      // when Rixlor is the defender and survives, 10% chance to reflect
      // half the damage back at the attacker. Stacks with scroll_ward.
      if (def.hp > 0 && def.name === 'Rixlor' && att.side === 'E' &&
          global.RIXLOR && global.RIXLOR.hasIntrinsic &&
          global.RIXLOR.hasIntrinsic('mirror_skin') &&
          Math.random() < 0.10) {
        const mirror = Math.max(1, Math.floor(dmg * 0.5));
        att.hp = Math.max(0, att.hp - mirror);
        this._addLog('  (Mirror-Skin reflects the blow. ' + att.name + ' takes -' + mirror + ' HP)');
        if (att.hp <= 0) {
          this._addLog(att.name + ' is broken by its own image.');
          if (att.glyph) att.glyph.setColor('#5a3030');
          if (att.label) att.label.setColor('#3a2020');
          this._recordSquadLoss(att);
        }
      }
      // v1.21.32: REGAIN BEARINGS. If the blow came from a skirmisher or
      // a pet at melee reach and the defender survived, the disoriented
      // defender may recover and counter at 75% power (chance scales with
      // the campaign — see _regainBearingsChance). Symmetric for F and E.
      if (def.hp > 0 && (att.type === 'skirmisher' || att.isPet)) {
        const adjacent = Math.abs(att.x - def.x) <= 1 && Math.abs(att.y - def.y) <= 1;
        if (adjacent) this._regainBearingsCounter(def, att);
      }
      // Morale check on damaged side. v1.5: morale of 200+ marks a horror
      // that cannot break (Cinder-Husk, Funeral Shoal) — only HP kills.
      if (def.hp <= 0) {
        this._addLog(def.name + ' is broken!');
        def.glyph.setColor('#5a3030');
        def.label.setColor('#3a2020');
        if (global.SFX) global.SFX.break_();
        this._recordSquadLoss(def);
        // v1.18.2: ENEMY squad kills feed into the persistent score
        // and kill counter so battles actually contribute to rank/
        // high-score totals. Previously battles never bumped these,
        // so a Bashar-rank Rixlor with full campaign progress was
        // showing only ~40 score from incidental Mines kills.
        if (def.side === 'E' && this.playerState) {
          const award = (def.maxhp || 10) + (def.atk || 0) * 2;
          this.playerState.score = (this.playerState.score || 0) + award;
          this.playerState.kills = (this.playerState.kills || 0) + 1;
        }
        // v1.5: Cinder-Husk explodes on death — damages every adjacent unit.
        if (def.horror === 'cinder_husk') {
          this._addLog('  (The husk\'s last ember bursts.)');
          this.squads.forEach(s => {
            if (s !== def && s.hp > 0 &&
                Math.abs(s.x - def.x) <= 1 && Math.abs(s.y - def.y) <= 1) {
              const splash = 6 + Math.floor(Math.random() * 4);
              s.hp = Math.max(0, s.hp - splash);
              this._addLog('  ' + s.name + ' is scorched for ' + splash + '.');
              if (s.hp <= 0) {
                if (s.glyph) s.glyph.setColor('#5a3030');
                if (s.label) s.label.setColor('#3a2020');
                this._recordSquadLoss(s);
              }
            }
          });
        }
      } else if (def.morale < 200 && def.hp < this._maxHp(def) * 0.3) {
        if (Math.random() < 0.4) {
          def.morale = Math.max(0, def.morale - 20);
          this._addLog(def.name + ' wavers (morale ' + def.morale + ').');
          if (def.morale <= 0) {
            // v1.20.25: funeral_bell_token — once per battle, a friendly
            // squad about to break instead holds (the bell tolls; they
            // steady). Consumes the one-shot.
            if (def.side === 'F' && this._battleSpecials && this._battleSpecials.funeralBell) {
              this._battleSpecials.funeralBell = false;
              def.morale = 30;
              this._addLog('The funeral-bell tolls — ' + def.name + ' steadies and holds the line!');
              if (global.SFX) global.SFX.clash && global.SFX.clash();
            } else {
              def.hp = 0;
              this._addLog(def.name + ' breaks from morale loss!');
              def.glyph.setColor('#5a3030');
              def.label.setColor('#3a2020');
              if (global.SFX) global.SFX.break_();
              this._recordSquadLoss(def);
            }
          }
        }
      }
      att.active = true;
      this._refreshSquadInfo();
      this._checkVictory();
    }

    _maxHp(sq) {
      // v1.1.4 fix: prefer the runtime squad's own maxhp if buildParty set
      // it (archetype hp differs from cfg slot hp). Falls back to the cfg
      // slot's original hp, then a sane default. This used to read only the
      // cfg slot, which after v1.1.2 squad-build was wrong for non-Rixlor
      // friendlies and produced impossible HP ratios in _refreshSquadInfo
      // and heal-cap math.
      if (typeof sq.maxhp === 'number' && sq.maxhp > 0) return sq.maxhp;
      const src = (sq.side === 'F' ? this.cfg.friendlies : this.cfg.enemies)
        .find(x => x.id === sq.id);
      return src ? src.hp : 30;
    }

    // ════ v1.21.24: ATTACKS PER ROUND (the infinite-melee fix) ════════
    // Every squad gets a per-round attack budget. Caps are set first by
    // SPECIES, then lifted by LEVEL (Rixlor's renown for his side; the
    // battle stage for the enemy). Beasts strike quickly — the rare
    // merchant-bought exotics most of all — while line infantry get one
    // blow. Hard cap of 4 keeps a round sane.
    _maxAttacks(s) {
      const EXOTIC = ['moonweft','voidmarmot','ashrook','saltfox','glasswurm',
        'cinderling','tideturtle','gloomcat','boneharrier','dustmoth'];
      let base;
      if (s.isPet) {
        base = (EXOTIC.indexOf(s.kind) >= 0 || s._void) ? 3 : 2;   // rare beasts hit most
      } else if (s.id === 'F1') {
        base = 2;                                        // Rixlor, orc champion
      } else if (s.side === 'E') {
        if (s.horror === 'tactician') base = 3;          // enemy leaders/bosses
        else if (s.horror) base = 2;                     // named horrors
        else if (s.type === 'skirmisher') base = 2;      // skirmishers / shooters
        else base = 1;                                   // line infantry
      } else {
        base = (s.type === 'skirmisher') ? 2 : 1;        // allied soldiers
      }
      let bonus = 0;
      const r = this._rankIdx || 0;
      if (s.side === 'F') {
        bonus = (r >= 5) ? 2 : (r >= 3 ? 1 : 0);         // renown lifts thy line
        if (s.isPet && r >= 4) bonus += 1;               // veteran beasts faster
      } else {
        if (this.battleId === 'thalos') bonus = 2;       // the Queen's elite
        else if (this.battleId === 'siege' || this.battleId === 'lastdoor') bonus = 1;
      }
      return Math.max(1, Math.min(4, base + bonus));
    }

    _resetAttacks(side) {
      for (const s of this.squads) {
        if (s.side === side && s.hp > 0) s._atkLeft = this._maxAttacks(s);
      }
    }

    _refreshSquadInfo() {
      const sel = this._selectedSquad();
      const friendlies = this.squads.filter(x => x.side === 'F');
      const enemies = this.squads.filter(x => x.side === 'E');
      for (const s of this.squads) this._updateHpBar(s);

      // v1.34: compact smart roster when total squads exceed 13 (e.g. Fall of
      // Old Thalos with 12 friendlies + 29 wave squads) so ENEMY SQUADS never
      // overflows over the combat log or #np-band.
      const compact = (friendlies.length + enemies.length) > 13;

      let info = '─── TACTICAL POINTS ───\n' +
                 '  Thy line:  TP ' + this._tp + '/' + this._tpMax +
                 (this._enemyCasterPresent() ? ('   ·   Enemy:  TP ' + this._enemyTP +
                   (this._enemyTPPerTurn ? '  (+' + this._enemyTPPerTurn + '/turn)' : '')) : '') + '\n\n';
      info += '─── FRIENDLY SQUADS ───\n';
      const fLiving = friendlies.filter(s => s.hp > 0);
      const fBroken = friendlies.length - fLiving.length;
      const fRows = compact
        ? fLiving.slice(0, 8)
        : friendlies;
      for (const s of fRows) {
        const dead = s.hp <= 0;
        const stanceTag = s._stance === 'fire' ? ' [F]' : (s._stance === 'water' ? ' [W]' : '');
        info += (s.id === this.selectedId ? '▶ ' : '  ') +
                s.id + ' ' + s.name.padEnd(18, ' ').slice(0, 18) +
                ' HP:' + String(s.hp).padStart(3, ' ') + '/' + String(this._maxHp(s)).padStart(3, ' ') +
                ' MOR:' + String(s.morale).padStart(3, ' ') + stanceTag +
                (dead ? ' [BROKEN]' : (s.active ? ' (done)' : '')) + '\n';
      }
      if (compact) {
        const extraF = Math.max(0, fLiving.length - fRows.length);
        const notes = [];
        if (extraF > 0) notes.push('+' + extraF + ' more standing');
        if (fBroken > 0) notes.push(fBroken + ' broken');
        if (notes.length) info += '  (' + notes.join(', ') + ')\n';
      }

      info += '\n─── ENEMY SQUADS ───\n';
      const eLiving = enemies.filter(s => s.hp > 0);
      const eBroken = enemies.length - eLiving.length;
      const eRows = compact
        ? eLiving
            .slice()
            .sort((a, b) => ((b.horror === 'tactician' ? 1000 : 0) + b.hp) - ((a.horror === 'tactician' ? 1000 : 0) + a.hp))
            .slice(0, 7)
        : enemies;
      for (const s of eRows) {
        const dead = s.hp <= 0;
        info += '  ' + s.id + ' ' + s.name.padEnd(18, ' ').slice(0, 18) +
                ' HP:' + String(s.hp).padStart(3, ' ') + '/' + String(this._maxHp(s)).padStart(3, ' ') +
                ' MOR:' + String(s.morale).padStart(3, ' ') +
                (dead ? ' [BROKEN]' : '') + '\n';
      }
      if (compact) {
        const extraE = Math.max(0, eLiving.length - eRows.length);
        const notes = [];
        if (extraE > 0) notes.push('+' + extraE + ' more foes');
        if (eBroken > 0) notes.push(eBroken + ' broken');
        if (notes.length) info += '  (' + notes.join(', ') + ')\n';
      }
      info += '\nTurn ' + this.turnCount + ' — ' + (this.turn === 'player' ? 'YOUR turn' : 'ENEMY turn') +
              ' — [E] end turn';
      if (this.hudSquadInfo && this.hudSquadInfo.scene) {
        this.hudSquadInfo.setText(info);
      }
      this._layoutHudLog();
    }

    _layoutHudLog() {
      if (!this.hudLog || !this.hudLog.scene || this.hudLog.active === false) return;
      const infoBottom = (this.hudSquadInfo && this.hudSquadInfo.scene)
        ? Math.ceil(this.hudSquadInfo.y + this.hudSquadInfo.height)
        : 340;
      const logY = Math.max(336, infoBottom + 10);
      this.hudLog.setY(logY);
      const maxBottom = this.H - 142; // stay strictly above #np-band (bottom-right)
      const lines = this.logLines || [];
      let count = Math.min(9, lines.length);
      if (count <= 0) {
        try { this.hudLog.setText(''); } catch (e) {}
        return;
      }
      try {
        this.hudLog.setText(lines.slice(-count).join('\n'));
        while (count > 2 && (logY + this.hudLog.height) > maxBottom) {
          count--;
          this.hudLog.setText(lines.slice(-count).join('\n'));
        }
      } catch (e) {}
    }

    // v1.10: helper to detect if there's a caster-class enemy (for the
    // TP banner — pointless to show enemy TP when no one can cast).
    _enemyCasterPresent() {
      return this.cfg.enemyCaster || this.squads.some(s =>
        s.side === 'E' && s.hp > 0 && s.horror === 'tactician');
    }

    // ─── v1.1: TACTIC SYSTEM ──────────────────────────────────────────────
    // v1.1 (#15 quirks): passive per-turn effects from chosen archetypes.
    _applySquadQuirks() {
      const living = this.squads.filter(s => s.side === 'F' && s.hp > 0);
      living.forEach(s => {
        if (s.quirk === 'foresee') {           // Augur: +2 TP/turn
          this._tp = Math.min(this._tpMax + 4, this._tp + 2);
        }
        if (s.quirk === 'mend') {              // Quartermaster: knit a hurt ally
          const hurt = living
            .filter(o => o !== s && o.hp < this._maxHp(o))
            .sort((a, b) => (a.hp / this._maxHp(a)) - (b.hp / this._maxHp(b)))[0];
          if (hurt) {
            const before = hurt.hp;
            hurt.hp = Math.min(this._maxHp(hurt), hurt.hp + 4);
            if (hurt.hp > before) {
              this._popFloat(hurt, '+' + (hurt.hp - before), '#88e0a8');
              this._addLog(s.name + ' mends ' + hurt.name + ' (+' + (hurt.hp - before) + ').');
            }
          }
        }
        // v1.34: DoaE II Doctrine Succession (docs/11_battle_tactics.md §129).
        // Arandulia the Elf-Maia (NE corner-guardian) carries Takālu's taught
        // doctrine in siege/thalos: +2 TP/turn resonance & Knit-Ranks aura every 2 turns.
        if (this.cfg.isSiege && s.id === 'F4' && s.name && s.name.indexOf('Arandulia') >= 0) {
          this._tp = Math.min(this._tpMax + 6, this._tp + 2);
          if (this.turnCount % 2 === 0) {
            const hurt = living
              .filter(o => o.hp < this._maxHp(o))
              .sort((a, b) => (a.hp / this._maxHp(a)) - (b.hp / this._maxHp(b)))[0];
            if (hurt) {
              const before = hurt.hp;
              hurt.hp = Math.min(this._maxHp(hurt), hurt.hp + 6);
              if (hurt.hp > before) {
                this._popFloat(hurt, 'KNIT +' + (hurt.hp - before), '#a8f0d8');
                this._addLog('✦ Arandulia chants Takālu\'s Knit-Ranks from NE Tower — ' + hurt.name + ' (+' + (hurt.hp - before) + ' HP, +2 TP).');
              }
            }
          }
        }
      });
    }

    _nearWater() {
      // Water-region rule: true if this battle's terrain is water-flavored.
      return this.cfg.terrainSym === '~' || this.cfg.doctrine === 'water';
    }

    _availableTactics() {
      if (!global.TacticSystem) return [];
      const base = global.TacticSystem.castable({
        knownDoctrines: this._knownDoctrines,
        rankIndex: (global.RIXLOR && global.RIXLOR.rankIndex) ? global.RIXLOR.rankIndex() : 0,
        tp: this._tp,
        castCounts: this._tacticCastCount || {},
        battleId: this.battleId
      });
      // v1.16: append RIXLOR.unlockedTactics (currently from merchant-
      // charm easter eggs). These have race-unique mechanics handled
      // in _applyTacticEffect's switch via their effect kind. They have
      // no doctrine requirement and no rank gate — earning the unlock
      // IS the gate. They still require TP, costed in the unlock entry.
      if (global.RIXLOR && Array.isArray(global.RIXLOR.unlockedTactics)) {
        for (const u of global.RIXLOR.unlockedTactics) {
          if (!u || !u.id) continue;
          // Parse "X TP" off the front of the desc to get a TP cost.
          const tpMatch = /^(\d+)\s*TP/i.exec(u.desc || '');
          const tpCost = tpMatch ? parseInt(tpMatch[1], 10) : 6;
          if (this._tp < tpCost) continue;
          base.push({
            id: u.id, name: u.name, doctrine: 'charm',
            tp: tpCost, minRank: 0, tier: 3,
            target: this._charmTacticTarget(u.id),
            kind: 'charm_unlock',         // sentinel — see _applyTacticEffect
            power: 0,
            blurb: u.desc + '  (charmed-merchant unlock)',
            _isUnlock: true               // flag for the effect dispatcher
          });
        }
      }
      return base;
    }

    // Helper for _availableTactics: each charm tactic has a different
    // target shape so the menu can label it correctly.
    _charmTacticTarget(id) {
      switch (id) {
        case 'halfling_whisper': return 'enemyCaster';   // drains TP from tactician
        case 'dwarf_anvil':      return 'allyAll';        // defensive aura
        case 'gnome_glamour':    return 'enemy1';         // turncoat
        case 'elf_silver_word':  return 'enemyAll';       // morale break
        case 'tiefling_pact':    return 'enemy1';         // burst damage + self cost
        default:                  return 'enemy1';
      }
    }

    _openTacticMenu() {
      if (this.turn !== 'player' || this.victory) return;
      this._tacticList = this._availableTactics();
      this._tacticMenuOpen = true;
      const W = this.W, H = this.H;
      const items = this._tacticList.slice(0, 9);
      this._tacticMenuObjs = [];
      const panelH = 60 + items.length * 22;
      const bg = this.add.rectangle(W/2, H/2, W * 0.6, panelH, 0x0c0a14, 0.95)
        .setStrokeStyle(2, 0xb8893c).setDepth(60);
      this._tacticMenuObjs.push(bg);
      const head = this.add.text(W/2, H/2 - panelH/2 + 18,
        'TACTICS   ·   TP ' + this._tp + '/' + this._tpMax + '   ·   [Esc] close', {
          fontFamily: '"Courier New", monospace', fontSize: '13px', color: '#e8c878'
        }).setOrigin(0.5).setDepth(61);
      this._tacticMenuObjs.push(head);
      if (items.length === 0) {
        const none = this.add.text(W/2, H/2,
          '(no tactics available — too little TP, or none learned)', {
            fontFamily: '"Courier New", monospace', fontSize: '12px', color: '#8a7a5a'
          }).setOrigin(0.5).setDepth(61);
        this._tacticMenuObjs.push(none);
        return;
      }
      let y = H/2 - panelH/2 + 44;
      items.forEach((t, i) => {
        // v1.20.27: show the actual price the player will pay — base
        // escalated by prior casts this battle, then inflated by stage.
        let realCost = t.tp;
        const cc = (this._tacticCastCount && this._tacticCastCount[t.id]) || 0;
        if (global.TacticSystem && global.TacticSystem.fullCost && !t._isUnlock) {
          realCost = global.TacticSystem.fullCost(t, cc, this.battleId);
        }
        const costStr = '(' + realCost + ' TP' + (cc > 0 ? ' ↑' : '') + ')';
        const txt = '[' + (i+1) + ']  ' + t.name.padEnd(16, ' ') +
          ' ' + costStr.padEnd(11, ' ') + t.blurb;
        const o = this.add.text(W/2, y, txt, {
          fontFamily: '"Courier New", monospace', fontSize: '12px', color: '#cfc7b8',
          wordWrap: { width: W * 0.56 }
        }).setOrigin(0.5, 0).setDepth(61);
        this._tacticMenuObjs.push(o);
        y += 22;
      });
    }

    _closeTacticMenu() {
      this._tacticMenuOpen = false;
      if (this._tacticMenuObjs) {
        this._tacticMenuObjs.forEach(o => { try { o.destroy(); } catch (e) {} });
        this._tacticMenuObjs = null;
      }
    }

    _castFromMenu(i) {
      const t = this._tacticList && this._tacticList[i];
      this._closeTacticMenu();
      if (!t) return;
      // v1.20.26: escalating cost — repeating the same tactic this
      // battle costs progressively more ("the enemy adapts"). Compute
      // the actual price from how many times this tactic id has already
      // been cast, then bill it.
      if (!this._tacticCastCount) this._tacticCastCount = {};
      const already = this._tacticCastCount[t.id] || 0;
      let cost = t.tp;
      if (global.TacticSystem && global.TacticSystem.fullCost && !t._isUnlock) {
        // v1.20.27: full cost = base, escalated by prior casts, then
        // inflated by the battle's stage (late battles are all costly).
        cost = global.TacticSystem.fullCost(t, already, this.battleId);
      }
      if (this._tp < cost) {
        this._addLog('Not enough TP for ' + t.name + ' (costs ' + cost +
          (already > 0 ? ' — the foe has adapted to it' : '') + ').');
        return;
      }
      this._tp -= cost;
      this._tacticCastCount[t.id] = already + 1;
      if (already > 0) {
        this._addLog('The enemy has seen ' + t.name + ' before — it costs ' + cost +
          ' TP now, but thy mastery makes it bite harder.');
      }
      if (global.SFX) global.SFX.whetstone && global.SFX.whetstone();
      let eff;
      if (t._isUnlock) {
        // v1.16: charm-unlock tactics aren't in TacticSystem — synthesize
        // their eff inline. The 'charm_unlock' kind dispatches by t.id
        // in _applyTacticEffect.
        eff = { kind: 'charm_unlock', tacticId: t.id };
      } else {
        eff = global.TacticSystem.resolve(t, {
          casterIntel: this._casterIntel, nearWater: this._nearWater(),
          rankIndex: this._rankIdx || 0,
          timesAlreadyCast: already,
          stageEffMult: this._stageEffMult || 1
        });
      }
      this._applyTacticEffect(t, eff, 'F');
    }

    // ─── v1.20.26 TACTIC ANIMATION ENGINE ───────────────────────────────
    // Late-80s/early-90s arcade + Commodore Amiga styling, rendered in
    // Mode-437 glyphs so it lives inside the TTRPG's ASCII look. Core
    // tricks borrowed (non-infringingly) from the Amiga playbook:
    //   • color cycling  — palette rotation (Boing Ball, water/lava)
    //   • copper bars     — horizontal gradient sweeps across the field
    //   • BOBs            — blitter-object glyph bursts / projectiles
    //   • plasma          — soft cycling fields for psionic/horror magic
    // Every tactic gets an animation: dispatched by id, with a doctrine-
    // family fallback so nothing is ever un-animated.
    _tacticTargetCells(tactic, casterSide) {
      // Returns screen-space {x,y} centres for the tactic's targets.
      const foeSide = casterSide === 'F' ? 'E' : 'F';
      const ownSide = casterSide;
      let side = foeSide;
      if (tactic && (tactic.doctrine === 'support' || tactic.kind === 'heal' ||
          tactic.doctrine === 'control' && tactic.id === 'ironskin')) side = ownSide;
      const live = this.squads.filter(s => s.side === side && s.hp > 0 && s.glyph);
      return live.map(s => ({
        x: this.gridX + s.x * TILE + TILE / 2,
        y: this.gridY + s.y * TILE + TILE / 2,
        squad: s
      }));
    }

    // A short-lived floating glyph "BOB" that tweens + fades.
    _bob(x, y, ch, color, opts) {
      opts = opts || {};
      const t = this.add.text(x, y, ch, {
        fontFamily: '"Courier New", monospace',
        fontSize: (opts.size || 20) + 'px', color: color
      }).setOrigin(0.5).setDepth(30).setAlpha(opts.alpha == null ? 1 : opts.alpha);
      this.tweens.add({
        targets: t,
        x: x + (opts.dx || 0), y: y + (opts.dy || 0),
        alpha: 0, scale: opts.scale == null ? 1 : opts.scale,
        duration: opts.dur || 480, delay: opts.delay || 0,
        ease: opts.ease || 'Quad.easeOut',
        onComplete: () => { try { t.destroy(); } catch (e) {} }
      });
      // v1.34 CRASH-002 fix: use GPU setTint() (zero canvas redraw!) on WebGL
      // instead of setColor() inside rapid cycling timers.
      if (opts.cycle && opts.cycle.length && this.game && this.game.renderer &&
          this.game.renderer.type === Phaser.WEBGL) {
        let ci = 0;
        const hexInts = opts.cycle.map(c => parseInt(String(c).replace('#', ''), 16) || 0xffffff);
        const ev = this.time.addEvent({
          delay: opts.cycleMs || 70, loop: true,
          callback: () => {
            if (!t.scene || !t.active) { ev.remove(); return; }
            ci = (ci + 1) % hexInts.length;
            try { t.setTint(hexInts[ci]); } catch (e) {}
          }
        });
        this.time.delayedCall((opts.dur || 480) + (opts.delay || 0), () => ev.remove());
      }
      return t;
    }

    // A copper-bar style horizontal gradient sweep across the field.
    _copperSweep(colors, opts) {
      opts = opts || {};
      const W = this.cameras.main.width, H = this.cameras.main.height;
      const y0 = opts.y0 == null ? this.gridY - 6 : opts.y0;
      const h = opts.h || (TILE * 9);
      const bars = opts.bars || 10;
      const barH = h / bars;
      const objs = [];
      for (let i = 0; i < bars; i++) {
        const c = colors[i % colors.length];
        const r = this.add.rectangle(W / 2, y0 + i * barH + barH / 2,
          W * 0.92, barH, c, 0).setDepth(28);
        objs.push(r);
        this.tweens.add({
          targets: r, fillAlpha: opts.peak == null ? 0.28 : opts.peak,
          duration: 140, delay: i * 22, yoyo: true, hold: 60,
          onComplete: () => { try { r.destroy(); } catch (e) {} }
        });
      }
      return objs;
    }

    _playTacticAnim(tactic, casterSide) {
      if (!tactic) return;
      const cells = this._tacticTargetCells(tactic, casterSide);
      const id = tactic.id;
      const fam = tactic.doctrine || 'force';
      // Caster origin (Rixlor's spear-sworn for F, lead enemy for E).
      const casterSquad = this.squads.find(s =>
        s.side === casterSide && s.hp > 0 && s.glyph);
      const ox = casterSquad ? this.gridX + casterSquad.x * TILE + TILE / 2 : this.gridX;
      const oy = casterSquad ? this.gridY + casterSquad.y * TILE + TILE / 2 : this.gridY;

      // Palettes (Amiga-ish ramps for cycling).
      const PAL = {
        fire:   ['#ffe080', '#fa9a3a', '#e0501a', '#a02808', '#ffd040'],
        water:  ['#a0e0ff', '#50a8e0', '#2060c0', '#0a3a8a', '#c0f0ff'],
        plasma: ['#e080ff', '#a050e0', '#6020c0', '#ff80e0', '#c0a0ff'],
        gold:   ['#ffe7a0', '#e0b850', '#c89030', '#fff0c0'],
        steel:  ['#e0e8f0', '#a8b8c8', '#6a7a8a', '#ffffff'],
        blood:  ['#ff6040', '#c02818', '#800808', '#ff9070']
      };

      // ── Per-doctrine base animation, with per-tactic flourishes. ──
      const fireBurst = (pal, count, ch) => {
        // BOB projectiles fly from caster to each target, then bloom.
        cells.forEach((c, k) => {
          const dx = c.x - ox, dy = c.y - oy;
          // travelling spark
          this._bob(ox, oy, ch || '✦', pal[0], {
            dx: dx, dy: dy, dur: 300, delay: k * 40, size: 16,
            cycle: pal, cycleMs: 50, ease: 'Quad.easeIn'
          });
          // bloom at target
          for (let i = 0; i < (count || 5); i++) {
            const ang = (i / (count || 5)) * Math.PI * 2;
            this._bob(c.x, c.y, ['▒', '░', '▓', '✶'][i % 4], pal[i % pal.length], {
              dx: Math.cos(ang) * 18, dy: Math.sin(ang) * 18,
              dur: 460, delay: 300 + k * 40, size: 18, scale: 1.6,
              cycle: pal, cycleMs: 60
            });
          }
        });
      };

      switch (id) {
        // ── FIRE ──
        case 'spark':
          fireBurst(PAL.fire, 3, '·'); break;
        case 'sereburn':
          fireBurst(PAL.fire, 5, '✦'); break;
        case 'pyrewind':
          // whole-line: copper sweep of flame + bloom on every foe
          this._copperSweep(PAL.fire, { peak: 0.30 });
          fireBurst(PAL.fire, 6, '✶'); break;
        case 'ashstorm':
          // big finale: double copper sweep + dense ash glyphs raining
          this._copperSweep(PAL.fire, { peak: 0.38, bars: 14 });
          this._copperSweep(PAL.blood, { peak: 0.20, bars: 14, y0: this.gridY });
          cells.forEach((c, k) => {
            for (let i = 0; i < 8; i++) {
              this._bob(c.x + (Math.random() * 30 - 15), c.y - 30,
                ['▓', '▒', '░', '✶', '∴'][i % 5], PAL.fire[i % PAL.fire.length], {
                dy: 44, dur: 620, delay: i * 36 + k * 30, size: 17, cycle: PAL.fire
              });
            }
          });
          break;

        // ── WATER ──
        case 'drown':
        case 'undertow':
          cells.forEach((c, k) => {
            for (let i = 0; i < 5; i++) {
              this._bob(c.x, c.y + 22 - i * 6, ['≈', '~', '∽'][i % 3], PAL.water[i % PAL.water.length], {
                dy: -26, dur: 500, delay: k * 40 + i * 30, size: 18, cycle: PAL.water, cycleMs: 80
              });
            }
          }); break;
        case 'floodtide':
        case 'rivergod':
          // tide rolls across the field as a cycling copper sweep
          this._copperSweep(PAL.water, { peak: 0.34, bars: 12 });
          cells.forEach((c, k) => {
            for (let i = 0; i < 6; i++) {
              this._bob(c.x - 24 + i * 8, c.y, '≈', PAL.water[i % PAL.water.length], {
                dx: 30, dur: 560, delay: k * 30, size: 20, cycle: PAL.water, cycleMs: 70
              });
            }
          }); break;

        // ── SUPPORT (heals/buffs on own line) ──
        case 'knit':
        case 'knitline':
          cells.forEach((c, k) => {
            for (let i = 0; i < 4; i++) {
              this._bob(c.x, c.y, ['✚', '+', '✛'][i % 3], PAL.gold[i % PAL.gold.length], {
                dy: -22, dur: 560, delay: k * 50 + i * 40, size: 18, cycle: PAL.gold, cycleMs: 90
              });
            }
          }); break;

        // ── CONTROL ──
        case 'ironskin':
          cells.forEach((c, k) => {
            for (let i = 0; i < 6; i++) {
              const ang = (i / 6) * Math.PI * 2;
              this._bob(c.x + Math.cos(ang) * 16, c.y + Math.sin(ang) * 16, '◆', PAL.steel[i % PAL.steel.length], {
                dur: 600, delay: k * 40, size: 16, scale: 0.6, cycle: PAL.steel, cycleMs: 100
              });
            }
          }); break;
        case 'stillhand':
        case 'sapwill':
        case 'turncoat':
        case 'sealcounsel':
          // psionic plasma field over targets
          cells.forEach((c, k) => {
            for (let i = 0; i < 6; i++) {
              this._bob(c.x + (Math.random() * 24 - 12), c.y + (Math.random() * 24 - 12),
                ['◊', '○', '∘', '◌'][i % 4], PAL.plasma[i % PAL.plasma.length], {
                dur: 640, delay: k * 30 + i * 30, size: 16, scale: 1.3, cycle: PAL.plasma, cycleMs: 60
              });
            }
          }); break;

        // ── FORCE ──
        case 'quicken':
          cells.forEach((c, k) => {
            this._bob(c.x, c.y, '»', PAL.gold[0], { dx: 26, dur: 360, size: 22, cycle: PAL.gold });
          }); break;
        case 'doublededge':
        case 'behead':
          cells.forEach((c, k) => {
            // slashing steel arc
            for (let i = 0; i < 5; i++) {
              this._bob(c.x - 18 + i * 9, c.y - 14 + i * 7, '╱', PAL.steel[i % PAL.steel.length], {
                dur: 300, delay: k * 30 + i * 18, size: 22
              });
            }
            this._bob(c.x, c.y, '✸', PAL.blood[0], { dur: 420, delay: 120 + k * 30, size: 24, scale: 1.8, cycle: PAL.blood });
          }); break;

        // ── COUNTER / SIEGE ──
        case 'unbinding':
          cells.forEach((c, k) => {
            for (let i = 0; i < 6; i++) {
              const ang = (i / 6) * Math.PI * 2;
              this._bob(c.x, c.y, '※', PAL.steel[i % PAL.steel.length], {
                dx: Math.cos(ang) * 22, dy: Math.sin(ang) * 22, dur: 460, delay: k * 30, size: 16, cycle: PAL.plasma
              });
            }
          }); break;
        case 'breachwall':
          this._copperSweep(PAL.gold, { peak: 0.30 });
          cells.forEach((c, k) => {
            for (let i = 0; i < 6; i++) {
              this._bob(c.x, c.y, ['▬', '█', '▪'][i % 3], PAL.steel[i % PAL.steel.length], {
                dx: (Math.random() * 40 - 20), dy: (Math.random() * 30 - 15), dur: 520, delay: k * 30 + i * 20, size: 18
              });
            }
          }); break;

        default:
          // Doctrine-family fallback so every tactic is animated.
          if (fam === 'fire') fireBurst(PAL.fire, 4, '✦');
          else if (fam === 'water') {
            cells.forEach((c) => this._bob(c.x, c.y, '≈', PAL.water[0], { dy: -20, cycle: PAL.water }));
          } else if (fam === 'support') {
            cells.forEach((c) => this._bob(c.x, c.y, '✚', PAL.gold[0], { dy: -18, cycle: PAL.gold }));
          } else if (fam === 'control') {
            cells.forEach((c) => this._bob(c.x, c.y, '◊', PAL.plasma[0], { cycle: PAL.plasma, scale: 1.3 }));
          } else {
            cells.forEach((c) => this._bob(c.x, c.y, '✸', PAL.steel[0], { scale: 1.5, cycle: PAL.steel }));
          }
      }
      if (global.SFX) {
        if (fam === 'fire' && global.SFX.clash) global.SFX.clash();
        else if (global.SFX.whetstone) global.SFX.whetstone();
      }
    }

    // Apply a resolved tactic. side = the CASTER's side ('F' player, 'E' enemy);
    // targets are chosen on the opposite/own side per the tactic's target.
    _applyTacticEffect(tactic, eff, casterSide) {
      // v1.20.26: fire the Amiga-styled per-tactic animation first, so
      // the effect reads visually before the numbers land.
      try { this._playTacticAnim(tactic, casterSide); } catch (e) {}
      const foeSide = casterSide === 'F' ? 'E' : 'F';
      const ownSide = casterSide;
      const living = (sd) => this.squads.filter(s => s.side === sd && s.hp > 0);
      const announce = (s) => this._addLog(s);

      switch (eff.kind) {
        case 'damage': {
          // v1.34: Salt-Breath intrinsic (from eating Drowned Murmurer) reverses the
          // first enemy water tactic per battle and reduces subsequent water tactic hits by 30%.
          let activeFoeSide = foeSide;
          let dmgAmt = eff.amount;
          if (casterSide === 'E' && tactic.water &&
              global.RIXLOR && global.RIXLOR.hasIntrinsic && global.RIXLOR.hasIntrinsic('salt_breath')) {
            if (!this._saltBreathReversed) {
              this._saltBreathReversed = true;
              activeFoeSide = 'E';
              announce('✦ Salt-Breath! Rixlor turns ' + tactic.name + ' back upon the enemy line!');
            } else {
              dmgAmt = Math.max(1, Math.round(dmgAmt * 0.7));
              announce('  (Salt-Breath blunts the water tactic by 30%.)');
            }
          }
          const targets = (tactic.target === 'enemyAll') ? living(activeFoeSide)
                        : [this._weakestOrStrongest(activeFoeSide, false)];
          announce((casterSide === 'F' ? 'Rixlor' : this.cfg.enemyName) +
            ' invokes ' + tactic.name + '!');
          targets.filter(Boolean).forEach(tg => {
            tg.hp = Math.max(0, tg.hp - dmgAmt);
            this._popFloat(tg, '-' + dmgAmt, tactic.water ? '#80d8ff' : '#ffaa44');
            announce(tactic.name + ' strikes ' + tg.name + ' for ' + dmgAmt + '.');
            if (tg.hp <= 0) {
              announce(tg.name + ' is broken by the tactic!');
              this._killSquadVisual(tg);
              if (tg.horror === 'cinder_husk') {
                announce('  (The husk\'s last ember bursts.)');
                this.squads.forEach(s => {
                  if (s !== tg && s.hp > 0 &&
                      Math.abs(s.x - tg.x) <= 1 && Math.abs(s.y - tg.y) <= 1) {
                    const splash = 6 + Math.floor(Math.random() * 4);
                    s.hp = Math.max(0, s.hp - splash);
                    this._popFloat(s, '-' + splash, '#fa8c4c');
                    announce('  ' + s.name + ' is scorched for ' + splash + '.');
                    if (s.hp <= 0) this._killSquadVisual(s);
                  }
                });
              }
            }
          });
          if (global.SFX) global.SFX.clash && global.SFX.clash();
          this._refreshSquadInfo(); this._checkVictory();
          break;
        }
        case 'heal': {
          const targets = (tactic.target === 'allyAll') ? living(ownSide)
                        : [this._weakestOrStrongest(ownSide, true)];
          announce((casterSide === 'F' ? 'Rixlor' : this.cfg.enemyName) +
            ' invokes ' + tactic.name + '.');
          targets.filter(Boolean).forEach(tg => {
            const before = tg.hp; tg.hp = Math.min(this._maxHp(tg), tg.hp + eff.amount);
            const delta = tg.hp - before;
            if (delta > 0) this._popFloat(tg, '+' + delta + ' HP', '#80f0a8');
            announce(tg.name + ' recovers ' + delta + '.');
          });
          this._refreshSquadInfo();
          break;
        }
        case 'shield':
          living(ownSide).forEach(s => { s._ironskin = true; this._popFloat(s, 'SHIELD', '#b8d8f0'); });
          announce(tactic.name + ': blows fall by half upon ' +
            (casterSide === 'F' ? 'thy' : 'their') + ' line.');
          break;
        case 'disable_attack':
          if (casterSide === 'F') this._tacticDisableAttack = eff.dur;
          announce(tactic.name + ': the enemy cannot strike for ' + eff.dur + ' turns.');
          break;
        case 'disable_tactic':
          this._tacticEnemyTacticsSealed = true; this._enemyTP = 0;
          announce(tactic.name + ': no enemy strategist may speak a tactic again.');
          break;
        case 'stun': {
          const tg = this._weakestOrStrongest(foeSide, false);
          if (tg) { tg._stun = eff.dur; this._popFloat(tg, 'STUNNED', '#d8a0ff'); announce(tg.name + ' is gripped by doubt (' + eff.dur + ' turns).'); }
          break;
        }
        case 'turncoat': {
          const tg = this._weakestOrStrongest(foeSide, false);
          if (tg) { tg._turncoat = eff.dur; this._popFloat(tg, 'TURNCOAT!', '#ff90e0'); announce(tg.name + ' turns against its own!'); }
          break;
        }
        case 'empower': {
          // v1.34 fix: pick an un-empowered ally first to prevent exponential doubling.
          const unemp = living(ownSide).filter(s => !s._empowered);
          const tg = unemp.length
            ? unemp.reduce((a, b) => (b.atk > a.atk ? b : a))
            : this._weakestOrStrongest(ownSide, false);
          if (tg) {
            if (!tg._empowered) {
              tg._empowered = true;
              tg.atk = Math.round(tg.atk * 2);
              this._popFloat(tg, '2× ATK!', '#ffe7a0');
              announce(tg.name + ' strikes with doubled strength!');
            } else {
              tg.atk += 3;
              this._popFloat(tg, '+3 ATK!', '#ffe7a0');
              announce(tg.name + ' sharpens its already-doubled edge (+3 ATK).');
            }
          }
          break;
        }
        case 'haste': {
          const tg = this._weakestOrStrongest(ownSide, true);
          if (tg) { tg._hasted = true; tg.active = false; this._popFloat(tg, 'QUICKEN!', '#ffe7a0'); announce(tg.name + ' will move first and fast.'); }
          break;
        }
        case 'behead': {
          const tg = this._weakestOrStrongest(foeSide, false);
          announce(tactic.name + '...');
          if (tg && eff.success) {
            tg.hp = 0;
            this._popFloat(tg, 'BEHEAD!', '#ff4040');
            announce(tg.name + ' simply ENDS.');
            this._killSquadVisual(tg);
            this._refreshSquadInfo(); this._checkVictory();
          }
          else announce('...the stroke does not land.');
          break;
        }
        case 'sunder':
          living(foeSide).forEach(s => { s.def = Math.max(0, s.def - (eff.power || 2)); this._popFloat(s, '-DEF', '#e0a060'); });
          announce(tactic.name + ': the wall\'s shelter fails the enemy.');
          break;
        case 'dispel':
          // v1.34 fix: clear debuffs on own side + strip buffs on enemy side.
          // Only clear _tacticEnemyTacticsSealed if the ENEMY cast dispel.
          living(ownSide).forEach(s => { s._stun = 0; s._turncoat = 0; s._venom = 0; this._popFloat(s, 'CLEANSED', '#a8f0e0'); });
          living(foeSide).forEach(s => {
            s._ironskin = false;
            if (s._berserk > 0) { s._berserk = 0; s.atk = Math.round(s.atk / 1.8); }
          });
          if (casterSide === 'E') this._tacticEnemyTacticsSealed = false;
          announce(tactic.name + ': foeward wards and afflictions are struck from the air.');
          break;
        // ── v1.16: charm-merchant unlock tactics ────────────────────────
        // Race-unique mechanics. Each dispatched by tacticId since the
        // five tactics differ wildly in shape.
        case 'charm_unlock': {
          announce((casterSide === 'F' ? 'Rixlor' : this.cfg.enemyName) +
            ' calls forth: ' + tactic.name + '!');
          switch (eff.tacticId) {
            case 'halfling_whisper': {
              // Drain 4 TP from enemy tactician; seal their next tactic.
              const drained = Math.min(4, this._enemyTP);
              this._enemyTP -= drained;
              this._tacticEnemyTacticsSealed = true;
              announce('  A halfling-whisper draws ' + drained + ' TP from the foe\'s strategist.');
              announce('  They will not invoke a tactic this turn.');
              break;
            }
            case 'dwarf_anvil': {
              // Defensive aura: ironskin on every friendly squad for 2 turns.
              living(ownSide).forEach(s => { s._ironskin = true; s._dwarfAnvilTurns = 2; });
              announce('  Dwarf-stance: thy line halves incoming damage for 2 turns.');
              break;
            }
            case 'gnome_glamour': {
              // Turncoat strong: one enemy squad fights for thee for 2 turns.
              const tg = this._weakestOrStrongest(foeSide, false);
              if (tg) {
                tg._turncoat = 2;
                announce('  ' + tg.name + ' bows to gnomish glamour and fights for thee for 2 turns!');
              } else {
                announce('  The glamour finds no foe to bend.');
              }
              break;
            }
            case 'elf_silver_word': {
              // Heavy morale break across ALL enemy squads.
              living(foeSide).forEach(s => {
                if (s.morale < 200) {     // 200+ are unbreakable horror
                  s.morale = Math.max(0, s.morale - 60);
                }
              });
              announce('  An elf\'s silver-word rolls through their ranks. Morale plummets.');
              break;
            }
            case 'tiefling_pact': {
              // Burst: 25 damage to one foe; Rixlor takes 5 (the cost).
              const tg = this._weakestOrStrongest(foeSide, false);
              if (tg) {
                tg.hp = Math.max(0, tg.hp - 25);
                announce('  Tiefling-pact: ' + tg.name + ' takes 25 damage by infernal contract!');
                if (tg.hp <= 0) {
                  announce('  ' + tg.name + ' is undone.');
                  if (tg.glyph) tg.glyph.setColor('#5a3030');
                  if (tg.label) tg.label.setColor('#3a2020');
                  this._recordSquadLoss(tg);
                }
              }
              // The cost: Rixlor's own squad takes 5 damage.
              const me = this.squads.find(s => s.side === ownSide && s.id === 'F1');
              if (me) {
                me.hp = Math.max(0, me.hp - 5);
                this._popFloat(me, '-5 PACT', '#ff6060');
                announce('  Thy own line bears the pact\'s price: -5 HP.');
                if (me.hp <= 0) this._killSquadVisual(me);
              }
              break;
            }
            default:
              announce('  (The unlocked tactic fizzles — unknown id.)');
              break;
          }
          if (global.SFX) global.SFX.clash && global.SFX.clash();
          this._refreshSquadInfo(); this._checkVictory();
          break;
        }
      }
    }

    // Pick a target: weakest (for finishing) or strongest. healPick=true →
    // most-wounded friendly.
    _weakestOrStrongest(side, healPick) {
      const pool = this.squads.filter(s => s.side === side && s.hp > 0);
      if (pool.length === 0) return null;
      if (healPick) {
        return pool.reduce((a, b) =>
          (b.hp / this._maxHp(b)) < (a.hp / this._maxHp(a)) ? b : a);
      }
      // Prefer the enemy leader (E7) if present, else the strongest.
      const leader = pool.find(s => s.id === 'E7');
      if (leader) return leader;
      return pool.reduce((a, b) => (b.atk > a.atk ? b : a));
    }

    // v1.1 (#9): permadeath consequence. When a friendly squad breaks, it is
    // recorded — engraved on the Whetstone with a 'witnessed' valence (the
    // dignity of being named), and, if it was a chosen-party archetype,
    // marked permanently fallen for the run so it can't be re-fielded.
    _recordSquadLoss(sq) {
      if (sq.side !== 'F' || sq._lossRecorded) return;
      sq._lossRecorded = true;
      if (sq.name === 'Rixlor') return;  // Rixlor's own fall = battle loss, handled elsewhere
      if (global.WHETSTONE) {
        global.WHETSTONE.engraved.push({
          name: sq.name + ' (fell at ' + (this.cfg.title || 'the field') + ')',
          when: Date.now(), by_player: true, valence: 'witnessed'
        });
      }
      // Permanent within the save: a chosen archetype that falls is struck
      // from the roster for the rest of the run.
      if (sq.archetype && global.RIXLOR) {
        global.RIXLOR.fallen = global.RIXLOR.fallen || [];
        if (global.RIXLOR.fallen.indexOf(sq.archetype) < 0) {
          global.RIXLOR.fallen.push(sq.archetype);
        }
        this._addLog(sq.name + ' is lost for the rest of the war. The Whetstone bears it.');
      }
    }

    _endPlayerTurn() {
      if (this.victory) return;
      if (this._tacticMenuOpen) this._closeTacticMenu();
      this.turn = 'enemy';
      this._addLog('— End of player turn ' + this.turnCount + ' —');
      this._refreshSquadInfo();
      // Reset friendlies' active flag
      for (const s of this.squads.filter(x => x.side === 'F')) s.active = false;
      // v1.21.35: the quartermaster spends surplus healing on the wounded
      // before the enemy strikes, so excess potions aren't wasted.
      this._alliedAutoConsume();
      this._runEnemyTurn();
    }

    // ─── v1.20.26 "NASTY SURPRISE" ENGINE ───────────────────────────────
    // A dozen situational/profession enemy tricks beyond plain movement,
    // in the spirit of the Wizardry thief's back-rank leap. Each has a
    // trigger condition, a one-line warning, a mechanical effect, and an
    // Amiga-styled flash. Gated: at most one per ~3 turns, never on
    // turn 1, scaled down in the final third (Rixlor is strong by then).
    _maybeEnemySurprise() {
      if (this.victory) return;
      if (this.turnCount < 2) return;
      if (this._lastSurpriseTurn && (this.turnCount - this._lastSurpriseTurn) < 3) return;
      // base chance, lower in the final third
      const lateBattle = ['lastdoor', 'siege', 'thalos'].indexOf(this.battleId) >= 0;
      const chance = lateBattle ? 0.18 : 0.38;
      if (Math.random() > chance) return;

      const F = () => this.squads.filter(s => s.side === 'F' && s.hp > 0);
      const E = () => this.squads.filter(s => s.side === 'E' && s.hp > 0);
      const flash = (sq, ch, pal) => {
        if (!sq || !sq.glyph) return;
        const x = this.gridX + sq.x * TILE + TILE / 2;
        const y = this.gridY + sq.y * TILE + TILE / 2;
        this._bob(x, y, ch, pal[0], { dur: 520, size: 22, scale: 1.6, cycle: pal });
      };
      const PAL = {
        blood: ['#ff6040', '#c02818', '#800808', '#ff9070'],
        plasma: ['#e080ff', '#a050e0', '#6020c0', '#ff80e0'],
        steel: ['#e0e8f0', '#a8b8c8', '#6a7a8a', '#ffffff'],
        fire: ['#ffe080', '#fa9a3a', '#e0501a', '#ffd040'],
        venom: ['#a0e060', '#60a020', '#306010', '#c0ff80']
      };
      const log = (m) => this._addLog('⚠ ' + m);

      // The dozen. Each returns true if it fired (so we can retry).
      const SURPRISES = [
        // 1. Skirmisher leaps behind YOUR line and backstabs.
        () => {
          const sk = E().find(s => s.type === 'skirmisher' && !s._jumped);
          const fs = F();
          if (!sk || !fs.length) return false;
          let tgt = fs[0]; for (const f of fs) if (f.x < tgt.x) tgt = f;  // your rearmost
          sk._jumped = true; sk.x = Math.max(0, tgt.x - 1); sk.y = tgt.y;
          const dmg = Math.max(2, sk.atk);
          tgt.hp = Math.max(0, tgt.hp - dmg);
          flash(tgt, '✸', PAL.blood);
          log(sk.name + ' leaps thy line and backstabs ' + tgt.name + ' for ' + dmg + '!');
          if (tgt.hp <= 0) this._killSquadVisual(tgt);
          else this._regainBearingsCounter(tgt, sk);   // v1.21.32: the line reacts
          return true;
        },
        // 2. Hidden reserve: a concealed enemy squad reveals.
        () => {
          if (this._reserveRevealed) return false;
          const e = E()[0]; if (!e) return false;
          this._reserveRevealed = true;
          const tmpl = this.cfg.enemies[0];
          const nu = Object.assign({}, tmpl, {
            id: 'Ex', name: 'concealed reserve', side: 'E',
            x: Math.min(MAP_W - 1, e.x + 1), y: e.y, hp: Math.round((tmpl.hp || 20) * 0.8),
            maxhp: Math.round((tmpl.hp || 20) * 0.8), active: false
          });
          this.squads.push(nu);
          // Build a minimal glyph for the revealed reserve inline.
          const rpx = this.gridX + nu.x * TILE + TILE / 2;
          const rpy = this.gridY + nu.y * TILE + TILE / 2;
          nu.glyph = this.add.text(rpx, rpy, nu.type === 'skirmisher' ? '△' : '□', {
            fontFamily: '"Courier New", monospace', fontSize: '22px', color: '#aa6a4a'
          }).setOrigin(0.5).setDepth(10);
          nu.label = this.add.text(rpx, rpy - 16, 'Ex', {
            fontFamily: '"Courier New", monospace', fontSize: '9px', color: '#aa6a4a'
          }).setOrigin(0.5).setDepth(11);
          nu.ring = this.add.circle(rpx, rpy, 13).setStrokeStyle(1, 0x553030).setDepth(9);
          this._attachHpBar(nu, rpx, rpy);
          flash(nu, '!', PAL.steel);
          log('A concealed reserve breaks cover — a fresh enemy squad joins the line!');
          return true;
        },
        // 3. Commander's rally: all enemies regain morale + small heal.
        () => {
          const es = E(); if (es.length < 2) return false;
          for (const s of es) { s.morale = Math.min(199, s.morale + 25); s.hp = Math.min(s.maxhp, s.hp + 3); flash(s, '♦', PAL.gold || PAL.steel); }
          log('The enemy commander rallies the line — morale steadies, wounds close.');
          return true;
        },
        // 4. Focused volley: ranged enemies all fire at one squad.
        () => {
          const arch = E().filter(s => s.ranged);
          const fs = F(); if (arch.length < 2 || !fs.length) return false;
          const tgt = fs[Math.floor(Math.random() * fs.length)];
          let total = 0;
          for (const a of arch) { const d = Math.max(1, Math.round(a.atk * 0.7)); total += d; }
          tgt.hp = Math.max(0, tgt.hp - total);
          flash(tgt, '↯', PAL.steel);
          log('Massed volley! Every enemy bow turns on ' + tgt.name + ' — ' + total + ' damage.');
          if (tgt.hp <= 0) this._killSquadVisual(tgt);
          return true;
        },
        // 5. Poison cloud: a lingering venom on a friendly squad.
        () => {
          const fs = F(); if (!fs.length) return false;
          const tgt = fs[Math.floor(Math.random() * fs.length)];
          tgt._venom = 3;
          flash(tgt, '☣', PAL.venom);
          log('A venom-pot bursts at ' + tgt.name + '\'s feet — poison will gnaw for 3 turns.');
          return true;
        },
        // 6. Berserk: a wounded enemy doubles its attack for a turn.
        () => {
          const wounded = E().find(s => s.hp < s.maxhp * 0.4 && !s._berserk);
          if (!wounded) return false;
          wounded._berserk = 2; wounded.atk = Math.round(wounded.atk * 1.8);
          flash(wounded, '🜂', PAL.fire);
          log(wounded.name + ' goes berserk — its blows hit far harder now!');
          return true;
        },
        // 7. Dispel: the enemy strips a friendly buff/shield.
        () => {
          const buffed = F().find(s => s._dmgShield || s._warded || s._ironskin);
          if (!buffed) return false;
          buffed._dmgShield = 0; buffed._warded = 0; buffed._ironskin = 0;
          flash(buffed, '∅', PAL.plasma);
          log('An enemy adept unweaves ' + buffed.name + '\'s wards — its protection is gone.');
          return true;
        },
        // 8. Sapper breach: terrain hazard opens, damaging a cluster.
        () => {
          const fs = F(); if (fs.length < 2) return false;
          const c = fs[Math.floor(Math.random() * fs.length)];
          let hit = 0;
          for (const s of fs) {
            if (Math.abs(s.x - c.x) <= 1 && Math.abs(s.y - c.y) <= 1) {
              const d = 4 + Math.floor(Math.random() * 4); s.hp = Math.max(0, s.hp - d); hit++;
              flash(s, '✷', PAL.fire);
              if (s.hp <= 0) this._killSquadVisual(s);
            }
          }
          if (!hit) return false;
          log('Sappers blow a charge beneath thy line — the ground erupts under ' + hit + ' squad(s)!');
          return true;
        },
        // 9. Horror fear-aura: a friendly squad loses morale + may freeze.
        () => {
          const horror = E().find(s => s.horror);
          const fs = F(); if (!horror || !fs.length) return false;
          const tgt = fs[Math.floor(Math.random() * fs.length)];
          tgt.morale = Math.max(0, tgt.morale - 30); tgt._stun = Math.max(tgt._stun || 0, 1);
          flash(tgt, 'Ω', PAL.plasma);
          log('The ' + (horror.name || 'horror') + '\'s presence washes over ' + tgt.name + ' — they falter, frozen a moment.');
          return true;
        },
        // 10. Counter-charge: nearest enemy infantry slams a melee squad.
        () => {
          const inf = E().find(s => s.type === 'infantry');
          const fs = F(); if (!inf || !fs.length) return false;
          const tgt = fs.reduce((a, b) =>
            (Math.hypot(a.x - inf.x, a.y - inf.y) < Math.hypot(b.x - inf.x, b.y - inf.y) ? a : b));
          const d = Math.max(2, Math.round(inf.atk * 1.3));
          tgt.hp = Math.max(0, tgt.hp - d);
          flash(tgt, '»', PAL.steel);
          log(inf.name + ' counter-charges ' + tgt.name + ' for ' + d + '!');
          if (tgt.hp <= 0) this._killSquadVisual(tgt);
          return true;
        },
        // 11. Caster overload: enemy gains a burst of TP (next turn bigger).
        () => {
          if (!this._enemyTPPerTurn) return false;
          this._enemyTP = (this._enemyTP || 0) + 8;
          log('The enemy commander draws deep on the field — its next tactic will be terrible.');
          return true;
        },
        // 12. Feigned rout → ambush: an enemy "flees," then a flank hits.
        () => {
          const es = E(); const fs = F();
          if (es.length < 2 || !fs.length) return false;
          const tgt = fs[Math.floor(Math.random() * fs.length)];
          const d = 3 + Math.floor(Math.random() * 5);
          tgt.hp = Math.max(0, tgt.hp - d);
          flash(tgt, '✶', PAL.blood);
          log('The enemy feigns a rout — then wheels and takes ' + tgt.name + ' in the flank for ' + d + '!');
          if (tgt.hp <= 0) this._killSquadVisual(tgt);
          return true;
        }
      ];

      // Try surprises in random order until one fires.
      const order = SURPRISES.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      for (const k of order) {
        let fired = false;
        try { fired = SURPRISES[k](); } catch (e) { fired = false; }
        if (fired) {
          this._lastSurpriseTurn = this.turnCount;
          if (global.SFX) global.SFX.clash && global.SFX.clash();
          this._refreshSquadInfo();
          this._checkVictory();
          break;
        }
      }
    }

    // Helper: mark a squad visually dead + record the loss.
    _killSquadVisual(s) {
      if (!s) return;
      if (s.glyph) { try { s.glyph.setColor('#5a3030'); } catch (e) {} }
      if (s.label) { try { s.label.setColor('#3a2020'); } catch (e) {} }
      if (s.ring)  { try { s.ring.setVisible(false); } catch (e) {} }
      this._updateHpBar(s);
      this._popFloat(s, 'BROKEN!', '#ff4a4a', 42);
      if (global.SFX) global.SFX.break_ && global.SFX.break_();
      this._recordSquadLoss(s);
    }

    _runEnemyTurn() {
      this._resetAttacks('E');   // v1.21.24: enemies renew their attacks each round
      // v1.20.26: the enemy may spring a "nasty surprise" — one of a
      // dozen profession/situational tricks — before acting. Gated so
      // it stays a surprise rather than every-turn noise.
      this._maybeEnemySurprise();
      // v1.1: the enemy strategist may open with a tactic (the duel).
      this._maybeEnemyCast();
      const enemies = this.squads.filter(s => s.side === 'E' && s.hp > 0);
      let idx = 0;
      const step = () => {
        if (this.victory) return;
        if (idx >= enemies.length) {
          this.turn = 'player';
          this.turnCount++;
          this._resetAttacks('F');   // v1.21.24: renew the line's attacks each round
          // v1.1: regenerate a little TP each turn (DoaE rests restore TP),
          // and tick down timed tactic effects.
          // v1.10: intrinsics can boost regen. tide_memory (from eating
          // Funeral Shoals) adds +1 TP/turn.
          const intrinsicRegen = (global.RIXLOR && global.RIXLOR.intrinsicTpRegen)
            ? global.RIXLOR.intrinsicTpRegen() : 0;
          // v1.20.26: rank-scaled regen (was a flat +3 that refilled the
          // fire-spam loop every turn). rank 0 → +1, ramping to +5 at
          // Hammer. Power is earned across the campaign.
          const rankRegen = (global.TacticSystem && global.TacticSystem.tpRegen)
            ? global.TacticSystem.tpRegen(this._rankIdx || 0) : 3;
          // v1.20.27: the reservoirs sustain a higher regen at Old Thalos.
          const effRegen = this._reservoirRegen ? Math.max(rankRegen, this._reservoirRegen) : rankRegen;
          this._tp = Math.min(this._tpMax, this._tp + effRegen + intrinsicRegen);
          // v1.5: the enemy tactician also regens TP each turn so the
          // duel continues across the whole battle.
          if (this._enemyTPPerTurn) {
            this._enemyTP = Math.min((this._enemyTPPerTurn * 6), this._enemyTP + this._enemyTPPerTurn);
          }
          if (this._tacticDisableAttack > 0) this._tacticDisableAttack--;
          this.squads.forEach(s => {
            if (s._stun > 0) s._stun--;
            if (s._turncoat > 0) s._turncoat--;
            // v1.20.26: poison cloud (from the venom-pot surprise) gnaws
            // each turn, then clears.
            if (s._venom > 0) {
              const vd = 2 + Math.floor(Math.random() * 3);
              s.hp = Math.max(0, s.hp - vd);
              this._addLog(s.name + ' suffers ' + vd + ' from venom.');
              s._venom--;
              if (s.hp <= 0) this._killSquadVisual(s);
            }
            // v1.21.19 (#4): a regen pet mends a little each turn.
            if (s._petRegen > 0 && s.hp > 0 && s.hp < this._maxHp(s)) {
              s.hp = Math.min(this._maxHp(s), s.hp + s._petRegen);
            }
            // v1.34 fix: expire temporary dwarf_anvil aura + duel/taunt timers
            if (s._dwarfAnvilTurns > 0) {
              s._dwarfAnvilTurns--;
              if (s._dwarfAnvilTurns === 0) s._ironskin = false;
            }
            if (s._tauntTurns > 0) {
              s._tauntTurns--;
              if (s._tauntTurns === 0) s._tauntedBy = null;
            }
            if (s._duelTurns > 0) s._duelTurns--;
            // v1.20.26: berserk wears off, restoring normal attack.
            if (s._berserk > 0) {
              s._berserk--;
              if (s._berserk === 0) { s.atk = Math.round(s.atk / 1.8); }
            }
          });
          this._applySquadQuirks();
          this._addLog('— Player turn ' + this.turnCount + ' —  (TP ' + this._tp + '/' + this._tpMax + ')');
          // v1.5: refresh Takālu's prescience-glow on the enemy tactician.
          // After TP regen, if Rixlor has the gift and the tactician's
          // current TP would let them cast their cheapest tactic next
          // turn, light them up.
          this._refreshPrescienceGlow();
          this._refreshSquadInfo();
          return;
        }
        const e = enemies[idx++];
        // v1.1: stunned (Sap-Will) enemies lose their turn.
        if (e._stun > 0) { this._addLog(e.name + ' is gripped by doubt and does nothing.');
          this.time.delayedCall(220, step); return; }
        // v1.1: Still-Hand suppresses ALL enemy attacks (they may still move).
        const attacksSuppressed = this._tacticDisableAttack > 0;
        // v1.1: a turncoat enemy attacks its own side.
        const targetSide = (e._turncoat > 0) ? 'E' : 'F';
        const pool = this.squads.filter(s => s.side === targetSide && s.hp > 0 && s !== e);
        if (!pool.length) { this._checkVictory(); if (!this.victory) this.time.delayedCall(120, step); return; }
        let target = pool[0], bestD = 999;
        // v1.34: honor hinge-key single-combat taunt target lock
        const forced = e._tauntedBy ? pool.find(f => f.id === e._tauntedBy) : null;
        if (forced) {
          target = forced;
          bestD = Math.abs(forced.x - e.x) + Math.abs(forced.y - e.y);
        } else {
          for (const f of pool) {
            const d = Math.abs(f.x - e.x) + Math.abs(f.y - e.y);
            if (d < bestD) { bestD = d; target = f; }
          }
        }
        if (bestD <= 1 && !attacksSuppressed) {
          if (e._turncoat > 0) this._addLog(e.name + ' (turned) strikes its own!');
          this._attack(e, target);
          // v1.21.24: multi-attack species keep striking while adjacent.
          let guard = 0;
          while ((e._atkLeft || 0) > 0 && target.hp > 0 && guard++ < 4 &&
                 (Math.abs(target.x - e.x) + Math.abs(target.y - e.y)) <= 1) {
            this._attack(e, target);
          }
        } else if (bestD <= 1 && attacksSuppressed) {
          this._addLog(e.name + ' raises its arm — but its hand will not obey.');
        } else if (e.ranged && !attacksSuppressed && bestD <= (e.range || 4)) {
          // v1.5: ranged attack — fires at target up to e.range tiles away
          // without closing. Slingers, ember-throwers, lancers, the Drowned
          // Murmurer, the Pale Geometer. Damage is the same _attack call
          // but the attacker doesn't move.
          this._attack(e, target);
          this._addLog('  (' + e.name + ' fires from ' + bestD + ' away.)');
          // v1.21.24: rapid shooters loose their remaining budget.
          let rguard = 0;
          while ((e._atkLeft || 0) > 0 && target.hp > 0 && rguard++ < 4 &&
                 (Math.abs(target.x - e.x) + Math.abs(target.y - e.y)) <= (e.range || 4)) {
            this._attack(e, target);
          }
        } else {
          const dx = Math.sign(target.x - e.x);
          const dy = Math.sign(target.y - e.y);
          const move = e.type === 'skirmisher' ? 3 : 2;
          // v1.5: ranged units want SOME distance — back away if too close.
          // Already-adjacent ranged units retreat one step instead of moving in.
          const wantsBack = e.ranged && bestD <= 1;
          const ddx = wantsBack ? -dx : dx;
          const ddy = wantsBack ? -dy : dy;
          for (let m = 0; m < move; m++) {
            const nx = e.x + ddx;
            const ny = e.y + ddy;
            if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) break;
            if (this.squads.some(s => s.hp > 0 && s.x === nx && s.y === ny)) break;
            e.x = nx; e.y = ny;
          }
          const px = this.gridX + e.x * TILE + TILE/2;
          const py = this.gridY + e.y * TILE + TILE/2;
          this._tweenSquadVisuals(e, px, py);
          this._addLog(e.name + (wantsBack ? ' falls back to shooting range.' : ' advances.'));
        }
        this.time.delayedCall(380, step);
      };
      step();
    }

    // v1.5: Takālu's prescience-gift render. After Dream 2, an enemy
    // tactician whose current TP is enough to cast their cheapest tactic
    // gathers a yellow aura — "a glow upon him, plain as a lantern".
    // The aura is a separate sprite below the glyph, pulsed by a tween
    // on alpha (NEVER setColor inside a tween updater — see CRASH-002).
    _refreshPrescienceGlow() {
      // Are we even capable of seeing it?
      const giftActive = global.RIXLOR && global.RIXLOR.learnedPrescience;
      // Find the tactician.
      const tactician = this.squads.find(
        s => s.side === 'E' && s.horror === 'tactician' && s.hp > 0
      );
      // If no tactician or no gift, hide any existing glow and stop.
      if (!tactician || !giftActive || this._tacticEnemyTacticsSealed) {
        if (this._presciAura) {
          this._presciAura.setVisible(false);
        }
        return;
      }
      // What's the cheapest tactic this tactician could cast?
      const tCfg = (global.ENEMY_TACTICIANS && this.cfg.tacticianKey)
        ? global.ENEMY_TACTICIANS[this.cfg.tacticianKey] : null;
      let cheapest = Infinity;
      if (tCfg && tCfg.tactics && global.TacticSystem) {
        for (const id of tCfg.tactics) {
          const t = global.TacticSystem.tacticById(id);
          if (t && typeof t.tp === 'number' && t.tp < cheapest) cheapest = t.tp;
        }
      }
      // Knit (heal-self) is always considered if wounded.
      if (tactician.hp < this._maxHp(tactician) * 0.5 && global.TacticSystem) {
        const knit = global.TacticSystem.tacticById('knit');
        if (knit && knit.tp < cheapest) cheapest = knit.tp;
      }
      const willCast = this._enemyTP >= cheapest;
      // Build aura on first use; reuse thereafter.
      if (!this._presciAura) {
        this._presciAura = this.add.circle(0, 0, TILE * 0.75, 0xffd84a, 0.35)
          .setDepth(9)        // below glyph (10) but above the cell BG
          .setVisible(false);
        // Pulse softly — alpha tween only, no color changes inside the
        // updater. CRASH-002 safe.
        this.tweens.add({
          targets: this._presciAura,
          alpha: { from: 0.15, to: 0.6 },
          duration: 700,
          yoyo: true,
          repeat: -1
        });
      }
      // Position the aura under the tactician and toggle visibility.
      if (tactician.glyph) {
        this._presciAura.x = tactician.glyph.x;
        this._presciAura.y = tactician.glyph.y;
      }
      this._presciAura.setVisible(willCast);
      if (willCast && !this._presciAnnounced) {
        this._addLog('  (Thou seest a glow about ' + tactician.name + '. He gathers his will.)');
        this._presciAnnounced = true;
      } else if (!willCast) {
        this._presciAnnounced = false;
      }
    }

    // v1.1: the enemy strategist (e.g. the Crowned Wraith) casts a tactic if
    // it has TP and isn't sealed. Simple AI: heal if hurt, else hit the line.
    _maybeEnemyCast() {
      if (this.victory || this._enemyTP <= 0 || this._tacticEnemyTacticsSealed) return;
      if (!global.TacticSystem) return;
      // v1.5: every off-world battle is a duel. The named tactician (E7) is
      // whichever ENEMY_TACTICIANS[cfg.tacticianKey] points at; their tactic
      // list comes from that table, with siege keeping its prior behavior.
      const tactician = this.squads.find(s => s.side === 'E' && s.id === 'E7' && s.hp > 0);
      if (!tactician) return;

      const tCfg = (global.ENEMY_TACTICIANS && this.cfg.tacticianKey)
        ? global.ENEMY_TACTICIANS[this.cfg.tacticianKey] : null;
      // Pick logic:
      //  - if wounded < 50%, try knit (heal self/line)
      //  - else cycle through this tactician's tactic list, preferring
      //    crowd damage (pyrewind/floodtide) when multiple friendlies remain
      const livingFriendlies = this.squads.filter(s => s.side === 'F' && s.hp > 0).length;
      let pick = null;
      if (tactician.hp < this._maxHp(tactician) * 0.5) {
        pick = global.TacticSystem.tacticById('knit') ||
               global.TacticSystem.tacticById('knitline');
      } else if (tCfg && tCfg.tactics && tCfg.tactics.length) {
        // Rotate through the list each cast; prefer the AOE if 3+ targets.
        this._enemyTacticIdx = (this._enemyTacticIdx || 0);
        const list = tCfg.tactics;
        let candidate = null;
        if (livingFriendlies >= 3) {
          const aoe = list.find(id => {
            const t = global.TacticSystem.tacticById(id);
            return t && t.target && (t.target === 'enemyAll' || t.target === 'allyAll');
          });
          if (aoe) candidate = aoe;
        }
        if (!candidate) {
          candidate = list[this._enemyTacticIdx % list.length];
          this._enemyTacticIdx++;
        }
        pick = global.TacticSystem.tacticById(candidate);
      } else {
        // Legacy fallback (siege path).
        pick = global.TacticSystem.tacticById('pyrewind') ||
               global.TacticSystem.tacticById('spark');
      }
      if (!pick || this._enemyTP < pick.tp) return;
      this._enemyTP -= pick.tp;
      const eff = global.TacticSystem.resolve(pick, { casterIntel: 4, nearWater: this._nearWater() });
      this._addLog('★ ' + tactician.name + ' casts ' + pick.name + '.');
      this._applyTacticEffect(pick, eff, 'E');
      // v1.5: clear the prescience glow — they just cast, so the next
      // glow reading should be re-evaluated against post-cast TP.
      this._refreshPrescienceGlow();
    }


    _checkVictory() {
      const fAlive = this.squads.some(s => s.side === 'F' && s.hp > 0);
      const eAlive = this.squads.some(s => s.side === 'E' && s.hp > 0);

      // v1.20.29: THE THALOS KOBAYASHI MARU. This battle cannot be won
      // by attrition — the Midgaard host is endless. Thin the enemy
      // line and a fresh wave pours down from the Infernite Mountains.
      // No matter how Rixlor performs, the end is the Infernite Queen's
      // Last Stroke: a dimensional blow that kills most of BOTH sides,
      // under cover of which the councillors escape to New Thalos. The
      // climax fires when Rixlor is about to be overwhelmed.
      if (this.battleId === 'thalos' && !this._thalosClimaxFired) {
        const fLiving = this.squads.filter(s => s.side === 'F' && s.hp > 0).length;
        const eLiving = this.squads.filter(s => s.side === 'E' && s.hp > 0).length;
        this._thalosWave = this._thalosWave || 0;
        // Overwhelm conditions (any): friendlies nearly gone, OR many
        // waves have come and the player is pressed, OR a hard wave cap.
        const overwhelmed =
          fLiving <= 3 ||
          (this._thalosWave >= 4) ||
          (this._thalosWave >= 2 && eLiving >= 9) ||
          this.turnCount >= 14;
        if (overwhelmed) {
          this._thalosClimaxFired = true;
          this._thalosClimax();
          return;
        }
        // Not overwhelmed yet — if the line has thinned, send a wave.
        if (eLiving <= 3) {
          this._spawnThalosWave();
          return;   // battle continues
        }
        // Thalos never falls through to normal win/loss; only loss if
        // truly everyone friendly is dead (shouldn't happen before the
        // climax, but guard it).
        if (!fAlive) this._declareVictory('loss');
        return;
      }

      // v0.8.22: the siege fusion. Once the proud Midgaardian rank-and-file
      // (E1-E4) are half-fallen, Mehet fuses with the Queen: surviving foes
      // become wraiths (renamed, +morale) and the Queen herself hardens.
      if (this.cfg.isSiege && !this._fusionFired) {
        const proud = this.squads.filter(s => ['E1','E2','E3','E4'].indexOf(s.id) >= 0);
        const proudDown = proud.filter(s => s.hp <= 0).length;
        if (proudDown >= 2 && eAlive && fAlive) {
          this._fusionFired = true;
          this._triggerFusion();
          return;  // pause victory resolution for the fusion card
        }
      }
      if (!eAlive) this._declareVictory('win');
      else if (!fAlive) this._declareVictory('loss');
    }

    // v1.20.29: spawn a fresh Midgaard wave descending from the top
    // (the Infernite Mountains). Each wave escalates slightly.
    _spawnThalosWave() {
      this._thalosWave = (this._thalosWave || 0) + 1;
      const w = this._thalosWave;
      this._addLog('⚠ Another wave pours down the Infernite Mountains! (wave ' + w + ')');
      if (global.SFX) global.SFX.break_ && global.SFX.break_();
      const templates = [
        { name: 'Midgaard Pikemen', type: 'infantry', hp: 38 + w * 3, atk: 11 + w, def: 7, pike: true },
        { name: 'Midgaard Pikemen', type: 'infantry', hp: 38 + w * 3, atk: 11 + w, def: 7, pike: true },
        { name: 'Infernite Lamia-brood', type: 'skirmisher', hp: 26 + w * 2, atk: 12 + w, def: 4, horror: 'lamia', morale: 200 },
        { name: 'Infernite Lamia-brood', type: 'skirmisher', hp: 26 + w * 2, atk: 12 + w, def: 4, horror: 'lamia', morale: 200 }
      ];
      let n = 0;
      templates.forEach((tmpl, i) => {
        const gx = 8 + i * 6, gy = 1 + (i % 2);
        if (this.squads.some(s => s.hp > 0 && s.x === gx && s.y === gy)) return;
        const nu = Object.assign({ id: 'W' + w + '_' + i, side: 'E',
          morale: tmpl.morale || 100, active: false, maxhp: tmpl.hp, x: gx, y: gy }, tmpl);
        this.squads.push(nu);
        const px = this.gridX + gx * TILE + TILE / 2;
        const py = this.gridY + gy * TILE + TILE / 2;
        const glyph = nu.horror === 'lamia' ? 'ζ' : '□';
        nu.glyph = this.add.text(px, py, glyph, {
          fontFamily: '"Courier New", monospace', fontSize: '22px',
          color: nu.horror === 'lamia' ? '#c878e0' : '#aa6a4a'
        }).setOrigin(0.5).setDepth(10);
        nu.label = this.add.text(px, py - 16, nu.id, {
          fontFamily: '"Courier New", monospace', fontSize: '9px', color: '#aa6a4a'
        }).setOrigin(0.5).setDepth(11);
        nu.ring = this.add.circle(px, py, 13).setStrokeStyle(1, 0x553030).setDepth(9);
        this._attachHpBar(nu, px, py);
        // descend-in flourish
        this._bob(px, py - 40, '↓', '#c878e0', { dy: 40, dur: 420, size: 18 });
        n++;
      });
      this._refreshSquadInfo();
    }

    // v1.20.29: THE CLIMAX. The Infernite Queen's Last Stroke kills most
    // of both sides; under cover of it the councillors escape through
    // portals to New Thalos. Then a vision of New Thalos: a Sumerian-
    // brick city on sand under blue sky. The last scene of the game
    // (bar the Ugarit/Lake-Mem coda in the epilogue).
    _thalosClimax() {
      const W = this.W, H = this.H;
      this.victory = 'climax';   // lock input
      if (global.SFX) global.SFX.break_ && global.SFX.break_();
      const shock = this.add.rectangle(W / 2, H / 2, W, H, 0xc060ff, 0).setDepth(45);
      this.tweens.add({ targets: shock, fillAlpha: 0.7, duration: 600, yoyo: true, hold: 200 });
      const q = this.squads.find(s => s.id && s.id.indexOf('E9') === 0 && s.hp > 0) ||
                this.squads.find(s => s.side === 'E' && s.hp > 0);
      const qx = q && q.glyph ? q.glyph.x : W / 2;
      const qy = q && q.glyph ? q.glyph.y : H / 2;
      const PAL = ['#e080ff', '#a050e0', '#6020c0', '#ff80e0', '#ffffff'];
      for (let i = 0; i < 28; i++) {
        const ang = (i / 28) * Math.PI * 2;
        this._bob(qx, qy, ['✦', '✶', '※', '◊'][i % 4], PAL[i % PAL.length], {
          dx: Math.cos(ang) * 260, dy: Math.sin(ang) * 200, dur: 900, size: 22, cycle: PAL, cycleMs: 50
        });
      }
      this._addLog('✦✦✦ THE INFERNITE QUEEN STRIKES — a dimensional blow tears the field. ✦✦✦');
      this.time.delayedCall(700, () => {
        const survivorsF = new Set(['F1', 'F11', 'F12']);   // Rixlor, Ugarit, Nikkal
        let fellF = 0, fellE = 0;
        for (const s of this.squads) {
          if (s.hp <= 0) continue;
          const keep = (s.side === 'F' && survivorsF.has(s.id)) ||
                       (s.side === 'E' && s.id && s.id.indexOf('E9') === 0);
          if (!keep && Math.random() < 0.92) {
            s.hp = 0;
            if (s.glyph) { try { s.glyph.setColor('#3a2030'); } catch (e) {} }
            if (s.label) { try { s.label.setColor('#241018'); } catch (e) {} }
            if (s.side === 'F') fellF++; else fellE++;
          }
        }
        this._addLog('Of every hundred on both walls, ninety-two are gone. (' + fellF + ' of thine, ' + fellE + ' of theirs.)');
        // v1.21.17: tally the friendly survivors — the protected named
        // few plus whoever the 8% spared. The more squads Rixlor kept
        // alive into the Stroke, the fuller the Lake-Mem coda becomes.
        this._thalosSurvivorsF = this.squads.filter(s => s.side === 'F' && s.hp > 0).length;
        this._refreshSquadInfo();
        this.time.delayedCall(900, () => this._thalosPortals());
      });
    }

    _thalosPortals() {
      const W = this.W, H = this.H;
      this._addLog('The guardians see it: the last councillors are opening dimensional gates — slipping to New Thalos as the city dies.');
      const PORT = ['#60d0ff', '#a060ff', '#ffd060', '#60ffd0'];
      for (let p = 0; p < 4; p++) {
        const cx = this.gridX + (12 + p * 4) * TILE;
        const cy = this.gridY + 19 * TILE;
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * Math.PI * 2;
          this._bob(cx, cy, '◌', PORT[p % PORT.length], {
            dx: Math.cos(ang + p) * 22, dy: Math.sin(ang + p) * 22,
            dur: 1100, delay: p * 120 + i * 20, size: 18, cycle: PORT, cycleMs: 60, scale: 1.4
          });
        }
        this._bob(cx, cy + 26, '☖', '#ffe7a0', { dy: -26, dur: 900, delay: p * 120 + 300, size: 16 });
      }
      if (global.SFX) global.SFX.whetstone && global.SFX.whetstone();
      this.time.delayedCall(1500, () => this._newThalosVision());
    }

    _newThalosVision() {
      const W = this.W, H = this.H;
      // v1.20.30: New Thalos stays a MYSTERY. We do NOT depict it as a
      // built, settled place — the councillors step through the gate and
      // we catch only a fleeting glimpse of somewhere far and sunlit
      // (sand, a hint of brick, blue sky) before the ring closes. No
      // chronicle records where they went. The substantive final image
      // is Lake Mem (next beat).
      const cover = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0).setDepth(50);
      this.tweens.add({ targets: cover, fillAlpha: 1, duration: 700, onComplete: () => {
        // A single shimmering gate-ring, centred, with only a half-seen
        // sunlit beyond — sand + a faint brick silhouette, blue light.
        const cxp = W / 2, cyp = H / 2;
        // the "beyond" seen through the ring: a soft sand+sky wash + a
        // ghosted Sumerian brick silhouette, deliberately indistinct.
        const beyond = this.add.graphics().setDepth(51);
        beyond.fillStyle(0x6aa8e0, 0.5); beyond.fillCircle(cxp, cyp, 78);        // blue sky
        beyond.fillStyle(0xd8b878, 0.5); beyond.fillRect(cxp - 78, cyp + 18, 156, 60); // sand
        beyond.fillStyle(0xb87838, 0.4);                                          // faint brick
        beyond.fillRect(cxp - 28, cyp - 6, 56, 34);
        beyond.fillRect(cxp - 18, cyp - 22, 36, 16);
        // mask the beyond to a soft disc by drawing a ring over it
        const ring = this.add.circle(cxp, cyp, 8, 0x000000, 0)
          .setStrokeStyle(4, 0x80e0ff, 1).setDepth(53);
        this.tweens.add({ targets: ring, radius: 86, duration: 1200, ease: 'Quad.easeOut' });
        const PORT = ['#80e0ff', '#c060ff', '#ffe060', '#60ffc0'];
        for (let i = 0; i < 24; i++) {
          const ang = (i / 24) * Math.PI * 2;
          this._bob(cxp, cyp, ['◌', '○', '✦', '∘'][i % 4], PORT[i % PORT.length], {
            dx: Math.cos(ang) * 86, dy: Math.sin(ang) * 86,
            dur: 1300, delay: i * 25, size: 16, cycle: PORT, cycleMs: 55, scale: 1.4
          });
        }
        // the councillors, small silhouettes, stepping INTO the glow.
        for (let k = 0; k < 4; k++) {
          this._bob(cxp - 40 + k * 8, cyp + 56, '☗', '#2a2018',
            { dx: 40 - k * 8, dy: -56, dur: 1100, delay: 300 + k * 120, size: 15, alpha: 0.9 });
        }
        this.add.text(W / 2, 50, 'NEW THALOS — somewhere sunlit and far', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '26px', color: '#cfe0ff', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(55);
        this.add.text(W / 2, 84,
          'The councillors step through, and the gate closes behind them. Where they founded New Thalos, no chronicle records — its place is kept secret to this day.', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '13px', color: '#90a0c0', fontStyle: 'italic',
          wordWrap: { width: W * 0.72 }, align: 'center'
        }).setOrigin(0.5).setDepth(55);
        this.add.text(W / 2, H - 30, '— press SPACE —', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '14px', color: '#7a8aa8', fontStyle: 'italic'
        }).setOrigin(0.5).setDepth(55);
        // Fade the ring + beyond out after a beat (it closes / mystery).
        this.tweens.add({ targets: [ring, beyond], alpha: 0, duration: 1000, delay: 2600 });
        this._climaxStage = 'newthalos';
        this._climaxDone = true;   // SPACE now advances to the Lake Mem coda
      }});
    }

    // v1.20.30: THE LAKE MEM CODA — the true present-day final image.
    // The small Thalosian remnant did NOT portal away; they fell back to
    // Lake Mem, fended off the lamia brood, and raised a crude rubble-
    // building establishment on the shore. This is the "present day on
    // SlothMUD" situation: Old Thalos a lamia ruin, New Thalos a secret,
    // and Lake Mem a rough living settlement of survivors.
    _lakeMemCoda() {
      const W = this.W, H = this.H;
      // wipe the New Thalos tableau
      this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 1).setDepth(60);
      const groundY = H * 0.64;
      // dusk sky over the lake
      this.add.rectangle(W / 2, H * 0.32, W, H * 0.64, 0x2a3a52, 1).setDepth(61);
      this.add.circle(W * 0.20, H * 0.22, 26, 0xe8c878, 0.8).setDepth(61);  // low sun
      // ── Lake Mem: a long water filling the right, DF-style. ──
      const water = this.add.graphics().setDepth(61);
      water.fillStyle(0x2a4a72, 1); water.fillRect(W * 0.55, H * 0.30, W * 0.45, H * 0.70);
      water.fillStyle(0x3a5a88, 0.7);
      for (let i = 0; i < 9; i++) water.fillRect(W * 0.55, H * 0.30 + i * 26 + (i%2)*4, W * 0.45, 3); // ripples
      // DF shore glyphs (reeds on the near shore, stone on the far)
      const put = (gx, gy, ch, color, size, alpha) => this.add.text(gx, gy, ch, {
        fontFamily: '"Courier New", monospace', fontSize: (size||14)+'px', color: color
      }).setOrigin(0.5).setDepth(62).setAlpha(alpha==null?0.9:alpha);
      for (let y = 0; y < 8; y++) {
        put(W * 0.54, H * 0.32 + y * 30, ',', '#5a7a3a', 13, 0.7);          // reed shore
        put(W * 0.985, H * 0.34 + y * 28, '▲', '#6a6a72', 12, 0.5);          // stone far shore
        put(W * 0.70 + (y%3)*30, H * 0.36 + y * 26, '≈', '#3a5a88', 13, 0.6);// open water
      }
      // ground
      this.add.rectangle(W / 2, H * 0.82, W, H * 0.36, 0x4a4030, 1).setDepth(61);
      // ── crude RUBBLE buildings on the shore — irregular stacked stone. ──
      const rub = this.add.graphics().setDepth(62);
      const rubble = (bx, bw, bh) => {
        // a lumpy rubble hut: stacked uneven blocks, a dark doorway.
        for (let yy = 0; yy < bh; yy += 7) {
          for (let xx = 0; xx < bw; xx += 9) {
            const jx = (Math.random() * 4 - 2), jy = (Math.random() * 3 - 1);
            const tone = [0x6a5a48, 0x7a6a54, 0x5a4a3a][Math.floor(Math.random()*3)];
            rub.fillStyle(tone, 1);
            rub.fillRect(bx + xx + jx, groundY - yy - 7 + jy, 8, 6);
          }
        }
        rub.fillStyle(0x201810, 1); rub.fillRect(bx + bw/2 - 5, groundY - 14, 10, 14); // door
      };
      rubble(W * 0.10, 70, 40);
      rubble(W * 0.24, 90, 52);
      rubble(W * 0.40, 60, 36);
      // a thin smoke wisp from a hearth
      for (let i = 0; i < 4; i++) this._bob(W * 0.27, groundY - 54 - i*10, '·', '#8a8a8a', { dy: -20, dur: 1600, delay: i*200, size: 14, alpha: 0.5 });
      // ── the family: Ugarit, Nikkal, four sons — small figures by the huts. ──
      put(W * 0.30, groundY - 6, '☗', '#d8c9a7', 16);   // Ugarit
      put(W * 0.33, groundY - 6, '☖', '#e0b890', 16);   // Nikkal (spear)
      for (let k = 0; k < 4; k++) put(W * 0.36 + k * 7, groundY - 4, '·', '#c8b890', 12);  // four sons
      // Nikkal's spear, raised toward the treeline
      put(W * 0.345, groundY - 18, '/', '#c8c8d0', 14);
      // v1.21.17: SURVIVOR-SCALED SETTLEMENT. Beyond the protected few
      // (Rixlor/Ugarit/Nikkal), every fighter Rixlor kept alive into the
      // Queen's Stroke who was spared by the 8% reaches the lake — drawn
      // as extra figures along the shore, with an extra rubble-house if
      // a real remnant survived.
      const surv = this._thalosSurvivorsF || 3;
      const extra = Math.max(0, Math.min(9, surv - 3));
      if (extra >= 4) rubble(W * 0.52, 64, 34);        // a fourth house when many lived
      for (let k = 0; k < extra; k++) {
        const fx = W * (0.13 + 0.30 * (k / Math.max(1, extra)));
        put(fx, groundY - 4 - (k % 2) * 3, (k % 3 === 0 ? '☗' : '·'), '#c8b890', 13, 0.85);
      }
      // ── the lamias, held at bay at the far dark edge (top-left treeline). ──
      for (let k = 0; k < 3; k++) {
        put(W * 0.06 + k * 18, H * 0.20 + (k%2)*10, 'ζ', '#9a5ac0', 15, 0.8);
      }
      // captions
      this.add.text(W / 2, 36, 'LAKE MEM', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '32px', color: '#cfe7d8', fontStyle: 'italic',
        stroke: '#2a5a4a', strokeThickness: 2
      }).setOrigin(0.5).setDepth(64);
      this.add.text(W / 2, 70,
        'The remnant did not flee through any gate. They fell back to the lake, beat off the Queen\'s brood, and raised rough rubble-houses on the shore. Ugarit keeps the water; Nikkal keeps the spear; their four sons grow up by the reeds. The lamias hold the far dark, and come no nearer. So it stands, to this day.', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '13px', color: '#a8c0b0', fontStyle: 'italic',
        wordWrap: { width: W * 0.74 }, align: 'center'
      }).setOrigin(0.5).setDepth(64);
      // v1.21.17: name the tally — how many of Rixlor's command reached
      // the lake alive (scales the settlement above).
      const survN = this._thalosSurvivorsF || 3;
      this.add.text(W / 2, H * 0.93,
        (survN <= 3
          ? 'Of all Rixlor led, only the named few reached the lake — but the line held.'
          : 'Of all Rixlor led, ' + survN + ' reached the lake alive — every one a house-fire lit on this shore.'), {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '12px', color: '#8aa898', fontStyle: 'italic',
        wordWrap: { width: W * 0.7 }, align: 'center'
      }).setOrigin(0.5).setDepth(64);
      this.add.text(W / 2, H - 28, '— press SPACE to walk down to the shore —', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '14px', color: '#7aa890', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(64);
      (global.thalos_lakemem_lore || []).forEach(L => this._addLog(L));
      this._climaxStage = 'lakemem';
    }

    // v0.8.22: the dramatic turn — Mehet and the Queen become one, and the
    // living host (and the battle-dead) rise as wraiths.
    _triggerFusion() {
      if (global.SFX) global.SFX.break_();
      this.tCard.show({
        speaker: 'bargrivyek',
        lines: (global.SIEGE_LINES && global.SIEGE_LINES.siege_fusion) || [],
        onClose: () => {
          // Surviving enemy squads become wraiths: harder, fearless.
          this.squads.filter(s => s.side === 'E' && s.hp > 0).forEach(s => {
            if (s.id === 'E7') {
              s.name = 'The Crowned Wraith (Mehet + Queen)';
              s.atk += 3; s.def += 2; s.hp += 16; s.maxhp = (s.maxhp || s.hp);
            } else {
              s.name = s.name.replace('Midgaard Proud', 'Midgaard Wraith')
                             .replace('Infernite', 'Wraith');
              s.atk += 2; s.morale = 130;
            }
          });
          this._addLog('Mehet and the Queen are one. The proud become wraiths. The square turns grey.');
          this._refreshSquadGlyphs && this._refreshSquadGlyphs();
        }
      });
    }

    _declareVictory(result) {
      this.victory = result;
      if (global.SFX) {
        if (result === 'win') global.SFX.victory();
        else global.SFX.defeat();
      }
      const W = this.W, H = this.H;
      const text = result === 'win' ? 'VICTORY' : 'DEFEAT';
      const color = result === 'win' ? '#88c8c0' : '#6a1212';
      this.add.rectangle(W/2, H/2, W, 140, 0x000000, 0.78).setDepth(40);
      this.add.text(W/2, H/2 - 18, text, {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '52px', color, fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(41);
      this.add.text(W/2, H/2 + 28, '— press SPACE to continue —', {
        fontFamily: '"Cormorant Garamond", Georgia, serif',
        fontSize: '15px', color: '#a89878', fontStyle: 'italic'
      }).setOrigin(0.5).setDepth(41);
      // v1.20.28: the Old Thalos aftermath — this "victory" is a
      // catastrophe. Surface the canonical outcome: ~92% of both sides
      // dead, the survivors fleeing east to Lake Mem / New Thalos, and
      // the lamia brood inheriting the ruin.
      if (result === 'win' && this.battleId === 'thalos') {
        (global.thalos_casualties_lore || []).forEach(L => this._addLog(L));
        (global.thalos_ugarit_lore || []).forEach(L => this._addLog(L));
        (global.thalos_lamia_lore || []).slice(1).forEach(L => this._addLog(L));
      }
      if (result === 'win') {
        // Whetstone: engrave enemies. In the siege, the fused queen
        // (Mehet) is NOT auto-marked — her valence is the player's choice
        // (handled after the victory transmission). E7 is that unit.
        for (const s of this.squads.filter(x => x.side === 'E')) {
          if (this.cfg.isSiege && s.id === 'E7') continue;
          global.WHETSTONE.engraved.push({
            name: s.name, when: Date.now(),
            by_player: true, valence: 'killed'
          });
        }
        // v1.1: winning a battle teaches the doctrine it was meant to prove.
        // (Takālu's lessons, fastened to the fights that need them.)
        const taught = {
          glass: 'control', hollow: 'support', lava: 'support',
          cinder: 'force', lastdoor: 'counter', rains: 'control'
        }[this.battleId];
        if (taught && global.RIXLOR && global.RIXLOR.knownDoctrines.indexOf(taught) < 0) {
          global.RIXLOR.learnDoctrine(taught);
          if (this.battleId === 'lastdoor') global.RIXLOR.learnDoctrine('siege');
          this._addLog('Takālu\'s teaching settles: the ' + taught + ' doctrine is thine.');
        }
      }
      this.time.delayedCall(900, () => {
        let lines = null, speaker = 'bargrivyek';
        if (this.cfg.isSiege && global.SIEGE_LINES) {
          lines = result === 'win' ? global.SIEGE_LINES.siege_victory
                                   : global.SIEGE_LINES.siege_defeat;
        } else if (result === 'win') {
          // v1.20.9: post-battle Bargrivyek transmissions are SPARSE
          // by design. Each battle's pre_X transmission already fires
          // BEFORE the battle and carries the narrative continuity.
          // Previously every non-rains victory played post_lava_altanne
          // — that's why the user got the Altanne-alchemical-labs spiel
          // after the Rains AND the Glass AND the Hollow AND the Lava
          // AND the Cinder, instead of just once after the Asru/lava
          // crossing where it lore-belongs. Map by battle id:
          let transmissionKey = null;
          if (this.battleId === 'rains') transmissionKey = 'post_rains';
          else if (this.battleId === 'lava') transmissionKey = 'post_lava_altanne';
          // Other battles: no post-transmission. Next battle's pre_X
          // will speak the next-step narration in correct sequence.
          if (transmissionKey) {
            lines = global.BARGRIVYEK_TRANSMISSIONS[transmissionKey] || null;
          }
        }
        // v1.17: per-battle wages. Bargrivyek's quartermaster pays the
        // company a base wage scaled by Rixlor's current rank — the
        // higher his rung, the more his line eats. Only on victory;
        // defeat earns nothing. Modest amounts (3-30gp) compared to
        // beacon stipends so the economy doesn't trivialize itself.
        let wageCoin = null;
        if (result === 'win' && global.RIXLOR && global.RIXLOR.RANKS) {
          const rankIdx = (global.RIXLOR.rankIndex && global.RIXLOR.rankIndex()) || 0;
          // Per-rank wage multiplier: Hewer 1.0, Decanus 1.4, Spear-Sworn
          // 1.8, Centurion 2.4, Bashar 3.0, Supreme Bashar 4.0.
          const mults = [1.0, 1.4, 1.8, 2.4, 3.0, 4.0];
          const mult = mults[Math.min(rankIdx, mults.length - 1)];
          const baseGp = 5;
          const wageGp = Math.round(baseGp * mult);
          wageCoin = { gp: wageGp };
        }
        if (lines) {
          // v0.8.23: after the siege-victory card, the player chooses what
          // mark Mehet's name will bear on the Whetstone forever — the one
          // decision the whole engraving mechanic has been building toward.
          const after = (this.cfg.isSiege && result === 'win')
            ? () => this._offerMehetValence()
            : () => {};
          this.tCard.show({
            speaker, lines,
            coinReward: wageCoin,    // null on defeat; on win MONEY.gain runs on close
            onClose: () => {
              if (wageCoin && global.MONEY) {
                this._addLog('  (Quartermaster\'s wages: +' + wageCoin.gp + ' gp — by thy rank.)');
              }
              after();
            }
          });
        } else if (wageCoin && global.MONEY) {
          // No victory transmission for this battle, but still pay wages
          // directly. Skip-the-card path.
          global.MONEY.gain(wageCoin);
          this._addLog('Quartermaster\'s wages: +' + wageCoin.gp + ' gp (by rank).');
        }
      });
    }

    // v0.8.23: the Whetstone valence choice for Mehet Qa'abra.
    _offerMehetValence() {
      this._awaitingMehetChoice = true;
      const W = this.W, H = this.H;
      // Dim the field and present three marks.
      const panel = this.add.rectangle(W/2, H/2, W * 0.82, 300, 0x0a0810, 0.92)
        .setStrokeStyle(2, 0xb8893c).setDepth(50);
      const title = this.add.text(W/2, H/2 - 120,
        'The Whetstone waits. What mark shall Mehet Qa\'abra\'s name bear?', {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '19px', color: '#d8c9a7', fontStyle: 'italic',
          align: 'center', wordWrap: { width: W * 0.74 }
        }).setOrigin(0.5).setDepth(51);

      const choices = [
        { key: '1', valence: 'kindness',
          label: '[1]  Kindness — "she was used; the debt was not hers to refuse"',
          line: 'Thou markest her name in kindness. The hollowed scribe weeps, and is led away to Canaa, to her mother in the wharves.' },
        { key: '2', valence: 'tragic-collaborator',
          label: '[2]  The truth between — "she chose, and was driven; both are true"',
          line: 'Thou markest her name as it was: a choice, and a coercion, neither erased. The Whetstone holds the whole of it.' },
        { key: '3', valence: 'traitor',
          label: '[3]  Traitor — "the wells were ours, and she sold them"',
          line: 'Thou markest her name as traitor. It is just. It is also the end of any road back for her. The stone does not flinch.' }
      ];

      const opts = choices.map((c, i) =>
        this.add.text(W/2, H/2 - 60 + i * 42, c.label, {
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '16px', color: '#88c8c0',
          align: 'center', wordWrap: { width: W * 0.72 }
        }).setOrigin(0.5).setDepth(51));

      const cleanup = () => {
        panel.destroy(); title.destroy(); opts.forEach(o => o.destroy());
        this.input.keyboard.off('keydown', handler);
      };
      const handler = (e) => {
        const c = choices.find(x => x.key === e.key);
        if (!c) return;
        // Engrave Mehet with the chosen valence.
        global.WHETSTONE.engraved.push({
          name: 'Mehet Qa\'abra of Canaa', when: Date.now(),
          by_player: true, valence: c.valence
        });
        global.WHETSTONE.mehetValence = c.valence;
        if (global.SFX) global.SFX.whetstone && global.SFX.whetstone();
        this._awaitingMehetChoice = false;
        cleanup();
        // Show the consequence line, then continue to the Epilogue.
        this.tCard.show({
          speaker: 'bargrivyek',
          lines: [c.line,
                  'It is done. The mark is permanent, as all true marks are. Go home, Hammer — the southern well is closed, and the song may rest.'],
          onClose: () => {}
        });
      };
      this.input.keyboard.on('keydown', handler);
    }

    // v0.8.21: the siege fight proper begins (after the three opener cards).
    _siegeBegins() {
      this._addLog('The dead come over the wall. Hold the southern corner.');
      this._addLog('Four corners. Four kinds. One city.');
      if (this._siegeFinaleSummary) {
        const f = this._siegeFinaleSummary;
        this._addLog('All that Rixlor became fires at once: ' +
          (f.doctrines || 0) + ' doctrines, command ' + (f.command || 0) +
          ', nerve ' + (f.nerve || 0) + '.');
      }
      if (this._minesGearBonus &&
          (this._minesGearBonus.atk || this._minesGearBonus.def || this._minesGearBonus.hp)) {
        const b = this._minesGearBonus;
        const parts = [];
        if (b.atk) parts.push('+' + b.atk + ' atk');
        if (b.def) parts.push('+' + b.def + ' def');
        if (b.hp)  parts.push('+' + b.hp + ' hp');
        this._addLog("Even his deep-won Mines gear is here: " + parts.join(', ') + '.');
        if (this._minesLineBonus &&
            (this._minesLineBonus.atk || this._minesLineBonus.def || this._minesLineBonus.hp)) {
          this._addLog('And his old companions of the deep stand harder for having marched with him.');
        }
      }
    }

    _proceedAfterBattle() {
      // v1.20.29: the Thalos climax ('climax') is narratively a win —
      // the Queen is thrown down even as the city dies. Route it through
      // the normal win exit to the epilogue (thalosWon).
      if (this.victory === 'climax') this.victory = 'win';
      if (this.victory === 'win') {
        // v0.8.19: a won battle is a major renown award. Margin = fraction
        // of Rixlor's squads still standing (clean wins are worth more).
        if (global.RIXLOR) {
          const friendlies = this.squads.filter(s => s.side === 'F');
          const alive = friendlies.filter(s => s.hp > 0).length;
          const margin = friendlies.length ? alive / friendlies.length : 0.5;
          global.RIXLOR.gainFromBattle(this.battleId, margin);
        }
        // v1.19: write surviving pets back to RIXLOR.pets with battle XP.
        // Pets that participated in the battle gain XP proportional to
        // how much of the battle they survived; XP feeds into pet level.
        // Each level grants +2 maxhp and +1 atk every 2 levels.
        if (global.RIXLOR) {
          const livingPets = this.squads.filter(s =>
            s.side === 'F' && s.id && s.id.startsWith('P') && s.hp > 0);
          const incomingPets = global.RIXLOR.pets || [];
          // Re-pair pets by P-id ordering (P1=incomingPets[0], etc).
          const survivors = livingPets.map((sq, i) => {
            const original = incomingPets[i] || {};
            const xpGain = 30 + Math.floor(Math.random() * 30); // 30-59 xp
            const petMaxhp = original.maxhp || sq.maxhp || sq.hp;
            // v1.19.3: clamp pet hp to maxhp on writeback so downstream
            // pet-deployment doesn't end up with hp > maxhp.
            let pet = {
              kind: original.kind || sq.name,
              name: original.name || sq.name,
              hp: Math.max(1, Math.min(sq.hp, petMaxhp)),
              maxhp: petMaxhp,
              atk: original.atk || sq.atk,
              level: original.level || 1,
              xp: (original.xp || 0) + xpGain,
              race: original.race || null,
              _charmedMerchant: !!original._charmedMerchant
            };
            // Level-up cascade: 100 xp per level, +2 maxhp per level, +1
            // atk per even level. Pets level slower than Rixlor.
            while (pet.xp >= 100) {
              pet.xp -= 100;
              pet.level += 1;
              pet.maxhp += 2;
              pet.hp = Math.min(pet.maxhp, pet.hp + 2);
              if (pet.level % 2 === 0) pet.atk += 1;
              this._addLog && this._addLog(pet.name + ' rises to level ' + pet.level + '.');
            }
            return pet;
          });
          global.RIXLOR.pets = survivors;
        }
        this.cameras.main.fade(900, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          // v0.8.18: merge playerState into nextSceneData so inventory /
          // equipment / the family talisman survive past the battle. The
          // static cfg.nextSceneData never carried it, so state died here.
          // v1.19: also propagate this.player's final HP back into
          // playerState so the aftermath / next scene starts wounded.
          // v1.19.3: CLAMP to playerState.maxhp. The F1 battle squad's
          // hp can exceed the player's tracked maxhp because of the
          // hero-bonus that lifts F1's HP at battle start. Without
          // clamping, the next scene gets hp > maxhp and the HUD's
          // PIP_COUNT math goes negative → String.repeat(-N) crashes
          // on the very first frame of the next scene.
          if (this.playerState && this.squads) {
            const rixSquad = this.squads.find(s => s.id === 'F1');
            if (rixSquad) {
              // v1.21.25: carry the WOUND, not the inflated battle HP.
              // Take how badly hurt Rixlor was as a fraction of his battle
              // HP, apply it to his ROGUELIKE maxhp (battle mode keeps its
              // larger pool, but the aftermath runs at roguelike scale),
              // and heal back only a little — walking the field wounded.
              const battleMax = rixSquad.maxhp || rixSquad.hp || 1;
              const frac = Math.max(0.05, Math.min(1, rixSquad.hp / battleMax));
              const rlMax = (global.RIXLOR && global.RIXLOR.core && global.RIXLOR.core.maxhp)
                ? global.RIXLOR.core.maxhp
                : (this.playerState.maxhp || battleMax);
              let h = rlMax * frac;
              h = h + (rlMax - h) * 0.15;   // a little heal-back
              this.playerState.maxhp = rlMax;
              this.playerState.hp = Math.max(1, Math.min(rlMax, Math.round(h)));
            }
          }
          // v1.20.16 CRITICAL FIX — accumulation bug.
          // The Mines beacon writes RIXLOR.inventory = this.inventory
          // so BattleScene's [q]uaff and [r]ead-scroll keys can access
          // consumables during combat. The battle may decrement
          // RIXLOR.inventory in-place via _battleQuaffPotion /
          // _battleReadScroll. BUT the next surface init's hasFullState
          // merge ALSO consumes RIXLOR.inventory and merges it INTO
          // playerState.inventory. Since playerState.inventory already
          // contains the same items, every transition doubled the
          // counts. Across 5 surface scenes: 3 → 6 → 12 → 24 → 48 →
          // 96 → 192 → "several hundred."
          //
          // Fix: (1) sync any q/r decrements during battle back into
          // playerState.inventory so the post-battle scene has the
          // accurate counts. (2) Clear RIXLOR.inventory so the next
          // surface init's merge contributes nothing from the battle
          // path. Festival/deck-greet gifts pushed AFTER battle still
          // survive — they push onto a clean array.
          if (global.RIXLOR && Array.isArray(global.RIXLOR.inventory) && this.playerState) {
            // Map kind → count from RIXLOR (post-battle state).
            const battleCounts = Object.create(null);
            for (const it of global.RIXLOR.inventory) {
              if (it && it.kind) battleCounts[it.kind] = it.count || 1;
            }
            // Update playerState.inventory to match. If a kind's count
            // dropped in battle (quaff), reflect that; if a kind was
            // removed entirely (count→0), splice it.
            if (Array.isArray(this.playerState.inventory)) {
              const newInv = [];
              for (const it of this.playerState.inventory) {
                if (!it || !it.kind) continue;
                if (battleCounts[it.kind] !== undefined) {
                  // Stack survived battle, possibly decremented
                  const updated = Object.assign({}, it);
                  updated.count = battleCounts[it.kind];
                  if (updated.count > 0) newInv.push(updated);
                  delete battleCounts[it.kind];
                } else if (it.count === undefined || it.count > 0) {
                  // Non-stackable or non-tracked stack — keep as-is
                  newInv.push(it);
                }
              }
              this.playerState.inventory = newInv;
            }
            // CRITICAL: clear RIXLOR.inventory so the next Mines
            // surface init doesn't double-merge.
            global.RIXLOR.inventory = [];
          }
          // ── v1.20.17 BATTLE SPOILS — tier-scaled gp + items ──
          // MUST run AFTER the v1.20.16 clearing block above, otherwise
          // the spoils get wiped before the next scene reads them.
          // Per docs/09 v1.21+ roadmap: tier-scaled gp + items per win,
          // with new battle-only items in the higher tiers.
          const TIER = {
            rains:    { gp: 25,  itemCount: 1, pool: ['heal_potion', 'ration', 'rains_relic'] },
            glass:    { gp: 35,  itemCount: 1, pool: ['heal_potion', 'scroll_ward', 'glass_shard_focus'] },
            hollow:   { gp: 50,  itemCount: 2, pool: ['heal_potion', 'scroll_ward', 'antidote_herb', 'funeral_bell_token'] },
            lava:     { gp: 75,  itemCount: 2, pool: ['heal_potion', 'scroll_ward', 'wand_spark', 'pyre_seal'] },
            cinder:   { gp: 100, itemCount: 2, pool: ['heal_potion', 'wand_frost', 'cure_potion', 'cinder_step'] },
            lastdoor: { gp: 150, itemCount: 3, pool: ['heal_potion', 'wand_frost', 'cure_potion', 'hinge_key'] },
            siege:    { gp: 200, itemCount: 3, pool: ['heal_potion', 'wand_frost', 'cure_potion', 'hinge_key', 'siege_charter'] }
          };
          const tier = TIER[this.battleId];
          if (tier) {
            // Money: drop into MONEY purse.
            // v1.20.22 fix: use gainGold (real API), not addGp/addCp.
            if (global.MONEY && tier.gp) {
              try {
                if (typeof global.MONEY.gainGold === 'function') {
                  global.MONEY.gainGold(tier.gp);
                } else if (typeof global.MONEY.gain === 'function') {
                  global.MONEY.gain({ gp: tier.gp });
                }
              } catch (e) {}
            }
            // Items: push to RIXLOR.inventory (now clean). The next
            // surface init's hasFullState merge folds them into
            // playerState.inventory.
            if (global.RIXLOR && !global.RIXLOR.inventory) global.RIXLOR.inventory = [];
            for (let r = 0; r < tier.itemCount; r++) {
              const kind = tier.pool[Math.floor(Math.random() * tier.pool.length)];
              const ex = global.RIXLOR.inventory.find(it => it.kind === kind);
              if (ex && ex.count !== undefined) ex.count += 1;
              else {
                global.RIXLOR.inventory.push({ kind, count: 1, sources: ['battle_' + this.battleId] });
              }
            }
          }
          const data = Object.assign({}, this.cfg.nextSceneData || {},
                                      { playerState: this.playerState });
          if (this.branch) data.branch = this.branch;  // v0.8.21 preserve siege branch
          if (this._thalosSurvivorsF != null) data.thalosSurvivors = this._thalosSurvivorsF;  // v1.21.27
          this.scene.start(this.cfg.nextScene, data);
        });
      } else {
        // Defeat → high score
        this.cameras.main.fade(900, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('HighScoreScene', {
            score: this.playerState ? this.playerState.score : 0,
            chapter: this.cfg.title,
            kills: global.WHETSTONE.countKills()
          });
        });
      }
    }

    _addLog(s) {
      // v1.17.2: self-init guard. Pet integration in create() runs before
      // the HUD log is built, so logLines/hudLog may not yet exist.
      // Buffer the line into logLines either way; only update the HUD
      // text if hudLog is alive.
      // v1.20.9: also check hudLog hasn't been DESTROYED. A destroyed
      // text object passes the truthy test but its internal style is
      // null, so setText() crashes with "Cannot read properties of
      // null (reading 'cut')". The .scene reference is cleared on
      // destroy() so it's the reliable liveness check.
      if (!this.logLines) this.logLines = [];
      this.logLines.push('· ' + s);
      this._layoutHudLog();
    }

    _returnToSplash() {
      this.cameras.main.fade(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('SplashScene');
      });
    }

    // v1.8: ESC double-tap confirms + routes through score.
    _confirmAbort() {
      if (this._abortArmed) {
        this._abortArmed = false;
        this._abortToScore();
        return;
      }
      this._abortArmed = true;
      this._addLog('Press ESC again to abandon the battle. Thy score is recorded.');
      this.time.delayedCall(3000, () => { this._abortArmed = false; });
    }

    _abortToScore() {
      this.cameras.main.fade(600, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        const score = (global.RIXLOR && global.RIXLOR.renown) || 0;
        this.scene.start('ReportCardScene', {
          cause: 'abandoned-battle',
          finalScore: score,
          fromAbort: true
        });
      });
    }

    // v1.9: in-battle item use. Reads RIXLOR.inventory (the Mines pack)
    // because the inventory is persistent across genres. We use a shared
    // helper that opens a letter-prompt; on selection, applies the effect
    // and decrements/removes the inventory entry.
    //
    // SCOPE: heal_potion, small_flask (the two healing-class items) and
    // antidote_herb / cure_potion. scroll_ward is handled by readScroll.
    _battleQuaff() {
      const inv = global.RIXLOR && global.RIXLOR.inventory;
      if (!inv || !inv.length) {
        this._addLog('Thy pack is empty.');
        return;
      }
      const flasks = [];
      for (let i = 0; i < inv.length; i++) {
        const it = inv[i];
        if (it.kind === 'heal_potion' || it.kind === 'small_flask' ||
            it.kind === 'antidote_herb' || it.kind === 'cure_potion') {
          flasks.push(i);
        }
      }
      if (!flasks.length) {
        this._addLog('No potions or herbs in thy pack.');
        return;
      }
      // Pick the first available — battle is no time for a prompt.
      // (Player can examine inventory between battles in the Mines.)
      const idx = flasks[0];
      const it = inv[idx];
      const rixlor = this.squads.find(s => s.side === 'F' && s.id === 'F1');
      if (!rixlor || rixlor.hp <= 0) {
        this._addLog('Rixlor is beyond drinking.');
        return;
      }
      const maxhp = this._maxHp(rixlor);
      let label = '';
      let restored = 0;
      if (it.kind === 'heal_potion') {
        restored = Math.min(20, maxhp - rixlor.hp);
        rixlor.hp = Math.min(maxhp, rixlor.hp + 20);
        label = 'heal potion';
      } else if (it.kind === 'small_flask') {
        restored = Math.min(10, maxhp - rixlor.hp);
        rixlor.hp = Math.min(maxhp, rixlor.hp + 10);
        label = 'small flask';
      } else if (it.kind === 'antidote_herb' || it.kind === 'cure_potion') {
        // v1.34 fix: also purge _venom (added in v1.20.26).
        restored = Math.min(5, maxhp - rixlor.hp);
        rixlor.hp = Math.min(maxhp, rixlor.hp + 5);
        rixlor._venom = 0;
        rixlor._stun = 0;
        rixlor._turncoat = 0;
        label = (it.kind === 'cure_potion' ? 'cure potion' : 'antidote herb');
      }
      this._addLog('Rixlor quaffs the ' + label + '. (+' + restored + ' HP, HP ' + rixlor.hp + '/' + maxhp + ')');
      if (global.SFX) global.SFX.click();
      // Consume one
      if (it.count && it.count > 1) it.count -= 1;
      else inv.splice(idx, 1);
      this._refreshSquadInfo();
      // Item-use consumes the player's turn.
      this._endPlayerTurn();
    }

    // ════ v1.21.22: BATTLE ITEM SUPPLY ═══════════════════════════════
    // Rixlor's carried inventory now has real TTRPG weight. Press [I] in
    // battle to issue supplies — an allied unit expends one item for its
    // wired effect. Every usable kind is mapped below; gear/food with no
    // combat use is simply excluded from the menu.
    _battleItemEffects() {
      // returned fresh so it can reference nothing stale; keyed by kind.
      return {
        wand_spark:    { label: 'wand of sparks',   note: 'ranged spark-bolt',        type: 'zap',     dmg: [6, 9] },
        wand_frost:    { label: 'wand of frost',    note: 'frost-bolt (slows)',       type: 'zap',     dmg: [5, 8], slow: true },
        heal_potion:   { label: 'heal potion',      note: 'heal a wounded unit',      type: 'heal',    amt: 20 },
        small_flask:   { label: 'small flask',      note: 'heal a wounded unit',      type: 'heal',    amt: 10 },
        cure_potion:   { label: 'cure potion',      note: 'cure venom + heal',        type: 'cure',    amt: 8 },
        antidote_herb: { label: 'antidote herb',    note: 'cure venom',               type: 'cure',    amt: 4 },
        scroll_ward:   { label: 'ward-scroll',      note: 'shield the whole line',    type: 'ward' },
        scroll:        { label: 'scroll',           note: 'steady a unit (+2 ATK)',   type: 'buff',    atk: 2 },
        tripe_ration:  { label: 'tripe ration',     note: 'fling it — distract a foe', type: 'distract' },
        rain_charm:    { label: 'rain charm',       note: 'douse + confuse a foe',    type: 'distract' },
        ember_lump:    { label: 'ember-lump',       note: 'thrown fire — splash',     type: 'aoe',     dmg: [6, 10] },
        fracture_oil:  { label: 'fracture-oil',     note: 'thrown oil — splash',      type: 'aoe',     dmg: [5, 9] },
        whet:          { label: 'whetstone',        note: 'sharpen a unit (+1 ATK)',  type: 'sharpen', atk: 1 },
        tide_lantern:  { label: 'tide-lantern',     note: 'steady a unit (+1 DEF)',   type: 'buff',    def: 1 }
      };
    }

    // ════ v1.21.23: SPARE-GEAR LOAN ══════════════════════════════════
    // Worn-gear Rixlor carries but isn't wearing himself is tacitly lent
    // to his allied units for the fight — per slot, per availability —
    // as temporary stat bonuses. The gear is only READ, never removed
    // from RIXLOR.inventory, so it silently "returns" (it never left) and
    // remains available to sell in the aftermath and beyond.
    _distributeSpareGear() {
      const inv = global.RIXLOR && global.RIXLOR.inventory;
      const DEFS = global.ITEM_DEFS;
      if (!Array.isArray(inv) || !DEFS) return;
      const EQUIP = { weapon:1, shield:1, helmet:1, armor:1, cloak:1, sleeves:1,
        gloves:1, bracelet:1, belt:1, greaves:1, boots:1, amulet:1, ring:1 };
      // Build a pool of spare pieces (expand stacks), grouped by slot.
      const bySlot = {};
      for (const it of inv) {
        const d = DEFS[it.kind];
        if (!d || !EQUIP[d.slot]) continue;
        if (!(d.atk || d.def || d.max_hp_bonus)) continue;   // only stat gear
        const qty = it.count && it.count > 1 ? it.count : 1;
        (bySlot[d.slot] = bySlot[d.slot] || []).push({ d: d, qty: qty });
      }
      const slots = Object.keys(bySlot);
      if (!slots.length) return;
      // Recipients: allied SOLDIER units other than Rixlor (he wears his
      // own; beasts don't wear harness).
      const recips = this.squads.filter(s => s.side === 'F' && s.hp > 0 && s.id !== 'F1' && !s.isPet);
      if (!recips.length) return;
      // sort spares best-first within each slot so the strongest gear goes out
      const stat = (d) => (d.atk || 0) + (d.def || 0) + (d.max_hp_bonus || 0);
      for (const sl of slots) bySlot[sl].sort((a, b) => stat(b.d) - stat(a.d));
      let loaned = 0;
      const worn = {};   // recip.id -> {slot:true}
      // Round-robin: each pass, give each recipient one piece in a slot
      // they don't yet have, drawing from available spares.
      let progress = true;
      while (progress) {
        progress = false;
        for (const r of recips) {
          worn[r.id] = worn[r.id] || {};
          for (const sl of slots) {
            if (worn[r.id][sl]) continue;
            const stack = bySlot[sl];
            // find a piece with remaining qty
            const piece = stack.find(p => p.qty > 0);
            if (!piece) continue;
            piece.qty -= 1;
            worn[r.id][sl] = true;
            const d = piece.d;
            if (d.atk) r.atk += d.atk;
            if (d.def) r.def = (r.def || 0) + d.def;
            if (d.max_hp_bonus) {
              r.maxhp = (r.maxhp || r.hp || 1) + d.max_hp_bonus;
              r.hp = (r.hp || 1) + d.max_hp_bonus;
            }
            loaned += 1;
            progress = true;
            break;   // one piece per recipient per pass (spreads gear out)
          }
        }
      }
      if (loaned > 0) {
        this._addLog('Rixlor passes spare arms and harness down the line — ' + loaned +
          ' piece(s) lent to the troop. (Returned to his pack after the battle.)');
      }
    }

    // v1.21.24: [Z] quick wand-zap. Rixlor or any allied unit handed a
    // wand looses a ranged bolt — spends a wand CHARGE and one of the
    // shooter's attacks this round (so it isn't free or infinite).
    _battleZapWand() {
      if (this.turn !== 'player') { this._addLog('Zap on thy own turn.'); return; }
      const inv = global.RIXLOR && global.RIXLOR.inventory;
      if (!Array.isArray(inv)) { this._addLog('No wand to hand.'); return; }
      const wandKind = ['wand_spark', 'wand_frost'].find(k =>
        inv.some(it => it.kind === k && (it.charges === undefined || it.charges > 0)));
      if (!wandKind) { this._addLog('No charged wand in Rixlor\'s pack.'); return; }
      const friendlies = this.squads.filter(s => s.side === 'F' && s.hp > 0);
      const sel = this._selectedSquad();
      // shooter preference: selected (with attacks) → a ranged ally → Rixlor → any
      let shooter = (sel && sel.side === 'F' && (sel._atkLeft === undefined || sel._atkLeft > 0)) ? sel : null;
      if (!shooter) shooter = friendlies.find(s => s.ranged && (s._atkLeft === undefined || s._atkLeft > 0));
      if (!shooter) shooter = friendlies.find(s => s.id === 'F1' && (s._atkLeft === undefined || s._atkLeft > 0));
      if (!shooter) shooter = friendlies.find(s => s._atkLeft === undefined || s._atkLeft > 0);
      if (!shooter) { this._addLog('Every unit has spent its attacks this round.'); return; }
      if (shooter._atkLeft === undefined) shooter._atkLeft = this._maxAttacks(shooter);
      const range = shooter.range || 6;
      const target = this._battleNearestEnemy(shooter, range);
      if (!target) { this._addLog('No foe within range of the ' + (wandKind === 'wand_frost' ? 'frost-wand' : 'spark-wand') + '.'); return; }
      const dmg = (wandKind === 'wand_frost' ? 5 : 6) + Math.floor(Math.random() * 4);
      const color = (wandKind === 'wand_frost') ? 0x9ad0ff : 0xfff080;
      this._battleZapFlash(shooter.x, shooter.y, target.x, target.y, color);
      target.hp = Math.max(0, target.hp - dmg);
      shooter._atkLeft -= 1;
      this._addLog(shooter.name + ' zaps a ' + (wandKind === 'wand_frost' ? 'wand of frost' : 'wand of sparks') +
        ' at ' + target.name + ' for ' + dmg + '.  [atk left: ' + shooter._atkLeft + ']');
      if (wandKind === 'wand_frost') { target._stun = Math.max(target._stun || 0, 1); this._addLog('  (' + target.name + ' is rimed and falters.)'); }
      if (target.hp <= 0) this._killSquadVisual(target);
      this._battleConsumeKind(wandKind);
      if (global.SFX) global.SFX.clash && global.SFX.clash();
      this._refreshSquadInfo();
      this._checkVictory && this._checkVictory();
    }

    _openSupplyMenu() {
      if (this.turn !== 'player') { this._addLog('Issue supplies on thy own turn.'); return; }
      const inv = global.RIXLOR && global.RIXLOR.inventory;
      const FX = this._battleItemEffects();
      // tally usable kinds (sum charges for wands, counts for the rest)
      const tally = {};
      if (Array.isArray(inv)) {
        for (const it of inv) {
          if (!FX[it.kind]) continue;
          const q = (it.charges !== undefined) ? it.charges : (it.count || 1);
          tally[it.kind] = (tally[it.kind] || 0) + q;
        }
      }
      const opts = Object.keys(tally).map(k => ({ kind: k, qty: tally[k], fx: FX[k] }));
      if (!opts.length) {
        this._addLog('Thy pack holds nothing of use to the line. (potions, wands, scrolls, herbs, oils...)');
        return;
      }
      this._supplyOptions = opts.slice(0, 9);
      this._supplyMenuOpen = true;
      this._addLog('— ISSUE SUPPLIES — (press the number; [I]/Esc cancels)');
      this._supplyOptions.forEach((o, i) => {
        this._addLog('  [' + (i + 1) + '] ' + o.fx.label + ' ×' + o.qty + ' — ' + o.fx.note);
      });
    }

    _closeSupplyMenu() {
      this._supplyMenuOpen = false;
      this._supplyOptions = null;
      this._addLog('— supplies stowed —');
    }

    _battleConsumeKind(kind) {
      const inv = global.RIXLOR && global.RIXLOR.inventory;
      if (!Array.isArray(inv)) return false;
      const idx = inv.findIndex(it => it.kind === kind);
      if (idx < 0) return false;
      const it = inv[idx];
      if (it.charges !== undefined) { it.charges -= 1; if (it.charges <= 0) inv.splice(idx, 1); }
      else if (it.count && it.count > 1) it.count -= 1;
      else inv.splice(idx, 1);
      return true;
    }

    // ════ v1.21.35: ALLIED AUTO-USE OF CLEAR-EXCESS CONSUMABLES ════════
    // Healing the player never got around to using would otherwise pile up
    // and be wasted. At each end-of-turn the line's quartermaster spends
    // the SURPLUS (anything above a kept reserve) on venomed or badly
    // wounded allies — cheapest item first so the big potions aren't
    // squandered, capped to a gentle drip per round so it never dumps the
    // whole pack at once. The player keeps a manual reserve for the [I]
    // menu. Only heal/cure consumables are auto-spent; wands, scrolls,
    // oils and the like are always left to the player's judgement.
    _alliedAutoConsume() {
      if (this.victory) return;
      const inv = global.RIXLOR && global.RIXLOR.inventory;
      if (!Array.isArray(inv)) return;
      const FX = this._battleItemEffects();
      const RESERVE = 2;          // healing/cure charges kept for manual use
      const MAX_PER_ROUND = 2;    // gentle drip, never a dump
      const HEAL_AT = 0.55;       // below this HP fraction a unit is "wounded"

      const tally = () => {
        const t = {};
        for (const it of inv) {
          const fx = FX[it.kind];
          if (!fx || (fx.type !== 'heal' && fx.type !== 'cure')) continue;
          const q = (it.charges !== undefined) ? it.charges : (it.count || 1);
          t[it.kind] = (t[it.kind] || 0) + q;
        }
        return t;
      };
      const total = (t) => Object.keys(t).reduce((a, k) => a + t[k], 0);
      // cheapest sufficient item of a type that's present (small first)
      const pick = (type, t) => {
        const ks = Object.keys(t).filter(k => t[k] > 0 && FX[k].type === type);
        ks.sort((a, b) => (FX[a].amt || 0) - (FX[b].amt || 0));
        return ks[0] || null;
      };

      let used = 0;
      while (used < MAX_PER_ROUND) {
        const t = tally();
        if (total(t) <= RESERVE) break;     // spend only the surplus
        const friendlies = this.squads.filter(s => s.side === 'F' && s.hp > 0);
        if (!friendlies.length) break;
        let acted = false;

        // 1) cure a venomed ally first (highest-value use)
        const venomed = friendlies.find(s => s._venom > 0);
        if (venomed) {
          const k = pick('cure', t);
          if (k) {
            const fx = FX[k];
            venomed._venom = 0; venomed._stun = 0;
            const before = venomed.hp;
            venomed.hp = Math.min(this._maxHp(venomed), venomed.hp + (fx.amt || 0));
            this._battleConsumeKind(k);
            this._addLog('\u2695 Quartermaster: ' + venomed.name + ' is given a surplus ' + fx.label +
              ' — venom purged' + (venomed.hp > before ? ' (+' + (venomed.hp - before) + ' HP)' : '') + '.');
            used++; acted = true;
          }
        }

        // 2) otherwise heal the most-wounded ally below threshold
        if (!acted) {
          let tgt = null, worst = HEAL_AT;
          for (const s of friendlies) {
            const r = s.hp / this._maxHp(s);
            if (r < worst) { worst = r; tgt = s; }
          }
          if (!tgt) break;                  // nobody hurt enough — keep the rest
          const k = pick('heal', t) || pick('cure', t);
          if (!k) break;
          const fx = FX[k];
          const before = tgt.hp;
          tgt.hp = Math.min(this._maxHp(tgt), tgt.hp + (fx.amt || 0));
          if (fx.type === 'cure') { tgt._venom = 0; tgt._stun = 0; }
          this._battleConsumeKind(k);
          this._addLog('\u2695 Quartermaster: ' + tgt.name + ' quaffs a surplus ' + fx.label +
            '. (+' + (tgt.hp - before) + ' HP)');
          used++; acted = true;
        }
        if (!acted) break;
      }
      if (used) {
        this._refreshSquadInfo();
        if (global.SFX) global.SFX.click && global.SFX.click();
      }
    }

    _battleNearestEnemy(from, maxRange) {
      let best = null, bd = 1e9;
      for (const s of this.squads) {
        if (s.side !== 'E' || s.hp <= 0) continue;
        const d = Math.abs(s.x - from.x) + Math.abs(s.y - from.y);
        if (d <= maxRange && d < bd) { bd = d; best = s; }
      }
      return best;
    }

    _battleZapFlash(ax, ay, bx, by, color) {
      const x1 = this.gridX + ax * TILE + TILE / 2, y1 = this.gridY + ay * TILE + TILE / 2;
      const x2 = this.gridX + bx * TILE + TILE / 2, y2 = this.gridY + by * TILE + TILE / 2;
      const ln = this.add.line(0, 0, x1, y1, x2, y2, color, 1).setOrigin(0, 0).setLineWidth(3).setDepth(40);
      this.tweens.add({ targets: ln, alpha: 0, duration: 380, onComplete: () => { try { ln.destroy(); } catch (e) {} } });
    }

    _useSupply(idx) {
      if (!this._supplyMenuOpen || !this._supplyOptions) return;
      const o = this._supplyOptions[idx];
      if (!o) return;
      const fx = o.fx;
      const friendlies = this.squads.filter(s => s.side === 'F' && s.hp > 0);
      const rixlor = this.squads.find(s => s.side === 'F' && s.id === 'F1' && s.hp > 0) || friendlies[0];
      if (!rixlor) { this._closeSupplyMenu(); return; }
      let done = false;

      if (fx.type === 'zap' || fx.type === 'aoe') {
        // an allied unit (prefer a ranged one) fires it
        const shooter = friendlies.find(s => s.ranged && s.hp > 0) || rixlor;
        const range = fx.type === 'aoe' ? 6 : (shooter.range || 6);
        const target = this._battleNearestEnemy(shooter, range);
        if (!target) { this._addLog('No foe in range for the ' + fx.label + '. (held)'); return; }
        const dmg = fx.dmg[0] + Math.floor(Math.random() * (fx.dmg[1] - fx.dmg[0] + 1));
        const color = (o.kind === 'wand_frost') ? 0x9ad0ff : (fx.type === 'aoe' ? 0xff8a44 : 0xfff080);
        this._battleZapFlash(shooter.x, shooter.y, target.x, target.y, color);
        target.hp = Math.max(0, target.hp - dmg);
        this._addLog(shooter.name + ' looses a ' + fx.label + ' at ' + target.name + ' for ' + dmg + '.');
        if (fx.slow) { target._stun = Math.max(target._stun || 0, 1); this._addLog('  (' + target.name + ' is rimed with frost and falters.)'); }
        if (target.hp <= 0) this._killSquadVisual(target);
        else if (fx.type === 'aoe') {
          // splash to enemies adjacent to the target
          for (const s of this.squads) {
            if (s.side !== 'E' || s.hp <= 0 || s === target) continue;
            if (Math.abs(s.x - target.x) <= 1 && Math.abs(s.y - target.y) <= 1) {
              const sd = Math.ceil(dmg * 0.5);
              s.hp = Math.max(0, s.hp - sd);
              this._addLog('  (splash: ' + s.name + ' takes ' + sd + '.)');
              if (s.hp <= 0) this._killSquadVisual(s);
            }
          }
        }
        done = true;
      } else if (fx.type === 'heal') {
        let tgt = null, worst = 1;
        for (const s of friendlies) { const r = s.hp / this._maxHp(s); if (r < worst) { worst = r; tgt = s; } }
        tgt = tgt || rixlor;
        if (tgt.hp >= this._maxHp(tgt)) {
          this._addLog('Every unit is at full strength — the ' + fx.label + ' is kept for later.');
          return;   // do not consume / end turn
        }
        const before = tgt.hp;
        tgt.hp = Math.min(this._maxHp(tgt), tgt.hp + fx.amt);
        this._addLog(tgt.name + ' is given the ' + fx.label + '. (+' + (tgt.hp - before) + ' HP)');
        done = true;
      } else if (fx.type === 'cure') {
        let tgt = friendlies.find(s => s._venom > 0) || rixlor;
        tgt._venom = 0; tgt._stun = 0;
        const before = tgt.hp;
        tgt.hp = Math.min(this._maxHp(tgt), tgt.hp + fx.amt);
        this._addLog(tgt.name + ' takes the ' + fx.label + ' — venom purged' + (tgt.hp > before ? ' (+' + (tgt.hp - before) + ' HP)' : '') + '.');
        done = true;
      } else if (fx.type === 'ward') {
        friendlies.forEach(s => { s._warded = 1; s._dmgShield = Math.max(s._dmgShield || 0, 5); });
        this._addLog('A ' + fx.label + ' is read over the line — every unit is shielded.');
        done = true;
      } else if (fx.type === 'buff') {
        const tgt = this._selectedSquad() || rixlor;
        if (fx.atk) tgt.atk += fx.atk;
        if (fx.def) tgt.def = (tgt.def || 0) + fx.def;
        this._addLog(tgt.name + ' is steadied by the ' + fx.label + '.' +
          (fx.atk ? ' (+' + fx.atk + ' ATK)' : '') + (fx.def ? ' (+' + fx.def + ' DEF)' : ''));
        done = true;
      } else if (fx.type === 'sharpen') {
        const tgt = this._selectedSquad() || rixlor;
        tgt.atk += fx.atk;
        this._addLog(tgt.name + '\'s blades are honed on the ' + fx.label + '. (+' + fx.atk + ' ATK)');
        done = true;
      } else if (fx.type === 'distract') {
        const target = this._battleNearestEnemy(rixlor, 8);
        if (!target) { this._addLog('No foe near enough to distract with the ' + fx.label + '. (held)'); return; }
        target._stun = Math.max(target._stun || 0, 1);
        this._addLog('The ' + fx.label + ' is flung at ' + target.name + ' — it loses its next move.');
        done = true;
      }

      if (done) {
        this._battleConsumeKind(o.kind);
        if (global.SFX) global.SFX.clash && global.SFX.clash();
        this._supplyMenuOpen = false; this._supplyOptions = null;
        this._refreshSquadInfo();
        this._checkVictory && this._checkVictory();
        if (!this.victory) this._endPlayerTurn();
      }
    }

    _battleReadScroll() {
      const inv = global.RIXLOR && global.RIXLOR.inventory;
      if (!inv || !inv.length) {
        this._addLog('Thy pack is empty.');
        return;
      }
      // For now: scroll_ward is the only readable scroll in battle.
      // (`scroll` is also generic, kept for back-compat.)
      const scrolls = [];
      for (let i = 0; i < inv.length; i++) {
        const it = inv[i];
        if (it.kind === 'scroll_ward' || it.kind === 'scroll') scrolls.push(i);
      }
      if (!scrolls.length) {
        this._addLog('No scrolls in thy pack.');
        return;
      }
      const idx = scrolls[0];
      const it = inv[idx];
      // Effect: 1-turn line-wide damage shield (closest existing analog
      // to the Mines ward). Sets a `_warded` flag on every friendly unit
      // that halves the next damage taken this turn.
      this.squads.forEach(s => {
        if (s.side === 'F' && s.hp > 0) s._warded = 1;
      });
      this._addLog('Rixlor reads a ward-scroll. Thy line is shielded for one turn.');
      if (global.SFX) global.SFX.click();
      if (it.count && it.count > 1) it.count -= 1;
      else inv.splice(idx, 1);
      this._endPlayerTurn();
    }
  }

  global.BattleScene = BattleScene;
})(window);
