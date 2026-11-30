/* ShipFactory.js — Life of Rixlor v1.3
 *
 * Procedural three.js meshes for the Spelljammer cinematic sequence:
 *   buildHammerForge()   — Rixlor's steampunk flagship (the ram-ship)
 *   buildEscort(variant) — armada escort variants (frigate / monitor / scout)
 *   buildLighter(idx)    — dirigible/balloon dropship for planetfall
 *
 * Every mesh is built from Three primitives in the style of the prior
 * istaivan games (Cask of Amontillado, Puddlefish Saga's Puddle-Zeppelin),
 * so no external models are loaded — keeps the itch zip small and the
 * delivery format unchanged.
 *
 * THREE is loaded from CDN; this module reads it off window.THREE.
 */
(function (global) {
  'use strict';

  function mat(color, emissive, metalness, roughness) {
    return new global.THREE.MeshStandardMaterial({
      color, emissive: emissive !== undefined ? emissive : 0x000000,
      emissiveIntensity: emissive ? 0.45 : 0,
      metalness: metalness !== undefined ? metalness : 0.7,
      roughness: roughness !== undefined ? roughness : 0.4
    });
  }

  // ───────────────────────────────────────────────────────────────────────
  // The Hammer-Forge — orcish steampunk flagship. Brass hull, iron ram,
  // forge-glow vents along the keel, a copper smokestack amidships and a
  // pair of side-mounted paddle-rotors. Roughly 20 units long.
  // v1.21.19 (#2): per-build hull variation. Scatters a randomized
  // number of small gun-turrets (with barrels) and occasional spars
  // along the hull's top (length axis = X, up = +Y), so every ship the
  // factory builds is rigged/armed a little differently — without
  // touching the core hull silhouette. Called at the end of each builder.
  function decorateHull(g, o) {
    const T = global.THREE;
    o = o || {};
    const L = o.length || 5, R = o.radius || 2.0;
    const col = (o.color != null) ? o.color : 0x8a7a4a;
    const mkMat = (c, m, ro) => new T.MeshStandardMaterial({
      color: c, metalness: (m == null ? 0.6 : m), roughness: (ro == null ? 0.5 : ro) });
    const lo = (o.min == null ? 2 : o.min), hi = (o.max == null ? 4 : o.max);
    const n = lo + Math.floor(Math.random() * (hi - lo + 1));
    const used = [];
    for (let i = 0; i < n; i++) {
      let xPos, tries = 0;
      do { xPos = (Math.random() * 2 - 1) * L * 0.8; tries++; }
      while (tries < 6 && used.some(u => Math.abs(u - xPos) < L * 0.22));
      used.push(xPos);
      const zSide = (Math.random() < 0.5 ? 1 : -1) * R * 0.35 * Math.random();
      const turret = new T.Mesh(new T.CylinderGeometry(R * 0.22, R * 0.26, R * 0.4, 10), mkMat(col, 0.6, 0.5));
      turret.position.set(xPos, R * 0.92, zSide);
      g.add(turret);
      const barrel = new T.Mesh(new T.CylinderGeometry(R * 0.05, R * 0.05, R * 0.6, 8), mkMat(0x3a3a3a, 0.7, 0.45));
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(xPos + R * 0.3, R * 1.02, zSide);
      g.add(barrel);
      if (Math.random() < 0.45) {
        const spar = new T.Mesh(new T.CylinderGeometry(R * 0.04, R * 0.04, R * 1.3, 6), mkMat(0x6a6a72, 0.5, 0.6));
        spar.position.set(xPos, R * 1.5, zSide);
        spar.rotation.z = (Math.random() * 0.4 - 0.2);
        g.add(spar);
      }
    }
  }

  function buildHammerForge() {
    const T = global.THREE;
    const g = new T.Group();
    g.name = 'HammerForge';

    // v1.20.13: HMS-Warrior-1860 intricacy mixed with spelljammer cues.
    // The flagship is now ~30 component groups deep:
    //   - main brass hull (cylinder + hemispheres, bow/stern caps)
    //   - dark armored belt amidships (HMS Warrior had a wrought-iron
    //     central armored citadel — replicated as a darker band)
    //   - 4 broadside cannon barrels per side protruding through gunports
    //   - paddle-box housings flanking the central rotors
    //   - central tall funnel with cap + soot ring
    //   - 3 masts with crossyards + furled sails + rigging
    //   - transom stern with stern gallery windows (4 lit windows)
    //   - bowsprit, anchor catted to the side
    //   - iron ram + forge-glow keel vents
    //   - rivet strips, signal-lamp masthead, side accent rails
    // Borrowed pattern: Flight-of-the-Flightless ShipModels factory's
    // "multi-part procedural with accent meshes + signal lights"
    // approach. No species/world content from that game is borrowed.
    // The gold-shiny finish the user named-as-preferred is preserved.
    const HULL = 0xa67c34;        // brass gold (preserved)
    const ARMOR = 0x4a3a1a;       // dark wrought-iron armored belt
    const DECK = 0xc89a4a;        // lighter brass deck planking
    const TRIM = 0x6a3818;        // darker bronze trim
    const IRON = 0x3a3a3a;        // gun barrels, ram

    // Main hull — three sections for taper.
    const hullMid = new T.Mesh(
      new T.CylinderGeometry(2.0, 2.0, 12, 18),
      mat(HULL, 0x000000, 0.88, 0.32)
    );
    hullMid.rotation.z = Math.PI / 2;
    g.add(hullMid);
    const hullBow = new T.Mesh(
      new T.SphereGeometry(2.0, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(HULL, 0x000000, 0.88, 0.32)
    );
    hullBow.position.x = 6;
    hullBow.rotation.z = -Math.PI / 2;
    g.add(hullBow);
    const hullStern = new T.Mesh(
      new T.SphereGeometry(2.0, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(HULL, 0x000000, 0.88, 0.32)
    );
    hullStern.position.x = -6;
    hullStern.rotation.z = Math.PI / 2;
    g.add(hullStern);

    // v1.20.13: HMS Warrior armored belt — a darker iron band amidships.
    // The historical Warrior had a 4.5-inch wrought-iron belt covering
    // her central citadel. Here it's a slightly-larger cylinder section
    // in dark iron sitting just over the brass.
    const beltSegments = [
      { x: -3.0, len: 6.0 }                  // central citadel
    ];
    for (const seg of beltSegments) {
      const belt = new T.Mesh(
        new T.CylinderGeometry(2.08, 2.08, seg.len, 18, 1, true),
        mat(ARMOR, 0x000000, 0.82, 0.55)
      );
      belt.rotation.z = Math.PI / 2;
      belt.position.x = seg.x + seg.len / 2;
      g.add(belt);
    }

    // v1.20.13: GUNPORTS + cannon barrels. Four per side. Gunport is a
    // dark square recess; barrel pokes out beyond it.
    for (let s = -1; s <= 1; s += 2) {
      for (let i = -3; i <= 3; i += 2) {
        // Gunport plate (slightly recessed effect via dark plate)
        const port = new T.Mesh(
          new T.BoxGeometry(0.7, 0.7, 0.05),
          mat(0x1a1a1a, 0x000000, 0.4, 0.7)
        );
        port.position.set(i, 0.1, s * 2.06);
        port.rotation.y = s > 0 ? 0 : Math.PI;
        g.add(port);
        // Cannon barrel
        const barrel = new T.Mesh(
          new T.CylinderGeometry(0.16, 0.18, 1.2, 8),
          mat(IRON, 0x000000, 0.92, 0.4)
        );
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(i, 0.1, s * 2.6);
        g.add(barrel);
        // Muzzle ring
        const ring = new T.Mesh(
          new T.TorusGeometry(0.18, 0.04, 6, 12),
          mat(TRIM, 0x000000, 0.85, 0.45)
        );
        ring.rotation.y = Math.PI / 2;
        ring.position.set(i, 0.1, s * 3.18);
        g.add(ring);
      }
    }

    // Iron ram spike
    const ram = new T.Mesh(
      new T.ConeGeometry(0.95, 4.8, 10),
      mat(IRON, 0x000000, 0.92, 0.42)
    );
    ram.rotation.z = -Math.PI / 2;
    ram.position.x = 9.2;
    g.add(ram);
    // Ram reinforcement bands (3 brass rings around the ram base)
    for (let k = 0; k < 3; k++) {
      const band = new T.Mesh(
        new T.TorusGeometry(0.92, 0.08, 6, 16),
        mat(TRIM, 0x000000, 0.85, 0.4)
      );
      band.rotation.y = Math.PI / 2;
      band.position.x = 7.4 + k * 0.6;
      g.add(band);
    }

    // v1.20.13: BOWSPRIT — long pole forward beyond the bow.
    const bowsprit = new T.Mesh(
      new T.CylinderGeometry(0.12, 0.14, 3.5, 8),
      mat(TRIM, 0x000000, 0.6, 0.6)
    );
    bowsprit.rotation.z = Math.PI / 2;
    bowsprit.position.set(8.5, 1.5, 0);
    bowsprit.rotation.x = 0.1;
    g.add(bowsprit);
    // Spritsail yard (cross piece on the bowsprit)
    const spritYard = new T.Mesh(
      new T.CylinderGeometry(0.08, 0.08, 2.4, 6),
      mat(TRIM, 0x000000, 0.6, 0.6)
    );
    spritYard.position.set(9.5, 1.4, 0);
    g.add(spritYard);

    // v1.20.13: ANCHOR catted to the starboard bow.
    const anchorShank = new T.Mesh(
      new T.CylinderGeometry(0.08, 0.08, 1.6, 6),
      mat(IRON, 0x000000, 0.9, 0.45)
    );
    anchorShank.position.set(6.8, -0.5, 2.0);
    g.add(anchorShank);
    const anchorCrown = new T.Mesh(
      new T.CylinderGeometry(0.1, 0.1, 0.9, 6),
      mat(IRON, 0x000000, 0.9, 0.45)
    );
    anchorCrown.rotation.z = Math.PI / 2;
    anchorCrown.position.set(6.8, -1.3, 2.0);
    g.add(anchorCrown);
    // Anchor flukes (the curved hooks)
    [-0.4, 0.4].forEach(dz => {
      const fluke = new T.Mesh(
        new T.ConeGeometry(0.18, 0.5, 6),
        mat(IRON, 0x000000, 0.9, 0.45)
      );
      fluke.rotation.z = Math.PI / 2 + (dz > 0 ? -0.4 : 0.4);
      fluke.position.set(6.8 - 0.1 * Math.sign(dz), -1.55, 2.0 + dz);
      g.add(fluke);
    });

    // Forge-glow keel vents (preserved)
    for (let s = -1; s <= 1; s += 2) {
      for (let i = -2; i <= 2; i++) {
        if (i === 0) continue;
        const vent = new T.Mesh(
          new T.BoxGeometry(0.8, 0.3, 0.4),
          mat(0x2a1a0a, 0xe87030, 0.4, 0.6)
        );
        vent.position.set(i * 1.7, -1.4, s * 1.4);
        vent.material.emissiveIntensity = 1.2;
        g.add(vent);
      }
    }

    // v1.20.13: TALL CENTRAL FUNNEL (HMS Warrior single-screw + steam).
    // Taller and more substantial than the prior smokestack.
    const funnel = new T.Mesh(
      new T.CylinderGeometry(0.65, 0.78, 4.0, 14),
      mat(0xb87a4a, 0x000000, 0.72, 0.48)
    );
    funnel.position.set(-1, 3.4, 0);
    g.add(funnel);
    // Funnel cap with rim
    const funnelCap = new T.Mesh(
      new T.CylinderGeometry(0.9, 0.65, 0.4, 14),
      mat(TRIM, 0x000000, 0.6, 0.55)
    );
    funnelCap.position.set(-1, 5.45, 0);
    g.add(funnelCap);
    // Soot ring just below the cap
    const soot = new T.Mesh(
      new T.CylinderGeometry(0.7, 0.7, 0.3, 14),
      mat(0x1a1410, 0x000000, 0.5, 0.8)
    );
    soot.position.set(-1, 5.0, 0);
    g.add(soot);
    // Stay ropes from funnel top to deck (4)
    const stayAnchors = [[1.0, 0.3, 1.4], [1.0, 0.3, -1.4],
                         [-3.0, 0.3, 1.4], [-3.0, 0.3, -1.4]];
    for (const a of stayAnchors) {
      const stay = new T.Mesh(
        new T.CylinderGeometry(0.03, 0.03,
          Math.hypot(a[0] - (-1), a[1] - 5.0, a[2]), 4),
        mat(0x2a2018, 0x000000, 0.4, 0.7)
      );
      // Align the cylinder between the two endpoints
      stay.position.set(((-1) + a[0]) / 2, (5.0 + a[1]) / 2, ((0) + a[2]) / 2);
      stay.lookAt(new T.Vector3(a[0], a[1], a[2]));
      stay.rotateX(Math.PI / 2);
      g.add(stay);
    }

    // v1.20.13: PADDLE BOXES — circular housings flanking the rotors.
    // (HMS Warrior was screw-driven, but the spelljammer-paddle motif
    // we already have benefits from a proper housing.)
    const rotors = [];
    for (let s = -1; s <= 1; s += 2) {
      // Paddle box housing
      const box = new T.Mesh(
        new T.CylinderGeometry(1.6, 1.6, 0.7, 18),
        mat(HULL, 0x000000, 0.82, 0.4)
      );
      box.rotation.x = Math.PI / 2;
      box.position.set(-3, 0, s * 2.8);
      g.add(box);
      // Housing trim
      const boxTrim = new T.Mesh(
        new T.TorusGeometry(1.6, 0.08, 6, 22),
        mat(TRIM, 0x000000, 0.7, 0.45)
      );
      boxTrim.rotation.y = Math.PI / 2;
      boxTrim.position.set(-3, 0, s * 2.8);
      g.add(boxTrim);

      // The rotating paddle wheel (preserved, but slightly inside the box)
      const rotor = new T.Group();
      const hub = new T.Mesh(
        new T.CylinderGeometry(0.4, 0.4, 0.5, 10),
        mat(TRIM, 0x000000, 0.8, 0.4)
      );
      hub.rotation.x = Math.PI / 2;
      rotor.add(hub);
      for (let b = 0; b < 8; b++) {
        const blade = new T.Mesh(
          new T.BoxGeometry(0.15, 2.2, 0.4),
          mat(0x4a2a14, 0x000000, 0.7, 0.5)
        );
        blade.position.y = 1.0;
        const bg = new T.Group();
        bg.rotation.z = (b / 8) * Math.PI * 2;
        bg.add(blade);
        rotor.add(bg);
      }
      rotor.position.set(-3, 0, s * 2.85);
      g.add(rotor);
      rotors.push(rotor);
    }
    g.userData.rotors = rotors;

    // v1.20.13: TRANSOM STERN with stern gallery (4 lit windows).
    const transom = new T.Mesh(
      new T.BoxGeometry(0.4, 2.4, 3.6),
      mat(TRIM, 0x000000, 0.7, 0.5)
    );
    transom.position.set(-7.2, 0.3, 0);
    g.add(transom);
    // 4 lit gallery windows
    for (let w = 0; w < 4; w++) {
      const win = new T.Mesh(
        new T.BoxGeometry(0.15, 0.5, 0.55),
        mat(0xfff0c8, 0xfff0c8, 0, 0.2)
      );
      win.material.emissiveIntensity = 1.4;
      win.position.set(-7.4, 0.4, -1.3 + w * 0.85);
      g.add(win);
    }

    // 3 masts. Fore + main + mizzen. Each with crossyards.
    const mastDefs = [
      { x:  4.5, h: 6.0 },   // fore
      { x:  0.5, h: 6.8 },   // main (tallest)
      { x: -4.5, h: 5.4 }    // mizzen
    ];
    for (const md of mastDefs) {
      const mast = new T.Mesh(
        new T.CylinderGeometry(0.12, 0.16, md.h, 8),
        mat(TRIM, 0x000000, 0.55, 0.6)
      );
      mast.position.set(md.x, md.h / 2 + 1.0, 0);
      g.add(mast);
      // Lower yard
      const lowerYard = new T.Mesh(
        new T.CylinderGeometry(0.08, 0.08, 4.4, 6),
        mat(TRIM, 0x000000, 0.55, 0.6)
      );
      lowerYard.position.set(md.x, md.h * 0.45 + 1.0, 0);
      g.add(lowerYard);
      // Upper yard
      const upperYard = new T.Mesh(
        new T.CylinderGeometry(0.07, 0.07, 3.2, 6),
        mat(TRIM, 0x000000, 0.55, 0.6)
      );
      upperYard.position.set(md.x, md.h * 0.75 + 1.0, 0);
      g.add(upperYard);
      // Furled sail on lower yard (small box, suggestion-of-canvas)
      const sail = new T.Mesh(
        new T.BoxGeometry(0.3, 0.3, 4.2),
        mat(0xd0c498, 0x000000, 0.3, 0.85)
      );
      sail.position.set(md.x, md.h * 0.45 + 1.0, 0);
      g.add(sail);
      // Crow's nest (only main mast)
      if (md.x === 0.5) {
        const nest = new T.Mesh(
          new T.CylinderGeometry(0.45, 0.4, 0.4, 10),
          mat(TRIM, 0x000000, 0.6, 0.6)
        );
        nest.position.set(md.x, md.h * 0.65 + 1.0, 0);
        g.add(nest);
      }
    }

    // Signal lamp at the masthead (main mast)
    const lamp = new T.Mesh(
      new T.SphereGeometry(0.35, 10, 8),
      mat(0xfff0c8, 0xfff0c8, 0, 0.2)
    );
    lamp.material.emissiveIntensity = 2.4;
    lamp.position.set(0.5, 7.4, 0);
    g.add(lamp);
    const lampLight = new T.PointLight(0xfff0c8, 2, 18);
    lampLight.position.copy(lamp.position);
    g.add(lampLight);
    g.userData.lamp = lamp;

    // v1.20.13: side accent rails (light gold pinstripe running fore-aft)
    for (let s = -1; s <= 1; s += 2) {
      const rail = new T.Mesh(
        new T.BoxGeometry(12.5, 0.08, 0.04),
        mat(DECK, 0x000000, 0.8, 0.4)
      );
      rail.position.set(0, 0.95, s * 2.05);
      g.add(rail);
    }

    // Hull rivet detail (preserved + denser)
    for (let s = -1; s <= 1; s += 2) {
      for (let i = -5; i <= 5; i++) {
        const rivet = new T.Mesh(
          new T.SphereGeometry(0.06, 6, 6),
          mat(TRIM, 0x000000, 0.9, 0.4)
        );
        rivet.position.set(i, -0.6, s * 2.05);
        g.add(rivet);
      }
    }

    // v1.20.15: UNFURLED MAIN-MAST SAIL — large rectangular canvas
    // that catches the void-wind. Animated in SpelljammerScene via
    // userData.sail; the scene wobbles it back and forth slightly.
    const mainSail = new T.Mesh(
      new T.PlaneGeometry(4.6, 3.8),
      new T.MeshStandardMaterial({
        color: 0xe0d4a8, roughness: 0.95, metalness: 0.0,
        emissive: 0x201808, emissiveIntensity: 0.06,
        side: T.DoubleSide, transparent: true, opacity: 0.92
      })
    );
    // Position above the main mast (x=0.5, height ~6.8)
    mainSail.position.set(0.5, 4.5, 0);
    mainSail.rotation.y = 0;     // facing fore (camera direction)
    g.add(mainSail);
    g.userData.mainSail = mainSail;
    // The Digal Clan banner at the bottom of the sail — small darker
    // square with a hammer-and-anchor emblem (just a darker rect for
    // recognizability at distance).
    const banner = new T.Mesh(
      new T.PlaneGeometry(0.8, 0.6),
      new T.MeshStandardMaterial({
        color: 0xa67c34, roughness: 0.8, metalness: 0.0,
        emissive: 0x402810, emissiveIntensity: 0.4,
        side: T.DoubleSide
      })
    );
    banner.position.set(0.5, 3.0, 0.01);   // slightly in front of the sail
    g.add(banner);
    g.userData.banner = banner;

    // v1.20.15: CREW SILHOUETTES pacing the deck — 6 small box-figures
    // at varied positions. Each has a startX (their patrol center) and
    // animated by SpelljammerScene which wobbles their X over time.
    const crew = [];
    const crewPositions = [
      { x: 3.5, z:  1.2 },
      { x: 3.5, z: -1.2 },
      { x: 1.0, z:  1.4 },
      { x: 1.0, z: -1.4 },
      { x: -2.0, z:  1.0 },
      { x: -2.0, z: -1.0 },
      { x: -4.5, z:  0.8 },
      { x: -4.5, z: -0.8 }
    ];
    for (let i = 0; i < crewPositions.length; i++) {
      const cp = crewPositions[i];
      const fig = new T.Mesh(
        new T.BoxGeometry(0.14, 0.42, 0.18),
        mat(0x1a1410, 0x000000, 0.4, 0.7)
      );
      fig.position.set(cp.x, 1.2, cp.z);
      fig.userData.startX = cp.x;
      fig.userData.phase = i * 0.7;       // each crew member out of sync
      g.add(fig);
      crew.push(fig);
    }
    g.userData.crew = crew;

    // v1.20.15: SMOKE TRAIL puffs from the funnel — 8 small spheres
    // that drift aft and dissipate. Animated by SpelljammerScene.
    const smokePuffs = [];
    for (let i = 0; i < 8; i++) {
      const puff = new T.Mesh(
        new T.SphereGeometry(0.4, 10, 6),
        new T.MeshStandardMaterial({
          color: 0x6a5a4a, roughness: 0.95, metalness: 0.0,
          transparent: true, opacity: 0.0,
          emissive: 0x2a2520, emissiveIntensity: 0.3
        })
      );
      puff.position.set(-1 - i * 0.4, 6.0 + i * 0.2, 0);
      puff.userData.age = (i / 8) * 4.0;     // seconds; staggered so they cycle
      puff.userData.idx = i;
      g.add(puff);
      smokePuffs.push(puff);
    }
    g.userData.smokePuffs = smokePuffs;

    decorateHull(g, { length: 5, radius: 2.0, color: 0x8a7a4a, min: 2, max: 5 });
    return g;
  }

  // ───────────────────────────────────────────────────────────────────────
  // Escort ship — smaller variants. variant: 'frigate' | 'monitor' | 'scout'
  // v1.20: add steampunk sailing-ship detail to a ship group — masts,
  // crossyards, rigging lines, gunport rows. Tuned by `cfg`:
  //   mastCount: 1-3
  //   mastHeight: length of mast
  //   hullX: half-length of hull for placement
  //   gunPortCount: number per side
  //   gunPortY: vertical position of port row
  // Adds child meshes to the provided group.
  function _addSailRigging(g, cfg) {
    const T = global.THREE;
    const mastColor = 0x4a3018;     // dark stained wood
    const yardColor = 0x3a2818;
    const ropeColor = 0x705038;
    const portColor = 0x2a1a08;     // dark wood square
    cfg = cfg || {};
    const mastCount = cfg.mastCount || 2;
    const mastHeight = cfg.mastHeight || 3.4;
    const hullX = cfg.hullX || 3;

    // Masts (vertical cylinders along hull length).
    for (let m = 0; m < mastCount; m++) {
      const t = mastCount === 1 ? 0.5 : m / (mastCount - 1);
      const xPos = (t - 0.5) * (hullX * 1.4);
      const mast = new T.Mesh(
        new T.CylinderGeometry(0.06, 0.08, mastHeight, 6),
        new T.MeshStandardMaterial({ color: mastColor, roughness: 0.85, metalness: 0.05 })
      );
      mast.position.set(xPos, mastHeight * 0.5, 0);
      g.add(mast);
      // Crossyard — horizontal box at 70% mast height
      const yard = new T.Mesh(
        new T.CylinderGeometry(0.04, 0.04, mastHeight * 0.7, 6),
        new T.MeshStandardMaterial({ color: yardColor, roughness: 0.85, metalness: 0.05 })
      );
      yard.rotation.z = Math.PI / 2;
      yard.rotation.y = Math.PI / 2;
      yard.position.set(xPos, mastHeight * 0.7, 0);
      g.add(yard);
      // Sail — small box behind the yard (canvas tone)
      const sail = new T.Mesh(
        new T.BoxGeometry(0.05, mastHeight * 0.4, mastHeight * 0.55),
        new T.MeshStandardMaterial({
          color: 0xd8c8a4, roughness: 0.95, metalness: 0.0,
          transparent: true, opacity: 0.9, side: T.DoubleSide
        })
      );
      sail.position.set(xPos, mastHeight * 0.5, 0);
      g.add(sail);
      // Rigging lines from mast top to bow + stern.
      for (const targetX of [hullX, -hullX]) {
        const dx = targetX - xPos;
        const dy = -(mastHeight * 0.9);
        const len = Math.sqrt(dx * dx + dy * dy);
        const rope = new T.Mesh(
          new T.CylinderGeometry(0.012, 0.012, len, 4),
          new T.MeshStandardMaterial({ color: ropeColor, roughness: 1.0, metalness: 0.0 })
        );
        rope.position.set(xPos + dx * 0.5, mastHeight + dy * 0.5, 0);
        rope.rotation.z = Math.atan2(dy, dx) + Math.PI / 2;
        g.add(rope);
      }
    }

    // Gun-port row on both sides (small dark squares spaced along hull).
    const ports = cfg.gunPortCount || 4;
    const portY = cfg.gunPortY !== undefined ? cfg.gunPortY : -0.2;
    for (let p = 0; p < ports; p++) {
      const t = (p + 0.5) / ports;
      const xPos = (t - 0.5) * hullX * 1.6;
      for (const zSign of [-1, 1]) {
        const port = new T.Mesh(
          new T.BoxGeometry(0.18, 0.18, 0.05),
          new T.MeshStandardMaterial({ color: portColor, roughness: 1.0, metalness: 0.0 })
        );
        port.position.set(xPos, portY, zSign * (cfg.hullZ || 0.92));
        g.add(port);
      }
    }
  }

  function buildEscort(variant) {
    const T = global.THREE;
    const g = new T.Group();
    g.name = 'Escort-' + variant;

    // v1.20.13: HMS-Warrior intricacy applied per variant. Common
    // palette shared with Hammer-Forge: brass gold hull, dark iron
    // armor, bronze trim. Each variant has distinctive silhouette
    // (frigate long+slim broadsider; monitor squat+turreted; scout
    // small+swift lateen).
    const HULL = 0x9c7434;        // slightly cooler brass for escorts
    const ARMOR = 0x3a2c1a;
    const TRIM = 0x6a3818;
    const IRON = 0x2a2a2a;
    const DECK = 0xb88a4a;

    if (variant === 'frigate') {
      // ── FRIGATE — long-thin broadsider with central funnel. ──
      // Hull (cylinder midship + cone bow + hemisphere stern)
      const hull = new T.Mesh(
        new T.CylinderGeometry(1.0, 1.0, 7, 14),
        mat(HULL, 0x000000, 0.85, 0.36)
      );
      hull.rotation.z = Math.PI / 2;
      g.add(hull);
      const bow = new T.Mesh(
        new T.ConeGeometry(1.0, 2, 12),
        mat(HULL, 0x000000, 0.85, 0.36)
      );
      bow.rotation.z = -Math.PI / 2; bow.position.x = 4.5;
      g.add(bow);
      const stern = new T.Mesh(
        new T.SphereGeometry(1.0, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        mat(HULL, 0x000000, 0.85, 0.36)
      );
      stern.position.x = -3.5;
      stern.rotation.z = Math.PI / 2;
      g.add(stern);
      // Armored belt amidships
      const belt = new T.Mesh(
        new T.CylinderGeometry(1.05, 1.05, 4.0, 14, 1, true),
        mat(ARMOR, 0x000000, 0.78, 0.55)
      );
      belt.rotation.z = Math.PI / 2;
      g.add(belt);
      // 3 broadside cannons per side (barrels protruding through ports)
      for (let s = -1; s <= 1; s += 2) {
        for (let i = -1.5; i <= 1.5; i += 1.5) {
          const port = new T.Mesh(
            new T.BoxGeometry(0.4, 0.4, 0.04),
            mat(IRON, 0x000000, 0.4, 0.7)
          );
          port.position.set(i, 0.05, s * 1.04);
          g.add(port);
          const barrel = new T.Mesh(
            new T.CylinderGeometry(0.10, 0.12, 0.85, 8),
            mat(IRON, 0x000000, 0.92, 0.4)
          );
          barrel.rotation.x = Math.PI / 2;
          barrel.position.set(i, 0.05, s * 1.42);
          g.add(barrel);
        }
      }
      // Dorsal pivot turret (preserved)
      const turret = new T.Mesh(new T.SphereGeometry(0.7, 10, 8), mat(IRON, 0x000000, 0.9, 0.4));
      turret.position.set(0, 1.0, 0); g.add(turret);
      const gun = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 1.8, 8), mat(IRON, 0x000000, 0.9, 0.4));
      gun.rotation.z = Math.PI / 2; gun.position.set(0.9, 1.0, 0); g.add(gun);
      // Central funnel
      const funnel = new T.Mesh(
        new T.CylinderGeometry(0.32, 0.4, 2.0, 10),
        mat(0xb87a4a, 0x000000, 0.7, 0.48)
      );
      funnel.position.set(-0.5, 2.0, 0);
      g.add(funnel);
      const funnelCap = new T.Mesh(
        new T.CylinderGeometry(0.46, 0.32, 0.2, 10),
        mat(TRIM, 0x000000, 0.6, 0.55)
      );
      funnelCap.position.set(-0.5, 3.05, 0);
      g.add(funnelCap);
      // Forge vent
      const vent = new T.Mesh(new T.BoxGeometry(0.5, 0.2, 0.3), mat(0x1a0a04, 0xff5020, 0.4, 0.6));
      vent.material.emissiveIntensity = 1.4;
      vent.position.set(-2.5, -0.7, 0); g.add(vent);
      // Bowsprit
      const bowsprit = new T.Mesh(
        new T.CylinderGeometry(0.08, 0.1, 2.0, 6),
        mat(TRIM, 0x000000, 0.6, 0.6)
      );
      bowsprit.rotation.z = Math.PI / 2;
      bowsprit.position.set(5.5, 0.7, 0);
      g.add(bowsprit);
      // Transom stern with 2 lit windows
      const transom = new T.Mesh(
        new T.BoxGeometry(0.3, 1.2, 1.8),
        mat(TRIM, 0x000000, 0.7, 0.5)
      );
      transom.position.set(-4.2, 0.1, 0);
      g.add(transom);
      [-0.4, 0.4].forEach(zz => {
        const w = new T.Mesh(
          new T.BoxGeometry(0.1, 0.3, 0.3),
          mat(0xfff0c8, 0xfff0c8, 0, 0.2)
        );
        w.material.emissiveIntensity = 1.3;
        w.position.set(-4.35, 0.2, zz);
        g.add(w);
      });
      // Hull rivets (denser)
      for (let s = -1; s <= 1; s += 2) {
        for (let i = -3; i <= 3; i++) {
          const r = new T.Mesh(
            new T.SphereGeometry(0.05, 6, 6),
            mat(TRIM, 0x000000, 0.9, 0.4)
          );
          r.position.set(i, -0.5, s * 1.04);
          g.add(r);
        }
      }
      // Sail rigging (preserved with bigger crew)
      _addSailRigging(g, { mastCount: 2, mastHeight: 3.2, hullX: 3.5, hullZ: 1.05, gunPortCount: 0, gunPortY: -0.3 });
    } else if (variant === 'monitor') {
      // ── MONITOR — squat ironclad with paired heavy turrets. ──
      // Low-freeboard hull
      const hull = new T.Mesh(
        new T.BoxGeometry(5, 1.4, 2.4),
        mat(HULL, 0x000000, 0.85, 0.45)
      );
      g.add(hull);
      // Armored citadel (raised box amidships)
      const citadel = new T.Mesh(
        new T.BoxGeometry(3.4, 0.6, 2.2),
        mat(ARMOR, 0x000000, 0.8, 0.5)
      );
      citadel.position.set(0, 1.0, 0);
      g.add(citadel);
      // Citadel rim trim (TorusGeometry would be too round; box bands)
      [-1.0, 1.0].forEach(yy => {
        const band = new T.Mesh(
          new T.BoxGeometry(3.5, 0.1, 2.3),
          mat(TRIM, 0x000000, 0.7, 0.45)
        );
        band.position.set(0, 0.7 + yy * 0.3 + 0.3, 0);
        g.add(band);
      });
      // Paired heavy turrets, each with 2 guns
      [-0.7, 0.7].forEach(z => {
        const turret = new T.Mesh(
          new T.CylinderGeometry(0.6, 0.7, 0.6, 12),
          mat(IRON, 0x000000, 0.9, 0.4)
        );
        turret.position.set(0.5, 1.6, z); g.add(turret);
        // 2 guns per turret
        [-0.2, 0.2].forEach(zz => {
          const g1 = new T.Mesh(
            new T.CylinderGeometry(0.14, 0.14, 1.8, 8),
            mat(IRON, 0x000000, 0.9, 0.4)
          );
          g1.rotation.z = Math.PI / 2;
          g1.position.set(1.6, 1.6, z + zz);
          g.add(g1);
        });
      });
      // Twin funnels (signature monitor look)
      [-0.4, 0.4].forEach(zz => {
        const f = new T.Mesh(
          new T.CylinderGeometry(0.3, 0.36, 1.6, 10),
          mat(0xb87a4a, 0x000000, 0.7, 0.48)
        );
        f.position.set(-1.2, 2.2, zz);
        g.add(f);
        const fc = new T.Mesh(
          new T.CylinderGeometry(0.42, 0.3, 0.18, 10),
          mat(TRIM, 0x000000, 0.6, 0.55)
        );
        fc.position.set(-1.2, 3.05, zz);
        g.add(fc);
      });
      // Forge vent
      const vent = new T.Mesh(new T.BoxGeometry(0.4, 0.2, 0.4), mat(0x1a0a04, 0xff5020, 0.4, 0.6));
      vent.material.emissiveIntensity = 1.4;
      vent.position.set(-2.3, -0.7, 0); g.add(vent);
      // Anchor on the bow (single, prominent)
      const anchor = new T.Mesh(
        new T.BoxGeometry(0.18, 0.7, 0.06),
        mat(IRON, 0x000000, 0.9, 0.45)
      );
      anchor.position.set(2.2, -0.3, 1.2);
      g.add(anchor);
      // Rivets along the citadel edge
      for (let s = -1; s <= 1; s += 2) {
        for (let i = -1.5; i <= 1.5; i += 0.5) {
          const r = new T.Mesh(
            new T.SphereGeometry(0.06, 6, 6),
            mat(TRIM, 0x000000, 0.9, 0.4)
          );
          r.position.set(i, 1.3, s * 1.12);
          g.add(r);
        }
      }
      _addSailRigging(g, { mastCount: 2, mastHeight: 3.4, hullX: 2.5, hullZ: 1.2, gunPortCount: 0, gunPortY: -0.4 });
    } else {
      // ── SCOUT — small, fast, lateen-rigged, paddle-box assisted. ──
      const hull = new T.Mesh(
        new T.SphereGeometry(1.2, 16, 10),
        mat(HULL, 0x000000, 0.85, 0.4)
      );
      hull.scale.set(1.7, 0.7, 0.85);
      g.add(hull);
      // Vertical fin (preserved)
      const fin = new T.Mesh(
        new T.BoxGeometry(0.1, 1.0, 1.4),
        mat(TRIM, 0x000000, 0.7, 0.5)
      );
      fin.position.set(-1.4, 0.4, 0); g.add(fin);
      // Side paddle boxes (small)
      for (let s = -1; s <= 1; s += 2) {
        const pb = new T.Mesh(
          new T.CylinderGeometry(0.45, 0.45, 0.4, 12),
          mat(HULL, 0x000000, 0.8, 0.4)
        );
        pb.rotation.x = Math.PI / 2;
        pb.position.set(-0.2, 0, s * 0.95);
        g.add(pb);
      }
      // Single tilted lateen sail (the swift-ship signature)
      const lateen = new T.Mesh(
        new T.BoxGeometry(0.04, 1.6, 1.2),
        new T.MeshStandardMaterial({
          color: 0xd8c8a4, roughness: 0.95, metalness: 0.0,
          transparent: true, opacity: 0.92, side: T.DoubleSide
        })
      );
      lateen.position.set(0.2, 1.4, 0);
      lateen.rotation.z = -0.3;
      g.add(lateen);
      // Sail spar
      const spar = new T.Mesh(
        new T.CylinderGeometry(0.04, 0.04, 2.4, 6),
        mat(TRIM, 0x000000, 0.55, 0.6)
      );
      spar.position.set(0.2, 1.4, 0);
      spar.rotation.z = -0.3;
      g.add(spar);
      // Short bowsprit
      const bowsprit = new T.Mesh(
        new T.CylinderGeometry(0.06, 0.08, 1.2, 6),
        mat(TRIM, 0x000000, 0.6, 0.6)
      );
      bowsprit.rotation.z = Math.PI / 2;
      bowsprit.position.set(2.1, 0.3, 0);
      g.add(bowsprit);
      // Single forward bow chaser gun
      const chaser = new T.Mesh(
        new T.CylinderGeometry(0.08, 0.08, 0.7, 8),
        mat(IRON, 0x000000, 0.92, 0.4)
      );
      chaser.rotation.z = -Math.PI / 2;
      chaser.position.set(1.4, 0.2, 0);
      g.add(chaser);
      // Forge vent
      const vent = new T.Mesh(new T.BoxGeometry(0.3, 0.18, 0.25), mat(0x1a0a04, 0xff5020, 0.4, 0.6));
      vent.material.emissiveIntensity = 1.5;
      vent.position.set(-1.6, -0.5, 0); g.add(vent);
    }
    // All escorts get a small signal-light
    const sigLight = new T.PointLight(0xffd078, 0.7, 8);
    sigLight.position.set(0, 1.5, 0);
    g.add(sigLight);
    // v1.20.13: side accent pinstripe (gold deck line) — frigate +
    // monitor benefit; scout is too small.
    if (variant === 'frigate' || variant === 'monitor') {
      for (let s = -1; s <= 1; s += 2) {
        const rail = new T.Mesh(
          new T.BoxGeometry(variant === 'frigate' ? 6.5 : 5.0, 0.06, 0.03),
          mat(DECK, 0x000000, 0.8, 0.4)
        );
        rail.position.set(0, variant === 'monitor' ? 0.65 : 0.4,
                         s * (variant === 'monitor' ? 1.18 : 1.04));
        g.add(rail);
      }
    }
    decorateHull(g, { length: (variant === 'monitor' ? 2.8 : 2.4), radius: 1.0, color: 0x7a6a4a, min: 1, max: 3 });
    return g;
  }

  // ───────────────────────────────────────────────────────────────────────
  // v1.20.12: faction-specific enemy hulls. Used by deep-space battle
  // cinematics so each enemy fleet reads as visually distinct from the
  // gold Rixlor armada AND from other enemy factions.
  //
  // Factions:
  //   'mindflayer'  — bulbous, asymmetric. Organic-feeling, like a
  //                   creature in armor.
  //   'concord'     — squat, boxy, heavily plated. Mercenary dread-
  //                   noughts paid for in coin.
  //   'hingecult'   — long, thin, all-prow. Lance-like silhouette,
  //                   knife-shaped from above.
  function buildEnemyHull(faction) {
    const T = global.THREE;
    const g = new T.Group();
    g.name = 'EnemyHull-' + faction;

    if (faction === 'mindflayer') {
      // ── Mind-Flayer raider — bulbous, organic-feeling ironclad. ──
      // v1.20.15: uplifted to ~25 meshes. Now reads as a living-machine
      // hybrid: pulsing pods, exposed organ-tubes, eye-cluster windows,
      // weapon-tentacles, raised surface veins.
      const HULL  = 0x6a3a8a;
      const ACCENT = 0x9a5ab8;
      const ORGAN = 0x3a1a5a;
      const TEND  = 0x4a2a5a;
      const EYE   = 0xff80ff;
      // Main bulbous body
      const main = new T.Mesh(
        new T.SphereGeometry(2.0, 18, 14),
        mat(HULL, 0x100008, 0.6, 0.7)
      );
      main.scale.set(1.4, 1.0, 1.0);
      g.add(main);
      // 5 asymmetric blisters (was 3)
      const blisters = [
        { x: 0.8, y: 1.3, z: 0.6, s: 0.7 },
        { x: -0.4, y: -0.9, z: 1.0, s: 0.6 },
        { x: 1.2, y: -0.3, z: -0.9, s: 0.9 },
        { x: -1.4, y: 0.7, z: -0.4, s: 0.55 },
        { x: 0.3, y: -1.4, z: -0.2, s: 0.5 }
      ];
      for (const bp of blisters) {
        const bl = new T.Mesh(
          new T.SphereGeometry(bp.s, 14, 10),
          mat(ACCENT, 0x180020, 0.5, 0.7)
        );
        bl.position.set(bp.x, bp.y, bp.z);
        g.add(bl);
      }
      // 4 sensor tendrils trailing aft (was 2)
      [-0.6, -0.2, 0.2, 0.6].forEach(z => {
        const tendril = new T.Mesh(
          new T.CylinderGeometry(0.08, 0.04, 2.4, 6),
          mat(TEND, 0x080008, 0.7, 0.6)
        );
        tendril.rotation.z = Math.PI / 2;
        tendril.position.set(-2.4, -0.5 + Math.abs(z) * 0.2, z);
        g.add(tendril);
        // tendril tip nodule
        const tip = new T.Mesh(
          new T.SphereGeometry(0.12, 8, 6),
          mat(EYE, EYE, 0.3, 0.6)
        );
        tip.material.emissiveIntensity = 1.4;
        tip.position.set(-3.6, -0.5 + Math.abs(z) * 0.2, z);
        g.add(tip);
      });
      // Eye-cluster lit windows on the forward hemisphere (6)
      const eyePositions = [
        [1.6, 0.4, 0.5], [1.7, -0.2, -0.4], [1.5, 0.9, -0.3],
        [1.8, 0.1, 0.0], [1.4, -0.6, 0.6], [1.6, 0.6, -0.7]
      ];
      for (const ep of eyePositions) {
        const eye = new T.Mesh(
          new T.SphereGeometry(0.14, 8, 6),
          mat(EYE, EYE, 0, 0.3)
        );
        eye.material.emissiveIntensity = 2.0;
        eye.position.set(ep[0], ep[1], ep[2]);
        g.add(eye);
      }
      // Exposed organ tubes (curved, glowing) — 3 wrapping the main body
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2;
        const tube = new T.Mesh(
          new T.TorusGeometry(1.4, 0.12, 6, 16, Math.PI),
          mat(ORGAN, 0x40208a, 0.5, 0.7)
        );
        tube.material.emissiveIntensity = 0.8;
        tube.rotation.z = ang;
        tube.rotation.x = 0.3;
        g.add(tube);
      }
      // Weapon-tentacles (forward, threatening) — 2 thicker projections
      [-0.4, 0.4].forEach(z => {
        const wtn = new T.Mesh(
          new T.CylinderGeometry(0.18, 0.10, 1.8, 8),
          mat(HULL, 0x100008, 0.7, 0.6)
        );
        wtn.rotation.z = -Math.PI / 2;
        wtn.position.set(3.0, 0.2, z);
        g.add(wtn);
        // Tentacle-tip cluster (4 small spheres at the muzzle)
        for (let k = 0; k < 4; k++) {
          const ka = (k / 4) * Math.PI * 2;
          const node = new T.Mesh(
            new T.SphereGeometry(0.08, 8, 6),
            mat(EYE, EYE, 0, 0.3)
          );
          node.material.emissiveIntensity = 1.6;
          node.position.set(3.9, 0.2 + Math.cos(ka) * 0.12, z + Math.sin(ka) * 0.12);
          g.add(node);
        }
      });
      // Surface veins — fine raised ridges across the main body
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const vein = new T.Mesh(
          new T.CylinderGeometry(0.025, 0.025, 2.6, 4),
          mat(ACCENT, 0x301046, 0.6, 0.6)
        );
        vein.position.set(0, Math.cos(ang) * 1.0, Math.sin(ang) * 1.0);
        vein.rotation.z = Math.PI / 2;
        g.add(vein);
      }
      // Faint violet glow
      const glow = new T.PointLight(0xaa6ad8, 0.6, 8);
      glow.position.set(0, 0, 0);
      g.add(glow);
    } else if (faction === 'concord') {
      // ── Concord Coin dreadnought — boxy mercenary ironclad. ──
      // v1.20.15: uplifted ~22 meshes. Visible gun-deck windows,
      // smokestacks, captain's bridge, anchor, hull plating detail.
      const HULL = 0xaa4040;
      const ARMOR = 0x6a2828;
      const STACK = 0x4a2020;
      const BRASS = 0x8a5828;
      // Main hull
      const main = new T.Mesh(
        new T.BoxGeometry(4.0, 2.2, 3.2),
        mat(HULL, 0x100404, 0.9, 0.55)
      );
      g.add(main);
      // Armor banding — three thick horizontal plates
      [-0.8, 0, 0.8].forEach(yy => {
        const band = new T.Mesh(
          new T.BoxGeometry(4.2, 0.3, 3.4),
          mat(ARMOR, 0x080000, 0.85, 0.5)
        );
        band.position.y = yy;
        g.add(band);
      });
      // Twin paired heavy turrets + guns
      [-1.2, 1.2].forEach(zz => {
        const turret = new T.Mesh(
          new T.CylinderGeometry(0.7, 0.7, 0.6, 12),
          mat(STACK, 0, 0.9, 0.5)
        );
        turret.position.set(0.3, 1.4, zz);
        g.add(turret);
        // Turret cap detail
        const cap = new T.Mesh(
          new T.CylinderGeometry(0.55, 0.7, 0.18, 12),
          mat(ARMOR, 0, 0.85, 0.55)
        );
        cap.position.set(0.3, 1.75, zz);
        g.add(cap);
        // 2 paired guns per turret
        [-0.18, 0.18].forEach(zo => {
          const gun = new T.Mesh(
            new T.CylinderGeometry(0.16, 0.18, 2.0, 8),
            mat(0x2a1010, 0, 0.95, 0.4)
          );
          gun.rotation.z = Math.PI / 2;
          gun.position.set(1.4, 1.4, zz + zo);
          g.add(gun);
          // muzzle ring
          const muzzle = new T.Mesh(
            new T.TorusGeometry(0.16, 0.04, 6, 12),
            mat(BRASS, 0, 0.7, 0.5)
          );
          muzzle.rotation.y = Math.PI / 2;
          muzzle.position.set(2.4, 1.4, zz + zo);
          g.add(muzzle);
        });
      });
      // Forward armor wedge (ram-prow)
      const wedge = new T.Mesh(
        new T.ConeGeometry(1.5, 1.6, 4),
        mat(HULL, 0x100000, 0.9, 0.55)
      );
      wedge.rotation.z = -Math.PI / 2;
      wedge.position.set(2.5, 0, 0);
      g.add(wedge);
      // v1.20.15: captain's bridge — a raised box atop the citadel
      const bridge = new T.Mesh(
        new T.BoxGeometry(1.0, 0.6, 1.6),
        mat(ARMOR, 0x080000, 0.85, 0.5)
      );
      bridge.position.set(-0.5, 2.4, 0);
      g.add(bridge);
      // 3 lit windows on the bridge (front)
      for (let i = -1; i <= 1; i++) {
        const win = new T.Mesh(
          new T.BoxGeometry(0.04, 0.25, 0.3),
          mat(0xffc080, 0xffc080, 0, 0.3)
        );
        win.material.emissiveIntensity = 1.8;
        win.position.set(0.0, 2.4, i * 0.5);
        g.add(win);
      }
      // 4 gun-deck windows along each broadside (lit yellow)
      for (let s = -1; s <= 1; s += 2) {
        for (let i = -1.5; i <= 1.5; i += 1) {
          const port = new T.Mesh(
            new T.BoxGeometry(0.35, 0.35, 0.04),
            mat(0xffd090, 0xffa050, 0, 0.4)
          );
          port.material.emissiveIntensity = 1.2;
          port.position.set(i, -0.3, s * 1.62);
          g.add(port);
        }
      }
      // Twin smokestacks atop the citadel
      [-0.4, 0.4].forEach(zo => {
        const stk = new T.Mesh(
          new T.CylinderGeometry(0.20, 0.24, 1.4, 10),
          mat(STACK, 0, 0.7, 0.5)
        );
        stk.position.set(-1.2, 2.4, zo);
        g.add(stk);
        // Stack cap
        const cap = new T.Mesh(
          new T.CylinderGeometry(0.28, 0.20, 0.15, 10),
          mat(BRASS, 0, 0.6, 0.55)
        );
        cap.position.set(-1.2, 3.18, zo);
        g.add(cap);
      });
      // Anchor on the starboard bow
      const anchorShank = new T.Mesh(
        new T.CylinderGeometry(0.06, 0.06, 0.7, 6),
        mat(0x2a1a14, 0, 0.92, 0.45)
      );
      anchorShank.position.set(1.6, -0.5, 1.65);
      g.add(anchorShank);
      const anchorBar = new T.Mesh(
        new T.CylinderGeometry(0.07, 0.07, 0.6, 6),
        mat(0x2a1a14, 0, 0.92, 0.45)
      );
      anchorBar.rotation.z = Math.PI / 2;
      anchorBar.position.set(1.6, -0.85, 1.65);
      g.add(anchorBar);
      // Hull rivets along the armored bands
      for (let s = -1; s <= 1; s += 2) {
        for (let i = -1.8; i <= 1.8; i += 0.4) {
          const rivet = new T.Mesh(
            new T.SphereGeometry(0.05, 6, 4),
            mat(BRASS, 0, 0.9, 0.4)
          );
          rivet.position.set(i, 0.05, s * 1.62);
          g.add(rivet);
        }
      }
      // Signal lamp at the mainmast top (just one — utilitarian ship)
      const lamp = new T.Mesh(
        new T.SphereGeometry(0.12, 8, 6),
        mat(0xff6040, 0xff6040, 0, 0.3)
      );
      lamp.material.emissiveIntensity = 1.6;
      lamp.position.set(-1.5, 3.4, 0);
      g.add(lamp);
    } else if (faction === 'hingecult') {
      // ── Hinge-Cult vanguard — long lance-shaped religious warship. ──
      // v1.20.15: uplifted ~24 meshes. Faceted prow plating, ritual sigil
      // rings, gate-staves (the cult's signature), signal beacons, fin
      // pylons. Reads as fanatical / ceremonial.
      const HULL = 0x4a2a6a;
      const DARK = 0x2a103a;
      const SIGIL = 0x8a4adf;
      const GLOW = 0xc870ff;
      const BONE = 0xc8b8d0;
      // Lance prow — 3 stacked cones for faceted appearance
      const prow1 = new T.Mesh(
        new T.ConeGeometry(0.6, 5.0, 12),
        mat(HULL, 0x080010, 0.6, 0.55)
      );
      prow1.rotation.z = -Math.PI / 2;
      prow1.position.set(2.5, 0, 0);
      g.add(prow1);
      // Faceted plate rings around the prow (3 narrow bands)
      [1.0, 2.0, 3.0].forEach(xx => {
        const ring = new T.Mesh(
          new T.TorusGeometry(0.45 - xx * 0.08, 0.08, 8, 16),
          mat(BONE, 0x100018, 0.7, 0.45)
        );
        ring.rotation.y = Math.PI / 2;
        ring.position.set(xx + 1.5, 0, 0);
        g.add(ring);
      });
      // Thin midsection cylinder
      const mid = new T.Mesh(
        new T.CylinderGeometry(0.5, 0.5, 2.5, 12),
        mat(DARK, 0x080010, 0.7, 0.55)
      );
      mid.rotation.z = Math.PI / 2;
      mid.position.set(-0.8, 0, 0);
      g.add(mid);
      // 4 ritual sigil-rings around the midsection (glowing)
      for (let i = 0; i < 4; i++) {
        const ring = new T.Mesh(
          new T.TorusGeometry(0.55, 0.05, 6, 16),
          mat(SIGIL, 0x602080, 0.5, 0.6)
        );
        ring.material.emissiveIntensity = 1.0;
        ring.rotation.y = Math.PI / 2;
        ring.position.set(-0.2 - i * 0.5, 0, 0);
        g.add(ring);
      }
      // Aft engine block
      const aft = new T.Mesh(
        new T.BoxGeometry(0.9, 0.8, 1.0),
        mat(DARK, 0x080010, 0.75, 0.5)
      );
      aft.position.set(-2.4, 0, 0);
      g.add(aft);
      // Engine glow plate on the aft block
      const enginePlate = new T.Mesh(
        new T.CircleGeometry(0.3, 12),
        mat(GLOW, GLOW, 0, 0.3)
      );
      enginePlate.material.emissiveIntensity = 1.6;
      enginePlate.rotation.y = -Math.PI / 2;
      enginePlate.position.set(-2.95, 0, 0);
      g.add(enginePlate);
      // 4 dorsal/ventral fins (was 2)
      [
        { x: 0.5, y: 0.5, z: 0.4 }, { x: 0.5, y: 0.5, z: -0.4 },
        { x: 0.5, y: -0.5, z: 0.4 }, { x: 0.5, y: -0.5, z: -0.4 }
      ].forEach(fp => {
        const fin = new T.Mesh(
          new T.BoxGeometry(2.0, 0.4, 0.06),
          mat(HULL, 0, 0.7, 0.5)
        );
        fin.position.set(fp.x, fp.y, fp.z);
        g.add(fin);
      });
      // v1.20.15: GATE-STAVES — 2 vertical poles topped with rings,
      // the cult's signature visible from afar
      [-1.0, -0.2].forEach(xo => {
        const stave = new T.Mesh(
          new T.CylinderGeometry(0.06, 0.06, 1.4, 6),
          mat(BONE, 0, 0.7, 0.45)
        );
        stave.position.set(xo, 1.2, 0);
        g.add(stave);
        // Ring atop the stave (the "hinge")
        const ring = new T.Mesh(
          new T.TorusGeometry(0.20, 0.04, 6, 12),
          mat(SIGIL, 0x602080, 0.6, 0.5)
        );
        ring.material.emissiveIntensity = 0.7;
        ring.position.set(xo, 2.0, 0);
        g.add(ring);
      });
      // 3 signal beacons along the spine
      [-1.6, 0.0, 1.6].forEach(xo => {
        const bcn = new T.Mesh(
          new T.SphereGeometry(0.08, 8, 6),
          mat(GLOW, GLOW, 0, 0.3)
        );
        bcn.material.emissiveIntensity = 2.0;
        bcn.position.set(xo, 0.55, 0);
        g.add(bcn);
      });
      // Cold indigo glow
      const glow = new T.PointLight(0x8a5adb, 0.5, 7);
      glow.position.set(0, 0, 0);
      g.add(glow);
    }
    decorateHull(g, { length: 3.0, radius: 1.2, color: 0x5a3a5a, min: 1, max: 4 });
    return g;
  }

  // ───────────────────────────────────────────────────────────────────────
  // Lighter — the dropship: a steampunk dirigible. Cigar-shaped balloon
  // envelope above an open gondola with a hanging hot-air-balloon bag at
  // its base. The "dirigible/hot-air mix" the design called for.
  function buildLighter(idx) {
    const T = global.THREE;
    const g = new T.Group();
    g.name = 'Lighter-' + idx;

    // Top dirigible envelope (cigar)
    const envColor = [0x9a4a3a, 0x4a8a6a, 0x6a6aaa, 0xaa9a4a][idx % 4];
    const envelope = new T.Mesh(
      new T.SphereGeometry(1.6, 18, 12),
      mat(envColor, 0x000000, 0.2, 0.6)
    );
    envelope.scale.set(2.4, 1.0, 1.0);
    envelope.position.y = 2.4;
    g.add(envelope);

    // Envelope longitudinal seams (3 stripes)
    for (let s = 0; s < 3; s++) {
      const stripe = new T.Mesh(
        new T.TorusGeometry(1.6, 0.04, 6, 36),
        mat(0x2a1a0a, 0x000000, 0.5, 0.6)
      );
      stripe.position.copy(envelope.position);
      stripe.scale.set(2.4, 1.0, 1.0);
      stripe.rotation.y = (s - 1) * 0.4;
      g.add(stripe);
    }

    // Gondola (wood + brass): the troop hold
    const gondola = new T.Mesh(
      new T.BoxGeometry(3.0, 0.9, 1.2),
      mat(0x6a4828, 0x000000, 0.5, 0.6)
    );
    gondola.position.y = 0.5;
    g.add(gondola);
    // Brass rim
    const rim = new T.Mesh(
      new T.BoxGeometry(3.1, 0.15, 1.3),
      mat(0xb88a4a, 0x000000, 0.85, 0.4)
    );
    rim.position.y = 1.0;
    g.add(rim);

    // Suspension cables (4) gondola → envelope
    for (let cx = -1; cx <= 1; cx += 2) {
      for (let cz = -0.4; cz <= 0.4; cz += 0.8) {
        const cable = new T.Mesh(
          new T.CylinderGeometry(0.03, 0.03, 1.6, 4),
          mat(0x2a2a2a, 0x000000, 0.4, 0.7)
        );
        cable.position.set(cx, 1.6, cz);
        g.add(cable);
      }
    }

    // Hot-air balloon bag UNDERNEATH the gondola — the lifting body that
    // inflates during descent (a flap of the dirigible/balloon mix).
    const bag = new T.Mesh(
      new T.SphereGeometry(1.0, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
      mat(envColor, 0x000000, 0.1, 0.8)
    );
    bag.position.y = -0.4;
    bag.rotation.x = Math.PI;          // bell-shape pointed down
    bag.scale.set(1.0, 1.6, 1.0);
    g.add(bag);
    g.userData.bag = bag;
    // Flame at the bag mouth (alpha-tweened during descent)
    const flame = new T.Mesh(
      new T.ConeGeometry(0.18, 0.5, 8),
      mat(0x000000, 0xff8030, 0, 0.2)
    );
    flame.material.emissiveIntensity = 2.0;
    flame.position.y = -0.05;
    g.add(flame);
    g.userData.flame = flame;
    const flameLight = new T.PointLight(0xff9050, 1.5, 5);
    flameLight.position.set(0, -0.05, 0);
    g.add(flameLight);
    g.userData.flameLight = flameLight;

    // Tiny crew silhouettes in the gondola (just 2 boxy figures)
    for (let f = -1; f <= 1; f += 2) {
      const fig = new T.Mesh(
        new T.BoxGeometry(0.18, 0.5, 0.2),
        mat(0x1a1a1a, 0x000000, 0.4, 0.7)
      );
      fig.position.set(f * 0.7, 1.25, 0);
      g.add(fig);
    }

    // v1.20.13: gondola viewports — 4 lit windows along each side
    for (let s = -1; s <= 1; s += 2) {
      for (let p = 0; p < 4; p++) {
        const win = new T.Mesh(
          new T.BoxGeometry(0.18, 0.18, 0.04),
          mat(0xfff0c8, 0xfff0c8, 0, 0.2)
        );
        win.material.emissiveIntensity = 1.3;
        win.position.set(-1.0 + p * 0.7, 0.5, s * 0.62);
        g.add(win);
      }
    }
    // v1.20.13: descent thrusters at gondola corners (small downward
    // cones, glow when descending — flagged via userData.thrusters
    // for the cinematic update loop to amplify).
    const thrusters = [];
    for (let cx = -1.3; cx <= 1.3; cx += 2.6) {
      for (let cz = -0.5; cz <= 0.5; cz += 1.0) {
        const thr = new T.Mesh(
          new T.ConeGeometry(0.12, 0.32, 8),
          mat(0x1a0a04, 0xff5020, 0.3, 0.6)
        );
        thr.material.emissiveIntensity = 0.7;
        thr.rotation.z = Math.PI;
        thr.position.set(cx, 0.0, cz);
        g.add(thr);
        thrusters.push(thr);
      }
    }
    g.userData.thrusters = thrusters;
    // v1.20.13: hammer-and-anchor emblem on the gondola side.
    // Stylized as a "+" of small brass boxes (hammer = vertical bar,
    // anchor = horizontal bar with two short flukes).
    for (let s = -1; s <= 1; s += 2) {
      // Hammer shaft (vertical)
      const haft = new T.Mesh(
        new T.BoxGeometry(0.05, 0.32, 0.02),
        mat(0xb88a4a, 0x000000, 0.85, 0.4)
      );
      haft.position.set(0, 0.55, s * 0.605);
      g.add(haft);
      // Hammer head (horizontal cross piece)
      const head = new T.Mesh(
        new T.BoxGeometry(0.18, 0.08, 0.02),
        mat(0xb88a4a, 0x000000, 0.85, 0.4)
      );
      head.position.set(0, 0.7, s * 0.605);
      g.add(head);
      // Anchor flukes (two small at the base)
      [-0.08, 0.08].forEach(dx => {
        const fluke = new T.Mesh(
          new T.BoxGeometry(0.05, 0.06, 0.02),
          mat(0xb88a4a, 0x000000, 0.85, 0.4)
        );
        fluke.position.set(dx, 0.42, s * 0.605);
        g.add(fluke);
      });
    }
    // v1.20.13: envelope nose cone (forward) with a running light
    const nose = new T.Mesh(
      new T.ConeGeometry(0.45, 1.0, 12),
      mat(envColor, 0x000000, 0.2, 0.6)
    );
    nose.rotation.z = -Math.PI / 2;
    nose.position.set(3.9, 2.4, 0);
    g.add(nose);
    const runLight = new T.Mesh(
      new T.SphereGeometry(0.10, 8, 6),
      mat(0x40ff80, 0x40ff80, 0, 0.2)
    );
    runLight.material.emissiveIntensity = 2.0;
    runLight.position.set(4.4, 2.4, 0);
    g.add(runLight);

    return g;
  }

  global.ShipFactory = { buildHammerForge, buildEscort, buildLighter, buildEnemyHull, buildVoidBazaar };

  // ───────────────────────────────────────────────────────────────────────
  // v1.21.26: THE VOID BAZAAR — a roaming beast-peddler's ship, unlike any
  // warship in the fleet: no keel, no guns. A glowing pink crystal core, a
  // pair of tilted neon rings (cyan + gold), a ring of bright cargo-orbs
  // (the cages) on thin struts, and a few crooked antennae. All emissive,
  // so it blazes with colour against the dark of space.
  function buildVoidBazaar() {
    const T = global.THREE;
    const g = new T.Group();
    const glow = (c, ei) => new T.MeshStandardMaterial({
      color: c, emissive: c, emissiveIntensity: ei == null ? 0.9 : ei,
      metalness: 0.15, roughness: 0.35
    });
    // pink crystal core
    const core = new T.Mesh(new T.IcosahedronGeometry(3.0, 1),
      new T.MeshStandardMaterial({ color: 0xff3fae, emissive: 0xff3fae,
        emissiveIntensity: 0.75, metalness: 0.1, roughness: 0.3,
        transparent: true, opacity: 0.93 }));
    g.add(core);
    // two tilted neon rings
    const ring = new T.Mesh(new T.TorusGeometry(5.2, 0.45, 12, 36), glow(0x37e6ff, 0.85));
    ring.rotation.x = Math.PI / 2.4; ring.rotation.z = 0.4; g.add(ring);
    const ring2 = new T.Mesh(new T.TorusGeometry(3.9, 0.3, 10, 30), glow(0xffd23f, 0.85));
    ring2.rotation.x = Math.PI / 2.3; ring2.rotation.z = -0.7; ring2.rotation.y = 0.5; g.add(ring2);
    // ring of bright cargo-orbs (the cages) on struts
    const orbCols = [0x7cff5a, 0xff7a3f, 0x9d6bff, 0x37e6ff, 0xffd23f, 0xff3fae];
    const N = 6;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const r = 5.0 + (i % 2) * 1.5;
      const x = Math.cos(a) * r, y = Math.sin(a * 1.3) * 2.3, z = Math.sin(a) * r;
      const orb = new T.Mesh(new T.SphereGeometry(0.85 + (i % 3) * 0.25, 14, 12),
        glow(orbCols[i % orbCols.length], 1.0));
      orb.position.set(x, y, z); g.add(orb);
      const len = Math.sqrt(x * x + y * y + z * z) || 1;
      const strut = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, len, 6), glow(0xffffff, 0.25));
      strut.position.set(x / 2, y / 2, z / 2);
      const dir = new T.Vector3(x, y, z).normalize();
      strut.quaternion.copy(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir));
      g.add(strut);
    }
    // crooked antennae
    for (let i = 0; i < 4; i++) {
      const spike = new T.Mesh(new T.ConeGeometry(0.16, 3.0, 6), glow(0xffffff, 0.55));
      const a = (i / 4) * Math.PI * 2;
      spike.position.set(Math.cos(a) * 2, 3.0, Math.sin(a) * 2);
      spike.rotation.z = (i % 2 ? 0.5 : -0.5); spike.rotation.x = (i < 2 ? 0.4 : -0.4);
      g.add(spike);
    }
    g.userData.isVoidBazaar = true;
    return g;
  }
})(window);
