// The film's 3D worlds. Each update(t) takes ABSOLUTE film time in seconds.
import {
  THREE, Shot, baseScene, background, logoW, tile, appIcon, badge, makeVivid, makePhone, makeGlobe, coin, makeRoad, gate, exitSign,
  walletCard, clapper, MAT, pop, stretch, ease, easeIO, clamp, lerp, smooth, rng,
} from './engine';
import {C, SC, VO} from './theme';

export const PLATFORMS: {name: string; line: string; ic: string; acc: string; d: string}[] = [
  {name: 'WorldSpace', line: 'Find your people', ic: 'users', acc: C.teal, d: 'connect'},
  {name: 'WorldMeet', line: 'One link for every call', ic: 'video', acc: C.teal, d: 'connect'},
  {name: 'Xstream', line: 'Live battles you can back', ic: 'radio', acc: C.violet, d: 'ent'},
  {name: 'Vision', line: 'Our films, watched together', ic: 'film', acc: C.violet, d: 'ent'},
  {name: 'AI Studio', line: 'Direct your first film', ic: 'clapperboard', acc: C.violet, d: 'ent'},
  {name: 'Arcade', line: 'Play for the streak', ic: 'gamepad-2', acc: C.violet, d: 'ent'},
  {name: 'WorldStore', line: 'Buy and sell, safely', ic: 'shopping-bag', acc: C.green, d: 'life'},
  {name: 'Worldwork', line: 'Trades near you', ic: 'wrench', acc: C.green, d: 'life'},
  {name: 'Mastery Academy', line: 'Eight schools, one path', ic: 'graduation-cap', acc: C.green, d: 'life'},
  {name: 'WorldHealth', line: 'See a doctor, anywhere', ic: 'stethoscope', acc: C.green, d: 'life'},
  {name: 'E-Embassy', line: 'Visas and flights, sorted', ic: 'plane-takeoff', acc: C.green, d: 'life'},
  {name: 'Forex', line: 'The pairs that move the world', ic: 'arrow-left-right', acc: C.gold, d: 'markets'},
  {name: 'Crypto', line: 'Spot and perps, round the clock', ic: 'bitcoin', acc: C.gold, d: 'markets'},
  {name: 'WorldSports', line: 'Own sport like stock · Soon', ic: 'trophy', acc: C.gold, d: 'markets'},
  {name: 'Prediction Market', line: 'Call it before it happens', ic: 'target', acc: C.gold, d: 'markets'},
];

