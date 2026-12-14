// Renders the active 3D shot(s) for the current frame into one canvas (crossfades composite two shots).
import React, {useLayoutEffect, useRef} from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
import {engineReady, renderShot, Shot, Q} from './engine';
import {buildEnd, buildHook, buildItlg, buildPhone, buildTitle} from './shots';
import {DUR, FPS, H, SC, W} from './theme';

type Seg = {id: string; from: number; to: number; build: () => Shot; fade?: number};
const SEGS: Seg[] = [
  {id: 'hook', from: 0, to: SC.hook[1] + 0.05, build: buildHook},
  {id: 'title', from: SC.title[0], to: SC.title[1] + 0.3, build: buildTitle},
  {id: 'phone', from: SC.verify[0], to: SC.x[1] + 0.3, build: buildPhone, fade: 0.3},
  {id: 'itlg', from: SC.itlg[0], to: SC.itlg[1] + 0.3, build: buildItlg, fade: 0.3},
  {id: 'end', from: SC.end[0], to: DUR + 1, build: buildEnd, fade: 0.3},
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
      ctx.globalAlpha = 1; ctx.fillStyle = '#04030c'; ctx.fillRect(0, 0, W * Q, H * Q);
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
  // whip blur on the cuts (the spin into X included)
  const whip = (at: number, len = 0.3) => Math.max(0, 1 - Math.abs(t - at) / len);
  const blur = 18 * Math.max(whip(SC.title[0], 0.22), whip(SC.verify[0], 0.28), whip(SC.x[0] - 0.05, 0.3), whip(SC.itlg[0], 0.3), whip(SC.end[0], 0.3));
  return <canvas ref={ref} width={W * Q} height={H * Q} style={{position: 'absolute', inset: 0, width: W, height: H, filter: blur > 0.2 ? `blur(${blur}px)` : undefined}} />;
};
