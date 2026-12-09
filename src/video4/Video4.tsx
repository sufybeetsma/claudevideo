import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {StackedBlocks} from '../common/StackedBlocks';

/**
 * Video 4: "Stepping stone". Text-on-B-roll brand reel: the drive through the Alps with two lines of text
 * in plain white (the stacked-block format is for the cover only), over soft music. Follows the reference reel's text and timing.
 */
export const V4_FRAMES = 218; // 7.27s, the full clip

/** Plain text, like the reference: white, left-aligned in the sky, a soft shadow, a gentle fade. */
const Plain: React.FC<{from: number; to: number; lines: string[]}> = ({from, to, lines}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const o = interpolate(frame, [from, from + 8, to - 8, to], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        top: 330,
        left: 110,
        right: 160,
        fontFamily: "'Inter', sans-serif",
        fontWeight: 600,
        fontSize: 50,
        lineHeight: 1.3,
        color: '#fff',
        textShadow: '0 2px 8px rgba(0,0,0,0.35)',
        opacity: o,
      }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{whiteSpace: 'nowrap'}}>{l}</div>
      ))}
    </div>
  );
};

export const Video4: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, V4_FRAMES], [1.0, 1.04]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <OffthreadVideo muted src={staticFile('video4/drive.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`}} />
      </AbsoluteFill>
      <Plain from={6} to={90} lines={["What if the home you're", 'living in today…']} />
      <Plain from={92} to={V4_FRAMES + 10} lines={['Could be the stepping stone', "to the life you've always wanted?"]} />
      <Audio src={staticFile('music/soft.mp3')} volume={(f) => interpolate(f, [0, 10, V4_FRAMES - 20, V4_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </AbsoluteFill>
  );
};

/** Cover: the mirror selfie, house stacked-block text below the mirror. */
export const Video4Cover: React.FC<{withText?: boolean}> = ({withText = true}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('covers/v4.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    {withText ? (
      <StackedBlocks
        centerY={1170}
        fontSize={70}
        blocks={[{text: 'What if your home'}, {text: 'is the stepping stone', key: true}, {text: 'to the life'}, {text: "you've always wanted?"}]}
      />
    ) : null}
  </AbsoluteFill>
);
