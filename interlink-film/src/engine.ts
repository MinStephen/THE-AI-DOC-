// Shared three.js engine: one WebGL renderer + bloom for the whole film, and the factories every 3D shot is built from.
// Everything is a pure function of time, so any frame renders the same on any machine.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {staticFile} from 'remotion';
import {C, FONT, W, H, fontsReady} from './theme';

export {THREE, RoundedBoxGeometry};
// render scale: 1 at 1080x1920, 2 for the native 4K render (remotion render --scale=2 sets devicePixelRatio)
export const Q = typeof window === 'undefined' ? 1 : Math.max(1, Math.min(2, Math.round(window.devicePixelRatio || 1)));

// ---------------------------------------------------------------- renderer
let R: THREE.WebGLRenderer | null = null;
let composer: EffectComposer, renderPass: RenderPass, bloom: UnrealBloomPass;
export let ENV: THREE.Texture;
export const renderer = () => {
  if (R) return R;
  const canvas = document.createElement('canvas');
  R = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  R.setPixelRatio(1); R.setSize(W * Q, H * Q, false);
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(R); ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const rt = new THREE.WebGLRenderTarget(W * Q, H * Q, {type: THREE.HalfFloatType, samples: 4});
  composer = new EffectComposer(R, rt); composer.setPixelRatio(1); composer.setSize(W * Q, H * Q);
  renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  bloom = new UnrealBloomPass(new THREE.Vector2(W * Q / 2, H * Q / 2), 0.45, 0.5, 0.9);
  composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass());
  return R;
};
export type Shot = {scene: THREE.Scene; cam: THREE.PerspectiveCamera; update: (t: number) => void; bloom?: [number, number, number]; exposure?: number};
export const renderShot = (s: Shot, t: number) => {
  renderer(); s.update(t);
  const [st, ra, th] = s.bloom ?? [0.45, 0.5, 0.9];
  bloom.strength = st; bloom.radius = ra; bloom.threshold = th;
  R!.toneMappingExposure = s.exposure ?? 1.05;
  renderPass.scene = s.scene; renderPass.camera = s.cam;
  composer.render();
  return R!.domElement;
};

// ---------------------------------------------------------------- async assets: icons, images, the logo glyph, the earth
const icons = new Map<string, HTMLImageElement>();
export const ICONS = ['arrow-up-right', 'arrow-down-left', 'arrow-up', 'arrow-down', 'layers', 'grid-2x2-plus', 'scan-line', 'scan-face', 'shield-check', 'badge-check',
  'check', 'circle-check', 'pickaxe', 'users', 'user-plus', 'wallet', 'credit-card', 'smartphone', 'gift', 'gamepad-2', 'landmark', 'coins', 'send', 'repeat-2', 'heart',
  'message-circle', 'bookmark', 'share', 'search', 'bell', 'house', 'compass', 'arrow-left-right', 'user', 'chevron-left', 'chevron-right', 'chevron-down', 'sparkles',
  'zap', 'flame', 'qr-code', 'lock', 'shield', 'globe', 'map-pin', 'plus', 'x', 'copy', 'settings', 'fingerprint', 'scan', 'atom', 'vault', 'ellipsis', 'link', 'chart-no-axes-column'];
