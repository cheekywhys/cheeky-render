// tools/arena/cloud_chain.mjs — the WHOLE cloud render of an arena round as ONE chain (CLAUDE.md «СТОРОЖ», 08.12):
//   cloud start (chunks) → wait for every chunk (local DONE.txt / cloud_error.log written by the hidden watchers) → join → mux our sound
//   → contact sheets → stop-list → loudness → <outDir>/<sub>/CHAIN_RESULT.txt. Exit 0 = OK, 1 = error (the reason is in CHAIN_RESULT.txt).
// Claude runs it with run_in_background, so its end wakes the session; nobody polls the cloud in between.
//   node tools/arena/cloud_chain.mjs --round tools/arena/rounds/long_ring_1.json --w 960 --h 540 --fps 30 --chunks 12 --sub draft3
//        [--narr out/long_ring_1/sound/narrator.wav] [--sfx out/long_ring_1/sound/sfx_mix.wav] [--name draft_v3.mp4]
//        [--timeout 90] (minutes for the cloud wait) [--skip-start] (chunks already done: test the rest of the chain without rendering)
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, rmSync, readdirSync, appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const a = process.argv.slice(2), A = {}; for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2), v = a[i + 1]; if (v === undefined || v.startsWith('--')) A[k] = true; else { A[k] = v; i++; } }
const roundFile = A.round, cfg = JSON.parse(readFileSync(roundFile, 'utf8')), base = cfg.outDir.split('/').pop();
const fps = +(A.fps || 60), K = +(A.chunks || 6), sub = A.sub || 'final', name = A.name || `${sub}.mp4`, tmo = +(A.timeout || 90) * 60e3;
const OUT = join(cfg.outDir, sub), LOG = join(OUT, 'chain.log'), RES = join(OUT, 'CHAIN_RESULT.txt');
mkdirSync(OUT, { recursive: true }); writeFileSync(LOG, ''); if (existsSync(RES)) rmSync(RES);
const t0 = Date.now(), stamp = () => `${((Date.now() - t0) / 60e3).toFixed(1)} min`;
const log = s => { const l = `[${stamp()}] ${s}`; console.log(l); appendFileSync(LOG, l + '\n'); };
const steps = [];
function finish(ok, why, extra = []) {
  const txt = [`${ok ? 'OK' : 'ERROR'} — ${base}/${sub}, ${stamp()}${why ? ': ' + why : ''}`, ...steps, ...extra].join('\n') + '\n';
  writeFileSync(RES, txt); console.log('\n===== CHAIN_RESULT =====\n' + txt); process.exit(ok ? 0 : 1);
}
const run = (what, cmd, args, opt = {}) => { log(`${what}: ${cmd} ${args.join(' ')}`);
  const r = spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26, ...opt }); const out = (r.stdout || '') + (r.stderr || '');
  appendFileSync(LOG, out); if (r.status !== 0) finish(false, `${what} failed (exit ${r.status})`, [out.trim().split('\n').slice(-8).join('\n')]); return out; };
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const frames = Math.round(cfg.dur * fps), per = Math.ceil(frames / K), clips = [];
for (let k = 0; k < K; k++) if (k * per < frames) clips.push(`out/${base}_c${k}`);

// 1) cloud start
if (!A['skip-start']) {
  for (const d of readdirSync('out')) if (d.startsWith(`${base}_c`) && /^\d+$/.test(d.slice(base.length + 2))) rmSync(join('out', d), { recursive: true, force: true });
  run('cloud start', process.execPath, ['tools/arena/cloud_chunks.mjs', 'start', '--round', roundFile, '--w', A.w || '1920', '--h', A.h || '1080', '--fps', String(fps), '--chunks', String(K), '--sub', sub]);
  steps.push(`cloud: ${clips.length} chunks dispatched`);
}
// 2) wait for the watchers (local files only)
for (;;) {
  const err = clips.find(c => existsSync(`${c}/cloud_error.log`)); if (err) finish(false, `cloud error in ${err}`, [readFileSync(`${err}/cloud_error.log`, 'utf8').trim().split('\n').slice(-8).join('\n')]);
  const done = clips.filter(c => existsSync(`${c}/DONE.txt`)).length;
  if (done === clips.length) break;
  if (Date.now() - t0 > tmo) finish(false, `timeout ${A.timeout || 90} min: ${done}/${clips.length} chunks done`);
  sleep(20e3);
}
steps.push(`cloud: all ${clips.length} chunks downloaded (${stamp()})`); log('all chunks done');
// 3) join
run('join', process.execPath, ['tools/arena/cloud_chunks.mjs', 'join', '--round', roundFile, '--chunks', String(K), '--sub', sub]);
const silent = join(OUT, 'draft_silent.mp4'), tl = join(OUT, 'timeline.json');
// 4) our sound
let video = silent;
if (A.narr || A.sfx) {
  const ins = [A.narr, A.sfx].filter(Boolean); video = join(OUT, name);
  const fc = ins.length === 2 ? '[1:a][2:a]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]' : '[1:a]alimiter=limit=0.95[a]';
  run('mux sound', 'ffmpeg', ['-v', 'error', '-y', '-i', silent, ...ins.flatMap(f => ['-i', f]), '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', video]);
}
const probe = run('probe', 'ffprobe', ['-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_packets', '-of', 'csv=p=0', video]).trim();
steps.push(`video: ${video} (${probe}), ${(readFileSync(video).length / 2 ** 20).toFixed(0)} MB`);
// 5) contact sheets: the whole video (15 frames) + the last 40 s
run('contact_1', 'ffmpeg', ['-v', 'error', '-y', '-i', video, '-vf', `select='not(mod(n\\,${Math.max(1, Math.floor(frames / 15))}))',scale=320:-1,tile=5x3`, '-frames:v', '1', join(OUT, 'contact_1.jpg')]);
run('contact_end', 'ffmpeg', ['-v', 'error', '-y', '-ss', String(Math.max(0, cfg.dur - 40)), '-i', video, '-vf', 'fps=1/2,scale=320:-1,tile=5x4', '-frames:v', '1', join(OUT, 'contact_end.jpg')]);
steps.push(`sheets: ${join(OUT, 'contact_1.jpg')}, ${join(OUT, 'contact_end.jpg')}`);
// 6) stop-list (red is a result, not a chain error)
log('stop-list');
const sl = spawnSync(process.execPath, ['tools/stoplist_check.mjs', video, tl, ...(A.h && +A.h < 1080 ? ['--draft'] : []), '--json', join(OUT, 'stoplist.json')], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 });
appendFileSync(LOG, (sl.stdout || '') + (sl.stderr || ''));
const lines = (sl.stdout || '').split('\n').filter(l => /^\d\. |^ИТОГ/.test(l.trim()));
if (lines.length < 9) finish(false, 'stop-list did not print 9 lines', [(sl.stdout || '') + (sl.stderr || '')]);
// 7) loudness (only when there is sound)
let loud = 'loudness: no sound';
if (video !== silent) { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', video, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 });
  const e = r.stderr || '', I = [...e.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(), P = [...e.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop(); loud = `loudness: ${I ? I[1] : '?'} LUFS, true peak ${P ? P[1] : '?'} dBFS`; }
steps.push(loud);
finish(true, '', ['STOP-LIST:', ...lines]);
