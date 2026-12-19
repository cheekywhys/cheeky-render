// tools/arena/race_stages_keys.mjs — long_race_1 packing without video (tools/arena/race_full.html):
//   review_pack.png (2–3 frames per world, captions), faces_sheet.png (every driver in 3 moments, close crops from a 3840 still),
//   cover_1..3.png (1280×720: big faces + 2–3 words). node tools/arena/race_stages_keys.mjs [outDir=out/long_race_1]
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
const dir = process.argv[2] || 'out/long_race_1', kdir = join(dir, 'keys'); mkdirSync(join(kdir, 'tiles'), { recursive: true });
const FLAG = 'C:/Users/PC/Documents/CheekyWhys/weird_rule_kid/RECORDING.flag';
for (;;) { if (!existsSync(FLAG)) break; const age = (Date.now() - statSync(FLAG).mtimeMs) / 60e3; if (age > 10) break; console.log(`recording flag fresh (${age.toFixed(1)} min) — waiting`); execFileSync(process.execPath, ['-e', 'setTimeout(()=>{},60000)']); }
// fix3: times are expressions resolved on the live timeline (S = stage starts, E = absolute events, L(id, f) = a point inside a line)
const ev0 = (k) => `(Array.isArray(${k}) ? ${k}[0] : ${k})`;
const KEYS = [['S.SAH + 3', 'SAHARA wide'], ['E.SAH.SPIN3[0] + 1', 'tow 1: sunk to the belly, sand fountain'], ['E.SAH.TOW[0] + 1', 'tow 2: the rope taut'], ['E.SAH.TOW[1] - .6', 'tow 3: Germany crawls out'],
  ['S.SAH + 32.8', 'mirage: cafe, palms, cup'], ['S.SAH + 33.9', 'mirage melts'],
  ['S.AMA + 3.5', 'AMAZON wide: jungle'], [ev0('E.AMA.SAIL') + ' + 1', 'Brazil feather sail'], [ev0('E.AMA.SNATCH') + ' + .3', 'monkey steals espresso'],
  ['S.ALP + 3', 'ALPS wide'], [ev0('E.ALP.TACO') + ' + 2', 'taco 1: Britain takes it'], ['E.ALP.BITE + .2', 'taco 2: the bite'], ['E.ALP.BITE + 1.8', 'taco 3: red face, steam'],
  [ev0('E.ALP.SLIDE') + ' + 1', 'avalanche 1: off the summit'], ['E.ALP.ENGULF - 4.5', 'avalanche 2: the wall chasing the pack'], ['E.ALP.ENGULF + 1.6', 'avalanche 3: the snowball'], ['E.ALP.CRASH + 1.6', 'avalanche 4: crash, spiral eyes'],
  ['S.VEG + 3', 'VEGAS wide'], ['E.VEG.IT_REELS[1] + .4', 'jackpot 1: Italy three lemons'], ['E.VEG.JACK + .8', 'jackpot 2: three chili, JACKPOT'], ['E.VEG.JACK + 4', 'jackpot 3: coin fountain'], ['E.VEG.NITRO[0] + 1', 'nitro flame'],
  ['S.CAN + 3', 'CANYON wide'], ['E.CAN.PUSH[0] + 1', 'push 1: nose on the tuk-tuk'], ['E.CAN.PUSH[0] + 4', 'push 2'], ['E.CAN.PUSH[1] - .5', 'push 3: at the line'],
  ['E.CAN.PHOTO + .2', 'photo finish'], [ev0('E.CAN.RESULT') + ' + 1', 'result'], ['S.POD + 6', 'podium']];
