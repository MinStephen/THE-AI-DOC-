// Shared three.js engine: one WebGL renderer + bloom for the whole film, and the factories every 3D shot is built from.
// Everything is a pure function of time, so any frame renders the same on any machine.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {staticFile} from 'remotion';
import {C, FONT, W, H, fontsReady} from './theme';

export {THREE, RoundedBoxGeometry};

// ---------------------------------------------------------------- renderer
let R: THREE.WebGLRenderer | null = null;
let composer: EffectComposer, renderPass: RenderPass, bloom: UnrealBloomPass;
export let ENV: THREE.Texture;
export const renderer = () => {
  if (R) return R;
  const canvas = document.createElement('canvas');
  R = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  R.setPixelRatio(1); R.setSize(W, H, false);
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(R); ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const rt = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, samples: 4});
  composer = new EffectComposer(R, rt); composer.setPixelRatio(1); composer.setSize(W, H);
  renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.45, 0.5, 0.9);
  composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass());
  return R;
};

export type Shot = {
  scene: THREE.Scene; cam: THREE.PerspectiveCamera; update: (t: number) => void;
  bloom?: [number, number, number]; // strength, radius, threshold
  exposure?: number;
};
export const renderShot = (s: Shot, t: number) => {
  renderer(); s.update(t);
  const [st, ra, th] = s.bloom ?? [0.45, 0.5, 0.9];
  bloom.strength = st; bloom.radius = ra; bloom.threshold = th;
  R!.toneMappingExposure = s.exposure ?? 1.05;
  renderPass.scene = s.scene; renderPass.camera = s.cam;
  composer.render();
  return R!.domElement;
};

// ---------------------------------------------------------------- async assets (fonts, icons, textures)
const icons = new Map<string, HTMLImageElement>();
export const ICONS = ['message-circle', 'credit-card', 'chart-candlestick', 'video', 'shopping-bag', 'stethoscope', 'plane-takeoff', 'gamepad-2', 'film',
  'graduation-cap', 'wrench', 'bitcoin', 'users', 'radio', 'target', 'clapperboard', 'map-pin', 'package', 'flame', 'heart', 'sparkles', 'gift', 'send',
  'repeat', 'wallet', 'bell', 'arrow-left-right', 'trophy', 'arrow-down-to-line', 'plus', 'check', 'badge-check', 'globe'];
const iconKey = (n: string, c: string, sw: number) => `${n}|${c}|${sw}`;
const loadIcon = async (n: string, c: string, sw = 2) => {
  const k = iconKey(n, c, sw);
  if (icons.has(k)) return;
  const src = await (await fetch(staticFile(`icons/${n}.svg`))).text();
  const svg = src.replace(/<!--.*?-->/s, '').replace(/currentColor/g, c).replace(/stroke-width="2"/, `stroke-width="${sw}"`)
    .replace(/width="24"/, 'width="256"').replace(/height="24"/, 'height="256"');
  const img = new Image(); img.src = 'data:image/svg+xml;base64,' + btoa(svg); await img.decode(); icons.set(k, img);
};
export const icon = (n: string, c = '#FFFFFF', sw = 2) => icons.get(iconKey(n, c, sw))!;
let EARTH: THREE.Texture;
let ready: Promise<void> | null = null;
export const engineReady = () => {
  if (!ready) ready = (async () => {
    await fontsReady;
    const jobs: Promise<void>[] = [];
    for (const n of ICONS) for (const c of ['#FFFFFF', '#1A1206', C.gold, C.cream]) jobs.push(loadIcon(n, c, 2));
    await Promise.all(jobs);
    EARTH = await new THREE.TextureLoader().loadAsync(staticFile('img/earth-night.jpg'));
    EARTH.colorSpace = THREE.SRGBColorSpace; EARTH.anisotropy = 8;
    renderer();
  })();
  return ready;
};

