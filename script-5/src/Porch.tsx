import React from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Char, GRANDPA, TEEN, FRIEND_A, FRIEND_B, FRIEND_C, Pose } from './Char';
import { canvasTexture, clamp, easeInOut, hop, lerp, prog, roundedBox, smooth } from './lib';
import { FLIPS } from './timeline';

type V3 = [number, number, number];

export const Cam: React.FC<{ pos: V3; target: V3; fov?: number }> = ({ pos, target, fov = 38 }) => {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...pos);
  cam.fov = fov;
  cam.near = 0.1;
  cam.far = 200;
  cam.lookAt(...target);
  cam.updateProjectionMatrix();
  return null;
};

const Box: React.FC<{ s: V3; p: V3; c: string; r?: V3; round?: number; map?: THREE.Texture; rough?: number }> = ({
  s,
  p,
  c,
  r = [0, 0, 0],
  round = 0.03,
  map,
  rough = 0.85,
}) => (
  <mesh position={p} rotation={r} geometry={roundedBox(s[0], s[1], s[2], round)} castShadow receiveShadow>
    <meshStandardMaterial color={c} map={map ?? null} roughness={rough} />
  </mesh>
);

const Glow: React.FC<{ s: [number, number]; p: V3; c: string; r?: V3 }> = ({ s, p, c, r = [0, 0, 0] }) => (
  <mesh position={p} rotation={r}>
    <planeGeometry args={s} />
    <meshBasicMaterial color={c} toneMapped={false} />
  </mesh>
);

// ---------- textures ----------
const planks = () =>
  canvasTexture(
    'planks',
    512,
    512,
    (g) => {
      g.fillStyle = '#a8673f';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 8; i++) {
        const shade = ['#ad6c43', '#9e5f39', '#b3744a', '#a4643c'][i % 4];
        g.fillStyle = shade;
        g.fillRect(0, i * 64 + 3, 512, 58);
        g.fillStyle = 'rgba(60,30,15,0.55)';
        g.fillRect(0, i * 64, 512, 4);
        g.fillStyle = 'rgba(60,30,15,0.35)';
        g.fillRect(((i * 197) % 400) + 40, i * 64 + 3, 4, 58);
      }
    },
    [3, 3],
  );

const siding = () =>
  canvasTexture(
    'siding',
    256,
    256,
    (g) => {
      g.fillStyle = '#ecd8b8';
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 8; i++) {
        const grd = g.createLinearGradient(0, i * 32, 0, i * 32 + 32);
        grd.addColorStop(0, '#f3e2c6');
        grd.addColorStop(1, '#dcc4a0');
        g.fillStyle = grd;
        g.fillRect(0, i * 32, 256, 30);
        g.fillStyle = 'rgba(90,60,35,0.45)';
        g.fillRect(0, i * 32 + 29, 256, 3);
      }
    },
    [3, 5],
  );

