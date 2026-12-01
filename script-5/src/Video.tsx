import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/lilita-one/400.css';
import { PorchScene, Shot } from './Porch';
import { FlashbackScene } from './Flashback';
import { BUBBLE, Captions, InboxScreen, Confetti, Dust, EndCard, FilmLook, ScoreScreen, SunsetSky, ThoughtBubble } from './Overlays';
import { FLIPS } from './timeline';
import { clamp, easeInOut, H, lerp, prog, W } from './lib';

const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('700 74px "Fredoka"'),
      document.fonts.load('600 40px "Fredoka"'),
      document.fonts.load('500 40px "Fredoka"'),
      document.fonts.load('400 80px "Lilita One"'),
    ]).then(() => continueRender(handle));
  }, [handle]);
};

const Three: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: 'absolute', inset: 0 }}>
    {children}
  </ThreeCanvas>
);

const porchShotAt = (f: number): Shot | null => {
  if (f < 120) return 'wide';
  if (f < 266) return 'gramps';
  if (f < 420) return null;
  if (f < 510) return 'laptop';
  if (f < 555) return 'arrive';
  if (f < 696) return 'react';
  if (f < 720) return 'doorway';
  return null;
};

const FREEZE_POSE = FLIPS[3] + 8; // everyone mid-air
const PHOTO = { left: 70, top: 500, w: 748, h: 824, border: 26, bottom: 112, rot: -3.5, cropY: 620 };

const FreezePhoto: React.FC<{ f: number }> = ({ f }) => {
  const k = f - 720;
  const p = easeInOut(prog(k, 8, 30));
  const s = PHOTO.w / W;
  const innerL = lerp(0, PHOTO.left + PHOTO.border, p);
  const innerT = lerp(0, PHOTO.top + PHOTO.border, p);
  const innerW = lerp(W, PHOTO.w, p);
  const innerH = lerp(H, PHOTO.h, p);
  const scale = lerp(1, s, p);
  const offY = lerp(0, PHOTO.cropY * s, p);
  const b = PHOTO.border * p;
  const settle = Math.sin(clamp((k - 30) / 18) * Math.PI) * 0.6;
  return (
    <AbsoluteFill>
      {/* table under the print */}
      <AbsoluteFill
        style={{
          opacity: p,
          background:
            'repeating-linear-gradient(90deg, #6b4029 0px, #74462d 120px, #613a25 122px, #6f432b 240px), radial-gradient(ellipse at 50% 40%, rgba(255,200,140,0.25), rgba(0,0,0,0.5))',
          backgroundBlendMode: 'multiply',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: innerL - b,
          top: innerT - b,
          width: innerW + 2 * b,
          height: innerH + b + PHOTO.bottom * p,
          background: '#fbf6ec',
          boxShadow: `0 ${30 * p}px ${60 * p}px rgba(20,8,0,${0.5 * p})`,
          transform: `rotate(${(PHOTO.rot + settle) * p}deg)`,
          borderRadius: 4 * p,
        }}
      >
        <div style={{ position: 'absolute', left: b, top: b, width: innerW, height: innerH, overflow: 'hidden' }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: W,
              height: H,
              transformOrigin: '0 0',
              transform: `translateY(${-offY}px) scale(${scale})`,
              filter: `sepia(${0.35 * p}) saturate(${1 - 0.15 * p}) contrast(${1 + 0.06 * p})`,
            }}
          >
            <SunsetSky />
            <Three>
              <PorchScene f={FREEZE_POSE} shot="freeze" poseFrame={FREEZE_POSE} />
            </Three>
            <Confetti t={0.55} ox={500} oy={1150} />
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 26 * p,
            textAlign: 'center',
            fontFamily: '"Fredoka", sans-serif',
            fontWeight: 500,
            fontSize: 38,
            color: '#6b4a3a',
            opacity: clamp((k - 26) / 8),
          }}
        >
          the reveal · porch, 2026
        </div>
      </div>
      {/* shutter flash */}
      <AbsoluteFill style={{ background: '#ffffff', opacity: clamp(1 - k / 7) }} />
    </AbsoluteFill>
  );
};

export const Script5: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const shot = porchShotAt(f);
  const inFlashback = f >= 225 && f < 426;
  const flash = Math.max(0, 1 - Math.abs(f - 420) / 7);
  const zoom = easeInOut(prog(f, 234, 256));
  // the clip circle stays inside the zooming layer, then opens to the full frame
  const zs = lerp(0.42, 1, zoom);
  const clipX = lerp(BUBBLE.x, 540, zoom);
  const clipY = lerp(BUBBLE.y, 960, zoom);
  const clipR = f < 234 ? 175 : f < 256 ? Math.max(175, 525 * zs) : lerp(525, 1200, easeInOut(prog(f, 256, 266)));

  return (
    <AbsoluteFill style={{ background: '#1a0f0a' }}>
      {shot && (
        <AbsoluteFill>
          <SunsetSky />
          <Three>
            <PorchScene f={f} shot={shot} />
          </Three>
          {(shot === 'wide' || shot === 'gramps') && <Dust f={f} />}
        </AbsoluteFill>
      )}
      {f >= 120 && f < 266 && <ThoughtBubble f={f} contentOpacity={1 - prog(f, 222, 232)} />}
      {inFlashback && (
        <AbsoluteFill style={{ clipPath: `circle(${clipR}px at ${clipX}px ${clipY}px)` }}>
          <AbsoluteFill
            style={{
              filter: 'sepia(0.9) saturate(0.85) contrast(1.08) brightness(0.98)',
              transform: `translate(${lerp(20, 0, zoom)}px, ${lerp(-200, 0, zoom)}px) scale(${lerp(0.42, 1, zoom)})`,
            }}
          >
            <AbsoluteFill style={{ background: 'linear-gradient(#6d4a33,#3b2618)' }} />
            <Three>
              <FlashbackScene f={f} />
            </Three>
          </AbsoluteFill>
          <FilmLook f={f} />
        </AbsoluteFill>
      )}
      {shot === 'react' && <ScoreScreen f={f} />}
      {shot === 'laptop' && <InboxScreen f={f} />}
      {f >= FLIPS[3] && f < 720 && <Confetti t={(f - FLIPS[3]) / 30} ox={460} oy={800} />}
      {f >= 720 && f < 818 && <FreezePhoto f={f} />}
      {f >= 810 && <EndCard f={f} />}
      <AbsoluteFill style={{ background: '#fff6e6', opacity: flash, pointerEvents: 'none' }} />
      <Captions f={f} />
      <Audio src={staticFile('audio.wav')} />
    </AbsoluteFill>
  );
};
