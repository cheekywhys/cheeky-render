// d2/chat_render.mjs — РЕНДЕР РОЛИКА ИЗ ЧАТА (avtomat_1b, 23.12). Помощник кладёт код в d2/chat/<ролик>/: страница, свои *.js, clip.json. Здесь ничего не рисуется: страница открывается и шагает по кадрам.
//   Облако: node d2/chat_render.mjs <папка> 1080 60  → <папка>/draft_silent.mp4. Ролик — единственная папка в d2/chat/ этого коммита (tools/cloud_render.mjs кладёт только её).
//   Зовут: tools/inbox/final.mjs (карточка черновика и финал) и notes/avtomat_1b/selftest.mjs.
// clip.json — ДАННЫЕ, поля ровно эти (лишнее или незнакомое — отказ):
//   { "clip", "page": "p.html", "draw": "ИМЯ.draw", "frames", "fps": 60, "seconds", "track": "music_lib\\…", "track_sha1", "pieces": [{ "from", "len" }], "crossfade_ms", "fade_out_ms", "volume", "limit", "test": true — только проба }
//   draw(ctx, t) рисует кадр на первом <canvas> страницы; страница говорит «готова» через window.ready.
// ОБЩИЕ ФАЙЛЫ: имя, которого нет в папке ролика, берётся из d2/, потом из tools/arena/lib/ (шрифт ariblk.ttf — из d2/fonts/, в облаке его ставит render.yml). Копия общего файла в папке — отказ.
// СЕТЬ ЗАКРЫТА: страница живёт на выдуманном адресе, все ответы даёт этот скрипт с диска; любой другой адрес — красное с адресом, а сам Chrome смотрит в мёртвый прокси.
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..'), HOST = 'http://chat.invalid', W = 1080, H = 1920, JPEG = .94, FONT = 'ariblk.ttf';   // сжатие кадра и видео — как у помощника (rend.py)
const sharedOf = (root, n) => ['d2', 'tools/arena/lib'].map(d => `${d}/${n}`).find(f => existsSync(join(root, f))) || null;
const TYPE = { js: 'text/javascript; charset=utf-8', html: 'text/html; charset=utf-8', ttf: 'font/ttf' };
export const sha1 = f => createHash('sha1').update(readFileSync(f)).digest('hex');
export const chatDir = (clip, root = ROOT) => join(root, 'd2/chat', clip);
const num = (v, a, b) => typeof v === 'number' && isFinite(v) && v >= a && v <= b;
const RULES = {
  clip: v => typeof v === 'string' && /^[A-Za-z]\w{1,59}$/.test(v), page: v => typeof v === 'string' && /^[\w-]+\.html$/.test(v), draw: v => typeof v === 'string' && /^[A-Za-z_]\w*(\.[A-Za-z_]\w*){0,2}$/.test(v),
  frames: v => Number.isInteger(v) && v > 0, fps: v => v === 60, seconds: v => num(v, .1, 1e4), track: v => typeof v === 'string' && v.length < 300, track_sha1: v => typeof v === 'string' && /^[0-9a-f]{40}$/.test(v),
  pieces: v => Array.isArray(v) && v.length > 0 && v.length <= 20 && v.every(p => p && Object.keys(p).sort().join() === 'from,len' && num(p.from, 0, 3600) && num(p.len, .05, 600)), crossfade_ms: v => num(v, 0, 500), fade_out_ms: v => num(v, 0, 2000), volume: v => num(v, .01, 4), limit: v => num(v, .05, 1), test: v => v === true,
};
// папка ролика → { ok, why, C, files: { имя: sha1 }, own: [скрипты], shared: [общие файлы d2/…] }. max_s — предел длины (config.json; в облаке не спрашивается: проверено до отправки)
export function readClip(clip, { root = ROOT, max_s = null } = {}) {
  const dir = chatDir(clip, root), no = why => ({ ok: false, why }); if (!/^[A-Za-z]\w{1,59}$/.test(clip)) return no('имя ролика — только латиница, цифры и _'); if (!existsSync(join(dir, 'clip.json'))) return no(`нет d2\\chat\\${clip}\\clip.json`);
  let C; try { C = JSON.parse(readFileSync(join(dir, 'clip.json'), 'utf8').replace(/^\uFEFF/, '')); } catch { return no('clip.json не читается'); } if (!C || typeof C !== 'object' || Array.isArray(C)) return no('clip.json — не список полей');
  const odd = Object.keys(C).filter(k => !Object.hasOwn(RULES, k)), miss = Object.keys(RULES).filter(k => k !== 'test' && !Object.hasOwn(C, k)), bad = Object.keys(RULES).filter(k => Object.hasOwn(C, k) && !RULES[k](C[k]));
  if (odd.length) return no(`clip.json: незнакомое поле ${odd.join(', ')}`); if (miss.length) return no(`clip.json: нет поля ${miss.join(', ')}`); if (bad.length) return no(`clip.json: не по форме ${bad.join(', ')}`);
  if (C.clip !== clip) return no(`clip.json назван для «${C.clip}», а папка — ${clip}`); if (Math.abs(C.frames / C.fps - C.seconds) > .002) return no(`clip.json: ${C.frames} кадров — это ${(C.frames / C.fps).toFixed(3)} с, а записано ${C.seconds}`);
  if (max_s && C.frames / C.fps > max_s + 1e-6) return no(`длина ${(C.frames / C.fps).toFixed(2)} с, больше ${max_s} с нельзя`);
  const names = readdirSync(dir), page = existsSync(join(dir, C.page)) ? readFileSync(join(dir, C.page), 'utf8') : null; if (page == null) return no(`нет страницы ${C.page}`);
  const src = [...page.matchAll(/<script[^>]*\ssrc\s*=\s*["']?([^"'\s>]+)/gi)].map(m => m[1]).filter(s => /^[\w.-]+\.js$/.test(s)), extra = names.filter(n => !lstatSync(join(dir, n)).isFile() || (n !== 'clip.json' && n !== C.page && !(n.endsWith('.js') && src.includes(n))));
  if (extra.length) return no(`лишнее в папке ролика: ${extra.join(', ')}`); const copy = names.filter(n => n.endsWith('.js') && sharedOf(root, n)); if (copy.length) return no(`копия общего файла в папке ролика: ${copy.join(', ')}`);
  const shared = src.filter(s => !names.includes(s)), lost = shared.filter(s => !sharedOf(root, s)); if (lost.length) return no(`страница зовёт файл, которого нет: ${lost.join(', ')}`);
  return { ok: true, C, files: Object.fromEntries(names.sort().map(n => [n, sha1(join(dir, n))])), own: src.filter(s => names.includes(s)), shared: shared.map(s => sharedOf(root, s)) };
}
// открыть страницу с закрытой сетью → { draw(i) → jpeg, outside: [адреса], missing: [имена], errors, close }
export async function openPage(clip, C, { root = ROOT, chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe' } = {}) {
  const dir = chatDir(clip, root), outside = new Set(), missing = new Set(), errors = [], linux = process.platform === 'linux';
  const { default: puppeteer } = await import('puppeteer-core'), b = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 600000, args: ['--proxy-server=http://127.0.0.1:9', '--proxy-bypass-list=<-loopback>', '--force-color-profile=srgb', ...(linux ? ['--no-sandbox', '--disable-dev-shm-usage'] : [])] });
  const p = await b.newPage(); await p.setViewport({ width: 600, height: 400 }); await p.setRequestInterception(true);
  p.on('request', r => { const u = r.url(); if (/^(data|blob|about):/i.test(u)) return r.continue(); let q; try { q = new URL(u); } catch { q = null; }
    if (!q || q.origin !== HOST) { outside.add(u.slice(0, 200)); return r.abort(); } const n = q.pathname.slice(1); if (n === 'favicon.ico') return r.respond({ status: 404, body: '' });
    const f = !/^[\w.-]+$/.test(n) ? null : [join(dir, n), n === FONT ? join(root, 'd2/fonts', FONT) : /\.js$/.test(n) && sharedOf(root, n) ? join(root, sharedOf(root, n)) : null].find(f => f && existsSync(f)), t = TYPE[n.split('.').pop()];
    if (!f || !t) { missing.add(n.slice(0, 100)); return r.respond({ status: 404, body: '' }); } r.respond({ status: 200, contentType: t, body: readFileSync(f) }); });
  const cdp = await p.createCDPSession(); await cdp.send('Network.enable'); cdp.on('Network.webSocketCreated', e => outside.add(String(e.url).slice(0, 200)));
  p.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  const close = () => b.close().catch(() => {}), bad = () => outside.size ? `ЗАПРОС НАРУЖУ: ${[...outside].join(' , ')}` : missing.size ? `НЕТ ФАЙЛА: ${[...missing].join(', ')}` : errors.length ? `ОШИБКА СТРАНИЦЫ: ${errors[0]}` : null;
  try { await p.goto(`${HOST}/${C.page}`, { waitUntil: 'load', timeout: 120000 }); await p.waitForFunction('window.ready', { timeout: 60000 }); } catch (e) { const w = bad(); await close(); return { fail: w || `страница не готова: ${String(e.message).slice(0, 160)}` }; }
  // draw — имя из clip.json, по форме уже проверено; «const X» верхнего уровня на window не виден, поэтому имя, а не window[…]
  const draw = async i => { const u = await p.evaluate(`((t,q)=>{const e=document.querySelector('canvas'),c=e.getContext('2d');c.setTransform(1,0,0,1,0,0);${C.draw}(c,t);if(e.width!==${W}||e.height!==${H})throw new Error('холст '+e.width+'x'+e.height);return e.toDataURL('image/jpeg',q)})(${i / C.fps},${JPEG})`); return Buffer.from(u.split(',')[1], 'base64'); };
  return { draw, bad, close };
}
// кадры idx (по умолчанию все) → mp4 без звука. → null | причина
export async function renderSilent(clip, C, out, { root = ROOT, idx = null, say = () => {} } = {}) {
  const g = await openPage(clip, C, { root }); if (g.fail) return g.fail; const L = idx || Array.from({ length: C.frames }, (_, i) => i), t0 = Date.now(); mkdirSync(dirname(out), { recursive: true });
  const ff = spawn(process.env.FFMPEG || 'ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(C.fps), '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true }), end = new Promise(r => ff.on('close', r)); let why = null;
  try { for (let k = 0; k < L.length && !(why = g.bad()); k++) { if (!ff.stdin.write(await g.draw(L[k]))) await new Promise(r => ff.stdin.once('drain', r)); if (k % 120 === 0) say(`кадр ${k}/${L.length}, ${((Date.now() - t0) / 1000).toFixed(0)} с`); } why ||= g.bad(); } catch (e) { why = g.bad() || String(e.message).slice(0, 200); }
  ff.stdin.end(); const code = await end; await g.close(); return why || (code ? `ffmpeg, код ${code}` : null);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const [out = '', w, fps] = process.argv.slice(2), base = join(ROOT, 'd2/chat'), D = existsSync(base) ? readdirSync(base) : [], fail = s => { console.log(`ОТКАЗ: ${s}`); process.exit(1); };
  if (!out || +w !== W || +fps !== 60) fail('нужно: node d2/chat_render.mjs <папка> 1080 60'); if (D.length !== 1) fail(`в d2/chat роликов ${D.length}, нужен один`);
  const R = readClip(D[0]); if (!R.ok) fail(R.why); const why = await renderSilent(basename(D[0]), R.C, join(out, 'draft_silent.mp4'), { say: s => console.log(s) }); if (why) fail(why); console.log(`готово: ${R.C.frames} кадров`);
}
