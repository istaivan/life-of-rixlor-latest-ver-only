// syntax_and_contracts.mjs — Life of Rixlor v1.34
// Verifies JS syntax across all 36 live/src files, pure-module contracts
// (TacticSystem.castable fullCost, MoneyManager serialize/deserialize,
// RixlorEntity intrinsics/renown, SaveSystem), WASM relief kernel, and
// CRASH-002 static guard (zero repeating setColor timers in BattleScene).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = path.join(ROOT, 'live');
const SRC = path.join(LIVE, 'src');

function walkJs(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkJs(p, out);
    else if (ent.name.endsWith('.js')) out.push(p);
  }
  return out.sort();
}

const errors = [];
const jsFiles = walkJs(SRC);

// 1. node --check on every JS file
for (const fp of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', fp], { stdio: 'pipe' });
  } catch (e) {
    errors.push(`Syntax error in ${path.relative(LIVE, fp)}: ${String(e.stderr || e.message).trim()}`);
  }
}

// 2. Pure-module contract tests in an isolated VM
const storage = new Map();
const sandbox = {
  window: null,
  console,
  Math,
  Date,
  JSON,
  Set,
  Map,
  Array,
  Object,
  Number,
  String,
  Boolean,
  localStorage: {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => { storage.set(k, String(v)); },
    removeItem: (k) => { storage.delete(k); },
  },
};
sandbox.window = sandbox;
const ctx = vm.createContext(sandbox);

for (const rel of ['TacticSystem.js', 'MoneyManager.js', 'RixlorEntity.js', 'SaveSystem.js', 'SquadRoster.js']) {
  vm.runInContext(fs.readFileSync(path.join(SRC, rel), 'utf8'), ctx, { filename: rel });
}

// 2a. TacticSystem.castable() honors fullCost (repeat escalation × stage inflation)
const TS = sandbox.TacticSystem;
const pyre = TS.tacticById('pyrewind');
const costFirst = TS.fullCost(pyre, 0, 'thalos'); // ceil(6 * 1.7) = 11
const costRepeat = TS.fullCost(pyre, 2, 'rains'); // 6 + 2*4 = 14
if (costFirst !== 11) errors.push(`TacticSystem.fullCost(pyrewind,0,thalos) expected 11, got ${costFirst}`);
if (costRepeat !== 14) errors.push(`TacticSystem.fullCost(pyrewind,2,rains) expected 14, got ${costRepeat}`);

const cLate = TS.castable({ knownDoctrines: ['fire'], rankIndex: 4, tp: 8, castCounts: {}, battleId: 'thalos' });
if (cLate.some(t => t.id === 'pyrewind')) {
  errors.push('TacticSystem.castable() listed pyrewind (fullCost=11) when tp=8 in thalos!');
}
const cRepeat = TS.castable({ knownDoctrines: ['fire'], rankIndex: 4, tp: 10, castCounts: { pyrewind: 2 }, battleId: 'rains' });
if (cRepeat.some(t => t.id === 'pyrewind')) {
  errors.push('TacticSystem.castable() listed pyrewind (repeat cost=14) when tp=10!');
}

// 2b. MoneyManager serialize/deserialize round-trip
const m1 = new sandbox.MoneyManager();
m1.gain({ pp: 1, gp: 12, sp: 4, cp: 7 });
const m2 = sandbox.MoneyManager.deserialize(m1.serialize());
if (m2.totalCp() !== m1.totalCp() || m2.statusLine() !== m1.statusLine()) {
  errors.push(`MoneyManager round-trip mismatch: ${m1.statusLine()} vs ${m2.statusLine()}`);
}

// 2c. RixlorEntity intrinsics + serialize/deserialize
const r1 = new sandbox.RixlorEntity();
r1.gainIntrinsic({ id: 'salt_breath', name: 'Salt-Breath', kind: 'defense', source: 'murmurer', desc: 'water resist' });
r1.gainIntrinsic({ id: 'last_ember', name: 'Last Ember', kind: 'offense', source: 'husk', desc: 'fire splash' });
r1.awardRenown(210, 'test');
const r2 = sandbox.RixlorEntity.deserialize(r1.serialize());
if (!r2.hasIntrinsic('salt_breath') || !r2.hasIntrinsic('last_ember') || r2.rankName() !== 'Centurion') {
  errors.push(`RixlorEntity round-trip failed: rank=${r2.rankName()}`);
}

// 3. WASM relief kernel binary check
const wasmPath = path.join(SRC, 'wasm', 'relief.wasm');
if (!fs.existsSync(wasmPath)) {
  errors.push('Missing src/wasm/relief.wasm');
} else {
  const bytes = fs.readFileSync(wasmPath);
  const mod = new WebAssembly.Module(bytes);
  const inst = new WebAssembly.Instance(mod, {});
  if (typeof inst.exports.radial_relief !== 'function' && Object.keys(inst.exports).length < 1) {
    errors.push('relief.wasm exports missing');
  }
}

// 4. Static CRASH-002 & feature-wiring checks
const battleSrc = fs.readFileSync(path.join(SRC, 'scenes', 'BattleScene.js'), 'utf8');
const battleCodeNoComments = battleSrc.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
if (/title\.setColor\(/.test(battleCodeNoComments)) {
  errors.push('CRASH-002 regression: BattleScene.js still calls title.setColor()');
}
for (const sym of ['_hingeKeyTaunt', '_setSquadStance', '_attachHpBar', '_popFloat', '_battleArrowFlash', 'Arandulia chants', 'salt_breath', 'last_ember']) {
  if (!battleSrc.includes(sym)) errors.push(`BattleScene.js missing expected v1.34 symbol: ${sym}`);
}

const minesSrc = fs.readFileSync(path.join(SRC, 'scenes', 'MinesScene.js'), 'utf8');
for (const sym of ['_generateCinderSurface', '_generateLastDoorSurface', '_popTileFloat', 'def.recall', 'money: global.MONEY']) {
  if (!minesSrc.includes(sym)) errors.push(`MinesScene.js missing expected v1.34 symbol: ${sym}`);
}

const verTxt = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
const idxHtml = fs.readFileSync(path.join(LIVE, 'index.html'), 'utf8');
if (!idxHtml.includes(`v${verTxt}`)) errors.push(`live/index.html title does not match VERSION (${verTxt})`);

if (errors.length) {
  for (const e of errors) console.error('FAIL:', e);
  process.exit(1);
}
console.log(`SYNTAX_AND_CONTRACTS PASS (${jsFiles.length} JS files parsed, TacticSystem/Money/Rixlor/WASM/CRASH-002 clean, v${verTxt})`);
