import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import lipsData from './lips.json';
import {NG_CITIES, NG_H, NG_PATH, NG_W} from './nigeria';
import {BODY, C, FPS, HEAD, SCENES} from './theme';
import {expoIn, expoOut, Flash, Grid, Icon, inOut, io, Rings, shake, Shards, snap} from './fx';

type Who = 'girl' | 'boy';
const LIPS = lipsData as Record<Who, {open: number[]; amp: number[]}>;
const isOpen = (who: Who, f: number) => LIPS[who].open[Math.max(0, Math.min(LIPS[who].open.length - 1, f))] === 1;
const ampAt = (who: Who, f: number) => LIPS[who].amp[Math.max(0, Math.min(LIPS[who].amp.length - 1, f))] || 0;

// seconds-based helpers (scenes think in seconds of local time)
const useT = () => useCurrentFrame() / FPS;
const sp = (t: number, at: number, k = 300, d = 20) => snap(t * FPS, at * FPS, k, d);
const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});
const center = (x: number, y: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'});
const head = (size: number, color: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: HEAD, fontWeight: 700, fontSize: size, lineHeight: 0.98, letterSpacing: '-0.035em', color, ...extra,
});
const body = (size: number, color: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: BODY, fontWeight: 500, fontSize: size, lineHeight: 1.25, color, ...extra,
});

// ---------------- characters ----------------
// Real mascots from NEO's X cover. Mouths open only while that kid's own voice is above threshold (lip-flap from src/lips.json).
const VAR = {
  girl: {w: 1550, h: 2000, files: {closed: 'girl-closed', open: 'girl-girlopen'}},
  boy: {w: 1300, h: 2000, files: {closed: 'boy-closed', open: 'boy-boyopen'}},
} as const;
const Talker: React.FC<{who: Who; from: number; width: number; x: number; y: number; style?: React.CSSProperties}> = ({who, from, width, x, y, style}) => {
  const f = useCurrentFrame() + from;
  const v = VAR[who];
  const open = isOpen(who, f);
  const bob = Math.sin(f / 9) * 4 + ampAt(who, f) * -10;
  const h = (width / v.w) * v.h;
  return (
    <div style={{position: 'absolute', left: x, top: y + bob, width, height: h, ...style}}>
      <Img src={staticFile(`chars/${v.files.closed}.png`)} style={{position: 'absolute', inset: 0, width, height: h, opacity: open ? 0 : 1}} />
      <Img src={staticFile(`chars/${v.files.open}.png`)} style={{position: 'absolute', inset: 0, width, height: h, opacity: open ? 1 : 0}} />
    </div>
  );
};
const PAIR_AR = 2587 / 1500;
const Pair: React.FC<{from: number; width: number; x: number; y: number; style?: React.CSSProperties; mute?: boolean}> = ({from, width, x, y, style, mute}) => {
  const f = useCurrentFrame() + from;
  const g = !mute && isOpen('girl', f), b = !mute && isOpen('boy', f);
  const key = g && b ? 'bothopen' : g ? 'girlopen' : b ? 'boyopen' : 'closed';
  const h = width / PAIR_AR;
  return (
    <div style={{position: 'absolute', left: x, top: y + Math.sin(f / 11) * 3, width, height: h, ...style}}>
      {['closed', 'girlopen', 'boyopen', 'bothopen'].map((k) => (
        <Img key={k} src={staticFile(`chars/pair-${k}.png`)} style={{position: 'absolute', inset: 0, width, height: h, opacity: k === key ? 1 : 0}} />
      ))}
    </div>
  );
};
// single pose with a "talking" bounce (pose already has an open, smiling mouth)
const Pose: React.FC<{src: string; who: Who; from: number; w: number; h: number; width: number; x: number; y: number; style?: React.CSSProperties}> = ({src, who, from, w, h, width, x, y, style}) => {
  const f = useCurrentFrame() + from;
  const a = ampAt(who, f);
  const hh = (width / w) * h;
  return (
    <div style={{position: 'absolute', left: x, top: y + Math.sin(f / 10) * 4, width, height: hh, transformOrigin: '50% 100%', transform: `scale(${1 + a * 0.012}, ${1 - a * 0.01 + a * 0.02 * Math.abs(Math.sin(f / 2.2))})`, ...style}}>
      <Img src={staticFile(src)} style={{width, height: hh}} />
    </div>
  );
};

