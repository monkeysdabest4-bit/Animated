import React from 'react';
import * as THREE from 'three';

const PENNANT = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(2.0, -0.35);
  s.lineTo(0, -0.7);
  s.closePath();
  return s;
})();
import { Cam } from './Porch';
import { Char, RETRO_A, RETRO_B, RETRO_C, YOUNG_GRANDPA } from './Char';
import { canvasTexture, lerp, roundedBox, smooth } from './lib';

type V3 = [number, number, number];

const Box: React.FC<{ s: V3; p: V3; c: string; r?: V3; round?: number; map?: any }> = ({ s, p, c, r = [0, 0, 0], round = 0.03, map }) => (
  <mesh position={p} rotation={r} geometry={roundedBox(s[0], s[1], s[2], round)} castShadow receiveShadow>
    <meshStandardMaterial color={c} map={map ?? null} roughness={0.85} />
  </mesh>
);

const paneling = () =>
  canvasTexture(
    'panel',
    256,
    256,
    (g) => {
      for (let i = 0; i < 8; i++) {
        g.fillStyle = ['#8a5a36', '#7f5231', '#94623b', '#84552f'][i % 4];
        g.fillRect(i * 32, 0, 32, 256);
        g.fillStyle = 'rgba(40,20,8,0.5)';
        g.fillRect(i * 32, 0, 3, 256);
      }
    },
    [4, 1],
  );

const crtScreen = (blink: boolean) =>
  canvasTexture('crt' + (blink ? 1 : 0), 512, 400, (g) => {
    g.fillStyle = '#0d1f12';
    g.fillRect(0, 0, 512, 400);
    g.fillStyle = '#7dff9a';
    g.font = 'bold 40px "DejaVu Sans Mono", monospace';
    g.fillText('SCORE REPORT', 40, 80);
    g.font = '30px "DejaVu Sans Mono", monospace';
    g.fillText('STUDENT ....... OK', 40, 150);
    g.fillText('LOADING TOTAL', 40, 210);
    g.fillText('. . . . . .', 40, 260);
    if (blink) g.fillRect(40, 300, 26, 40);
  });

export const FlashbackScene: React.FC<{ f: number }> = ({ f }) => {
  // f is absolute; the flashback runs 225..426
  const p = smooth((f - 225) / 200);
  const lean = smooth((f - 300) / 110) * 0.28; // "the second before": everyone leans in
  const blink = Math.floor(f / 8) % 2 === 0;
  const wall = paneling();
  return (
    <>
      <Cam pos={[lerp(1.5, 1.0, p), lerp(3.3, 3.1, p), lerp(13.0, 11.6, p)]} target={[0.3, 3.5, 0]} fov={38} />
      <hemisphereLight args={['#ffe2b8', '#5a3a28', 1.0]} />
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[4, 7, 6]}
        intensity={1.6}
        color="#ffd29a"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
      />
      {/* monitor glow on faces */}
      <pointLight position={[-0.6, 2.4, 1.2]} color="#b8ffcc" intensity={8} distance={5} decay={1.5} />
      {/* room */}
      <mesh position={[0, 3.5, -2]} receiveShadow>
        <planeGeometry args={[16, 9]} />
        <meshStandardMaterial map={wall} roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#9a6b4a" roughness={1} />
      </mesh>
      {/* pennant + clock + poster */}
      <mesh position={[2.6, 4.6, -1.95]} rotation={[0, 0, -0.08]}>
        <shapeGeometry args={[PENNANT]} />
        <meshStandardMaterial color="#b8412e" />
      </mesh>
      <mesh position={[-1.8, 4.9, -1.95]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.08, 32]} />
        <meshStandardMaterial color="#f3ead8" />
      </mesh>
      <Box s={[0.05, 0.32, 0.02]} p={[-1.8, 5.0, -1.9]} c="#2b1d16" />
      <Box s={[0.24, 0.05, 0.02]} p={[-1.7, 4.9, -1.9]} c="#2b1d16" />
      <Box s={[1.2, 1.6, 0.04]} p={[3.4, 2.6, -1.96]} c="#d9b36a" />
      <Box s={[0.9, 0.5, 0.05]} p={[3.4, 2.9, -1.93]} c="#4f7a8c" />
      {/* desk */}
      <Box s={[3.2, 0.14, 1.4]} p={[-1.0, 1.3, 0.3]} c="#6e4428" />
      {[
        [-2.5, -0.3],
        [0.5, -0.3],
        [-2.5, 0.9],
        [0.5, 0.9],
      ].map(([x, z], i) => (
        <Box key={i} s={[0.12, 1.25, 0.12]} p={[x, 0.62, z]} c="#5a3820" />
      ))}
      {/* old computer, angled towards the kids */}
      <group position={[-1.2, 1.37, 0.2]} rotation={[0, 0.75, 0]}>
        <Box s={[1.5, 0.3, 1.1]} p={[0, 0.15, 0]} c="#d8ceb4" />
        <Box s={[1.3, 1.1, 1.1]} p={[0, 0.88, -0.05]} c="#e2d8bd" round={0.08} />
        <mesh position={[0, 0.9, 0.51]}>
          <planeGeometry args={[1.0, 0.78]} />
          <meshBasicMaterial map={crtScreen(blink)} toneMapped={false} />
        </mesh>
        <Box s={[1.3, 0.08, 0.45]} p={[0.1, 0.04, 0.85]} c="#cfc4a8" />
      </group>
      <Box s={[0.6, 0.5, 0.3]} p={[0.2, 1.62, -0.1]} c="#3d5a6b" />
      {/* chair */}
      <Box s={[0.9, 0.12, 0.9]} p={[0.55, 0.52, 1.0]} c="#7a2e2a" />
      <Box s={[0.12, 0.52, 0.12]} p={[0.55, 0.26, 1.0]} c="#2b1d16" />
      {/* kids */}
      <Char
        look={YOUNG_GRANDPA}
        position={[0.55, -0.2, 1.05]}
        rotY={-0.85}
        pose={{
          sit: true,
          armLx: -1.15,
          armRx: -1.15,
          lean: lean * 0.6,
          eyes: 'wide',
          mouth: f > 330 ? 'o' : 'flat',
          squash: Math.sin(f / 9) * 0.015,
        }}
      />
      <Char
        look={RETRO_A}
        position={[1.55, 0, 0.0]}
        rotY={-0.75}
        pose={{ lean, armLx: -1.6, armRx: -1.6, armL: -0.25, armR: -0.25, eyes: 'wide', mouth: 'o' }}
      />
      <Char
        look={RETRO_B}
        position={[0.25, 0, -0.75]}
        rotY={-0.4}
        pose={{ lean: lean * 0.8, armR: 0.3, armRx: -2.6, armLx: -0.4, eyes: 'dot', mouth: f > 360 ? 'o' : 'smile' }}
      />
      <Char
        look={RETRO_C}
        position={[2.25, 0, 1.0]}
        rotY={-0.95}
        pose={{ lean: lean * 0.9, armLx: -0.7, armRx: -0.7, eyes: 'wide', mouth: 'flat', headPitch: 0.1 }}
      />
    </>
  );
};