// ======================================================================= 1. chaos: one life, fifteen apps
export const buildChaos = (): Shot => {
  const {scene, cam} = baseScene(36);
  const bg = background(cam, 'problem');
  const phone = makePhone(); scene.add(phone.group);
  const APPS: [string, number][] = [['message-circle', 0x2F6BFF], ['credit-card', 0x16C47F], ['chart-candlestick', 0xFF9F43], ['video', 0x7B5CFF], ['shopping-bag', 0xFF4F7B],
    ['stethoscope', 0x19B8C9], ['plane-takeoff', 0x3D8BFF], ['gamepad-2', 0xB34DFF], ['film', 0xFF5D3B], ['graduation-cap', 0x2DBE6C], ['wrench', 0xF2A007],
    ['bitcoin', 0xF7931A], ['users', 0x4A6CF7], ['radio', 0xFF3B6B], ['target', 0x13B49A]];
  const NUM = [3, 12, 7, 24, 1, 9, 5, 18, 2, 6, 4, 31, 8, 15, 11];
  const r = rng(11);
  const icons = APPS.map(([ic, col], i) => {
    void 0;
    const g = new THREE.Group(); const a = appIcon(ic, col); g.add(a); const b = badge(NUM[i]); b.position.set(0.48, 0.48, 0.12); g.add(b); scene.add(g);
    const ang = (i / 15) * Math.PI * 2 + 0.4; const rad = 2.5 + r() * 1.1;
    return {g, home: new THREE.Vector3(Math.cos(ang) * rad * 0.95, Math.sin(ang) * rad * 0.95 - 2.0, -1 + r() * 2.6), ph: r() * 6, spin: (r() - 0.5) * 0.8, b};
  });
  const t0 = VO.L01, fifteen = t0 + 0.86, chat = VO.L02 + 0.03, pay = VO.L02 + 0.62, trade = VO.L02 + 1.4, crack = SC.chaos[1] - 1.35;
  const heroes = [[0, chat], [1, pay], [2, trade]] as const;
  return {
    scene, cam, bloom: [0.35, 0.45, 0.97],
    update: (t) => {
      bg.set(t);
      const stress = clamp((t - chat) / (crack - chat)) ** 1.3;
      const shakeA = stress * 0.06 + (t > crack ? 0.18 * smooth(crack, crack + 0.8, t) : 0);
      cam.position.set(Math.sin(t * 37) * shakeA, Math.cos(t * 29) * shakeA, lerp(15.5, 12.2, easeIO(t / (crack + 0.6))));
      cam.lookAt(0, -0.6, 0);
      const pp = pop(t - 0.15, 8, 0.5);
      phone.group.scale.setScalar(0.68 * pp); phone.group.position.y = -1.55; phone.group.rotation.set(Math.sin(t * 1.7) * 0.06, Math.sin(t * 1.2) * 0.18, Math.sin(t * 2.1) * 0.03 + Math.sin(t * 40) * 0.02 * stress);
      phone.draw({t, stress, look: Math.sin(t * 2.3) * (0.4 + stress * 0.6), crack: clamp((t - crack) / 0.9)});
      icons.forEach((o, i) => {
        const st = fifteen + i * 0.07; const k = pop(t - st, 10, 0.38);
        const out = o.home.clone(); out.x += Math.sin(t * 2 + o.ph) * 0.15 * (1 + stress * 2); out.y += Math.cos(t * 2.4 + o.ph) * 0.15 * (1 + stress * 2);
        // the three named apps jump forward one after the other
        let fwd = 0; heroes.forEach(([hi, ht]) => { if (hi === i) fwd = pop(t - ht, 9, 0.45) * (1 - smooth(ht + 1.1, ht + 1.5, t)); });
        // at the crack, everything gets pulled into the phone's light
        const suck = smooth(crack + 0.3, crack + 1.25, t);
        const p = out.clone().lerp(new THREE.Vector3(0, -1.0, 3), fwd * 0.62).lerp(new THREE.Vector3(0, -1.5, 0.5), suck);
        o.g.position.copy(new THREE.Vector3(0, 0, 0).lerp(p, k));
        const s = (0.95 + fwd * 1.0) * (1 - suck * 0.85) * k; const sq = stretch(t - st, 10, 0.38, 0.18);
        o.g.scale.set(s / Math.sqrt(sq), s * sq, s);
        o.g.rotation.set(Math.sin(t * 1.9 + o.ph) * 0.25, Math.sin(t * 1.4 + o.ph) * 0.35 + o.spin * (1 - fwd), Math.sin(t * 2.6 + o.ph) * 0.12 * (1 + stress * 3) + suck * 6);
        o.b.scale.setScalar(pop(t - st - 0.25, 12, 0.35) * (1 + 0.25 * Math.max(0, Math.sin(t * 9 + o.ph)) * stress));
      });
    },
  };
};

