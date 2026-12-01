import React from 'react';
import { roundedBox } from './lib';

export type Look = {
  skin: string;
  hair?: string;
  hairStyle?: 'gramps' | 'short' | 'part' | 'cap' | 'pony' | 'beanie' | 'curly' | 'none';
  hat?: string;
  hatBand?: string;
  top: string;
  topStyle?: 'cardigan' | 'hoodie' | 'tee' | 'vest';
  accent?: string;
  pants: string;
  shoes?: string;
  glasses?: boolean;
  mustache?: boolean;
  brows?: string;
};

export type Pose = {
  armL?: number; // sideways raise, 0 = down
  armR?: number;
  armLx?: number; // forward raise, negative = forward
  armRx?: number;
  legL?: number;
  legR?: number;
  sit?: boolean;
  lean?: number; // torso lean forward
  headYaw?: number;
  headPitch?: number;
  headRoll?: number;
  eyes?: 'dot' | 'squint' | 'happy' | 'wide' | 'closed';
  mouth?: 'smile' | 'grin' | 'flat' | 'o' | 'open' | 'smirk';
  squash?: number;
  y?: number; // extra vertical offset (jumps)
  mug?: boolean;
};

type V3 = [number, number, number];

const Box: React.FC<{ s: V3; p?: V3; r?: V3; c: string; round?: number; rough?: number; shadow?: boolean }> = ({
  s,
  p = [0, 0, 0],
  r = [0, 0, 0],
  c,
  round = 0.04,
  rough = 0.72,
  shadow = true,
}) => (
  <mesh position={p} rotation={r} geometry={roundedBox(s[0], s[1], s[2], round)} castShadow={shadow} receiveShadow>
    <meshStandardMaterial color={c} roughness={rough} />
  </mesh>
);

const Flat: React.FC<{ p: V3; r?: number; c: string; children: React.ReactNode }> = ({ p, r = 0, c, children }) => (
  <mesh position={p} rotation={[0, 0, r]}>
    {children}
    <meshBasicMaterial color={c} toneMapped={false} />
  </mesh>
);

const INK = '#22160f';

const Eye: React.FC<{ x: number; kind: NonNullable<Pose['eyes']>; side: number }> = ({ x, kind, side }) => {
  const z = 0.512;
  if (kind === 'squint')
    return (
      <Flat p={[x, 0.07, z]} r={side * 0.18} c={INK}>
        <planeGeometry args={[0.2, 0.045]} />
      </Flat>
    );
  if (kind === 'closed')
    return (
      <Flat p={[x, 0.05, z]} c={INK}>
        <planeGeometry args={[0.18, 0.04]} />
      </Flat>
    );
  if (kind === 'happy')
    return (
      <Flat p={[x, 0.02, z]} c={INK}>
        <torusGeometry args={[0.075, 0.02, 6, 16, Math.PI]} />
      </Flat>
    );
  const r = kind === 'wide' ? 0.1 : 0.078;
  return (
    <group>
      <Flat p={[x, 0.06, z]} c={INK}>
        <circleGeometry args={[r, 24]} />
      </Flat>
      <Flat p={[x + 0.028, 0.09, z + 0.002]} c="#ffffff">
        <circleGeometry args={[r * 0.3, 12]} />
      </Flat>
    </group>
  );
};

