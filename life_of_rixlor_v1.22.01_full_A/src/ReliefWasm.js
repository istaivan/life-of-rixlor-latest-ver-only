/* ReliefWasm.js — Life of Rixlor v1.3
 *
 * Thin loader for src/wasm/relief.wasm. Exposes:
 *   global.ReliefWasm.computeRadial(kind, cx, cy, maxR, ringsOrCrack, jitter, w, h) → Float32Array
 *   global.ReliefWasm.computeLinear(kind, p0, p1, axisIsX, jitter, w, h) → Float32Array
 *   global.ReliefWasm.ready → Promise that resolves once the module is loaded
 *   global.ReliefWasm.available() → bool, true if WASM loaded successfully
 *
 * WebAssembly is the right tool here: tight per-cell numeric inner loop,
 * deterministic noise (so reloads look identical), no GC pauses during
 * battle init. Falls back gracefully to JS if WASM fails to load.
 */
(function (global) {
  'use strict';

  let inst = null;
  let mem = null;
  let cells = null;

  const KIND_RADIAL = { basin: 0, caldera: 1, shield: 2, walls: 3 };
  const KIND_LINEAR = { ridge_coast: 0, causeway: 1, terraces: 2 };

  const readyPromise = (async () => {
    try {
      const res = await fetch('src/wasm/relief.wasm');
      if (!res.ok) throw new Error('relief.wasm HTTP ' + res.status);
      const bytes = await res.arrayBuffer();
      const mod = await WebAssembly.instantiate(bytes, {});
      inst = mod.instance;
      mem = inst.exports.memory;
      cells = new Float32Array(mem.buffer);
      console.log('[ReliefWasm] loaded (' + bytes.byteLength + ' bytes)');
      return true;
    } catch (e) {
      console.warn('[ReliefWasm] WASM unavailable, falling back to JS:', e.message);
      return false;
    }
  })();

  function computeRadial(kindName, cx, cy, maxR, ringsOrCrack, jitter, w, h) {
    if (!inst) return null;
    const kind = KIND_RADIAL[kindName];
    if (kind === undefined) return null;
    inst.exports.compute_radial(kind, cx, cy, maxR, ringsOrCrack | 0, jitter, w | 0, h | 0);
    // Re-view the buffer (it could be resized; here we never grow it).
    cells = new Float32Array(mem.buffer);
    return cells.slice(0, w * h);
  }

  function computeLinear(kindName, p0, p1, axisIsX, jitter, w, h) {
    if (!inst) return null;
    const kind = KIND_LINEAR[kindName];
    if (kind === undefined) return null;
    inst.exports.compute_linear(kind, p0, p1, axisIsX | 0, jitter, w | 0, h | 0);
    cells = new Float32Array(mem.buffer);
    return cells.slice(0, w * h);
  }

  global.ReliefWasm = {
    ready: readyPromise,
    available: () => inst !== null,
    computeRadial, computeLinear
  };
})(window);