// ======================================================================= 2. hub: the W, the globe, 15 tiles, Vivid is born
export const buildHub = (): Shot => {
  const {scene, cam} = baseScene(38);
  const bg = background(cam, 'gold');
  const W0 = SC.title[0];
  const w = logoW(0.85); scene.add(w);
  const globe = makeGlobe(3.4); scene.add(globe.group);
  // the 15 apps arrive from the crack and fall into the W
  const fall = [0x2F6BFF, 0x16C47F, 0xFF9F43, 0x7B5CFF, 0xFF4F7B, 0x19B8C9, 0x3D8BFF, 0xB34DFF, 0xFF5D3B, 0x2DBE6C, 0xF2A007, 0xF7931A, 0x4A6CF7, 0xFF3B6B, 0x13B49A]
    .map((col, i) => { const g = appIcon(['message-circle', 'credit-card', 'chart-candlestick', 'video', 'shopping-bag', 'stethoscope', 'plane-takeoff', 'gamepad-2', 'film', 'graduation-cap', 'wrench', 'bitcoin', 'users', 'radio', 'target'][i], col); scene.add(g); return g; });
  const tiles = PLATFORMS.map((p) => { const k = tile(p.name, p.line, p.acc, p.ic); scene.add(k); return k; });
  const viv = makeVivid(); scene.add(viv.group);
  const tilesAt = VO.L04 + 2.39, vividAt = VO.L05 + 0.1, end = SC.orbit[1];
  const ring = (i: number, t: number) => { const a = (i / 15) * Math.PI * 2 + 0.3 + (t - tilesAt) * 0.12; return new THREE.Vector3(Math.cos(a) * 2.75, 1.95 + Math.sin(a) * 2.85, Math.sin(a * 2) * 0.9 - 1.0 + Math.cos(a) * 1.2); };
  return {
    scene, cam, bloom: [0.55, 0.5, 0.9],
    update: (t) => {
      bg.set(t);
      const lt = t - W0;
      // camera: tight on the W, pull back to reveal the globe, then settle for the tiles; dive at the end
      const reveal = easeIO((t - (VO.L03 + 2.1)) / 2.6);
      const dive = easeIO((t - (end - 0.7)) / 0.7);
      cam.position.set(Math.sin(lt * 0.25) * 0.6, lerp(0.6, 1.4, reveal) - dive * 2, lerp(8.5, 17, reveal) - dive * 9);
      cam.lookAt(0, lerp(0.3, 0.6, reveal) - dive * 2.5, 0);
      // W: born from the flash, faces the camera as WorldStreet is named
      const wp = pop(lt - 0.15, 7, 0.45);
      w.scale.setScalar(0.85 * wp * lerp(1.15, 1.0, reveal));
      w.position.set(0, lerp(0.35, 1.1, reveal), lerp(0, 1.4, reveal));
      w.rotation.set(0.1 * reveal, lerp(-0.9, -0.05, ease(lt / 2.2)) + Math.sin(lt * 0.6) * 0.12 * reveal, 0);
      // apps fall into the W
      fall.forEach((g, i) => {
        const a = (i / 15) * Math.PI * 2; const k = easeIO(clamp((lt - i * 0.02) / 0.75));
        const from = new THREE.Vector3(Math.cos(a) * 5, Math.sin(a) * 7, 3); g.position.copy(from.lerp(new THREE.Vector3(0, 0.35, 0), k));
        g.scale.setScalar(0.8 * (1 - k)); g.rotation.set(k * 5 + i, k * 3, k * 7); g.visible = k < 1;
      });
      // globe rises behind
      globe.group.position.set(0, lerp(-9, -3.2, reveal), -4.5); globe.group.rotation.set(0.3, lt * 0.08 + 1.2, 0.08);
      globe.mat.uniforms.glow.value = 0.4 + 0.9 * reveal;
      tiles.forEach((k, i) => {
        const st = tilesAt + i * 0.08; const pp = pop(t - st, 10, 0.4);
        const p = ring(i, t); k.position.copy(new THREE.Vector3(0, 1.4, 1).lerp(p, pp));
        k.lookAt(cam.position);
        k.scale.setScalar(Math.max(0.001, pp * (0.5 + 0.14 * (Math.cos((i / 15) * Math.PI * 2 + 0.3 + (t - tilesAt) * 0.12) + 1) / 2)));
      });
      // Vivid pops out of the W's light
      const vp = pop(t - vividAt, 8, 0.4); const sq = stretch(t - vividAt, 8, 0.4, 0.22);
      viv.group.position.copy(new THREE.Vector3(0, 1.1, 1.5).lerp(new THREE.Vector3(1.4, 0.25, 5.0), ease((t - vividAt) / 0.9)));
      viv.group.scale.setScalar(Math.max(0.001, 0.7 * vp)); viv.group.rotation.y = -0.3;
      viv.pose({t, squash: sq, happy: t > vividAt + 0.8 && t < vividAt + 2.6 ? 1 : 0, wave: smooth(vividAt + 0.9, vividAt + 1.2, t) * (1 - smooth(vividAt + 2.4, vividAt + 2.7, t)),
        lookX: -0.2, lookY: 0.15});
      viv.group.visible = t > vividAt;
    },
  };
};

