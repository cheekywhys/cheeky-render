// tools/arena/cloud_chunks.mjs — an arena round on the GitHub cloud in parallel chunks (each chunk = one workflow run on its own runner).
//   node tools/arena/cloud_chunks.mjs start --round tools/arena/rounds/test1.json --w 1920 --h 1080 --fps 60 --chunks 6 [--sub final]
//     copies <outDir>/positions.json → tools/arena/data/<name>_positions.json (the only data the cloud gets), then for every chunk k runs
//     `node tools/cloud_render.mjs start --clip <base>_c<k> --renderer tools/arena/render.mjs --start S --seconds L …` (code pushed once,
//     a hidden watcher per run downloads the silent chunk into out/<base>_c<k>/<sub>/draft_silent.mp4 + timeline.json).
//   node tools/arena/cloud_chunks.mjs join --round … --chunks 6 [--sub final]
//     when every chunk has DONE.txt: joins them (stream copy) → <outDir>/<sub>/draft_silent.mp4 + timeline.json + sheet.jpg
//   Chunk borders sit on frame borders (L = whole frames), so the joined video has exactly dur·fps frames.
//   ROUND other than test1: the workflow passes no ROUND, so the renderer is tools/arena/render_<name>.mjs (sets ROUND, imports render.mjs) or --renderer.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [cmd, ...rest] = process.argv.slice(2);
const A = {}; for (let i = 0; i < rest.length; i += 2) A[rest[i].replace(/^--/, '')] = rest[i + 1];
const cfg = JSON.parse(readFileSync(A.round || 'tools/arena/rounds/test1.json', 'utf8'));
const fps = +(A.fps || 60), K = +(A.chunks || 6), sub = A.sub || 'final', base = cfg.outDir.split('/').pop();
const frames = Math.round(cfg.dur * fps), per = Math.ceil(frames / K);
const chunk = k => ({ clip: `${base}_c${k}`, a: k * per, b: Math.min(frames, (k + 1) * per) });

if (cmd === 'start') {
  const renderer = A.renderer || (cfg.name === 'test1' ? 'tools/arena/render.mjs' : `tools/arena/render_${cfg.name}.mjs`);   // the workflow passes no ROUND: other rounds use a wrapper that sets it
  if (!existsSync(renderer)) { console.log(`no renderer ${renderer} (a wrapper that sets process.env.ROUND and imports render.mjs)`); process.exit(1); }
  mkdirSync('tools/arena/data', { recursive: true });
  copyFileSync(join(cfg.outDir, 'positions.json'), `tools/arena/data/${cfg.name}_positions.json`);
  for (let k = +(A.from || 0); k < Math.min(K, +(A.to ?? K - 1) + 1); k++) {   // --from k / --to k: resume after an interrupted start, or redo some chunks
    const c = chunk(k); if (c.a >= c.b) break;
    const S = (c.a / fps).toFixed(6), L = ((c.b - c.a) / fps).toFixed(6);
    console.log(`chunk ${k}: frames ${c.a}–${c.b - 1} (${S} s + ${L} s) → ${c.clip}`);
    execFileSync(process.execPath, ['tools/cloud_render.mjs', 'start', '--clip', c.clip, '--renderer', renderer, '--w', A.w || '1920', '--h', A.h || '1080',
      '--fps', String(fps), '--start', S, '--seconds', L, '--sub', sub, '--name', 'draft_silent.mp4', '--prefix', base], { stdio: 'inherit', windowsHide: true });
  }
  console.log(`all dispatched; when out/${base}_c*/DONE.txt exist: node tools/arena/cloud_chunks.mjs join --round ${A.round || 'tools/arena/rounds/test1.json'} --chunks ${K} --sub ${sub}`);
} else if (cmd === 'join') {
  const dirs = []; for (let k = 0; k < K; k++) { const c = chunk(k); if (c.a >= c.b) break; if (!existsSync(`out/${c.clip}/DONE.txt`)) { console.log(`chunk ${k} not done (out/${c.clip}/DONE.txt)`); process.exit(1); } dirs.push(`out/${c.clip}/${sub}`); }
  const r = spawnSync(process.execPath, ['tools/arena/render.mjs', '--concat', join(cfg.outDir, sub), ...dirs], { stdio: 'inherit' }); process.exit(r.status);
} else console.log('usage: node tools/arena/cloud_chunks.mjs start|join --round <round.json> --w 1920 --h 1080 --fps 60 --chunks 6 [--sub final]');
