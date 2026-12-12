// tools/arena/lifts1_checks.mjs — the checks of long_lifts_1 (all 4 worlds; no video needed):  node tools/arena/lifts1_checks.mjs [--json out.json]
//   reads out/long_lifts_1/physics_<world>/positions.json and the scene tools/arena/lifts_1.html (camera, board, montage).
// 1) TRAP_CHECK per world (LONG_RULES (А)): every frame, every ball in play is tested against the hazards recomputed HERE from lifts_core
//    (broken glass, tipping / sinking platform, beside the platform, and EVERY world threat via inHazard: lava jet, parrots, icicles, black hole).
//    In a hazard and not «out» within 0.1 s → RED. Cracked glass breaks exactly 0.5 s after its first landing.
// 2) SELFTEST per world: a doctored copy (the first fall of each kind keeps riding) — the check MUST catch it.
// 3) FALLS: «out» → gone (plop) ≥ 1.2 s.
// 4) COLUMN 4 per world: the shore in reach ≥ 90 %; landing → shore jump ≤ 0.6 s (not a scuffle); no fall from it except a threat / a shove.
// 5) COLUMNS: falls spread over the columns — in a world with ≥ 4 falls no column takes > 50 % and no more than 3 falls in a row in one column.
// 6) CAMERA (scene): zoom ≥ 1; no jerk > 40 px/frame (60 fps) outside the hard cuts; close / wide share.  7) BOARD: never opaque over a ball.
// 8) REPEATS (owner: any trick at most 1–2 times): scripted tricks counted over the whole video; the same fall kind ≤ 3 times in a row.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
await import('./lifts_worlds.js'); await import('./lifts_core.js');
const C = globalThis.LIFTS_CORE, argv = process.argv.slice(2), opt = k => argv.includes(k) ? argv[argv.indexOf(k) + 1] : null;
const WORLDS = ['volcano', 'jungle', 'ice', 'space'], ALL = Object.fromEntries(WORLDS.map(w => [w, JSON.parse(readFileSync(`out/long_lifts_1/physics_${w}/positions.json`, 'utf8'))]));
const Rof = P => ({ world: P.world, phase: P.phase, cracked: P.cracked, splash: P.splash, threats: P.threats, breaks: P.breaks });
function trap(P) {
  const R = Rof(P), r = P.r, red = [], seen = new Set(); let frames = 0;
  const outAt = (k, f) => { for (let j = f; j <= Math.min(P.frames.length - 1, f + Math.round(.1 * P.fps)); j++) if (P.frames[j][k][3] >= 3) return true; return false; };
  for (let f = 0; f < P.frames.length; f++) { const t = f / P.fps;
    P.ids.forEach((id, k) => { const s = P.frames[f][k]; if (s[3] !== 1 && s[3] !== 2) return; frames++; const why = [];
      if (s[3] === 2 && s[6]) { const p = C.plat(R, s[6], t);
        if (p.gone) why.push('broken glass'); if (p.tilt) why.push('tipping platform'); if (p.sink) why.push('sinking platform');
        if (!p.tilt && Math.abs(s[0] - p.x) > p.w / 2 + .5) why.push('beside the platform'); }
      const hz = C.inHazard(R, t, s[0], s[1], r); if (hz) why.push(typeof hz === 'string' ? hz : (hz.kind || 'threat'));
      for (const w of why) { const key = id + w; if (seen.has(key)) continue; if (!outAt(k, f)) { seen.add(key); red.push(`${t.toFixed(2)} s ${id}: ${w} — not out within 0.1 s`); } } }); }
  for (const id of P.cracked || []) { const l = P.events.find(e => e.type === 'land' && e.plat === id), b = P.breaks[id];
    if (l && (b == null || Math.abs(b - (l.t + .5)) > .02)) red.push(`cracked ${id}: landing ${l.t} s, break ${b} (must be +0.5 s)`);
    if (!l && b != null) red.push(`cracked ${id} broke without a landing`); }
  return { red, frames }; }
