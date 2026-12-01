import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const v = clamp(t);
  return v * v * (3 - 2 * v);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t: number) => {
  const v = clamp(t);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};
/** progress of frame f through [a, b] */
export const prog = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
/** parabolic hop: 0 at start/end, h at the middle */
export const hop = (f: number, start: number, dur: number, h: number) => {
  const u = (f - start) / dur;
  return u <= 0 || u >= 1 ? 0 : 4 * h * u * (1 - u);
};
/** soft overshoot used for UI pops */
export const backOut = (t: number) => {
  const v = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2);
};

// deterministic pseudo random
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const geoCache = new Map<string, THREE.BufferGeometry>();
export const roundedBox = (w: number, h: number, d: number, r = 0.06) => {
  const key = `${w}|${h}|${d}|${r}`;
  let g = geoCache.get(key);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
    geoCache.set(key, g);
  }
  return g;
};

const texCache = new Map<string, THREE.Texture>();
export const canvasTexture = (
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void,
  repeat?: [number, number],
) => {
  let t = texCache.get(key);
  if (!t) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d')!);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    texCache.set(key, t);
  }
  return t;
};
