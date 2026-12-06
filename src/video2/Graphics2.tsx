import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from './data/timeline.json';
import captions from './data/captions.json';
import {C, FONT, makeAt, SAFE, SAFE_W, Word} from '../theme';
import {band, H} from '../components/Graphics';
import {Arrow, Card, Check, Chip, DrawLine, Pop} from '../components/primitives';

export const at = makeAt(captions.words as Word[]);

const clip = (id: number) => {
  const c = timeline.aroll.find((x) => x.id === id)!;
  return {start: c.from, end: c.from + c.dur};
};

// ---------- timings (all from the transcript) ----------
export const T = {
  c10: clip(10), moves10: at(10, 'moves'), between10: at(10, 'between'), where10: at(10, 'where'), end10: at(10, 'want'),
  c1: clip(1), c2: clip(2), c3: clip(3), c4: clip(4), c5: clip(5), c6: clip(6), c7: clip(7), c8: clip(8), c9: clip(9),
  next1: at(1, 'next'),
  last2: at(2, 'last'),
  end3: at(3, 'end'), question3: at(3, 'question'), moves3: at(3, 'moves'),
  space4: at(4, 'space'), r4: at(4, '4-room'), r5: at(4, '5-room'), simple4: at(4, 'simple'),
  not5: at(5, 'not'), end5: at(5, 'end'), last5: at(5, 'last'),
  job6: at(6, 'job'), block6: at(6, 'block'),
  bank7: at(7, 'bank'), cash7: at(7, 'cash'), sell7: at(7, 'sell'),
  will8: at(8, 'will'), next8: at(8, 'next'),
  moves9: at(9, 'moves'), end9: at(9, 'end'), cant9: at(9, "can't"), dont9: at(9, "don't"), dm9: at(9, 'dm'), map9: at(9, 'map'),
};
const TOTAL = timeline.total;

/** When a top graphic is on screen (captions step back during these). */
const WINDOWS: [number, number][] = [
  [0, T.c10.end], [T.next1 - 3, T.c2.end], [T.end3, T.c3.end], [T.space4, T.c4.end], [T.not5, T.c5.end],
  [T.job6 - 4, T.c6.end], [T.bank7 - 4, T.c7.end], [T.will8 - 4, T.c8.end], [T.moves9, TOTAL + 1],
];
export const graphicOn = (f: number) => WINDOWS.some(([a, b]) => f >= a && f < b);

// ---------- sound design ----------
export const SFX2: {frame: number; file: string; volume: number}[] = [
  // Every sound marks a beat in the story. Kit: public/sfx2 (scripts/make_sfx2.py).
  // Cold open: slam in on the question, swoosh the graphic, notification-style ping when the end goal lands
  {frame: 0, file: 'impact', volume: 0.7},
  {frame: T.moves10 - 4, file: 'swoosh', volume: 0.45},
  {frame: T.end10, file: 'pop', volume: 0.55},
  // Reverse swell sucks us out of the cold open into the story
  {frame: T.c10.end - 32, file: 'reverse', volume: 0.4},
  // Hook: "next home" vs "LAST home" - the reveal gets the bass drop
  {frame: T.next1 - 4, file: 'swoosh', volume: 0.4},
  {frame: T.c2.start - 2, file: 'swoosh', volume: 0.4},
  {frame: T.last2 - 48, file: 'riser', volume: 0.35},
  {frame: T.last2, file: 'impact', volume: 0.75},
  // Retention promise: shutter click on "stay till the end"
  {frame: T.end3, file: 'click', volume: 0.6},
  {frame: T.question3 - 3, file: 'swoosh', volume: 0.35},
  // The client story
  {frame: T.space4 - 3, file: 'swoosh', volume: 0.35},
  {frame: T.r5, file: 'pop', volume: 0.55},
  // "Not quite." - record scratch, the classic wait-what moment
  {frame: T.not5 - 3, file: 'scratch', volume: 0.55},
  {frame: T.end5 - 6, file: 'swoosh', volume: 0.35},
  {frame: T.end5, file: 'pop', volume: 0.5},
  // "Don't block the next move" lands with weight
  {frame: T.job6 - 5, file: 'swoosh', volume: 0.35},
  {frame: T.block6, file: 'impact', volume: 0.55},
  // The plan: ticks as each item checks off, ka-ching on the cash
  {frame: T.bank7 - 5, file: 'swoosh', volume: 0.35},
  {frame: T.bank7 + 4, file: 'click', volume: 0.5},
  {frame: T.cash7, file: 'cash', volume: 0.45},
  {frame: T.sell7, file: 'click', volume: 0.5},
  // The question clients ask
  {frame: T.will8 - 5, file: 'swoosh', volume: 0.35},
  {frame: T.next8, file: 'pop', volume: 0.5},
  // Payoff + warning
  {frame: T.moves9 - 4, file: 'swoosh', volume: 0.35},
  {frame: T.end9, file: 'pop', volume: 0.5},
  {frame: T.dont9, file: 'impact', volume: 0.5},
  // CTA: build, then the DM notification ping
  {frame: T.dm9 - 48, file: 'riser', volume: 0.35},
  {frame: T.dm9, file: 'notif', volume: 0.55},
];

