import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {StackedBlocks} from '../common/StackedBlocks';

/**
 * Video 4: "Stepping stone". Text-on-B-roll brand reel: the drive through the Alps with two lines of text
 * in the house stacked-block format, over soft music. Follows the reference reel's text and timing.
 */
export const V4_FRAMES = 218; // 7.27s, the full clip
const CY = 1180; // stack centre: below the mirror, inside the safe zone

export const Video4: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, V4_FRAMES], [1.0, 1.06]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <OffthreadVideo muted src={staticFile('video4/drive.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`}} />
      </AbsoluteFill>
      <StackedBlocks
        from={6}
        to={86}
        centerY={CY}
        fontSize={68}
        blocks={[{text: 'What if the home'}, {text: "you're living in today", key: true}, {text: 'could be…'}]}
      />
      <StackedBlocks
        from={92}
        to={V4_FRAMES + 10}
        centerY={CY}
        fontSize={68}
        blocks={[{text: 'the stepping stone', key: true}, {text: 'to the life'}, {text: "you've always wanted?"}]}
      />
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