const iconKey = (n: string, c: string, sw: number) => `${n}|${c}|${sw}`;
export const loadIcon = async (n: string, c: string, sw = 2) => {
  const k = iconKey(n, c, sw); if (icons.has(k)) return;
  const src = await (await fetch(staticFile(`icons/${n}.svg`))).text();
  const svg = src.replace(/<!--.*?-->/s, '').replace(/currentColor/g, c).replace(/stroke-width="2"/, `stroke-width="${sw}"`)
    .replace(/width="24"/, `width="${192 * Q}"`).replace(/height="24"/, `height="${192 * Q}"`);
  const img = new Image(); img.src = 'data:image/svg+xml;base64,' + btoa(svg); await img.decode(); icons.set(k, img);
};
export const icon = (n: string, c = '#FFFFFF', sw = 2) => {
  const i = icons.get(iconKey(n, c, sw)); if (!i) throw new Error('icon not preloaded: ' + iconKey(n, c, sw)); return i;
};
const IMGS = ['img/coin-itlg.png', 'img/coin-itl.png', 'img/ITL_Logo.png', 'img/ITLX_Logo.png', 'img/ITLCHAIN_Logo.png', 'img/bitflip-icon.png', 'img/explorer-icon.png',
  'img/farm-game-icon.png', 'img/gift-card-icon.png', 'img/itl-card-icon.png', 'img/itl-nft-icon.png', 'img/lending-icon.png', 'img/linker-map-icon.png',
  'img/lucky-linker-icon.png', 'img/mobile-top-up-icon.png', 'img/staking-icon.png', 'img/logo-interlink-purple.png',
  'x/avatar_inter_link.jpg', 'x/avatar_BSCNews.jpg', 'x/avatar_BSCNdecoded.jpg', 'x/banner_inter_link.jpg', 'x/pqc.jpg', 'x/ins.jpg',
  'x/2131382353406603449_0.jpg', 'x/2130784567519043621_0.jpg', 'x/2130575427852972151_0.jpg'];
