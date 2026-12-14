// The 3D shots. Each build() returns a Shot whose update(t) poses everything for absolute film time t.
import {THREE, MAT, background, baseScene, botCrowd, clamp, coin, dappTile, dust, ease, easeIO, easeIn, k01, keys, lerp, makeGlobe, makePhone, markTile,
  network, personOrb, pop, rng, shieldBadge, smooth, virtualCard, Shot, MARK_SVG} from './engine';
import {drawPhone, setMarkPaths, PHONE_SCREEN} from './app';
import {SC, S, E, HIT} from './theme';

const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
// screen point (in app points) -> phone-local coordinates
const scr = (px: number, py: number) => V3((px / PHONE_SCREEN.PW - 0.5) * 3.06, (0.5 - py / PHONE_SCREEN.PH) * 6.63, 0.25);

// ======================================================================= 1. cold open: AI can fake a face, a voice, a whole crowd
export const buildHook = (): Shot => {
  const {scene, cam} = baseScene(34); const bg = background(cam, 'bots');
  const crowd = botCrowd(13, 9, 1.55); scene.add(crowd.group);
  const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 8, 96), MAT.glow(0xFF5B73, 1)); scene.add(r); return r; });
  const human = new THREE.Group(); scene.add(human);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.62, 64, 48), new THREE.MeshPhysicalMaterial({color: 0x8B85FF, emissive: 0x6962F1, emissiveIntensity: 0.7, roughness: 0.2, clearcoat: 1}));
  human.add(orb);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.8, 0.86, 96), MAT.glow(0xB9B4FF, 1)); human.add(halo);
  const light = new THREE.PointLight(0x8B85FF, 0, 9); human.add(light);
  const d = dust(220, 26, 0x9AA6D6, 0.05); scene.add(d);
  const a0 = S('L01', 0), a1 = S('L01', 1), a2 = S('L01', 2), q = S('L02', 0), drop = HIT.drop1;
  return {
    scene, cam, bloom: [0.7, 0.5, 0.75],
    update: (t) => {
      bg.set(t, 1);
      // one face, then the crowd appears ring by ring and the camera pulls back
      const show = t < a2 ? 0.02 : 0.02 + ease(k01(t, a2, a2 + 1.3)) * 1.1;
      const scanX = q < t ? ((t - q) * 0.9) % 1.4 - 0.7 : -9;
      crowd.update(t, show, t > q + 0.9 ? 0x5a1220 : 0xFF3B5C, scanX);
      const z = keys(t, [[0, 4.2], [a1, 5.2], [a2, 6.5], [a2 + 1.4, 15], [q + 1.6, 14], [drop, 10]]);
      cam.position.set(Math.sin(t * 0.4) * 0.15, 0.1 + Math.sin(t * 0.3) * 0.1, z); cam.lookAt(0, 0, 0);
      // a voice: sound rings leave the centre head
      rings.forEach((r, i) => { const k = ((t - a1) * 0.9 - i * 0.33); const v = t > a1 && t < a2 + 0.6 && k > 0 && k < 1;
        r.visible = v; r.scale.setScalar(0.8 + k * 2.4); r.position.set(0, 0.05, 0.6); (r.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.9; });
      // the one human: a violet node rises through the crowd while the bots go dark
      const h = ease(k01(t, q + 0.6, q + 1.6)); human.visible = h > 0;
      human.position.set(0, lerp(-3, 0.2, h), 2.4); human.scale.setScalar(0.4 + 0.6 * pop(t - q - 0.6, 7, 0.5));
      halo.rotation.z = t; halo.scale.setScalar(1 + 0.15 * Math.sin(t * 5)); light.intensity = 40 * h;
      const flash = clamp(1 - Math.abs(t - (drop - 0.12)) / 0.25);
      (orb.material as THREE.MeshPhysicalMaterial).emissiveIntensity = 0.7 + flash * 5;
      d.rotation.y = t * 0.02;
    },
  };
};

