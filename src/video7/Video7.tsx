import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {StackedBlocks} from '../common/StackedBlocks';

/**
 * Video 7: three-panel split. Same view, three moments, one third of the frame each.
 * The middle panel is there from the start; the top panel slides DOWN into place and the bottom panel
 * slides UP into place, so the three line up into one picture. They hold together, then all three
 * go out (top up, middle sideways, bottom down) to reveal the full shot.
 */
const H = 640; // 1920 / 3
const GAP = 6;
const IN_TOP = [4, 34];
const IN_BOT = [16, 46];
const OUT = [150, 172];
export const V7_FRAMES = 300;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const easeIn = Easing.bezier(0.55, 0, 0.75, 0.2);

const Strip: React.FC<{src: string; row: 0 | 1 | 2}> = ({src, row}) => {
  const f = useCurrentFrame();
  let y = 0;
  let x = 0;
  if (row === 0) {
    y = interpolate(f, IN_TOP, [-H, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
    y += interpolate(f, OUT, [0, -H - 40], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeIn});
  } else if (row === 2) {
    y = interpolate(f, IN_BOT, [H, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
    y += interpolate(f, OUT, [0, H + 40], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeIn});
  } else {
    x = interpolate(f, [OUT[0] + 4, OUT[1] + 4], [0, -1120], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeIn});
  }
  // inner content keeps its own third of the frame, with a slight counter-drift while it travels
  const drift = row === 1 ? 0 : -y * 0.25;
  const top = row * H + (row === 0 ? 0 : GAP / 2);
  const height = H - (row === 1 ? GAP : GAP / 2);
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top, height, overflow: 'hidden', transform: `translate(${x}px, ${y}px)`}}>
      <OffthreadVideo
        muted
        src={staticFile('video7/' + src)}
        style={{position: 'absolute', left: 0, width: 1080, height: 1920, top: -top + drift, objectFit: 'cover'}}
      />
    </div>
  );
};

export const Video7: React.FC<{music?: boolean}> = ({music = true}) => {
  const f = useCurrentFrame();
  const revealScale = interpolate(f, [OUT[0], V7_FRAMES], [1.08, 1.0], {extrapolateLeft: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#F3F0EC'}}>
      <Sequence from={OUT[0] - 2}>
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <OffthreadVideo muted src={staticFile('video7/reveal.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${revealScale})`}} />
        </AbsoluteFill>
      </Sequence>
      {f < OUT[1] + 6 ? (
        <>
          <Strip src="mid.mp4" row={1} />
          <Strip src="top.mp4" row={0} />
          <Strip src="bot.mp4" row={2} />
        </>
      ) : null}
      {music ? (
        <Audio src={staticFile('music/soft.mp3')} volume={(t) => interpolate(t, [0, 8, V7_FRAMES - 20, V7_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      ) : null}
    </AbsoluteFill>
  );
};

/** Cover: the three panels lined up, with the house stacked-block text. */
export const Video7Cover: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={-110}>
      <Video7 music={false} />
    </Sequence>
    <StackedBlocks centerY={470} fontSize={74} blocks={[{text: 'One view'}, {text: 'three moments', key: true}]} />
  </AbsoluteFill>
);