// ======================================================================= 3. the street: four districts, fifteen exits
export const STREET = {
  v: 7, // units per second
  gates: [
    {d: 'connect', name: 'Connect Ave', sub: '2 exits', acc: C.teal, at: VO.L06 + 0.5},
    {d: 'ent', name: 'Entertainment Blvd', sub: '4 exits', acc: C.violet, at: VO.L08 + 0.7},
    {d: 'life', name: 'Lifestyle St', sub: '5 exits', acc: C.green, at: VO.L10 + 0.6},
    {d: 'markets', name: 'Markets Row', sub: '4 exits', acc: C.gold, at: VO.L13 + 0.55},
  ],
  // when each exit sign passes Vivid (just after its card appears)
  exits: [VO.L06 + 2.2, VO.L07 + 2.6, VO.L08 + 3.0, VO.L09 + 1.4, VO.L09 + 3.9, VO.L09 + 6.3, VO.L10 + 2.9, VO.L11 + 1.6, VO.L11 + 4.0,
    VO.L12 + 2.0, VO.L12 + 4.5, VO.L13 + 2.4, VO.L13 + 3.6, VO.L13 + 4.3, VO.L14 + 2.3],
};
export const buildStreet = (): Shot => {
  const {scene, cam, rim} = baseScene(40);
  const bg = background(cam, 'connect');
  scene.fog = new THREE.Fog(0x050404, 40, 120);
  const road = makeRoad(320); scene.add(road.group);
  const viv = makeVivid(); viv.group.scale.setScalar(0.55); scene.add(viv.group);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: 0.45, depthWrite: false}));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; scene.add(shadow);
  const gates = STREET.gates.map((g) => { const o = gate(g.name, g.acc, g.sub); scene.add(o); return {o, ...g}; });
  const signs = PLATFORMS.map((p, i) => { const s = exitSign(i + 1, p.name, p.line, p.acc, p.ic); scene.add(s.group); return s; });
  // Connect Ave: glowing arcs between the buildings' rooftops (calls crossing the world)
  const arcs = Array.from({length: 7}, (_, i) => {
    const r = rng(40 + i); const x0 = (r() - 0.5) * 30, x1 = (r() - 0.5) * 30, z = -r() * 50;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x0, 0, z), new THREE.Vector3((x0 + x1) / 2, 9 + r() * 6, z - 6), new THREE.Vector3(x1, 0, z - 12));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.05, 8), MAT.flat(C.teal)); scene.add(m); return {m, z};
  });
  // Markets Row: candlestick towers rising on both sides
  const NC = 70; const candleGeo = new THREE.BoxGeometry(1, 1, 1);
  const candles = new THREE.InstancedMesh(candleGeo, new THREE.MeshBasicMaterial({toneMapped: false, transparent: true, opacity: 0.92}), NC);
  const cr = rng(7); const cdata = Array.from({length: NC}, (_, i) => ({x: (i % 2 ? 1 : -1) * (4.6 + cr() * 5), dz: i * 1.4, h: 1 + cr() * 6, up: cr() > 0.3, w: 0.45 + cr() * 0.25}));
  cdata.forEach((c, i) => candles.setColorAt(i, new THREE.Color(c.up ? (cr() > 0.5 ? '#5BE49B' : '#FFC21F') : '#FF5D73')));
  scene.add(candles);
  const edgeCols: Record<string, string> = {connect: C.teal, ent: C.magenta, life: C.green, markets: C.gold};
  const edgeMats = road.group.children.filter((c) => (c as THREE.Mesh).geometry?.type === 'BoxGeometry' && (c as THREE.Mesh).geometry !== undefined && !(c as THREE.InstancedMesh).isInstancedMesh)
    .map((c) => (c as THREE.Mesh).material as THREE.MeshBasicMaterial);
  const z = (ta: number, t: number) => STREET.v * (ta - t);
  // camera per district
  const CAMS: Record<string, [number[], number[]]> = {
    connect: [[0, 3.0, 7.8], [0, 2.3, -8]],
    ent: [[1.6, 1.9, 6.4], [-1.5, 2.9, -8]],
    life: [[0, 5.0, 8.6], [0, 0.6, -8]],
    markets: [[-1.6, 2.0, 6.7], [1.5, 2.9, -8]],
  };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  const D = ['connect', 'ent', 'life', 'markets'];
  return {
    scene, cam, bloom: [0.45, 0.5, 0.92],
    update: (t) => {
      bg.set(t);
      // which district: switch as each gate passes, with a 0.9 s blend
      let di = 0; STREET.gates.forEach((g, i) => { if (t >= g.at - 0.9) di = i; });
      const g0 = STREET.gates[di]; const prev = D[Math.max(0, di - 1)]; const cur = D[di];
      const k = di === 0 ? 1 : easeIO((t - (g0.at - 0.9)) / 0.9);
      bg.apply(prev as never, cur as never, k);
      const [pA, lA] = CAMS[prev], [pB, lB] = CAMS[cur];
      const sway = Math.sin(t * 0.7) * 0.35;
      cam.position.set(lerp(pA[0], pB[0], k) + sway, lerp(pA[1], pB[1], k) + Math.sin(t * 1.1) * 0.12, lerp(pA[2], pB[2], k));
      cam.lookAt(lerp(lA[0], lB[0], k), lerp(lA[1], lB[1], k), lerp(lA[2], lB[2], k));
      const ec = new THREE.Color(edgeCols[prev]).lerp(new THREE.Color(edgeCols[cur]), k);
      edgeMats.forEach((m) => m.color.copy(ec)); rim.color.copy(ec);
      // the road moves under Vivid
      road.setOffset(-t * STREET.v);
      viv.group.position.set(Math.sin(t * 0.9) * 0.45, 1.45, 0); viv.group.rotation.set(0.1, Math.sin(t * 0.9 + 1) * 0.18, Math.sin(t * 0.9) * 0.1);
      // Vivid glances at each exit as it passes
      let look = 0; STREET.exits.forEach((ta, i) => { const dt = t - ta; if (Math.abs(dt) < 1.2) look += (i % 2 ? 1 : -1) * Math.cos((dt / 1.2) * Math.PI / 2) * 0.9; });
      viv.pose({t, lookX: look, lookY: 0.1, happy: 0});
      shadow.position.x = viv.group.position.x; (shadow.material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(t * 2.4) * 0.05;
      gates.forEach((g) => { const away = easeIO((t - (g.at + 0.15)) / 0.55); g.o.position.set(0, 0, z(g.at, t)); g.o.scale.set(1, Math.max(0.001, 1 - away), 1); g.o.visible = g.o.position.z < 9 && away < 1; });
      signs.forEach((s, i) => {
        const side = i % 2 ? 1 : -1; const zz = z(STREET.exits[i], t);
        s.group.position.set(side * 4.2, 0, zz); s.group.rotation.y = side * 0.5; s.group.visible = zz < 9 && zz > -110;
        // signs spring up as they pass the camera
        const up = pop((STREET.exits[i] - 1.3) <= t ? t - (STREET.exits[i] - 1.25) : -1, 8, 0.45); s.group.scale.setScalar(Math.max(0.001, up));
      });
      arcs.forEach((a) => { a.m.position.z = z(STREET.gates[0].at, t) - 20 + a.z; a.m.visible = t < STREET.gates[1].at + 1; });
      // candles rise as Markets Row arrives
      const mStart = STREET.gates[3].at;
      cdata.forEach((c, i) => {
        const zz = z(mStart + 0.4, t) - c.dz + 8; const rise = easeIO(clamp((t - mStart + 0.6 - i * 0.02) / 1.2));
        const h = c.h * Math.max(0.001, rise);
        ps.set(c.x, h / 2, zz); sc.set(c.w, h, c.w); m4.compose(ps, q, sc); candles.setMatrixAt(i, m4);
      });
      candles.instanceMatrix.needsUpdate = true; candles.visible = t > mStart - 3;
    },
  };
};

