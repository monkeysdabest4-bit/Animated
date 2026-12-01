import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CAPTIONS, DIGITS, FLIPS } from './timeline';
import { backOut, clamp, easeOut, lerp, prog, rand } from './lib';

export const CAPTION_FONT = '"Fredoka", "DejaVu Sans", sans-serif';
export const DISPLAY_FONT = '"Lilita One", "Fredoka", sans-serif';

// Safe area: captions live inside x 50..870, y 150..~620 (top two-thirds, clear of the right-hand buttons).
export const Captions: React.FC<{ f: number }> = ({ f }) => {
  const cue = CAPTIONS.find(([a, b]) => f >= a && f < b);
  if (!cue) return null;
  const [a, , text] = cue;
  const k = f - a;
  const s = lerp(0.82, 1, backOut(k / 7));
  const parts = text.split('*');
  return (
    <div
      style={{
        position: 'absolute',
        left: 50,
        top: 150,
        width: 820,
        textAlign: 'center',
        fontFamily: CAPTION_FONT,
        fontWeight: 700,
        fontSize: 74,
        lineHeight: 1.12,
        color: '#ffffff',
        WebkitTextStroke: '14px #1f130c',
        paintOrder: 'stroke fill',
        textShadow: '0 7px 0 rgba(20,10,5,0.55)',
        transform: `scale(${s})`,
        transformOrigin: '50% 0%',
        opacity: clamp(k / 3),
        letterSpacing: 0.5,
      }}
    >
      {parts.map((p, i) => (
        <span key={i} style={{ color: i % 2 ? '#ffc94d' : '#ffffff' }}>
          {p}
        </span>
      ))}
    </div>
  );
};

export const SunsetSky: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #3a2c6b 0%, #7c3f7a 22%, #c9566b 42%, #f08a5d 60%, #ffc483 76%, #ffe2a8 86%)',
      }}
    />
    {/* low sun with glow */}
    <div
      style={{
        position: 'absolute',
        left: 700,
        top: 1080,
        width: 520,
        height: 520,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,240,190,0.95) 0%, rgba(255,200,120,0.55) 22%, rgba(255,160,90,0) 62%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 880,
        top: 1260,
        width: 160,
        height: 160,
        borderRadius: '50%',
        background: '#fff1c2',
        boxShadow: '0 0 80px 30px rgba(255,214,140,0.8)',
      }}
    />
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <path d="M0 1330 L140 1250 L260 1300 L420 1210 L560 1290 L700 1230 L860 1300 L1000 1240 L1080 1270 L1080 1920 L0 1920 Z" fill="#8a4a63" opacity={0.85} />
      <path d="M0 1390 L180 1330 L330 1380 L520 1320 L700 1385 L880 1335 L1080 1375 L1080 1920 L0 1920 Z" fill="#5e3a4d" />
    </svg>
  </AbsoluteFill>
);

/** Floating sunlit dust. */
export const Dust: React.FC<{ f: number; n?: number }> = ({ f, n = 26 }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {Array.from({ length: n }).map((_, i) => {
      const x = (rand(i) * 1080 + f * (0.6 + rand(i + 9) * 0.8)) % 1080;
      const y = 500 + rand(i + 3) * 1300 + Math.sin(f / 30 + i) * 30;
      const r = 3 + rand(i + 5) * 6;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: r,
            height: r,
            borderRadius: '50%',
            background: 'rgba(255,230,170,0.75)',
            boxShadow: '0 0 10px 3px rgba(255,210,140,0.45)',
            opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 20 + i)),
          }}
        />
      );
    })}
  </AbsoluteFill>
);

export const BUBBLE = { x: 560, y: 760, r: 200 };