// ---------------------------------------------------------------- helpers
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 4); // quart out
export const easeIO = (t: number) => { t = clamp(t); return t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2; };
export const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
// damped spring 0 -> 1 with overshoot (pop), t in seconds since start
export const pop = (t: number, k = 9, z = 0.42) => (t <= 0 ? 0 : 1 - Math.exp(-z * k * t) * Math.cos(k * Math.sqrt(1 - z * z) * t));
// squash & stretch factor from the derivative of a pop: >1 while moving fast
export const stretch = (t: number, k = 9, z = 0.42, amt = 0.08) => 1 + amt * Math.sin(Math.min(t, 1.2) * k) * Math.exp(-z * k * t) * (t > 0 ? 1 : 0);
export const smooth = (a: number, b: number, t: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };

const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const canvas2d = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };

// ---------------------------------------------------------------- materials
export const MAT = {
  glass: (tint = 0xffffff, iri = 0.7) => new THREE.MeshPhysicalMaterial({color: tint, transmission: 1, thickness: 1.2, roughness: 0.07, ior: 1.45,
    iridescence: iri, iridescenceIOR: 1.3, clearcoat: 1, clearcoatRoughness: 0.05, envMap: ENV, envMapIntensity: 1.3}),
  gold: () => new THREE.MeshPhysicalMaterial({color: 0xFFC21F, metalness: 1, roughness: 0.2, clearcoat: 0.6, envMap: ENV, envMapIntensity: 1.7}),
  goldGlow: () => new THREE.MeshPhysicalMaterial({color: 0xFFC21F, metalness: 0.9, roughness: 0.25, emissive: 0xFFB000, emissiveIntensity: 0.6, envMap: ENV, envMapIntensity: 1.4}),
  candy: (c: number) => new THREE.MeshPhysicalMaterial({color: c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.3, envMap: ENV, envMapIntensity: 1.1}),
  cream: () => new THREE.MeshPhysicalMaterial({color: 0xE4DED2, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.25, envMap: ENV, envMapIntensity: 0.75}),
  ink: () => new THREE.MeshPhysicalMaterial({color: 0x0b0a09, roughness: 0.08, metalness: 0.3, clearcoat: 1, envMap: ENV, envMapIntensity: 1.2}),
  flat: (c: number | string, opacity = 1) => new THREE.MeshBasicMaterial({color: c, transparent: opacity < 1, opacity, toneMapped: false}),
};

export const baseScene = (fov = 38) => {
  renderer();
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(fov, W / H, 0.1, 400); scene.add(cam);
  scene.environment = ENV; scene.environmentIntensity = 0.6;
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xfff1d0, 2.2); key.position.set(3, 6, 8); scene.add(key);
  const rim = new THREE.PointLight(0x7BC6CE, 40, 30); rim.position.set(-5, 2, 3); scene.add(rim);
  return {scene, cam, key, rim};
};