// ======================================================================= 4. the universal wallet
export const buildWallet = (): Shot => {
  const {scene, cam} = baseScene(38);
  const bg = background(cam, 'gold');
  const card = walletCard(); scene.add(card.group);
  const T0 = SC.wallet[0];
  const income = [{at: VO.L15 + 0.35, amt: 180, line: '+$180.00 from Xstream', sym: '$'}, {at: VO.L15 + 1.05, amt: 250, line: '+$250.00 from Worldwork', sym: '$'},
    {at: VO.L15 + 1.75, amt: 34.48, line: '+$34.48 prediction payout', sym: '$'}];
  const coins = income.map((c) => { const g = coin(c.sym); scene.add(g); return g; });
  const cur = ['$', '£', '€', '₦', '₵']; const curCoins = cur.map((s) => { const g = coin(s); scene.add(g); return g; });
  const kash = coin('W', '#3a2400'); scene.add(kash);
  const kashAt = VO.L16 + 4.5;
  return {
    scene, cam, bloom: [0.45, 0.5, 0.94],
    update: (t) => {
      bg.set(t);
      const lt = t - T0;
      cam.position.set(Math.sin(lt * 0.3) * 0.8, 0.4, lerp(15.5, 13, easeIO(lt / 9))); cam.lookAt(0, 0.2, 0);
      const cp = pop(lt - 0.1, 7, 0.5);
      const kAway = easeIO((t - (kashAt - 0.2)) / 0.7);
      card.group.position.set(0, lerp(-1.8, 0.9, ease(lt / 1.2)) + kAway * 1.1, -kAway * 1.0); card.group.scale.setScalar(Math.max(0.001, cp * (1 - 0.1 * kAway)));
      card.group.rotation.set(-0.14 + Math.sin(lt * 0.8) * 0.05, 0.3 * Math.cos(lt * 0.45), 0.05);
      let bal = 965.92, line = '';
      income.forEach((c, i) => {
        const k = clamp((t - (c.at - 0.55)) / 0.55); const g = coins[i];
        const from = new THREE.Vector3([-5.5, 5.5, -5][i], [1.6, 1.0, -2.6][i], 3);
        g.position.copy(from.lerp(new THREE.Vector3(0, 0.9, 0.5), easeIO(k))); g.rotation.set(0.3, t * 6 + i, 0.2); g.scale.setScalar(0.6 * (1 - smooth(0.85, 1, k)));
        g.visible = k > 0 && k < 1;
        const land = clamp((t - c.at) / 0.5); bal += c.amt * ease(land); if (t > c.at) line = c.line;
      });
      const chipsAt = VO.L16 + 0.07; const chips = Math.min(5, Math.max(0, Math.floor((t - chipsAt) / 0.43) + 1));
      card.draw(bal, line, t < chipsAt ? 0 : chips, Math.max(0, chips - 1));
      curCoins.forEach((g, i) => {
        const st = chipsAt + i * 0.43; const k = pop(t - st, 9, 0.42);
        // a row of currency coins between the card and the Hold / Send / Convert buttons
        g.position.set((i - 2) * 0.77, -1.17 - (1 - k) * 1.0, 1.0);
        g.scale.setScalar(Math.max(0.001, 0.3 * k * (1 - smooth(kashAt - 0.3, kashAt, t)))); g.rotation.set(0.15, Math.sin(t * 1.6 + i) * 0.5, 0);
      });
      const kp = pop(t - kashAt, 7, 0.4);
      kash.position.set(0, lerp(5, 0.25, ease((t - kashAt) / 0.9)), 3.4); kash.scale.setScalar(Math.max(0.001, 0.9 * kp)); kash.rotation.set(0.1, (t - kashAt) * 5 * Math.exp(-(t - kashAt) * 0.8) + 0.3, 0);
      kash.visible = t > kashAt;
    },
  };
};

