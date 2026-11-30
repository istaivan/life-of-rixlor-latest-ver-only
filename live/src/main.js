/* main.js — Life of Rixlor v0.8.1
 *
 * Phaser game config and scene boot. Also wires the global keyboard
 * shortcuts that should work regardless of which scene is active
 * (music shuffle/mute/volume).
 *
 * v0.7.1 fix: the prior config used `type: Phaser.AUTO` combined with a
 * pre-existing externally-bound <canvas>. In some browser environments
 * Phaser's auto-detect cannot introspect a pre-bound canvas to pick a
 * renderer, and throws "Must set explicit renderType in custom environment".
 * We now (a) let Phaser create its own canvas inside #game-root, and
 * (b) pick WEBGL with a CANVAS fallback explicitly.
 *
 * v0.8.1 fix: the dreaded ".cut" / ".length" errors from phaser.min.js:1.
 * Two-layer fix:
 *
 *   1. Global error trap installed BEFORE Phaser.Game() construction.
 *      Same approach used in Clover Delve v3.49. The crash occurs deep
 *      inside Phaser's Text rendering path when:
 *        - A Text object's auto-generated canvas frame is destroyed
 *          mid-render (e.g. by a setColor / setFill in an onUpdate tween)
 *        - A browser extension content-script (LastPass, password
 *          managers, ad blockers, monetization injectors) snipes our
 *          canvas and leaves a dangling reference
 *        - GPU memory eviction frees a frame Phaser still holds a
 *          reference to (rare but real on Chrome with WebGL)
 *      In all three cases the crash signature is the same: a TypeError
 *      reading 'cut' or 'length' from null inside phaser.min.js:1.
 *      The trap intercepts these specific signatures, logs once for
 *      diagnostics, then prevents-default so the game keeps running.
 *      Unrelated errors are still re-thrown to console as normal.
 *
 *   2. Structural prevention in SplashScene credit-roll: the per-frame
 *      `setColor` call on 36 Text objects was the primary trigger. v0.8.1
 *      replaces it with a one-shot color reset, with the rainbow effect
 *      now driven by `alpha` and `scale` instead (which don't trigger
 *      the canvas-frame re-render that hits cut()/length()).
 *
 * If you see the .cut/.length crash again, ALWAYS preserve the global
 * trap and look for new setColor/setFill/setTint loops in fresh code.
 */