/** Thought bubble with a blurry, uncertain number. f = absolute frame. */
export const ThoughtBubble: React.FC<{ f: number; contentOpacity?: number }> = ({ f, contentOpacity = 1 }) => {
  const appear = (start: number) => backOut(prog(f, start, start + 9));
  const fadeOut = 1 - prog(f, 240, 250);
  const trail = [
    { x: 330, y: 1130, r: 22, s: 140 },
    { x: 390, y: 1040, r: 34, s: 145 },
  ];
  const cloud = [
    [0, 0, 170],
    [-150, 20, 115],
    [150, 25, 120],
    [-80, -95, 115],
    [90, -95, 120],
    [-60, 105, 105],
    [80, 105, 105],
  ];
  const main = appear(150);
  const which = Math.floor((f - 150) / 16) % 2;
  const swap = ((f - 150) % 16) / 16;
  const numA = which ? '1300' : '1200';
  const numB = which ? '1200' : '1300';
  const outline = '#2a1a12';
  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {trail.map((t, i) => (
          <g key={i} transform={`translate(${t.x} ${t.y}) scale(${appear(t.s)})`}>
            <circle r={t.r + 7} fill={outline} />
            <circle r={t.r} fill="#fffaf0" />
          </g>
        ))}
        <g transform={`translate(${BUBBLE.x} ${BUBBLE.y}) scale(${main})`}>
          {cloud.map(([x, y, r], i) => (
            <circle key={'o' + i} cx={x} cy={y} r={r + 9} fill={outline} />
          ))}
          {cloud.map(([x, y, r], i) => (
            <circle key={'i' + i} cx={x} cy={y} r={r} fill="#fffaf0" />
          ))}
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          left: BUBBLE.x - 200,
          top: BUBBLE.y - 80,
          width: 400,
          height: 160,
          opacity: contentOpacity * clamp((f - 156) / 6),
          transform: `scale(${main})`,
          fontFamily: CAPTION_FONT,
          fontWeight: 700,
          fontSize: 120,
          color: '#7a5240',
          textAlign: 'center',
          lineHeight: '160px',
        }}
      >
        <div style={{ position: 'absolute', inset: 0, filter: 'blur(7px)', opacity: 1 - swap }}>{numA}</div>
        <div style={{ position: 'absolute', inset: 0, filter: 'blur(7px)', opacity: swap }}>{numB}</div>
        <div
          style={{
            position: 'absolute',
            right: -18,
            top: -70,
            fontSize: 80,
            color: '#c2551f',
            transform: `rotate(${Math.sin(f / 5) * 10}deg)`,
          }}
        >
          ?
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Old-film look: vignette + grain + flicker. */
export const FilmLook: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(0,0,0,0) 45%, rgba(45,25,8,0.82) 100%)',
      }}
    />
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 0.16, mixBlendMode: 'overlay' }}>
      <filter id={`grain${f}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(f / 2) % 50} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1080" height="1920" filter={`url(#grain${f})`} />
    </svg>
    <AbsoluteFill style={{ background: '#fff2d6', opacity: 0.04 + 0.04 * rand(Math.floor(f / 2)) }} />
    {/* a couple of vertical scratches */}
    {[0, 1].map((i) => {
      const on = rand(Math.floor(f / 3) + i * 17) > 0.6;
      return on ? (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: rand(Math.floor(f / 3) * 3 + i) * 1080,
            top: 0,
            width: 2,
            height: 1920,
            background: 'rgba(255,240,210,0.25)',
          }}
        />
      ) : null;
    })}
  </AbsoluteFill>
);

// ---------- split-flap tiles ----------
const TILE_W = 150;
const TILE_H = 204;
const FLIP_DUR = 9;

const Half: React.FC<{ char: string; top: boolean; covered?: boolean; style?: React.CSSProperties }> = ({ char, top, covered, style }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      width: TILE_W,
      height: TILE_H / 2,
      top: top ? 0 : TILE_H / 2,
      overflow: 'hidden',
      background: covered
        ? top
          ? 'linear-gradient(180deg,#ff9a52,#f07c3a)'
          : 'linear-gradient(180deg,#e2702f,#d7652a)'
        : top
          ? 'linear-gradient(180deg,#3a302b,#2c2420)'
          : 'linear-gradient(180deg,#2a221e,#221b18)',
      borderRadius: top ? '14px 14px 0 0' : '0 0 14px 14px',
      backfaceVisibility: 'hidden',
      ...style,
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: TILE_W,
        height: TILE_H,
        top: top ? 0 : -TILE_H / 2,
        textAlign: 'center',
        lineHeight: `${TILE_H}px`,
        fontFamily: DISPLAY_FONT,
        fontSize: covered ? 110 : 150,
        color: covered ? 'rgba(255,240,225,0.9)' : '#fff3df',
      }}
    >
      {char}
    </div>
  </div>
);

