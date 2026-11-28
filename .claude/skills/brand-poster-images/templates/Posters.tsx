// Standalone brand posters as <Still> compositions (no video needed). Register in Root.tsx next to the film,
// then: node render4k.mjs Poster-NoKyc sections.json  (frame 0). Reuse the film's scene components where possible:
// a scene rendered at its settled hold frame IS a poster. Effective-clock scenes: pick a frame after all entrances.
import React from 'react';
import {AbsoluteFill, Still} from 'remotion';

const C = {purple: '#7336FF', deep: '#1D0036', amber: '#FCB34A', mint: '#1DD195', white: '#FBFBFB'}; // replace with the brand's tokens
const HEAD = 'Tomato Grotesk'; // the brand's own font, loaded locally (see theme.ts in bread-ad)

const Grid: React.FC<{color: string; o?: number}> = ({color, o = 0.08}) => (
  <AbsoluteFill style={{opacity: o, backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`, backgroundSize: '54px 54px'}} />
);

// Statement poster: one idea, flat field, accent rule UNDER the last line (never through it).
export const Statement: React.FC<{lines: string[]; bg: string; fg: string; accent: string; size?: number}> = ({lines, bg, fg, accent, size = 190}) => (
  <AbsoluteFill style={{background: bg}}>
    <Grid color={fg} />
    <div style={{position: 'absolute', left: 90, top: 640, width: 900}}>
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: HEAD, fontWeight: 800, fontSize: size, lineHeight: 0.98, letterSpacing: '-0.035em', color: i === lines.length - 1 ? accent : fg}}>{l}</div>
      ))}
      <div style={{marginTop: 36, width: 900, height: 10, background: accent}} />
    </div>
  </AbsoluteFill>
);

export const PosterStills: React.FC = () => (
  <>
    <Still id="Poster-NoKyc" component={() => <Statement lines={['NO', 'KYC.']} bg={C.purple} fg={C.white} accent={C.amber} size={300} />} width={1080} height={1920} />
    {/* 4:5 feed and square versions: same component, different canvas; keep text inside 90 px margins */}
    <Still id="Poster-NoKyc-Feed" component={() => <Statement lines={['NO', 'KYC.']} bg={C.purple} fg={C.white} accent={C.amber} size={260} />} width={1080} height={1350} />
  </>
);