// ======================================================================= 2. title: the InterLink mark and the human network
export const buildTitle = (): Shot => {
  const {scene, cam} = baseScene(34); const bg = background(cam, 'violet');
  const tile = markTile(2.6); scene.add(tile);
  const net = network(110, 3.6, 7); scene.add(net.group);
  const d = dust(300, 30, 0xD6B8F8, 0.07, 9); scene.add(d);
  const t0 = HIT.drop1;
  return {
    scene, cam, bloom: [0.45, 0.5, 0.9], exposure: 0.9,
    update: (t) => {
      bg.set(t, 1); const a = t - t0;
      const p = pop(a, 7.5, 0.42); tile.scale.setScalar(Math.max(0.0001, p) * 1.3);
      tile.rotation.set(Math.sin(t * 0.8) * 0.12, (1 - ease(k01(a, 0, 1.1))) * Math.PI * 2.5 + Math.sin(t * 0.6) * 0.25, 0);
      tile.position.set(0, 1.2 + Math.sin(t * 1.4) * 0.08, 0);
      net.update(ease(k01(a, 0.1, 2.4)), t); net.group.rotation.set(0.3, t * 0.25, 0); net.group.position.set(0, 1.2, -1);
      // exit: the tile flies down into where the phone will appear
      const ex = easeIn(k01(t, SC.title[1] - 0.45, SC.title[1] + 0.1)); tile.position.y -= ex * 6; tile.position.z += ex * 4;
      cam.position.set(Math.sin(t * 0.3) * 0.4, 0.6, lerp(17, 14.5, ease(k01(a, 0, 4.6)))); cam.lookAt(0, 0.9, 0);
      d.rotation.y = t * 0.03;
    },
  };
};

