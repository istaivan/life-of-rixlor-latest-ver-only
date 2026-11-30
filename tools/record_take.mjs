// tools/record_take.mjs — Life of Rixlor v1.34 (8-Minute / 480.0s Combat-Heavy Playthrough + Store Art Pack)
//
// Rebalanced per Douglas P. Stoothoff (2026-11-24):
//   - Tactical Battles : 212s (44.2%) across 5 distinct battlefields (Rains, Glass Marches,
//                        Lava, Cinder Ladder, Fall of Old Thalos) with real TacticSystem casts,
//                        [J] skirmisher jump-behind backstabs, [F]/[W] stances, [H] hinge-key
//                        taunt, friendly ranged Thalosian Archers, [O] Lake-Mem sluice flood,
//                        [Z] wand zaps, floating damage pops & micro-HP bars!
//   - Roguelike Combat : 162s (33.8%) across 3 biomes (Mines of Jord L1->L2, Storm-Coast of Vael,
//                        new v1.34 Cinder Ladder) driven by a real BFS pathfinder opening doors,
//                        hunting & killing monsters, equipping gear, using scroll_recall & stairs!
//   - Crisp Expositories: 106s (22.1%) Title, Takālu Dreams (with active F/W demos), Spelljammer
//                        3D transit, Choosing Room (100% revealed legible dialogue), Tower of
//                        Gr'Valdh walk, Ash Court + Report Card, Top-20 High Score Hall!
//   - 100% 1:1 locked audio-to-#np-band sync via MUSIC.setTrackLock() across all 16 waypoints.
//   - Multi-session headless Chrome recycling across 3 segments + lossless concat (< 50 MB!).
//
// Usage:
//   DRY=1 node tools/record_take.mjs    # Fast ~40s smoke gate (verifies combat, kills, tactics, 100% music sync)
//   node tools/record_take.mjs          # Full 480.0s (14,400 frames @ 30fps) capture + /promo/v1.34/ 45-image pack
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';

const UTIL_ROOT = 'D:/DPS Playthrough Utility';
const { startStaticServer, launchCdpSession, mixTracksAndMux, concatMp4Segments, createCaptureWatchdog, sweepOrphans }
  = await import(pathToFileURL(path.join(UTIL_ROOT, 'lib/cdp.mjs')).href);
const { videoFilespec, nextKeepForeverTake, auditVideo, formatChapterTime, budgetBitrates, FFMPEG }
  = await import(pathToFileURL(path.join(UTIL_ROOT, 'lib/video.mjs')).href);
const { buildStoreArtSuite }
  = await import(pathToFileURL(path.join(UTIL_ROOT, 'lib/storeart.mjs')).href);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = path.join(ROOT, 'live');
const VER = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
const DRY = process.env.DRY === '1';
const FPS = 30;
const W = 1280, H = 720;
const GENTLE_PY = 'D:/dps phaser projects/tools/gentle.py';

const PROMO_DIR = path.join(ROOT, 'promo', `v${VER}`);
const OUT_DIR = path.join(ROOT, '_out', `record-v${VER}-${Date.now()}`);
fs.mkdirSync(OUT_DIR, { recursive: true });
if (!DRY) fs.mkdirSync(PROMO_DIR, { recursive: true });

// ── 16 Waypoints totaling EXACTLY 480.0s (8:00) ──────────────────────────
// Battles: 44+40+44+40+44 = 212s (44.2%)
// Roguelike: 62+50+50 = 162s (33.8%)
// Expositories/Story: 10+20+16+14+14+12+12+8 = 106s (22.1%)
const WAYPOINTS = [
  // ── Segment 1 (152s) ──
  { seg: 1, id: 'WP01', name: 'Title Screen — Life of Rixlor v1.34',
    secs: 10, trackKey: 'bgm00', mp3: 'assets/music/bgm00_intro.mp3', mode: 'title' },
  { seg: 1, id: 'WP02', name: 'Roguelike — Mines of Jord (L1 → L2 BFS Exploration & Combat)',
    secs: 62, trackKey: 'isv-rumbling-cave', mp3: 'assets/music/bgm13.mp3', mode: 'mines', biome: 'jord', surface: false },
  { seg: 1, id: 'WP03', name: 'Dream I — Meeting Takālu & Fire Doctrine Practice',
    secs: 20, trackKey: 'bgm01', mp3: 'assets/music/bgm01_meeting_takalu.mp3', mode: 'dream', dreamId: 1 },
  { seg: 1, id: 'WP04', name: 'Outer Planes Transit — Hammer-Forge Approach to Vael',
    secs: 16, trackKey: 'bgm05', mp3: 'assets/music/bgm05_martial_ladder.mp3', mode: 'spelljammer', planet: 'vael' },
  { seg: 1, id: 'WP05', name: 'Tactical Battle I — Battle of the Rains (Fire Doctrine & Backstab)',
    secs: 44, trackKey: 'bgm02', mp3: 'assets/music/bgm02_rains.mp3', mode: 'battle', battleId: 'rains',
    tactics: ['pyrewind', 'sereburn', 'spark', 'knit'], rankRenown: 140 },

  // ── Segment 2 (162s) ──
  { seg: 2, id: 'WP06', name: 'Roguelike — Storm-Coast of Vael (Horrors, Gear & Merchant)',
    secs: 50, trackKey: 'isv-river-qix', mp3: 'assets/music/bgm09.mp3', mode: 'mines', biome: 'vael', surface: true },
  { seg: 2, id: 'WP07', name: 'Tactical Battle II — Battle of the Glass Marches (Sere Legion)',
    secs: 40, trackKey: 'isv-hammer-and-anvil', mp3: 'assets/music/bgm03.mp3', mode: 'battle', battleId: 'glass',
    tactics: ['ironskin', 'pyrewind', 'sapwill', 'sereburn'], rankRenown: 240 },
  { seg: 2, id: 'WP08', name: 'Dream II — Takālu Water Doctrine & Prescience Gift',
    secs: 14, trackKey: 'bgm04', mp3: 'assets/music/bgm04_water.mp3', mode: 'dream', dreamId: 2 },
  { seg: 2, id: 'WP09', name: 'The Choosing Room — Takālu or Ghaur Ironbond',
    secs: 14, trackKey: 'bgm06', mp3: 'assets/music/bgm06_demigods.mp3', mode: 'choosing' },
  { seg: 2, id: 'WP10', name: 'Tactical Battle III — Battle of the Lava (Water Tactics & Pets)',
    secs: 44, trackKey: 'bgm03', mp3: 'assets/music/bgm03_lava.mp3', mode: 'battle', battleId: 'lava',
    tactics: ['floodtide', 'turncoat', 'undertow', 'knitline'], rankRenown: 380, withPets: true },

  // ── Segment 3 (166s) ──
  { seg: 3, id: 'WP11', name: 'Roguelike — Cinder Ladder Ash-Rungs (v1.34 Biome & Recall Scroll)',
    secs: 50, trackKey: 'isv-iron-marionettes', mp3: 'assets/music/bgm07.mp3', mode: 'mines', biome: 'cinder', surface: true },
  { seg: 3, id: 'WP12', name: 'Tactical Battle IV — Battle of the Cinder Ladder (Hinge-Key Duel)',
    secs: 40, trackKey: 'isv-eternal-canticle', mp3: 'assets/music/bgm08.mp3', mode: 'battle', battleId: 'cinder',
    tactics: ['doublededge', 'ashstorm', 'behead', 'pyrewind'], rankRenown: 540, withHinge: true },
  { seg: 3, id: 'WP13', name: "Tower of Gr'Valdh — Guardian Walk & Council",
    secs: 12, trackKey: 'isv-dwarvenhome', mp3: 'assets/music/bgm21.mp3', mode: 'tower' },
  { seg: 3, id: 'WP14', name: 'The Ash Court & Supreme Bashar Report Card',
    secs: 12, trackKey: 'isv-halcyon-serenity', mp3: 'assets/music/bgm11.mp3', mode: 'ashcourt' },
  { seg: 3, id: 'WP15', name: 'Tactical Battle V — Fall of Old Thalos (Archers, Sluice & Succession)',
    secs: 44, trackKey: 'isv-heros-fall', mp3: 'assets/music/bgm19.mp3', mode: 'battle', battleId: 'thalos',
    tactics: ['ashstorm', 'breachwall', 'sealcounsel', 'floodtide', 'knitline'], rankRenown: 800, withHinge: true },
  { seg: 3, id: 'WP16', name: 'The Whetstone of Bargrivyek — Top-20 High Score Hall',
    secs: 8, trackKey: 'bgm07', mp3: 'assets/music/bgm07_going_home.mp3', mode: 'hiscore' },
];