const images = new Map<string, HTMLImageElement>();
export const img = (p: string) => { const i = images.get(p); if (!i) throw new Error('image not preloaded: ' + p); return i; };
// colours each icon is pre-rasterised in (canvas drawing needs them decoded up front)
export const ICON_COLORS = ['#FFFFFF', C.ui, C.ui2, C.ui3, C.violet, C.green, C.xmute, C.xtext, C.gold, '#F91880', '#00BA7C', C.red];
export let MARK_PATHS: THREE.Shape[][] = [];
export let MARK_SVG = '';
let EARTH: THREE.Texture;
let ready: Promise<void> | null = null;
export const engineReady = () => {
  if (!ready) ready = (async () => {
    await fontsReady;
    const jobs: Promise<void>[] = [];
    for (const n of ICONS) for (const c of ICON_COLORS) jobs.push(loadIcon(n, c, 2));
    for (const p of IMGS) jobs.push((async () => { const i = new Image(); i.src = staticFile(p); await i.decode(); images.set(p, i); })());
    await Promise.all(jobs);
    MARK_SVG = await (await fetch(staticFile('img/mark.svg'))).text();
    const data = new SVGLoader().parse(MARK_SVG);
    MARK_PATHS = data.paths.filter((p) => (p.userData?.style?.fill ?? '').toLowerCase() === 'white').map((p) => SVGLoader.createShapes(p));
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
export const easeIn = (t: number) => clamp(t) ** 3;
export const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const pop = (t: number, k = 9, z = 0.42) => (t <= 0 ? 0 : 1 - Math.exp(-z * k * t) * Math.cos(k * Math.sqrt(1 - z * z) * t));
export const smooth = (a: number, b: number, t: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const k01 = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const canvas2d = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
// keyframed value: [[t, v], ...] with ease in-out between keys
export const keys = (t: number, k: [number, number][], e: (x: number) => number = easeIO) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], e((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};

// ---------------------------------------------------------------- materials
export const MAT = {
  glass: (tint = 0xffffff, iri = 0.7) => new THREE.MeshPhysicalMaterial({color: tint, transmission: 1, thickness: 1.2, roughness: 0.07, ior: 1.45,
    iridescence: iri, iridescenceIOR: 1.3, clearcoat: 1, clearcoatRoughness: 0.05, envMap: ENV, envMapIntensity: 1.3}),
  gold: () => new THREE.MeshPhysicalMaterial({color: 0xFFC94A, metalness: 1, roughness: 0.18, clearcoat: 0.6, envMap: ENV, envMapIntensity: 1.8}),
  lilac: () => new THREE.MeshPhysicalMaterial({color: 0xC9C3FF, metalness: 0.85, roughness: 0.2, clearcoat: 0.8, iridescence: 0.5, envMap: ENV, envMapIntensity: 1.6}),
  violet: () => new THREE.MeshPhysicalMaterial({color: 0x6962F1, metalness: 0.25, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.4, sheenColor: new THREE.Color(0xD6B8F8), envMap: ENV, envMapIntensity: 1.2}),
  pearl: () => new THREE.MeshPhysicalMaterial({color: 0xF2F0FF, metalness: 0.15, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.6, iridescenceIOR: 1.4, sheen: 0.4, envMap: ENV, envMapIntensity: 1.1}),
  candy: (c: number) => new THREE.MeshPhysicalMaterial({color: c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.3, envMap: ENV, envMapIntensity: 1.1}),
  ink: () => new THREE.MeshPhysicalMaterial({color: 0x0b0a12, roughness: 0.1, metalness: 0.4, clearcoat: 1, envMap: ENV, envMapIntensity: 1.2}),
  steel: () => new THREE.MeshPhysicalMaterial({color: 0x6f7686, metalness: 0.9, roughness: 0.28, clearcoat: 0.5, envMap: ENV, envMapIntensity: 1.1}),
  white: () => new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMap: ENV, envMapIntensity: 0.9}),
  flat: (c: number | string, opacity = 1) => new THREE.MeshBasicMaterial({color: c, transparent: opacity < 1, opacity, toneMapped: false}),
  glow: (c: number | string, opacity = 1) => new THREE.MeshBasicMaterial({color: c, transparent: true, opacity, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false}),
};

export const baseScene = (fov = 34) => {
  renderer();
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(fov, W / H, 0.1, 400); scene.add(cam);
  scene.environment = ENV; scene.environmentIntensity = 0.65;
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const key = new THREE.DirectionalLight(0xfff4ff, 2.2); key.position.set(3, 6, 8); scene.add(key);
  const rim = new THREE.PointLight(0x8B85FF, 60, 30); rim.position.set(-5, 2, 3); scene.add(rim);
  const rim2 = new THREE.PointLight(0x46E0FF, 30, 30); rim2.position.set(5, -3, 2); scene.add(rim2);
  return {scene, cam, key, rim, rim2};
};

// ---------------------------------------------------------------- gradient-mesh background (camera-parented far plane)
export type Blob = [number, number, number, string, number]; // x, y, radius, colour, intensity
export const PALETTES: Record<string, {base: string; blobs: Blob[]}> = {
  bots: {base: '#05060b', blobs: [[0.12, 0.88, 0.6, '#2A3A70', 0.9], [0.95, 0.55, 0.55, '#FF3B5C', 0.45], [0.3, 0.1, 0.55, '#1A2240', 0.8], [0.8, 1.0, 0.32, '#5A6788', 0.5], [0.05, 0.35, 0.36, '#3B2380', 0.5], [0.6, 0.4, 0.3, '#000000', 0]]},
  violet: {base: '#06041a', blobs: [[0.1, 0.88, 0.62, '#6962F1', 1.25], [0.98, 0.55, 0.58, '#2F6BFF', 0.85], [0.3, 0.1, 0.55, '#B14CFF', 0.8], [0.8, 1.02, 0.34, '#D6B8F8', 0.95], [0.05, 0.35, 0.38, '#FF5BD8', 0.5], [0.55, 0.45, 0.3, '#000000', 0]]},
  earn: {base: '#07040f', blobs: [[0.1, 0.88, 0.62, '#6962F1', 1.1], [0.98, 0.55, 0.58, '#FF9F2E', 0.8], [0.3, 0.1, 0.55, '#7A2BFF', 0.85], [0.8, 1.02, 0.34, '#FFD66B', 1.0], [0.05, 0.35, 0.38, '#FF5BD8', 0.45], [0.55, 0.45, 0.3, '#000000', 0]]},
  group: {base: '#030812', blobs: [[0.1, 0.88, 0.62, '#46E0FF', 0.9], [0.98, 0.55, 0.58, '#6962F1', 1.0], [0.3, 0.1, 0.55, '#2F6BFF', 0.85], [0.8, 1.02, 0.34, '#B8F5FF', 0.6], [0.05, 0.35, 0.38, '#B14CFF', 0.6], [0.55, 0.45, 0.3, '#000000', 0]]},
  pay: {base: '#08040e', blobs: [[0.1, 0.88, 0.62, '#FF5BD8', 0.95], [0.98, 0.55, 0.58, '#6962F1', 1.0], [0.3, 0.1, 0.55, '#3B6BFF', 0.8], [0.8, 1.02, 0.34, '#FFB36B', 0.7], [0.05, 0.35, 0.38, '#7A2BFF', 0.6], [0.55, 0.45, 0.3, '#000000', 0]]},
  dapps: {base: '#03070a', blobs: [[0.1, 0.88, 0.62, '#2FD6A0', 0.8], [0.98, 0.55, 0.58, '#6962F1', 1.05], [0.3, 0.1, 0.55, '#46E0FF', 0.75], [0.8, 1.02, 0.34, '#D6B8F8', 0.8], [0.05, 0.35, 0.38, '#FF5BD8', 0.45], [0.55, 0.45, 0.3, '#000000', 0]]},
  x: {base: '#010103', blobs: [[0.1, 0.9, 0.55, '#3B34C9', 0.8], [0.98, 0.6, 0.5, '#1D9BF0', 0.5], [0.3, 0.08, 0.5, '#6962F1', 0.55], [0.8, 1.02, 0.3, '#8B85FF', 0.45], [0.05, 0.35, 0.3, '#FF5BD8', 0.2], [0.55, 0.45, 0.3, '#000000', 0]]},
  gold: {base: '#060308', blobs: [[0.1, 0.88, 0.62, '#FFC94A', 1.2], [0.98, 0.55, 0.58, '#6962F1', 1.0], [0.3, 0.1, 0.55, '#B14CFF', 0.8], [0.8, 1.02, 0.34, '#FFE7A3', 1.0], [0.05, 0.35, 0.38, '#FF8A3D', 0.5], [0.55, 0.45, 0.3, '#000000', 0]]},
  night: {base: '#030210', blobs: [[0.1, 0.9, 0.5, '#6962F1', 0.7], [0.98, 0.6, 0.5, '#2F6BFF', 0.45], [0.3, 0.08, 0.5, '#B14CFF', 0.45], [0.8, 1.02, 0.3, '#D6B8F8', 0.5], [0.05, 0.35, 0.3, '#FF5BD8', 0.25], [0.55, 0.45, 0.3, '#000000', 0]]},
};
const hexV = (h: string, k: number) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r * k, c.g * k, c.b * k); };
export const background = (cam: THREE.PerspectiveCamera, pal: keyof typeof PALETTES, dist = 150) => {
  const mat = new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false,
    uniforms: {t: {value: 0}, base: {value: new THREE.Vector3()}, bp: {value: Array.from({length: 6}, () => new THREE.Vector3())}, bc: {value: Array.from({length: 6}, () => new THREE.Vector3())}, dim: {value: 1}},
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float t;uniform vec3 base;uniform vec3 bp[6];uniform vec3 bc[6];uniform float dim;
      void main(){vec2 p=v;vec3 c=base;
        for(int i=0;i<6;i++){vec2 q=bp[i].xy+vec2(sin(t*.31+float(i)*1.7),cos(t*.27+float(i)*2.3))*.05;
          float d=length(p-q)/bp[i].z;c+=bc[i]*pow(clamp(1.-d,0.,1.),1.9);}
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

// floating light dust (adds depth to every world)
export const dust = (n = 260, spread = 30, color = 0xD6B8F8, size = 0.06, seed = 3) => {
  const r = rng(seed); const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (r() - 0.5) * spread; pos[i * 3 + 1] = (r() - 0.5) * spread * 1.6; pos[i * 3 + 2] = -r() * spread; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const [c, x] = canvas2d(64, 64); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const m = new THREE.PointsMaterial({size, map: tex(c), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true});
  return new THREE.Points(g, m);
};

// ---------------------------------------------------------------- the InterLink mark (traced from the site's SVG logo)
// glyph: the white "i" swoosh, extruded; unit = 1 SVG unit / 20 (mark spans ~1.3 units), centred on the tile centre (20, 20)
export const markGlyph = (mat: THREE.Material, depth = 0.12, scale = 1) => {
  const g = new THREE.Group();
  for (const shapes of MARK_PATHS) for (const s of shapes) {
    const geo = new THREE.ExtrudeGeometry(s, {depth: depth * 20, bevelEnabled: true, bevelThickness: depth * 5, bevelSize: 0.35, bevelSegments: 4, curveSegments: 18});
    geo.translate(-20, -20, -depth * 10); geo.scale(1 / 20, -1 / 20, -1 / 20); // flip Y (SVG is y-down) and Z together so the winding, and the caps, survive
    g.add(new THREE.Mesh(geo, mat));
  }
  g.scale.setScalar(scale); return g;
};
// the app icon: rounded violet tile with the white glyph on its face
export const markTile = (size = 2) => {
  const g = new THREE.Group();
  const [c, x] = canvas2d(512, 512); const gr = x.createRadialGradient(90, 40, 0, 90, 40, 620);
  gr.addColorStop(0, '#B9A8FF'); gr.addColorStop(0.32, '#8B85FF'); gr.addColorStop(0.7, '#6962F1'); gr.addColorStop(1, '#4E46DD'); x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
  const tx = tex(c);
  const m = new THREE.MeshPhysicalMaterial({map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.14, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.22, envMap: ENV, envMapIntensity: 0.35});
  const tile = new THREE.Mesh(new RoundedBoxGeometry(2, 2, 0.42, 8, 0.5), m); g.add(tile);
  const glyph = markGlyph(new THREE.MeshPhysicalMaterial({color: 0xE9E6FF, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2, envMap: ENV, envMapIntensity: 0.6}), 0.1, 1); glyph.position.z = 0.24; g.add(glyph);
  g.scale.setScalar(size / 2); return g;
};

// ---------------------------------------------------------------- coins: ITLG (gold) and ITL (lilac), glyph raised on both faces
export const coin = (kind: 'itlg' | 'itl' = 'itlg', r = 1) => {
  const g = new THREE.Group(); const m = kind === 'itlg' ? MAT.gold() : MAT.lilac();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.2, 72), m); body.rotation.x = Math.PI / 2; g.add(body);
  const rimT = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.05, 10, 72), m);
  [0.1, -0.1].forEach((z) => { const t = rimT.clone(); t.position.z = z; g.add(t); });
  [1, -1].forEach((s) => { const gl = markGlyph(m, 0.05, 1.05); gl.position.z = s * 0.11; if (s < 0) gl.rotation.y = Math.PI; g.add(gl); });
  g.scale.setScalar(r); return g;
};

