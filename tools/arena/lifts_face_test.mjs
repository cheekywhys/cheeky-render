// tools/arena/lifts_face_test.mjs — big test balls (library check): node tools/arena/lifts_face_test.mjs <out.png> ID,ID,… [theme]
// Each country in 4 mouths (idle / wide-open / fear / laugh), r = 110, with its outfit of the theme (default 'lifts') and without.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const [out, list, theme = 'lifts'] = process.argv.slice(2), ids = list.split(',');
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/lifts_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
const url = await p.evaluate((ids, theme) => {
  const cv = document.createElement('canvas'), R = 110, cw = 290; cv.width = cw * 5; cv.height = 300 * ids.length; const c = cv.getContext('2d');
  c.fillStyle = '#3A1A24'; c.fillRect(0, 0, cv.width, cv.height);
  ids.forEach((id, row) => { const moods = [[null, 'flat'], ['gaspP', 'up'], ['biteT', 'worried'], ['laughP', 'up'], [null, 'flat']];
    moods.forEach(([m, brow], k) => { const naked = k === 4, f = naked ? {} : CLIB.outfit(id, 1, theme);
      FUF.ball(c, { id, x: cw * k + cw / 2, y: 300 * row + 250, r: R, t: 1, look: [0, 0], lid: 0, brow, mouth: m || CLIB.base[id].mouth || 'smileT', wide: m === 'gaspP' ? 1 : 0, happy: m === 'laughP' ? 1 : 0,
        under: f.under || [], props: f.props || [], over: f.over || [], shadow: 0 }); }); });
  return cv.toDataURL('image/png'); }, ids, theme);
writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close(); console.log(out);