function selftest(P) {   // the first fall of each threat / platform kind keeps riding 0.6 s after its «out»: the check must say so
  const D = JSON.parse(JSON.stringify(P)), k = id => D.ids.indexOf(id), fps = D.fps, kinds = new Map();
  for (const e of D.events) if (e.type === 'out' && !kinds.has(e.how) && !['pushed', 'slip'].includes(e.how)) kinds.set(e.how, e);
  for (const ev of kinds.values()) { const f0 = Math.round(ev.t * fps), keep = D.frames[f0 - 1][k(ev.id)]; for (let f = f0; f < Math.min(D.frames.length, f0 + Math.round(.6 * fps)); f++) D.frames[f][k(ev.id)] = [...keep.slice(0, 3), 2, 1, 1, keep[6]]; }
  const res = trap(D), want = [...kinds.values()].map(e => e.id); return { want, ok: want.every(id => res.red.some(x => x.includes(` ${id}:`))), red: res.red }; }
const out = { worlds: {} };
for (const w of WORLDS) { const P = ALL[w], W = globalThis.LIFTS_WORLDS[w], R = Rof(P), last = W.cols - 1, o = out.worlds[w] = {};
  o.trap = trap(P); o.self = selftest(P);
  o.falls = P.events.filter(e => e.type === 'out').map(e => { const p = P.events.find(q => q.type === 'plop' && q.id === e.id); return { id: e.id, how: e.how, t: e.t, dur: p ? +(p.t - e.t).toFixed(2) : null }; });
  o.fallRed = o.falls.filter(f => f.dur == null || f.dur < 1.2).map(f => `${f.id} fall ${f.dur} s < 1.2`);
  let ok = 0, n = 0; for (let t = 0; t < P.dur; t += .05) { n++; if (C.platforms(R, t).some(p => p.k === last && !p.tilt && !p.sink && !p.gone && Math.abs(p.y - W.ledgeR.stand) <= 200)) ok++; }
  const sc = new Set((P.scuffle || []).map(q => q.plat)), lands = P.events.filter(e => e.type === 'land' && String(e.plat).startsWith(last + ':'));
  o.col4 = { reach: +(ok / n * 100).toFixed(1), dwell: lands.map(e => { const j = P.events.find(q => q.type === 'jump' && q.id === e.id && q.t > e.t), x = P.events.find(q => q.type === 'out' && q.id === e.id && q.t > e.t);
    return { id: e.id, plat: e.plat, scuffle: sc.has(e.plat), d: j ? +(j.t - e.t).toFixed(2) : null, out: x ? x.how : null }; }) };
  o.col4Red = [...(o.col4.reach < 90 ? [`shore reach ${o.col4.reach} % < 90`] : []), ...o.col4.dwell.filter(q => !q.scuffle && !q.out && (q.d == null || q.d > .6)).map(q => `${q.id} waits ${q.d} s on ${q.plat}`),
    ...o.col4.dwell.filter(q => q.out && !['pushed', 'lava', 'parrots', 'icicle', 'hole'].includes(q.out)).map(q => `${q.id} falls from column 4 (${q.out})`)];
  // columns: where each fall happened (the platform the ball was on / jumped to at its «out»)
  const colOf = e => { const k = P.ids.indexOf(e.id), f = Math.round(e.t * P.fps); for (let j = f; j >= 0; j--) { const pl = P.frames[j][k][6]; if (pl) return +String(pl).split(':')[0]; } return 0; };
  const cols = P.events.filter(e => e.type === 'out').sort((a, b) => a.t - b.t).map(colOf); o.cols = cols;
  const cnt = [0, 0, 0, 0]; cols.forEach(c => cnt[c]++); let run = 1, maxRun = cols.length ? 1 : 0; for (let i = 1; i < cols.length; i++) { run = cols[i] === cols[i - 1] ? run + 1 : 1; maxRun = Math.max(maxRun, run); }
  o.colCnt = cnt; o.colRed = [...(cols.length >= 4 && Math.max(...cnt) / cols.length > .5 ? [`one column takes ${Math.max(...cnt)} of ${cols.length} falls`] : []), ...(maxRun > 3 ? [`${maxRun} falls in a row in one column`] : [])]; }
