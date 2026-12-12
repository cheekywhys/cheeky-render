// tools/arena/lifts_checks.mjs — checks of a «ЛИФТЫ» round from positions.json (no video needed):
//   node tools/arena/lifts_checks.mjs <positions.json> [--selftest] [--json out.json]
// 1) TRAP_CHECK (LONG_RULES (А), the lifts version of trap_check): every frame, every ball in play (jumping / riding) is tested against
//    the hazards recomputed HERE from lifts_core (not taken from the physics events): broken glass under it, a tipping platform, a sinking
//    one, standing beside the glass, the lava jet. In a hazard and not «out» within 0.1 s → RED (time, country, trap).
//    Also: every landing on cracked glass breaks it exactly 0.5 s later (same rule for everybody).
//    --selftest: the same check on a doctored copy (SE kept riding after its glass broke, PT kept riding in the jet) — it MUST find both.
// 2) FALLS: from «out» to the plop in the lava ≥ 1.2 s (ENGINE card / LONG_RULES 2б).
// 3) CAMERA (scene meta, tools/arena/lifts_probe.html): zoom ≥ 1.00 always; no jerk (> 40 px/frame at 60 fps) outside the steps; close/wide share.
// 4) COLUMN 4: shore reach ≥ 90 % of the time; landing → shore jump ≤ 0.6 s (not the scuffle); no fall from it except lava / a shove.
// 5) BALL R: the ball radius on screen at 1920 — average over the game frames and in the hook.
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
// column 4 (ENGINE card 12.12): the shore in reach almost always; a ball on column 4 jumps to the shore within 0.6 s of landing
// (except the scuffle platform: there the shoves decide). Reach = a usable platform (no tilt / sink / break) within ±200 px of the shore top.
{ const R = { world: P0.world, phase: P0.phase, cracked: P0.cracked, splash: P0.splash, breaks: P0.breaks }, W = globalThis.LIFTS_WORLDS[P0.world], last = W.cols - 1;
  let ok = 0, n = 0; for (let t = 0; t < P0.dur; t += .05) { n++; if (C.platforms(R, t).some(p => p.k === last && !p.tilt && !p.sink && !p.gone && Math.abs(p.y - W.ledgeR.stand) <= 200)) ok++; }
  const sc = new Set((P0.scuffle || []).map(q => q.plat)), lands = P0.events.filter(e => e.type === 'land' && String(e.plat).startsWith(last + ':'));
  out.col4 = { reach: +(ok / n * 100).toFixed(1), dwell: lands.map(e => { const j = P0.events.find(q => q.type === 'jump' && q.id === e.id && q.t > e.t), o = P0.events.find(q => q.type === 'out' && q.id === e.id && q.t > e.t);
    return { id: e.id, plat: e.plat, scuffle: sc.has(e.plat), d: j ? +(j.t - e.t).toFixed(2) : null, out: o ? o.how : null }; }) };
  out.col4Red = [...(out.col4.reach < 90 ? [`shore reach ${out.col4.reach} % < 90`] : []), ...out.col4.dwell.filter(q => !q.scuffle && (q.d == null || q.d > .6)).map(q => `${q.id} waits ${q.d} s on ${q.plat}`),
    ...out.col4.dwell.filter(q => q.out && !['pushed', 'lava'].includes(q.out)).map(q => `${q.id} falls from column 4 (${q.out})`)]; }