// ---------------- shared pieces ----------------
const BlueField: React.FC<{dark?: boolean; light?: boolean}> = ({dark, light}) => (
  <AbsoluteFill style={{background: light ? `radial-gradient(circle at 50% 35%, #FFFFFF 0%, ${C.ice} 70%)` : dark ? `radial-gradient(circle at 50% 30%, ${C.navy2} 0%, ${C.navy} 60%, #050C2B 100%)` : `radial-gradient(circle at 50% 30%, #3B86FF 0%, ${C.blue} 45%, #0A4FD8 100%)`}}>
    <Grid color={light ? C.blue : C.white} opacity={light ? 0.08 : 0.07} step={54} />
  </AbsoluteFill>
);
const Chip: React.FC<{t: number; at: number; text: string; x: number; y: number; bg?: string; fg?: string; size?: number; icon?: string}> = ({t, at, text, x, y, bg = C.white, fg = C.navy, size = 44, icon}) => {
  if (t < at) return null;
  const s = sp(t, at, 420, 16);
  return (
    <div style={{...center(x, y)}}>
      <div style={{transform: `scale(${s})`, display: 'flex', alignItems: 'center', gap: 14, padding: `${size * 0.36}px ${size * 0.62}px`, borderRadius: 999, background: bg,
        boxShadow: '0 14px 40px rgba(5,12,43,0.28)', whiteSpace: 'nowrap'}}>
        {icon && <Icon name={icon} size={size * 0.9} color={fg === C.navy ? C.green : fg} width={11} p={io(t, at + 0.05, at + 0.35)} />}
        <div style={head(size, fg, {fontWeight: 700, letterSpacing: '-0.01em'})}>{text}</div>
      </div>
    </div>
  );
};
const Stamp: React.FC<{t: number; at: number; text: string; sub?: string; x: number; y: number; color: string; rot?: number; size?: number; icon?: string}> = ({t, at, text, sub, x, y, color, rot = -6, size = 74, icon}) => {
  if (t < at) return null;
  const s = sp(t, at, 520, 18);
  return (
    <div style={center(x, y)}>
      <div style={{transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, (t - at) * 8), border: `7px solid ${color}`, borderRadius: 22, padding: '14px 30px', background: 'rgba(255,255,255,0.94)',
        display: 'flex', alignItems: 'center', gap: 18, boxShadow: '0 16px 40px rgba(5,12,43,0.25)'}}>
        {icon && <Icon name={icon} size={size * 0.95} color={color} width={12} />}
        <div>
          <div style={head(size, color, {whiteSpace: 'nowrap', letterSpacing: '-0.02em'})}>{text}</div>
          {sub && <div style={body(size * 0.42, C.ink, {opacity: 0.75, marginTop: 4})}>{sub}</div>}
        </div>
      </div>
    </div>
  );
};
const Badge: React.FC<{w: number}> = ({w}) => (
  <div style={{width: w, height: w, borderRadius: w * 0.22, background: C.white, display: 'grid', placeItems: 'center', boxShadow: '0 24px 60px rgba(5,12,43,0.35)'}}>
    <Img src={staticFile('brand/neo-logo.svg')} style={{width: w * 0.8, height: w * 0.8}} />
  </div>
);
const Words: React.FC<{t: number; words: string[]; at: number[]; size: number; color: string; accent?: number[]; accentColor?: string; style?: React.CSSProperties}> = ({t, words, at, size, color, accent = [], accentColor = C.amber, style}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', columnGap: size * 0.24, rowGap: 2, ...style}}>
    {words.map((w, i) => {
      const s = sp(t, at[i], 420, 24);
      return (
        <div key={i} style={{overflow: 'hidden', height: size * 1.08}}>
          <div style={head(size, accent.includes(i) ? accentColor : color, {transform: `translateY(${t < at[i] ? size * 1.2 : (1 - s) * size * 1.1}px)`})}>{w}</div>
        </div>
      );
    })}
  </div>
);
const CART = 'M10 18 H22 L32 66 H80 L90 32 H28';
const ProductImg: React.FC<{src: string; w: number; style?: React.CSSProperties}> = ({src, w, style}) => <Img src={staticFile(`products/${src}`)} style={{width: w, display: 'block', ...style}} />;