const laptopScreen = () =>
  canvasTexture('inbox', 1024, 660, (g) => {
    g.fillStyle = '#f7f3ee';
    g.fillRect(0, 0, 1024, 660);
    g.fillStyle = '#2f3d5c';
    g.fillRect(0, 0, 1024, 92);
    g.fillStyle = '#ffffff';
    g.font = 'bold 50px "DejaVu Sans", sans-serif';
    g.fillText('Inbox', 36, 64);
    // unread score email
    g.fillStyle = '#fff1d6';
    g.fillRect(0, 108, 1024, 200);
    g.fillStyle = '#ff8a3d';
    g.fillRect(0, 108, 14, 200);
    g.fillStyle = '#2a7bf6';
    g.beginPath();
    g.arc(62, 170, 16, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1d1d1d';
    g.font = 'bold 46px "DejaVu Sans", sans-serif';
    g.fillText('Score Report', 100, 186);
    g.font = 'bold 40px "DejaVu Sans", sans-serif';
    g.fillStyle = '#333';
    g.fillText('Your SAT scores are ready', 100, 252);
    g.font = '34px "DejaVu Sans", sans-serif';
    g.fillStyle = '#c2551f';
    g.fillText('now', 900, 186);
    // other rows
    const rows = [
      ['Mom', 'Dinner at 7?'],
      ['Coach Reyes', 'Practice moved to Thu'],
    ];
    rows.forEach(([a, b], i) => {
      const y = 340 + i * 150;
      g.fillStyle = 'rgba(0,0,0,0.08)';
      g.fillRect(36, y - 20, 952, 2);
      g.fillStyle = '#8b8b8b';
      g.font = '38px "DejaVu Sans", sans-serif';
      g.fillText(a, 100, y + 40);
      g.font = '32px "DejaVu Sans", sans-serif';
      g.fillText(b, 100, y + 92);
    });
  });

// ---------- set pieces ----------
const RockingChair: React.FC<{ children?: React.ReactNode; rock: number }> = ({ children, rock }) => {
  const wood = '#7a4527';
  return (
    <group rotation={[rock, 0, 0]}>
      {/* rockers */}
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 2.25, 0]} rotation={[0, Math.PI / 2, -Math.PI / 2 - 0.375]}>
          <torusGeometry args={[2.2, 0.06, 8, 40, 0.75]} />
          <meshStandardMaterial color={wood} roughness={0.8} />
        </mesh>
      ))}
      <Box s={[1.3, 0.14, 1.1]} p={[0, 0.55, 0.05]} c={wood} />
      {[
        [-0.55, -0.4],
        [0.55, -0.4],
        [-0.55, 0.5],
        [0.55, 0.5],
      ].map(([x, z], i) => (
        <Box key={i} s={[0.12, 0.5, 0.12]} p={[x, 0.3, z]} c={wood} />
      ))}
      {/* back */}
      <group position={[0, 0.6, -0.5]} rotation={[-0.18, 0, 0]}>
        {[-0.55, 0.55].map((x) => (
          <Box key={x} s={[0.14, 1.9, 0.14]} p={[x, 0.95, 0]} c={wood} />
        ))}
        {[-0.3, -0.1, 0.1, 0.3].map((x) => (
          <Box key={x} s={[0.1, 1.5, 0.08]} p={[x, 0.85, 0]} c="#8a5431" />
        ))}
        <Box s={[1.3, 0.2, 0.16]} p={[0, 1.85, 0]} c={wood} />
      </group>
      {/* arm rests */}
      {[-0.66, 0.66].map((x) => (
        <Box key={x} s={[0.14, 0.1, 1.0]} p={[x, 1.15, 0.05]} c={wood} />
      ))}
      {[-0.66, 0.66].map((x) => (
        <Box key={x + 'p'} s={[0.1, 0.55, 0.1]} p={[x, 0.85, 0.45]} c={wood} />
      ))}
      {/* cushion */}
      <Box s={[1.1, 0.12, 0.95]} p={[0, 0.66, 0.05]} c="#c9a56a" round={0.05} />
      {children}
    </group>
  );
};

const Bench: React.FC = () => (
  <group>
    <Box s={[2.4, 0.14, 0.8]} p={[0, 0.48, 0]} c="#6f4a2e" />
    {[-1.0, 1.0].map((x) => (
      <Box key={x} s={[0.16, 0.48, 0.7]} p={[x, 0.24, 0]} c="#5e3d25" />
    ))}
  </group>
);

