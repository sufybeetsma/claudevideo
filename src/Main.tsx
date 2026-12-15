import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from './data/timeline.json';
import {Captions} from './components/Captions';
import {Graphics} from './components/Graphics';
import {SafeZone} from './components/SafeZone';
import {Sfx} from './components/Sfx';
import {at} from './theme';

/** Extra punch-in zooms (absolute frame -> added scale) on emphasis words. */
const PUNCHES: {frame: number; amount: number; snap?: boolean}[] = [
  {frame: at(1, 'three'), amount: 0.12},
  {frame: at(5, 'usable'), amount: 0.08},
  {frame: at(7, 'worthwhile'), amount: 0.1},
  {frame: at(10, 'equity'), amount: 0.1},
  {frame: at(12, 'dm'), amount: 0.08},
];

/** snap: an instant jump-cut zoom (held to the end of the clip) instead of a springy push-in. */
export type Punch = {frame: number; amount: number; snap?: boolean};

export const ARoll: React.FC<{src: string; from: number; dur: number; zoom: number; punches?: Punch[]}> = ({
  src,
  from,
  dur,
  zoom,
  punches = PUNCHES,
}) => {
  const frame = useCurrentFrame(); // local to the Sequence
  const {fps} = useVideoConfig();
  const abs = frame + from;
  let scale = zoom + 0.04 * (frame / dur); // slow push-in
  for (const p of punches) {
    if (p.frame >= from && p.frame < from + dur && abs >= p.frame) {
      scale += p.snap ? p.amount : p.amount * spring({frame: abs - p.frame, fps, config: {damping: 16, stiffness: 200}});
    }
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo
        src={staticFile(src)}
        style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`, transformOrigin: '50% 32%'}}
      />
    </AbsoluteFill>
  );
};

const BRoll: React.FC<{src: string; dur: number}> = ({src, dur}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scale = interpolate(frame, [0, dur], [1.04, 1.12]);
  const flash = interpolate(frame, [0, 5], [0.35, 0], {extrapolateRight: 'clamp'});
  // 3D swing-in: the new shot rotates in on its Y axis like a turning panel
  const swing = 1 - spring({frame, fps, config: {damping: 15, stiffness: 120}});
  return (
    <AbsoluteFill style={{overflow: 'hidden', perspective: 1400}}>
      <OffthreadVideo
        muted
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transformOrigin: '0% 50%',
          transform: `rotateY(${-55 * swing}deg) scale(${scale + 0.25 * swing})`,
        }}
      />
      {/* subtle darkening so the checklist panel reads well */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.25) 100%)'}} />
      <AbsoluteFill style={{background: '#F3F0EC', opacity: flash}} />
    </AbsoluteFill>
  );
};

/** Hard-cut flash between A-roll clips. */
export const CutFlash: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{background: '#F3F0EC', opacity: interpolate(frame, [0, 3], [0.18, 0], {extrapolateRight: 'clamp'})}} />;
};

export const Main: React.FC<{showSafeZone: boolean}> = ({showSafeZone}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {timeline.aroll.map((c) => (
      <Sequence key={c.id} from={c.from} durationInFrames={c.dur} name={`A-roll ${c.id}`}>
        <ARoll src={c.src} from={c.from} dur={c.dur} zoom={c.zoom} />
        {c.from > 0 && !c.voiceover ? <CutFlash /> : null}
      </Sequence>
    ))}
    {timeline.broll.map((b) => (
      <Sequence key={b.src} from={b.from} durationInFrames={b.dur} name={`B-roll ${b.src}`}>
        <BRoll src={b.src} dur={b.dur} />
      </Sequence>
    ))}
    <Graphics />
    <Captions />
    <Sfx />
    {/* Background music bed: sits under the voice, swells slightly on the B-roll and the outro */}
    <Audio
      src={staticFile('music/bed.mp3')}
      volume={(f) => {
        const vo = timeline.aroll.find((c) => c.voiceover)!;
        const end = timeline.total;
        const base = 0.11;
        const brollLift = f >= vo.from && f < vo.from + vo.dur ? 0.02 : 0;
        const outro = interpolate(f, [end - 45, end - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (base + brollLift) * outro;
      }}
    />
    {showSafeZone ? <SafeZone /> : null}
  </AbsoluteFill>
);