// ============ 1 | HOOK 0–7.5 s ============
export const Hook: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const from = 0;
  const push = interpolate(t, [0, 4.75], [0.9, 1.0], {extrapolateRight: 'clamp'});
  const pairIn = t >= 4.75;
  const zoom = io(t, 7.0, 7.5, 1, 5.5, expoIn);
  const blur = io(t, 7.15, 7.5, 0, 14, expoIn);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <BlueField dark />
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${pairIn ? 45 : 40}%, rgba(26,111,255,0.35) 0%, transparent 55%)`}} />
      <div style={{position: 'absolute', inset: 0, transform: shake(f, [Math.round(2.05 * FPS), Math.round(3.17 * FPS), Math.round(6.36 * FPS)], 18)}}>
        {!pairIn && (
          <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 900px', transform: `scale(${push})`}}>
            <Talker who="boy" from={from} width={1300} x={-110} y={150} />
          </div>
        )}
        {pairIn && (
          <div style={{position: 'absolute', inset: 0, transformOrigin: '230px 1350px', transform: `scale(${zoom})`, filter: `blur(${blur}px)`}}>
            <Pair from={from} width={1120} x={-20 + (1 - sp(t, 4.75, 260, 22)) * 380} y={830} />
          </div>
        )}
        {/* the complaint, word by word (boy's line timing) */}
        {t < 4.95 && (
          <div style={{...abs(90, 270, {width: 900}), opacity: 1 - io(t, 4.7, 4.95)}}>
            <Words t={t} words={['Online', 'shopping?']} at={[0.53, 0.95]} size={104} color={C.white} accent={[1]} />
          </div>
        )}
        {t < 6.36 && <Stamp t={t} at={2.05} text="FAKE PRODUCTS" x={360} y={1440} color={C.red} rot={-7} icon="cross" />}
        {t < 6.36 && <Stamp t={t} at={3.17} text="LATE DELIVERIES" x={690} y={1555} color={C.red} rot={5} icon="clock" />}
        {/* girl's answer */}
        {t >= 4.94 && t < 7.1 && (
          <div style={abs(90, 300, {width: 900})}>
            <Words t={t} words={["That's", 'because', 'you', "haven't", 'met']} at={[5.1, 5.26, 5.42, 5.6, 5.94]} size={84} color={C.white} />
          </div>
        )}
        {t >= 6.36 && t < 7.1 && (
          <div style={center(540, 650)}>
            <div style={{transform: `scale(${2.4 - 1.4 * sp(t, 6.36, 480, 16)}) rotate(${(1 - sp(t, 6.36, 480, 16)) * -12}deg)`}}><Badge w={300} /></div>
          </div>
        )}
      </div>
      <Shards f={f} start={Math.round(6.36 * FPS)} x={420} y={1450} colors={[C.red, C.white, C.blue, C.amber]} count={40} spread={900} life={14} />
      <Rings cx={540} cy={650} radii={[200 + 400 * io(t, 6.36, 6.9)]} color={C.white} width={10 * (1 - io(t, 6.36, 6.9))} opacity={t >= 6.36 && t < 6.9 ? 1 : 0} />
      <Flash f={f} at={Math.round(6.36 * FPS)} len={3} color={C.white} peak={0.5} />
      <AbsoluteFill style={{background: C.white, opacity: io(t, 7.3, 7.5, 0, 1, expoIn)}} />
    </AbsoluteFill>
  );
};

// ============ 2 | BROWSE 7.5–15.0 s ============
export const Browse: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const from = Math.round(SCENES.browse[0] * FPS);
  // phone portal grows out of the white flash
  const portal = sp(t, 0.05, 220, 22);
  const toWide = io(t, 3.86, 4.3, 0, 1, inOut); // phone morphs into a wide cinema card for the car
  const out = io(t, 5.05, 5.4, 0, 1, expoIn); // everything clears for the counter
  const pw = interpolate(toWide, [0, 1], [410, 960]), ph = interpolate(toWide, [0, 1], [890, 560]);
  const px = interpolate(toWide, [0, 1], [600, 60]), py = interpolate(toWide, [0, 1], [640, 600]);
  const products = [
    {src: 'laptop-new.png', w: 210, at: 0.6, label: 'LAPTOPS', slot: [180, 420]},
    {src: 'phone.png', w: 120, at: 1.4, label: 'PHONES', slot: [420, 420]},
    {src: 'tv.png', w: 220, at: 2.04, label: 'TVS', slot: [660, 420]},
    {src: 'ac.png', w: 230, at: 2.76, label: 'ACS', slot: [900, 420]},
  ];
  const count = Math.round(interpolate(t, [5.45, 6.4], [0, 2500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: expoOut}));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <BlueField />
      <Rings cx={540} cy={900} radii={[380, 520, 680]} color={C.white} width={2} opacity={0.16} progress={io(t, 0, 1.2)} />
      <div style={{position: 'absolute', inset: 0, opacity: 1 - out, transform: `translateY(${-out * 120}px)`}}>
        {/* the store, inside a phone */}
        <div style={{position: 'absolute', left: px, top: py, width: pw, height: ph, borderRadius: interpolate(toWide, [0, 1], [56, 34]), background: '#050C2B', padding: 12,
          transform: `scale(${portal})`, transformOrigin: '20% 60%', boxShadow: '0 40px 100px rgba(5,12,43,0.45)'}}>
          <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: interpolate(toWide, [0, 1], [44, 24]), overflow: 'hidden', background: C.white}}>
            <Img src={staticFile('products/neostore-screen.jpg')} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: 'auto', opacity: 1 - toWide}} />
            {t > 3.7 && (
              <OffthreadVideo src={staticFile('products/car.mp4')} muted startFrom={0} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: toWide}} />
            )}
          </div>
        </div>
        {t >= 3.88 && <Chip t={t} at={3.9} text="CARS" x={250} y={1170} bg={C.amber} fg={C.navy} size={62} />}
        {t >= 4.36 && (
          <div style={{...abs(560, 1080), transform: `translateX(${(1 - sp(t, 4.36, 260, 18)) * 700}px)`}}>
            <ProductImg src="bike.png" w={470} />
          </div>
        )}
        {t >= 4.36 && <Chip t={t} at={4.42} text="BIKES" x={800} y={1500} bg={C.white} fg={C.navy} size={62} />}
        {/* products burst out of the store onto the shelf, one per word */}
        {products.map((p, i) => {
          if (t < p.at) return null;
          const k = sp(t, p.at, 200, 17);
          const sx = 805, sy = 1080;
          const x = interpolate(k, [0, 1], [sx, p.slot[0]]), y = interpolate(k, [0, 1], [sy, p.slot[1]]);
          const leave = io(t, 3.86, 4.2);
          return (
            <div key={i} style={{...center(x, y - leave * 40), opacity: 1 - leave * 0.0}}>
              <div style={{transform: `scale(${0.3 + 0.7 * k}) rotate(${(1 - k) * 25}deg)`, display: 'grid', justifyItems: 'center', gap: 10}}>
                <div style={{height: 190, display: 'grid', alignItems: 'end'}}><ProductImg src={p.src} w={p.w} style={{filter: 'drop-shadow(0 16px 24px rgba(5,12,43,0.35))'}} /></div>
                <div style={head(40, C.white, {letterSpacing: '0.04em'})}>{p.label}</div>
              </div>
            </div>
          );
        })}
        {/* girl explaining, phone in hand */}
        <Pose src="chars/girl-phone.png" who="girl" from={from} w={1143} h={1818} width={600} x={-70 - io(t, 3.86, 4.3) * 520} y={830 + (1 - sp(t, 0.15, 240, 20)) * 600} />
      </div>
      {/* 2,500+ products */}
      {t > 5.4 && (
        <div style={{position: 'absolute', inset: 0, opacity: io(t, 5.4, 5.6)}}>
          <div style={center(540, 820)}>
            <div style={{transform: `scale(${0.7 + 0.3 * sp(t, 5.4, 300, 18)})`, textAlign: 'center'}}>
              <div style={head(250, C.white, {letterSpacing: '-0.05em'})}>{count.toLocaleString('en-US')}+</div>
              <div style={head(92, C.amber, {letterSpacing: '0.06em', marginTop: 10})}>PRODUCTS</div>
              <div style={body(44, C.white, {opacity: io(t, 6.2, 6.6) * 0.9, marginTop: 26})}>One store. Delivered free.</div>
            </div>
          </div>
        </div>
      )}
      <Flash f={f} at={0} len={4} color={C.white} peak={1} />
    </AbsoluteFill>
  );
};

// ============ 3 | BUILD YOUR SETUP 15.0–24.23 s ============
export const Build: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const from = Math.round(SCENES.build[0] * FPS);
  const merge = io(t, 3.45, 4.15, 0, 1, inOut);
  const steps = io(t, 5.3, 5.65, 0, 1, expoOut);
  const clear = io(t, 4.95, 5.3, 0, 1, expoIn);
  const parts = [
    {src: 'monitor.jpg', w: 300, card: true, x: 690, y: 640, r: -8},
    {src: 'keyboard.jpg', w: 300, card: true, x: 820, y: 980, r: 7},
    {src: 'laptop-used.png', w: 280, card: false, x: 560, y: 1230, r: -4},
    {src: 'tv.png', w: 280, card: false, x: 860, y: 1360, r: 9},
  ];
  const ticks = [{t: 4.15, text: 'Ports'}, {t: 4.45, text: 'Screens'}, {t: 4.75, text: 'Power'}];
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <BlueField dark />
      <div style={{position: 'absolute', inset: 0, opacity: 1 - clear, transform: `translateY(${-clear * 80}px)`}}>
        {/* headline swaps from his doubt to her answer */}
        {t < 3.3 && (
          <div style={abs(90, 270, {width: 900})}>
            <Words t={t} words={['GAMING', 'SETUP?']} at={[0.35, 0.65]} size={124} color={C.white} accent={[1]} />
            <div style={{marginTop: 18}}><Words t={t} words={["I'll", 'get', 'the', 'wrong', 'parts.']} at={[1.56, 1.66, 1.76, 1.86, 2.0]} size={56} color={C.white} accent={[3]} accentColor={C.red} /></div>
          </div>
        )}
        {t >= 3.3 && (
          <div style={abs(90, 270, {width: 900})}>
            <Words t={t} words={['NEO', 'checks', 'it', 'works', 'together.']} at={[3.35, 3.55, 3.7, 3.82, 4.0]} size={96} color={C.white} accent={[0]} accentColor={C.amber} />
          </div>
        )}
        {/* chaos -> snap into a real NeoStore gaming setup */}
        {parts.map((p, i) => {
          const wob = (1 - merge) * Math.sin(f / 6 + i) * 6;
          const x = interpolate(merge, [0, 1], [p.x, 540]), y = interpolate(merge, [0, 1], [p.y, 930]);
          const appear = sp(t, 0.5 + i * 0.25, 260, 16);
          return (
            <div key={i} style={{...center(x, y), opacity: 1 - io(t, 3.9, 4.15)}}>
              <div style={{transform: `scale(${appear * (1 - merge * 0.5)}) rotate(${p.r * (1 - merge) + wob}deg)`, position: 'relative'}}>
                <ProductImg src={p.src} w={p.w} style={p.card ? {borderRadius: 22, boxShadow: '0 20px 50px rgba(0,0,0,0.4)'} : {filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.45))'}} />
                {t > 1.86 && (
                  <div style={{position: 'absolute', right: -24, top: -24, width: 72, height: 72, borderRadius: 36, background: C.red, display: 'grid', placeItems: 'center',
                    transform: `scale(${sp(t, 1.86 + i * 0.08, 520, 14) * (1 - merge)})`}}>
                    <Icon name="cross" size={44} color={C.white} width={14} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div style={{...abs(90, 600), width: 900, height: 675, borderRadius: 34, overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.5)',
          clipPath: `inset(${(1 - merge) * 50}% ${(1 - merge) * 50}% round 34px)`, opacity: merge}}>
          <Img src={staticFile('products/setup-gaming-setup.jpg')} style={{width: 900, height: 675, transform: `scale(${1.15 - 0.15 * merge})`}} />
        </div>
        {ticks.map((k, i) => <Chip key={i} t={t} at={k.t} text={k.text} x={250 + i * 290} y={1210} icon="tick" size={46} />)}
        {/* boy doubts, then the girl answers */}
        <div style={{opacity: 1 - io(t, 3.2, 3.5), transform: `translateX(${-io(t, 3.2, 3.5) * 300}px)`}}>
          <Talker who="boy" from={from} width={720} x={-150} y={760} />
        </div>
        {t >= 3.15 && (
          <div style={{transform: `translateX(${(1 - sp(t, 3.15, 240, 20)) * 600}px)`}}>
            <Talker who="girl" from={from} width={620} x={560} y={1240} />
          </div>
        )}
      </div>
      {/* their 3 steps, in their words */}
      {t > 5.3 && (
        <div style={{position: 'absolute', inset: 0, opacity: steps, transform: `translateY(${(1 - steps) * 160}px)`}}>
          <div style={abs(90, 300, {width: 900})}>
            <div style={head(54, C.amber, {letterSpacing: '0.02em'})}>BUILD YOUR SETUP</div>
            <div style={head(96, C.white, {marginTop: 14})}>Pick everything in one place.</div>
          </div>
          {[
            ['Tell us what you need', 'Three quick questions, or skip and pick yourself.'],
            ['We check it works together', 'Ports, screens, desk size and power, as you pick.'],
            ['One cart, free delivery', 'Everything goes in as one setup.'],
          ].map(([a, b], i) => {
            const s = sp(t, 5.6 + i * 0.4, 300, 20);
            return (
              <div key={i} style={{...abs(90, 760 + i * 230), width: 900, height: 200, borderRadius: 30, background: C.white, display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px',
                transform: `translateX(${(1 - s) * 1100}px)`, boxShadow: '0 20px 50px rgba(0,0,0,0.35)'}}>
                <div style={{width: 104, height: 104, borderRadius: 52, background: C.blue, display: 'grid', placeItems: 'center', flex: 'none', ...head(56, C.white)}}>{i + 1}</div>
                <div>
                  <div style={head(50, C.navy, {letterSpacing: '-0.02em'})}>{a}</div>
                  <div style={body(32, C.ink, {opacity: 0.7, marginTop: 8})}>{b}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============ 4 | PAY 24.23–29.42 s ============
export const Pay: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const from = Math.round(SCENES.pay[0] * FPS);
  const cart = sp(t, 0.1, 420, 16);
  const morph = io(t, 0.55, 0.95, 0, 1, inOut);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <BlueField />
      <Rings cx={540} cy={820} radii={[300, 390, 500]} color={C.white} width={2} opacity={0.22} progress={io(t, 0.1, 1.2)} />
      <div style={abs(90, 270, {width: 900})}>
        <Words t={t} words={['Pay', 'with', 'Flutterwave,', 'card', 'or', 'transfer.']} at={[0.37, 0.5, 0.64, 1.36, 1.6, 1.92]} size={80} color={C.white} accent={[2, 3, 5]} />
      </div>
      <div style={{...center(540, 840), transform: `translate(-50%,-50%) ${shake(f, [Math.round(0.37 * FPS)], 10)}`}}>
        <svg width={460} height={460} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
          <g opacity={1 - morph} transform={`translate(50 50) scale(${cart * (1 - morph * 0.4)}) translate(-50 -50)`}>
            <path d={CART} fill="none" stroke={C.white} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={38} cy={80} r={6} fill={C.white} /><circle cx={74} cy={80} r={6} fill={C.white} />
          </g>
          <g opacity={morph} transform={`translate(50 50) scale(${0.6 + 0.4 * morph}) translate(-50 -50)`}>
            <path d="M50 6 L86 19 V46 C86 71 70 86 50 94 C30 86 14 71 14 46 V19 Z" fill={C.white} />
            <path d="M31 50 L45 64 L71 36" fill="none" stroke={C.blue} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - io(t, 0.9, 1.3)} />
          </g>
        </svg>
      </div>
      {morph > 0 && <Rings cx={540} cy={840} radii={[230 + 300 * io(t, 0.7, 1.3)]} color={C.white} width={12 * (1 - io(t, 0.7, 1.3))} />}
      <Chip t={t} at={0.64} text="Flutterwave" x={290} y={1150} size={46} />
      <Chip t={t} at={1.36} text="Cards" x={800} y={1150} size={46} />
      <Chip t={t} at={1.92} text="Transfer" x={545} y={1265} size={46} />
      {t > 2.6 && (
        <div style={{...center(650, 1455), opacity: io(t, 2.6, 3.0), textAlign: 'center'}}>
          <div style={head(64, C.white, {letterSpacing: '0.02em'})}>SECURE PAYMENTS</div>
          <div style={body(34, C.white, {opacity: 0.85, marginTop: 8})}>Visa · Mastercard · Verve · Flutterwave</div>
        </div>
      )}
      <div style={{transform: `translateX(${(1 - sp(t, 0.05, 240, 20)) * -500}px)`}}>
        <Talker who="girl" from={from} width={360} x={-70} y={1330} />
      </div>
    </AbsoluteFill>
  );
};

// ============ 5 | RELAX 29.42–37.5 s ============
export const Relax: React.FC = () => {
  const t = useT();
  const from = Math.round(SCENES.relax[0] * FPS);
  const mapW = 600, mapH = (mapW / NG_W) * NG_H, mx = 50, my = 560;
  const P = (k: string) => [mx + (NG_CITIES[k][0] / NG_W) * mapW, my + (NG_CITIES[k][1] / NG_W) * mapW];
  const hub = P('Lagos');
  const dests = ['Ibadan', 'Benin', 'Port Harcourt', 'Enugu', 'Abuja', 'Kaduna', 'Kano', 'Jos', 'Sokoto', 'Maiduguri', 'Calabar'];
  const draw = io(t, 0.4, 2.4, 0, 1, inOut);
  const truck = io(t, 0.6, 2.4, 0, 1, inOut);
  const kano = P('Kano');
  const cx = (hub[0] + kano[0]) / 2 - 60, cy = (hub[1] + kano[1]) / 2 - 40;
  const bx = (1 - truck) ** 2 * hub[0] + 2 * (1 - truck) * truck * cx + truck ** 2 * kano[0];
  const by = (1 - truck) ** 2 * hub[1] + 2 * (1 - truck) * truck * cy + truck ** 2 * kano[1];
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <BlueField light />
      <div style={abs(90, 270, {width: 900})}>
        <Words t={t} words={['FREE', 'DELIVERY', 'ACROSS', 'NIGERIA.']} at={[0.33, 0.5, 0.8, 1.2]} size={104} color={C.navy} accent={[3]} accentColor={C.blue} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${mx} ${my}) scale(${mapW / NG_W})`} opacity={io(t, 0.1, 0.5)}>
          <path d={NG_PATH} fill={C.navy} stroke={C.blue} strokeWidth={6} />
        </g>
        {dests.map((d, i) => {
          const q = P(d);
          const p = Math.max(0, Math.min(1, draw * 1.6 - i * 0.06));
          const mxp = (hub[0] + q[0]) / 2, myp = Math.min(hub[1], q[1]) - 50;
          return (
            <g key={d}>
              <path d={`M${hub[0]} ${hub[1]} Q${mxp} ${myp} ${q[0]} ${q[1]}`} fill="none" stroke={C.amber} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              <circle cx={q[0]} cy={q[1]} r={p > 0.98 ? 9 : 0} fill={C.white} stroke={C.amber} strokeWidth={4} />
            </g>
          );
        })}
        <circle cx={hub[0]} cy={hub[1]} r={14} fill={C.amber} />
        <g transform={`translate(${bx - 26} ${by - 26})`} opacity={truck > 0 && truck < 1 ? 1 : 0}>
          <rect width={52} height={52} rx={8} fill="#C98B4E" stroke={C.white} strokeWidth={3} />
          <path d="M0 18 H52 M26 0 V18" stroke="#8A5A2B" strokeWidth={4} />
        </g>
      </svg>
      <Stamp t={t} at={2.83} text="100% AUTHENTIC" sub="From authorized distributors" x={360} y={1260} color={C.green} rot={-5} size={62} icon="tick" />
      <Stamp t={t} at={4.83} text="7-DAY DEFECT RETURNS" sub="For verified factory defects" x={420} y={1445} color={C.blue} rot={4} size={54} />
      <div style={{transform: `translateX(${(1 - sp(t, 0.1, 240, 20)) * 500}px)`}}>
        <Pose src="chars/boy-thumbs.png" who="boy" from={from} w={850} h={1736} width={470} x={630} y={640} />
      </div>
    </AbsoluteFill>
  );
};