// ---------------------------------------------------------------- the phone: pearl body, live canvas screen
export const SCREEN = {w: 1080 * Q, h: 2340 * Q}; // texture px; UI is authored in 390x844 points (x2.769 per Q)
export const makePhone = () => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(3.3, 6.9, 0.36, 8, 0.5), MAT.lilac()); g.add(body);
  const front = new THREE.Mesh(new RoundedBoxGeometry(3.22, 6.82, 0.06, 8, 0.46), MAT.ink()); front.position.z = 0.17; g.add(front);
  const [c, x] = canvas2d(SCREEN.w, SCREEN.h); const t = tex(c);
  // screen slightly below 1.0 so the bloom pass leaves white UI alone
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.06, 6.63), new THREE.MeshBasicMaterial({map: t, toneMapped: false, color: new THREE.Color(0.86, 0.86, 0.86)}));
  screen.position.z = 0.205; g.add(screen);
  // rounded screen corners: mask with an alpha map
  const [mc, mx] = canvas2d(256, 554); mx.fillStyle = '#000'; mx.fillRect(0, 0, 256, 554); mx.fillStyle = '#fff'; mx.beginPath(); mx.roundRect(0, 0, 256, 554, 36); mx.fill();
  (screen.material as THREE.MeshBasicMaterial).alphaMap = new THREE.CanvasTexture(mc); (screen.material as THREE.MeshBasicMaterial).transparent = true;
  [[-1.68, 1.6, 0.5], [-1.68, 0.9, 0.5], [1.68, 1.25, 0.8]].forEach(([px, py, len]) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.06, len, 0.14, 2, 0.03), MAT.lilac()); b.position.set(px, py, 0); g.add(b);
  });
  const cam = new THREE.Mesh(new RoundedBoxGeometry(1.3, 1.3, 0.12, 4, 0.3), MAT.lilac()); cam.position.set(-0.75, 2.5, -0.22); g.add(cam);
  [[-1.02, 2.77], [-1.02, 2.23], [-0.48, 2.5]].forEach(([px, py]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 32), MAT.ink()); l.rotation.x = Math.PI / 2; l.position.set(px, py, -0.3); g.add(l); });
  return {group: g, canvas: c, ctx: x, texture: t, screen};
};