const Mouth: React.FC<{ kind: NonNullable<Pose['mouth']>; y: number }> = ({ kind, y }) => {
  const z = 0.512;
  switch (kind) {
    case 'smile':
      return (
        <Flat p={[0, y + 0.06, z]} r={Math.PI} c={INK}>
          <torusGeometry args={[0.13, 0.024, 6, 20, Math.PI]} />
        </Flat>
      );
    case 'smirk':
      return (
        <Flat p={[0.03, y + 0.04, z]} r={Math.PI + 0.25} c={INK}>
          <torusGeometry args={[0.1, 0.022, 6, 16, Math.PI * 0.8]} />
        </Flat>
      );
    case 'flat':
      return (
        <Flat p={[0, y, z]} c={INK}>
          <planeGeometry args={[0.2, 0.04]} />
        </Flat>
      );
    case 'o':
      return (
        <Flat p={[0, y - 0.01, z]} c="#5a1d1d">
          <circleGeometry args={[0.065, 20]} />
        </Flat>
      );
    case 'open':
      return (
        <group>
          <Flat p={[0, y - 0.02, z]} c="#5a1d1d">
            <circleGeometry args={[0.1, 24]} />
          </Flat>
          <Flat p={[0, y - 0.07, z + 0.002]} c="#e2737a">
            <circleGeometry args={[0.045, 16]} />
          </Flat>
        </group>
      );
    case 'grin':
    default:
      return (
        <group>
          <Flat p={[0, y + 0.06, z]} c="#5a1d1d">
            <circleGeometry args={[0.19, 28, Math.PI, Math.PI]} />
          </Flat>
          <Flat p={[0, y + 0.035, z + 0.002]} c="#ffffff">
            <planeGeometry args={[0.28, 0.045]} />
          </Flat>
          <Flat p={[0, y - 0.07, z + 0.002]} c="#e2737a">
            <circleGeometry args={[0.06, 16, Math.PI, Math.PI]} />
          </Flat>
        </group>
      );
  }
};

const Hair: React.FC<{ look: Look }> = ({ look }) => {
  const h = look.hair ?? '#2b1d16';
  switch (look.hairStyle) {
    case 'gramps':
      return (
        <group>
          <Box s={[1.06, 0.14, 0.9]} p={[0, 1.0, -0.08]} c={h} />
          <Box s={[0.12, 0.42, 0.62]} p={[0.53, 0.62, -0.17]} c={h} />
          <Box s={[0.12, 0.42, 0.62]} p={[-0.53, 0.62, -0.17]} c={h} />
          <Box s={[1.06, 0.62, 0.12]} p={[0, 0.66, -0.52]} c={h} />
          <Box s={[0.18, 0.16, 0.1]} p={[0.47, 0.95, 0.38]} r={[0, 0, 0.4]} c={h} />
          <Box s={[0.18, 0.16, 0.1]} p={[-0.47, 0.95, 0.38]} r={[0, 0, -0.4]} c={h} />
        </group>
      );
    case 'short':
    case 'part':
      return (
        <group>
          <Box s={[1.08, 0.24, 1.08]} p={[0, 1.0, 0]} c={h} />
          <Box s={[1.08, 0.2, 0.14]} p={[0, 0.86, 0.48]} c={h} />
          <Box s={[1.08, 0.6, 0.14]} p={[0, 0.66, -0.5]} c={h} />
          <Box s={[0.1, 0.34, 0.9]} p={[0.52, 0.76, -0.04]} c={h} />
          <Box s={[0.1, 0.34, 0.9]} p={[-0.52, 0.76, -0.04]} c={h} />
          {look.hairStyle === 'part' && <Box s={[0.5, 0.16, 0.5]} p={[0.22, 1.16, 0.2]} r={[0, 0, -0.25]} c={h} />}
        </group>
      );
    case 'cap':
      return (
        <group>
          <Box s={[1.08, 0.5, 0.14]} p={[0, 0.66, -0.5]} c={h} />
          <Box s={[1.1, 0.32, 1.1]} p={[0, 1.02, 0]} c={look.hat ?? '#2f5d8a'} />
          <Box s={[0.98, 0.07, 0.5]} p={[0, 0.88, 0.7]} c={look.hat ?? '#2f5d8a'} />
          <Box s={[0.18, 0.1, 0.18]} p={[0, 1.22, 0]} c={look.hatBand ?? '#f4e3c8'} />
        </group>
      );
    case 'pony':
      return (
        <group>
          <Box s={[1.08, 0.24, 1.08]} p={[0, 1.0, 0]} c={h} />
          <Box s={[1.08, 0.24, 0.16]} p={[0.0, 0.86, 0.48]} c={h} />
          <Box s={[1.08, 0.66, 0.14]} p={[0, 0.62, -0.5]} c={h} />
          <Box s={[0.12, 0.6, 0.9]} p={[0.53, 0.66, -0.04]} c={h} />
          <Box s={[0.12, 0.6, 0.9]} p={[-0.53, 0.66, -0.04]} c={h} />
          <Box s={[0.3, 0.62, 0.3]} p={[0, 0.5, -0.72]} r={[0.35, 0, 0]} c={h} />
          <Box s={[0.34, 0.1, 0.34]} p={[0, 0.82, -0.62]} r={[0.35, 0, 0]} c={look.hatBand ?? '#ff8fb1'} />
        </group>
      );
    case 'beanie':
      return (
        <group>
          <Box s={[1.12, 0.44, 1.12]} p={[0, 1.0, 0]} c={look.hat ?? '#d9a441'} round={0.08} />
          <Box s={[1.15, 0.16, 1.15]} p={[0, 0.8, 0]} c={look.hatBand ?? '#b9822b'} />
          <mesh position={[0, 1.3, 0]} castShadow>
            <sphereGeometry args={[0.15, 16, 12]} />
            <meshStandardMaterial color={look.hatBand ?? '#b9822b'} roughness={0.9} />
          </mesh>
        </group>
      );
    case 'curly':
      return (
        <group>
          <Box s={[1.1, 0.28, 1.1]} p={[0, 1.02, 0]} c={h} round={0.1} />
          <Box s={[1.1, 0.7, 0.16]} p={[0, 0.62, -0.5]} c={h} round={0.08} />
          {[
            [-0.32, 1.18, 0.25],
            [0.1, 1.2, 0.3],
            [0.38, 1.16, 0.0],
            [-0.3, 1.18, -0.25],
            [0.15, 1.2, -0.3],
          ].map((p, i) => (
            <Box key={i} s={[0.34, 0.26, 0.34]} p={p as V3} c={h} round={0.1} />
          ))}
        </group>
      );
    default:
      return null;
  }
};

