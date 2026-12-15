import React from 'react';
import {Composition, Still} from 'remotion';
import {Main} from './Main';
import timeline from './data/timeline.json';
import timeline2 from './video2/data/timeline.json';
import {Video2} from './video2/Video2';
import timeline2raw from './video2raw/data/timeline.json';
import {Video2Raw} from './video2raw/Video2Raw';
import {Video2Cover} from './video2raw/Cover';
import timeline3 from './video3/data/timeline.json';
import {Video3} from './video3/Video3';
import {Video3Cover} from './video3/Cover';
import {Video4, Video4Cover, V4_FRAMES} from './video4/Video4';
import {Video5, Video5Cover, V5_FRAMES} from './video5/Video5';
import {Video6, Video6Cover, V6_FRAMES} from './video6/Video6';
import {Video7, Video7Cover, V7_FRAMES, Video7Snow, Video7SnowCover, V7B_FRAMES} from './video7/Video7';
import './fonts';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Main"
      component={Main}
      durationInFrames={timeline.total}
      fps={timeline.fps}
      width={1080}
      height={1920}
      defaultProps={{showSafeZone: false}}
    />
    {/* Same edit with the Instagram/TikTok UI safe-zone overlay drawn on top, for checking layout */}
    <Composition
      id="SafeZonePreview"
      component={Main}
      durationInFrames={timeline.total}
      fps={timeline.fps}
      width={1080}
      height={1920}
      defaultProps={{showSafeZone: true}}
    />
    {/* Video 2: "My clients pick the last home first" */}
    <Composition id="Video2" component={Video2} durationInFrames={timeline2.total} fps={timeline2.fps} width={1080} height={1920} defaultProps={{showSafeZone: false}} />
    <Composition id="Video2SafeZone" component={Video2} durationInFrames={timeline2.total} fps={timeline2.fps} width={1080} height={1920} defaultProps={{showSafeZone: true}} />
    <Composition id="Video2Raw" component={Video2Raw} durationInFrames={timeline2raw.total} fps={timeline2raw.fps} width={1080} height={1920} defaultProps={{showSafeZone: false}} />
    <Composition id="Video2RawSafeZone" component={Video2Raw} durationInFrames={timeline2raw.total} fps={timeline2raw.fps} width={1080} height={1920} defaultProps={{showSafeZone: true}} />
    <Still id="Video2Cover" component={Video2Cover} width={1080} height={1920} defaultProps={{showGrid: false}} />
    <Still id="Video2CoverGrid" component={Video2Cover} width={1080} height={1920} defaultProps={{showGrid: true}} />
    <Composition id="Video3" component={Video3} durationInFrames={timeline3.total} fps={timeline3.fps} width={1080} height={1920} defaultProps={{showSafeZone: false}} />
    <Composition id="Video3SafeZone" component={Video3} durationInFrames={timeline3.total} fps={timeline3.fps} width={1080} height={1920} defaultProps={{showSafeZone: true}} />
    <Still id="Video3Cover" component={Video3Cover} width={1080} height={1920} defaultProps={{showGrid: false}} />
    <Still id="Video3CoverGrid" component={Video3Cover} width={1080} height={1920} defaultProps={{showGrid: true}} />
    <Composition id="Video4" component={Video4} durationInFrames={V4_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="Video4Cover" component={Video4Cover} width={1080} height={1920} defaultProps={{withText: true}} />
    <Still id="Video4CoverClean" component={Video4Cover} width={1080} height={1920} defaultProps={{withText: false}} />
    <Composition id="Video5" component={Video5} durationInFrames={V5_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: true}} />
    <Composition id="Video5NoMusic" component={Video5} durationInFrames={V5_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: false}} />
    <Still id="Video5Cover" component={Video5Cover} width={1080} height={1920} />
    <Composition id="Video6" component={Video6} durationInFrames={V6_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: true}} />
    <Composition id="Video6NoMusic" component={Video6} durationInFrames={V6_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: false}} />
    <Still id="Video6Cover" component={Video6Cover} width={1080} height={1920} />
    <Composition id="Video7" component={Video7} durationInFrames={V7_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: true}} />
    <Composition id="Video7NoMusic" component={Video7} durationInFrames={V7_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: false}} />
    <Still id="Video7Cover" component={Video7Cover} width={1080} height={1920} />
    <Composition id="Video7Snow" component={Video7Snow} durationInFrames={V7B_FRAMES} fps={30} width={1080} height={1920} defaultProps={{music: true}} />
    <Still id="Video7SnowCover" component={Video7SnowCover} width={1080} height={1920} />
  </>
);