// ======================================================================= 3. the phone: navigating the app, then X
type Pose = [number, number, number, number, number, number, number]; // x y z rx ry rz scale
const POSES = (): [number, Pose][] => [
  [SC.verify[0] - 0.01, [0.2, -12, 0, 0.6, 1.4, 0.2, 1]],
  [SC.verify[0] + 0.75, [0.55, -1.05, 0, 0.05, -0.32, 0.02, 1]],
  [SC.earn[0] - 0.2, [0.5, -1.0, 0, 0.04, -0.28, 0.01, 1]],
  [SC.earn[0] + 0.5, [-0.55, -1.15, 0, -0.06, 0.3, -0.02, 1]],
  [SC.group[0] - 0.2, [-0.5, -1.1, 0, -0.05, 0.26, -0.02, 1]],
  [SC.group[0] + 0.5, [0.6, -1.1, -0.2, 0.05, -0.28, 0.02, 0.96]],
  [SC.send[0] - 0.2, [0.55, -1.05, -0.2, 0.05, -0.24, 0.02, 0.96]],
  [SC.send[0] + 0.5, [-0.35, -0.95, 0.6, -0.02, 0.16, 0, 1]],
  [SC.spend[0] - 0.2, [-0.3, -0.95, 0.6, -0.02, 0.14, 0, 1]],
  [SC.spend[0] + 0.5, [-0.9, -1.4, 0, 0.05, 0.38, -0.03, 0.94]],
  [SC.dapps[0] - 0.2, [-0.85, -1.35, 0, 0.05, 0.34, -0.03, 0.94]],
  [SC.dapps[0] + 0.55, [0, -1.25, -0.8, 0.12, 0, 0, 0.92]],
  [SC.tox[0] - 0.1, [0, -1.2, -0.8, 0.1, 0.05, 0, 0.92]],
  [SC.tox[0] + 0.5, [0, -0.85, 0.4, 0.0, -0.1, 0, 1]],
  [S('L11', 1) + 0.2, [0, -0.75, 1.3, 0.0, 0, 0, 1]],
  [SC.x[0] - 0.15, [0, -0.6, 5.0, 0.0, Math.PI * 0.95, 0, 1]],
  [SC.x[0] + 0.45, [0, -0.95, 0.6, 0.02, Math.PI * 2, 0, 1]],
  [S('L14', 0) + 0.15, [0, -1.0, 0.6, 0.02, Math.PI * 2 + 0.05, 0, 1]],
  [S('L14', 0) + 0.75, [0, -2.75, -0.6, 0.1, Math.PI * 2, 0, 0.98]],
  [SC.x[1] - 0.6, [0.1, -2.65, -0.6, 0.08, Math.PI * 2 - 0.12, 0.01, 0.98]],
  [SC.x[1] + 0.3, [0, -3.5, 4, -0.4, Math.PI * 2, 0, 0.9]],
];
const pose = (t: number): Pose => {
  const P = POSES(); if (t <= P[0][0]) return P[0][1];
  for (let i = 1; i < P.length; i++) if (t < P[i][0]) { const k = easeIO((t - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[i - 1][1].map((v, j) => lerp(v, P[i][1][j], k)) as Pose; }
  return P[P.length - 1][1];
};
export const buildPhone = (): Shot => {
  setMarkPaths(MARK_SVG);
  const {scene, cam} = baseScene(34); const bg = background(cam, 'violet');
  const ph = makePhone(); const rig = new THREE.Group(); rig.add(ph.group); scene.add(rig);
  const d = dust(260, 28, 0xD6B8F8, 0.06, 4); scene.add(d);
  // verify: the shield badge lifts out of the screen
  const shield = shieldBadge(); ph.group.add(shield);
  // earn: ITLG coins burst out of the mine button
  const R0 = rng(21); const coins = Array.from({length: 16}, (_, i) => { const c = coin(i % 5 === 4 ? 'itl' : 'itlg', 0.42); scene.add(c);
    return {c, vx: (R0() - 0.5) * 7, vy: 3 + R0() * 4.5, vz: 2 + R0() * 4, spin: (R0() - 0.5) * 14, d: R0() * 0.35}; });
  // group: friends orbit the phone, linked to it
  const orbs = [[260, 'A'], [30, 'K'], [130, 'M'], [330, 'Z'], [190, 'T'], [60, 'O']].map(([h, s]) => { const o = personOrb(h as number, s as string); scene.add(o); return o; });
  const linkPos = new Float32Array(orbs.length * 6);
  const links = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({color: 0xB9B4FF, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, toneMapped: false, depthWrite: false}));
  links.geometry.setAttribute('position', new THREE.BufferAttribute(linkPos, 3)); scene.add(links);
  // spend: the virtual card leaves the phone
  const card = virtualCard(); scene.add(card);
  const qA = new THREE.Quaternion(), qB = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.22, -0.42, 0.1)), qS = new THREE.Quaternion(), sA = new THREE.Vector3();
  // dapps: real DApp icons orbit
  const tiles = ['img/lending-icon.png', 'img/staking-icon.png', 'img/bitflip-icon.png', 'img/lucky-linker-icon.png', 'img/linker-map-icon.png', 'img/explorer-icon.png', 'img/gift-card-icon.png', 'img/mobile-top-up-icon.png']
    .map((s) => { const g = dappTile(s, 0.95); scene.add(g); return g; });
  const tmp = new THREE.Vector3();
  return {
    scene, cam, bloom: [0.4, 0.5, 0.92],
    update: (t) => {
      // background moods per section
      const pal: [number, string][] = [[SC.verify[0], 'violet'], [SC.earn[0], 'earn'], [SC.group[0], 'group'], [SC.send[0], 'violet'], [SC.spend[0], 'pay'], [SC.dapps[0], 'dapps'], [SC.tox[0], 'night'], [SC.x[0], 'x']];
      let pi = 0; for (let i = 0; i < pal.length; i++) if (t >= pal[i][0]) pi = i;
      const pk = pi > 0 ? ease(k01(t, pal[pi][0] - 0.2, pal[pi][0] + 0.6)) : 1;
      bg.apply((pi > 0 ? pal[pi - 1][1] : pal[0][1]) as never, pal[pi][1] as never, pk); bg.set(t, 1);
      // pose the phone (+ a breathing float)
      const [x, y, z, rx, ry, rz, s] = pose(t);
      rig.position.set(x, y + Math.sin(t * 1.3) * 0.05, z); rig.rotation.set(rx + Math.sin(t * 0.9) * 0.015, ry + Math.sin(t * 0.7) * 0.03, rz); rig.scale.setScalar(s);
      rig.updateMatrixWorld(true);
      drawPhone(ph.ctx, t); ph.texture.needsUpdate = true;
      cam.position.set(0, 0, 16); cam.lookAt(0, -0.2, 0);
      // verify badge
      const vb = E('L04', 0) - 0.35; const bk = t > vb && t < SC.earn[0] + 0.3 ? pop(t - vb, 8, 0.45) : 0; const bo = ease(k01(t, SC.earn[0] - 0.2, SC.earn[0] + 0.3));
      shield.visible = bk > 0.001; shield.scale.setScalar(Math.max(0.001, bk * 0.75 * (1 - bo))); shield.position.set(lerp(0.6, 1.2, ease(k01(t, vb, vb + 0.6))), lerp(0.5, 2.75, ease(k01(t, vb, vb + 0.6))), 1.3);
      shield.rotation.set(0.1, Math.sin(t * 2) * 0.35 - 0.3, 0);
      // coins
      const tap = S('L05', 1) + 0.12; const btn = scr(195, 650);
      coins.forEach((o, i) => { const a = t - tap - o.d; o.c.visible = a > 0 && t < SC.group[0] + 0.4; if (!o.c.visible) return;
        tmp.copy(btn).applyMatrix4(ph.group.matrixWorld);
        o.c.position.set(tmp.x + o.vx * a * 0.6, tmp.y + o.vy * a - 2.6 * a * a, tmp.z + o.vz * a * 0.7);
        o.c.rotation.set(o.spin * a * 0.3, o.spin * a, 0.3); o.c.scale.setScalar(0.42 * Math.min(1, a * 5) * (1 - ease(k01(t, SC.group[0] - 0.1, SC.group[0] + 0.4)))); });
      // friends
      const g0 = SC.group[0]; const gk = ease(k01(t, g0 + 0.2, g0 + 1.0)) * (1 - ease(k01(t, SC.send[0] - 0.3, SC.send[0] + 0.2)));
      const fill = ease(k01(t, S('L06', 0) + 1.0, S('L06', 0) + 2.2));
      orbs.forEach((o, i) => { const a = i / orbs.length * Math.PI * 2 + t * 0.55; const r = 3.0 + 0.2 * Math.sin(t * 2 + i);
        o.visible = gk > 0.01; o.position.set(rig.position.x + Math.cos(a) * r, rig.position.y + 0.8 + Math.sin(a) * r * 0.55, Math.sin(a) * 1.4 + 0.8);
        o.scale.setScalar(Math.max(0.001, pop(t - g0 - 0.2 - i * 0.08, 9, 0.45) * gk * (i < 3 || fill * 3 > i - 3 ? 0.8 : 0.0001)));
        linkPos.set([rig.position.x, rig.position.y + 0.6, 0.6, o.position.x, o.position.y, o.position.z], i * 6); });
      links.visible = gk > 0.01; (links.material as THREE.LineBasicMaterial).opacity = 0.6 * gk; links.geometry.attributes.position.needsUpdate = true;
      // card: leaves the slot (scaled to it), spins once and hangs in front, right of the phone
      const c0 = S('L09', 0) + 0.25; const ck = ease(k01(t, c0, c0 + 1.0)); const cout = easeIn(k01(t, SC.dapps[0] - 0.35, SC.dapps[0] + 0.25));
      card.visible = t >= c0 && cout < 1;
      if (card.visible) {
        const from = scr(195, 226).applyMatrix4(ph.group.matrixWorld); ph.group.getWorldQuaternion(qA); ph.group.getWorldScale(sA);
        card.position.set(lerp(from.x, 0.88, ck) + cout * 5, lerp(from.y, 0.75, ck) + Math.sin(t * 1.6) * 0.05 * ck, lerp(from.z + 0.02, 2.6, ck));
        card.quaternion.copy(qA).slerp(qB, ck); qS.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 2 * ck + Math.sin(t) * 0.06 * ck); card.quaternion.multiply(qS);
        card.scale.setScalar(lerp(0.81 * sA.x, 0.66, ck));
      }
      // dapp tiles
      const t0 = SC.dapps[0] + 0.3; const tk = 1 - ease(k01(t, SC.tox[0] - 0.2, SC.tox[0] + 0.4));
      tiles.forEach((g, i) => { const a = t - t0 - i * 0.07; g.visible = a > 0 && tk > 0.01; if (!g.visible) return;
        const ang = i / tiles.length * Math.PI * 2 + (t - t0) * 0.5; const e = ease(clamp(a / 0.8));
        const from = scr(195, 300).applyMatrix4(ph.group.matrixWorld);
        g.position.set(lerp(from.x, Math.cos(ang) * 2.55, e), lerp(from.y, rig.position.y + 1.2 + Math.sin(ang) * 2.5, e), lerp(from.z, 1.6 + Math.sin(ang) * 0.9, e));
        g.rotation.set(Math.sin(t + i) * 0.3, Math.cos(t * 0.8 + i) * 0.5, Math.sin(t * 0.6 + i) * 0.2); g.scale.setScalar(0.95 * pop(a, 9, 0.5) * tk); });
      d.rotation.y = t * 0.02;
    },
  };
};

