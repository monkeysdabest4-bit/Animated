// Usage: node scripts/stills.mjs 150 330 630 750   -> out/stills/frame-<n>.png and a contact sheet
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const frames = process.argv.slice(2).map(Number);
const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'out', 'stills');
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const chromiumOptions = { gl: 'swangle' };
const composition = await selectComposition({ serveUrl, id: 'Script5', browserExecutable, chromiumOptions });
const files = [];
for (const frame of frames) {
  const output = path.join(outDir, `frame-${frame}.png`);
  await renderStill({ composition, serveUrl, output, frame, browserExecutable, chromiumOptions, overwrite: true });
  files.push(output);
  console.log('still', frame);
}
if (files.length > 1) {
  const args = files.flatMap((f) => ['-i', f]);
  const n = files.length;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args, '-filter_complex',
    `${files.map((_, i) => `[${i}]scale=540:-1[s${i}]`).join(';')};${files.map((_, i) => `[s${i}]`).join('')}hstack=inputs=${n}`,
    path.join(outDir, `sheet-${frames.join('-')}.png`)]);
}
