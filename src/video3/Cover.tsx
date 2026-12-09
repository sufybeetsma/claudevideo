import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, extrude, FONT} from '../theme';

/** Reel cover for video 3. Text stays inside the centre square (y 420-1500), safe for the 3:4 grid crop too. */
export const Video3Cover: React.FC<{showGrid?: boolean}> = ({showGrid}) => (
  <AbsoluteFill style={{background: '#000', fontFamily: FONT}}>
    <Img src={staticFile('covers/v3.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.25) 45%, rgba(0,0,0,0) 62%)'}} />
    <div style={{position: 'absolute', top: 400, left: 40, right: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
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
        Selling your HDB?
      </div>
      <div
        style={{
          marginTop: 34,
          fontWeight: 900,
          fontSize: 140,
          lineHeight: 1,
          color: C.cream,
          background: `linear-gradient(180deg, #B4537F, ${C.maroon} 60%)`,
          padding: '6px 34px 14px',
          borderRadius: 26,
          transform: 'rotate(-3deg)',
          textShadow: extrude(C.maroonDark, 6, false),
          boxShadow: `0 12px 0 ${C.maroonDark}, 0 28px 40px rgba(0,0,0,0.5)`,
        }}
      >
        15,000+
      </div>
      <div style={{marginTop: 26, fontWeight: 900, fontSize: 84, lineHeight: 1.02, color: C.cream, textTransform: 'uppercase', textShadow: extrude(C.ink, 7)}}>
        flats hit MOP
        <br />
        next year
      </div>
      <div style={{marginTop: 18, fontWeight: 800, fontSize: 52, color: C.maroonLight, textTransform: 'uppercase', textShadow: extrude(C.ink, 5)}}>
        Will yours stand out?
      </div>
    </div>
    {showGrid ? (
      <>
        <div style={{position: 'absolute', left: 0, right: 0, top: 420, height: 1080, border: '6px dashed #3f6', boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 240, height: 1440, border: '6px dashed #f3a', boxSizing: 'border-box'}} />
      </>
    ) : null}
  </AbsoluteFill>
);
