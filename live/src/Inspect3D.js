/* Inspect3D.js — Life of Rixlor v1.3
 *
 * A small three.js overlay that pops up a rotating 3D model of a Mines
 * inventory item next to the existing 2D examine panel. This is the
 * "clever roguelike/3D mesh" — the Mines is still a CP437 grid; pressing
 * V on an item adds a separate small 3D widget that renders a procedural
 * model from the same primitive library as the cinematic ships. The 2D
 * inventory and the 3D inspector cohabit the screen; neither replaces the
 * other.
 *
 * Each item kind maps to a small builder. Unknown kinds get a cube.
 */
(function (global) {
  'use strict';

  // Builder helpers ────────────────────────────────────────────────────────
  function _mat(color, emissive, metalness, roughness) {
    return new global.THREE.MeshStandardMaterial({
      color, emissive: emissive || 0x000000,
      emissiveIntensity: emissive ? 0.5 : 0,
      metalness: metalness !== undefined ? metalness : 0.6,
      roughness: roughness !== undefined ? roughness : 0.45
    });
  }

  const BUILDERS = {
    weapon: (T) => {
      const g = new T.Group();
      // blade
      const blade = new T.Mesh(new T.BoxGeometry(0.2, 2.0, 0.05), _mat(0xc8c8d0, 0x000000, 0.95, 0.25));
      blade.position.y = 0.6; g.add(blade);
      // crossguard
      const guard = new T.Mesh(new T.BoxGeometry(0.9, 0.12, 0.18), _mat(0xa68034, 0x000000, 0.8, 0.4));
      guard.position.y = -0.42; g.add(guard);
      // grip
      const grip = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 0.7, 8), _mat(0x4a2818, 0x000000, 0.4, 0.7));
      grip.position.y = -0.85; g.add(grip);
      // pommel
      const pommel = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), _mat(0xa68034, 0x000000, 0.8, 0.4));
      pommel.position.y = -1.25; g.add(pommel);
      return g;
    },
    armor: (T) => {
      const g = new T.Group();
      // chest panel
      const chest = new T.Mesh(new T.BoxGeometry(1.5, 1.8, 0.5), _mat(0x6a6a78, 0x000000, 0.85, 0.35));
      g.add(chest);
      // pauldrons
      [-1, 1].forEach(s => {
        const p = new T.Mesh(new T.SphereGeometry(0.5, 12, 8, 0, Math.PI*2, 0, Math.PI/2), _mat(0x8a8a98, 0x000000, 0.85, 0.35));
        p.position.set(s * 0.95, 0.7, 0); g.add(p);
      });
      // rivets
      for (let i = -1; i <= 1; i += 1) {
        const r = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), _mat(0xa6843a, 0x000000, 0.95, 0.3));
        r.position.set(i * 0.55, -0.6, 0.27); g.add(r);
      }
      return g;
    },
    food: (T) => {
      const g = new T.Group();
      const loaf = new T.Mesh(new T.SphereGeometry(0.9, 16, 12), _mat(0xb88a4a, 0x000000, 0.0, 0.85));
      loaf.scale.set(1.3, 0.7, 0.8); g.add(loaf);
      // a tiny scoring line on top
      const score = new T.Mesh(new T.BoxGeometry(1.2, 0.04, 0.06), _mat(0x6a4828, 0x000000, 0.0, 0.9));
      score.position.y = 0.55; g.add(score);
      return g;
    },
    consumable: (T) => {           // potion
      const g = new T.Group();
      const flask = new T.Mesh(new T.SphereGeometry(0.7, 16, 12), _mat(0x444a5a, 0x000000, 0.2, 0.3));
      flask.scale.set(1.0, 1.3, 1.0); g.add(flask);
      const neck = new T.Mesh(new T.CylinderGeometry(0.18, 0.25, 0.45, 12), _mat(0x444a5a, 0x000000, 0.2, 0.3));
      neck.position.y = 0.85; g.add(neck);
      const cork = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 0.18, 12), _mat(0x6a4818, 0x000000, 0.0, 0.9));
      cork.position.y = 1.15; g.add(cork);
      const liquid = new T.Mesh(new T.SphereGeometry(0.6, 14, 10), _mat(0x9050a0, 0x9050a0, 0.0, 0.2));
      liquid.material.emissiveIntensity = 0.9;
      liquid.scale.set(1.0, 1.0, 1.0); g.add(liquid);
      return g;
    },
    scroll: (T) => {
      const g = new T.Group();
      const tube = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 2.0, 18), _mat(0xc8b88a, 0x000000, 0.0, 0.85));
      tube.rotation.z = Math.PI/2; g.add(tube);
      // wax seal
      const seal = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.06, 12), _mat(0x802020, 0x000000, 0.2, 0.5));
      seal.rotation.z = Math.PI/2; seal.position.set(0.5, 0.3, 0); g.add(seal);
      return g;
    },
    ring: (T) => {
      const g = new T.Group();
      const band = new T.Mesh(new T.TorusGeometry(0.7, 0.16, 12, 24), _mat(0xc8a040, 0x000000, 0.95, 0.2));
      g.add(band);
      const stone = new T.Mesh(new T.SphereGeometry(0.24, 14, 10), _mat(0x4060a0, 0x4060a0, 0.4, 0.2));
      stone.material.emissiveIntensity = 0.8;
      stone.position.y = 0.7; g.add(stone);
      return g;
    },
    wand: (T) => {
      const g = new T.Group();
      const shaft = new T.Mesh(new T.CylinderGeometry(0.08, 0.06, 2.2, 10), _mat(0x3a1a08, 0x000000, 0.2, 0.7));
      g.add(shaft);
      const tip = new T.Mesh(new T.SphereGeometry(0.18, 12, 10), _mat(0xffe080, 0xffe080, 0.2, 0.2));
      tip.material.emissiveIntensity = 1.4;
      tip.position.y = 1.15; g.add(tip);
      const grip = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.5, 10), _mat(0x6a3818, 0x000000, 0.6, 0.5));
      grip.position.y = -0.75; g.add(grip);
      return g;
    },
    torch: (T) => {
      const g = new T.Group();
      const handle = new T.Mesh(new T.CylinderGeometry(0.1, 0.12, 1.6, 10), _mat(0x4a2818, 0x000000, 0.3, 0.7));
      g.add(handle);
      const head = new T.Mesh(new T.CylinderGeometry(0.25, 0.18, 0.4, 10), _mat(0x3a1408, 0x000000, 0.4, 0.6));
      head.position.y = 0.95; g.add(head);
      const flame = new T.Mesh(new T.ConeGeometry(0.22, 0.7, 12), _mat(0x000000, 0xff7030, 0, 0.2));
      flame.material.emissiveIntensity = 2.2;
      flame.position.y = 1.5; g.add(flame);
      return g;
    },
    amulet: (T) => {
      const g = new T.Group();
      const chain = new T.Mesh(new T.TorusGeometry(0.7, 0.04, 8, 32), _mat(0x6a5a3a, 0x000000, 0.8, 0.3));
      chain.scale.set(1.0, 1.4, 1.0); g.add(chain);
      const charm = new T.Mesh(new T.BoxGeometry(0.5, 0.6, 0.15), _mat(0xa68034, 0x000000, 0.9, 0.3));
      charm.position.y = -0.7; g.add(charm);
      const gem = new T.Mesh(new T.SphereGeometry(0.14, 12, 10), _mat(0x40a060, 0x40a060, 0.1, 0.2));
      gem.material.emissiveIntensity = 1.1;
      gem.position.y = -0.7; gem.position.z = 0.08; g.add(gem);
      return g;
    },
    whetstone: (T) => {
      const g = new T.Group();
      const stone = new T.Mesh(new T.BoxGeometry(1.6, 0.4, 0.6), _mat(0x7a7a78, 0x000000, 0.0, 0.95));
      g.add(stone);
      // a faint engraving line
      const line = new T.Mesh(new T.BoxGeometry(1.2, 0.02, 0.04), _mat(0x3a3a3a, 0x000000, 0.0, 0.95));
      line.position.y = 0.22; g.add(line);
      return g;
    }
  };

  function buildItem(slot) {
    const T = global.THREE;
    const b = BUILDERS[slot] || ((TT) => {
      // Generic cube fallback
      return new TT.Mesh(new TT.BoxGeometry(1.4, 1.4, 1.4), _mat(0x808080, 0x000000, 0.4, 0.5));
    });
    return b(T);
  }

  // ── Inspector singleton ───────────────────────────────────────────────
  // Creates a small canvas+three.js scene that the host (MinesScene) can
  // .show(slot, name) / .hide(). One inspector across the whole game.
  let _state = null;

  function _ensure() {
    if (_state) return _state;
    if (!global.THREE) return null;
    const T = global.THREE;
    const canvas = document.createElement('canvas');
    const W = 240, H = 240;
    canvas.width = W; canvas.height = H;
    canvas.style.position = 'absolute';
    canvas.style.right = '12px';
    canvas.style.top = '64px';
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    canvas.style.zIndex = '5';
    canvas.style.pointerEvents = 'none';
    canvas.style.display = 'none';
    canvas.style.border = '1px solid #b8893c';
    canvas.style.borderRadius = '3px';
    canvas.style.background = 'rgba(8,6,4,0.75)';
    // Attach into the Phaser canvas's parent so it overlays the game.
    const host = document.querySelector('canvas[data-engine="Phaser 3.70.0"]')
              || document.querySelector('canvas');
    if (host && host.parentNode) host.parentNode.appendChild(canvas);
    else document.body.appendChild(canvas);

    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new T.Scene();
    scene.add(new T.AmbientLight(0xffffff, 0.5));
    const key = new T.DirectionalLight(0xffe6c0, 1.0);
    key.position.set(3, 4, 5); scene.add(key);
    const rim = new T.DirectionalLight(0x6080a0, 0.5);
    rim.position.set(-4, -2, 3); scene.add(rim);

    const camera = new T.PerspectiveCamera(36, W / H, 0.1, 50);
    camera.position.set(0, 1.0, 4.5);
    camera.lookAt(0, 0, 0);

    _state = { canvas, renderer, scene, camera, model: null, raf: 0, label: null };

    // Title label DOM
    const label = document.createElement('div');
    label.style.position = 'absolute';
    label.style.right = '12px';
    label.style.top = '46px';
    label.style.color = '#b8893c';
    label.style.fontFamily = '"Courier New", monospace';
    label.style.fontSize = '12px';
    label.style.fontStyle = 'italic';
    label.style.zIndex = '6';
    label.style.display = 'none';
    label.style.pointerEvents = 'none';
    label.textContent = '';
    if (host && host.parentNode) host.parentNode.appendChild(label);
    _state.label = label;
    return _state;
  }

  function show(slot, name) {
    const s = _ensure();
    if (!s) return;
    if (s.model) {
      s.scene.remove(s.model);
      s.model.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    s.model = buildItem(slot);
    s.scene.add(s.model);
    s.canvas.style.display = 'block';
    s.label.style.display = 'block';
    s.label.textContent = '✦  ' + (name || slot) + '  ✦';
    if (!s.raf) {
      const tick = () => {
        if (!s.canvas || s.canvas.style.display === 'none') { s.raf = 0; return; }
        if (s.model) s.model.rotation.y += 0.013;
        s.renderer.render(s.scene, s.camera);
        s.raf = requestAnimationFrame(tick);
      };
      s.raf = requestAnimationFrame(tick);
    }
  }

  function hide() {
    if (!_state) return;
    _state.canvas.style.display = 'none';
    _state.label.style.display = 'none';
  }

  global.Inspect3D = { show, hide };
})(window);
