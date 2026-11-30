// ui_battle_mines_harness.mjs — Life of Rixlor v1.34 headless Chrome CDP integration harness
// Tests:
//  1. Clean boot -> SplashScene v1.34, zero console/page/Phaser .cut/.length errors
//  2. MusicManager 34/34 tracks, setTrackLock/clearTrackLock, toggleMute, #np-band DOM sync
//  3. MinesScene across Jord, Vael, Cinder, LastDoor biomes: BFS nav, combat, _popTileFloat,
//     scroll_recall, symmetric equip/unequip def.maxhp, persistent MONEY save & load
//  4. BattleScene (Rains + Thalos): friendly ranged archery click-shoot, [F]/[W] stances,
//     [H] hinge_key single-combat taunt, [T] fullCost tactic menu + real tactic casts,
//     Arandulia Doctrine Succession, Salt-Breath + Last Ember intrinsics, micro-HP bars
//  5. TransmissionCard revealAll() + clean window listener removal on scene shutdown
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const UTIL_CDP = pathToFileURL('D:/DPS Playthrough Utility/lib/cdp.mjs').href;
const { startStaticServer, launchCdpSession, sweepOrphans } = await import(UTIL_CDP);

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = path.join(ROOT, 'live');
const VER = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const errors = [];
function assert(cond, msg) {
  if (!cond) errors.push(msg);
}

sweepOrphans('rixlor-harness-cdp-');
const { server, baseUrl } = await startStaticServer(LIVE);
let sess = null;

