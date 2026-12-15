import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from './data/timeline.json';
import captions from './data/captions.json';
import {ARoll, CutFlash, Punch} from '../Main';
import {Captions} from '../components/Captions';
import {SafeZone} from '../components/SafeZone';
import {band, H} from '../components/Graphics';
import {Card, Check, Pop} from '../components/primitives';
import {C, CaptionPage, FONT, makeAt, SAFE, SAFE_W, Word} from '../theme';

/**
 * Video 2, "raw" cut: the talking-head-first style that is trending on Reels.
 * A text hook from frame 0, clean captions, and graphics on only four beats.
 */
const at = makeAt(captions.words as Word[]);
const clip = (id: number) => {
  const c = timeline.aroll.find((x) => x.id === id)!;
  return {start: c.from, end: c.from + c.dur};
};
const TOTAL = timeline.total;
const T = {
  c2: clip(2), c7: clip(7),
  last2: at(2, 'last'),
  not5: at(5, 'not'),
  bank7: at(7, 'bank'), cash7: at(7, 'cash'), sell7: at(7, 'sell'),
  dm9: at(9, 'dm'), map9: at(9, 'map'),
};

const WINDOWS: [number, number][] = [
  [0, T.c2.end],
  [T.not5, T.not5 + 40],
  [T.bank7 - 4, T.c7.end],
  [T.dm9, TOTAL + 1],
];
const graphicOn = (f: number) => WINDOWS.some(([a, b]) => f >= a && f < b);

const PUNCHES: Punch[] = [
  {frame: T.last2, amount: 0.1},
  {frame: T.not5, amount: 0.08},
  {frame: T.dm9, amount: 0.06},
];

const SFX: {frame: number; file: string; volume: number}[] = [
  {frame: T.last2, file: 'impact', volume: 0.35},
  {frame: T.not5 - 3, file: 'scratch', volume: 0.22},
  {frame: T.dm9, file: 'notif', volume: 0.28},
];

/** Text hook, on screen from the very first frame. */
const HookText: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 18, stiffness: 220}});
  const out = interpolate(frame, [T.c2.end - 6, T.c2.end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (frame >= T.c2.end) return null;
  return (
    <div style={{...band, opacity: out}}>
      <div
        style={{
          background: C.glass,
          borderRadius: 22,
          padding: '18px 34px 20px',
          boxShadow: `0 8px 0 ${C.creamEdge}, 0 20px 34px rgba(0,0,0,0.35)`,
          transform: `scale(${0.9 + 0.1 * s})`,
          opacity: Math.min(1, s * 1.5),
          textAlign: 'center',
        }}
      >
        <div style={{...H(50, C.ink), whiteSpace: 'nowrap'}}>Buying your next home?</div>
        <div style={{...H(46, C.maroon), marginTop: 4}}>Watch this first.</div>
      </div>
    </div>
  );
};

const NotQuite: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < T.not5 || frame >= T.not5 + 40) return null;
  const s = spring({frame: frame - T.not5, fps, config: {damping: 11, stiffness: 260}});
  const out = interpolate(frame, [T.not5 + 34, T.not5 + 40], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={band}>
      <div
        style={{
          ...H(96, C.cream, 5),
          background: `linear-gradient(180deg, #B4537F, ${C.maroon} 60%)`,
          padding: '8px 36px',
          borderRadius: 20,
          transform: `rotate(-5deg) scale(${1.6 - 0.6 * s})`,
          opacity: Math.min(1, s * 2) * out,
          boxShadow: `0 10px 0 ${C.maroonDark}, 0 26px 36px rgba(0,0,0,0.45)`,
        }}
      >
        Not quite.
      </div>
    </div>
  );
};

const Row: React.FC<{from: number; label: string}> = ({from, label}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [from + 2, from + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Pop from={from} to={T.c7.end} dir="left" float={false}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '6px 0'}}>
        <Check size={46} progress={p} />
        <div style={{...H(38, C.ink), textAlign: 'left', whiteSpace: 'nowrap'}}>{label}</div>
      </div>
    </Pop>
  );
};

const ThePlan: React.FC = () => (
  <Pop from={T.bank7 - 4} to={T.c7.end} float={false} style={{position: 'absolute', left: SAFE.left + 30, width: SAFE_W - 60, top: SAFE.top + 20}}>
    <Card style={{padding: '22px 34px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
      <div style={{...H(48, C.maroon, 4), marginBottom: 6}}>The plan</div>
      <Row from={T.bank7 + 4} label="Bank loan" />
      <Row from={T.cash7} label="More cash kept" />
      <Row from={T.sell7} label="A flat that resells well" />
    </Card>
  </Pop>
);

const CTA: React.FC = () => (
  <Pop from={T.dm9} to={TOTAL + 1} style={band} float={false}>
    <div
      style={{
        ...H(76, C.cream, 4),
        background: `linear-gradient(180deg, #B4537F 0%, ${C.maroon} 55%)`,
        padding: '20px 44px',
        borderRadius: 999,
        boxShadow: `0 10px 0 ${C.maroonDark}, 0 28px 40px rgba(0,0,0,0.45)`,
      }}
    >
      DM me “END”
    </div>
    <Pop from={T.map9} to={TOTAL + 1} float={false}>
      <div style={{...H(38, C.cream, 3), marginTop: 6}}>Let's map your moves</div>
    </Pop>
  </Pop>
);

export const Video2Raw: React.FC<{showSafeZone: boolean}> = ({showSafeZone}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {timeline.aroll.map((c) => (
      <Sequence key={c.id} from={c.from} durationInFrames={c.dur} name={`A-roll ${c.id}`}>
        <ARoll src={c.src} from={c.from} dur={c.dur} zoom={c.zoom} punches={PUNCHES} />
        {c.from > 0 ? <CutFlash /> : null}
      </Sequence>
    ))}
    <AbsoluteFill style={{fontFamily: FONT}}>
      <HookText />
      <NotQuite />
      <ThePlan />
      <CTA />
    </AbsoluteFill>
    <Captions pages={captions.pages as CaptionPage[]} topFor={(clip) => (clip >= 4 ? 730 : 1170)} calm quietAt={graphicOn} />
    {SFX.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.frame)} durationInFrames={130} name={`sfx ${s.file}`}>
        <Audio src={staticFile(`sfx2/${s.file}.wav`)} volume={s.volume} />
      </Sequence>
    ))}
    <Audio
      src={staticFile('music/bed.mp3')}
      volume={(f) => 0.09 * interpolate(f, [TOTAL - 45, TOTAL - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
    />
    {showSafeZone ? <SafeZone /> : null}
  </AbsoluteFill>
);
