// Renders the active 3D shot(s) for the current frame into one canvas (crossfades composite two shots).
import React, {useLayoutEffect, useRef} from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
import {engineReady, renderShot, Shot} from './engine';
import {buildAsk, buildChaos, buildFinale, buildHub, buildStreet, buildWallet} from './shots';
import {FPS, H, SC, W} from './theme';

type Seg = {id: string; from: number; to: number; build: () => Shot; fade?: number};
const SEGS: Seg[] = [
  {id: 'chaos', from: 0, to: SC.chaos[1], build: buildChaos},
  {id: 'hub', from: SC.title[0], to: SC.orbit[1] + 0.3, build: buildHub},
  {id: 'street', from: SC.connect[0], to: SC.markets[1], build: buildStreet, fade: 0.3},
  {id: 'wallet', from: SC.wallet[0], to: SC.wallet[1] + 0.35, build: buildWallet},
  {id: 'ask', from: SC.ask[0], to: SC.ask[1] + 0.3, build: buildAsk, fade: 0.35},
  {id: 'finale', from: SC.finale[0], to: SC.credit[0] + 0.05, build: buildFinale, fade: 0.3},
];
const cache = new Map<string, Shot>();
const get = (s: Seg) => { let x = cache.get(s.id); if (!x) { x = s.build(); cache.set(s.id, x); } return x; };

export const World: React.FC = () => {
  const frame = useCurrentFrame(); const t = frame / FPS;
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const h = delayRender('world ' + frame);
    engineReady().then(() => {
      const ctx = ref.current!.getContext('2d')!;
      ctx.globalAlpha = 1; ctx.fillStyle = '#050404'; ctx.fillRect(0, 0, W, H);
      for (const s of SEGS) {
        if (t < s.from || t >= s.to) continue;
        const a = s.fade ? Math.min(1, (t - s.from) / s.fade) : 1;
        const src = renderShot(get(s), t);
        ctx.globalAlpha = a; ctx.drawImage(src, 0, 0);
      }
      ctx.globalAlpha = 1;
      continueRender(h);
    }).catch((e) => { console.error(e); throw e; });
  }, [frame, t]);
  // whip blur on the cuts, dim behind the end card
  const whip = (at: number, len = 0.35) => Math.max(0, 1 - Math.abs(t - at) / len);
  const blur = 18 * Math.max(whip(SC.title[0], 0.25), whip(SC.connect[0]), whip(SC.wallet[0], 0.3), whip(SC.ask[0], 0.3), whip(SC.finale[0]))
    + (t > SC.end[0] ? 6 * Math.min(1, (t - SC.end[0]) / 0.4) : 0);
  const dim = t > SC.end[0] ? 1 - 0.5 * Math.min(1, (t - SC.end[0]) / 0.4) : 1;
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: W, height: H, filter: `blur(${blur}px) brightness(${dim})`}} />;
};