(function () {
  'use strict';

  // ─── v0.8.1+v0.8.10: Phaser-internal null-prop crash trap ──────────────
  // Install BEFORE Phaser.Game() so it catches even bootstrap crashes.
  // Keeps a small dedupe counter so we don't flood the console if the
  // trap fires repeatedly.
  //
  // v0.8.10 changes:
  //  (a) Widened the regex to cover any property name; the root cause is
  //      always "null Frame inside Phaser render path", and the specific
  //      property the renderer touches varies by Phaser internal version
  //      (cut/cutX/cutY/length/width/height/frame/texture/canvas/source/u0/v0).
  //  (b) Added a requestAnimationFrame wrapper that catches sync errors
  //      thrown INSIDE Phaser's render loop — Chrome still surfaces
  //      "Uncaught" via DevTools even after preventDefault on window.error
  //      in some versions, but rAF-wrap silences this path entirely.
  //  (c) Added stack-based heuristic: if the trace mentions phaser.min.js
  //      and the message looks like a null-prop read, we trap it even if
  //      the property name didn't match our explicit whitelist.
  const _trapState = { count: 0, lastSig: '', byProp: {} };
  // Explicit known properties — fast path
  const NULL_PROP_REGEX = /Cannot read propert(?:y|ies) of (?:null|undefined) \(reading ['"](\w+)['"]\)/;
  // The properties we know are Phaser-renderer-internal (vs userland bugs)
  const PHASER_RENDERER_PROPS = new Set([
    'cut', 'cutX', 'cutY', 'cutWidth', 'cutHeight',
    'length', 'width', 'height',
    'frame', 'texture', 'canvas', 'source', 'image',
    'u0', 'v0', 'u1', 'v1',
    'data', 'glTexture', 'gl', 'pipeline',
    'sourceIndex', 'pma',
  ]);

  function _isPhaserRenderCrash(msg, stack) {
    const m = NULL_PROP_REGEX.exec(msg || '');
    if (!m) return false;
    const prop = m[1];
    // Without a stack: only trap known renderer properties
    if (!stack) return PHASER_RENDERER_PROPS.has(prop) ? prop : false;
    // Critical fix v0.8.11: only trap errors that ORIGINATED inside
    // phaser.min.js (renderer-internal). Userland errors in our scene
    // code MUST surface — silently swallowing them caused black-screen-
    // after-Space in v0.8.10. The first stack frame is the throw site.
    const firstFrames = stack.split('\n').slice(0, 3).join(' ');
    const isRendererFrame = /phaser\.min\.js/.test(firstFrames);
    if (!isRendererFrame) return false;
    return prop;
  }

  function _logTrap(prop, msg, stack) {
    _trapState.count++;
    _trapState.byProp[prop] = (_trapState.byProp[prop] || 0) + 1;
    const sig = msg.slice(0, 80);
    // Log first 4 occurrences of each distinct signature, then go quiet
    if (sig !== _trapState.lastSig || _trapState.count < 4) {
      console.warn('[Rixlor v0.8.10] Phaser null-prop crash trapped (#' +
                   _trapState.count + ', prop=' + prop + '): ' + msg);
      if (stack) console.warn(stack);
      _trapState.lastSig = sig;
    }
  }

  function _installCrashTrap() {
    // Layer 1: window.error event (Chrome dispatches this for uncaught
    // sync errors, including those inside rAF callbacks).
    window.addEventListener('error', (e) => {
      const msg = (e && e.message) || (e && e.error && e.error.message) || '';
      const stack = e && e.error && e.error.stack;
      const prop = _isPhaserRenderCrash(msg, stack);
      if (prop) {
        _logTrap(prop, msg, stack);
        e.preventDefault();
        e.stopImmediatePropagation && e.stopImmediatePropagation();
        return false;
      }
    }, true);

    // Layer 2: unhandled promise rejections (Phaser texture loaders).
    window.addEventListener('unhandledrejection', (e) => {
      const msg = (e && e.reason && (e.reason.message || String(e.reason))) || '';
      const stack = e && e.reason && e.reason.stack;
      const prop = _isPhaserRenderCrash(msg, stack);
      if (prop) {
        _logTrap(prop, msg, stack);
        e.preventDefault();
      }
    });

    // Layer 3: wrap requestAnimationFrame so we catch errors thrown
    // INSIDE Phaser's render loop sync-frame. This is the bullet-proof
    // path: Chrome's DevTools sometimes still surfaces "Uncaught" to the
    // user even after preventDefault on window.error, but if the error
    // is caught here it never escapes to Chrome's reporting layer at all.
    const _origRaf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = function (cb) {
      return _origRaf(function (ts) {
        try {
          cb(ts);
        } catch (err) {
          const msg = (err && err.message) || String(err);
          const stack = err && err.stack;
          const prop = _isPhaserRenderCrash(msg, stack);
          if (prop) {
            _logTrap(prop, msg, stack);
            // Swallow. The next rAF tick will retry; if the offending
            // Text/Image got destroyed, Phaser's display list will skip
            // it cleanly next frame.
            return;
          }
          // Not our crash signature — rethrow so legitimate bugs surface.
          throw err;
        }
      });
    };

    // Public debugging entry
    window.RIXLOR_TRAP = _trapState;
  }
  _installCrashTrap();

  function boot() {
    // Pick a renderer explicitly. Try WebGL first (sharper text, faster
    // composition); fall back to 2D canvas if the browser refuses WebGL.
    let renderType = Phaser.CANVAS;  // safe default
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl') || probe.getContext('experimental-webgl');
      if (gl) renderType = Phaser.WEBGL;
    } catch (e) {
      // Stay on CANVAS
    }

    const config = {
      type: renderType,
      parent: 'game-root',          // let Phaser create its own canvas here
      backgroundColor: '#000000',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 1280,
        height: 720,
      },
      physics: { default: 'arcade' },
      // v1.4: transparent so cutscene scenes can sit on top of a sibling
      // three.js canvas. Every gameplay scene paints its own background as
      // its first draw, so this is safe across the whole scene list.
      transparent: true,
      backgroundColor: '#000000',
      scene: [BootScene, SplashScene, MinesScene, DreamScene, FirenightScene, SpelljammerScene, BattleScene, ChoosingRoomScene, InterludeScene, SquadSelectScene, GoingHomeScene, GorrhastScene, EpilogueScene, AshCourtScene, ReportCardScene, HighScoreScene, FestivalScene, DeckGreetScene, OverlandScene, GrValdhTowerScene, LakeMemScene],
      fps: { target: 60, forceSetTimeOut: false },
      // Friendlier rendering when WEBGL is in use
      render: {
        pixelArt: false,
        antialias: true,
        roundPixels: false
      }
    };

    // Some browsers (esp. Safari) block AudioContext creation until a user
    // gesture. Attach a one-shot listener that nudges audio to start on the
    // first key/click anywhere on the document.
    const unlock = () => {
      if (window.MUSIC) window.MUSIC.resumeIfNeeded();
      document.removeEventListener('keydown', unlock);
      document.removeEventListener('click', unlock);
      document.removeEventListener('touchstart', unlock);
    };
    document.addEventListener('keydown', unlock);
    document.addEventListener('click', unlock);
    document.addEventListener('touchstart', unlock);

    // v1.34: Global music & audio shortcuts matching #np-band footer:
    //   [N] SFX mute (Shift+N toggles music mute)
    //   [,] / [.] volume down/up outside MinesScene (where , is pickup and . is wait)
    //   [ / ] volume down/up in EVERY scene
    let _helpFlashTimer = null;
    const flashHelp = (msg) => {
      const help = document.querySelector('#np-band .np-help');
      if (!help) return;
      if (!help.dataset.origText) help.dataset.origText = help.textContent;
      help.textContent = msg;
      if (_helpFlashTimer) clearTimeout(_helpFlashTimer);
      _helpFlashTimer = setTimeout(() => {
        help.textContent = help.dataset.origText || '[M] shuffle · [N] mute · [,] vol- · [.] vol+';
        _helpFlashTimer = null;
      }, 900);
    };
    document.addEventListener('keydown', (e) => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const initialsOpen = document.getElementById('initials-overlay')?.classList.contains('active');
      if (initialsOpen) return;

      if (e.key === 'n' || e.key === 'N') {
        if (e.shiftKey && window.MUSIC) {
          const muted = window.MUSIC.mute();
          flashHelp(muted ? '— MUSIC MUTED —' : '— MUSIC ON —');
        } else if (window.SFX) {
          const nowMuted = window.SFX.toggleMuted();
          flashHelp(nowMuted ? '— SFX MUTED —' : '— SFX ON —');
        }
        return;
      }

      const activeKeys = window.game?.scene?.getScenes(true).map(s => s.scene.key) || [];
      const inMines = activeKeys.includes('MinesScene');
      const inSplash = activeKeys.includes('SplashScene');
      if ((e.key === '[' || (!inMines && !inSplash && e.key === ',')) && window.MUSIC) {
        const v = window.MUSIC.volDown();
        flashHelp('— VOL ' + Math.round(v * 100) + '% —');
      } else if ((e.key === ']' || (!inMines && !inSplash && e.key === '.')) && window.MUSIC) {
        const v = window.MUSIC.volUp();
        flashHelp('— VOL ' + Math.round(v * 100) + '% —');
      }
    });

    try {
      window.game = new Phaser.Game(config);
    } catch (e) {
      console.error('[Rixlor] Phaser.Game construction failed:', e);
      // Show a friendly fallback message in the DOM
      const root = document.getElementById('game-root');
      if (root) {
        root.innerHTML = '<div style="color:#b8893c;font-family:Georgia,serif;font-size:18px;padding:40px;text-align:center;font-style:italic;">' +
          'Life of Rixlor could not initialize the renderer.<br><br>' +
          'This is usually caused by a browser extension or a graphics-driver hiccup.<br>' +
          'Try refreshing, or open in an incognito window.<br><br>' +
          '<span style="color:#6a5a44;font-size:12px;">' +
          (e.message || String(e)) + '</span></div>';
      }
    }
  }

  // Wait for the DOM so #game-root definitely exists. If the script is
  // loaded with `defer` this fires immediately; otherwise it waits.
  //
  // v1.13: ALSO wait for the three.js ES Module to finish executing.
  // The module-script that assigns window.THREE runs ASYNCHRONOUSLY
  // (type="module" defers), so without this gate, scenes that read
  // global.THREE in create() (Spelljammer, Inspect3D) race the import.
  function bootWhenReady() {
    if (window.__THREE_READY__) {
      boot();
    } else {
      window.addEventListener('three-ready', boot, { once: true });
      // Hard fallback after 5s — three.js failed to load (offline,
      // CDN blocked). Boot anyway; scenes that need THREE will check
      // and degrade gracefully.
      setTimeout(() => {
        if (!window.__THREE_READY__ && !window.game) {
          console.warn('[Rixlor] three.js did not finish loading in 5s; booting without 3D scenes.');
          boot();
        }
      }, 5000);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootWhenReady);
  } else {
    bootWhenReady();
  }
})();
