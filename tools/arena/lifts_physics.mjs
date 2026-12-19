// tools/arena/lifts_physics.mjs — «ЛИФТЫ» physics, run ONCE per round → <outDir>/positions.json (LONG_RULES §3).
//   node tools/arena/lifts_physics.mjs tools/arena/rounds/long_lifts_probe.json
// The plan only says WHO jumps WHEN and to WHICH column (± a wished height, the landing spot), who walks / shoves. Everything that
// happens after is decided here by one rule for all (LONG_RULES (А)): a cracked platform breaks 0.5 s after a landing; a tipping
// platform throws off whoever stands on it; a sinking one drowns its riders; the lava jet knocks anybody in it; a landing beside the
// glass is a fall; a shove is a 1-D collision with friction. Nothing is switched off for anybody.
// Ball state per frame: [x, y, rot, st, sx, sy, plat] — st 0 queue/ledge, 1 jump, 2 ride, 3 out (sliding / falling), 4 finish, 5 gone.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
await import('./lifts_worlds.js'); await import('./lifts_core.js');
const C = globalThis.LIFTS_CORE, cfg = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const W = C.W_(cfg), r = cfg.r, FPS = cfg.fps || 60, DT = 1 / 240, DUR = cfg.dur;
const GF = 560, FRIC = 420, JT = .72;                       // fall gravity px/s², friction on the glass px/s², jump time s
const R = { world: cfg.world, phase: cfg.phase, cracked: cfg.cracked, splash: cfg.splash, threats: cfg.threats || [], breaks: {} };
const CHUTE = new Set(cfg.chute || []), SLIP = W.special === 'slippery' ? W.slip : 0, HOLE = W.hole;
// a threat hit → the fall it gives (one rule per threat kind, for everybody)
function knock(b, t, h) { if (h.kind === 'lava') return startFall(b, t, 'lava', b.st === 1 ? { vx: 160, vy: -420 } : { vx: (b.x < 960 ? 1 : -1) * 150, vy: -460 });
  if (h.kind === 'parrots') return startFall(b, t, 'parrots', { vx: h.dir * 300, vy: -260, spin: h.dir * 7 });
  if (h.kind === 'icicles') return startFall(b, t, 'icicle', { vx: 0, vy: 260, spin: 2.5 });
  if (h.kind === 'blackhole') { startFall(b, t, 'hole', { vx: 0, vy: 0 }); b.hole = { t0: t, x0: b.x, y0: b.y }; } }