// ======================================================================= 4. $ITLG: the genesis coin
export const buildItlg = (): Shot => {
  const {scene, cam} = baseScene(34); const bg = background(cam, 'gold');
  const big = coin('itlg', 1.7); scene.add(big);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.02, 8, 160), MAT.glow(0xFFE7A3, 0.55)); scene.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.015, 8, 160), MAT.glow(0xB9B4FF, 0.6)); scene.add(ring2);
  // small coins stay out of the headline and chip band (world y -3.2 .. 0.2)
  const R0 = rng(31); const small = Array.from({length: 14}, (_, i) => { const c = coin(i % 3 ? 'itlg' : 'itl', 0.32); scene.add(c); return {c, a: R0() * 6.28, r: 4 + R0() * 2.4, y: i % 3 === 2 ? -3.8 - R0() * 1.4 : 0.6 + R0() * 3.6, z: -1 - R0() * 5, s: 0.4 + R0()}; });
  const glow = new THREE.PointLight(0xFFC94A, 0, 14); glow.position.set(0, 0, 4); scene.add(glow);
  const d = dust(260, 30, 0xFFE7A3, 0.07, 12); scene.add(d);
  const t0 = SC.itlg[0];
  return {
    scene, cam, bloom: [0.32, 0.5, 0.93], exposure: 0.92,
    update: (t) => {
      bg.set(t, 1); const a = t - t0;
      const p = pop(a, 6.5, 0.45); big.scale.setScalar(Math.max(0.0001, p) * 1.7);
      big.rotation.set(0.25 + Math.sin(t) * 0.05, (1 - ease(k01(a, 0, 1.4))) * Math.PI * 4 + Math.sin(t * 0.8) * 0.35, 0);
      big.position.set(0, 2.05 + Math.sin(t * 1.3) * 0.08, 0);
      ring.rotation.set(1.25, 0, t * 0.4); ring.position.copy(big.position); ring.scale.setScalar(ease(k01(a, 0.2, 1.0)));
      ring2.rotation.set(1.1, 0.3, -t * 0.3); ring2.position.copy(big.position); ring2.scale.setScalar(ease(k01(a, 0.35, 1.2)));
      small.forEach((o, i) => { const v = ease(k01(a, 0.3 + i * 0.04, 1.0 + i * 0.04)); o.c.position.set(Math.cos(o.a + t * 0.3 * o.s) * o.r, o.y + Math.sin(t + i) * 0.2, o.z);
        o.c.rotation.set(t * o.s, t * o.s * 1.3, 0); o.c.scale.setScalar(Math.max(0.0001, 0.32 * v)); });
      glow.intensity = 6 * ease(k01(a, 0, 0.6));
      const ex = easeIn(k01(t, SC.itlg[1] - 0.35, SC.itlg[1] + 0.15));
      cam.position.set(Math.sin(t * 0.3) * 0.5, 0.4, lerp(lerp(18, 15, ease(k01(a, 0, 3))), 6, ex)); cam.lookAt(0, 0.6, 0);
      d.rotation.y = t * 0.03;
    },
  };
};