// ============ 6 | HERO + END CARD 37.5–43.3 s ============
export const Hero: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const from = Math.round(SCENES.hero[0] * FPS);
  const words = [{w: 'BROWSE.', at: 0.25}, {w: 'PAY.', at: 0.62}, {w: 'RELAX.', at: 1.15}];
  const gone = io(t, 2.3, 2.6, 0, 1, expoIn);
  const box = sp(t, 2.45, 300, 15);
  const lid = io(t, 2.85, 3.15, 0, 1, expoOut);
  const card = io(t, 3.0, 3.55, 0, 1, expoOut);
  const enter = (a: number, b: number, dy = 40): React.CSSProperties => ({opacity: io(t, a, b), transform: `translateY(${io(t, a, b, dy, 0)}px)`});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <BlueField />
      <Rings cx={540} cy={700} radii={[280 + 300 * io(t, 0.2, 1.6), 420 + 360 * io(t, 0.3, 1.8)]} color={C.white} width={3} opacity={0.25} />
      {/* the slogan, both kids together */}
      <div style={{position: 'absolute', inset: 0, opacity: 1 - gone, transform: `scale(${1 - gone * 0.3})`, transformOrigin: '540px 640px'}}>
        {words.map((w, i) => {
          if (t < w.at) return null;
          const s = sp(t, w.at, 480, 18);
          return (
            <div key={i} style={{...center(540, 380 + i * 190)}}>
              <div style={head(176, i === 2 ? C.amber : C.white, {transform: `scale(${2 - s})`, letterSpacing: '-0.04em'})}>{w.w}</div>
            </div>
          );
        })}
      </div>
      {/* a NEO delivery box drops in and opens into the end card */}
      {t > 2.4 && t < 3.4 && (
        <div style={{...center(540, 640 - (1 - box) * 600), opacity: 1 - io(t, 3.15, 3.4)}}>
          <svg width={340} height={300} viewBox="0 0 120 106" style={{overflow: 'visible'}}>
            <rect x={10} y={36} width={100} height={66} rx={6} fill="#C98B4E" />
            <rect x={10} y={36} width={100} height={12} fill="#B27740" />
            <g transform={`rotate(${-lid * 70} 10 36)`}><rect x={10} y={22} width={50} height={16} rx={4} fill="#D99B5E" /></g>
            <g transform={`rotate(${lid * 70} 110 36)`}><rect x={60} y={22} width={50} height={16} rx={4} fill="#D99B5E" /></g>
            <rect x={48} y={52} width={24} height={24} rx={4} fill={C.white} opacity={0.9} />
          </svg>
        </div>
      )}
      {t > 2.9 && (
        <>
          <div style={{...center(540, 530 + (1 - card) * 120), opacity: card}}>
            <div style={{transform: `scale(${0.6 + 0.4 * card})`}}><Badge w={330} /></div>
          </div>
          <div style={{position: 'absolute', top: 790, width: 1080, textAlign: 'center', ...enter(3.15, 3.55)}}>
            <div style={head(84, C.white, {letterSpacing: '-0.03em', maxWidth: 820, margin: '0 auto', textWrap: 'balance'} as React.CSSProperties)}>Redefining the way you shop</div>
          </div>
          <div style={{position: 'absolute', top: 1000, width: 1080, textAlign: 'center', ...enter(3.25, 3.65, 20)}}>
            <div style={body(44, C.white, {opacity: 0.92})}>Free Delivery across Nigeria.</div>
          </div>
          <div style={{position: 'absolute', top: 1085, width: 1080, display: 'flex', justifyContent: 'center', ...enter(3.35, 3.75, 20)}}>
            <div style={{padding: '26px 64px', borderRadius: 999, background: C.white, ...head(52, C.blue, {letterSpacing: '-0.01em'}), boxShadow: '0 20px 50px rgba(5,12,43,0.3)'}}>Shop now →</div>
          </div>
          <div style={{position: 'absolute', top: 1225, width: 1080, textAlign: 'center', ...enter(3.45, 3.85, 0)}}>
            <div style={head(46, C.white)}>neostore.ng</div>
            <div style={body(34, C.white, {opacity: 0.8, marginTop: 6})}>@neo_officialll</div>
          </div>
        </>
      )}
      {/* the kids stay with us: talking on the slogan, then smiling at the bottom of the end card */}
      <Pair from={from} width={1180} x={-50} y={interpolate(card, [0, 1], [1010, 1330])} mute={t > 2.4} style={{opacity: 1}} />
      <Flash f={f} at={Math.round(2.95 * FPS)} len={3} color={C.white} peak={0.4} />
    </AbsoluteFill>
  );
};

