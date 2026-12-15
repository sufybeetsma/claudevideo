import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {StackedBlocks} from '../common/StackedBlocks';

/**
 * Video 6: "Winter memories". A slow, nostalgic cut of the Alps trip: longer shots, soft crossfades,
 * a gentle warm film look with a vignette, and short diary-like lines in plain white.
 */
type Shot = {src: string; len: number; text?: string};
const FADE = 12;
const SHOTS: Shot[] = [
  {src: 'lake.jpg', len: 64, text: 'winter, 2026'},
  {src: 'drive_snow.mp4', len: 56},
  {src: 'chalet.jpg', len: 60, text: 'snowy mornings'},
  {src: 'gondola_view.mp4', len: 56},
  {src: 'ski_selfie.jpg', len: 60, text: 'learning to ski, together'},
  {src: 'ski_walk.mp4', len: 52},
  {src: 'dolomites.mp4', len: 60},
  {src: 'river.jpg', len: 56, text: 'chasing the snow'},
  {src: 'jump.jpg', len: 56, text: 'so much laughter'},
  {src: 'horses.mp4', len: 56},
  {src: 'sled.jpg', len: 56},
  {src: 'skating.mp4', len: 60, text: 'nights under the lights'},
  {src: 'gondola_selfie.mp4', len: 60},
  {src: 'mirror_drive.mp4', len: 90, text: "a winter we'll always remember"},
];
const starts: number[] = [];
SHOTS.reduce((at, s) => (starts.push(at), at + s.len - FADE), 0);
export const V6_FRAMES = starts[starts.length - 1] + SHOTS[SHOTS.length - 1].len;

const ShotView: React.FC<{shot: Shot; i: number; last: boolean}> = ({shot, i, last}) => {
  const f = useCurrentFrame();
  const isPhoto = shot.src.endsWith('.jpg');
  const s = interpolate(f, [0, shot.len], isPhoto ? (i % 2 ? [1.08, 1.02] : [1.02, 1.08]) : [1.0, 1.04]);
  const fadeIn = i === 0 ? interpolate(f, [0, 10], [0, 1], {extrapolateRight: 'clamp'}) : interpolate(f, [0, FADE], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = last ? interpolate(f, [shot.len - 18, shot.len], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const style: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`};
  const t = shot.text
    ? interpolate(f, [FADE, FADE + 12, shot.len - 14, shot.len - 4], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', opacity: fadeIn * fadeOut}}>
      {isPhoto ? <Img src={staticFile('video6/' + shot.src)} style={style} /> : <OffthreadVideo muted src={staticFile('video6/' + shot.src)} style={style} />}
      {shot.text ? (
        <div
          style={{
            position: 'absolute',
            top: 400,
            left: 80,
            right: 140,
            textAlign: 'center',
            fontFamily: "'Inter', sans-serif",
            fontWeight: 500,
            fontSize: 54,
            letterSpacing: 0.5,
            color: '#fff',
            textShadow: '0 2px 14px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.4)',
            opacity: t,
            transform: `translateY(${(1 - t) * 10}px)`,
          }}
        >
          {shot.text}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Video6: React.FC<{music?: boolean}> = ({music = true}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{filter: 'saturate(0.88) contrast(0.96) sepia(0.12) brightness(1.02)'}}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={s.len}>
          <ShotView shot={s} i={i} last={i === SHOTS.length - 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
    {/* soft warm wash + vignette for a memory feel */}
    <AbsoluteFill style={{background: 'rgba(255,200,150,0.05)', mixBlendMode: 'soft-light'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)'}} />
    {music ? (
      <Audio src={staticFile('music/soft.mp3')} volume={(f) => interpolate(f, [0, 15, V6_FRAMES - 30, V6_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    ) : null}
  </AbsoluteFill>
);

/** Cover: the jump photo with the house stacked-block text in the sky. */
export const Video6Cover: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('video6/jump.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <StackedBlocks centerY={560} fontSize={74} blocks={[{text: 'A winter'}, {text: "we'll always remember", key: true}]} />
  </AbsoluteFill>
);