const FlapTile: React.FC<{ f: number; flipAt: number; digit: string }> = ({ f, flipAt, digit }) => {
  const p = clamp((f - flipAt) / FLIP_DUR);
  const before = f < flipAt;
  const after = p >= 1;
  const oldC = '?';
  const pop = after ? 1 + 0.08 * Math.max(0, 1 - (f - flipAt - FLIP_DUR) / 8) : 1;
  return (
    <div
      style={{
        position: 'relative',
        width: TILE_W,
        height: TILE_H,
        perspective: 700,
        transform: `scale(${pop})`,
        filter: after && f - flipAt < 20 ? `drop-shadow(0 0 ${18 * (1 - (f - flipAt) / 20)}px rgba(255,200,90,0.9))` : undefined,
      }}
    >
      {before ? (
        <>
          <Half char={oldC} top covered />
          <Half char={oldC} top={false} covered />
        </>
      ) : after ? (
        <>
          <Half char={digit} top />
          <Half char={digit} top={false} />
        </>
      ) : (
        <>
          <Half char={digit} top />
          <Half char={oldC} top={false} covered style={{ filter: `brightness(${1 - 0.4 * Math.sin(Math.PI * p)})` }} />
          {p < 0.5 && (
            <Half
              char={oldC}
              top
              covered
              style={{ transformOrigin: '50% 100%', transform: `rotateX(${-180 * p}deg)`, filter: `brightness(${1 - p})` }}
            />
          )}
          {p >= 0.5 && (
            <Half
              char={digit}
              top={false}
              style={{ transformOrigin: '50% 0%', transform: `rotateX(${180 * (1 - p)}deg)`, filter: `brightness(${0.5 + p / 2})` }}
            />
          )}
        </>
      )}
      {/* split line + hinge pins */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: TILE_H / 2 - 2, height: 4, background: 'rgba(0,0,0,0.55)' }} />
      <div style={{ position: 'absolute', left: -4, top: TILE_H / 2 - 9, width: 8, height: 18, borderRadius: 3, background: '#9a8f86' }} />
      <div style={{ position: 'absolute', right: -4, top: TILE_H / 2 - 9, width: 8, height: 18, borderRadius: 3, background: '#9a8f86' }} />
    </div>
  );
};

export const SCREEN = { left: 60, top: 470, width: 800 };

/** Close-up of the laptop screen with four split-flap tiles. f = absolute frame. */
export const ScoreScreen: React.FC<{ f: number }> = ({ f }) => {
  const enter = backOut(prog(f, 555, 568));
  const done = f >= FLIPS[3] + FLIP_DUR;
  return (
    <div
      style={{
        position: 'absolute',
        left: SCREEN.left,
        top: SCREEN.top,
        width: SCREEN.width,
        transform: `translateY(${(1 - enter) * 500}px) scale(${lerp(0.7, 1, enter)}) rotate(${(1 - enter) * -4}deg)`,
        opacity: clamp(enter * 2),
        borderRadius: 34,
        background: '#1c1a1f',
        padding: 18,
        boxShadow: '0 30px 60px rgba(30,10,0,0.55), 0 0 0 4px #4a4550 inset',
      }}
    >
      <div
        style={{
          borderRadius: 20,
          background: 'linear-gradient(180deg,#fff8ee 0%,#ffe6cc 100%)',
          padding: '22px 26px 30px',
          fontFamily: CAPTION_FONT,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', gap: 3 }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ width: 11, height: 26, borderRadius: 3, background: i % 2 ? '#2c2420' : '#f07c3a' }} />
              ))}
            </div>
            <div style={{ fontFamily: DISPLAY_FONT, fontSize: 40, color: '#2b1a12' }}>Scoreveil</div>
          </div>
          <div style={{ display: 'flex', borderRadius: 999, background: '#f1d9c0', padding: 4, fontSize: 24, fontWeight: 600 }}>
            <div style={{ background: '#2c2420', color: '#fff3df', borderRadius: 999, padding: '6px 16px' }}>Classic flip</div>
            <div style={{ color: '#7a5240', padding: '6px 16px' }}>Slot machine</div>
          </div>
        </div>
        <div style={{ fontSize: 38, fontWeight: 600, color: '#5b3a29', margin: '18px 0 18px', textAlign: 'center' }}>
          Your SAT Total Score
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 22 }}>
          {DIGITS.map((d, i) => (
            <FlapTile key={i} f={f} flipAt={FLIPS[i]} digit={d} />
          ))}
        </div>
        <div
          style={{
            marginTop: 18,
            textAlign: 'center',
            fontSize: 32,
            fontWeight: 700,
            color: done ? '#c2551f' : '#9b7a66',
            height: 40,
          }}
        >
          {done ? 'Revealed!' : `Revealing digit ${Math.min(4, FLIPS.filter((x) => f >= x).length + 1)} of 4…`}
        </div>
      </div>
    </div>
  );
};

