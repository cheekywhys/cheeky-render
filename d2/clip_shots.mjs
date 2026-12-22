// d2/clip_shots.mjs — the COMMON still-frame tool of a short (tools_unify_1, 20.12), as the old d2/<x>_shots.mjs (sim and kg types).
//   node d2/clip_shots.mjs d2/<x>_clip.mjs <dir> [width] name=t name=t …   (+ sheet.png if more than one; SHEET=<name>, COLS=<n>)
//   width is read only when the settings say shotsWidth: true (old sim type: shot({t, w}), default 1080); otherwise shot({t}) (kg type).
//   A bare «t» is named t<t>. Page commands (only if the page has the function):
//     tiles → tools/cloud/tiles_<clip>.txt (window.tiles());  faces=t,t… / faces_<id>=t,… → faces_sheet.png / pupils_<id>.png (window.faceSheet);
//     geo=t,t… (window.geo, printed);  scale<i>=t → scale_<i>.png + .json (window.scaleShot).
//   (21.12, полный режим сторожа) Настройки читаются КАК ДАННЫЕ, код d2/<x>_clip.mjs НЕ выполняется (дыра «правит, потом запускает», inbox_3):
//   из текста берутся только clip: '…', page: '….html' (d2/ src/ viewer_cases/kg|tz/) и shotsWidth: true|false. shotOpts (функция) больше не поддерживается —
//   у текущих настроек его нет. Внутри круга сторожа (лежит tasks/inbox/current.json) страница получает только файлы проекта: сеть и файлы вне папки — отказ.
import puppeteer from 'puppeteer-core';
import { resolve, join, sep } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
export function readClipConfig(file) {   // данные из текста настроек; не то — null
  const t = readFileSync(file, 'utf8').replace(/^\s*\/\/[^\n]*$/gm, '');
  const s = k => (t.match(new RegExp(`\\b${k}\\s*:\\s*'([^'\\n]*)'`)) || [])[1];
  const clip = s('clip'), page = s('page'), sw = (t.match(/\bshotsWidth\s*:\s*(true|false)\b/) || [])[1];
  if (!clip || !/^[\w.-]+$/.test(clip) || !page || !/^(d2|src|viewer_cases\/(kg|tz))\/[\w\/.-]+\.html$/.test(page) || /\.\./.test(page)) return null;
  return { clip, page, shotsWidth: sw === 'true' };
}
const [cfgPath, dir, ...rest] = process.argv.slice(2);
const C = readClipConfig(cfgPath);
if (!C) { console.log(`ОТКАЗ — настройки ${cfgPath} не читаются как данные (нужны clip: '…', page: 'd2/….html', shotsWidth: true|false)`); process.exit(2); }
const INBOX = existsSync(join(ROOT, 'tasks/inbox/current.json'));
const [w, items] = C.shotsWidth ? [rest[0] || '1080', rest.slice(1)] : [null, rest];
mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage();
p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 400)); });
p.on('pageerror', e => console.log('[err]', e.message));
if (INBOX) {   // круг сторожа: только file:// внутри проекта (+ data:/blob:)
  await p.setRequestInterception(true);
  p.on('request', r => { const u = r.url(); let ok = /^(data|blob):/.test(u);
    if (/^file:/i.test(u)) { try { const f = resolve(fileURLToPath(u)).toLowerCase(); ok = f.startsWith(ROOT.toLowerCase() + sep); } catch { ok = false; } }
    if (ok) r.continue(); else { console.log('[ОТКАЗ запроса страницы]', u.slice(0, 120)); r.abort('accessdenied'); } });
}
await p.goto(pathToFileURL(resolve(C.page)).href, { waitUntil: 'load' });
await p.waitForFunction('window.ready', { timeout: 120000 });
if (await p.evaluate('window.ready') === 'fail') { console.log('page failed'); process.exit(1); }
const png = (f, url) => writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
const files = [];
for (const it of items) {
  const [name, ts] = it.includes('=') ? it.split('=') : [`t${it}`, it];
  if (name === 'tiles') { const f = `tools/cloud/tiles_${C.clip}.txt`, list = await p.evaluate('window.tiles()'); writeFileSync(f, list.join('\n') + '\n'); console.log(`tiles: ${list.length} → ${f}`); continue; }
  if (name === 'faces' || name.startsWith('faces_')) { const only = name.split('_')[1]; const url = await p.evaluate((ts, only) => window.faceSheet(ts, only), ts.split(',').map(Number), only); const f = join(dir, only ? 'pupils_' + only + '.png' : 'faces_sheet.png'); png(f, url); console.log('faces →', f); continue; }
  if (name === 'geo') { for (const t of ts.split(',').map(Number)) console.log(JSON.stringify(await p.evaluate(t => window.geo(t), t))); continue; }
  const sm = /^scale(\d)$/.exec(name);
  if (sm) { const i = +sm[1] - 1, { url, info } = await p.evaluate((i, t) => window.scaleShot(i, t), i, +ts); const f = join(dir, `scale_${i + 1}.png`); png(f, url);
    writeFileSync(join(dir, `scale_${i + 1}.json`), JSON.stringify(info, null, 1)); console.log(f, JSON.stringify(info)); continue; }
  const o = { t: +ts }; if (w !== null) o.w = +w;
  const { url, ms } = await p.evaluate(o => window.shot(o), o);
  const f = join(dir, `${name}.png`); png(f, url); files.push(f); console.log(`${f} t=${ts} ${Math.round(ms)} ms`);
}
await b.close();
if (files.length > 1) {
  const cols = Math.min(files.length, +(process.env.COLS || 6)), rows = Math.ceil(files.length / cols), args = ['-y', '-loglevel', 'error']; files.forEach(f => args.push('-i', f));
  const pad = cols * rows - files.length; for (let i = 0; i < pad; i++) args.push('-f', 'lavfi', '-i', 'color=black:s=360x640');
  const n = cols * rows, sc = Array.from({ length: n }, (_, i) => `[${i}]scale=360:640[s${i}]`).join(';');
  const rowsF = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, k) => `[s${r * cols + k}]`).join('') + `hstack=inputs=${cols}[r${r}]`).join(';');
  args.push('-filter_complex', `${sc};${rowsF};` + (rows > 1 ? Array.from({ length: rows }, (_, r) => `[r${r}]`).join('') + `vstack=inputs=${rows}` : '[r0]null'), '-frames:v', '1', join(dir, process.env.SHEET || 'sheet.png'));
  execFileSync('ffmpeg', args); console.log('sheet →', join(dir, process.env.SHEET || 'sheet.png'));
}