const TILES = [['NG', 'L("s_NG_thanks")', 'NG thank you'], ['NG', 'L("p_NG_quiet")', 'NG music'], ['NG', 'L("p_NG_meant")', 'NG meant to do that'],
  ['JP', 'L("a_JP_boat")', 'JP not a boat'], ['JP', 'L("p_JP_faster")', 'JP everyone faster'], ['JP', 'L("c_JP_rule")', 'JP every rule'],
  ['MX', 'L("s_MX_hot")', 'MX hot'], ['MX', 'L("a_MX_wet")', 'MX tacos wet'], ['MX', 'L("v_MX_jackpot")', 'MX jackpot'],
  ['BR', 'L("a_BR_house")', 'BR my house'], ['BR', 'L("a_BR_samba")', 'BR samba'], ['BR', 'L("v_BR_party")', 'BR party'],
  ['GB', 'L("s_GB_warm")', 'GB rather warm'], ['GB', 'E.ALP.BITE + 1.8', 'GB spicy (burning)'], ['GB', 'L("c_GB_worth")', 'GB worth it'],
  ['IT', 'L("s_IT_mamma")', 'IT mamma mia'], ['IT', 'L("a_IT_again")', 'IT espresso again'], ['IT', 'L("v_IT_lemons")', 'IT lemons'],
  ['DE', 'L("s_DE_no")', 'DE no no no'], ['DE', 'L("a_DE_swim")', 'DE we engineer'], ['DE', 'L("c_DE_remember")', 'DE I remember'],
  ['IN', ev0('E.AMA.SAIL') + ' + 1', 'IN in the river (silent)'], ['IN', 'E.CAN.IN_STOP + .8', 'IN out of fuel (silent)'], ['IN', 'L("c_IN_thanks")', 'IN thank you Germany']];
const COVERS = [['E.CAN.PHOTO - .3', 'WHO WON?', ['IN', 'DE', 'JP'], 'cover_1_photo'], ['E.VEG.JACK + 1.0', 'JACKPOT!', ['MX', 'IT'], 'cover_3_jackpot', 1920]];   // cover 2 (avalanche) removed in fix3
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/race_full.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
const T = await p.evaluate(list => { const S = RSTM.S, E = RSTM.EVA, L = (id, f = .6) => { const l = RSTM.LINES.find(q => q.id === id); return l.start + f * (l.end - l.start); }; return list.map(x => +eval(x)); }, [...KEYS.map(k => k[0]), ...TILES.map(k => k[1]), ...COVERS.map(k => k[0])]);
KEYS.forEach((k, i) => k[0] = T[i]); TILES.forEach((k, i) => k[1] = T[KEYS.length + i]); COVERS.forEach((k, i) => k[0] = T[KEYS.length + TILES.length + i]);
if (T.some(x => x == null || !isFinite(x))) { console.log('bad time', JSON.stringify([...KEYS.map(k => k[1]), ...TILES.map(k => k[2]), ...COVERS.map(k => k[1])].map((c, i) => c + '=' + T[i]).filter(x => /=null|=NaN/.test(x)))); process.exit(1); }
const save = (url, f) => writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
const ff = a => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8', windowsHide: true }); if (r.status) throw new Error(r.stderr.slice(0, 600)); };
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/,/g, '\\,');
const files = [], caps = [];
for (const [t, cap] of KEYS) { const r = await p.evaluate(o => window.shot(o), { t, w: 1920 }); const f = join(kdir, `k_${t.toFixed(2)}.png`); save(r.url, f); files.push(f); caps.push(`${t.toFixed(1)} s  ${cap}`); }
const tf = []; const miss = [];
for (const [i, [id, t, cap]] of TILES.entries()) {
  const q = (await p.evaluate(o => window.shot(o), { t, w: 1920 })).faces.find(f => f.id === id), r = await p.evaluate(o => window.shot(o), { t, w: 3840 });   // face positions are in 1920 px
  if (!q) { miss.push(`${id} ${t}`); continue; }
  const raw = join(kdir, 'tiles', `raw${i}.png`); save(r.url, raw); const k = 2, s = Math.round(Math.max(q.r * 3.0, 120) * k);
  const x = Math.round(Math.min(Math.max(q.x * k - s / 2, 0), 3840 - s)), y = Math.round(Math.min(Math.max(q.y * k - s / 2, 0), 2160 - s));
  const f = join(kdir, 'tiles', `t${i}.png`); ff(['-i', raw, '-vf', `crop=${s}:${s}:${x}:${y},scale=300:300,pad=300:332:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(`${t.toFixed(1)} ${cap}`)}':x=6:y=307:fontsize=15:fontcolor=0xFFE6C8:expansion=none`, f]); tf.push(f); }
