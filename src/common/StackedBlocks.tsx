import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';

/**
 * House text format for NON-talking-head reels (and their covers):
 * centred lines, each in its own solid block. Maroon block + cream text by default;
 * the key line flips to a cream block + maroon text. Montserrat bold, no shadows, no tilt.
 */
export type Block = {text: string; key?: boolean};

export const StackedBlocks: React.FC<{
  blocks: Block[];
  centerY: number; // vertical centre of the stack, in px
  fontSize?: number;
  from?: number; // frame the stack starts animating in (omit for a still)
  to?: number; // frame it is gone by
  stagger?: number;
}> = ({blocks, centerY, fontSize = 62, from, to, stagger = 5}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const animated = from !== undefined;
  if (animated && (frame < from! - 1 || (to !== undefined && frame >= to))) return null;
  const out = animated && to !== undefined ? interpolate(frame, [to - 8, to], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: centerY,
        transform: 'translateY(-50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: Math.round(fontSize * 0.16),
        opacity: out,
      }}
    >
      {blocks.map((b, i) => {
        const s = animated ? spring({frame: frame - from! - i * stagger, fps, config: {damping: 20, stiffness: 160}}) : 1;
        return (
          <div
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 700,
              fontSize,
              lineHeight: 1.15,
              whiteSpace: 'nowrap',
              color: b.key ? C.maroon : C.cream,
              background: b.key ? 'rgba(243,240,236,0.96)' : 'rgba(150,63,102,0.92)',
              padding: `${Math.round(fontSize * 0.08)}px ${Math.round(fontSize * 0.26)}px ${Math.round(fontSize * 0.14)}px`,
              borderRadius: Math.round(fontSize * 0.1),
              opacity: s,
              transform: `translateY(${(1 - s) * 18}px)`,
            }}
          >
            {b.text}
          </div>
        );
      })}
    </div>
  );
};