// camera + board (the whole video)
{ const puppeteer = createRequire(resolve('package.json'))('puppeteer-core');
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.goto(pathToFileURL(resolve('tools/arena/lifts_1.html')).href); await p.waitForFunction('window.ready', { timeout: 90000 });
  const cam = await p.evaluate(q => { window.setData(q); const m = LIFTS1.meta(), z = [], g = []; let prev = null;
    const hard = v => [m.pick[1], ...m.segs.map(s => s.v0), ...m.cuts].some(t => v >= t - .02 && v < t + 1 / 60 + .02);
    for (let i = 0; i < m.end * 60; i++) { const v = i / 60, a = LIFTS1.at(v); if (a.kind !== 'game' || a.g == null) { prev = null; continue; } const k = LIFTS1.cam(v); z.push(k.z);
      const e = { v, z: k.z }; if (prev && !hard(v)) e.mv = Math.hypot(k.x - prev.x, k.y - prev.y) * k.z; g.push(e); prev = k; }
    const bad = []; let under = 0; for (let i = 0; i < m.end * 30; i++) { const v = i / 30; if (LIFTS1.underBoard(v)) { under++; const a = 1 - .78 * LIFTS1.boardCover(v); if (a > .3) bad.push(v.toFixed(2)); } }
    const ct = LIFTS1.cueTimes(); m.award = { ...ct.award, dis: .25 }; m.plopMX = ct.worlds.jungle.plop.MX;
    m.recap = Object.fromEntries(m.segs.filter(s => s.kind === 'recap').map(s => [s.w, s.v0])); m.trans = Object.fromEntries(m.segs.filter(s => s.kind === 'trans').map(s => [s.w, s.v0]));
    return { z, g, m, board: { under, bad } }; }, ALL);
  await b.close(); out.meta = cam.m;
  const G = cam.g, mvs = G.filter(q => q.mv != null).map(q => q.mv), hook = G.filter(q => q.v < cam.m.pick[0]), avg = a => a.reduce((s, q) => s + ALL.volcano.r * q.z, 0) / a.length;
  const worst = G.filter(q => q.mv != null).sort((x, y) => y.mv - x.mv).slice(0, 3).map(q => `${q.v.toFixed(2)} s ${q.mv.toFixed(0)} px`);
  out.camera = { minZ: +Math.min(...cam.z).toFixed(3), maxZ: +Math.max(...cam.z).toFixed(3), maxMove: +Math.max(...mvs).toFixed(1), worst, close: Math.round(G.filter(q => q.z >= 1.4).length / G.length * 100), wide: Math.round(G.filter(q => q.z < 1.2).length / G.length * 100), ballR: +avg(G).toFixed(1), hookR: +avg(hook).toFixed(1) };
  out.cameraRed = [...(out.camera.minZ < 1 ? [`zoom ${out.camera.minZ} < 1.00`] : []), ...(out.camera.maxMove > 40 ? [`a jerk: ${worst.join(', ')}`] : [])]; out.board = cam.board; }
