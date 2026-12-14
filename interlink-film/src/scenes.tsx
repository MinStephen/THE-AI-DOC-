// The 2D layer over the 3D worlds: kinetic voice-over lines, section kickers, chips, the X post cards, $ITLG, end card.
// Every time comes from timeline.json (the voice-over table), so the words land on the spoken words.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, DUR, HIT, SC, S, E} from './theme';
import {POSTS} from './app';
import {Chip, Glass, Icon, Kicker, Words, XCard, eio, eo, font, goldText, k01, spring, useT, violetText, win} from './ui';

const Row: React.FC<{children: React.ReactNode; y: number; x?: number; w?: number; gap?: number; center?: boolean}> = ({children, y, x = 80, w = 920, gap = 16, center}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, justifyContent: center ? 'center' : 'flex-start'}}>{children}</div>
);
const only = (t: number, a: number, b: number) => t >= a - 0.1 && t <= b + 0.4;

// ======================================================================= cold open: AI can fake a face, a voice, a crowd
export const Hook: React.FC = () => {
  const t = useT(); if (!only(t, 0, SC.hook[1])) return null;
  const off = S('L02', 0) - 0.3;
  return (
    <AbsoluteFill>
      <Words t={t} text="AI can fake a face." at={S('L01', 0) + 0.05} out={off} y={180} size={108} align="center" x={40} w={1000} emph={['face.']} stagger={0.2} />
      <Words t={t} text="A voice." at={S('L01', 1)} out={off} y={320} size={108} align="center" x={40} w={1000} emph={['voice.']} />
      <Words t={t} text="Even a whole crowd." at={S('L01', 2)} out={off} y={460} size={108} align="center" x={40} w={1000} emph={['crowd.']} stagger={0.17} />
      <Words t={t} text={'So how do you prove\nyou\'re human?'} at={S('L02', 0)} out={SC.hook[1] - 0.12} y={1330} size={100} align="center" x={40} w={1000} emph={['human?']} stagger={0.13} />
    </AbsoluteFill>
  );
};

// ======================================================================= title: meet InterLink
export const Title: React.FC = () => {
  const t = useT(); if (!only(t, SC.title[0], SC.title[1])) return null; const out = SC.title[1] - 0.3;
  return (
    <AbsoluteFill>
      <Words t={t} text="Meet InterLink." at={S('L03', 0)} out={out} y={1200} size={136} align="center" x={0} w={1080} emph={['InterLink.']} stagger={0.22} />
      <Kicker t={t} text="The Human Network" at={S('L03', 1)} out={out} y={1385} align="center" x={0} w={1080} color={C.lilac} />
      <Words t={t} text="for the age of AI." at={S('L03', 1) + 0.75} out={out} y={1475} size={76} weight={600} align="center" x={0} w={1080} emph={['AI.']} stagger={0.12} />
    </AbsoluteFill>
  );
};

// ======================================================================= the app: verify, earn, group, send, spend, dapps, to X
const Sec: React.FC<{t: number; text: string; sc: [number, number]; color?: string}> = ({t, text, sc, color}) => <Kicker t={t} text={text} at={sc[0] + 0.1} out={sc[1] - 0.3} y={104} color={color} />;