// ======================================================================= 5. ask Vivid
// the chat after the line: two questions, each answered with the platform that solves it
export const ASK = (() => { const q1 = VO.L17 + 3.25; return {q1, a1: q1 + 0.8, q2: q1 + 2.0, a2: q1 + 2.8}; })();
export const buildAsk = (): Shot => {
  const {scene, cam} = baseScene(36);
  const bg = background(cam, 'connect');
  const viv = makeVivid(); scene.add(viv.group);
  // the fifteen apps from the cold open come back, calm and in order, as a ring around Vivid
  const COLS = [0x2F6BFF, 0x16C47F, 0xFF9F43, 0x7B5CFF, 0xFF4F7B, 0x19B8C9, 0x3D8BFF, 0xB34DFF, 0xFF5D3B, 0x2DBE6C, 0xF2A007, 0xF7931A, 0x4A6CF7, 0xFF3B6B, 0x13B49A];
  const minis = PLATFORMS.map((p, i) => { const k = appIcon(p.ic, COLS[i]); scene.add(k); return k; });
  const T0 = SC.ask[0]; const knows = VO.L17 + 1.83; const {q1, a1, q2, a2} = ASK;
  const HERO = new THREE.Vector3(0, 0.0, 0), SIDE1 = new THREE.Vector3(1.1, 1.07, 0.3), SIDE2 = new THREE.Vector3(1.1, -0.66, 0.3);
  return {
    scene, cam, bloom: [0.4, 0.5, 0.93],
    update: (t) => {
      bg.set(t);
      const lt = t - T0;
      cam.position.set(Math.sin(lt * 0.3) * 0.25, 0.6, lerp(10.6, 9.8, easeIO(lt / 8))); cam.lookAt(0, 0.4, 0);
      const vp = pop(lt - 0.05, 7, 0.45);
      // hero in the middle for the line, then it hops beside each answer it gives
      const h1 = easeIO((t - (a1 - 0.55)) / 0.5), h2 = easeIO((t - (a2 - 0.5)) / 0.45);
      const p = HERO.clone().lerp(SIDE1, h1).lerp(SIDE2, h2);
      p.y += Math.sin(h1 * Math.PI) * 0.6 + Math.sin(h2 * Math.PI) * 0.35;
      viv.group.position.copy(p); viv.group.scale.setScalar(Math.max(0.001, lerp(0.85, 0.34, h1) * vp));
      const lost = t > VO.L17 && t < VO.L17 + 1.0;
      const hop = stretch(t - (a1 - 0.05), 9, 0.4, 0.2) * stretch(t - (a2 - 0.05), 9, 0.4, 0.2);
      viv.pose({t, squash: hop, lookX: lost ? Math.sin((t - VO.L17) * 9) * 0.8 : h1 > 0.5 ? -0.75 : Math.sin(t * 0.8) * 0.15, lookY: 0.15,
        happy: t > VO.L17 + 0.8 && t < q1 + 0.2 ? 1 : t > a1 && t < a1 + 0.9 ? 1 : t > a2 ? 1 : 0,
        wave: smooth(VO.L17 + 0.8, VO.L17 + 1.0, t) * (1 - smooth(VO.L17 + 1.6, VO.L17 + 1.9, t))});
      viv.group.rotation.y = h1 > 0 ? -0.35 * h1 : Math.sin(t * 0.5) * 0.1;
      minis.forEach((k, i) => {
        const st = knows + i * 0.05; const pp = pop(t - st, 10, 0.45); const gone = easeIO((t - (q1 - 0.35 + i * 0.015)) / 0.45);
        const a = (i / 15) * Math.PI * 2 + Math.PI / 2 - (t - knows) * 0.5; const r = 1.6 * (1 - gone);
        k.position.set(Math.cos(a) * r, HERO.y + Math.sin(a) * r, 0.4 + Math.sin(a * 3 + t) * 0.15);
        k.scale.setScalar(Math.max(0.001, pp * (1 - gone) * 0.34)); k.rotation.set(Math.sin(t * 1.3 + i) * 0.2, Math.sin(t + i) * 0.3, Math.sin(a) * 0.12);
      });
    },
  };
};