// ---------- confetti ----------
const CONFETTI_COLORS = ['#ff8a4c', '#ffc94d', '#5ab0a6', '#e9724c', '#9b6fc2', '#fff3df', '#f25f7a'];

/** 2D confetti burst. t = seconds since the burst. */
export const Confetti: React.FC<{ t: number; n?: number; ox?: number; oy?: number }> = ({ t, n = 110, ox = 460, oy = 760 }) => {
  if (t < 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: n }).map((_, i) => {
        const ang = -Math.PI / 2 + (rand(i) - 0.5) * 2.6;
        const sp = 900 + rand(i + 1) * 1300;
        const vx = Math.cos(ang) * sp;
        const vy = Math.sin(ang) * sp;
        const drag = 2.2;
        const k = (1 - Math.exp(-drag * t)) / drag;
        const x = ox + vx * k + Math.sin(t * 6 + i) * 30;
        const y = oy + vy * k + 900 * t * t * 0.55 + 420 * t;
        const rot = (rand(i + 2) * 360 + t * (400 + rand(i + 3) * 500)) % 360;
        const w = 14 + rand(i + 4) * 14;
        const h = 8 + rand(i + 6) * 10;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: w,
              height: h,
              background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              borderRadius: i % 5 === 0 ? '50%' : 2,
              transform: `rotate(${rot}deg) scaleY(${Math.cos(t * 9 + i)})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- end card ----------
export const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const k = f - 810;
  const fadeIn = clamp(k / 8);
  const word = 'Scoreveil';
  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 90% 70% at 45% 40%, #6b3a2c 0%, #3a2019 55%, #1f120e 100%)',
        }}
      />
      {Array.from({ length: 14 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: rand(i + 40) * 1000,
            top: 300 + rand(i + 41) * 1300 - k * (0.5 + rand(i) * 0.8),
            width: 40 + rand(i + 42) * 90,
            height: 40 + rand(i + 42) * 90,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,190,120,0.35), rgba(255,190,120,0))',
          }}
        />
      ))}
      <div style={{ position: 'absolute', left: 50, width: 820, top: 0, height: 1920, textAlign: 'center' }}>
        {/* mini tiles */}
        <div style={{ position: 'absolute', top: 440, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 12 }}>
          {DIGITS.map((d, i) => {
            const a = backOut(prog(k, 4 + i * 3, 12 + i * 3));
            return (
              <div
                key={i}
                style={{
                  width: 70,
                  height: 96,
                  borderRadius: 10,
                  background: 'linear-gradient(180deg,#3a302b 50%,#221b18 50%)',
                  color: '#fff3df',
                  fontFamily: DISPLAY_FONT,
                  fontSize: 70,
                  lineHeight: '96px',
                  transform: `rotateX(${(1 - a) * 90}deg)`,
                  boxShadow: '0 8px 16px rgba(0,0,0,0.4)',
                }}
              >
                {d}
              </div>
            );
          })}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 570,
            left: 0,
            right: 0,
            fontFamily: DISPLAY_FONT,
            fontSize: 168,
            color: '#fff3df',
            textShadow: '0 10px 0 #c2551f, 0 22px 40px rgba(0,0,0,0.45)',
            letterSpacing: 2,
          }}
        >
          {word.split('').map((ch, i) => {
            const a = backOut(prog(k, 8 + i * 1.5, 18 + i * 1.5));
            return (
              <span key={i} style={{ display: 'inline-block', transform: `translateY(${(1 - a) * 60}px) scale(${a})`, opacity: clamp(a * 2) }}>
                {ch}
              </span>
            );
          })}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 800,
            left: 0,
            right: 0,
            fontFamily: CAPTION_FONT,
            fontWeight: 600,
            fontSize: 54,
            color: '#ffd9a8',
            opacity: clamp((k - 22) / 8),
            transform: `translateY(${(1 - easeOut((k - 22) / 10)) * 20}px)`,
          }}
        >
          Reveal your score digit by digit
        </div>
        <div
          style={{
            position: 'absolute',
            top: 880,
            left: 0,
            right: 0,
            fontFamily: CAPTION_FONT,
            fontWeight: 500,
            fontSize: 44,
            color: '#f3b98a',
            opacity: clamp((k - 30) / 8),
          }}
        >
          Classic flip or slot machine
        </div>
        <div
          style={{
            position: 'absolute',
            top: 1000,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: clamp((k - 38) / 6),
          }}
        >
          <div
            style={{
              fontFamily: CAPTION_FONT,
              fontWeight: 700,
              fontSize: 56,
              color: '#ffffff',
              background: 'linear-gradient(180deg,#ff9a52,#e8692c)',
              padding: '18px 54px',
              borderRadius: 999,
              boxShadow: '0 10px 0 #a8441a, 0 20px 30px rgba(0,0,0,0.35)',
              transform: `scale(${(k > 38 ? backOut((k - 38) / 8) : 0) * (1 + 0.03 * Math.sin(k / 4))})`,
            }}
          >
            Link in bio
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Close-up of the laptop inbox with the unopened score email. f = absolute frame. */
export const InboxScreen: React.FC<{ f: number }> = ({ f }) => {
  const enter = backOut(prog(f, 432, 446));
  const pulse = 1 + 0.03 * Math.sin(f / 4);
  const rows: [string, string, boolean][] = [
    ['Score Report', 'Your SAT scores are ready', true],
    ['Mom', 'Dinner at 7?', false],
    ['Coach Reyes', 'Practice moved to Thu', false],
  ];
  return (
    <div
      style={{
        position: 'absolute',
        left: SCREEN.left,
        top: SCREEN.top,
        width: SCREEN.width,
        transform: `translateY(${(1 - enter) * 400}px) scale(${lerp(0.7, 1, enter)}) rotate(${(1 - enter) * 4}deg)`,
        opacity: clamp(enter * 2),
        borderRadius: 34,
        background: '#1c1a1f',
        padding: 18,
        boxShadow: '0 30px 60px rgba(30,10,0,0.55), 0 0 0 4px #4a4550 inset',
        fontFamily: CAPTION_FONT,
      }}
    >
      <div style={{ borderRadius: 20, overflow: 'hidden', background: '#f7f3ee' }}>
        <div style={{ background: '#2f3d5c', color: '#fff', fontSize: 40, fontWeight: 700, padding: '16px 28px' }}>Inbox</div>
        {rows.map(([from, subj, unread], i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              padding: '22px 28px',
              background: unread ? '#fff1d6' : 'transparent',
              borderLeft: unread ? '10px solid #ff8a3d' : '10px solid transparent',
              borderTop: i ? '2px solid rgba(0,0,0,0.07)' : undefined,
              transform: unread ? `scale(${pulse})` : undefined,
              transformOrigin: '50% 50%',
            }}
          >
            <div style={{ width: 22, height: 22, borderRadius: '50%', background: unread ? '#2a7bf6' : 'transparent' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 38, fontWeight: unread ? 700 : 500, color: unread ? '#1d1d1d' : '#8b8b8b' }}>{from}</div>
              <div style={{ fontSize: 32, fontWeight: unread ? 600 : 400, color: unread ? '#333' : '#9b9b9b' }}>{subj}</div>
            </div>
            {unread && (
              <div style={{ fontSize: 26, fontWeight: 700, color: '#fff', background: '#c2551f', borderRadius: 999, padding: '6px 16px' }}>
                Unopened
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