// ======================================================================= 5. end card: the mark over the human network
export const buildEnd = (): Shot => {
  const {scene, cam} = baseScene(34); const bg = background(cam, 'night');
  const tile = markTile(2.2); scene.add(tile);
  const globe = makeGlobe(3.2); scene.add(globe.group);
  const net = network(120, 3.45, 3); globe.group.add(net.group);
  const d = dust(300, 30, 0xD6B8F8, 0.06, 15); scene.add(d);
  const t0 = SC.end[0];
  return {
    scene, cam, bloom: [0.45, 0.5, 0.9], exposure: 0.9,
    update: (t) => {
      bg.set(t, 1); const a = t - t0;
      tile.scale.setScalar(Math.max(0.0001, pop(a - 0.05, 7.5, 0.45)) * 0.95); tile.rotation.set(Math.sin(t * 0.9) * 0.08, (1 - ease(k01(a, 0, 1.2))) * Math.PI * 2 + Math.sin(t * 0.7) * 0.18, 0);
      tile.position.set(0, 2.85, 2);
      globe.group.position.set(0, -4.6, -2); globe.group.rotation.set(0.35, t * 0.12, 0); net.update(ease(k01(a, 0.2, 2.2)), t);
      cam.position.set(0, 0.2, lerp(16, 15, ease(k01(a, 0, 5)))); cam.lookAt(0, 0.2, 0);
      d.rotation.y = t * 0.02; void smooth;
    },
  };
};