// ---------------------------------------------------------------- gradient-mesh background (camera-parented far plane)
export type Blob = [number, number, number, string, number]; // x, y, radius, colour, intensity
export const PALETTES: Record<string, {base: string; blobs: Blob[]}> = {
  problem: {base: '#0a0607', blobs: [[0.12, 0.86, 0.6, '#FF3B5C', 0.9], [0.95, 0.55, 0.55, '#6B2BD9', 0.75], [0.3, 0.1, 0.55, '#FF7A2F', 0.55], [0.8, 1.0, 0.32, '#FF5D73', 0.7], [0.05, 0.35, 0.36, '#2B1A6B', 0.6], [0.6, 0.4, 0.3, '#000000', 0]]},
  gold: {base: '#050404', blobs: [[0.1, 0.88, 0.62, '#FFC21F', 1.25], [0.98, 0.55, 0.58, '#0E9AAE', 0.85], [0.3, 0.1, 0.55, '#6B1AB3', 0.8], [0.78, 1.02, 0.34, '#FFD66B', 1.1], [0.05, 0.35, 0.38, '#D9336E', 0.5], [0.55, 0.45, 0.3, '#000000', 0]]},
  connect: {base: '#030608', blobs: [[0.1, 0.88, 0.62, '#7BC6CE', 1.1], [0.98, 0.6, 0.58, '#2F6BFF', 0.85], [0.3, 0.08, 0.55, '#0E9AAE', 0.8], [0.8, 1.02, 0.34, '#FFC21F', 0.9], [0.05, 0.35, 0.38, '#6B1AB3', 0.45], [0.55, 0.45, 0.3, '#000000', 0]]},
  ent: {base: '#05030a', blobs: [[0.1, 0.88, 0.62, '#B79CFF', 1.1], [0.98, 0.55, 0.58, '#FF4FD8', 0.85], [0.3, 0.1, 0.55, '#3A2BFF', 0.8], [0.8, 1.02, 0.34, '#FFC21F', 0.85], [0.05, 0.35, 0.38, '#FF5D73', 0.55], [0.55, 0.45, 0.3, '#000000', 0]]},
  life: {base: '#030805', blobs: [[0.1, 0.88, 0.62, '#5BE49B', 1.0], [0.98, 0.55, 0.58, '#0E9AAE', 0.85], [0.3, 0.1, 0.55, '#FFC21F', 0.7], [0.8, 1.02, 0.34, '#B8F5D0', 0.7], [0.05, 0.35, 0.38, '#2F6BFF', 0.5], [0.55, 0.45, 0.3, '#000000', 0]]},
  markets: {base: '#060403', blobs: [[0.1, 0.88, 0.62, '#FFC21F', 1.2], [0.98, 0.55, 0.58, '#FF9F43', 0.8], [0.3, 0.1, 0.55, '#16A36A', 0.75], [0.8, 1.02, 0.34, '#FFE08A', 1.0], [0.05, 0.35, 0.38, '#0E9AAE', 0.5], [0.55, 0.45, 0.3, '#000000', 0]]},
  night: {base: '#020203', blobs: [[0.1, 0.9, 0.5, '#FFC21F', 0.55], [0.98, 0.6, 0.5, '#0E9AAE', 0.45], [0.3, 0.08, 0.5, '#6B1AB3', 0.45], [0.8, 1.02, 0.3, '#FFD66B', 0.5], [0.05, 0.35, 0.3, '#D9336E', 0.25], [0.55, 0.45, 0.3, '#000000', 0]]},
};
const hexV = (h: string, k: number) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r * k, c.g * k, c.b * k); };
export const background = (cam: THREE.PerspectiveCamera, pal: keyof typeof PALETTES, dist = 150) => {
  const mat = new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false,
    uniforms: {t: {value: 0}, base: {value: new THREE.Vector3()}, bp: {value: Array.from({length: 6}, () => new THREE.Vector3())}, bc: {value: Array.from({length: 6}, () => new THREE.Vector3())}, dim: {value: 1}},
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float t;uniform vec3 base;uniform vec3 bp[6];uniform vec3 bc[6];uniform float dim;
      void main(){vec2 p=v;vec3 c=base;
        for(int i=0;i<6;i++){vec2 q=bp[i].xy+vec2(sin(t*.31+float(i)*1.7),cos(t*.27+float(i)*2.3))*.045;
          float d=length((p-q)*vec2(1.,1.))/bp[i].z;c+=bc[i]*pow(clamp(1.-d,0.,1.),1.9);}
        float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.022;
        gl_FragColor=vec4(c*dim,1.);}`,
  });
  const hh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 1.08;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(hh * cam.aspect, hh), mat);
  mesh.position.z = -dist; mesh.renderOrder = -10; mesh.frustumCulled = false; cam.add(mesh);
  const apply = (a: keyof typeof PALETTES, b: keyof typeof PALETTES = a, k = 0) => {
    const A = PALETTES[a], B = PALETTES[b];
    mat.uniforms.base.value.copy(hexV(A.base, 1)).lerp(hexV(B.base, 1), k);
    for (let i = 0; i < 6; i++) {
      const [x, y, r, c, s] = A.blobs[i], [x2, y2, r2, c2, s2] = B.blobs[i];
      mat.uniforms.bp.value[i].set(lerp(x, x2, k), lerp(y, y2, k), lerp(r, r2, k));
      mat.uniforms.bc.value[i].copy(hexV(c, s)).lerp(hexV(c2, s2), k);
    }
  };
  apply(pal);
  return {mesh, mat, apply, set: (t: number, dim = 1) => { mat.uniforms.t.value = t; mat.uniforms.dim.value = dim; }};
};

// ---------------------------------------------------------------- the gold W (extruded from the logo SVG on worldstreetgold.com)
export const logoW = (scale = 1, mat?: THREE.Material) => {
  const g = new THREE.Group(); const m = mat ?? MAT.gold();
  const P = [[[40.94, 25.25], [27.6, 49], [4, 7], [30.71, 7]], [[77.9, 7], [54.3, 49], [40.94, 25.25], [51.21, 7]]];
  P.forEach((pts) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((x - 40.95) / 20, -(y - 28) / 20)));
    const geo = new THREE.ExtrudeGeometry(s, {depth: 0.38, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 6});
    geo.translate(0, 0, -0.19); g.add(new THREE.Mesh(geo, m));
  });
  g.scale.setScalar(scale); return g;
};

// ---------------------------------------------------------------- text helpers for canvas textures
export const fit = (x: CanvasRenderingContext2D, text: string, weight: number, size: number, maxW: number) => {
  let s = size; x.font = `${weight} ${s}px ${FONT}`;
  while (x.measureText(text).width > maxW && s > 10) { s -= 2; x.font = `${weight} ${s}px ${FONT}`; }
  return s;
};
const rrect = (x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

// ---------------------------------------------------------------- glass platform tile (icon in accent circle, name, line)
export const tile = (name: string, sub: string, accent: string, ic: string, w = 2.4, h = 1.45, exit = '') => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.22, 6, 0.18), MAT.glass()));
  const [c, x] = canvas2d(Math.round(512 * w / 2.4), Math.round(512 * w / 2.4 * h / w));
  const k = c.width / 512;
  x.fillStyle = accent; x.beginPath(); x.arc(78 * k, 82 * k, 40 * k, 0, Math.PI * 2); x.fill();
  x.drawImage(icon(ic, '#1A1206'), 52 * k, 56 * k, 52 * k, 52 * k);
  if (exit) { x.fillStyle = 'rgba(246,243,236,.75)'; x.font = `700 ${30 * k}px ${FONT}`; x.textAlign = 'right'; x.fillText(exit, c.width - 34 * k, 96 * k); x.textAlign = 'left'; }
  x.fillStyle = C.cream; fit(x, name, 800, 60 * k, c.width - 70 * k); x.fillText(name, 36 * k, c.height - 104 * k);
  x.fillStyle = 'rgba(246,243,236,.72)'; fit(x, sub, 600, 32 * k, c.width - 70 * k); x.fillText(sub, 36 * k, c.height - 52 * k);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.95, h * 0.95), new THREE.MeshBasicMaterial({map: tex(c), transparent: true, toneMapped: false}));
  face.position.z = 0.125; g.add(face); return g;
};

// ---------------------------------------------------------------- app icon (candy cube with a white glyph) + notification badge
export const appIcon = (ic: string, color: number) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1, 1, 0.34, 5, 0.24), MAT.candy(color)));
  const [c, x] = canvas2d(256, 256); x.drawImage(icon(ic, '#FFFFFF'), 52, 52, 152, 152);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({map: tex(c), transparent: true, toneMapped: false}));
  face.position.z = 0.175; g.add(face); return g;
};
export const badge = (n: number) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), MAT.candy(0xFF2D4B)));
  const [c, x] = canvas2d(128, 128); x.fillStyle = '#fff'; x.textAlign = 'center'; fit(x, String(n), 800, 78, 104); x.fillText(String(n), 64, 92);
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshBasicMaterial({map: tex(c), transparent: true, toneMapped: false}));
  f.position.z = 0.245; g.add(f); return g;
};

// ---------------------------------------------------------------- Vivid, WorldStreet's AI, as a Pixar-style character
export type VividPose = {t: number; blink?: number; happy?: number; lookX?: number; lookY?: number; wave?: number; squash?: number; tilt?: number; halo?: number; glow?: number};
export const makeVivid = () => {
  const g = new THREE.Group(); const rig = new THREE.Group(); g.add(rig);
  const head = new THREE.Group(); rig.add(head);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), MAT.cream()); body.scale.set(1, 0.94, 1); head.add(body);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(1.012, 64, 32, -Math.PI * 0.3, Math.PI * 0.6, Math.PI * 0.3, Math.PI * 0.36), MAT.ink());
  visor.rotation.y = Math.PI / 2; visor.scale.set(1, 0.94, 1); head.add(visor);
  const eyeMat = new THREE.MeshBasicMaterial({color: 0xFFC21F, toneMapped: false});
  const eyes = [-0.24, 0.24].map((ex) => {
    const e = new THREE.Group();
    const open = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.13, 8, 16), eyeMat); e.add(open);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 10, 32, Math.PI), eyeMat); arc.position.y = -0.04; e.add(arc);
    head.add(e); return {e, open, arc, ex};
  });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 16, 72), MAT.goldGlow()); halo.rotation.x = Math.PI / 2.25; halo.position.y = 1.28; rig.add(halo);
  const hands = [-1, 1].map((s) => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.21, 32, 24), MAT.cream()); h.scale.set(0.8, 1.15, 0.8); rig.add(h); return {h, s}; });
  const glow = new THREE.PointLight(0xFFC21F, 1.2, 2.6); glow.position.set(0, 0.1, 1.5); rig.add(glow);
  const jet = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({color: 0xFFC21F, transparent: true, opacity: 0.55, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false}));
  jet.rotation.x = Math.PI / 2; jet.position.y = -1.02; rig.add(jet);
  const pose = (p: VividPose) => {
    const bob = Math.sin(p.t * 2.4) * 0.07;
    rig.position.y = bob;
    const sq = p.squash ?? 1; rig.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    rig.rotation.z = (p.tilt ?? 0) + Math.sin(p.t * 1.3) * 0.03;
    const lx = p.lookX ?? 0, ly = p.lookY ?? 0; head.rotation.y = lx * 0.35; head.rotation.x = -ly * 0.25;
    const blink = p.blink ?? (((p.t % 3.1) < 0.12) ? 1 : 0); const happy = p.happy ?? 0;
    eyes.forEach(({e, open, arc, ex}) => {
      const v = new THREE.Vector3(ex + lx * 0.12, 0.1 + ly * 0.08, 1).normalize().multiplyScalar(1.03); e.position.copy(v); e.lookAt(v.clone().multiplyScalar(2));
      open.visible = happy < 0.5; arc.visible = happy >= 0.5; open.scale.y = Math.max(0.08, 1 - blink);
    });
    halo.rotation.z = p.t * (p.halo ?? 1.2); halo.position.y = 1.28 + Math.sin(p.t * 2.4 + 0.6) * 0.05;
    hands.forEach(({h, s}) => {
      const wave = s > 0 ? (p.wave ?? 0) : 0;
      h.position.set(s * (1.28 + wave * 0.15), -0.15 + wave * 0.9 + Math.sin(p.t * 2.4 + s) * 0.06, 0.15);
      h.rotation.z = wave * Math.sin(p.t * 14) * 0.6 * s;
    });
    glow.intensity = 1.2 * (p.glow ?? 1); (jet.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.2 * Math.sin(p.t * 20);
  };
  pose({t: 0});
  return {group: g, pose};
};

// ---------------------------------------------------------------- the overwhelmed phone (cold open character)
export const makePhone = () => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(3.2, 6.4, 0.4, 6, 0.46), MAT.ink()));
  const band = new THREE.Mesh(new RoundedBoxGeometry(3.26, 6.46, 0.3, 6, 0.48), MAT.gold()); band.position.z = -0.04; g.add(band);
  const [c, x] = canvas2d(600, 1200); const t = tex(c);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 5.92), new THREE.MeshBasicMaterial({map: t, toneMapped: false})); screen.position.z = 0.205; g.add(screen);
  const draw = (s: {t: number; stress: number; look: number; crack: number}) => {
    const gr = x.createLinearGradient(0, 0, 0, 1200); gr.addColorStop(0, '#1b1320'); gr.addColorStop(1, '#0a0809'); x.fillStyle = gr; x.fillRect(0, 0, 600, 1200);
    x.fillStyle = 'rgba(246,243,236,.85)'; x.font = `700 34px ${FONT}`; x.fillText('9:41', 52, 70);
    x.fillRect(470, 46, 60, 26);
    // face: two big eyes that get more worried
    const ey = 520, sp = 120, st = s.stress;
    [-1, 1].forEach((d) => {
      const cx = 300 + d * sp; x.fillStyle = '#E9E4DA';
      x.beginPath(); x.ellipse(cx, ey, 78, 96 - st * 8, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#0b0a09'; x.beginPath(); x.arc(cx + s.look * 30 + Math.sin(s.t * 23 + d) * st * 6, ey + 10, 38 - st * 8, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + s.look * 30 + 12, ey - 6, 10, 0, Math.PI * 2); x.fill();
      // brows rise in the middle as stress grows
      x.strokeStyle = '#F6F3EC'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath();
      x.moveTo(cx - d * 62, ey - 132 - st * 40); x.lineTo(cx + d * 72, ey - 128 + st * 14); x.stroke();
    });
    // mouth: flat -> wobbly
    x.strokeStyle = '#F6F3EC'; x.lineWidth = 14; x.beginPath();
    for (let i = 0; i <= 20; i++) { const px = 230 + i * 7, py = 760 + Math.sin(i * 1.3 + s.t * 18) * 10 * st + (1 - st) * Math.sin((i / 20) * Math.PI) * 18; i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
    if (st > 0.35) { // sweat drop
      const a = clamp((st - 0.35) * 3); x.fillStyle = `rgba(123,198,206,${a})`; x.beginPath();
      const sx = 480, sy = 380 + ((s.t * 120) % 60); x.moveTo(sx, sy - 40); x.quadraticCurveTo(sx + 26, sy, sx, sy + 20); x.quadraticCurveTo(sx - 26, sy, sx, sy - 40); x.fill();
    }
    if (s.crack > 0) { // gold light cracking through
      x.strokeStyle = `rgba(255,214,107,${clamp(s.crack * 2)})`; x.lineWidth = 6 + s.crack * 10; x.shadowColor = '#FFC21F'; x.shadowBlur = 40;
      const L = [[300, 600, 120, 260, 40, 120], [300, 600, 520, 300, 600, 180], [300, 600, 180, 980, 60, 1150], [300, 600, 460, 900, 560, 1180], [300, 600, 330, 1200, 330, 1200]];
      L.forEach(([a, b, c1, d1, e1, f1]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(lerp(a, c1, clamp(s.crack * 1.6)), lerp(b, d1, clamp(s.crack * 1.6))); if (s.crack > 0.5) x.lineTo(lerp(c1, e1, clamp((s.crack - 0.5) * 2)), lerp(d1, f1, clamp((s.crack - 0.5) * 2))); x.stroke(); });
      x.shadowBlur = 0;
    }
    t.needsUpdate = true;
  };
  draw({t: 0, stress: 0, look: 0, crack: 0});
  return {group: g, draw};
};

// ---------------------------------------------------------------- night globe with gold city lights
export const makeGlobe = (r = 3) => {
  const g = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    uniforms: {map: {value: EARTH}, glow: {value: 1}},
    vertexShader: `varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D map;uniform float glow;varying vec2 vUv;varying vec3 vN;varying vec3 vV;
      void main(){vec3 s=texture2D(map,vUv).rgb;float l=dot(s,vec3(.3,.55,.15));
        float city=smoothstep(.1,.55,l);vec3 land=vec3(.02,.032,.06)+s*vec3(.08,.11,.18);
        vec3 c=land+city*vec3(1.6,1.05,.28)*glow;
        float fr=pow(1.-max(dot(vN,vV),0.),3.);c+=fr*vec3(.25,.62,.7)*1.2;
        gl_FragColor=vec4(c,1.);}`,
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(r, 128, 64), mat); g.add(earth);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 96, 48), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying vec3 vN;varying vec3 vV;void main(){float f=pow(clamp(1.0+dot(vN,vV)*1.0,0.,1.),4.);gl_FragColor=vec4(vec3(1.,.78,.25)*f*1.4,f);}`,
  }));
  g.add(atm);
  return {group: g, earth, mat};
};

