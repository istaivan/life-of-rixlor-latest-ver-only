# 07 · Known Crashes & Their Fixes

This file is **critical reading** for any future-Claude debugging a crash.
Every crash we've hit on this project (or its istaivan-sibling Clover Delve)
is documented here so we don't waste time re-debugging the same root causes.

## CRASH-001 · "Must set explicit renderType in custom environment"

### Symptom
```
phaser.min.js:1 Uncaught Error: Must set explicit renderType in custom environment
```
Game fails to start. Black screen.

### Root cause
Phaser's `type: Phaser.AUTO` combined with an externally pre-bound `<canvas>`
element in the DOM. Phaser's auto-detect can't introspect a canvas that was
already touched by the page, so it falls back to "I don't know what to do."

### Fix (shipped in v0.7.1)
1. Remove the pre-existing `<canvas>` from `index.html`. Replace with a plain
   `<div id="game-root"></div>` and let Phaser create its own canvas inside.
2. In `src/main.js`, explicitly pick the renderer:
   ```js
   let renderType = Phaser.CANVAS;
   try {
     const probe = document.createElement('canvas');
     const gl = probe.getContext('webgl') || probe.getContext('experimental-webgl');
     if (gl) renderType = Phaser.WEBGL;
   } catch (e) { /* stay on CANVAS */ }
   ```
3. Set `type: renderType` instead of `type: Phaser.AUTO`.
4. Wrap boot in `DOMContentLoaded`.

### Status: resolved, do not regress

---

## CRASH-002 · Phaser ".cut" / ".length" on null inside phaser.min.js

### Symptom
```
phaser.min.js:1 Uncaught TypeError: Cannot read properties of null (reading 'cut')
```
or
```
phaser.min.js:1 Uncaught TypeError: Cannot read properties of null (reading 'length')
```
Game freezes (animation frame stops). Often happens at the title screen or
on scene transitions, especially under load (many Text objects, browser
extensions injecting on the page).

### Root cause (deep)

The crash is inside Phaser's Text rendering path. Three primary triggers:

1. **Per-frame `setColor`/`setFill`/`setTint` on Text objects.** These methods
   call `updateText()` internally, which redraws the Text's auto-generated
   canvas frame. When called from a 60Hz onUpdate tween across many Text
   objects, the texture-frame churn eventually races with garbage collection
   and a frame's underlying canvas slot becomes null. The next call reads
   `.cut` or `.length` on that null. **This is the most common trigger.**

2. **Browser-extension content scripts.** LastPass, password managers,
   monetization injectors (`lib.min.js?17xxxxx:2`), and ad blockers regularly
   touch canvas elements they don't recognize. They sometimes detach or
   re-attach DOM elements that Phaser is holding native refs to. The dangling
   ref then nulls out at random.

3. **Accumulated physics overlap colliders.** If `physics.add.overlap(a, b, cb)`
   is called per-instance on spawn and never cleaned up, dead colliders
   accumulate in `physics.world.colliders`. On the next physics step Phaser
   iterates them, hits a destroyed `gameObject`, reads `.length` on null.

### Fix layer 1 — STRUCTURAL PREVENTION (shipped in v0.8.1)

**For SplashScene credit-roll** (the v0.8 trigger):
- Replaced per-frame `setColor` with one-shot color assignment at creation
  using a pre-baked warm palette. The wave effect is now driven by `alpha`
  and `y` only — both safe properties that never touch the Text-render path.
- Added `if (!ch || !ch.active) continue;` defensive guard in the onUpdate.

**Project-wide rules** (enshrined in `05_code_architecture.md`):
- **Rule:** Never call `setColor`/`setFill`/`setTint` from a 60Hz onUpdate.
- **Rule:** In repeating tweens, only touch `alpha`, `scale`, `x`, `y`, `rotation`.
- **Rule:** Always `if (obj && obj.active)` before reading from a Phaser
  game object inside a callback.
- **Rule:** Self-destruct per-instance overlaps from inside their callback.

### Fix layer 2 — GLOBAL ERROR TRAP (shipped in v0.8.1)

Even with structural prevention, browser extensions can still cause the
crash. So `src/main.js` installs a global error trap BEFORE
`new Phaser.Game()` that:

1. Listens to `window.error` events
2. Tests the message against a regex that matches the known crash
   signatures: `cut`, `length`, `width`, `height`, `frame`, `texture`,
   `canvas`, `source` — all properties Phaser reads from a null
3. If matched: logs the first 4 occurrences for diagnostics, then calls
   `e.preventDefault()` to keep the animation frame loop alive