// camera (from the scene)
{ const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/lifts_probe.html')).href); await p.waitForFunction('window.ready', { timeout: 60000 });
  // + the ball radius on screen at 1920 (= r·zoom; game frames only), the close / wide share and the smoothness: the biggest
  //   frame-to-frame move of the view centre in screen px (60 fps) outside the cuts (0 s, 8 s) and the event steps
  const cam = await p.evaluate(q => { window.setData(q); const m = LIFTS.meta(), z = [], g = []; let prev = null;
    for (let i = 0; i < m.end * 60; i++) { const v = i / 60; if (v >= m.pick[0] && v < m.pick[1]) { z.push(1); prev = null; continue; } const k = LIFTS.cam(v); z.push(k.z);
      const inStep = m.shots.some(s => v >= s.t - .02 && v <= s.t + s.d + .02), e = { v, z: k.z }; if (prev && !inStep) e.mv = Math.hypot(k.x - prev.x, k.y - prev.y) * k.z; g.push(e); prev = k; }
    // board over a ball (owner 12.12): at every game frame with a ball under the board, the board alpha must be ≤ .3
    const bad = []; let under = 0; for (let i = 0; i < m.end * 30; i++) { const v = i / 30; if (v >= m.pick[0] && v < m.pick[1]) continue; if (LIFTS.underBoard(v)) { under++; const a = 1 - .78 * LIFTS.boardCover(v); if (a > .3) bad.push(v.toFixed(2)); } }
    return { z, g, shots: m.shots, pick: m.pick, board: { under, bad } }; }, P0);
  await b.close();
  out.camera = { minZ: +Math.min(...cam.z).toFixed(3), maxZ: +Math.max(...cam.z).toFixed(3), shots: cam.shots.length };
  const G = cam.g, hook = G.filter(q => q.v < cam.pick[0]), mvs = G.filter(q => q.mv != null).map(q => q.mv), avg = a => a.reduce((s, q) => s + P0.r * q.z, 0) / a.length;
  out.ballR = { avg: +avg(G).toFixed(1), hook: +avg(hook).toFixed(1), hookMin: +Math.min(...hook.map(q => P0.r * q.z)).toFixed(1), close: Math.round(G.filter(q => q.z >= 1.4).length / G.length * 100), wide: Math.round(G.filter(q => q.z < 1.2).length / G.length * 100) };
  out.camera.maxMove = +Math.max(...mvs).toFixed(1); out.board = cam.board;
  out.cameraRed = [...(out.camera.minZ < 1 ? [`zoom ${out.camera.minZ} < 1.00`] : []), ...(out.camera.maxMove > 40 ? [`a jerk: ${out.camera.maxMove} px in one frame`] : [])]; }
const lines = [
  `TRAP_CHECK  ${out.trap.red.length ? 'КРАСНОЕ — ' + out.trap.red.length : 'OK'} (${out.trap.frames} ball-frames in play)${out.trap.red.length ? ': ' + out.trap.red.join('; ') : ''}`,
  ...(out.selftest ? [`SELFTEST    ${out.selftestOK ? 'OK — the check catches a doctored copy: ' : 'КРАСНОЕ — did not catch: '}${out.selftest.red.join('; ')}`] : []),
  `FALLS ≥1.2s ${out.fallRed.length ? 'КРАСНОЕ — ' + out.fallRed.join('; ') : 'OK — ' + out.falls.map(f => `${f.id} ${f.how} ${f.dur} s`).join(', ')}`,
  `CAMERA      ${out.cameraRed.length ? 'КРАСНОЕ — ' + out.cameraRed.join('; ') : 'OK'} — zoom ${out.camera.minZ}…${out.camera.maxZ}, ${out.camera.shots} steps, close (≥1.4) ${out.ballR.close} % / wide (<1.2) ${out.ballR.wide} % of the game, max move ${out.camera.maxMove} px/frame outside steps`,
  `COLUMN 4    ${out.col4Red.length ? 'КРАСНОЕ — ' + out.col4Red.join('; ') : 'OK'} — shore in reach ${out.col4.reach} % of the time; ${out.col4.dwell.map(q => `${q.id} ${q.d} s${q.scuffle ? ' (scuffle)' : ''}`).join(', ')}`,
  `BOARD       ${out.board.bad.length ? 'КРАСНОЕ — board opaque over a ball at ' + out.board.bad.slice(0, 8).join(', ') : 'OK'} — a ball under the board in ${out.board.under} frames (30 fps), the board see-through there`,
  `BALL R      ${out.ballR.avg} px on screen at 1920 on average (game frames), hook 0–3 s ${out.ballR.hook} px (min ${out.ballR.hookMin})` ];
console.log(lines.join('\n'));
if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(out, null, 1));
