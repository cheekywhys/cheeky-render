// spot check of changed spots only (CLAUDE.md: ±3 s): faces p.10 (same mouth > 30 %, silent open > 0.5 s) + must_see_check on each window
import { execFileSync, spawnSync } from 'node:child_process'; import { readFileSync } from 'node:fs'; import { join } from 'node:path';
const [out, ...ts] = process.argv.slice(2); const OPEN = /^(grinT|yellT|roarT|smirkT|biteT|gulpT|clenchP|laughP|wheeP|gaspP|ohP|tongueP|lickP|dizzyP|smileF|smirkF|laugh|grin|roar|bite|scream|chatter|o_big)$/;
for (const t of ts.map(Number)) { const a = Math.max(0, t - 3), d = join(out, `w_${t}`);
  execFileSync('node', ['tools/arena/render_fusion_full.mjs', '--timeline-only', d], { env: { ...process.env, START_SECONDS: String(a), MAX_SECONDS: '6' }, stdio: 'ignore' });
  const T = JSON.parse(readFileSync(join(d, 'timeline.json'), 'utf8')), F = T.fps, FL = T.faceLog, SP = T.speech || [];
  const st = SP.length && SP[0].start > 6.5 ? a : 0;   // speech times absolute or relative to the window
  const speaks = (id, f) => { const tt = f / F + a - st; return SP.some(l => (l.who === id || l.who === 'CROWD') && tt >= l.start - .05 && tt < l.end + .1); };
  let open = [], worst = 0; const per = Array.from({ length: T.frames }, () => []);
  for (const [id, runs] of Object.entries(FL)) { let s = -1, prev = -1; const fl = f => { if (s >= 0 && (f - s) / F > .5) open.push(`${id} ${(a + s / F).toFixed(2)}–${(a + f / F).toFixed(2)}`); s = -1; };
    for (const [r0, r1, m] of runs) { if (r0 !== prev) fl(prev); for (let f = r0; f < Math.min(r1, T.frames); f++) { per[f].push(m); if (OPEN.test(m) && !speaks(id, f)) { if (s < 0) s = f; } else fl(f); } prev = Math.min(r1, T.frames); } fl(prev); }
  for (const ms of per) if (ms.length >= 4) { const c = {}; for (const m of ms) c[m] = (c[m] || 0) + 1; worst = Math.max(worst, Math.max(...Object.values(c)) / ms.length); }
  const ms = spawnSync('node', ['tools/must_see_check.mjs', join(d, 'timeline.json')], { encoding: 'utf8' }).stdout.trim().split('\n')[0];
  console.log(`${t} (${a}–${a + 6} с): рот открыт молча > 0.5 с: ${open.length}${open.length ? ' — ' + open.slice(0, 4).join('; ') : ''}; один рот макс. ${(worst * 100).toFixed(0)} %; must_see: ${ms}`); }