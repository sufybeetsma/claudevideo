import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from './data/timeline.json';
import captions from './data/captions.json';
import {ARoll, CutFlash, Punch} from '../Main';
import {Captions} from '../components/Captions';
import {SafeZone} from '../components/SafeZone';
import {band, H} from '../components/Graphics';
import {Card, Pop} from '../components/primitives';
import {C, CaptionPage, FONT, makeAt, Word} from '../theme';

/**
 * Video 3: "The MOP wave". Same approach as video 2 (raw cut): a 3s cold-open hook, clean captions,
 * a few "data drop" graphics on the numbers, sparse SFX, and snap zooms on the punchlines.
 */
const at = makeAt(captions.words as Word[]);
const clip = (id: number) => {
  const c = timeline.aroll.find((x) => x.id === id)!;
  return {start: c.from, end: c.from + c.dur};
};
const TOTAL = timeline.total;
const T = {
  c9: clip(9), c1: clip(1), c3: clip(3), c5: clip(5), c8: clip(8), c6: clip(6),
  buyers9: at(9, 'buyers'), competing9: at(9, 'competing'), price9: at(9, 'price'),
  k15: at(1, '15,000'), so1: at(1, 'so'), crowd1: at(1, 'crowd'),
  about2: at(2, 'about'), n13: at(2, '13,500'), n15: at(2, '13,500') + 14,
  n19: at(3, '19,500'), y28: at(3, '2028'), whoa3: at(3, 'whoa'), sellers3: at(3, 'sellers'),
  data4: at(4, 'data'),
  pct5: at(5, '0.6'), trans5: at(5, 'transactions'), so5: at(5, 'so'), features5: at(5, 'features'),
  which6: at(6, 'which'), group6: at(6, 'group'),
  before8: at(8, 'before'), speak8: at(8, 'speak'),
};

const WINDOWS: [number, number][] = [
  [0, T.c9.end],
  [T.k15, T.so1],
  [T.about2, T.c3.end],
  [T.pct5, T.so5],
  [T.before8, T.c8.end],
  [T.which6, TOTAL + 1],
];
const graphicOn = (f: number) => WINDOWS.some(([a, b]) => f >= a && f < b);

const PUNCHES: Punch[] = [
  {frame: T.competing9, amount: 0.14, snap: true},
  {frame: T.k15, amount: 0.16, snap: true},
  {frame: T.crowd1, amount: 0.06},
  {frame: T.n19, amount: 0.08},
  {frame: T.whoa3, amount: 0.2, snap: true},
  {frame: T.data4, amount: 0.12, snap: true},
  {frame: T.pct5, amount: 0.1, snap: true},
  {frame: T.features5, amount: 0.06},
  {frame: T.group6, amount: 0.12, snap: true},
  {frame: T.speak8, amount: 0.08},
];

const SFX: {frame: number; file: string; volume: number}[] = [
  {frame: 0, file: 'impact', volume: 0.35},
  {frame: T.k15, file: 'impact', volume: 0.4},
  {frame: T.about2 - 4, file: 'swoosh', volume: 0.25},
  {frame: T.whoa3, file: 'pop', volume: 0.45},
  {frame: T.pct5, file: 'click', volume: 0.45},
  {frame: T.before8, file: 'notif', volume: 0.3},
];

/** Counts a number up from 0 over `len` frames, formatted with thousands separators. */
const useCount = (from: number, to: number, len = 18) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [from, from + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
};

const Pill: React.FC<{children: React.ReactNode; size?: number; dark?: boolean}> = ({children, size = 40, dark}) => (
  <div
    style={{
      ...H(size, dark ? C.cream : C.ink, dark ? 3 : 0),
      whiteSpace: 'nowrap',
      background: dark ? `linear-gradient(180deg, #B4537F, ${C.maroon} 60%)` : C.glass,
      padding: '10px 28px',
      borderRadius: 999,
      boxShadow: `0 7px 0 ${dark ? C.maroonDark : C.creamEdge}, 0 16px 26px rgba(0,0,0,0.4)`,
    }}
  >
    {children}
  </div>
);

/** Two groups of flats: the payoff question, used as the cold open and again in the story. */
const TwoGroups: React.FC<{from: number; a: number; b: number; to: number; title: string; titleSize?: number}> = ({from, a, b, to, title, titleSize = 42}) => (
  <Pop from={from} to={to} style={band} float={false}>
    <Pill size={titleSize}>{title}</Pill>
    <div style={{display: 'flex', gap: 10, alignItems: 'center', marginTop: 12}}>
      <Pop from={a} to={to} dir="left" float={false}>
        <div style={{...H(27, C.cream, 3), whiteSpace: 'nowrap', background: `linear-gradient(180deg, #B4537F, ${C.maroon} 60%)`, padding: '14px 16px', borderRadius: 20, boxShadow: `0 9px 0 ${C.maroonDark}, 0 20px 30px rgba(0,0,0,0.45)`}}>
          Buyers compete for
        </div>
      </Pop>
      <Pop from={b - 6} to={to} dir="none" float={false}>
        <div style={H(40, C.cream, 4)}>or</div>
      </Pop>
      <Pop from={b} to={to} dir="none" float={false}>
        <div style={{...H(27, C.grey), whiteSpace: 'nowrap', background: C.glass, padding: '14px 16px', borderRadius: 20, boxShadow: `0 9px 0 ${C.creamEdge}, 0 20px 30px rgba(0,0,0,0.45)`}}>
          Competing on price
        </div>
      </Pop>
    </div>
  </Pop>
);