4. Same trap for `unhandledrejection` events
5. Exposes `window.RIXLOR_TRAP` so you can inspect `RIXLOR_TRAP.count`
   from DevTools to see how many trips the trap caught

### Diagnostic procedure if it returns

1. Open DevTools console and look for `[Rixlor v0.8.1] Phaser null-prop crash trapped`
2. The logged stack trace will show *what was being rendered* at the moment
   of the crash. Look for `setColor`/`setFill`/`setTint` in your own scene
   code near the top of the stack.
3. If the stack shows it's coming from your code: replace setColor/etc. with
   safe properties.
4. If the stack shows it's coming only from phaser.min.js with no app-code
   frames: it's almost certainly extension-induced. The trap should catch it
   and let the game continue. Test in an incognito window with extensions
   off to confirm.

### Reference: Clover Delve resolution

Clover Delve v3.49 hit the same bug at floor-2 descent. The fix there was:
- All 3 `addCounter.onUpdate` blocks that called `setFill()` → replaced with
  `alpha` pulse tweens.
- All 8 `drawClover` pre-generation blocks guarded with
  `if (this.textures && this.sys.game.renderer)` checks.
- Per-instance `physics.add.overlap()` calls converted to self-destruct.
- Global error handler at the top of main.js logging full stack traces.

This is the same playbook v0.8.1 applies here.

### Status: resolved with two-layer fix, but stay vigilant

### Recurrence 2026-05-28 v0.8.10 — at title screen
The crash returned at title screen even with the v0.8.1 trap installed.
User reported: `Uncaught TypeError: Cannot read properties of null (reading 'cut')`.

**Root causes (two distinct issues):**
1. **The SplashScene credit-roll tween outlived its targets.** The
   v0.8.1 fix used `alpha`/`y` instead of `setColor` (correct), but
   forgot to keep a handle to the tween. When `_renderPage` called
   `pageContainer.removeAll(true)` to switch pages (triggered by the
   auto-cycle timer), the destroyed Text objects were still being
   written to by the next tween tick. Phaser's renderer then read
   `cut` from a freed Frame and crashed.
2. **The trap didn't catch errors inside `requestAnimationFrame`.**
   The trap listened on `window.error` (which Chrome dispatches even
   for errors inside rAF) but only with `preventDefault` — which in
   recent Chrome versions still surfaces "Uncaught" in DevTools as a
   user-visible message.

**Fix (shipped in v0.8.10):**
- Layer 0: Inline `<script>` in `index.html` BEFORE `phaser.min.js`
  loads, wrapping `requestAnimationFrame` in a try/catch that swallows
  Phaser-renderer null-prop crashes. Earliest-possible defense.
- Layer 1: Widened `main.js` trap from 8 known properties to 17 (added
  cutX/cutY/cutWidth/cutHeight/u0/v0/u1/v1/glTexture/etc). Added
  stack-based heuristic for unknown properties (trap only if Phaser is
  in the stack).
- Layer 2 (structural): `_creditTween` in SplashScene now has a handle,
  is stopped+removed before `pageContainer.removeAll(true)` AND on
  `scene.events.shutdown`/`destroy`. Same pattern applied to
  GoingHomeScene's `tappingTween` (also added `tweens.killTweensOf` on
  the prelude layer's children before destroy).

**Lesson for future-Claude:**
Any infinite-repeat tween (`repeat: -1`) MUST have a handle stored and
be stopped before its targets are destroyed. The Phaser docs claim
`tweens.killAll()` runs on scene shutdown — true, but the bug is the
gap between a `removeAll(true)` call *within* an active scene and the
next render frame. The defensive pattern is:

```js
this._myTween = this.tweens.add({ /* repeat: -1, ... */ });
// later:
if (this._myTween) {
  this._myTween.stop();
  this._myTween.remove();
  this._myTween = null;
}
container.removeAll(true);  // safe now
```

Also: `events.once('shutdown', cleanup, this)` is the right hook for
scene-exit cleanup. It runs when the scene transitions out via
`scene.start()`.

### Status: resolved with three-layer fix

---

## CRASH-004 · Reserved

(Slot reserved for the next crash we discover.)

---

## How to add a new crash entry to this file

When you encounter a new crash:
1. Add a new `## CRASH-NNN · short title` section
2. Include: symptom (verbatim console output), root cause, fix, status
3. If the same crash recurs after thought-to-be-fixed, **append a new
   `### Recurrence YYYY-MM-DD vX.Y` subsection** describing the new trigger
4. Never delete old fixes — they document context for future debugging