// covers: a camera that frames the chosen faces big; then the words
const cov = [];
for (const [t, words, ids, name, minW] of COVERS) {
  const r0 = await p.evaluate(o => window.shot(o), { t, w: 1920 }), fs = r0.faces.filter(f => (!ids.length || ids.includes(f.id)) && f.x > 0 && f.x < 1920 && f.y > 0 && f.y < 1080);
  const x0 = Math.min(...fs.map(f => f.x - f.r * 2.2)), x1 = Math.max(...fs.map(f => f.x + f.r * 2.2)), y0 = Math.min(...fs.map(f => f.y - f.r * 2.4)), y1 = Math.max(...fs.map(f => f.y + f.r * 2.4));
  let w = Math.max(x1 - x0, (y1 - y0) * 16 / 9, minW || 900); w = Math.min(w, 1920); const h = w * 9 / 16;
  const cx = Math.min(Math.max((x0 + x1) / 2, w / 2), 1920 - w / 2), cy = Math.min(Math.max((y0 + y1) / 2 + h * .08, h / 2), 1080 - h / 2);
  const r = await p.evaluate(o => { window.NO_OVERLAY = true; const s = window.shot(o); window.NO_OVERLAY = false; return s; }, { t, w: 3840 });
  const raw = join(kdir, `${name}_raw.png`); save(r.url, raw); const out = join(dir, `${name}.png`);
  ff(['-i', raw, '-vf', `crop=${Math.round(w * 2)}:${Math.round(h * 2)}:${Math.round((cx - w / 2) * 2)}:${Math.round((cy - h / 2) * 2)},scale=1280:720,eq=saturation=1.2:contrast=1.06,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(words)}':x=(w-text_w)/2:y=34:fontsize=${words.length > 10 ? 92 : 120}:fontcolor=0xFFE23C:borderw=10:bordercolor=0x14161C`, out]); cov.push(out); }
await b.close();
const sheet = (list, cols, W, H, out, capsL) => { const rows = Math.ceil(list.length / cols), a = []; list.forEach(f => a.push('-i', f));
  let fc = capsL ? list.map((f, i) => `[${i}]scale=${W}:${H},pad=${W}:${H + 40}:0:0:color=0x14161C,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${esc(capsL[i])}':x=10:y=${H + 9}:fontsize=19:fontcolor=0xFFE6C8:expansion=none[s${i}]`).join(';') : list.map((f, i) => `[${i}]scale=${W}:${H}[s${i}]`).join(';');
  const h2 = capsL ? H + 40 : H, padn = cols * rows - list.length; for (let i = 0; i < padn; i++) fc += `;color=0x14161C:s=${W}x${h2}:d=1[e${i}]`;
  const all = [...list.map((_, i) => `[s${i}]`), ...Array.from({ length: padn }, (_, i) => `[e${i}]`)], rl = [];
  for (let r = 0; r < rows; r++) { fc += `;${all.slice(r * cols, r * cols + cols).join('')}hstack=${cols}[r${r}]`; rl.push(`[r${r}]`); }
  fc += rows > 1 ? `;${rl.join('')}vstack=${rows}[o]` : ''; ff([...a, '-filter_complex', fc, '-map', rows > 1 ? '[o]' : '[r0]', '-frames:v', '1', out]); console.log('sheet →', out); };
sheet(files, 3, 640, 360, join(dir, 'review_pack.png'), caps); sheet(tf, 6, 300, 332, join(dir, 'faces_sheet.png'), null);
console.log(`keys ${files.length}, face tiles ${tf.length}${miss.length ? ' (no face: ' + miss.join(', ') + ')' : ''}, covers ${cov.join(', ')}`);