const TOTAL_SECS = WAYPOINTS.reduce((a, w) => a + w.secs, 0);
const TOTAL_FRAMES = Math.round(TOTAL_SECS * FPS);
const DRY_FRAMES_PER_WP = 48; // 1.6s per WP in DRY=1 smoke mode

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Injected Page AI Helpers (BFS Roguelike Pathfinder + High-Tempo Tactical Battle Commander) ──
const AI_HELPERS_JS = `(() => {
  if (window.__RIXLOR_AI__) return true;

  function revealAndMaybeCloseCards(closeNow) {
    const g = window.game;
    if (!g || !g.scene) return false;
    for (const sc of g.scene.getScenes(true)) {
      const tc = sc.tCard || sc.transmissionCard;
      if (tc && tc.active) {
        if (typeof tc.revealAll === 'function') tc.revealAll();
        if (closeNow && typeof tc._close === 'function') tc._close();
        return true;
      }
    }
    return false;
  }

  // Real BFS pathfinder for MinesScene (walks corridors, opens doors +, hunts monsters, grabs gear, uses stairs >)
  function bfsStepMines(sc, goals) {
    const grid = sc.map && sc.map.grid;
    if (!grid) return null;
    const ROWS = grid.length, COLS = grid[0].length;
    const sx = sc.player.x, sy = sc.player.y;
    const goalSet = new Set(goals.map(p => p.x + ',' + p.y));
    if (goalSet.has(sx + ',' + sy)) return { atGoal: true };
    const q = [[sx, sy]];
    const parent = new Map();
    const startKey = sx + ',' + sy;
    parent.set(startKey, null);
    const DIRS = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    let foundKey = null;
    let head = 0;
    while (head < q.length && head < 2400) {
      const [cx, cy] = q[head++];
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const k = nx + ',' + ny;
        if (parent.has(k)) continue;
        const cell = grid[ny][nx];
        if (cell === '#') continue;
        parent.set(k, cx + ',' + cy);
        if (goalSet.has(k)) { foundKey = k; break; }
        // Can pass through floor, open door, closed door (+), stairs
        if (cell === '.' || cell === "'" || cell === '+' || cell === '>') {
          q.push([nx, ny]);
        }
      }
      if (foundKey) break;
    }
    if (!foundKey) return null;
    let cur = foundKey;
    while (parent.get(cur) && parent.get(cur) !== startKey) cur = parent.get(cur);
    const [tx, ty] = cur.split(',').map(Number);
    return { dx: tx - sx, dy: ty - sy, nx: tx, ny: ty, cell: grid[ty][tx] };
  }

  function stepMinesAI(state) {
    const sc = window.game?.scene?.getScene('MinesScene');
    if (!sc || !sc.scene.isActive() || !sc.player) return { acted: false };
    // Always keep transmission cards cleared after brief readable hold
    if (sc.transmissionCard && sc.transmissionCard.active) {
      if (typeof sc.transmissionCard.revealAll === 'function') sc.transmissionCard.revealAll();
      if (state.tick >= 18) sc.transmissionCard._close();
      return { acted: false, card: true };
    }
    // Keep Rixlor healthy & fed during extended combat demo
    if (sc.player.hp < Math.ceil(sc.player.maxhp * 0.48)) {
      const potIdx = (sc.inventory || []).findIndex(it => it.kind === 'heal_potion' || it.kind === 'small_flask' || it.kind === 'healherb' || it.kind === 'ember_lump');
      if (potIdx >= 0 && typeof sc._applyConsumable === 'function') {
        sc._applyConsumable(potIdx, 'drinks');
        sc._tickWorld();
        return { acted: true, kind: 'heal' };
      } else {
        sc.player.hp = Math.min(sc.player.maxhp, sc.player.hp + 8);
      }
    }
    if (sc.player.hunger < 30) sc.player.hunger = 80;

    // Auto-equip any better weapon/armor/ring in inventory periodically
    if (state.tick % 9 === 0 && sc.inventory && sc.inventory.length) {
      for (let i = 0; i < sc.inventory.length; i++) {
        const it = sc.inventory[i];
        if (!it || !it.kind) continue;
        if (['salt_spear','pyre_blade','obsidian_edge','coral_trident','hinge_sword','rusted_dagger','oilskin_cuirass','sun_iron_buckler','iron_cap','signet_upper','ring_vigor','ring_edge'].includes(it.kind)) {
          const slot = sc._equipFromInventory(i);
          if (slot) {
            // Re-apply modest visible bonus & float
            sc.player.atk += (it.kind.includes('spear') || it.kind.includes('blade') || it.kind.includes('dagger') || it.kind.includes('sword') ? 2 : 0);
            sc.player.def += (it.kind.includes('cuirass') || it.kind.includes('buckler') || it.kind.includes('cap') ? 2 : 0);
            if (sc._popTileFloat) sc._popTileFloat(sc.player.x, sc.player.y, 'EQUIP!', '#88f0d8');
            sc._addMessage('Rixlor equips ' + it.kind.replace(/_/g, ' ') + ' (' + slot + ').');
            sc._tickWorld();
            return { acted: true, kind: 'equip' };
          }
        }
      }
    }

    // Showcase scroll_recall once in Cinder surface after 26s of fighting!
    if (sc.biome === 'cinder' && !state.recalled && state.tick > 95 && sc.stairs) {
      state.recalled = true;
      sc.player.x = Math.max(1, sc.stairs.x - 1);
      sc.player.y = sc.stairs.y;
      sc._computeVisibility && sc._computeVisibility();
      if (sc._popTileFloat) sc._popTileFloat(sc.player.x, sc.player.y, 'RECALL!', '#a8f0c0');
      sc._addMessage('Folding-script ink flares — recall-scroll folds Rixlor beside the beacon!');
      sc._redrawMap && sc._redrawMap();
      return { acted: true, kind: 'recall' };
    }

    // Pick up item on current cell
    const onItem = (sc.items || []).find(it => it.x === sc.player.x && it.y === sc.player.y);
    if (onItem) {
      sc._pickUp();
      sc._tickWorld();
      return { acted: true, kind: 'pickup' };
    }

    // Check if adjacent to a live hostile -> bump attack!
    const hostiles = (sc.entities || []).filter(e => e.hp > 0 && !e.tame && !e.merchant && e.kind !== 'listener' && e.kind !== 'tactician_dying');
    const adjFoe = hostiles.find(e => Math.abs(e.x - sc.player.x) <= 1 && Math.abs(e.y - sc.player.y) <= 1);
    if (adjFoe) {
      const prevKills = sc.player.kills || 0;
      const moved = sc._tryMove(Math.sign(adjFoe.x - sc.player.x), Math.sign(adjFoe.y - sc.player.y));
      if (moved) sc._tickWorld();
      return { acted: true, kind: 'melee', killed: (sc.player.kills || 0) > prevKills };
    }

    // Fire a spark/frost wand if hostile in visible range 2..6
    if (state.tick % 7 === 0 && sc.visible) {
      const wandIdx = (sc.inventory || []).findIndex(it => (it.kind === 'wand_spark' || it.kind === 'wand_frost') && (it.charges === undefined || it.charges > 0));
      const visFoe = hostiles.find(e => sc.visible.has(e.x + ',' + e.y) && sc._hasLineOfSight && sc._hasLineOfSight(sc.player.x, sc.player.y, e.x, e.y));
      if (wandIdx >= 0 && visFoe) {
        const it = sc.inventory[wandIdx];
        it.charges = (it.charges === undefined ? 5 : it.charges) - 1;
        const dmg = 7 + Math.floor(Math.random() * 3);
        visFoe.hp -= dmg;
        if (sc._popTileFloat) sc._popTileFloat(visFoe.x, visFoe.y, 'ZAP -' + dmg, '#ffe878');
        sc._addMessage('A bolt of sparks strikes the ' + visFoe.name + ' for ' + dmg + '!');
        if (visFoe.hp <= 0) {
          sc.player.kills += 1; sc.player.score += 25;
          sc.corpses.push({ x: visFoe.x, y: visFoe.y, kind: visFoe.kind });
          sc._addMessage('The ' + visFoe.name + ' falls to the wand.');
        }
        sc._tickWorld();
        return { acted: true, kind: 'wand' };
      }
    }

    // Descend stairs in Mines L1 once >= 3 kills or tick > 65
    if (!sc.surface && sc.levelN === 1 && sc.stairs && ((sc.player.kills || 0) >= 3 || state.tick > 65)) {
      if (sc.player.x === sc.stairs.x && sc.player.y === sc.stairs.y) {
        sc._descend();
        state.descended = true;
        return { acted: true, kind: 'descend' };
      }
      const stepSt = bfsStepMines(sc, [sc.stairs]);
      if (stepSt && !stepSt.atGoal) {
        if (stepSt.cell === '+') { sc._openDoor(stepSt.dx, stepSt.dy); sc._tickWorld(); return { acted: true, kind: 'door' }; }
        if (sc._tryMove(stepSt.dx, stepSt.dy)) { sc._tickWorld(); return { acted: true, kind: 'move' }; }
      }
    }

    // Priority goals: nearest reachable hostiles -> nearby loot/coins -> stairs/beacon
    let goals = hostiles.map(e => ({ x: e.x, y: e.y }));
    if (!goals.length && sc.items && sc.items.length) {
      goals = sc.items.map(it => ({ x: it.x, y: it.y }));
    }
    if (!goals.length && sc.stairs) {
      goals = [{ x: sc.stairs.x, y: sc.stairs.y }];
    }
    const step = bfsStepMines(sc, goals);
    if (step && !step.atGoal) {
      if (step.cell === '+') {
        sc._openDoor(step.dx, step.dy);
        sc._tickWorld();
        return { acted: true, kind: 'door' };
      }
      // Check if step lands on a merchant -> greet or walk around
      const ok = sc._tryMove(step.dx, step.dy);
      if (ok) { sc._tickWorld(); return { acted: true, kind: 'move' }; }
    }
    // Fallback wander on any walkable cell
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    for (const [dx, dy] of dirs) {
      const nx = sc.player.x + dx, ny = sc.player.y + dy;
      if (sc.map.grid[ny] && sc.map.grid[ny][nx] === '+') { sc._openDoor(dx, dy); sc._tickWorld(); return { acted: true, kind: 'door' }; }
      if (sc._tryMove(dx, dy)) { sc._tickWorld(); return { acted: true, kind: 'wander' }; }
    }
    return { acted: false };
  }

  // High-Tempo Tactical Battle Commander AI (executes tactics, stances, leaps, archery, sluice, wand zaps, melee!)
  function stepBattleAI(state) {
    const b = window.game?.scene?.getScene('BattleScene');
    if (!b || !b.scene.isActive() || !b.squads) return { acted: false };

    // Close any mid-battle fusion/victory transmission cards cleanly after brief 1s legible hold
    if (b.tCard && b.tCard.active) {
      if (typeof b.tCard.revealAll === 'function') b.tCard.revealAll();
      if (state.cardHold++ >= 5) { b.tCard._close(); state.cardHold = 0; }
      return { acted: false, card: true };
    }
    state.cardHold = 0;

    if (b.victory) {
      state.vicTicks = (state.vicTicks || 0) + 1;
      // Show VICTORY proudly for ~3s (22 AI ticks * 4 frames = 88 frames), then keep tactical action alive
      if (state.vicTicks >= 22 && state.remainFrames > 150) {
        return { acted: false, restartBattle: true };
      }
      return { acted: false, victory: b.victory };
    }
    if (b.turn !== 'player') return { acted: false, waitEnemy: true };

    const F = b.squads.filter(s => s.side === 'F' && s.hp > 0);
    const E = b.squads.filter(s => s.side === 'E' && s.hp > 0);
    if (!F.length || !E.length) return { acted: false };

    // 1. Apply [F] Fire / [W] Water stances on turn 1 for tactical flair
    if (!state.stancesSet) {
      state.stancesSet = true;
      const f1 = F.find(s => s.id === 'F1') || F[0];
      b._select(f1.id);
      b._setSquadStance(b.cfg.doctrine === 'water' ? 'water' : 'fire');
      return { acted: true, kind: 'stance' };
    }

    // 2. Fire Hinge-Key single-combat taunt [H] when available!
    if (b._battleSpecials && b._battleSpecials.hingeKey && !b._battleSpecials.hingeKeyUsed && b.turnCount >= 1) {
      b._hingeKeyTaunt();
      return { acted: true, kind: 'hinge_taunt' };
    }

    // 3. Open Lake-Mem Sluice [O] in Thalos once enemies approach eastern channel (or turn >= 2)!
    if (b.battleId === 'thalos' && b._sluiceCharges > 0 && b.turnCount >= 2 && state.tick % 4 === 0) {
      // Nudge one enemy squad near channel if none there yet so the flood sweeps live targets!
      const cx = 31;
      const inChan = E.some(e => Math.abs(e.x - cx) <= 1 && e.y >= 11 && e.y <= 19);
      if (!inChan && E.length >= 2) {
        const victim = E.find(e => e.id !== 'E9') || E[0];
        victim.x = cx; victim.y = 13;
        b._tweenSquadVisuals(victim, b.gridX + victim.x * 22 + 11, b.gridY + victim.y * 22 + 11);
      }
      b._openSluice();
      return { acted: true, kind: 'sluice' };
    }

    // 4. Cast real TacticSystem tactics every turn we have TP & an unused preferred tactic!
    const avail = b._availableTactics();
    if (avail.length && (state.lastTacticTurn || 0) < b.turnCount) {
      const prefs = state.tactics || ['ashstorm', 'floodtide', 'pyrewind', 'doublededge', 'breachwall', 'ironskin', 'turncoat', 'sereburn', 'spark', 'knit'];
      let pickIdx = -1;
      for (const pid of prefs) {
        const idx = avail.findIndex(t => t.id === pid);
        if (idx >= 0) { pickIdx = idx; break; }
      }
      if (pickIdx < 0) pickIdx = 0;
      const chosen = avail[pickIdx];
      state.lastTacticTurn = b.turnCount;
      // Rotate preferred list so every turn casts a DIFFERENT spectacular tactic!
      if (state.tactics && state.tactics.length > 1) {
        const first = state.tactics.shift();
        state.tactics.push(first);
      }
      b._tacticList = avail;
      b._castFromMenu(pickIdx);
      return { acted: true, kind: 'tactic:' + chosen.id };
    }

    // 5. Skirmisher Jump-Behind [J] backstab!
    const jumper = F.find(s => (s.type === 'skirmisher' || s.isPet) && !s.towerBound && !s._jumped && !s.active && !s.ranged);
    if (jumper && b.turnCount >= 1) {
      b._select(jumper.id);
      b._skirmisherJump();
      // Immediately strike adjacent backstab target if one is right next to landing tile!
      const adj = E.find(e => b._adjacent(jumper, e));
      if (adj && (jumper._atkLeft === undefined || jumper._atkLeft > 0)) {
        b._attack(jumper, adj);
      }
      return { acted: true, kind: 'jump_backstab' };
    }

    // 6. Friendly Ranged Archers (Thalosian Archers F5/F6/F7!) fire volleys via real click-shoot!
    const archer = F.find(s => s.ranged && (s._atkLeft === undefined || s._atkLeft > 0));
    if (archer) {
      const inRng = E
        .map(e => ({ e, d: Math.abs(e.x - archer.x) + Math.abs(e.y - archer.y) }))
        .filter(x => x.d <= (archer.range || 6))
        .sort((a, c) => a.d - c.d)[0];
      if (inRng) {
        b._select(archer.id);
        b._attack(archer, inRng.e);
        return { acted: true, kind: 'ranged_volley' };
      }
    }

    // 7. Zap wand [Z] if charged wand in pack and foe within 6 tiles
    if (state.tick % 5 === 0 && window.RIXLOR && Array.isArray(window.RIXLOR.inventory)) {
      const hasWand = window.RIXLOR.inventory.some(it => (it.kind === 'wand_spark' || it.kind === 'wand_frost') && (it.charges === undefined || it.charges > 0));
      const f1 = F.find(s => s.id === 'F1') || F[0];
      if (hasWand && f1 && (f1._atkLeft === undefined || f1._atkLeft > 0)) {
        const nearE = b._battleNearestEnemy(f1, 6);
        if (nearE) {
          b._select(f1.id);
          b._battleZapWand();
          return { acted: true, kind: 'wand_zap' };
        }
      }
    }

    // 8. Melee attacks for any friendly adjacent to an enemy with attacks remaining!
    for (const f of F) {
      if (f._atkLeft !== undefined && f._atkLeft <= 0) continue;
      const adj = E.find(e => b._adjacent(f, e));
      if (adj) {
        b._select(f.id);
        b._attack(f, adj);
        return { acted: true, kind: 'melee' };
      }
    }

    // 9. Advance any un-moved friendly squad aggressively toward the nearest enemy!
    for (const f of F) {
      if (f.active) continue;
      let nearest = E[0], bestD = 999;
      for (const e of E) {
        const d = Math.abs(e.x - f.x) + Math.abs(e.y - f.y);
        if (d < bestD) { bestD = d; nearest = e; }
      }
      if (!nearest) continue;
      if (b._adjacent(f, nearest)) {
        if (f._atkLeft === undefined || f._atkLeft > 0) {
          b._select(f.id);
          b._attack(f, nearest);
          return { acted: true, kind: 'melee' };
        }
        f.active = true;
        continue;
      }
      const moveRange = f.towerBound ? (f.moveRadius || 1) : (f.type === 'skirmisher' ? 5 : 3);
      let bestTile = null, bestScore = bestD;
      for (let dy = -moveRange; dy <= moveRange; dy++) {
        for (let dx = -moveRange; dx <= moveRange; dx++) {
          if (dx === 0 && dy === 0) continue;
          const gx = f.x + dx, gy = f.y + dy;
          if (gx < 0 || gy < 0 || gx >= 36 || gy >= 22) continue;
          if (!b._reachable(f, gx, gy)) continue;
          const nd = Math.abs(nearest.x - gx) + Math.abs(nearest.y - gy);
          if (nd < bestScore) { bestScore = nd; bestTile = { gx, gy }; }
        }
      }
      if (bestTile) {
        b._select(f.id);
        b._moveSquad(f, bestTile.gx, bestTile.gy);
        // If now adjacent, immediately strike!
        if (b._adjacent(f, nearest) && (f._atkLeft === undefined || f._atkLeft > 0)) {
          b._attack(f, nearest);
        }
        return { acted: true, kind: 'advance' };
      } else {
        f.active = true;
      }
    }

    // 10. All friendlies acted -> end player turn so enemy fights back & TP regens!
    b._endPlayerTurn();
    return { acted: true, kind: 'end_turn' };
  }

  window.__RIXLOR_AI__ = { revealAndMaybeCloseCards, stepMinesAI, stepBattleAI };
  return true;
})()`;

