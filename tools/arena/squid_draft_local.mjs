// tools/arena/squid_draft_local.mjs — long_squid_probe draft as ONE local chain (CLAUDE.md «СТОРОЖ», run_in_background).
// LOCAL, not the cloud: the probe's pictures (notes/refs/squid/squid_field_ai.png, tools/arena/data/squid/*.png) are not on the public repo's
// whitelist, and the owner has not allowed them there.
//   RECORDING flag wait → sound (sound_squid_probe.mjs → mix.wav + data/squid_speech.js) → render_squid.mjs (960×540 30) → mux → draft.mp4
//   → tools/stoplist_long.mjs --draft → review_pack (tools/review_pack.mjs) + contact sheet → checks → out/long_squid_probe/draft/RESULT.txt
//   node tools/arena/squid_draft_local.mjs [--w 960 --fps 30 --sub draft]
import { spawnSync, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const W = +arg('--w', 960), FPS = +arg('--fps', 30), SUB = arg('--sub', 'draft'), OUT = join('out/long_squid_probe', SUB), RES = join(OUT, 'RESULT.txt'), POS = 'out/long_squid_probe/positions.json', t0 = Date.now();
const node = a => spawnSync(process.execPath, a, { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 27 });
const sleep = ms => execFileSync(process.execPath, ['-e', `setTimeout(()=>{},${ms})`]);
const log = []; const say = s => { log.push(s); console.log(s); };
const fin = (ok, msg) => { mkdirSync(OUT, { recursive: true }); writeFileSync(RES, `${ok ? 'OK' : 'ERROR'} — long_squid_probe ${SUB} ${W}×${Math.round(W * 9 / 16)} ${FPS} (local), ${((Date.now() - t0) / 60e3).toFixed(1)} min\n${msg}\n\n${log.join('\n')}\n`); console.log(readFileSync(RES, 'utf8')); process.exit(ok ? 0 : 1); };
const FLAG = 'C:/Users/PC/Documents/CheekyWhys/weird_rule_kid/RECORDING.flag';
const waitFlag = () => { for (;;) { if (!existsSync(FLAG)) return; const age = (Date.now() - statSync(FLAG).mtimeMs) / 60e3; if (age > 10) return; say(`recording flag fresh (${age.toFixed(1)} min) — waiting`); sleep(60e3); } };
try {
  mkdirSync(OUT, { recursive: true });
  waitFlag();
  const so = node(['tools/arena/sound_squid_probe.mjs', POS]); if (so.status) fin(false, 'sound: ' + so.stdout + so.stderr); say('sound:\n' + so.stdout.trim());
  waitFlag();
  const t1 = Date.now(), rn = node(['tools/arena/render_squid.mjs', OUT, String(W), String(FPS)]); say('render: ' + rn.stdout.trim().split('\n').slice(-2).join(' | ') + ` (${((Date.now() - t1) / 60e3).toFixed(1)} min)`);
  if (rn.status) fin(false, 'render: ' + rn.stdout.slice(-1500) + rn.stderr.slice(-1500));
  waitFlag();
  const silent = join(OUT, 'draft_silent.mp4'), final = join(OUT, `${SUB}.mp4`);
  const mx = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', silent, '-i', 'out/long_squid_probe/sound/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final], { encoding: 'utf8', windowsHide: true });
  if (mx.status) fin(false, 'mux: ' + mx.stderr);
  const st = node(['tools/stoplist_long.mjs', final, join(OUT, 'timeline.json'), ...(FPS >= 60 ? [] : ['--draft']), '--type', 'game', '--json', join(OUT, 'stoplist.json')]);
  mkdirSync(join(OUT, 'review'), { recursive: true });
  const at = ['0.6=ХУК', '3.3=RED', '3.9=ЯМАЙКА', '4.25=ВЫСТРЕЛ', '5.6=ЯМАЙКА УПАЛА', '9.0=ТОЛПА ИДЁТ', '12.3=ИТАЛИЯ ЧИХ', '12.9=ВЫСТРЕЛ IT', '18.9=СНАЙПЕР', '21.5=ПРИЦЕЛ',
    '22.3=ВЫСТРЕЛ NO', '23.3=НОРВЕГИЯ ПАДАЕТ', '27.5=МЕКСИКА БЕЖИТ', '29.6=ОГОНЬ', '30.4=ОСЫПАНИЕ', '32.3=NO WAY', '37.0=ТОЛПА', '42.0=НАЕЗД', '44.8=КОНЕЦ'];
  const rp = node(['tools/review_pack.mjs', final, join(OUT, 'timeline.json'), '--at', at.join(';'), '--max', '40', '--out', join(OUT, 'review'), '--stoplist', join(OUT, 'stoplist.json')]);
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', final, '-vf', 'fps=1,scale=320:-1,tile=9x5:padding=2', '-frames:v', '1', join(OUT, 'contact.jpg')], { windowsHide: true });
  const rc = node(['tools/arena/squid_red_check.mjs', POS]), cc = node(['tools/arena/squid_crowd_check.mjs', POS]);
  fin(st.status === 0, `${final}\nSTOP-LIST (long):\n${st.stdout.trim()}\n\nreview: ${rp.status ? 'ERROR ' + (rp.stderr || rp.stdout).slice(-400) : rp.stdout.trim().split('\n').slice(-2).join(' | ')}\n` +
    `${rc.stdout.trim().split('\n').slice(-1)[0]}\n${cc.stdout.trim().split('\n').slice(-1)[0]}`);
} catch (e) { fin(false, e.stack); }
