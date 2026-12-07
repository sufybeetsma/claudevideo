import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, extrude, FONT} from '../theme';

/**
 * Reel cover for video 2 (1080x1920).
 * All text sits inside the centre 1080x1080 square (y 420-1500) so it survives the profile-grid crop.
 * The hook is the video's own claim, short and bold, readable at thumbnail size.
 */
export const Video2Cover: React.FC<{showGrid?: boolean}> = ({showGrid}) => (
  <AbsoluteFill style={{background: '#000', fontFamily: FONT}}>
    <Img src={staticFile('covers/v2.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    {/* soft darkening top and bottom so the type pops on any screen */}
    <AbsoluteFill
      style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 38%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}}
    />
    <div style={{position: 'absolute', top: 440, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div
        style={{
          fontWeight: 800,
          fontSize: 50,
          color: C.ink,
          background: C.cream,
          padding: '10px 30px',
          borderRadius: 999,
          textTransform: 'uppercase',
          boxShadow: `0 7px 0 ${C.creamEdge}, 0 16px 26px rgba(0,0,0,0.4)`,
        }}
      >
        Buying your next home?
      </div>
    </div>
    <div style={{position: 'absolute', top: 1050, left: 40, right: 40, textAlign: 'center', lineHeight: 0.98}}>
      <div style={{fontWeight: 900, fontSize: 104, color: C.cream, textTransform: 'uppercase', textShadow: extrude(C.ink, 7)}}>
        Pick your
      </div>
      <div style={{display: 'inline-block', marginTop: 12}}>
        <span
          style={{
            display: 'inline-block',
            fontWeight: 900,
            fontSize: 150,
            color: C.cream,
            textTransform: 'uppercase',
            background: `linear-gradient(180deg, #B4537F, ${C.maroon} 60%)`,
            padding: '0 30px',
            borderRadius: 24,
            transform: 'rotate(-3deg)',
            textShadow: extrude(C.maroonDark, 6, false),
            boxShadow: `0 12px 0 ${C.maroonDark}, 0 28px 40px rgba(0,0,0,0.5)`,
          }}
        >
          Last
        </span>
      </div>
      <div style={{fontWeight: 900, fontSize: 104, color: C.cream, textTransform: 'uppercase', textShadow: extrude(C.ink, 7), marginTop: 14}}>
        home first
      </div>
    </div>
    {showGrid ? (
      <>
        <div style={{position: 'absolute', left: 0, right: 0, top: 420, height: 1080, border: '6px dashed #3f6', boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 285, height: 1350, border: '6px dashed #f3a', boxSizing: 'border-box'}} />
      </>
    ) : null}
  </AbsoluteFill>
);