// ============ 7 | CREDIT 43.3–45.0 s ============
export const Credit: React.FC = () => {
  const t = useT();
  const ring = io(t, 0, 0.45, 0, 1, inOut);
  const ph = sp(t, 0.05, 300, 20);
  const fade = io(t, 1.45, 1.7, 0, 1, expoIn);
  return (
    <AbsoluteFill style={{background: '#0B0716', overflow: 'hidden'}}>
      <Grid color="#7336FF" opacity={0.08} step={54} />
      <AbsoluteFill style={{background: `radial-gradient(circle at 540px 820px, rgba(26,111,255,0.4) 0%, transparent 45%)`}} />
      <Rings cx={540} cy={820} radii={[222]} color={C.blue} width={5} progress={ring} />
      <Rings cx={540} cy={820} radii={[256, 310]} color={C.white} width={1.2} progress={ring} opacity={0.25} />
      <div style={center(540, 820)}>
        <div style={{width: 392, height: 392, borderRadius: '50%', overflow: 'hidden', position: 'relative', transform: `scale(${0.82 + 0.18 * ph})`, opacity: io(t, 0.05, 0.25),
          boxShadow: '0 0 0 6px rgba(255,255,255,0.95), 0 30px 90px rgba(26,111,255,0.5)'}}>
          <Img src={staticFile('brand/stephen.jpg')} style={{position: 'absolute', left: -4, top: -4, width: 400, height: 400}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1140, width: 1080, textAlign: 'center', ...head(88, C.white, {letterSpacing: '0.06em'}), opacity: io(t, 0.2, 0.5), transform: `translateY(${io(t, 0.2, 0.5, 30, 0)}px)`}}>STEPHEN WISDOM</div>
      <div style={{position: 'absolute', left: 390, top: 1262, width: 300, height: 4, background: C.blue, transform: `scaleX(${io(t, 0.35, 0.65)})`}} />
      <div style={{position: 'absolute', top: 1295, width: 1080, textAlign: 'center', ...body(40, '#CFD8EE', {fontWeight: 600, letterSpacing: '0.16em'}), opacity: io(t, 0.4, 0.7)}}>FULL STACK DIGITAL CREATIVE</div>
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
    </AbsoluteFill>
  );
};