// ---------------------------------------------------------------- bot heads (the cold open crowd), instanced
export const botCrowd = (cols = 13, rows = 9, gap = 1.55) => {
  const n = cols * rows; const g = new THREE.Group();
  const heads = new THREE.InstancedMesh(new RoundedBoxGeometry(1.1, 1.0, 0.95, 5, 0.32), MAT.steel(), n);
  const visor = new THREE.InstancedMesh(new RoundedBoxGeometry(0.86, 0.42, 0.1, 4, 0.16), MAT.ink(), n);
  const eyeMat = new THREE.MeshBasicMaterial({color: 0xFF3B5C, toneMapped: false});
  const eyes = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.06, 0.12, 6, 12), eyeMat, n * 2);
  const ant = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 12, 10), eyeMat, n);
  g.add(heads, visor, eyes, ant);
  const r = rng(11); const P = Array.from({length: n}, (_, i) => ({x: (i % cols - (cols - 1) / 2) * gap + (r() - 0.5) * 0.3, y: (Math.floor(i / cols) - (rows - 1) / 2) * gap * 1.05, z: -r() * 1.2, ph: r() * 6.28, d: Math.hypot(i % cols - (cols - 1) / 2, Math.floor(i / cols) - (rows - 1) / 2)}));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), o = new THREE.Matrix4();
  const col = new THREE.Color();
  eyes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 6), 3);
  // show(t): 0..1 how many rings of heads are visible (from the centre out); look: shared head turn; eye colour
  const update = (t: number, show: number, eyeHex: number, scan = -1) => {
    for (let i = 0; i < n; i++) {
      const P0 = P[i]; const vis = clamp((show * 9 - P0.d) * 1.4); const sc = vis <= 0 ? 0.0001 : pop(vis * 0.6, 10, 0.45);
      e.set(Math.sin(t * 0.9 + P0.ph) * 0.12, Math.sin(t * 0.7 + P0.ph * 1.3) * 0.35, 0); q.setFromEuler(e); s.setScalar(sc);
      p.set(P0.x, P0.y + Math.sin(t * 1.3 + P0.ph) * 0.06, P0.z); m.compose(p, q, s); heads.setMatrixAt(i, m);
      o.makeTranslation(0, 0.05, 0.49); visor.setMatrixAt(i, m.clone().multiply(o));
      o.makeTranslation(0, 0.62, 0); ant.setMatrixAt(i, m.clone().multiply(o));
      [-0.18, 0.18].forEach((ex, j) => { o.makeTranslation(ex, 0.05, 0.56); eyes.setMatrixAt(i * 2 + j, m.clone().multiply(o));
        const lit = scan >= 0 && Math.abs(P0.x * 0.1 - scan) < 0.08 ? 1.6 : 1; col.setHex(eyeHex).multiplyScalar(lit); eyes.setColorAt(i * 2 + j, col); });
    }
    heads.instanceMatrix.needsUpdate = visor.instanceMatrix.needsUpdate = eyes.instanceMatrix.needsUpdate = ant.instanceMatrix.needsUpdate = true;
    if (eyes.instanceColor) eyes.instanceColor.needsUpdate = true;
    (ant.material as THREE.MeshBasicMaterial).color.setHex(eyeHex);
  };
  return {group: g, update, P};
};

