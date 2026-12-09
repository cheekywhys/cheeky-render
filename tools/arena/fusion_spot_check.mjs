// tools/arena/fusion_spot_check.mjs — long_fusion_1: re-check ONLY given moments (owner 09.12: no whole-video timeline locally).
//   node tools/arena/fusion_spot_check.mjs <outDir> <t> [t …]   (each t → timeline of t−3 … t+3 s)
// For every must_see item of the round (data from the last full run: out/long_fusion_1/tlcheck_fix5/must_see.json windows, or the item's id)
// the hero FACE box must stay inside the 5 % margins (96 / 54 px on 1920×1080) in every frame of the window → OK / КРАСНОЕ with times.
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const [outDir, ...ts] = process.argv.slice(2); mkdirSync(outDir, { recursive: true });
const items = JSON.parse(readFileSync('out/long_fusion_1/tlcheck_fix5/must_see.json', 'utf8')).problems;
let red = 0;
for (const t of ts.map(Number)) {
  const d = join(outDir, `w_${t}`), a = Math.max(0, t - 3);
  execFileSync('node', ['tools/arena/render_fusion_full.mjs', '--timeline-only', d], { env: { ...process.env, START_SECONDS: String(a), MAX_SECONDS: '6' }, stdio: 'ignore' });
  const T = JSON.parse(readFileSync(join(d, 'timeline.json'), 'utf8'));
  const it0 = items.find(p => Math.abs(p.t - t) < 1), it = it0 && (Array.isArray(T.mustSee) ? T.mustSee : []).find(q => q.id === it0.id && q.from <= t && q.to >= t);
  // judged frames of the item = its last second before the capsules (must_see_check: from…to minus the effect windows → the last 30 frames)
  const j1 = it && Math.ceil(it.to * T.fps - 1e-6), j0 = j1 - T.fps;
  const ids = it ? [it.id] : [];
  // all heroes/balls with a face that are mid-jump (away from their seat) are judged too: the pair of the round
  const bad = {};
  for (let i = 0; i < T.frames; i++) {
    const tt = a + i / T.fps;
    const faces = [...(T.faces[i] || []), ...(T.balls[i] || []).filter(b => b.face).map(b => [...b.face, b.id])];
    for (const f of faces) {
      if (!ids.includes(f[4]) || !(Math.round(tt * T.fps) >= j0 && Math.round(tt * T.fps) < j1)) continue;
      if (f[0] < 96 || f[1] < 54 || f[2] > 1824 || f[3] > 1026) (bad[f[4]] ||= []).push(+tt.toFixed(2));
    }
  }
  const s = Object.entries(bad).map(([k, v]) => `${k} ${v.length} кадр. (${v[0]}–${v.at(-1)})`).join('; ');
  if (s) red++;
  console.log(`${t}: ${ids.join(',')} — ${s ? 'КРАСНОЕ — ' + s : 'OK — лицо внутри 5 % весь отрезок'}`);
}
console.log(red ? `SPOT: КРАСНОЕ — ${red} из ${ts.length}` : `SPOT: OK — ${ts.length} из ${ts.length}`);
process.exit(red ? 1 : 0);