const MopNextYear: React.FC = () => {
  const n = useCount(T.k15, 15000, 16);
  return (
    <Pop from={T.k15} to={T.so1} style={band} float={false}>
      <Card style={{padding: '14px 40px 18px', textAlign: 'center'}}>
        <div style={H(110, C.maroon, 6)}>{n}+</div>
        <div style={{...H(34, C.grey), whiteSpace: 'nowrap'}}>flats reach MOP next year</div>
      </Card>
    </Pop>
  );
};

const Bar: React.FC<{from: number; value: number; label: string; max: number; hot?: boolean; plus?: boolean}> = ({from, value, label, max, hot, plus}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const g = spring({frame: frame - from, fps, config: {damping: 14, stiffness: 120}});
  const n = useCount(from, value, 16);
  const h = 180 * (value / max) * g;
  return (
    <div style={{width: 210, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: 275, opacity: frame >= from ? 1 : 0}}>
      <div style={{...H(40, C.cream, 4), marginBottom: 8, whiteSpace: 'nowrap'}}>
        {n}
        {plus ? '+' : ''}
      </div>
      <div
        style={{
          width: 150,
          height: h,
          borderRadius: '14px 14px 4px 4px',
          background: hot ? `linear-gradient(180deg, #C25A88, ${C.maroon} 70%)` : `linear-gradient(180deg, #fff, ${C.cream} 70%)`,
          boxShadow: `8px 8px 0 ${hot ? C.maroonDark : C.creamEdge}, 0 24px 30px rgba(0,0,0,0.45)`,
        }}
      />
      <div style={{...H(28, C.cream, 3), marginTop: 12, whiteSpace: 'nowrap'}}>{label}</div>
    </div>
  );
};

const MopWave: React.FC = () => (
  <Pop from={T.about2} to={T.c3.end} style={band} float={false}>
    <Pill size={36}>The MOP wave</Pill>
    <div style={{display: 'flex', gap: 30, alignItems: 'flex-end', marginTop: 10, padding: '6px 30px 16px', borderRadius: 26, background: 'rgba(43,37,40,0.62)', boxShadow: '0 20px 40px rgba(0,0,0,0.35)'}}>
      <Bar from={T.n13} value={13500} label="This year" max={19500} />
      <Bar from={T.n15} value={15000} label="Next year" max={19500} plus />
      <Bar from={T.n19} value={19500} label="2028" max={19500} hot />
    </div>
    <Pop from={T.sellers3} to={T.c3.end} dir="down" float={false}>
      <Pill dark size={38}>= a lot more sellers</Pill>
    </Pop>
  </Pop>
);

const PricesRose: React.FC = () => (
  <Pop from={T.pct5} to={T.so5} style={band} float={false}>
    <Card style={{padding: '18px 34px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={H(84, C.maroon, 5)}>▲ 0.6%</div>
        <div style={{...H(30, C.grey), textAlign: 'left'}}>
          prices
          <br />
          in November
        </div>
      </div>
      <Pop from={T.trans5} to={T.so5} dir="left" float={false}>
        <div style={{...H(32, C.ink), whiteSpace: 'nowrap', textAlign: 'left'}}>▼ Transactions fell<br />for the fourth month running</div>
      </Pop>
    </Card>
  </Pop>
);

const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.035 * Math.sin((frame - T.speak8) / 4);
  return (
    <Pop from={T.before8} to={T.c8.end} style={band} float={false}>
      <div style={{...H(34, C.cream, 3), marginBottom: 6}}>Before you upgrade</div>
      <div
        style={{
          ...H(72, C.cream, 4),
          background: `linear-gradient(180deg, #B4537F 0%, ${C.maroon} 55%)`,
          padding: '18px 44px',
          borderRadius: 999,
          transform: `scale(${frame >= T.speak8 ? pulse : 1})`,
          boxShadow: `0 10px 0 ${C.maroonDark}, 0 28px 40px rgba(0,0,0,0.45)`,
        }}
      >
        Speak to me
      </div>
    </Pop>
  );
};

export const Video3: React.FC<{showSafeZone: boolean}> = ({showSafeZone}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {timeline.aroll.map((c) => (
      <Sequence key={c.id} from={c.from} durationInFrames={c.dur} name={`A-roll ${c.id}`}>
        <ARoll src={c.src} from={c.from} dur={c.dur} zoom={c.zoom} punches={PUNCHES} />
        {c.from > 0 ? <CutFlash /> : null}
      </Sequence>
    ))}
    <AbsoluteFill style={{fontFamily: FONT}}>
      <TwoGroups from={-14} a={Math.max(-6, T.buyers9 - 10)} b={T.competing9} to={T.c9.end} title="Which one is YOUR flat?" titleSize={56} />
      <MopNextYear />
      <MopWave />
      <PricesRose />
      {/* Loop: the video ends on the same title it opens with, so the replay reads as one continuous sentence */}
      <Pop from={T.which6} to={TOTAL + 30} style={band} float={false}>
        <Pill size={56}>Which one is YOUR flat?</Pill>
      </Pop>
      <CTA />
    </AbsoluteFill>
    <Captions pages={captions.pages as CaptionPage[]} topFor={(clip) => (clip === 5 ? 1280 : clip === 4 ? 1330 : 1200)} calm quietAt={graphicOn} />
    {SFX.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.frame)} durationInFrames={130} name={`sfx ${s.file}`}>
        <Audio src={staticFile(`sfx2/${s.file}.wav`)} volume={s.volume} />
      </Sequence>
    ))}
    <Audio
      src={staticFile('music/soft.mp3')}
      volume={(f) => 0.28 * interpolate(f, [0, 8, TOTAL - 8, TOTAL], [0.6, 1, 1, 0.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
    />
    {showSafeZone ? <SafeZone /> : null}
  </AbsoluteFill>
);
