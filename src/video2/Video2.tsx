import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import timeline from './data/timeline.json';
import captions from './data/captions.json';
import {ARoll, CutFlash, Punch} from '../Main';
import {Captions} from '../components/Captions';
import {SafeZone} from '../components/SafeZone';
import {CaptionPage} from '../theme';
import {at, graphicOn, Graphics2, SFX2} from './Graphics2';

/** Punch-in zooms on the emphasis words. */
const PUNCHES2: Punch[] = [
  {frame: at(2, 'last'), amount: 0.12},
  {frame: at(5, 'not'), amount: 0.1},
  {frame: at(6, 'block'), amount: 0.1},
  {frame: at(8, 'next'), amount: 0.08},
  {frame: at(9, 'dm'), amount: 0.08},
];

/** Video 2: "My clients pick the last home first". */
export const Video2: React.FC<{showSafeZone: boolean}> = ({showSafeZone}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {timeline.aroll.map((c) => (
      <Sequence key={c.id} from={c.from} durationInFrames={c.dur} name={`A-roll ${c.id}`}>
        <ARoll src={c.src} from={c.from} dur={c.dur} zoom={c.zoom} punches={PUNCHES2} />
        {c.from > 0 ? <CutFlash /> : null}
      </Sequence>
    ))}
    <Graphics2 />
    {/* From clip 4 she is framed lower, so captions sit above her head there instead of over her face */}
    <Captions pages={captions.pages as CaptionPage[]} topFor={(clip) => (clip >= 4 ? 730 : 1170)} calm quietAt={graphicOn} />
    {SFX2.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.frame)} durationInFrames={60} name={`sfx ${s.file}`}>
        <Audio src={staticFile(`sfx/${s.file}.wav`)} volume={s.volume * 0.75} />
      </Sequence>
    ))}
    {/* Background music bed under the voice, fading out over the last 1.5s */}
    <Audio
      src={staticFile('music/bed.mp3')}
      volume={(f) => 0.11 * interpolate(f, [timeline.total - 45, timeline.total - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
    />
    {showSafeZone ? <SafeZone /> : null}
  </AbsoluteFill>
);