export const App: React.FC = () => {
  const t = useT(); if (!only(t, SC.verify[0], SC.tox[1])) return null;
  const v = SC.verify, ea = SC.earn, g = SC.group, se = SC.send, sp = SC.spend, d = SC.dapps, tx = SC.tox;
  return (
    <AbsoluteFill>
      {/* verify */}
      <Sec t={t} text="Identity · Proof of human" sc={v} />
      <Words t={t} text="Scan once." at={S('L04', 0)} out={S('L04', 1) - 0.3} y={175} size={116} emph={['once.']} />
      <Words t={t} text="You're a verified human." at={S('L04', 0) + 0.95} out={S('L04', 1) - 0.3} y={320} size={58} weight={600} stagger={0.1} emph={['human.']} />
      <Words t={t} text="7M+ already are." at={S('L04', 1)} out={v[1] - 0.3} y={175} size={116} emph={['7M+']} stagger={0.2} />
      <Row y={330}>
        <Chip t={t} at={S('L04', 1) + 0.6} out={v[1] - 0.3} text="9M+ InterLink IDs" icon="badge-check" />
        <Chip t={t} at={S('L04', 1) + 0.8} out={v[1] - 0.3} text="One person, one ID" icon="fingerprint" />
      </Row>
      {/* earn */}
      <Sec t={t} text="Earn · Human Node" sc={ea} color={C.gold} />
      <Words t={t} text={'Become a\nHuman Node.'} at={S('L05', 0)} out={S('L05', 1) - 0.25} y={175} size={108} emph={['Human', 'Node.']} stagger={0.14} />
      <Words t={t} text="One tap to mine." at={S('L05', 1)} out={ea[1] - 0.3} y={175} size={116} gold={['mine.']} stagger={0.13} />
      <Row y={330}>
        <Chip t={t} at={S('L05', 2)} out={ea[1] - 0.3} text="Free" icon="sparkles" acc={C.gold} />
        <Chip t={t} at={S('L05', 2) + 0.45} out={ea[1] - 0.3} text="No battery drain" icon="zap" acc={C.gold} />
        <Chip t={t} at={S('L05', 2) + 0.9} out={ea[1] - 0.3} text="Six times a day" icon="pickaxe" acc={C.gold} />
      </Row>
      {/* group */}
      <Sec t={t} text="Community · Group mining" sc={g} color={C.cyan} />
      <Words t={t} text="Mine with friends." at={S('L06', 0)} out={g[1] - 0.3} y={175} size={110} emph={['friends.']} stagger={0.14} />
      <Words t={t} text="Everyone's rate goes up." at={S('L06', 0) + 1.25} out={g[1] - 0.3} y={318} size={58} weight={600} stagger={0.1} />
      <Sticker t={t} at={S('L06', 1)} out={g[1] - 0.3} />
      {/* send */}
      <Sec t={t} text="Payments · Send by name" sc={se} />
      <Words t={t} text="Sending $ITLG?" at={S('L08', 0)} out={S('L08', 1) - 0.25} y={175} size={116} gold={['$ITLG']} stagger={0.18} />
      <Words t={t} text="Just type a name." at={S('L08', 1)} out={se[1] - 0.3} y={175} size={116} emph={['name.']} stagger={0.13} />
      <AddrVsName t={t} at={S('L08', 2)} out={se[1] - 0.3} />
      {/* spend */}
      <Sec t={t} text="Pay · Top up · Gift" sc={sp} color={C.magenta} />
      <Words t={t} text={'One card,\n150+ countries.'} at={S('L09', 0) + 0.1} out={sp[1] - 0.3} y={175} size={104} emph={['150+', 'countries.']} stagger={0.16} />
      <Row y={420} gap={14}>
        <Chip t={t} at={S('L09', 0) + 1.6} out={sp[1] - 0.3} text="Visa" icon="credit-card" acc={C.magenta} size={30} />
        <Chip t={t} at={S('L09', 0) + 1.8} out={sp[1] - 0.3} text="Mastercard" icon="credit-card" acc={C.magenta} size={30} />
        <Chip t={t} at={S('L09', 1)} out={sp[1] - 0.3} text="Mobile top-up" icon="smartphone" acc={C.magenta} size={30} solid />
        <Chip t={t} at={S('L09', 2)} out={sp[1] - 0.3} text="Gift cards" icon="gift" acc={C.magenta} size={30} solid />
      </Row>
      {/* dapps */}
      <Sec t={t} text="Finance · Gaming · Community" sc={d} color={C.green} />
      <Words t={t} text="Lend. Stake. Play." at={S('L10', 0)} out={d[1] - 0.3} y={175} size={112} times={[0, 0.5, 1.15].map((x) => S('L10', 0) + x)} emph={['Play.']} />
      <Words t={t} text="A whole world of DApps." at={S('L10', 0) + 1.6} out={d[1] - 0.3} y={318} size={60} weight={600} stagger={0.1} emph={['DApps.']} />
      {/* to X */}
      <Words t={t} text="Latest news?" at={S('L11', 0) + 0.3} out={S('L11', 1) - 0.2} y={175} size={116} stagger={0.2} />
      <Words t={t} text="Tap over to 𝕏." at={S('L11', 1)} out={tx[1] - 0.15} y={175} size={116} emph={['𝕏.']} stagger={0.14} />
    </AbsoluteFill>
  );
};
// "Up to x10 rewards" sticker (group mining)
const Sticker: React.FC<{t: number; at: number; out: number}> = ({t, at, out}) => {
  const k = win(t, at, out, 0.3, 0.25); if (k <= 0) return null; const s = spring(t - at, 10, 0.4);
  return (
    <div style={{position: 'absolute', left: 40, top: 470, width: 330, height: 330, borderRadius: '50%', opacity: k, transform: `scale(${0.4 + 0.6 * s}) rotate(${-14 + 6 * s}deg)`,
      background: 'radial-gradient(circle at 32% 28%, #FFF1C2, #FFC94A 45%, #E59A1A)', boxShadow: '0 30px 80px rgba(255,201,74,.45), inset 0 4px 0 rgba(255,255,255,.6)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#3A2300'}}>
      <div style={font(34, 700, '#3A2300', {letterSpacing: '0.12em'})}>UP TO</div>
      <div style={font(150, 700, '#3A2300', {letterSpacing: '-0.05em', lineHeight: 0.95})}>×10</div>
      <div style={font(34, 700, '#3A2300', {letterSpacing: '0.12em'})}>REWARDS</div>
    </div>
  );
};
// the real recipient address struck through, then the INS name
const AddrVsName: React.FC<{t: number; at: number; out: number}> = ({t, at, out}) => {
  const k = win(t, at, out, 0.3, 0.25); if (k <= 0) return null; const strike = eo(k01(t, at + 0.45, at + 0.85)); const nk = spring(t - at - 0.9, 11, 0.45);
  return (
    <div style={{position: 'absolute', left: 80, top: 330, display: 'flex', alignItems: 'center', gap: 22, opacity: k}}>
      <div style={{position: 'relative', ...font(44, 500, 'rgba(255,255,255,.7)', {letterSpacing: '0.01em', fontVariantNumeric: 'tabular-nums'})}}>
        0xE3a8F4…9bFd08
        <div style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 5, borderRadius: 3, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left'}} />
      </div>
      <Icon n="arrow-left-right" size={40} color="rgba(255,255,255,.7)" style={{opacity: eo(k01(t, at + 0.7, at + 1.0))}} />
      <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 26px', borderRadius: 999, background: '#fff', ...font(44, 600, C.violet, {letterSpacing: 0}),
        opacity: eo(k01(t, at + 0.9, at + 1.1)), transform: `scale(${0.6 + 0.4 * nk})`, boxShadow: '0 16px 50px rgba(105,98,241,.5)'}}>
        <Icon n="circle-check" size={40} color={C.green} />cybersec.itl
      </div>
    </div>
  );
};

