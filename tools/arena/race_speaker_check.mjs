// tools/arena/race_speaker_check.mjs — «кто говорит» (long_race fix1): every line of RACE_SPEECH (tools/arena/data/race_speech.js), every 0.1 s:
//   the speaker's face is in the frame (whole face inside 1920×1080), not under the table of places, big enough (r ≥ 28 px), its mouth is drawn.
//   EARTH = the narrator (voice over, no character on screen) — not checked. Writes <dir>/speakers_sheet.png: the middle frame of every line,
//   a circle around the speaker. Covering by another car is judged by eye on that sheet.
//   node tools/arena/race_speaker_check.mjs [dir]
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const FULL = process.argv.includes('--full'), ARGS = process.argv.slice(2).filter(a => !a.startsWith('--'));   // --full: long_race_1 (race_full.html, the stage lines)
const dir = ARGS[0] || 'out/long_race_probe/fix1'; mkdirSync(join(dir, 'spk'), { recursive: true });
let SPEECH = FULL ? null : JSON.parse(readFileSync('tools/arena/data/race_speech.js', 'utf8').match(/=\s*(\[.*\]);/s)[1]);
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve(FULL ? 'tools/arena/race_full.html' : 'tools/arena/race_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
if (FULL) SPEECH = await p.evaluate(() => RSTG.PLAN);
const TB = { x0: 84, y0: 104, x1: 426, y1: 562 };   // the table of places at 1920 (scene_race.js table())
const rows = [], files = []; let bad = 0;
for (const [i, L] of SPEECH.entries()) {
  if (L.who === 'EARTH') { rows.push(`${L.start.toFixed(2)}–${L.end.toFixed(2)}  EARTH  «${L.text}» — диктор за кадром (не проверяется)`); continue; }
  const probs = [], mouths = new Set(); let n = 0, minR = 1e9;
  for (let t = L.start + .02; t <= L.end - .02; t += .1) { n++;
    const F = await p.evaluate(t => { window.RACE_FACES = []; RACE.draw(document.createElement('canvas').getContext('2d'), t, 1); const f = window.RACE_FACES; window.RACE_FACES = null; return f; }, t);
    const f = F.find(q => q.id === L.who); if (!f) { probs.push(`${t.toFixed(1)} нет лица`); continue; }
    const cx = f.x, cy = f.y; minR = Math.min(minR, f.r); mouths.add(f.mouth || '—');
    if (cx - f.r < 0 || cx + f.r > 1920 || cy - f.r < 0 || cy + f.r > 1080) probs.push(`${t.toFixed(1)} лицо за краем кадра`);
    if (cx > TB.x0 && cx < TB.x1 && cy > TB.y0 && cy < TB.y1) probs.push(`${t.toFixed(1)} под таблицей`);
    if (f.r < 28) probs.push(`${t.toFixed(1)} мелко r=${f.r.toFixed(0)}`); }
  if (probs.length) bad++;
  rows.push(`${L.start.toFixed(2)}–${L.end.toFixed(2)}  ${L.who.padEnd(5)} «${L.text}» — ${probs.length ? 'КРАСНОЕ: ' + probs.slice(0, 4).join('; ') + (probs.length > 4 ? ` (+${probs.length - 4})` : '') : 'говорящий в кадре: да'} (кадров ${n}, лицо r ≥ ${minR.toFixed(0)} px, рот: ${[...mouths].join('/')})`);
  // the middle frame with a ring around the speaker
  const tm = (L.start + L.end) / 2, r = await p.evaluate(o => window.shot(o), { t: tm, w: 1920 }), f = r.faces.find(q => q.id === L.who);
  const fn = join(dir, 'spk', `s_${String(i).padStart(2, '0')}.png`); writeFileSync(fn, Buffer.from(r.url.split(',')[1], 'base64'));
  files.push({ fn, cap: `${tm.toFixed(2)} s ${L.who}: ${L.text}`.replace(/[:'’,]/g, ' '), ring: f ? [f.x, f.y, f.r] : null }); }
await b.close();
// the sheet: 3 across, 640×360 each, a yellow ring around the speaker, the caption under
const ff = (a) => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true }); if (r.status) throw new Error(r.stderr.slice(0, 600)); };
const tiles = files.map((F, i) => { const o = join(dir, 'spk', `t_${i}.png`); const [x, y, rr] = F.ring || [0, 0, 0];
  const ring = F.ring ? `,drawbox=x=${(x - rr * 1.3).toFixed(0)}:y=${(y - rr * 1.3).toFixed(0)}:w=${(rr * 2.6).toFixed(0)}:h=${(rr * 2.6).toFixed(0)}:color=yellow@0.95:t=8` : '';
  ff(['-i', F.fn, '-vf', `${ring.slice(1) || 'null'},scale=640:360,pad=640:400:0:0:color=0x15161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${F.cap.slice(0, 60)}':x=8:y=370:fontsize=17:fontcolor=white`, o]); return o; });
const inp = tiles.flatMap(f => ['-i', f]), cols = 3, rowsN = Math.ceil(tiles.length / cols);
const lay = tiles.map((_, i) => `${(i % cols) * 640}_${Math.floor(i / cols) * 400}`).join('|');
ff([...inp, '-filter_complex', `${tiles.map((_, i) => `[${i}]`).join('')}xstack=inputs=${tiles.length}:layout=${lay}:fill=0x15161C`, join(dir, 'speakers_sheet.png')]);
const txt = rows.join('\n') + `\n${bad ? `КРАСНОЕ — ${bad} реплик` : `OK — у всех ${SPEECH.filter(L => L.who !== 'EARTH').length} реплик персонажей говорящий в кадре`}\n`;
writeFileSync(join(dir, 'speakers.txt'), txt); console.log(txt + `sheet → ${join(dir, 'speakers_sheet.png')}`);
if (bad) process.exitCode = 1;