// ---------------------------------------------------------------- coins
export const coin = (sym: string, faceCol = '#7a4d00') => {
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.22, 64), MAT.gold()); m.rotation.x = Math.PI / 2; g.add(m);
  const [c, x] = canvas2d(256, 256); x.fillStyle = faceCol; x.textAlign = 'center';
  if (sym === 'W') { x.translate(128, 128); x.scale(2.3, 2.3); x.translate(-41, -28); x.fill(new Path2D('M40.9432 25.2479L27.603 49L4 7H30.7076L40.9432 25.2479Z')); x.fill(new Path2D('M77.8999 7L54.297 49L40.9432 25.2479L51.2059 7H77.8999Z')); }
  else { x.font = `800 150px ${FONT}`; x.fillText(sym, 128, 182); }
  const t = tex(c);
  [0.115, -0.115].forEach((z, i) => { const f = new THREE.Mesh(new THREE.CircleGeometry(0.82, 48), new THREE.MeshBasicMaterial({map: t, transparent: true})); f.position.z = z; if (i) f.rotation.y = Math.PI; g.add(f); });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.04, 8, 64), MAT.gold()); rim.position.z = 0.115; g.add(rim);
  return g;
};

// ---------------------------------------------------------------- the street
export const makeRoad = (len = 260) => {
  const g = new THREE.Group();
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, len), new THREE.MeshStandardMaterial({color: 0x0a0907, roughness: 0.55, metalness: 0.3, envMap: ENV, envMapIntensity: 0.25}));
  road.rotation.x = -Math.PI / 2; road.position.z = -len / 2 + 20; g.add(road);
  const dashGeo = new THREE.BoxGeometry(0.16, 0.02, 1.2); const dashMat = MAT.flat(0xFFD45A);
  const N = Math.ceil(len / 3); const dashes = new THREE.InstancedMesh(dashGeo, dashMat, N); g.add(dashes);
  [-2.95, 2.95].forEach((x) => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, len), MAT.flat(0xFFC21F)); e.position.set(x, 0.02, -len / 2 + 20); g.add(e); });
  const m4 = new THREE.Matrix4();
  const setOffset = (z: number) => { for (let i = 0; i < N; i++) { m4.makeTranslation(0, 0.02, 20 - i * 3 + (z % 3)); dashes.setMatrixAt(i, m4); } dashes.instanceMatrix.needsUpdate = true; };
  setOffset(0);
  return {group: g, setOffset};
};
export const gate = (name: string, accent: string, sub: string) => {
  const g = new THREE.Group(); const gm = MAT.gold();
  [-3.8, 3.8].forEach((x) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 6.2, 24), gm); p.position.set(x, 3.1, 0); g.add(p); });
  const bar = new THREE.Mesh(new RoundedBoxGeometry(8.4, 1.5, 0.3, 6, 0.2), MAT.glass(new THREE.Color(accent).getHex(), 0.9)); bar.position.y = 6.6; g.add(bar);
  const [c, x] = canvas2d(1600, 286); x.fillStyle = accent; x.beginPath(); x.arc(110, 143, 46, 0, Math.PI * 2); x.fill();
  x.fillStyle = C.cream; fit(x, name, 800, 120, 1000); x.fillText(name, 190, 186);
  x.fillStyle = 'rgba(246,243,236,.75)'; x.textAlign = 'right'; x.font = `700 64px ${FONT}`; x.fillText(sub, 1540, 172);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 1.46), new THREE.MeshBasicMaterial({map: tex(c), transparent: true, toneMapped: false})); f.position.set(0, 6.6, 0.17); g.add(f);
  return g;
};
export const exitSign = (n: number, name: string, sub: string, accent: string, ic: string) => {
  const g = new THREE.Group();
  const t = tile(name, sub, accent, ic, 2.6, 1.5, `Exit ${n}`); t.position.y = 2.9; g.add(t);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 16), MAT.gold()); post.position.y = 1.1; g.add(post);
  return {group: g, tile: t};
};