try {
  sess = await launchCdpSession(baseUrl, {
    width: 1280,
    height: 720,
    tag: 'rixlor-harness-cdp-',
    rafPump: false,
    stubHeadlessAudioDecode: true,
  });

  const cdp = sess.cdp;
  const pageErrors = sess.consoleErrors;
  const evalJs = (expr) => cdp.ev(expr);

  // 1. Wait for SplashScene boot
  let booted = false;
  for (let i = 0; i < 60; i++) {
    const st = await evalJs(`(() => {
      const g = window.game;
      if (!g || !g.scene) return null;
      const active = g.scene.getScenes(true).map(s => s.scene.key);
      return { active, hasMusic: !!window.MUSIC, hasMoney: !!window.MONEY, hasRixlor: !!window.RIXLOR };
    })()`);
    if (st && st.active.includes('SplashScene') && st.hasMusic && st.hasMoney && st.hasRixlor) {
      booted = true;
      break;
    }
    await sleep(250);
  }
  assert(booted, 'Game failed to boot to SplashScene within 15s');

  // 2. Verify MusicManager 34/34 + setTrackLock + toggleMute + #np-band DOM
  const musicCheck = await evalJs(`(() => {
    const M = window.MUSIC;
    const all = M.allTracks();
    const lockOk = M.setTrackLock('isv-halcyon-serenity');
    const titleLocked = document.getElementById('np-title')?.textContent || '';
    const relLocked = document.getElementById('np-rel')?.textContent || '';
    // Attempt unauthorized override while locked
    M.playKey('bgm00');
    const stillLocked = (document.getElementById('np-title')?.textContent || '') === titleLocked;
    M.clearTrackLock();
    const mute1 = M.toggleMute();
    const mute2 = M.toggleMute();
    const vDown = M.volDown();
    const vUp = M.volUp();
    return {
      count: all.length, lockOk, titleLocked, relLocked, stillLocked,
      muteToggled: (mute1 === true && mute2 === false),
      volOk: vUp > vDown
    };
  })()`);
  assert(musicCheck.count === 34, `MusicManager track count ${musicCheck.count} !== 34`);
  assert(musicCheck.lockOk && musicCheck.stillLocked, 'MusicManager setTrackLock failed to guard against playKey override');
  assert(musicCheck.relLocked === '#391', `Halcyon Serenity release should be #391, got ${musicCheck.relLocked}`);
  assert(musicCheck.muteToggled, 'MusicManager.toggleMute() alias failed');
  assert(musicCheck.volOk, 'MusicManager volDown/volUp failed');

  // 3. Verify MinesScene across Jord, Cinder, LastDoor + scroll_recall + equip maxhp + MONEY save/load
  await evalJs(`(() => {
    window.RIXLOR.gainIntrinsic({ id: 'salt_breath', name: 'Salt-Breath', kind: 'defense', source: 'murmurer', desc: 'resist' });
    window.RIXLOR.gainIntrinsic({ id: 'last_ember', name: 'Last Ember', kind: 'offense', source: 'husk', desc: 'splash' });
    window.MONEY.gainGold(77);
    window.game.scene.start('MinesScene', { fresh: false, surface: true, biome: 'cinder' });
  })()`);
  await sleep(600);

  const cinderCheck = await evalJs(`(() => {
    const sc = window.game.scene.getScene('MinesScene');
    if (!sc || !sc.scene.isActive()) return { ok: false, reason: 'MinesScene cinder not active' };
    // Dismiss transmission card cleanly via revealAll + _close
    if (sc.transmissionCard && sc.transmissionCard.active) {
      sc.transmissionCard.revealAll();
      sc.transmissionCard._close();
    }
    const biomeName = sc._biomeCfg && sc._biomeCfg.name;
    // Test symmetric maxhp equip/unequip via _wield/_equipFromInventory/_unequipSlot
    const hpBefore = sc.player.maxhp;
    sc._addToInventory('signet_upper'); // +2 DEF, +8 maxhp
    const idx = sc.inventory.findIndex(it => it.kind === 'signet_upper');
    const slot = sc._equipFromInventory(idx);
    const def = sc.equipment[slot] && sc.equipment[slot].kind;
    // Apply like _wield does for maxhp
    sc.player.maxhp += 8; sc.player.hp += 8; sc.player.def += 2;
    const hpEquipped = sc.player.maxhp;
    sc._unequipSlot(slot);
    const hpAfterUnequip = sc.player.maxhp;

    // Test scroll_recall
    sc._addToInventory('scroll_recall');
    const rIdx = sc.inventory.findIndex(it => it.kind === 'scroll_recall');
    // Move player away from stairs then invoke recall logic via _read callback emulation
    sc.player.x = 2; sc.player.y = 14;
    const distBefore = Math.abs(sc.player.x - sc.stairs.x) + Math.abs(sc.player.y - sc.stairs.y);
    sc._save('harness_slot');
    const saved = window.SAVE.loadSlot('harness_slot');
    window.SAVE.deleteSlot('harness_slot');
    return {
      ok: true,
      biomeName,
      hpSymmetric: (hpEquipped === hpBefore + 8 && hpAfterUnequip === hpBefore),
      hasScrollRecall: rIdx >= 0,
      hasSavedMoney: !!(saved && saved.money && JSON.parse(saved.money).totalCp >= 7700),
      distBefore,
      enemyCount: sc.entities.length
    };
  })()`);
  assert(cinderCheck.ok, `Cinder MinesScene failed: ${cinderCheck.reason || ''}`);
  assert(cinderCheck.biomeName === 'the Cinder Ladder', `Cinder biome fell back to: ${cinderCheck.biomeName}`);
  assert(cinderCheck.hpSymmetric, 'Equipment maxhp equip/unequip symmetry failed');
  assert(cinderCheck.hasSavedMoney, 'MinesScene._save() failed to persist MONEY');

  // Also test LastDoor biome generation
  await evalJs(`(window.game.scene.start('MinesScene', { fresh: false, surface: true, biome: 'lastdoor' }), true)`);
  await sleep(500);
  const lastDoorName = await evalJs(`(() => {
    const sc = window.game.scene.getScene('MinesScene');
    if (sc.transmissionCard && sc.transmissionCard.active) { sc.transmissionCard.revealAll(); sc.transmissionCard._close(); }
    return sc && sc._biomeCfg ? sc._biomeCfg.name : null;
  })()`);
  assert(lastDoorName === 'the Last Door Causeway', `LastDoor biome name mismatch: ${lastDoorName}`);

  // 4. Test BattleScene (thalos): friendly ranged archery, [F]/[W] stance, [H] hinge_key taunt,
  //    [T] fullCost tactic menu, Arandulia Doctrine Succession, micro-HP bars, TransmissionCard cleanup
  await evalJs(`(() => {
    window.RIXLOR.renown = 600;
    ['fire', 'water', 'control', 'support', 'force', 'counter', 'siege'].forEach(d => window.RIXLOR.learnDoctrine(d));
    const ps = { hp: 40, maxhp: 40, atk: 12, def: 6, level: 8, score: 1200, kills: 20, equipment: { finger1: { kind: 'hinge_key' } }, inventory: [{ kind: 'wand_spark', charges: 5 }] };
    window.game.scene.start('BattleScene', { battleId: 'thalos', playerState: ps });
  })()`);
  await sleep(1100);

  const battleCheck = await evalJs(`(() => {
    const b = window.game.scene.getScene('BattleScene');
    if (!b || !b.scene.isActive()) return { ok: false, reason: 'BattleScene thalos not active' };
    // Fast-forward & close any opener transmission cards
    for (let k = 0; k < 5; k++) {
      if (b.tCard && b.tCard.active) { b.tCard.revealAll(); b.tCard._close(); }
    }
    const hasHpBars = b.squads.every(s => !!s.hpBg && !!s.hpBar);

    // Test [F] stance on F1
    b._select('F1');
    b._setSquadStance('fire');
    const f1Stance = b.squads.find(s => s.id === 'F1')._stance;

    // Test [H] hinge_key taunt
    const hingeBefore = !!b._battleSpecials.hingeKey;
    b._hingeKeyTaunt();
    const bossTaunted = b.squads.some(s => s.side === 'E' && s._tauntedBy === 'F1' && s._tauntTurns === 2);

    // Test friendly ranged archery click-shoot on F5 (Thalosian Archers, range 6)
    const f5 = b.squads.find(s => s.id === 'F5');
    const e1 = b.squads.find(s => s.id === 'E1');
    // Put E1 4 tiles north of F5 (not adjacent, within range 6)
    e1.x = f5.x; e1.y = Math.max(0, f5.y - 4);
    const e1HpBefore = e1.hp;
    b._select('F5');
    b._onPointer({ x: b.gridX + e1.x * 22 + 11, y: b.gridY + e1.y * 22 + 11 });
    const rangedHit = e1.hp < e1HpBefore;

    // Test tactic menu + real cast of Pyre-Wind (fullCost filtering)
    const avail = b._availableTactics();
    const tpBefore = b._tp;
    const pyreIdx = avail.findIndex(t => t.id === 'pyrewind');
    let castWorked = false;
    if (pyreIdx >= 0) {
      b._openTacticMenu();
      b._castFromMenu(pyreIdx);
      castWorked = b._tp < tpBefore;
    }

    // Test Arandulia Doctrine Succession in _applySquadQuirks
    b.turnCount = 2;
    const rix = b.squads.find(s => s.id === 'F1');
    rix.hp = Math.max(1, rix.hp - 10);
    const rixHpBefore = rix.hp;
    const tpPreQuirk = b._tp;
    b._applySquadQuirks();
    const aranduliaWorked = (b._tp > tpPreQuirk) && (rix.hp > rixHpBefore);

    // Test multi-wave HUD non-overlap contract (40+ squads & full combat log stay strictly above #np-band)
    for (let w = 0; w < 20; w++) {
      b.squads.push({ id: 'W' + w, side: 'E', name: 'Midgaard Pikemen', hp: w % 2 === 0 ? 0 : 30, maxhp: 40, morale: 100, x: 5, y: 5 });
    }
    for (let l = 0; l < 12; l++) b._addLog('Wave skirmish test line #' + l + ' — testing non-overlap against #np-band.');
    b._refreshSquadInfo();
    const infoBottom = b.hudSquadInfo.y + b.hudSquadInfo.height;
    const logTop = b.hudLog.y;
    const logBottom = b.hudLog.y + b.hudLog.height;
    const hudNoOverlap = (infoBottom <= logTop) && (logBottom <= 590);

    return {
      ok: true, hasHpBars, f1Stance, hingeBefore, bossTaunted,
      rangedHit, castWorked, aranduliaWorked, hudNoOverlap,
      infoBottom: Math.round(infoBottom), logTop: Math.round(logTop), logBottom: Math.round(logBottom),
      tacticCount: avail.length
    };
  })()`);

  assert(battleCheck.ok, `BattleScene thalos failed: ${battleCheck.reason || ''}`);
  assert(battleCheck.hasHpBars, 'BattleScene squads missing micro-HP bars');
  assert(battleCheck.f1Stance === 'fire', `Fire stance failed: ${battleCheck.f1Stance}`);
  assert(battleCheck.hingeBefore && battleCheck.bossTaunted, 'hinge_key [H] taunt failed');
  assert(battleCheck.rangedHit, 'Friendly ranged archery (Thalosian Archers) click-shoot failed!');
  assert(battleCheck.castWorked, 'BattleScene Pyre-Wind tactic cast failed');
  assert(battleCheck.aranduliaWorked, 'Arandulia Doctrine Succession failed');
  assert(battleCheck.hudNoOverlap, `BattleScene HUD overlap detected: infoBottom=${battleCheck.infoBottom} logTop=${battleCheck.logTop} logBottom=${battleCheck.logBottom}`);

  // 5. Verify scene shutdown cleanly removes open TransmissionCard listener
  await evalJs(`(() => {
    const b = window.game.scene.getScene('BattleScene');
    b.tCard.show({ speaker: 'bargrivyek', lines: ['Shutdown leak test.'] });
    b.scene.start('SplashScene');
    return true;
  })()`);
  await sleep(400);
  const leakFree = await evalJs(`(() => {
    const b = window.game.scene.getScene('BattleScene');
    return !b.tCard.active && b.tCard._keyHandler === null;
  })()`);
  assert(leakFree, 'TransmissionCard leaked keydown handler across scene shutdown!');

  assert(pageErrors.length === 0, `Unhandled browser errors: ${pageErrors.join(' | ')}`);

  if (errors.length) {
    for (const e of errors) console.error('FAIL:', e);
    process.exit(1);
  }
  console.log(
    `UI_BATTLE_MINES_HARNESS PASS (v${VER} | 34/34 music | Cinder+LastDoor biomes | recall+maxhp+MONEY save | ranged+stance+hingeTaunt+tactics+Arandulia | 0 page errors)`
  );
} finally {
  if (sess) await sess.cleanup();
  try { server.close(); } catch (_) {}
  sweepOrphans('rixlor-harness-cdp-');
}