const Laptop: React.FC<{ screenOn?: boolean }> = ({ screenOn = true }) => (
  <group>
    <Box s={[1.0, 0.06, 0.66]} p={[0, 0.03, 0]} c="#9aa3ad" rough={0.4} />
    <mesh position={[0, 0.062, -0.02]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.86, 0.4]} />
      <meshStandardMaterial color="#3a3f46" />
    </mesh>
    {/* lid hinged at the far (+z) edge, screen facing the user (-z) */}
    <group position={[0, 0.05, 0.33]} rotation={[0.28, 0, 0]}>
      <Box s={[1.0, 0.68, 0.04]} p={[0, 0.34, 0]} c="#9aa3ad" rough={0.4} />
      <mesh position={[0, 0.35, -0.022]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.92, 0.6]} />
        {screenOn ? (
          <meshBasicMaterial map={laptopScreen()} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#111" />
        )}
      </mesh>
      {/* sticker on the lid back */}
      <mesh position={[0.18, 0.4, 0.022]}>
        <circleGeometry args={[0.09, 20]} />
        <meshStandardMaterial color="#ff8a4c" />
      </mesh>
      <mesh position={[-0.2, 0.25, 0.022]} rotation={[0, 0, 0.3]}>
        <planeGeometry args={[0.16, 0.1]} />
        <meshStandardMaterial color="#5ab0a6" />
      </mesh>
    </group>
  </group>
);

export const PorchSet: React.FC = () => {
  const plank = planks();
  const side = siding();
  return (
    <group>
      {/* yard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#7a8f4a" roughness={1} />
      </mesh>
      {/* deck */}
      <mesh position={[-2, -0.25, 0.75]} receiveShadow castShadow>
        <boxGeometry args={[14, 0.5, 5.6]} />
        <meshStandardMaterial map={plank} color="#ffffff" roughness={0.85} />
      </mesh>
      <Box s={[14, 0.2, 0.12]} p={[-2, -0.3, 3.56]} c="#7a4a2c" />
      {/* steps */}
      <Box s={[2.2, 0.25, 0.6]} p={[2.4, -0.38, 3.8]} c="#9b6140" />
      {/* house wall with door opening at x -1.55..-0.25 */}
      <Box s={[6.45, 6.4, 0.3]} p={[-4.775, 3.2, -2.15]} c="#ffffff" map={side} round={0.01} />
      <Box s={[2.65, 6.4, 0.3]} p={[1.075, 3.2, -2.15]} c="#ffffff" map={side} round={0.01} />
      <Box s={[1.3, 2.6, 0.3]} p={[-0.9, 5.1, -2.15]} c="#ffffff" map={side} round={0.01} />
      {/* door trim */}
      <Box s={[0.16, 3.9, 0.4]} p={[-1.63, 1.95, -2.0]} c="#f7f1e6" />
      <Box s={[0.16, 3.9, 0.4]} p={[-0.17, 1.95, -2.0]} c="#f7f1e6" />
      <Box s={[1.62, 0.18, 0.4]} p={[-0.9, 3.86, -2.0]} c="#f7f1e6" />
      {/* warm interior behind the door */}
      <Glow s={[1.4, 3.8]} p={[-0.9, 1.9, -3.6]} c="#ffcf8f" />
      <mesh position={[-0.9, 0, -2.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 1.5]} />
        <meshStandardMaterial color="#c98d55" emissive="#7a4a22" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[-1.6, 1.9, -2.9]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.5, 3.8]} />
        <meshStandardMaterial color="#e9b27a" emissive="#a0602a" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[-0.2, 1.9, -2.9]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.5, 3.8]} />
        <meshStandardMaterial color="#e9b27a" emissive="#a0602a" emissiveIntensity={0.5} />
      </mesh>
      {/* open screen door */}
      <Box s={[0.08, 3.6, 1.2]} p={[-1.62, 1.82, -1.35]} c="#6d8f8a" />
      {/* window */}
      <Box s={[1.7, 1.6, 0.2]} p={[-3.9, 2.4, -1.98]} c="#f7f1e6" />
      <Glow s={[1.4, 1.3]} p={[-3.9, 2.4, -1.87]} c="#ffd79a" />
      <Box s={[0.08, 1.3, 0.06]} p={[-3.9, 2.4, -1.84]} c="#f7f1e6" />
      <Box s={[1.4, 0.08, 0.06]} p={[-3.9, 2.4, -1.84]} c="#f7f1e6" />
      {/* corner trim */}
      <Box s={[0.22, 6.4, 0.34]} p={[2.4, 3.2, -2.1]} c="#f7f1e6" />
      {/* porch light */}
      <Box s={[0.3, 0.45, 0.25]} p={[0.1, 3.3, -1.88]} c="#3a2a20" />
      <Glow s={[0.2, 0.3]} p={[0.1, 3.3, -1.75]} c="#ffe2a8" />
      <pointLight position={[0.1, 3.2, -1.3]} color="#ffbf73" intensity={6} distance={7} decay={1.6} />
      {/* porch roof + post + rail */}
      <Box s={[14, 0.35, 0.4]} p={[-2, 6.0, 3.3]} c="#f1e6d4" />
      <Box s={[14, 0.12, 5.8]} p={[-2, 6.25, 0.6]} c="#8c5a3c" />
      <Box s={[0.32, 6.0, 0.32]} p={[3.4, 3.0, 3.3]} c="#f1e6d4" />
      {[-1.6, -0.4, 0.8, 2.0].map((z) => (
        <Box key={z} s={[0.12, 1.1, 0.12]} p={[3.4, 0.55, z]} c="#f1e6d4" />
      ))}
      <Box s={[0.18, 0.12, 5.4]} p={[3.4, 1.12, 0.6]} c="#f1e6d4" />
      {/* plants */}
      <Box s={[0.7, 0.7, 0.7]} p={[-5.6, 0.35, -1.4]} c="#b8603a" />
      <Box s={[0.9, 0.8, 0.9]} p={[-5.6, 1.1, -1.4]} c="#4f7d3a" round={0.15} />
      <Box s={[0.6, 0.55, 0.6]} p={[2.0, 0.28, -1.5]} c="#c46d45" />
      <Box s={[0.8, 0.7, 0.8]} p={[2.0, 0.9, -1.5]} c="#5c8a43" round={0.15} />
    </group>
  );
};

