import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {StackedBlocks} from '../common/StackedBlocks';

/**
 * Video 5: Alps holiday photo dump. Opens on the most striking view with a short hook line,
 * then hard cuts on a steady beat (12-frame unit = 150 BPM), each shot with a gentle push.
 * Ends on the drive so it flows back into the lake when it replays.
 */
type Shot = {src: string; len: number};
const SHOTS: Shot[] = [
  {src: 'lake.jpg', len: 48},
  {src: 'drive_snow.mp4', len: 24},
  {src: 'gondola_view.mp4', len: 24},
  {src: 'ski_selfie.jpg', len: 24},
  {src: 'ski_walk.mp4', len: 24},
  {src: 'dolomites.mp4', len: 36},
  {src: 'jump.jpg', len: 24},
  {src: 'river.jpg', len: 24},
  {src: 'horses.mp4', len: 24},
  {src: 'chalet.jpg', len: 24},
  {src: 'sled.jpg', len: 24},
  {src: 'village.mp4', len: 24},
  {src: 'skating.mp4', len: 24},
  {src: 'gondola_selfie.mp4', len: 36},
  {src: 'mirror_drive.mp4', len: 36},
];
export const V5_FRAMES = SHOTS.reduce((a, s) => a + s.len, 0);
const HOOK_END = 48;

const ShotView: React.FC<{shot: Shot; i: number}> = ({shot, i}) => {
  const f = useCurrentFrame();
  const isPhoto = shot.src.endsWith('.jpg');
  const s = interpolate(f, [0, shot.len], isPhoto ? (i % 2 ? [1.1, 1.02] : [1.02, 1.1]) : [1.0, 1.05]);
  const style: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`};
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {isPhoto ? <Img src={staticFile('video5/' + shot.src)} style={style} /> : <OffthreadVideo muted src={staticFile('video5/' + shot.src)} style={style} />}
    </AbsoluteFill>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 6, HOOK_END - 6, HOOK_END], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        top: 360,
        left: 90,
        right: 150,
        textAlign: 'center',
        fontFamily: "'Inter', sans-serif",
        fontWeight: 600,
        fontSize: 58,
        lineHeight: 1.25,
        color: '#fff',
        textShadow: '0 2px 10px rgba(0,0,0,0.4)',
        opacity: o,
      }}
    >
      Winter in the Alps
      <br />
      with my kids
    </div>
  );
};

export const Video5: React.FC<{music?: boolean}> = ({music = true}) => {
  let at = 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SHOTS.map((s, i) => {
        const from = at;
        at += s.len;
        return (
          <Sequence key={i} from={from} durationInFrames={s.len}>
            <ShotView shot={s} i={i} />
          </Sequence>
        );
      })}
      <Hook />
      {music ? (
        <Audio src={staticFile('music/soft.mp3')} volume={(f) => interpolate(f, [0, 8, V5_FRAMES - 20, V5_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      ) : null}
    </AbsoluteFill>
  );
};

/** Cover: the jump photo with the house stacked-block text in the sky. */
export const Video5Cover: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('video5/jump.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <StackedBlocks centerY={560} fontSize={74} blocks={[{text: 'Winter in the Alps'}, {text: 'with my kids', key: true}]} />
  </AbsoluteFill>
);