// ======================================================================= 6. finale: the world, on one street
export const buildFinale = (): Shot => {
  const {scene, cam} = baseScene(38);
  const bg = background(cam, 'gold');
  const globe = makeGlobe(3.2); scene.add(globe.group);
  const ringG = new THREE.Group(); scene.add(ringG);
  const ringRoad = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.3, 4, 160), new THREE.MeshStandardMaterial({color: 0x0a0907, roughness: 0.5, metalness: 0.3})); ringRoad.scale.z = 0.12; ringG.add(ringRoad);
  [4.32, 4.88].forEach((r) => { const e = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 6, 200), MAT.flat(0xFFC21F)); ringG.add(e); });
  const dashes = Array.from({length: 60}, (_, i) => { const d = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.02), MAT.flat(0xFFD45A)); const a = (i / 60) * Math.PI * 2; d.position.set(Math.cos(a) * 4.6, Math.sin(a) * 4.6, 0.04); d.rotation.z = a + Math.PI / 2; ringG.add(d); return d; });
  void dashes;
  ringG.rotation.x = 1.15;
  const tiles = PLATFORMS.map((p) => { const k = tile(p.name, '', p.acc, p.ic, 1.8, 0.66); scene.add(k); return k; });
  const viv = makeVivid(); scene.add(viv.group);
  const w = logoW(0.9); scene.add(w);
  const T0 = SC.finale[0];
  return {
    scene, cam, bloom: [0.55, 0.55, 0.88],
    update: (t) => {
      bg.set(t);
      const lt = t - T0; const rise = easeIO(lt / 4.2);
      cam.position.set(Math.sin(lt * 0.2) * 1.2, lerp(1.6, 3.2, rise), lerp(11.5, 19.5, rise)); cam.lookAt(0, lerp(1.2, 0.6, rise), 0);
      globe.group.rotation.set(0.25, lt * 0.12 + 2.4, 0); globe.mat.uniforms.glow.value = 1.2;
      ringG.rotation.z = -lt * 0.35;
      // Vivid stays on the front of the ring while the road turns under it
      const va = Math.PI / 2 + Math.sin(lt * 0.6) * 0.18; const vp = new THREE.Vector3(Math.cos(va) * 4.6, Math.sin(va) * 4.6, 0.6).applyEuler(new THREE.Euler(1.15, 0, 0));
      viv.group.position.copy(vp); viv.group.scale.setScalar(0.42); viv.group.lookAt(cam.position);
      viv.pose({t, happy: lt > 2 ? 1 : 0, wave: smooth(VO.L19 + 0.2, VO.L19 + 0.5, t), lookY: 0.1});
      tiles.forEach((k, i) => {
        const a = (i / 15) * Math.PI * 2 + lt * 0.18; const pp = pop(lt - 0.2 - i * 0.04, 9, 0.45);
        k.position.set(Math.cos(a) * 7.2, 0.4 + Math.sin(a * 2) * 0.25, Math.sin(a) * 3.2 - 1);
        k.scale.setScalar(Math.max(0.001, pp)); k.lookAt(cam.position);
      });
      const wp = pop(t - (VO.L19 - 0.2), 8, 0.45);
      w.position.set(0, 4.9, 1.5); w.scale.setScalar(Math.max(0.001, 0.95 * wp)); w.rotation.y = Math.sin(lt * 0.7) * 0.2;
    },
  };
};
