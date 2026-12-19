// tools/arena/jungle1_combat_sheet.mjs — long_jungle_1 fight sheet (LONG_RULES §2б): one frame per ULTIMATE, per PASSIVE, + the outcomes / levels / icons
// from the live plan (JUNG.combat()) → out/long_jungle_1/combat/sheet_N.jpg (16 frames 640×360) + PNGs.   node tools/arena/jungle1_combat_sheet.mjs [only-substring]
import puppeteer from 'puppeteer-core'; import { resolve, join } from 'node:path'; import { pathToFileURL } from 'node:url'; import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs'; import { spawnSync } from 'node:child_process';
const D = 'out/long_jungle_1/combat', ONLY = process.argv[2]; mkdirSync(D, { recursive: true }); if (!ONLY) for (const f of readdirSync(D)) unlinkSync(join(D, f));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message));
await p.goto(pathToFileURL(resolve('tools/arena/jungle1.html')).href); await p.waitForFunction('window.ready', { timeout: 600000 });
const UN = { pot: 'IE POT OF GOLD', zeus: 'GR ZEUS BOLT', turbo: 'DE TURBO RAM', dust: 'KE MARATHON', typhoon: 'PH TYPHOON', roar: 'RU BEAR ROAR', oil: 'TR OIL WRESTLING', traps: 'VN TRAP FIELD',
  triple: 'KR MULTIKILL', bull: 'ES BULL', hussars: 'PL HUSSARS', dragon: 'CN DRAGON', rain: 'GB RAIN', volcano: 'ID VOLCANO' };
const K = await p.evaluate(UN => { const J = window.JUNG, C = J.combat(), V = s => J.V(s), K = [];
  const at = { pot: .7, zeus: .55, turbo: .3, dust: .6, typhoon: .55, roar: .45, oil: .9, traps: .7, triple: .62, bull: .45, hussars: .5, dragon: .55, rain: .8, volcano: .75 };
  for (const u of C.ult) K.push([`ULT ${UN[u.kind] || u.kind}`, V(u.s + (at[u.kind] ?? .5))]);
  const seen = new Set(); for (const q of C.pas) { if (seen.has(q.id)) continue; seen.add(q.id); K.push([`PASSIVE ${q.id} ${q.kind}`, V(q.s + .45)]); }
  const one = r => C.atk.find(q => q.res === r && q.dmg !== 0 && !q.ult) || C.atk.find(q => q.res === r);
  for (const r of ['hit', 'crit', 'dodge', 'shield', 'parry', 'stun']) { const q = one(r); if (q) K.push([`OUTCOME ${r} ${q.a}>${q.t}`, V(q.s + (r === 'stun' ? .5 : .08))]); }
  K.push(['WIND-UP KR A1', V(C.atk.find(q => q.a === 'KR' && q.slot === 'A1').s - .2)]);
  K.push(['ULTS UNLOCK (gas)', V(J.P().GAS_T0 + 7)]); K.push(['LEVEL UP ES', C.lv.ES[0] + .35]);
  return K; }, UN);
const files = [], names = [];
for (const [i, [n, t]] of K.filter(([n]) => !ONLY || n.includes(ONLY)).entries()) { const r = await p.evaluate(o => window.shot(o), { t, w: 1280 }); const f = join(D, `${String(i).padStart(2, '0')}_${n.replace(/[^a-z0-9]+/gi, '_')}.png`);
  writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); files.push(f); const mm = `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`; names.push(`${n} ${mm}`); console.log(`${mm} ${n}`); }
await b.close();
for (let s = 0; s * 16 < files.length; s++) { const F = files.slice(s * 16, s * 16 + 16), N = names.slice(s * 16, s * 16 + 16), a = ['-y', '-v', 'error'], C = 4, w = 640, h = 360; F.forEach(f => a.push('-i', f));
  a.push('-filter_complex', F.map((_, i) => `[${i}]scale=${w}:${h},drawtext=fontfile=d2/fonts/ariblk.ttf:text='${N[i].replace(/:/g, '\\:').replace(/>/g, '-')}':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6[s${i}]`).join(';') + ';' +
    F.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${F.length}:layout=${F.map((_, i) => `${(i % C) * w}_${Math.floor(i / C) * h}`).join('|')}:fill=black[o]`, '-map', '[o]', '-q:v', '3', join(D, `sheet_${s + 1}${ONLY ? '_part' : ''}.jpg`));
  const r = spawnSync('ffmpeg', a, { encoding: 'utf8' }); console.log(`sheet_${s + 1}`, r.stderr || 'ok'); }
