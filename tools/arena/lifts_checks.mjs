// tools/arena/lifts_checks.mjs — checks of a «ЛИФТЫ» round from positions.json (no video needed):
//   node tools/arena/lifts_checks.mjs <positions.json> [--selftest] [--json out.json]
// 1) TRAP_CHECK (LONG_RULES (А), the lifts version of trap_check): every frame, every ball in play (jumping / riding) is tested against
//    the hazards recomputed HERE from lifts_core (not taken from the physics events): broken glass under it, a tipping platform, a sinking
//    one, standing beside the glass, the lava jet. In a hazard and not «out» within 0.1 s → RED (time, country, trap).
//    Also: every landing on cracked glass breaks it exactly 0.5 s later (same rule for everybody).
//    --selftest: the same check on a doctored copy (SE kept riding after its glass broke, PT kept riding in the jet) — it MUST find both.
// 2) FALLS: from «out» to the plop in the lava ≥ 1.2 s (ENGINE card / LONG_RULES 2б).
// 3) CAMERA (scene meta, tools/arena/lifts_probe.html): zoom ≥ 1.00 always; every step in 0.3–0.5 s.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
await import('./lifts_worlds.js'); await import('./lifts_core.js');
const C = globalThis.LIFTS_CORE, argv = process.argv.slice(2), P0 = JSON.parse(readFileSync(argv[0], 'utf8'));
const opt = k => argv.includes(k) ? argv[argv.indexOf(k) + 1] : null;
function trap(P) {
  const R = { world: P.world, phase: P.phase, cracked: P.cracked, splash: P.splash, breaks: P.breaks }, r = P.r, red = [], seen = new Set();
  const outAt = (k, f) => { for (let j = f; j <= Math.min(P.frames.length - 1, f + Math.round(.1 * P.fps)); j++) if (P.frames[j][k][3] >= 3) return true; return false; };
  let frames = 0;
  for (let f = 0; f < P.frames.length; f++) { const t = f / P.fps;
    P.ids.forEach((id, k) => { const s = P.frames[f][k]; if (s[3] !== 1 && s[3] !== 2) return; frames++;
      const why = [];
      if (s[3] === 2 && s[6]) { const p = C.plat(R, s[6], t);
        if (p.gone) why.push('broken glass'); if (p.tilt) why.push('tipping platform'); if (p.sink) why.push('sinking platform');
        if (!p.tilt && Math.abs(s[0] - p.x) > p.w / 2 + .5) why.push('beside the glass'); }
      if (C.inSplash(R, t, s[0], s[1], r)) why.push('lava jet');
      for (const w of why) { const key = id + w; if (seen.has(key)) continue; if (!outAt(k, f)) { seen.add(key); red.push(`${t.toFixed(2)} s ${id}: ${w} — not out within 0.1 s`); } } }); }
  // cracked glass: breaks 0.5 s after the FIRST landing, whoever it is
  for (const id of P.cracked || []) { const l = P.events.find(e => e.type === 'land' && e.plat === id); const b = P.breaks[id];
    if (l && (b == null || Math.abs(b - (l.t + .5)) > .02)) red.push(`cracked ${id}: landing ${l.t} s, break ${b} (must be +0.5 s)`);
    if (!l && b != null) red.push(`cracked ${id} broke without a landing`); }
  return { red, frames };
}
const out = { trap: trap(P0) };
if (argv.includes('--selftest')) {   // doctor a copy: the check must catch these
  const D = JSON.parse(JSON.stringify(P0)), k = id => D.ids.indexOf(id), fps = D.fps;
  const se = D.events.find(e => e.type === 'out' && e.id === 'SE'), pt = D.events.find(e => e.type === 'out' && e.id === 'PT');
  for (const [ev, id] of [[se, 'SE'], [pt, 'PT']]) { const f0 = Math.round(ev.t * fps), keep = D.frames[f0 - 1][k(id)];
    for (let f = f0; f < f0 + Math.round(.6 * fps); f++) D.frames[f][k(id)] = [...keep.slice(0, 3), 2, 1, 1, keep[6]]; }
  // keep riding = the ball follows its platform (or stays) — position is irrelevant for broken glass; for the jet keep it in place
  out.selftest = trap(D); out.selftestOK = ['SE: broken glass', 'PT: lava jet'].every(w => out.selftest.red.some(x => x.includes(w)));
}
// falls
out.falls = P0.events.filter(e => e.type === 'out').map(e => { const p = P0.events.find(q => q.type === 'plop' && q.id === e.id); return { id: e.id, how: e.how, t: e.t, dur: p ? +(p.t - e.t).toFixed(2) : null }; });
out.fallRed = out.falls.filter(f => f.dur == null || f.dur < 1.2).map(f => `${f.id} fall ${f.dur} s < 1.2`);
// camera (from the scene)
{ const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/lifts_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
  const cam = await p.evaluate(q => { window.setData(q); const m = LIFTS.meta(), z = []; for (let i = 0; i < m.end * 30; i++) { const v = i / 30; z.push(v >= m.pick[0] && v < m.pick[1] ? 1 : LIFTS.cam(v).z); } return { z, shots: m.shots }; }, P0);
  await b.close();
  out.camera = { minZ: +Math.min(...cam.z).toFixed(3), maxZ: +Math.max(...cam.z).toFixed(3), shots: cam.shots.length };
  out.cameraRed = [...(out.camera.minZ < 1 ? [`zoom ${out.camera.minZ} < 1.00`] : [])]; }
const lines = [
  `TRAP_CHECK  ${out.trap.red.length ? 'КРАСНОЕ — ' + out.trap.red.length : 'OK'} (${out.trap.frames} ball-frames in play)${out.trap.red.length ? ': ' + out.trap.red.join('; ') : ''}`,
  ...(out.selftest ? [`SELFTEST    ${out.selftestOK ? 'OK — the check catches a doctored copy: ' : 'КРАСНОЕ — did not catch: '}${out.selftest.red.join('; ')}`] : []),
  `FALLS ≥1.2s ${out.fallRed.length ? 'КРАСНОЕ — ' + out.fallRed.join('; ') : 'OK — ' + out.falls.map(f => `${f.id} ${f.how} ${f.dur} s`).join(', ')}`,
  `CAMERA      ${out.cameraRed.length ? 'КРАСНОЕ — ' + out.cameraRed.join('; ') : 'OK'} — zoom ${out.camera.minZ}…${out.camera.maxZ}, ${out.camera.shots} steps` ];
console.log(lines.join('\n'));
if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(out, null, 1));