/** Blocky toy character. Feet at y=0 when standing; hips at y=1. */
export const Char: React.FC<{ look: Look; pose?: Pose; position?: V3; rotY?: number; scale?: number }> = ({
  look,
  pose = {},
  position = [0, 0, 0],
  rotY = 0,
  scale = 1,
}) => {
  const {
    armL = 0.08,
    armR = 0.08,
    armLx = 0,
    armRx = 0,
    legL = 0,
    legR = 0,
    sit = false,
    lean = 0,
    headYaw = 0,
    headPitch = 0,
    headRoll = 0,
    eyes = 'dot',
    mouth = 'smile',
    squash = 0,
    y = 0,
    mug = false,
  } = pose;
  const shoes = look.shoes ?? '#3a2a22';
  const style = look.topStyle ?? 'tee';
  const accent = look.accent ?? '#ffffff';
  const sq: V3 = [1 + squash * 0.08, 1 - squash * 0.12, 1 + squash * 0.08];
  const mouthY = look.mustache ? -0.27 : -0.2;
  const brow = look.brows ?? look.hair ?? INK;
  const browY = eyes === 'squint' ? 0.2 : eyes === 'wide' ? 0.3 : 0.26;

  const leg = (x: number, rot: number) => (
    <group position={[x, 1, 0]} rotation={[sit ? -Math.PI / 2 : rot, 0, 0]}>
      <Box s={[0.46, 0.54, 0.5]} p={[0, -0.25, 0]} c={look.pants} />
      <group position={[0, -0.5, 0]} rotation={[sit ? Math.PI / 2 : Math.max(0, -rot) * 0.6, 0, 0]}>
        <Box s={[0.46, 0.4, 0.5]} p={[0, -0.18, 0]} c={look.pants} />
        <Box s={[0.5, 0.16, 0.62]} p={[0, -0.42, 0.05]} c={shoes} />
      </group>
    </group>
  );

  const arm = (side: 1 | -1, raise: number, fwd: number, withMug = false) => (
    <group position={[side * 0.66, 1.98, 0]} rotation={[fwd, 0, side * raise]}>
      <Box s={[0.34, 0.74, 0.4]} p={[0, -0.34, 0]} c={look.top} />
      <Box s={[0.3, 0.26, 0.34]} p={[0, -0.84, 0]} c={look.skin} />
      {withMug && (
        <group position={[0, -0.95, 0.22]} rotation={[-fwd, 0, -side * raise]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.15, 0.14, 0.3, 20]} />
            <meshStandardMaterial color="#c8553d" roughness={0.5} />
          </mesh>
          <mesh position={[side * 0.17, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.08, 0.025, 8, 16]} />
            <meshStandardMaterial color="#c8553d" roughness={0.5} />
          </mesh>
        </group>
      )}
    </group>
  );

  return (
    <group position={[position[0], position[1] + y, position[2]]} rotation={[0, rotY, 0]} scale={scale}>
      <group scale={sq}>
        {leg(-0.25, legL)}
        {leg(0.25, legR)}
        {/* upper body pivots at the hips */}
        <group position={[0, 1, 0]} rotation={[lean, 0, 0]}>
          <group position={[0, -1, 0]}>
            <Box s={[1.04, 0.1, 0.58]} p={[0, 1.04, 0]} c="#3b2a20" />
            <Box s={[1.0, 1.1, 0.56]} p={[0, 1.6, 0]} c={look.top} round={0.07} />
            {style === 'cardigan' && (
              <group>
                <Box s={[0.34, 0.3, 0.02]} p={[0, 2.0, 0.285]} r={[0, 0, Math.PI / 4]} c="#f2eadc" shadow={false} />
                <Box s={[0.14, 1.02, 0.03]} p={[0, 1.58, 0.29]} c={accent} shadow={false} />
                {[1.86, 1.6, 1.34].map((yy) => (
                  <Box key={yy} s={[0.08, 0.08, 0.03]} p={[0, yy, 0.31]} c="#f0d7a8" round={0.03} shadow={false} />
                ))}
                <Box s={[0.26, 0.18, 0.03]} p={[0.28, 1.3, 0.29]} c={accent} shadow={false} />
              </group>
            )}
            {style === 'hoodie' && (
              <group>
                <Box s={[0.62, 0.3, 0.03]} p={[0, 1.3, 0.29]} c={accent} shadow={false} />
                <Box s={[0.05, 0.26, 0.03]} p={[-0.13, 1.9, 0.3]} c="#f4efe6" shadow={false} />
                <Box s={[0.05, 0.26, 0.03]} p={[0.13, 1.9, 0.3]} c="#f4efe6" shadow={false} />
                <Box s={[1.14, 0.7, 0.34]} p={[0, 2.32, -0.55]} r={[-0.15, 0, 0]} c={look.top} round={0.12} />
              </group>
            )}
            {style === 'tee' && (
              <group>
                <Box s={[0.36, 0.1, 0.03]} p={[0, 2.08, 0.285]} c={accent} shadow={false} />
                <Box s={[0.3, 0.3, 0.03]} p={[0, 1.62, 0.29]} r={[0, 0, Math.PI / 4]} c={accent} shadow={false} />
              </group>
            )}
            {style === 'vest' && (
              <group>
                <Box s={[0.36, 0.9, 0.03]} p={[-0.3, 1.55, 0.29]} c={accent} shadow={false} />
                <Box s={[0.36, 0.9, 0.03]} p={[0.3, 1.55, 0.29]} c={accent} shadow={false} />
              </group>
            )}
            {arm(-1, armL, armLx)}
            {arm(1, armR, armRx, mug)}
            {/* head */}
            <group position={[0, 2.16, 0]} rotation={[headPitch, headYaw, headRoll]}>
              <Box s={[0.32, 0.12, 0.32]} p={[0, 0.0, 0]} c={look.skin} />
              <group position={[0, 0.06, 0]}>
                <Box s={[1.0, 1.0, 1.0]} p={[0, 0.5, 0]} c={look.skin} round={0.12} rough={0.6} />
                <group position={[0, 0.5, 0]}>
                  <Eye x={-0.21} kind={eyes} side={-1} />
                  <Eye x={0.21} kind={eyes} side={1} />
                  {eyes !== 'happy' && (
                    <>
                      <Flat p={[-0.21, browY, 0.512]} r={eyes === 'squint' ? -0.25 : 0.08} c={brow}>
                        <planeGeometry args={[0.22, look.hairStyle === 'gramps' ? 0.08 : 0.05]} />
                      </Flat>
                      <Flat p={[0.21, browY, 0.512]} r={eyes === 'squint' ? 0.25 : -0.08} c={brow}>
                        <planeGeometry args={[0.22, look.hairStyle === 'gramps' ? 0.08 : 0.05]} />
                      </Flat>
                    </>
                  )}
                  <Flat p={[-0.33, -0.12, 0.511]} c="#f08a7a">
                    <circleGeometry args={[0.07, 16]} />
                  </Flat>
                  <Flat p={[0.33, -0.12, 0.511]} c="#f08a7a">
                    <circleGeometry args={[0.07, 16]} />
                  </Flat>
                  <Mouth kind={mouth} y={mouthY} />
                  {look.mustache && <Box s={[0.42, 0.1, 0.06]} p={[0, -0.14, 0.53]} c={look.hair ?? '#ccc'} round={0.03} />}
                  {look.glasses && (
                    <group position={[0, 0.06, 0.53]}>
                      {[-0.21, 0.21].map((x) => (
                        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 4]}>
                          <ringGeometry args={[0.13, 0.16, 4, 1]} />
                          <meshBasicMaterial color="#3a2a20" toneMapped={false} />
                        </mesh>
                      ))}
                      <mesh position={[0, 0.02, 0]}>
                        <planeGeometry args={[0.14, 0.03]} />
                        <meshBasicMaterial color="#3a2a20" toneMapped={false} />
                      </mesh>
                    </group>
                  )}
                </group>
                <group position={[0, 0, 0]}>
                  <Hair look={look} />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------- cast ----------