// ---------------------------------------------------------------- universal wallet card (live balance)
export const walletCard = () => {
  const g = new THREE.Group();
  const card = new THREE.Mesh(new RoundedBoxGeometry(5.6, 3.5, 0.24, 8, 0.32), MAT.glass(0xfff4d8)); g.add(card);
  const [c, x] = canvas2d(1120, 700); const t = tex(c);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.375), new THREE.MeshBasicMaterial({map: t, transparent: true, toneMapped: false})); face.position.z = 0.13; g.add(face);
  const draw = (bal: number, line: string, chips: number, active: number) => {
    x.clearRect(0, 0, 1120, 700);
    x.fillStyle = 'rgba(246,243,236,.78)'; x.font = `700 46px ${FONT}`; x.fillText('Dollar wallet · USD', 70, 120);
    x.drawImage(icon('wallet', C.gold), 976, 70, 72, 72);
    const s = '$' + bal.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    x.fillStyle = C.cream; fit(x, s, 800, 170, 980); x.fillText(s, 64, 320);
    if (line) { x.fillStyle = '#5BE49B'; x.font = `700 50px ${FONT}`; x.fillText(line, 70, 410); }
    const cur = ['USD', 'GBP', 'EUR', 'NGN', 'GHS'];
    cur.slice(0, chips).forEach((s2, i) => { x.fillStyle = i === active ? C.gold : 'rgba(255,255,255,.14)'; rrect(x, 70 + i * 196, 500, 178, 88, 44); x.fill();
      x.fillStyle = i === active ? '#1a1206' : C.cream; x.font = `800 42px ${FONT}`; x.textAlign = 'center'; x.fillText(s2, 159 + i * 196, 559); x.textAlign = 'left'; });
    t.needsUpdate = true;
  };
  draw(0, '', 0, 0);
  return {group: g, draw};
};