// ---------------------------------------------------------------- night globe with violet city lights + human-node network
export const makeGlobe = (r = 3) => {
  const g = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    uniforms: {map: {value: EARTH}, glow: {value: 1}},
    vertexShader: `varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D map;uniform float glow;varying vec2 vUv;varying vec3 vN;varying vec3 vV;
      void main(){vec3 s=texture2D(map,vUv).rgb;float l=dot(s,vec3(.3,.55,.15));
        float city=smoothstep(.1,.55,l);vec3 land=vec3(.03,.025,.08)+s*vec3(.1,.08,.2);
        vec3 c=land+city*vec3(.75,.6,1.6)*glow;
        float fr=pow(1.-max(dot(vN,vV),0.),3.);c+=fr*vec3(.45,.4,1.)*1.3;
        gl_FragColor=vec4(c,1.);}`,
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(r, 128, 64), mat); g.add(earth);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 96, 48), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying vec3 vN;varying vec3 vV;void main(){float f=pow(clamp(1.0+dot(vN,vV),0.,1.),4.);gl_FragColor=vec4(vec3(.55,.5,1.)*f*1.5,f);}`,
  }));
  g.add(atm);
  return {group: g, earth, mat};
};
// points on a sphere joined to their nearest neighbours: the human network
export const network = (n = 90, r = 3.25, seed = 5) => {
  const g = new THREE.Group(); const R0 = rng(seed);
  const pts = Array.from({length: n}, () => { const u = R0() * 2 - 1, a = R0() * Math.PI * 2, s = Math.sqrt(1 - u * u); return new THREE.Vector3(s * Math.cos(a), u, s * Math.sin(a)).multiplyScalar(r); });
  const nodeMat = MAT.glow(0xB9B4FF, 1);
  const nodes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 12, 10), nodeMat, n); g.add(nodes);
  const pairs: [number, number][] = [];
  pts.forEach((p, i) => { const d = pts.map((q, j) => [q.distanceTo(p), j] as [number, number]).filter(([, j]) => j > i).sort((a, b) => a[0] - b[0]).slice(0, 2); d.forEach(([dd, j]) => { if (dd < r * 0.75) pairs.push([i, j]); }); });
  const lp = new Float32Array(pairs.length * 6);
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({color: 0x8B85FF, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}));
  lines.geometry.setAttribute('position', new THREE.BufferAttribute(lp, 3)); g.add(lines);
  const m = new THREE.Matrix4();
  const update = (k: number, t: number) => { // k 0..1 grows the network
    pts.forEach((p, i) => { const v = clamp(k * 1.4 - i / n); m.compose(p, new THREE.Quaternion(), new THREE.Vector3().setScalar(v * (1 + 0.3 * Math.sin(t * 4 + i)))); nodes.setMatrixAt(i, m); });
    nodes.instanceMatrix.needsUpdate = true;
    pairs.forEach(([i, j], q) => { const v = clamp(k * 1.4 - Math.max(i, j) / n); const b = pts[i].clone().lerp(pts[j], v);
      lp.set([pts[i].x, pts[i].y, pts[i].z, b.x, b.y, b.z], q * 6); });
    lines.geometry.attributes.position.needsUpdate = true;
  };
  update(0, 0);
  return {group: g, update, pts};
};

// ---------------------------------------------------------------- the InterLink virtual card (black, as on the site)
export const virtualCard = () => {
  const g = new THREE.Group(); const w = 3.4, h = 2.15;
  const [c, x] = canvas2d(1020 * Q, 645 * Q); x.scale(Q, Q);
  const gr = x.createLinearGradient(0, 0, 1020, 645); gr.addColorStop(0, '#2a2a33'); gr.addColorStop(0.55, '#121218'); gr.addColorStop(1, '#050507'); x.fillStyle = gr; x.fillRect(0, 0, 1020, 645);
  x.globalAlpha = 0.09; x.save(); x.translate(560, 150); x.scale(14, 14); x.fillStyle = '#fff';
  const p = MARK_SVG.match(/<path d="(M17\.3607[^"]+)"/); const p2 = MARK_SVG.match(/<path d="(M10\.9653[^"]+)"/);
  if (p) x.fill(new Path2D(p[1])); if (p2) x.fill(new Path2D(p2[1])); x.restore(); x.globalAlpha = 1;
  x.fillStyle = '#E9E9F0'; x.font = `500 52px ${FONT}`; x.fillText('Virtual Card', 60, 100);
  x.font = `italic 800 84px ${FONT}`; x.textAlign = 'right'; x.fillText('VISA', 960, 110); x.font = `500 26px ${FONT}`; x.fillText('Business', 950, 146); x.textAlign = 'left';
  // chip + contactless
  const cg = x.createLinearGradient(820, 470, 920, 560); cg.addColorStop(0, '#f4f4f7'); cg.addColorStop(1, '#9a9aa5'); x.fillStyle = cg; x.beginPath(); x.roundRect(820, 470, 100, 78, 14); x.fill();
  x.strokeStyle = '#E9E9F0'; x.lineWidth = 5; [16, 30, 44].forEach((rr) => { x.beginPath(); x.arc(940, 509, rr, -0.7, 0.7); x.stroke(); });
  x.save(); x.translate(60, 520); x.scale(1.9, 1.9); x.fillStyle = '#fff'; if (p) x.fill(new Path2D(p[1])); if (p2) x.fill(new Path2D(p2[1])); x.restore();
  x.fillStyle = '#fff'; x.font = `600 46px ${FONT}`; x.fillText('InterLink', 140, 580);
  const face = new THREE.MeshPhysicalMaterial({map: tex(c), roughness: 0.35, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, envMap: ENV, envMapIntensity: 0.9});
  // RoundedBoxGeometry has one material group, so the print goes on a face plane in front of the body
  const card = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.05, 4, 0.02), MAT.ink()); g.add(card);
  const [mc, mx] = canvas2d(340, 215); mx.fillStyle = '#000'; mx.fillRect(0, 0, 340, 215); mx.fillStyle = '#fff'; mx.beginPath(); mx.roundRect(0, 0, 340, 215, 18); mx.fill();
  face.alphaMap = new THREE.CanvasTexture(mc); face.transparent = true;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), face); f.position.z = 0.027; g.add(f);
  return g;
};

// ---------------------------------------------------------------- a DApp tile: candy rounded box with the real app icon on its face
export const dappTile = (src: string, size = 1) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1, 1, 0.26, 5, 0.22), MAT.pearl()));
  const [c, x] = canvas2d(256 * Q, 256 * Q); x.scale(Q, Q); x.beginPath(); x.roundRect(8, 8, 240, 240, 56); x.clip(); x.drawImage(img(src), 8, 8, 240, 240);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({map: tex(c), transparent: true, toneMapped: false, color: new THREE.Color(0.92, 0.92, 0.92)}));
  f.position.z = 0.135; g.add(f); g.scale.setScalar(size); return g;
};

// ---------------------------------------------------------------- a person orb (group mining): glossy sphere with a face disc
export const personOrb = (hue: number, initials: string) => {
  const g = new THREE.Group();
  const [c, x] = canvas2d(256 * Q, 256 * Q); x.scale(Q, Q); const gr = x.createRadialGradient(90, 70, 10, 128, 128, 160);
  gr.addColorStop(0, `hsl(${hue},90%,78%)`); gr.addColorStop(1, `hsl(${hue + 25},70%,45%)`); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#fff'; x.font = `700 96px ${FONT}`; x.textAlign = 'center'; x.fillText(initials, 128, 160);
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), new THREE.MeshPhysicalMaterial({map: tex(c), roughness: 0.25, clearcoat: 1, envMap: ENV, envMapIntensity: 0.9}));
  s.rotation.y = -Math.PI / 2; g.add(s);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.025, 8, 48), MAT.glow(0xB9B4FF, 0.9)); g.add(ring);
  return g;
};

// ---------------------------------------------------------------- the verified badge (shield with a check), extruded
export const shieldBadge = () => {
  const g = new THREE.Group(); const s = new THREE.Shape();
  s.moveTo(0, 1); s.bezierCurveTo(0.45, 0.82, 0.75, 0.8, 0.85, 0.78); s.bezierCurveTo(0.88, 0.1, 0.6, -0.55, 0, -0.95); s.bezierCurveTo(-0.6, -0.55, -0.88, 0.1, -0.85, 0.78); s.bezierCurveTo(-0.75, 0.8, -0.45, 0.82, 0, 1);
  const geo = new THREE.ExtrudeGeometry(s, {depth: 0.25, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 6, curveSegments: 24}); geo.translate(0, 0, -0.125);
  g.add(new THREE.Mesh(geo, MAT.violet()));
  const ck = new THREE.Shape(); ck.moveTo(-0.42, 0.02); ck.lineTo(-0.12, -0.3); ck.lineTo(0.46, 0.32); ck.lineTo(0.34, 0.44); ck.lineTo(-0.12, -0.04); ck.lineTo(-0.3, 0.14);
  const cg = new THREE.ExtrudeGeometry(ck, {depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 3}); const m = new THREE.Mesh(cg, MAT.white()); m.position.z = 0.2; g.add(m);
  return g;
};