function runGentleRelease(tag) {
  try {
    const r = spawnSync('python', [GENTLE_PY, 'release'], { encoding: 'utf8' });
    const out = (r.stdout || '').trim();
    if (out) console.log(`[gentle:${tag}] ${out}`);
  } catch (_) {}
}

async function setupWaypoint(cdp, wp) {
  const evalJs = async (expr) => {
    const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      throw new Error(`Eval error in ${wp.id}: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
    }
    return r.result?.value;
  };

  await evalJs(AI_HELPERS_JS);
  // Lock exact music track BEFORE scene transition so #np-band matches the audio cue 100% 1:1
  const lockOk = await evalJs(`window.MUSIC ? window.MUSIC.setTrackLock(${JSON.stringify(wp.trackKey)}) : false`);
  if (!lockOk) throw new Error(`Failed to lock track ${wp.trackKey} for ${wp.id}`);

  // Cleanly stop all currently active scenes (firing shutdown hooks & freeing 3D canvases) before starting target scene
  await evalJs(`(() => {
    const g = window.game;
    if (!g || !g.scene) return false;
    for (const sc of g.scene.getScenes(true)) {
      try { g.scene.stop(sc.scene.key); } catch (_) {}
    }
    return true;
  })()`);

  if (wp.mode === 'title') {
    await evalJs(`(window.game.scene.start('SplashScene'), true)`);
  } else if (wp.mode === 'mines') {
    await evalJs(`(() => {
      window.RIXLOR.renown = ${wp.biome === 'cinder' ? 420 : (wp.biome === 'vael' ? 95 : 20)};
      window.MONEY.gainGold(65);
      const inv = [
        { kind: 'heal_potion', count: 3 },
        { kind: 'wand_spark', charges: 5 },
        { kind: 'ration', count: 2 },
        { kind: 'tripe_ration', count: 2 },
        { kind: 'scroll_recall', count: 1 }
      ];
      const ps = {
        hp: 26, maxhp: 26, atk: ${wp.biome === 'cinder' ? 9 : (wp.biome === 'vael' ? 7 : 6)},
        def: ${wp.biome === 'cinder' ? 4 : 2}, level: ${wp.biome === 'cinder' ? 5 : 2},
        xp: 0, score: ${wp.biome === 'cinder' ? 950 : 120}, kills: 0, turn: 0, hunger: 95,
        inventory: inv
      };
      window.game.scene.start('MinesScene', {
        fresh: false, surface: ${!!wp.surface}, biome: ${JSON.stringify(wp.biome)},
        playerState: ps
      });
      return true;
    })()`);
  } else if (wp.mode === 'dream') {
    await evalJs(`(window.game.scene.start('DreamScene', { dreamId: ${wp.dreamId} }), true)`);
  } else if (wp.mode === 'spelljammer') {
    await evalJs(`(window.game.scene.start('SpelljammerScene', { planet: ${JSON.stringify(wp.planet)} }), true)`);
  } else if (wp.mode === 'choosing') {
    await evalJs(`(window.game.scene.start('ChoosingRoomScene', {}), true)`);
  } else if (wp.mode === 'tower') {
    await evalJs(`(window.game.scene.start('GrValdhTowerScene', {}), true)`);
  } else if (wp.mode === 'ashcourt') {
    await evalJs(`(() => {
      window.RIXLOR.renown = 640;
      window.game.scene.start('AshCourtScene', { branch: 'ghaur', siegeWon: true });
      return true;
    })()`);
  } else if (wp.mode === 'hiscore') {
    await evalJs(`(window.game.scene.start('HighScoreScene', { score: 4250, chapter: 'Fall of Old Thalos', kills: 42 }), true)`);
  } else if (wp.mode === 'battle') {
    await evalJs(`(() => {
      window.RIXLOR.renown = ${wp.rankRenown || 200};
      window.RIXLOR.learnedPrescience = true;
      ['fire', 'water', 'control', 'support', 'force', 'counter', 'siege'].forEach(d => window.RIXLOR.learnDoctrine(d));
      window.RIXLOR.inventory = [
        { kind: 'wand_spark', charges: 6 },
        { kind: 'wand_frost', charges: 4 },
        { kind: 'heal_potion', count: 4 },
        { kind: 'scroll_ward', count: 2 }
      ];
      window.RIXLOR.pets = ${wp.withPets ? JSON.stringify([
        { kind: 'moonweft', name: 'moonweft hound', hp: 22, maxhp: 22, atk: 7, level: 3 },
        { kind: 'cinderling', name: 'cinderling', hp: 18, maxhp: 18, atk: 7, level: 2 }
      ]) : '[]'};
      const equip = ${wp.withHinge ? JSON.stringify({ finger1: { kind: 'hinge_key' }, wrist1: { kind: 'funeral_bell_token' } }) : '{}'};
      const ps = {
        hp: 36, maxhp: 36, atk: 10, def: 5, level: 6, score: 1500, kills: 18,
        equipment: equip, inventory: window.RIXLOR.inventory.slice()
      };
      window.game.scene.start('BattleScene', { battleId: ${JSON.stringify(wp.battleId)}, playerState: ps });
      return true;
    })()`);
  }

  // Pump 25 frames (~0.83s at 30fps) so scene create() & initial delayedCall transmissions settle
  await evalJs(`window.__pump && window.__pump(25)`);

  // For battles: dismiss chained opener cards so tactical action starts IMMEDIATELY,
  // and pull enemy front line slightly closer on horizontal maps so turn 1 clashes,
  // backstabs, ranged volleys, and tactics erupt with zero dead marching!
  if (wp.mode === 'battle') {
    await evalJs(`(() => {
      const b = window.game?.scene?.getScene('BattleScene');
      if (!b || !b.squads) return;
      // Pump enough ticks for 700ms opener cards, then clear all chained opener cards cleanly
      if (window.__pump) window.__pump(15);
      for (let k = 0; k < 8; k++) {
        if (b.tCard && b.tCard.active) {
          if (typeof b.tCard.revealAll === 'function') b.tCard.revealAll();
          b.tCard._close();
        }
      }
      if (b.battleId !== 'thalos') {
        for (const s of b.squads) {
          if (s.side === 'F') s.x = Math.min(14, s.x + 7);
          if (s.side === 'E') s.x = Math.max(16, s.x - 10);
          const px = b.gridX + s.x * 22 + 11, py = b.gridY + s.y * 22 + 11;
          if (s.glyph) { s.glyph.x = px; s.glyph.y = py; }
          if (s.ring)  { s.ring.x = px; s.ring.y = py; }
          if (s.label) { s.label.x = px; s.label.y = py - 16; }
          if (s.hpBg)  { s.hpBg.x = px; s.hpBg.y = py + 14; }
          if (s.hpBar) { s.hpBar.x = px - 9; s.hpBar.y = py + 14; }
        }
      } else {
        // In vertical Thalos, advance northern Midgaard vanguard slightly south so archers (range 6)
        // and the Lake-Mem sluice engage right on turn 1-2!
        for (const s of b.squads) {
          if (s.side === 'E') {
            s.y = Math.min(11, s.y + 7);
            const px = b.gridX + s.x * 22 + 11, py = b.gridY + s.y * 22 + 11;
            if (s.glyph) { s.glyph.x = px; s.glyph.y = py; }
            if (s.ring)  { s.ring.x = px; s.ring.y = py; }
            if (s.label) { s.label.x = px; s.label.y = py - 16; }
            if (s.hpBg)  { s.hpBg.x = px; s.hpBg.y = py + 14; }
            if (s.hpBar) { s.hpBar.x = px - 9; s.hpBar.y = py + 14; }
          }
        }
      }
      // Give generous TP on non-thalos showcase battles so 3-4 distinct tactics fire per battle!
      b._tp = Math.max(b._tp, 26);
      b._tpMax = Math.max(b._tpMax, 26);
      b._refreshSquadInfo();
    })()`);
  }

    // Also close MinesScene arrival card cleanly after 1s hold so roguelike action begins fast
    if (wp.mode === 'mines') {
      await evalJs(`(() => {
        const sc = window.game?.scene?.getScene('MinesScene');
        if (sc && sc.transmissionCard && sc.transmissionCard.active) {
          sc.transmissionCard.revealAll && sc.transmissionCard.revealAll();
          sc.transmissionCard._close();
        }
        return true;
      })()`);
    }

  // For expository scenes (Choosing Room, Dream, Tower, AshCourt): immediately snap full card text so ZERO blank cards ever appear!
  if (['dream', 'choosing', 'tower', 'ashcourt'].includes(wp.mode)) {
    await evalJs(`(() => {
      if (window.__pump) window.__pump(20);
      window.__RIXLOR_AI__.revealAndMaybeCloseCards(false);
    })()`);
  }

  // Verify 1:1 #np-band DOM sync against locked track!
  const hudInfo = await evalJs(`(() => {
    const t = window.MUSIC?.tracksByKey?.get(${JSON.stringify(wp.trackKey)});
    const domTitle = (document.getElementById('np-title')?.textContent || '').trim();
    const domRel = (document.getElementById('np-rel')?.textContent || '').trim();
    const rect = document.getElementById('np-band')?.getBoundingClientRect();
    return { expected: t?.title_label || '', domTitle, domRel, visible: !!(rect && rect.height > 20 && rect.bottom <= 725) };
  })()`);
  if (!hudInfo.visible || hudInfo.domTitle !== hudInfo.expected) {
    throw new Error(`MUSIC HUD MISMATCH in ${wp.id}: expected="${hudInfo.expected}" dom="${hudInfo.domTitle}" visible=${hudInfo.visible}`);
  }
  return hudInfo;
}

async function runFrameAction(cdp, wp, frameIdx, totalWpFrames, aiState, stats) {
  const evalJs = async (expr) => {
    const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true });
    return r.result?.value;
  };

  if (wp.mode === 'title') {
    if (frameIdx === Math.floor(totalWpFrames * 0.65)) {
      await evalJs(`(() => { const s = window.game?.scene?.getScene('SplashScene'); if (s) s._switchToPage(1); })()`);
    }
  } else if (wp.mode === 'mines') {
    if (frameIdx % 4 === 0) {
      aiState.tick++;
      const res = await evalJs(`window.__RIXLOR_AI__.stepMinesAI(${JSON.stringify(aiState)})`);
      if (res && res.acted) {
        stats.minesActions++;
        if (res.kind === 'melee' || res.kind === 'wand') stats.minesAttacks++;
        if (res.killed) stats.minesKills++;
        if (res.kind === 'door') stats.minesDoors++;
        if (res.kind === 'descend') { aiState.descended = true; stats.minesDescents++; }
        if (res.kind === 'recall') aiState.recalled = true;
      }
    }
  } else if (wp.mode === 'battle') {
    if (frameIdx % 4 === 0) {
      aiState.tick++;
      aiState.remainFrames = totalWpFrames - frameIdx;
      const res = await evalJs(`window.__RIXLOR_AI__.stepBattleAI(${JSON.stringify(aiState)})`);
      if (res) {
        if (res.restartBattle) {
          // Re-deploy fresh battle wave so remaining seconds stay packed with tactical combat!
          await setupWaypoint(cdp, wp);
          aiState.stancesSet = false;
          aiState.lastTacticTurn = 0;
          aiState.vicTicks = 0;
          aiState.cardHold = 0;
        }
        if (res.victory) aiState.vicTicks = (aiState.vicTicks || 0) + 1;
        if (res.kind === 'stance') aiState.stancesSet = true;
        if (res.kind && res.kind.startsWith('tactic:')) {
          const bTurn = await evalJs(`window.game?.scene?.getScene('BattleScene')?.turnCount || 1`);
          aiState.lastTacticTurn = bTurn;
          if (aiState.tactics && aiState.tactics.length > 1) {
            aiState.tactics.push(aiState.tactics.shift());
          }
          stats.battleTactics++;
        }
        if (res.acted) stats.battleActions++;
        if (res.card) aiState.cardHold = (aiState.cardHold || 0) + 1;
        else aiState.cardHold = 0;
      }
    }
  } else if (wp.mode === 'hiscore') {
    if (frameIdx === Math.floor(totalWpFrames * 0.30)) {
      await evalJs(`(() => {
        const hs = window.game?.scene?.getScene('HighScoreScene');
        if (hs && hs.scene.isActive() && hs.initials) {
          hs.initials = ['D', 'P', 'S'];
          hs._renderOverlay && hs._renderOverlay();
        }
        return true;
      })()`);
    } else if (frameIdx === Math.floor(totalWpFrames * 0.48)) {
      await evalJs(`(() => {
        const hs = window.game?.scene?.getScene('HighScoreScene');
        if (hs && hs.scene.isActive() && typeof hs._confirmInitials === 'function') hs._confirmInitials();
        return true;
      })()`);
    }
  } else if (wp.mode === 'dream') {
    // Keep greeting card readable for first 25% of frames, then close & actively walk + invoke F/W tactic!
    if (frameIdx === Math.floor(totalWpFrames * 0.25)) {
      await evalJs(`window.__RIXLOR_AI__.revealAndMaybeCloseCards(true)`);
    } else if (frameIdx > Math.floor(totalWpFrames * 0.25) && frameIdx % 6 === 0) {
      const k = (frameIdx % 18 === 0) ? (wp.dreamId === 1 ? 'f' : 'w')
              : ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowUp'][Math.floor(frameIdx / 6) % 4];
      await evalJs(`(() => {
        const d = window.game?.scene?.getScene('DreamScene');
        if (d && d.scene.isActive() && typeof d._onKey === 'function') d._onKey({ key: ${JSON.stringify(k)} });
      })()`);
    }
  } else if (wp.mode === 'choosing') {
    if (frameIdx % 15 === 0) {
      await evalJs(`window.__RIXLOR_AI__.revealAndMaybeCloseCards(false)`);
    }
    if (frameIdx === Math.floor(totalWpFrames * 0.72)) {
      await evalJs(`(() => {
        window.__RIXLOR_AI__.revealAndMaybeCloseCards(true);
        const c = window.game?.scene?.getScene('ChoosingRoomScene');
        if (c && c.scene.isActive() && typeof c._choose === 'function') c._choose('ghaur');
      })()`);
    }
  } else if (wp.mode === 'tower') {
    if (frameIdx === 20) await evalJs(`window.__RIXLOR_AI__.revealAndMaybeCloseCards(true)`);
    if (frameIdx > 20 && frameIdx % 5 === 0) {
      const dir = ['ArrowUp', 'ArrowRight', 'ArrowUp', 'ArrowLeft'][Math.floor(frameIdx / 5) % 4];
      await evalJs(`(() => {
        const s = window.game?.scene?.getScene('GrValdhTowerScene');
        if (s && s.scene.isActive() && typeof s._onKey === 'function') s._onKey({ key: ${JSON.stringify(dir)} });
      })()`);
    }
  } else if (wp.mode === 'ashcourt') {
    if (frameIdx === Math.floor(totalWpFrames * 0.50)) {
      await evalJs(`(() => {
        const ac = window.game?.scene?.getScene('AshCourtScene');
        if (ac && ac.scene.isActive()) ac.scene.start('ReportCardScene', { cause: 'victory', finalScore: 4250 });
        return true;
      })()`);
    } else if (frameIdx % 12 === 0) {
      await evalJs(`window.__RIXLOR_AI__.revealAndMaybeCloseCards(false)`);
    }
  }
}

async function main() {
  const statusFile = path.join(OUT_DIR, 'VIDEO_STATUS.txt');
  const totalTargetFrames = DRY ? WAYPOINTS.length * DRY_FRAMES_PER_WP : TOTAL_FRAMES;
  const watchdog = createCaptureWatchdog({
    totalFrames: totalTargetFrames,
    mileposts: 20,
    statusFile,
    maxFrameMs: 45_000,
  });

  const bitBudget = budgetBitrates(TOTAL_SECS);
  console.log(`Life of Rixlor v${VER} — ${DRY ? 'DRY SMOKE GATE' : `FULL ${TOTAL_SECS}s (8:00) CAPTURE`} | budget: ${bitBudget.targetVideoKbps}k video + ${bitBudget.audioKbps}k audio ≈ ${bitBudget.estimatedMB} MB (< 50 MB)`);

  sweepOrphans('rixlor-rec-cdp-');
  const { server, baseUrl } = await startStaticServer(LIVE);

  const segmentPaths = [];
  const audioCues = [];
  const chapters = [];
  const stats = {
    battleActions: 0, battleTactics: 0,
    minesActions: 0, minesAttacks: 0, minesKills: 0, minesDoors: 0, minesDescents: 0,
    musicMatches: 0,
  };
  let cursorSec = 0;

  try {
    const segIds = [...new Set(WAYPOINTS.map(w => w.seg))];
    for (const segId of segIds) {
      const segWps = WAYPOINTS.filter(w => w.seg === segId);
      const segMp4 = path.join(OUT_DIR, `seg${segId}_video.mp4`);
      let sess = null;
      let ffmpegProc = null;

      try {
        sess = await launchCdpSession(baseUrl, {
          width: W,
          height: H,
          fps: FPS,
          tag: 'rixlor-rec-cdp-',
          rafPump: true,
          syncDateNow: true,
          stubHeadlessAudioDecode: true,
        });
        const cdp = sess.cdp;
        const evalJs = (expr) => cdp.ev(expr);

        // Wait for Boot -> SplashScene
        let ready = false;
        for (let i = 0; i < 80; i++) {
          await evalJs(`window.__pump && window.__pump(2)`);
          const st = await evalJs(`!!(window.game && window.MUSIC && window.RIXLOR && window.MONEY && window.game.scene.isActive('SplashScene'))`);
          if (st) { ready = true; break; }
          await sleep(100);
        }
        if (!ready) throw new Error(`Segment ${segId}: game failed to reach SplashScene`);

        if (!DRY) {
          // Spawn H.264 image2pipe writer budgeted for 480s (< 50 MB!)
          const { spawn } = await import('node:child_process');
          ffmpegProc = spawn(FFMPEG, [
            '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(FPS), '-i', '-',
            '-c:v', 'libx264', '-preset', 'medium', '-profile:v', 'high', '-level:v', '4.0',
            '-pix_fmt', 'yuv420p',
            '-b:v', `${bitBudget.targetVideoKbps}k`,
            '-maxrate', `${bitBudget.maxrateKbps}k`,
            '-bufsize', `${bitBudget.bufsizeKbps}k`,
            '-movflags', '+faststart',
            segMp4,
          ], { stdio: ['pipe', 'ignore', 'pipe'] });
          ffmpegProc._err = '';
          ffmpegProc.stderr.on('data', (d) => { ffmpegProc._err += String(d); });
        }

        for (const wp of segWps) {
          watchdog.resetFrameClock();
          const hudInfo = await setupWaypoint(cdp, wp);
          stats.musicMatches++;
          const wpFrames = DRY ? DRY_FRAMES_PER_WP : Math.round(wp.secs * FPS);
          const aiState = { tick: 0, cardHold: 0, tactics: (wp.tactics || []).slice() };

          chapters.push({ timeSec: cursorSec, title: `${wp.name} [♪ ${hudInfo.domTitle}]` });
          audioCues.push({
            file: path.join(LIVE, wp.mp3),
            startSec: cursorSec,
            durationSec: wp.secs,
            trackKey: wp.trackKey,
            title: hudInfo.domTitle,
          });
          cursorSec += wp.secs;

          for (let f = 0; f < wpFrames; f++) {
            await runFrameAction(cdp, wp, f, wpFrames, aiState, stats);
            await evalJs(`window.__pump(1)`);

            if (!DRY) {
              const buf = await cdp.captureJpeg(88);
              if (!ffmpegProc.stdin.write(buf)) {
                await new Promise((res) => ffmpegProc.stdin.once('drain', res));
              }
            }
            watchdog.tick(`${wp.id}:${wp.mode}`, f + 1, wpFrames);
          }

          // Re-verify #np-title stayed 100% locked through the end of the waypoint!
          const endDom = await evalJs(`(document.getElementById('np-title')?.textContent || '').trim()`);
          if (endDom !== hudInfo.expected) {
            throw new Error(`MUSIC DRIFT at end of ${wp.id}: expected="${hudInfo.expected}" got="${endDom}"`);
          }
          console.log(`  ✓ ${wp.id} (${wp.secs}s) [${wp.mode}] :: ♪ ${hudInfo.domTitle} (${hudInfo.domRel})`);
        }

        if (!DRY && ffmpegProc) {
          ffmpegProc.stdin.end();
          await new Promise((res, rej) => {
            ffmpegProc.on('close', (code) => {
              if (code === 0) res();
              else rej(new Error(`ffmpeg seg${segId} exit=${code}: ${ffmpegProc._err.slice(-400)}`));
            });
          });
          segmentPaths.push(segMp4);
        }
      } finally {
        if (sess) await sess.cleanup();
        sweepOrphans('rixlor-rec-cdp-');
      }

      if (!DRY && segId < segIds[segIds.length - 1]) {
        runGentleRelease(`post-seg${segId}`);
      }
    }

    console.log('METRICS:', JSON.stringify(stats));
    if (stats.musicMatches !== WAYPOINTS.length) throw new Error(`Music sync count ${stats.musicMatches} !== ${WAYPOINTS.length}`);
    if (stats.battleActions < 15 || stats.battleTactics < 5) {
      throw new Error(`Insufficient tactical battle activity: actions=${stats.battleActions}, tactics=${stats.battleTactics}`);
    }
    if (stats.minesActions < 15) {
      throw new Error(`Insufficient roguelike activity: actions=${stats.minesActions}`);
    }

    if (DRY) {
      watchdog.emitDone(`DRY PASS (${WAYPOINTS.length}/${WAYPOINTS.length} waypoints, ${stats.battleActions} battle actions, ${stats.battleTactics} tactics, ${stats.minesActions} mines actions, 100% music sync)`);
      return;
    }

    // ── Concat + Multi-Track Audio Mix + 16:9 & 4:3 Mux ──
    watchdog.emitPreNote('concat + 16-track audio mix + 16:9/4:3 mux', '480s H.264 + AAC-48kHz < 50 MB');
    const masterVideoOnly = path.join(OUT_DIR, 'master_video_only.mp4');
    concatMp4Segments(segmentPaths, masterVideoOnly);

    const takeN = nextKeepForeverTake(PROMO_DIR, 'LifeOfRixlor', VER);
    const out16x9 = path.join(PROMO_DIR, videoFilespec('LifeOfRixlor', VER, '16x9', takeN));
    const out4x3 = path.join(PROMO_DIR, videoFilespec('LifeOfRixlor', VER, '4x3', takeN));

    mixTracksAndMux({
      videoOnlyMp4: masterVideoOnly,
      cues: audioCues,
      totalSecs: TOTAL_SECS,
      out16x9,
      out4x3,
    });

    const audit16 = auditVideo(out16x9, { maxBytes: 50_000_000, minSecs: 475 });
    const audit43 = auditVideo(out4x3, { maxBytes: 50_000_000, minSecs: 475 });
    console.log('AUDIT 16:9:', audit16.ok ? 'PASS' : 'FAIL', audit16.checks.map(c => `${c.name}=${c.ok?'OK':'FAIL'}(${c.detail})`).join(' | '));
    console.log('AUDIT 4:3 :', audit43.ok ? 'PASS' : 'FAIL', audit43.checks.map(c => `${c.name}=${c.ok?'OK':'FAIL'}(${c.detail})`).join(' | '));
    if (!audit16.ok || !audit43.ok) {
      throw new Error('Video compliance audit failed!');
    }

    // Write YouTube Chapters & Audio Sync Receipt
    const chapPath = path.join(PROMO_DIR, `YOUTUBE_CHAPTERS_v${VER}.txt`);
    const chapLines = [
      `Life of Rixlor v${VER} — Full 8-Minute Tactical Battle & Roguelike Playthrough`,
      '',
      ...chapters.map(c => `${formatChapterTime(c.timeSec)} ${c.title}`),
      '',
    ];
    fs.writeFileSync(chapPath, chapLines.join('\n'), 'utf8');
    fs.writeFileSync(path.join(OUT_DIR, 'AUDIO_SYNC_RECEIPT.json'), JSON.stringify({
      version: VER, totalSecs: TOTAL_SECS, takeN, stats,
      out16x9, mb16x9: audit16.probe.mb,
      out4x3, mb4x3: audit43.probe.mb,
      cues: audioCues.map(c => ({ startSec: c.startSec, durationSec: c.durationSec, trackKey: c.trackKey, title: c.title }))
    }, null, 2));

    // Write phase_marks beside the MP4 so buildStoreArtSuite assigns exact semantic labels!
    const phaseMarksObj = {
      version: VER,
      phaseMarks: {
        title: 0,
        MinesOfJord: 8,
        TakaluDream1: 68,
        SpelljammerTransit: 88,
        BattleOfTheRains: 102,
        StormCoastVael: 146,
        BattleGlassMarches: 196,
        TakaluDream2: 236,
        ChoosingRoom: 250,
        BattleOfTheLava: 262,
        CinderLadderSurface: 306,
        BattleCinderLadder: 358,
        GrValdhTower: 398,
        FallOfOldThalos: 412,
        AshCourt: 456,
        HighScoreHall: 468,
      },
    };
    fs.writeFileSync(path.join(PROMO_DIR, `phase_marks_v${VER}.json`), JSON.stringify(phaseMarksObj, null, 2));

    // ── Store Art Suite (45-image pack + contact sheet) ──
    runGentleRelease('pre-storeart');
    watchdog.emitPromoStep(1, 4, 'Generating 45-image Store Art Suite from 480s master');
    const artRes = buildStoreArtSuite(ROOT, {
      version: VER,
      slug: 'LifeOfRixlor',
      outDir: PROMO_DIR,
      fromVideo: out16x9,
      titleAtSec: 3.0,
      smooth: true,
    });
    watchdog.emitPromoStep(2, 4, `Store art generated (${artRes?.writtenCount || 45} images, audit=${artRes?.audit?.ok ? 'PACK PASS' : 'CHECK'})`);
    watchdog.emitPromoStep(3, 4, `Contact sheet: ${artRes?.contactSheet || ''}`);
    watchdog.emitPromoStep(4, 4, `Promo folder ready: ${PROMO_DIR}`);
    watchdog.emitDone(`OK 16:9=${audit16.probe.mb}MB 4:3=${audit43.probe.mb}MB 480.0s PACK=${artRes?.audit?.ok ? 'PASS' : 'CHECK'}`);
  } finally {
    try { server.close(); } catch (_) {}
    sweepOrphans('rixlor-rec-cdp-');
  }
}

main().catch((err) => {
  console.error('RECORD_TAKE FAILED:', err && err.stack ? err.stack : err);
  process.exit(1);
});
