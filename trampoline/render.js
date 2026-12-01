// Renders scene.html frame by frame with headless Chromium, then encodes an MP4 with ffmpeg.
// Usage: node trampoline/render.js [fps] [seconds] [--preview t]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'out');
const FRAMES = path.join(OUT, 'frames');
const fps = Number(process.argv[2] || 60);
const seconds = Number(process.argv[3] || 1);
const previewIdx = process.argv.indexOf('--preview');
const preview = previewIdx > 0 ? process.argv.slice(previewIdx + 1).map(Number) : null;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript' };

(async () => {
  fs.mkdirSync(FRAMES, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => console.error('[page error]', e.message));
  await page.route('http://local/**', route => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname);
    const file = p === '/' ? path.join(__dirname, 'scene.html') : path.join(ROOT, p);
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: 'not found' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
  await page.goto('http://local/');
  await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
  const canvas = await page.$('canvas');

  const times = preview || Array.from({ length: Math.round(fps * seconds) }, (_, i) => i / fps);
  for (let i = 0; i < times.length; i++) {
    await page.evaluate(t => window.renderFrame(t), times[i] % 1);
    const name = preview ? `preview_${i}.png` : `frame_${String(i).padStart(4, '0')}.png`;
    await canvas.screenshot({ path: path.join(preview ? OUT : FRAMES, name) });
    process.stdout.write(`\rframe ${i + 1}/${times.length}`);
  }
  console.log();
  await browser.close();

  if (!preview) {
    const mp4 = path.join(OUT, 'trampoline_jump.mp4');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(FRAMES, 'frame_%04d.png'),
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
    console.log('wrote', mp4);
  }
})();