// ---------- reusable pieces ----------
/** A 3D tile (front face + maroon slab edge) that flips in on its X axis. */
const Tile: React.FC<{from: number; label: string; sub?: string; active?: boolean; w?: number}> = ({from, label, sub, active, w = 250}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - from, fps, config: {damping: 12, stiffness: 140}});
  if (frame < from) return <div style={{width: w}} />;
  return (
    <div style={{perspective: 900, width: w}}>
      <div
        style={{
          transform: `rotateX(${(1 - s) * -95}deg) rotateY(${Math.sin((frame - from) / 20) * 6}deg)`,
          transformOrigin: '50% 100%',
          opacity: Math.min(1, s * 2),
          background: active ? `linear-gradient(180deg, #B4537F, ${C.maroon} 60%)` : `linear-gradient(160deg, #fff, ${C.cream} 60%, #E6E0DA)`,
          color: active ? C.cream : C.grey,
          borderRadius: 24,
          padding: '18px 10px',
          textAlign: 'center',
          boxShadow: `0 10px 0 ${active ? C.maroonDark : C.creamEdge}, 0 16px 0 ${active ? '#3B1428' : C.maroon}, 0 30px 40px rgba(0,0,0,0.45)`,
        }}
      >
        <div style={{...H(46, active ? C.cream : C.grey, active ? 4 : 3), whiteSpace: 'nowrap'}}>{label}</div>
        {sub ? <div style={{...H(24, active ? C.cream : C.maroon), marginTop: 6}}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** Journey track: "now" → stops → "end goal", drawn left to right, with 3D discs on the stops. */
const Journey: React.FC<{
  from: number;
  stops: {label: string; at: number; goal?: boolean; mystery?: boolean}[];
}> = ({from, stops}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const draw = interpolate(frame, [from, from + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const W = 800;
  return (
    <div style={{position: 'relative', width: W, height: 190, perspective: 1000}}>
      <div style={{position: 'absolute', inset: 0, transform: 'rotateX(28deg)', transformStyle: 'preserve-3d'}}>
        <div
          style={{
            position: 'absolute',
            left: 50,
            top: 66,
            height: 14,
            width: (W - 100) * draw,
            borderRadius: 8,
            background: `repeating-linear-gradient(90deg, ${C.cream} 0 26px, rgba(243,240,236,0.35) 26px 40px)`,
            boxShadow: `0 6px 0 ${C.maroonDark}, 0 14px 20px rgba(0,0,0,0.45)`,
          }}
        />
        {stops.map((s, i) => {
          const x = 50 + ((W - 100) * i) / (stops.length - 1);
          const p = spring({frame: frame - s.at, fps, config: {damping: 10, stiffness: 180}});
          const bob = s.mystery ? Math.sin((frame - s.at) / 5) * 5 : 0;
          return (
            <div key={s.label + i} style={{position: 'absolute', left: x - 50, top: 18 + bob, width: 100, textAlign: 'center', opacity: frame >= s.at ? 1 : 0}}>
              <div
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  margin: '0 auto',
                  transform: `scale(${p}) rotateY(${(1 - p) * 180}deg)`,
                  background: s.goal
                    ? `radial-gradient(circle at 35% 30%, #C25A88, ${C.maroon} 60%)`
                    : `radial-gradient(circle at 35% 30%, #fff, ${C.cream} 60%)`,
                  border: `4px solid ${s.goal ? C.cream : C.maroon}`,
                  boxShadow: `0 9px 0 ${s.goal ? C.maroonDark : C.creamEdge}, 0 20px 26px rgba(0,0,0,0.45)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  ...H(s.mystery ? 56 : 30, s.goal ? C.cream : C.maroon, s.goal ? 3 : 0),
                }}
              >
                {s.mystery ? '?' : s.goal ? 'END' : i === 0 ? 'NOW' : `${i}`}
              </div>
              <div style={{...H(26, C.cream, 3), marginTop: 18, whiteSpace: 'nowrap', marginLeft: -40, marginRight: -40}}>{s.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- scenes ----------
/** Cold open: the closing question, played first as the hook. */
const ColdOpen: React.FC = () => (
  <Pop from={0} to={T.c10.end} style={band} float={false}>
    <Pop from={T.moves10 - 3} to={T.c10.end} dir="down" float={false}>
      <div style={H(70, C.cream, 6)}>How many moves?</div>
    </Pop>
    <Journey
      from={2}
      stops={[
        {label: 'You', at: 4},
        {label: '', at: T.between10, mystery: true},
        {label: '', at: T.where10, mystery: true},
        {label: 'End goal', at: T.end10, goal: true},
      ]}
    />
  </Pop>
);

const Hook: React.FC = () => (
  <>
    <Pop from={T.next1 - 3} to={T.c1.end} style={band}>
      <Card style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={H(40, C.grey)}>Most people pick</div>
        <div style={H(86, C.grey, 5)}>the next home</div>
      </Card>
    </Pop>
    <Pop from={T.c2.start} to={T.c2.end} style={band} dir="left">
      <Card style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={H(40, C.grey)}>My clients pick</div>
        <Pop from={T.last2} to={T.c2.end} dir="down" float={false}>
          <div style={H(96, C.maroon, 7)}>the last home</div>
        </Pop>
      </Card>
      <Pop from={T.last2 + 8} to={T.c2.end} dir="none">
        <Chip style={{fontSize: 46, padding: '10px 34px'}}>First</Chip>
      </Pop>
    </Pop>
  </>
);

const OneQuestion: React.FC = () => {
  const frame = useCurrentFrame();
  const bob = Math.sin((frame - T.question3) / 5) * 6;
  return (
    <>
      <Pop from={T.end3} to={T.question3} style={band}>
        <Chip>Stay till the end</Chip>
      </Pop>
      <Pop from={T.question3} to={T.c3.end} style={band}>
        <Card style={{display: 'flex', alignItems: 'center', gap: 24}}>
          <div style={{...H(140, C.maroon, 8), transform: `translateY(${bob}px) rotate(${bob}deg)`}}>?</div>
          <div>
            <div style={{...H(64, C.maroon, 5), textAlign: 'left'}}>1 question</div>
            <Pop from={T.moves3} to={T.c3.end} dir="left" float={false}>
              <div style={{...H(36, C.grey), textAlign: 'left'}}>how many moves you need</div>
            </Pop>
          </div>
        </Card>
      </Pop>
    </>
  );
};

const MoreSpace: React.FC = () => {
  const frame = useCurrentFrame();
  return (
  <div style={band}>
    <Pop from={T.space4} to={T.c4.end} float={false}>
      <Chip color={C.grey}>Wanted: more space</Chip>
    </Pop>
    <div style={{display: 'flex', alignItems: 'center', gap: 26, marginTop: 6}}>
      {frame >= T.r4 && frame < T.c4.end ? (
        <>
          <Tile from={T.r4} label="4-room" />
          <Pop from={T.r4 + 6} to={T.c4.end} dir="none" float={false}>
            <Arrow size={70} color={C.cream} />
          </Pop>
          <Tile from={T.r5} label="5-room" active />
        </>
      ) : null}
    </div>
    <Pop from={T.simple4} to={T.c4.end} dir="none" float={false}>
      <Chip>Simple, right?</Chip>
    </Pop>
  </div>
  );
};

const NotQuite: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const stamp = spring({frame: frame - T.not5, fps, config: {damping: 9, stiffness: 260}});
  return (
    <>
      {frame >= T.not5 && frame < T.end5 - 4 ? (
        <div style={{...band, perspective: 900}}>
          <div
            style={{
              ...H(110, C.cream, 7),
              background: `linear-gradient(180deg, #B4537F, ${C.maroon} 60%)`,
              padding: '10px 40px',
              borderRadius: 22,
              transform: `rotate(-6deg) scale(${2.2 - 1.2 * stamp}) rotateX(${(1 - stamp) * 40}deg)`,
              opacity: Math.min(1, stamp * 2),
              boxShadow: `0 12px 0 ${C.maroonDark}, 0 30px 40px rgba(0,0,0,0.5)`,
            }}
          >
            Not quite.
          </div>
        </div>
      ) : null}
      <Pop from={T.end5 - 4} to={T.c5.end} style={band} float={false}>
        <div style={{...H(40, C.cream, 4)}}>Start from the end goal</div>
        <Journey
          from={T.end5 - 4}
          stops={[
            {label: '4-room', at: T.end5 + 8},
            {label: '5-room', at: T.last5},
            {label: 'End goal', at: T.end5, goal: true},
          ]}
        />
      </Pop>
      <Pop from={T.last5} to={T.c5.end} style={{...band, top: SAFE.top + 330}} dir="none" float={false}>
        <Chip>Not the last move</Chip>
      </Pop>
    </>
  );
};

const OneJob: React.FC = () => (
  <Pop from={T.job6 - 4} to={T.c6.end} style={band}>
    <Card style={{display: 'flex', alignItems: 'center', gap: 22, padding: '16px 30px'}}>
      <div
        style={{
          ...H(84, C.cream, 4),
          width: 116,
          height: 116,
          borderRadius: 58,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: `radial-gradient(circle at 35% 30%, #C25A88, ${C.maroon} 60%)`,
          boxShadow: `0 9px 0 ${C.maroonDark}, 0 20px 26px rgba(0,0,0,0.4)`,
        }}
      >
        1
      </div>
      <div>
        <div style={{...H(34, C.grey), textAlign: 'left'}}>The 5-room's</div>
        <div style={{...H(70, C.maroon, 5), textAlign: 'left'}}>one job</div>
      </div>
    </Card>
    <Pop from={T.block6} to={T.c6.end} dir="down" float={false}>
      <div
        style={{
          ...H(58, C.cream, 4),
          background: `linear-gradient(180deg, #B4537F, ${C.maroon} 60%)`,
          padding: '12px 30px',
          borderRadius: 18,
          boxShadow: `0 10px 0 ${C.maroonDark}, 0 24px 34px rgba(0,0,0,0.45)`,
        }}
      >
        Don't block the next move
      </div>
    </Pop>
  </Pop>
);

const Row: React.FC<{from: number; label: string; end: number}> = ({from, label, end}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [from + 2, from + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Pop from={from} to={end} dir="left" float={false}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '6px 0', alignSelf: 'flex-start'}}>
        <Check size={50} progress={p} />
        <div style={{...H(46, C.ink), textAlign: 'left'}}>{label}</div>
      </div>
    </Pop>
  );
};

const ThePlan: React.FC = () => (
  <Pop from={T.bank7 - 4} to={T.c7.end} style={{position: 'absolute', left: SAFE.left + 40, width: SAFE_W - 80, top: SAFE.top + 20}}>
    <Card style={{padding: '24px 36px', alignItems: 'flex-start', display: 'flex', flexDirection: 'column'}}>
      <div style={{...H(54, C.maroon, 5), marginBottom: 8}}>The plan</div>
      <Row from={T.bank7 + 4} label="Bank loan" end={T.c7.end} />
      <Row from={T.cash7} label="More cash kept" end={T.c7.end} />
      <Row from={T.sell7} label="A flat that resells well" end={T.c7.end} />
    </Card>
  </Pop>
);

const TheQuestion: React.FC = () => (
  <Pop from={T.will8 - 4} to={T.c8.end} style={band}>
    <Card style={{padding: '18px 36px 22px', position: 'relative'}}>
      <div style={{...H(150, C.maroon, 6), position: 'absolute', left: 14, top: -40, lineHeight: 1}}>“</div>
      <div style={{...H(30, C.grey), marginBottom: 8}}>My clients ask</div>
      <div style={H(52, C.ink)}>Will this home still work for my</div>
      <div style={{position: 'relative', display: 'inline-block', alignSelf: 'center'}}>
        <div style={H(70, C.maroon, 5)}>next move?</div>
        <DrawLine from={T.next8} top="96%" thickness={8} />
      </div>
    </Card>
  </Pop>
);

const HowManyMoves: React.FC = () => (
  <>
    <Pop from={T.moves9} to={T.cant9} style={band} float={false}>
      <div style={H(54, C.cream, 6)}>How many moves?</div>
      <Journey
        from={T.moves9}
        stops={[
          {label: 'You', at: T.moves9 + 4},
          {label: '', at: T.moves9 + 12, mystery: true},
          {label: '', at: T.moves9 + 20, mystery: true},
          {label: 'End goal', at: T.end9, goal: true},
        ]}
      />
    </Pop>
    <Pop from={T.cant9} to={T.dm9 - 2} style={band}>
      <Chip color={C.grey}>Can't answer that?</Chip>
      <Pop from={T.dont9} to={T.dm9 - 2} dir="down" float={false}>
        <div
          style={{
            ...H(80, C.cream, 5),
            background: `linear-gradient(180deg, #B4537F, ${C.maroon} 60%)`,
            padding: '12px 36px',
            borderRadius: 20,
            boxShadow: `0 12px 0 ${C.maroonDark}, 0 26px 36px rgba(0,0,0,0.5)`,
          }}
        >
          Don't move yet
        </div>
      </Pop>
    </Pop>
  </>
);

const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.045 * Math.sin((frame - T.dm9) / 4);
  return (
    <Pop from={T.dm9} to={TOTAL + 1} style={band}>
      <div
        style={{
          ...H(84, C.cream, 5),
          background: `linear-gradient(180deg, #B4537F 0%, ${C.maroon} 55%)`,
          padding: '24px 48px',
          borderRadius: 999,
          transform: `scale(${pulse}) rotateX(${8 * Math.sin((frame - T.dm9) / 9)}deg)`,
          boxShadow: `0 12px 0 ${C.maroonDark}, 0 0 0 10px rgba(243,240,236,0.35), 0 34px 50px rgba(0,0,0,0.5)`,
        }}
      >
        DM me “END”
      </div>
      <Pop from={T.map9} to={TOTAL + 1}>
        <Card style={{padding: '14px 30px'}}>
          <div style={H(40, C.maroon)}>Let's map your moves</div>
        </Card>
      </Pop>
    </Pop>
  );
};

export const Graphics2: React.FC = () => (
  <AbsoluteFill style={{fontFamily: FONT}}>
    <ColdOpen />
    <Hook />
    <OneQuestion />
    <MoreSpace />
    <NotQuite />
    <OneJob />
    <ThePlan />
    <TheQuestion />
    <HowManyMoves />
    <CTA />
  </AbsoluteFill>
);
