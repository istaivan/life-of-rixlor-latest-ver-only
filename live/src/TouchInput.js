/* TouchInput.js — Life of Rixlor v0.8.7
 *
 * Mobile-friendly touch affordances. Floats a small button cluster at the
 * bottom-right of the canvas when touch is detected. Each button dispatches
 * a synthetic keydown event so existing keyboard handlers in every scene
 * just keep working — no per-scene plumbing required.
 *
 * Buttons (kept minimal; the game already uses a small key vocabulary):
 *   [Space] advance / confirm           (works in splash, intro, battle-end)
 *   [E]     end turn                    (battle scenes)
 *   [Esc]   back / exit to splash       (universal escape hatch)
 *   [M]     music shuffle               (works everywhere MUSIC is active)
 *   [N]     SFX mute toggle             (paired with M)
 *
 * Visibility logic:
 *   - On any 'touchstart' event anywhere on the document, the overlay shows.
 *   - On a keyboard 'keydown' (real keyboard, not synthetic), it hides again.
 *   - This makes it adaptive: hybrid devices get appropriate UI.
 *
 * Styling:
 *   - Semi-transparent dark backgrounds matching the game's tonality
 *   - Press Start 2P font (already loaded by Phaser config)
 *   - z-index above the Phaser canvas (which itself is z 0)
 */
(function () {
  'use strict';

  const BUTTONS = [
    { label: 'SPACE', key: ' ', code: 'Space', keyCode: 32, hint: 'advance' },
    { label: 'E',     key: 'e', code: 'KeyE',  keyCode: 69, hint: 'end turn' },
    { label: 'ESC',   key: 'Escape', code: 'Escape', keyCode: 27, hint: 'back' },
    { label: 'M',     key: 'm', code: 'KeyM',  keyCode: 77, hint: 'music' },
    { label: 'N',     key: 'n', code: 'KeyN',  keyCode: 78, hint: 'sfx mute' },
  ];

  let host = null;
  let visible = false;
  let isSyntheticEvent = false;

  function createHost() {
    if (host) return host;
    host = document.createElement('div');
    host.id = 'rixlor-touch-overlay';
    host.style.cssText = [
      'position:fixed',
      'right:8px',
      'bottom:8px',
      'display:none',
      'flex-direction:row',
      'gap:6px',
      'z-index:99999',
      'pointer-events:none',
      'font-family:"Press Start 2P", monospace',
      'user-select:none',
      '-webkit-user-select:none',
      '-webkit-tap-highlight-color:transparent',
    ].join(';');

    for (const b of BUTTONS) {
      const btn = document.createElement('button');
      btn.textContent = b.label;
      btn.title = b.hint;
      btn.style.cssText = [
        'pointer-events:auto',
        'background:rgba(20,18,14,0.78)',
        'color:#d8c9a7',
        'border:1px solid #6a5a3a',
        'border-radius:4px',
        'padding:10px 12px',
        'font-family:inherit',
        'font-size:11px',
        'cursor:pointer',
        'min-width:48px',
        'min-height:44px',
        'touch-action:manipulation',
      ].join(';');
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        btn.style.background = 'rgba(60,48,30,0.85)';
        dispatchKey(b);
      }, { passive: false });
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        btn.style.background = 'rgba(20,18,14,0.78)';
      }, { passive: false });
      btn.addEventListener('click', (e) => {
        // Click handler kept for hybrid devices that use mouse on touchscreen
        e.preventDefault();
        dispatchKey(b);
      });
      host.appendChild(btn);
    }
    document.body.appendChild(host);
    return host;
  }

  function dispatchKey(b) {
    isSyntheticEvent = true;
    try {
      const ev = new KeyboardEvent('keydown', {
        key: b.key,
        code: b.code,
        keyCode: b.keyCode,
        which: b.keyCode,
        bubbles: true,
        cancelable: true,
      });
      document.dispatchEvent(ev);
      // Phaser listens on its own canvas in some setups, dispatch there too
      const canvas = document.querySelector('canvas');
      if (canvas) canvas.dispatchEvent(ev);
    } catch (e) {
      console.warn('TouchInput: synthetic keydown failed:', e);
    }
    setTimeout(() => { isSyntheticEvent = false; }, 50);
  }

  function show() {
    if (!host) createHost();
    if (!visible) {
      host.style.display = 'flex';
      visible = true;
    }
  }

  function hide() {
    if (host && visible) {
      host.style.display = 'none';
      visible = false;
    }
  }

  // Detect touch usage. We DON'T auto-show on hasTouch, because many laptops
  // report touch capability but the user is on a keyboard. We show on
  // *actual* touchstart events, and hide on real (non-synthetic) keydown.
  document.addEventListener('touchstart', () => { show(); }, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (isSyntheticEvent) return;
    // Real key press — assume user has a physical keyboard.
    hide();
  }, true);

  // If the document loads on a known-mobile UA, eagerly show. (Catches the
  // initial-load case before any touch.)
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) {
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      show();
    } else {
      document.addEventListener('DOMContentLoaded', show);
    }
  }

  // Expose for debugging / programmatic toggle
  window.RIXLOR_TOUCH = { show, hide, dispatchKey };
})();