// ---------------------------------------------------------------- 3D clapperboard (AI Studio)
export const clapper = () => {
  const g = new THREE.Group();
  const [c, x] = canvas2d(512, 64); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#F6F3EC' : '#0b0a09'; x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 64, 0); x.lineTo(i * 64 + 40, 64); x.lineTo(i * 64 - 24, 64); x.fill(); }
  const stripes = tex(c);
  const body = new THREE.Mesh(new RoundedBoxGeometry(3, 2.1, 0.22, 4, 0.08), MAT.ink()); body.position.y = -1.05; g.add(body);
  const [c2, x2] = canvas2d(600, 420); x2.fillStyle = C.cream; x2.font = `800 64px ${FONT}`; x2.fillText('AI Studio', 40, 110);
  x2.fillStyle = 'rgba(246,243,236,.7)'; x2.font = `600 40px ${FONT}`; x2.fillText('SCENE 1 · TAKE 1', 40, 200); x2.fillText('DIRECTOR: YOU', 40, 270);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.96), new THREE.MeshBasicMaterial({map: tex(c2), transparent: true, toneMapped: false})); f.position.set(0, -1.05, 0.115); g.add(f);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(3, 0.42, 0.2), [MAT.ink(), MAT.ink(), MAT.ink(), MAT.ink(), new THREE.MeshBasicMaterial({map: stripes, toneMapped: false}), MAT.ink()]);
  strip.position.y = 0.21; g.add(strip);
  const hinge = new THREE.Group(); hinge.position.set(-1.5, 0.42, 0); g.add(hinge);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(3, 0.42, 0.2), [MAT.ink(), MAT.ink(), MAT.ink(), MAT.ink(), new THREE.MeshBasicMaterial({map: stripes, toneMapped: false}), MAT.ink()]);
  arm.position.set(1.5, 0.21, 0); hinge.add(arm);
  return {group: g, setOpen: (a: number) => { hinge.rotation.z = a; }};
};