export const SunsetLights: React.FC = () => (
  <>
    <hemisphereLight args={['#ffd3a8', '#6b4a3a', 1.25]} />
    <ambientLight intensity={0.25} color="#ffe1c4" />
    <directionalLight
      position={[9, 6, 8]}
      intensity={2.6}
      color="#ffb36b"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-9}
      shadow-camera-right={9}
      shadow-camera-top={9}
      shadow-camera-bottom={-9}
      shadow-camera-near={1}
      shadow-camera-far={40}
      shadow-bias={-0.0004}
      shadow-normalBias={0.03}
    />
    <directionalLight position={[-6, 4, 6]} intensity={0.5} color="#c9a8ff" />
  </>
);

// ---------- positions ----------
export const CHAIR: V3 = [-2.7, 0, 0.4];
export const BENCH: V3 = [0.9, 0, 0.7];
const SIT_Y = -0.2; // character root y when seated on 0.55 seats

export type Shot = 'wide' | 'gramps' | 'laptop' | 'arrive' | 'react' | 'doorway' | 'freeze';

const cams: Record<Shot, (f: number) => { pos: V3; target: V3; fov?: number }> = {
  wide: (f) => {
    const p = smooth(f / 120);
    return { pos: [lerp(-0.2, -0.6, p), lerp(3.4, 3.2, p), lerp(15.5, 13.5, p)], target: [-0.7, 3.35, 0] };
  },
  gramps: (f) => {
    const p = smooth((f - 120) / 130);
    return { pos: [lerp(-1.3, -1.5, p), 3.5, lerp(11.2, 10.2, p)], target: [-2.2, 3.75, 0] };
  },
  laptop: (f) => {
    const p = smooth((f - 420) / 90);
    return { pos: [lerp(1.6, 1.3, p), 2.4, lerp(7.8, 7.0, p)], target: [0.9, 3.0, 0.7] };
  },
  arrive: () => ({ pos: [0.2, 3.1, 13.0], target: [0.2, 3.0, 0] }),
  react: (f) => {
    const p = smooth((f - 555) / 140);
    return { pos: [0.35, 2.6, lerp(12.2, 11.4, p)], target: [0.35, 4.55, 0] };
  },
  doorway: (f) => {
    const p = smooth((f - 696) / 24);
    return { pos: [-0.7, 3.2, lerp(3.6, 3.1, p)], target: [-0.95, 3.25, -2.45], fov: 36 };
  },
  freeze: () => ({ pos: [0.3, 2.6, 12.4], target: [0.3, 3.55, 0] }),
};

