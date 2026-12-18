// Builds assets/work.png (still) and assets/work.gif (animated) from work.html.
// Run: NODE_PATH=~/Documents/DEV/portfolio-site/node_modules node banner-src/build-work.mjs
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(join(process.env.NODE_PATH ?? '.', 'x.js'));
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, '..', 'assets');
const tmp = mkdtempSync(join(tmpdir(), 'work-'));

const FPS = 20, ANIM = 56, HOLD = 160; // ~2.8 s draw, ~8 s hold
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 880, height: 316 }, deviceScaleFactor: 2 });
await page.goto('file://' + join(here, 'work.html'));
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);

await page.evaluate(() => window.render(1));
await page.screenshot({ path: join(assets, 'work-history.png') });

for (let i = 0; i < ANIM; i++) {
  await page.evaluate(p => window.render(p), i / (ANIM - 1));
  await page.screenshot({ path: join(tmp, `f${String(i).padStart(3, '0')}.png`) });
}
const what = await browser.newPage({ viewport: { width: 880, height: 404 }, deviceScaleFactor: 2 });
await what.goto('file://' + join(here, 'what.html'));
await what.evaluate(() => document.fonts.ready);
await what.waitForTimeout(500);
await what.screenshot({ path: join(assets, 'what-i-do.png') });
await browser.close();

// last frame repeated for the hold
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', join(tmp, 'f%03d.png'),
  '-filter_complex',
  `tpad=stop_mode=clone:stop=${HOLD},scale=1320:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`,
  '-loop', '0', join(assets, 'work-history.gif')]);
console.log('built work.png + work.gif');