export const GRANDPA: Look = {
  skin: '#e9b58f',
  hair: '#cfcac4',
  hairStyle: 'gramps',
  top: '#9a4b3a',
  topStyle: 'cardigan',
  accent: '#7c3a2c',
  pants: '#6b5b4b',
  shoes: '#3a2a22',
  glasses: true,
  mustache: true,
};
export const YOUNG_GRANDPA: Look = {
  skin: '#e9b58f',
  hair: '#4a3426',
  hairStyle: 'part',
  top: '#f1e6d0',
  topStyle: 'vest',
  accent: '#b5763a',
  pants: '#5b4a3a',
  brows: '#4a3426',
};
export const TEEN: Look = {
  skin: '#c98e64',
  hair: '#2b1d16',
  hairStyle: 'short',
  top: '#3f8f89',
  topStyle: 'hoodie',
  accent: '#357872',
  pants: '#3b4a6b',
  shoes: '#f2ede4',
};
export const FRIEND_A: Look = {
  skin: '#8d5a3b',
  hair: '#1f1410',
  hairStyle: 'cap',
  hat: '#2f5d8a',
  top: '#e9724c',
  topStyle: 'tee',
  accent: '#fbe3c5',
  pants: '#4a4f5a',
  shoes: '#d9d2c5',
};
export const FRIEND_B: Look = {
  skin: '#f1c6a6',
  hair: '#7a3e1d',
  hairStyle: 'pony',
  hatBand: '#ffd36b',
  top: '#9b6fc2',
  topStyle: 'tee',
  accent: '#e8d8f7',
  pants: '#2d2d3a',
  shoes: '#c94f6d',
};
export const FRIEND_C: Look = {
  skin: '#5e3a26',
  hair: '#1a110c',
  hairStyle: 'beanie',
  hat: '#e0a83e',
  hatBand: '#b9822b',
  top: '#5aa469',
  topStyle: 'hoodie',
  accent: '#4b8d59',
  pants: '#4a3b2e',
  shoes: '#2a2a2a',
};
export const RETRO_A: Look = {
  skin: '#a86b48',
  hair: '#1f1410',
  hairStyle: 'curly',
  top: '#c9643b',
  topStyle: 'tee',
  accent: '#f2d4a0',
  pants: '#4e3d2c',
};
export const RETRO_B: Look = {
  skin: '#f0c9a8',
  hair: '#a8652d',
  hairStyle: 'pony',
  hatBand: '#d24f4f',
  top: '#4f7a8c',
  topStyle: 'tee',
  accent: '#f6e7c8',
  pants: '#3b3226',
};
export const RETRO_C: Look = {
  skin: '#d7a17b',
  hair: '#2e2018',
  hairStyle: 'short',
  top: '#7c8b3c',
  topStyle: 'vest',
  accent: '#55602a',
  pants: '#4a3a2c',
};