/** Everyone on the porch, posed for absolute frame f. */
export const PorchCast: React.FC<{ f: number; soloGrandpa?: boolean }> = ({ f, soloGrandpa = false }) => {
  const t = f / 30;
  const breathe = Math.sin(t * 2.4) * 0.015;
  const items: React.ReactNode[] = [];

  // ----- grandpa -----
  if (f < 420) {
    const thinking = prog(f, 128, 140) * (1 - prog(f, 236, 250));
    const rockAmp = 0.07 * (1 - thinking * 0.7);
    const rock = Math.sin(t * 2.2) * rockAmp;
    const gp: Pose = {
      sit: true,
      armLx: -0.55,
      armRx: lerp(-0.55, -1.75, thinking),
      armR: lerp(0.08, -0.35, thinking),
      armL: 0.12,
      headYaw: lerp(0.35, 0.05, thinking),
      headRoll: thinking * 0.12,
      headPitch: -thinking * 0.12,
      eyes: thinking > 0.5 ? 'squint' : 'dot',
      mouth: thinking > 0.5 ? (Math.floor(f / 10) % 2 ? 'flat' : 'smirk') : 'smile',
      squash: breathe,
    };
    items.push(
      <group key="chair" position={CHAIR} rotation={[0, 0.35, 0]}>
        <RockingChair rock={rock}>
          <Char look={GRANDPA} pose={gp} position={[0, SIT_Y + 0.12, 0.08]} />
        </RockingChair>
      </group>,
    );
  } else {
    items.push(
      <group key="chair" position={CHAIR} rotation={[0, 0.35, 0]}>
        <RockingChair rock={Math.sin(t * 2.2) * 0.03 * (1 - prog(f, 420, 470))} />
      </group>,
    );
    if (f >= 640) {
      // grandpa leans in the doorway, then grins at the reveal
      const inP = easeInOut(prog(f, 640, 662));
      const grin = f >= FLIPS[3] + 3;
      const chuckle = grin ? Math.abs(Math.sin((f - FLIPS[3]) / 3.2)) * 0.05 : 0;
      items.push(
        <Char
          key="gpdoor"
          look={GRANDPA}
          position={[lerp(-2.2, -0.95, inP), 0, -2.45]}
          rotY={-0.3}
          pose={{
            armR: grin ? 0.4 : 0.1,
            armRx: grin ? -1.4 : -0.9,
            armLx: -0.2,
            mug: true,
            eyes: grin ? 'happy' : 'dot',
            mouth: grin ? 'grin' : 'smile',
            headRoll: grin ? Math.sin(f / 4) * 0.06 : 0,
            y: chuckle,
            squash: breathe,
          }}
        />,
      );
    }
  }

  if (soloGrandpa) return <>{items}</>;

  // ----- teen -----
  const hasLaptop = f >= 420;
  const lastFlip = FLIPS[3];
  const flipBounce = FLIPS.reduce((acc, ff, i) => acc + hop(f, ff + 2, 10, 0.12 + i * 0.04), 0);
  const party = f >= lastFlip + 2;
  const teenPose: Pose = hasLaptop
    ? {
        sit: true,
        armLx: party ? -0.2 : -0.95,
        armRx: party ? -0.2 : -0.95,
        armL: party ? 2.5 : 0.15,
        armR: party ? 2.5 : 0.15,
        headPitch: f < 555 ? 0.32 : party ? -0.1 : 0.18,
        eyes: party ? 'happy' : f >= 555 ? 'wide' : 'dot',
        mouth: party ? 'grin' : f >= 555 ? 'o' : 'flat',
        y: flipBounce + (party ? hop((f - lastFlip) % 14, 0, 14, 0.18) : 0),
        squash: breathe,
      }
    : {
        sit: true,
        armLx: -0.5,
        armRx: -0.5,
        headYaw: -0.45,
        headPitch: 0.05,
        eyes: Math.floor(f / 50) % 6 === 5 && f % 50 < 4 ? 'closed' : 'dot',
        mouth: 'smile',
        squash: breathe,
      };
  if (f >= 510 && f < 555) {
    // friends just arrived: teen looks up
    teenPose.headPitch = lerp(0.32, -0.05, prog(f, 512, 524));
    teenPose.mouth = 'smile';
    teenPose.eyes = 'dot';
  }
  items.push(
    <group key="bench" position={BENCH}>
      <Bench />
      <Char look={TEEN} pose={teenPose} position={[0, SIT_Y + 0.05, 0]} />
      {hasLaptop && (
        <group position={[0, 1.0 + (teenPose.y ?? 0), 0.42]}>
          <Laptop />
        </group>
      )}
    </group>,
  );

  // ----- friends -----
  if (f >= 510) {
    const friend = (key: string, look: typeof FRIEND_A, home: V3, from: V3, delay: number, rotY: number, seed: number) => {
      const a = prog(f, 510 + delay, 530 + delay);
      const pos: V3 = [lerp(from[0], home[0], easeInOut(a)), 0, lerp(from[2], home[2], easeInOut(a))];
      const walkHop = a > 0 && a < 1 ? hop((f - 510 - delay) % 7, 0, 7, 0.22) : 0;
      let y = walkHop;
      let armUp = 0.1;
      let lean = 0;
      let eyes: Pose['eyes'] = 'dot';
      let mouth: Pose['mouth'] = 'smile';
      if (f >= 555) {
        lean = 0.22;
        eyes = 'wide';
        mouth = 'o';
        armUp = 0.25;
        FLIPS.forEach((ff, i) => {
          const h = hop(f, ff + 2 + seed, 12, 0.35 + i * 0.12);
          if (h > 0) {
            y = Math.max(y, h);
            armUp = Math.max(armUp, 2.4);
            mouth = 'grin';
            eyes = 'happy';
          }
          if (f >= ff + 2 && f < ff + 22) mouth = 'grin';
        });
        if (f >= lastFlip + 2) {
          y = hop((f - lastFlip - 2 - seed + 140) % 15, 0, 15, 0.75);
          armUp = 2.7;
          mouth = 'grin';
          eyes = 'happy';
          lean = 0;
        }
      }
      return (
        <Char
          key={key}
          look={look}
          position={pos}
          rotY={rotY}
          pose={{
            y,
            lean,
            armL: armUp,
            armR: armUp,
            armLx: f >= 555 && armUp < 1 ? -0.6 : 0,
            armRx: f >= 555 && armUp < 1 ? -0.6 : 0,
            legL: walkHop > 0 ? 0.4 : y > 0.2 ? 0.3 : 0,
            legR: walkHop > 0 ? -0.4 : y > 0.2 ? -0.2 : 0,
            eyes,
            mouth,
            squash: breathe + (y === 0 && f > 555 ? 0 : 0),
          }}
        />
      );
    };
    items.push(friend('a', FRIEND_A, [-0.1, 0, -0.25], [-5.5, 0, 0.5], 0, 0.25, 0));
    items.push(friend('b', FRIEND_B, [1.9, 0, -0.35], [6.5, 0, 0.2], 5, -0.25, 1));
    items.push(friend('c', FRIEND_C, [2.25, 0, 1.25], [7.5, 0, 2.0], 9, -0.45, 2));
  }

  return <>{items}</>;
};

export const PorchScene: React.FC<{ f: number; shot: Shot; poseFrame?: number }> = ({ f, shot, poseFrame }) => {
  const cam = cams[shot](f);
  return (
    <>
      <Cam pos={cam.pos} target={cam.target} fov={cam.fov} />
      <SunsetLights />
      <PorchSet />
      <PorchCast f={poseFrame ?? f} soloGrandpa={shot === 'doorway'} />
    </>
  );
};

export { clamp };