const L = W.ledgeL, RR = W.ledgeR, ids = cfg.queue, events = [], ev = (t, type, o = {}) => events.push({ t: +t.toFixed(3), type, ...o });
const slotX = j => L.edge - r - 2 - j * (2 * r + 4), finX = j => RR.edge + r + 4 + (cfg.finFixed ? 0 : j) * (2 * r + 8);   // finFixed (long_lifts_1, owner 12.12): every finisher lands on the same spot by the corner; the scene moves the standing ones aside   // the jumps ledge→1 and 4→shore ≈ one column step
// --- ball state
const B = {}; ids.forEach((id, j) => B[id] = { id, st: 0, slot: j, x: slotX(j), y: L.stand - r, rot: 0, sx: 1, sy: 1, plat: null, off: 0, v: 0, vx: 0, vy: 0, spin: 0, landT: -9, hop: null });
const jumps = [...cfg.jumps].sort((a, b) => a.t - b.t), moves = cfg.moves || [], shoves = cfg.shoves || [];
let queueFront = 0, finCount = 0;
const platAt = (id, t) => C.plat(R, id, t);
function pickPlatform(k, t1, wantY) {   // the platform of column k whose top is nearest to wantY at the landing time (not broken)
  const [a, b] = C.idxRange(R, k, t1); let best = null;
  for (let i = a; i <= b; i++) { const p = platAt(`${k}:${i}`, t1); if (p.gone || p.tilt) continue; const d = Math.abs(p.y - wantY); if (!best || d < best.d) best = { p, d }; }
  return best && best.p;
}
// every fall is seen ≥ 1.2 s from «out» to the splash (ENGINE card): a fall that starts low gets a panic pop upward first (long_lifts_1, 12.12)
const AIR = 1.3, airVy = b => { const T = AIR - (b.hang || 0), h = W.lava + 6 - b.y; return (h - GF * T * T / 2) / T; };
function startFall(b, t, how, o = {}) {
  if (b.st === 3) return; b.st = 3; b.plat = null; b.vx = o.vx ?? 0; b.vy = o.vy ?? -140; b.spin = o.spin ?? (b.vx >= 0 ? 4.6 : -4.6); b.hang = o.hang ?? 0;
  if (how !== 'hole' && !CHUTE.has(b.id)) b.vy = Math.min(b.vy, airVy(b));
  b.outT = t; ev(t, 'out', { id: b.id, how, x: +b.x.toFixed(1), y: +b.y.toFixed(1) });
}
function rideXY(b, t) { const p = platAt(b.plat, t), [sx, sy] = C.surf(p, b.off); return [sx + Math.sin(p.tilt) * r, sy - Math.cos(p.tilt) * r, p]; }
const frames = [], NF = Math.round(DUR * FPS);
let tt = 0, nextRec = 0;
for (let step = 0; tt <= DUR + 1e-9; step++, tt = step * DT) {
  const t = tt;
  // --- jumps that start now
  for (const J of jumps) { if (J.done || t < J.t) continue; J.done = true; const b = B[J.id];
    if (b.st === 3 || b.st === 5) continue;
    const T = J.T || JT, t1 = J.t + T;
    let tgt;
    if (J.to === 'fin') tgt = { fin: true, x: finX(finCount++), y: RR.stand - r };
    else { const p = J.plat ? platAt(J.plat, t1) : pickPlatform(J.to, t1, J.y); tgt = { plat: p.id, off: J.off ?? 0 }; }
    const y1 = tgt.fin ? tgt.y : C.surf(platAt(tgt.plat, t1), tgt.off)[1] - r;   // the arc: higher for a jump up (it must come DOWN onto the glass)
    b.jump = { t0: t, t1, x0: b.x, y0: b.y, tgt, slip: J.slip, H: J.H ?? Math.max(95, 60 + .45 * Math.max(0, b.y - y1)) }; if (b.st === 0) { queueFront++; } b.st = 1; b.plat = null;
    ev(t, 'jump', { id: b.id, to: tgt.fin ? 'fin' : tgt.plat, tLand: +t1.toFixed(3) }); }
  // --- queue: the slot of each waiting ball follows the front (a little hop-walk)
  // the slot = the rank among the balls still waiting (so a ball may let the next one go first: «After you!», long_lifts_1)
  const waiting = ids.filter(id => B[id].st === 0);
  ids.forEach(id => { const b = B[id]; if (b.st !== 0) return; const want = slotX(waiting.indexOf(id));
    if (Math.abs(b.x - want) > .5) { const dir = Math.sign(want - b.x), d = Math.min(Math.abs(want - b.x), 105 * DT); b.x += dir * d; b.walk = (b.walk || 0) + d; } });
  for (const id of ids) { const b = B[id];
    if (b.st === 1) { const j = b.jump, u = Math.min(1, (t - j.t0) / (j.t1 - j.t0));
      let x1, y1; if (j.tgt.fin) { x1 = j.tgt.x; y1 = j.tgt.y; } else { const p = platAt(j.tgt.plat, j.t1); const s = C.surf(p, j.tgt.off); x1 = s[0]; y1 = s[1] - r; }
      b.x = j.x0 + (x1 - j.x0) * u; b.y = j.y0 + (y1 - j.y0) * u - 4 * j.H * u * (1 - u);
      const hit = C.inHazard(R, t, b.x, b.y, r); if (hit) { knock(b, t, hit); continue; }
      if (u >= 1) {
        if (j.tgt.fin) { b.st = 4; b.landT = t; ev(t, 'finish', { id }); continue; }
        const p = platAt(j.tgt.plat, t);
        if (p.gone || Math.abs(j.tgt.off) > p.w / 2) { startFall(b, t, 'miss', { vx: 60 }); continue; }
        b.st = 2; b.plat = p.id; b.off = j.tgt.off; b.v = 0; b.landT = t; b.slipV = SLIP ? (j.slip ?? (b.off >= 0 ? 1 : -1)) * SLIP : 0; ev(t, 'land', { id, plat: p.id, y: +p.y.toFixed(1), off: b.off });
        if (p.cracked && R.breaks[p.id] == null) { R.breaks[p.id] = +(t + .5).toFixed(4); ev(t, 'crack', { plat: p.id, by: id }); }
      } continue; }
    if (b.st === 2) {
      const p = platAt(b.plat, t);
      // walking on the platform (plan) / shoves (plan) / friction
      for (const m of moves) if (m.id === id && t >= m.t && t < m.t + m.d) b.off += (m.off - b.off) * Math.min(1, DT / Math.max(DT, m.t + m.d - t));
      for (const s of shoves) if (s.id === id && !s.done && t >= s.t) { s.done = true; b.v = s.v; ev(t, 'shove', { id, v: s.v }); }
      if (p.gone) { startFall(b, t, p.cracked ? 'crack' : 'gone', { vy: -60, vx: 0, hang: .22 }); continue; }
      if (p.sink) { startFall(b, t, 'sink', { vy: -40, vx: 0 }); continue; }
      if (p.tilt) { b.slideT ??= t; if (b.st !== 3) { b.st = 3; b.outT = t; ev(t, 'out', { id, how: 'tip', x: +b.x.toFixed(1), y: +b.y.toFixed(1) }); b.sliding = true; } }
      if (b.slipV) b.off += b.slipV * DT;   // slippery ice: the ball slides to the edge after every landing (~1 s from the middle)
      if (Math.abs(b.v) > 0) { const dv = (SLIP ? FRIC * .35 : FRIC) * DT; b.v = Math.abs(b.v) <= dv ? 0 : b.v - Math.sign(b.v) * dv; b.off += b.v * DT; }
      if (Math.abs(b.off) > p.w / 2) { const xy = rideXY(b, t); b.x = xy[0]; b.y = xy[1]; if (b.slipV && Math.abs(b.v) < 1) startFall(b, t, 'slip', { vx: b.slipV * 1.3, vy: -40, spin: Math.sign(b.slipV) * 4.6 }); else startFall(b, t, 'pushed', { vx: b.v * .8, vy: -60, spin: Math.sign(b.v || -1) * 4.6 }); continue; }
      const xy = rideXY(b, t); b.x = xy[0]; b.y = xy[1]; b.rot = p.tilt * .9;
      const hit = C.inHazard(R, t, b.x, b.y, r); if (hit) { knock(b, t, hit); continue; }   // lava: knocked toward the middle of the abyss (never into the cliffs)
      continue; }
    if (b.st === 3) {
      if (b.sliding && b.plat) {   // sliding down a tipping platform: g·sin(tilt) along the glass, then off the edge
        const p = platAt(b.plat, t); b.v += 900 * Math.sin(p.tilt) * DT; b.off += b.v * DT; const xy = rideXY(b, t); b.x = xy[0]; b.y = xy[1]; b.rot = p.tilt + b.off / r;
        if (Math.abs(b.off) > p.w / 2 || Math.abs(p.tilt) > 1.3) { b.sliding = false; b.plat = null; b.vx = b.v * Math.cos(p.tilt) * .7; b.vy = b.v * Math.sin(p.tilt) * .7; b.spin = Math.sign(b.v || 1) * 5; b.vy = Math.min(b.vy, airVy(b)); ev(t, 'offEdge', { id }); }
        continue; }
      if (b.hang > 0) { b.hang -= DT; continue; }
      if (b.hole) { const u = (t - b.hole.t0) / 1.7, a0 = Math.atan2(b.hole.y0 - HOLE[1], b.hole.x0 - HOLE[0]), d0 = Math.hypot(b.hole.x0 - HOLE[0], b.hole.y0 - HOLE[1]);   // pulled in a spiral into the hole, shrinking
        const d = d0 * (1 - C.sm(Math.min(1, u))), a = a0 + 7.5 * u * u; b.x = HOLE[0] + d * Math.cos(a); b.y = HOLE[1] + d * Math.sin(a) * .55; b.rot += 9 * DT * (1 + 3 * u); b.shrink = Math.max(.08, 1 - .92 * C.sm(Math.min(1, u)));
        if (u >= 1) { b.st = 5; b.goneT = t; ev(t, 'plop', { id: b.id, x: HOLE[0], y: HOLE[1] }); } continue; }
      if (CHUTE.has(b.id) && t - b.outT > .45) { b.vy = Math.min(b.vy + GF * DT, 120); b.vx *= 1 - 2 * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.rot *= 1 - 4 * DT;   // the parachute (US): a slow drop
        if (b.y > W.lava + 6) { b.st = 5; b.goneT = t; ev(t, 'plop', { id: b.id, x: +b.x.toFixed(1), y: W.lava }); } continue; }
      b.vy += GF * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.rot += b.spin * DT;
      if (b.y > W.lava + 6) { b.st = 5; b.goneT = t; ev(t, 'plop', { id, x: +b.x.toFixed(1), y: W.lava }); }
      continue; }
  }
  // --- 1-D collisions of two balls riding the same platform (equal masses: elastic, velocities exchanged)
  const riders = ids.map(id => B[id]).filter(b => b.st === 2);
  for (let a = 0; a < riders.length; a++) for (let c = a + 1; c < riders.length; c++) { const p = riders[a], q = riders[c]; if (p.plat !== q.plat) continue;
    const d = q.off - p.off; if (Math.abs(d) < 2 * r) { const n = Math.sign(d) || 1, rel = (p.v - q.v) * n; if (rel > 0) { const tmp = p.v; p.v = q.v; q.v = tmp; ev(t, 'hit', { a: p.id, b: q.id, v: +Math.abs(rel).toFixed(0) }); }
      const push = (2 * r - Math.abs(d)) / 2; p.off -= n * push; q.off += n * push; } }
  // --- squash on landings (visual, recorded)
  for (const id of ids) { const b = B[id], u = t - b.landT; const k = u >= 0 && u < .28 ? Math.sin(u / .28 * Math.PI) * (1 - u / .28) : 0; b.sx = (1 + .16 * k) * (b.shrink ?? 1); b.sy = (1 - .16 * k) * (b.shrink ?? 1); }
  // --- record
  if (t >= nextRec / FPS - 1e-9 && nextRec <= NF) { frames.push(ids.map(id => { const b = B[id]; return [+b.x.toFixed(1), +b.y.toFixed(1), +b.rot.toFixed(3), b.st, +b.sx.toFixed(3), +b.sy.toFixed(3), b.plat]; })); nextRec++; }
}
mkdirSync(cfg.outDir, { recursive: true });
const out = { world: cfg.world, fps: FPS, dur: DUR, r, ids, phase: cfg.phase, cracked: cfg.cracked, splash: cfg.splash, threats: cfg.threats || [], chute: cfg.chute || [], scuffle: cfg.scuffle || [], breaks: R.breaks, events, frames };
writeFileSync(join(cfg.outDir, 'positions.json'), JSON.stringify(out));
for (const e of events) if (e.type !== 'hit' || e.v > 30) console.log(e.t.toFixed(2).padStart(6), e.type.padEnd(7), JSON.stringify(Object.fromEntries(Object.entries(e).filter(([k]) => k !== 't' && k !== 'type'))));
console.log('frames', frames.length, '→', join(cfg.outDir, 'positions.json'));