// repeats: the scripted tricks of the whole video (scheme + scene) and the fall kinds in a row
{ const tricks = { 'scuffle / shove': WORLDS.filter(w => ALL[w].events.some(e => e.type === 'shove')).length, parachute: (ALL.volcano.chute || []).length ? 1 : 0, calculator: 1, 'samba on ice': 1, '«after you» (waits on the ledge)': 1, 'Nepal quiet shot': WORLDS.length };
  const SCRIPT = { 'scuffle / shove': 3, 'Nepal quiet shot': 4 };   // the owner's scheme: three scuffles (№1–3) and Nepal in every world — the running line, not a trick
  const seq = WORLDS.flatMap(w => ALL[w].events.filter(e => e.type === 'out').sort((a, b) => a.t - b.t).map(e => e.how)); let run = 1, maxRun = 1, at = ''; for (let i = 1; i < seq.length; i++) { run = seq[i] === seq[i - 1] ? run + 1 : 1; if (run > maxRun) { maxRun = run; at = seq[i]; } }
  out.repeats = { tricks, maxRun, at }; out.repeatRed = [...Object.entries(tricks).filter(([k, n]) => n > (SCRIPT[k] ?? 2)).map(([k, n]) => `${k} ×${n}`), ...(maxRun > 3 ? [`${maxRun}× «${at}» in a row`] : [])]; }
const L = [];
for (const w of WORLDS) { const o = out.worlds[w];
  L.push(`[${w}] TRAP_CHECK ${o.trap.red.length ? 'КРАСНОЕ — ' + o.trap.red.length + ': ' + o.trap.red.slice(0, 4).join('; ') : 'OK'} (${o.trap.frames} ball-frames in play, threats ${(ALL[w].splash || []).length + (ALL[w].threats || []).length})`);
  L.push(`[${w}] SELFTEST   ${o.self.ok ? 'OK — catches a doctored copy (' + o.self.want.join(', ') + ' keep riding)' : 'КРАСНОЕ — did not catch ' + o.self.want.join(', ')}`);
  L.push(`[${w}] FALLS≥1.2s ${o.fallRed.length ? 'КРАСНОЕ — ' + o.fallRed.join('; ') : 'OK — ' + o.falls.map(f => `${f.id} ${f.dur}`).join(', ')}`);
  L.push(`[${w}] COLUMN 4   ${o.col4Red.length ? 'КРАСНОЕ — ' + o.col4Red.join('; ') : 'OK'} — shore in reach ${o.col4.reach} %`);
  L.push(`[${w}] COLUMNS    ${o.colRed.length ? 'КРАСНОЕ — ' + o.colRed.join('; ') : 'OK'} — falls К1–К4 ${o.colCnt.join('/')}, order ${o.cols.map(c => c + 1).join('')}`); }
L.push(`CAMERA     ${out.cameraRed.length ? 'КРАСНОЕ — ' + out.cameraRed.join('; ') : 'OK'} — zoom ${out.camera.minZ}…${out.camera.maxZ}, close ${out.camera.close} % / wide ${out.camera.wide} %, max move ${out.camera.maxMove} px/frame outside cuts; ball r ${out.camera.ballR} px (hook ${out.camera.hookR})`);
L.push(`BOARD      ${out.board.bad.length ? 'КРАСНОЕ — opaque over a ball at ' + out.board.bad.slice(0, 8).join(', ') : 'OK'} — a ball under the board in ${out.board.under} frames (30 fps)`);
L.push(`REPEATS    ${out.repeatRed.length ? 'КРАСНОЕ — ' + out.repeatRed.join('; ') : 'OK'} — ${Object.entries(out.repeats.tricks).map(([k, n]) => `${k} ×${n}`).join(', ')}; same fall kind in a row ≤ ${out.repeats.maxRun}`);
L.push(`MONTAGE    ${out.meta.segs.map(s => `${s.kind}${s.w ? ' ' + s.w : ''} ${s.v0}`).join(' | ')} | end ${out.meta.end.toFixed(1)}; cuts ${out.meta.cuts.map(c => c.toFixed(1)).join(', ')}; Nepal holds ${out.meta.holds.map(h => `${h.w} ${h.v0.toFixed(1)}–${h.v1.toFixed(1)}`).join(', ')}`);
console.log(L.join('\n'));
if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(out, null, 1));
const red = L.filter(l => l.includes('КРАСНОЕ')).length; process.exit(red ? 1 : 0);