// ======================================================================= @inter_link on X: real posts pop out of the feed
const X_HL = /(\$[A-Za-z]+|@\w+|#\w+)/;
export const XFeed: React.FC = () => {
  const t = useT(); if (!only(t, SC.x[0], SC.x[1])) return null;
  const xs = S('L15', 0) - 0.55;
  const cards: [string, number, number, number][] = [
    ['vault', S('L14', 0) + 0.35, S('L13', 0) - 0.3, -2], ['ins', S('L13', 0) - 0.05, S('L12', 0) - 0.3, 2], ['pqc', S('L12', 0) - 0.05, xs - 0.2, -2],
    ['burn', S('L15', 0) - 0.05, S('L16', 0) - 0.3, 2], ['qr', S('L16', 0) - 0.05, SC.x[1] - 0.35, -2],
  ];
  return (
    <AbsoluteFill>
      <Kicker t={t} text="@inter_link on 𝕏" at={SC.x[0] + 0.15} out={xs - 0.2} y={104} color={C.xblue} />
      <Kicker t={t} text="𝕏 search · $ITLG · Latest" at={xs} out={SC.x[1] - 0.3} y={104} color={C.xblue} />
      {/* the profile moment, before the first card */}
      <Row y={1660} center x={0} w={1080}>
        <Chip t={t} at={SC.x[0] + 0.35} out={S('L14', 0) + 0.3} text="454K followers" icon="users" acc={C.xblue} size={30} />
        <Chip t={t} at={SC.x[0] + 0.5} out={S('L14', 0) + 0.3} text="Verified organization" icon="badge-check" acc={C.xgold} size={30} />
      </Row>
      {cards.map(([k, at, out, rot]) => <XCard key={k} t={t} at={at} out={out} p={POSTS[k]} rot={rot} y={190} hl={X_HL} />)}
    </AbsoluteFill>
  );
};

// ======================================================================= why $ITLG is one to watch
export const Itlg: React.FC = () => {
  const t = useT(); if (!only(t, SC.itlg[0], SC.itlg[1])) return null; const out = SC.itlg[1] - 0.3; const l2 = S('L17', 2) - 0.25;
  const chips: [string, string][] = [['Send by name', 'send'], ['QR checkout · soon', 'qr-code'], ['ITL Vault · soon', 'vault'], ['Post-quantum security', 'shield-check'], ['100M+ tokens burned', 'flame']];
  return (
    <AbsoluteFill>
      <Words t={t} text="Real people." at={S('L17', 0)} out={l2} y={1130} size={116} align="center" x={0} w={1080} emph={['people.']} />
      <Words t={t} text="Real utility." at={S('L17', 1)} out={l2} y={1260} size={116} align="center" x={0} w={1080} emph={['utility.']} />
      <Words t={t} text={'$ITLG is one\nto watch.'} at={S('L17', 2) + 0.35} out={out} y={1130} size={116} align="center" x={0} w={1080} gold={['$ITLG', 'watch.']} stagger={0.15} />
      <Row y={1430} center x={60} w={960} gap={14}>
        {chips.map(([l, i], n) => <Chip key={l} t={t} at={S('L17', 1) + 0.15 + n * 0.22} out={out} text={l} icon={i} acc={C.gold} size={30} />)}
      </Row>
    </AbsoluteFill>
  );
};

// ======================================================================= end card
export const End: React.FC = () => {
  const t = useT(); if (t < SC.end[0] - 0.05) return null;
  const a = SC.end[0]; const l = S('L18', 1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(60% 40% at 50% 30%, rgba(105,98,241,.25), transparent 70%)', opacity: eo(k01(t, a, a + 0.5))}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: eo(k01(t, S('L18', 0), S('L18', 0) + 0.35)),
        transform: `translateY(${(1 - eo(k01(t, S('L18', 0), S('L18', 0) + 0.45))) * 40}px)`}}>
        {/* the real wordmark from interlinklabs.ai (cropped from the logo lockup, whitened) */}
        <div style={{display: 'inline-block', width: 351 * 1.7, height: 160 * 1.7, overflow: 'hidden', filter: 'drop-shadow(0 0 28px rgba(139,133,255,.85))'}}>
          <Img src={staticFile('img/logo-interlink-purple.png')} style={{height: 160 * 1.7, marginLeft: -160 * 1.7, filter: 'brightness(0) invert(1)', display: 'block'}} />
        </div>
      </div>
      <Words t={t} text="Become a Human Node today." at={l} y={830} size={62} weight={600} align="center" x={40} w={1000} emph={['Human', 'Node']} stagger={0.12} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 950, display: 'flex', justifyContent: 'center', opacity: eo(k01(t, l + 0.6, l + 0.95)), transform: `scale(${0.85 + 0.15 * spring(t - l - 0.6, 10, 0.5)})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, ...font(42, 700, '#fff', {letterSpacing: 0}), background: 'linear-gradient(100deg,#8B85FF,#6962F1 50%,#4E46DD)', borderRadius: 999, padding: '24px 44px',
          boxShadow: '0 20px 60px rgba(105,98,241,.55), inset 0 2px 0 rgba(255,255,255,.4)'}}><Icon n="arrow-down" size={40} color="#fff" />Get the app · interlinklabs.ai</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1090, textAlign: 'center', ...font(40, 600, 'rgba(255,255,255,.9)', {letterSpacing: 0}), opacity: eo(k01(t, l + 0.9, l + 1.25))}}>𝕏 @inter_link</div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 1175, textAlign: 'center', ...font(26, 500, 'rgba(255,255,255,.6)', {lineHeight: 1.35, letterSpacing: 0}), opacity: eo(k01(t, l + 1.2, l + 1.6))}}>
        Not financial advice. Crypto assets are volatile.</div>
      <AbsoluteFill style={{background: '#000', opacity: eio(k01(t, DUR - 0.7, DUR - 0.05))}} />
    </AbsoluteFill>
  );
};

// ======================================================================= hits: flashes and light bursts on the music's accents
export const FX: React.FC = () => {
  const t = useT();
  const flash = (at: number, len = 0.5, col = '214,184,248', a = 0.95) => { const k = t < at ? k01(t, at - 0.12, at) : 1 - k01(t, at, at + len); return k > 0 ? <AbsoluteFill key={'f' + at} style={{background: `radial-gradient(circle at 50% 45%, rgba(${col},${a * k}), rgba(${col},${0.35 * a * k}) 60%)`}} /> : null; };
  const lines = (at: number, len = 0.5, c1 = '#D6B8F8', c2 = '#FFFFFF') => {
    const k = k01(t, at - 0.25, at + len); if (k <= 0 || k >= 1) return null; const a = Math.sin(k * Math.PI);
    return <AbsoluteFill key={'l' + at} style={{opacity: a}}><svg width={1080} height={1920}>{Array.from({length: 26}, (_, i) => {
      const ang = (i / 26) * Math.PI * 2; const r0 = 300 + ((i * 97) % 200), r1 = r0 + 500 + k * 400;
      return <line key={i} x1={540 + Math.cos(ang) * r0} y1={900 + Math.sin(ang) * r0} x2={540 + Math.cos(ang) * r1} y2={900 + Math.sin(ang) * r1} stroke={i % 3 ? c1 : c2} strokeWidth={i % 2 ? 3 : 6} strokeLinecap="round" opacity={0.7} />;
    })}</svg></AbsoluteFill>;
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {flash(HIT.drop1, 0.55)}
      {lines(SC.verify[0], 0.45)}
      {flash(HIT.drop2, 0.5, '150,200,255', 0.85)}
      {lines(HIT.drop2, 0.5, '#1D9BF0', '#FFFFFF')}
      {lines(SC.itlg[0], 0.5, '#FFC94A', '#FFF1C2')}
      {flash(SC.itlg[0], 0.4, '255,214,120', 0.6)}
      {flash(SC.end[0], 0.45, '214,184,248', 0.5)}
      <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 45%, transparent 55%, rgba(4,2,20,.55) 100%)'}} />
    </AbsoluteFill>
  );
};
export {goldText};
