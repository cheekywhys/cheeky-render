// tools/arena/lifts_plan.mjs — long_lifts_1: the scheme (who, where, why) → a round plan per world: WHEN each ball jumps and to WHICH
// platform, found by searching the platform timetable (lifts_core). The plan never says who falls: the physics (lifts_physics.mjs) runs
// the plan with the same rules for everybody, and this script then checks that the physics gave what the scheme asks (who / how / column).
// Ways to steer an outcome are only the honest ones (LONG_RULES (А)): the moment of a jump, which platform, the start time of a threat,
// a shove. Threats are never switched off: every planned move of every ball is checked against every threat already placed, and a new
// threat is placed only where it hits nobody but its victim.
//   node tools/arena/lifts_plan.mjs <world> [--quiet]   (scheme: tools/arena/rounds/long_lifts_1_scheme.mjs)
//   → tools/arena/rounds/long_lifts_1_<world>.json, out/long_lifts_1/physics_<world>/positions.json, a table: expected vs physics
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
await import('./lifts_worlds.js'); await import('./lifts_core.js');
const C = globalThis.LIFTS_CORE, WORLDS = globalThis.LIFTS_WORLDS;
const { SCHEME } = await import(pathToFileURL(resolve('tools/arena/rounds/long_lifts_1_scheme.mjs')).href);
const world = process.argv[2], S = SCHEME[world], W = WORLDS[world], r = 44, JT = .72, DT = .05;
if (!S) { console.log('no scheme for', world); process.exit(1); }
let seed = S.seed || 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const R = { world, phase: S.phase, cracked: [], splash: [...(S.emptySplash || [])], threats: [...(S.empty || [])], breaks: {} };
const L = W.ledgeL, RR = W.ledgeR, TH = W.threat, SLIP = W.special === 'slippery' ? W.slip : 0;
const slotX = j => L.edge - r - 2 - j * (2 * r + 4), finX = j => RR.edge + r + 4 + j * (2 * r + 8);
const spd = k => C.speedOf(W, k), K_ = id => +id.split(':')[0];
const py = (id, t) => { const [k, i] = id.split(':').map(Number); return C.yOf(R, k, i, t); };
const occ = {}, segs = [], jumps = [], moves = [], shoves = [], scuffle = [], chute = [], expect = {}, notes = [];
let finCount = 0;
// ---------- what a platform does
function platOK(id, t0, t1) {   // no tipping / sinking / off the visible band in [t0, t1]
  const k = K_(id); for (let t = t0; t <= t1 + 1e-9; t += DT) { const y = py(id, t); if (C.tiltAt(R, k, y) || C.sinking(R, k, y) || y < 120 || y > 975) return false; } return true; }
const tipTime = (id, t0) => { const k = K_(id); if (W.dirs[k] > 0) return null; return t0 + (py(id, t0) - C.TIP_Y) / spd(k); };
const sinkTime = (id, t0) => { const k = K_(id); if (W.dirs[k] < 0) return null; return t0 + (W.lava - 22 - py(id, t0)) / spd(k); };
const free = (id, t0, t1, who, host) => !(occ[id] || []).some(([a, b, w]) => w !== who && w !== host && a < t1 + .5 && b > t0 - .5) && !R.cracked.includes(id);
const cands = (k, t, wantY, tol, down = tol) => { const [a, b] = C.idxRange(R, k, t), out = []; for (let i = a; i <= b; i++) { const id = `${k}:${i}`, y = py(id, t); if (y - wantY <= down && wantY - y <= tol) out.push({ id, y, d: Math.abs(y - wantY) }); } return out.sort((p, q) => p.d - q.d); };
// ---------- where a planned ball is (for the threat checks)
function segPos(s, t) {
  if (s.ride) { const off = s.off + (s.slip || 0) * (t - s.t0); return [W.colX[K_(s.ride)] + off, py(s.ride, t) - r]; }
  const u = (t - s.t0) / (s.t1 - s.t0), x1 = s.x1 ?? (W.colX[K_(s.to)] + s.off1), y1 = s.y1 ?? (py(s.to, s.t1) - r);
  return [s.x0 + (x1 - s.x0) * u, s.y0 + (y1 - s.y0) * u - 4 * s.H * u * (1 - u)]; }
// only the moments when some threat is in its hit phase can hurt (speed: the search calls this a lot)
const hitWins = () => [...R.splash.map(e => [e.t + TH.warn, e.t + TH.warn + (TH.hit || .8) + .6]), ...R.threats.map(e => [e.t + TH.warn, e.t + TH.warn + TH.hit])];
const segHit = (s, t0 = s.t0, t1 = s.t1) => { const ws = hitWins().filter(([a, b]) => a < t1 && b > t0); if (!ws.length) return null;
  for (let t = t0; t <= t1 + 1e-9; t += (ws.some(([a, b]) => t >= a - DT && t <= b + DT) ? .008 : DT)) { if (!ws.some(([a, b]) => t >= a - DT && t <= b + DT)) continue; const [x, y] = segPos(s, t); if (C.inHazard(R, t, x, y, r)) return t; } return null; };
const zoneOK = cy => TH.kind === 'lava' ? cy > 690 - r * .6 + 18 : TH.kind === 'icicles' ? cy - r < TH.y1 - 40 && cy > 200 : Object.values(TH.bands).some(([a, c]) => cy > a + 20 && cy < c - 20);
const jumpH = (y0, y1) => Math.max(95, 60 + .45 * Math.max(0, y0 - y1));
// a new threat must hit nobody already planned (except the victim)
function threatClean(who, ev) { const keep = [R.splash, R.threats]; if (TH.kind === 'lava') R.splash = [ev]; else R.threats = [ev];   // only the NEW threat (old ones already hit their own victims)
  let ok = true; for (const s of segs) if (s.id !== who && segHit(s) != null) { ok = false; break; } [R.splash, R.threats] = keep; return ok; }
// ---------- the route search (depth first, a few options per column)
function route(b, ctx) {   // b = item; ctx = { t, x, y, rank } at the ledge → { segs, jumps, fall } or null
  const out = { segs: [], jumps: [], moves: [], events: [] };
  const K = b.col ?? -1, victimAt = k => b.out !== 'pass' && k === K;
  function onPlat(k, id, tL, off, depth) {
    const sl = SLIP ? (b.slips?.[k] ?? (off >= 0 ? 1 : -1)) * SLIP : 0;   // the same default as the physics
    const ride = (t1) => ({ id: b.id, ride: id, off, slip: sl, t0: tL, t1 });
    const edgeT = sl ? tL + (W.plat.w / 2 - Math.sign(sl) * off) / Math.abs(sl) : Infinity;   // slippery: off the edge at this time
    if (victimAt(k)) return victim(k, id, tL, off, sl, edgeT, ride);
    if (b.scuffleHost && k === b.scuffleHost.col && !b._hosted) { /* the host waits for the guest: a long dwell is asked in b.dwell */ }
    const dw = (b.dwell && b.dwell[k]) || (k === 3 ? [.3, .6] : SLIP ? [.35, Math.min(1.0, edgeT - tL - .12)] : [b.dmin ?? (.6 + .7 * rnd()), 4.5]);
    if (k === 3) {   // column 4: the shore is in reach — jump at once (0.3–0.6 s)
      for (let tj = tL + dw[0]; tj <= tL + dw[1] + 1e-9; tj += DT) { const y = py(id, tj); if (Math.abs(y - RR.stand) > 85 || !platOK(id, tL, tj)) continue;
        const s1 = ride(tj); if (segHit(s1) != null) return null;
        const x0 = segPos(s1, tj)[0], fx = finX(finCount), jseg = { id: b.id, t0: tj, t1: tj + JT, x0, y0: y - r, x1: fx, y1: RR.stand - r, H: jumpH(y - r, RR.stand - r) };
        if (segHit(jseg) != null) continue;
        out.segs.push(s1, jseg); out.jumps.push({ id: b.id, t: +tj.toFixed(3), to: 'fin' }); out.fin = tj + JT; return true; }
      return null; }
    let tries = 0;
    for (let tj = tL + dw[0]; tj <= tL + dw[1] + 1e-9; tj += DT) {
      if (!platOK(id, tL, tj) || tj >= edgeT - .05) break;
      const s1 = ride(tj); if (segHit(s1) != null) return null;
      const [x0, y0] = segPos(s1, tj), tl = tj + JT;
      for (const q of cands(k + 1, tl, py(id, tj), b.reach || 75, b.down || 140)) {
        if (!free(q.id, tl, tl + 1.2, b.id, k + 1 === b.col || b.follow ? b.guestOf : null) || !platOK(q.id, tl, tl + (k + 1 === 3 ? .7 : victimAt(k + 1) ? .9 : 1.0))) continue;
        if (b.only && b.only[k + 1] && b.only[k + 1] !== q.id) continue;
        if (victimAt(k + 1) && b.out === 'threat' && !b.inFlight && !zoneOK(q.y - r)) continue;   // the victim must stand where the threat reaches
        if (k + 1 === 3 && Math.abs(py(q.id, tl + .45) - RR.stand) > 80) continue;   // column 4: the shore is always in reach (card) — victims too
        if (victimAt(k + 1) && (b.out === 'tip' || b.out === 'sink')) { const w = b.wait || [1.6, 4.5], te = b.out === 'tip' ? tipTime(q.id, tl) : sinkTime(q.id, tl); if (te == null || te - tl < w[0] || te - tl > w[1]) continue; }
        if (process.env.DBG === b.id && b.only && b.only[k + 1] === q.id) console.log('guest cand', k + 1, q.id, tl.toFixed(2), 'win', b.landIn[k + 1].map(x => x.toFixed(2)).join('..'), 'dy', (q.y - py(id, tj)).toFixed(0));
        if (b.landIn && b.landIn[k + 1] && (tl < b.landIn[k + 1][0] || tl > b.landIn[k + 1][1])) continue;
        const off1 = b.offs?.[k + 1] ?? Math.round((rnd() - .5) * 30), jseg = { id: b.id, t0: tj, t1: tl, x0, y0, to: q.id, off1, H: jumpH(y0, q.y - r) };
        if (segHit(jseg) != null) continue;
        const n = { s: out.segs.length, j: out.jumps.length, m: out.moves.length };
        out.segs.push(s1, jseg); out.jumps.push({ id: b.id, t: +tj.toFixed(3), to: k + 1, plat: q.id, off: off1, ...(b.slips?.[k + 1] ? { slip: b.slips[k + 1] } : {}) });
        if (onPlat(k + 1, q.id, tl, off1, depth + 1)) return true;
        out.segs.length = n.s; out.jumps.length = n.j; out.moves.length = n.m;
        if (++tries > (b.tries || 12)) return null; tj += .3; break; } }
    return null; }
  function victim(k, id, tL, off, sl, edgeT, ride) {
    const how = b.out, occUntil = t => { out.occ = [id, tL, t]; };
    if (how === 'crack') { if ((occ[id] || []).length || !platOK(id, tL, tL + .8)) return null; const s = ride(tL + .5); if (segHit(s) != null) return null;
      out.segs.push(s); out.cracked = id; out.fall = { t: tL + .5, how: 'crack' }; occUntil(1e9); return true; }
    if (how === 'tip' || how === 'sink') { const te = how === 'tip' ? tipTime(id, tL) : sinkTime(id, tL); const w = b.wait || [1.6, 4.5];
      if (process.env.DBG === b.id) console.log('tip/sink try', id, tL.toFixed(2), 'wait', te == null ? null : (te - tL).toFixed(2), 'y', py(id, tL).toFixed(0)); if (te == null || te - tL < w[0] || te - tL > w[1]) return null; const s = ride(te); if (segHit(s) != null) return null;
      out.segs.push(s); out.fall = { t: te, how }; occUntil(te + 2); return true; }
    if (how === 'slip') { if (!sl || !platOK(id, tL, edgeT + .1)) return null; const s = ride(edgeT); if (segHit(s) != null) return null;
      out.segs.push(s); out.fall = { t: edgeT, how: 'slip' }; occUntil(edgeT + 1); return true; }
    if (b.guestOf && (how === 'pushed' || how === 'lunge')) { const H = b._host; if (H.next != null && H.next < tL + 1.7) return null;   // a scuffle on the host's platform
      if (how === 'pushed') { if (!platOK(id, tL, tL + 1.8)) return null; out.shoves = [{ id: b.id, t: +(tL + .8).toFixed(3), v: 160 }, { id: H.id, t: +(tL + 1.1).toFixed(3), v: -300 }]; out.fall = { t: tL + 1.35, how: 'pushed', tol: 1 }; }
      else { if (!platOK(id, tL, tL + 1.3) || H.end < tL + 2.0) return null; out.shoves = [{ id: b.id, t: +(tL + .6).toFixed(3), v: 380 }]; out.hop = { id: H.id, t: +(tL + .6).toFixed(3), to: k, plat: id, off: -30, T: .55, H: 70 }; out.fall = { t: tL + 1.0, how: 'pushed', tol: 1 }; }
      out.segs.push(ride(out.fall.t)); occUntil(out.fall.t + 1); return true; }
    if (how === 'threat' && b.inFlight) {   // CH: waits (calculating), jumps «by the numbers» — the flock catches him in the air
      const dw = b.dwell[k];
      for (let tj = tL + dw[0]; tj <= tL + dw[1] + 1e-9; tj += DT) { if (!platOK(id, tL, tj)) break; const s1 = ride(tj); if (segHit(s1) != null) return null;
        const [x0, y0] = segPos(s1, tj), tl = tj + JT;
        for (const q of cands(k + 1, tl, py(id, tj), 75)) { if (!free(q.id, tl, tl + 1.2, b.id) || !platOK(q.id, tl, tl + 1.0)) continue;
          const jseg = { id: b.id, t0: tj, t1: tl, x0, y0, to: q.id, off1: 0, H: jumpH(y0, q.y - r) }; if (segHit(jseg) != null) continue;
          const save = b.leads; b.leads = Array.from({ length: 40 }, (_, i) => +(-1.9 + i * .05).toFixed(2)).map(x => x + tj - tL);
          const ev = makeThreat(k, 0, 0, tL, jseg); b.leads = save; if (!ev) continue;
          out.segs.push(s1, { ...jseg, t1: ev.hitT }); out.jumps.push({ id: b.id, t: +tj.toFixed(3), to: k + 1, plat: q.id, off: 0 }); out.threat = ev.ev; out.fall = { t: ev.hitT, how: ev.how }; occUntil(tj); return true; } }
      return null; }
    if (how === 'threat') {   // the threat starts so it catches the victim here (standing or, inFlight, in the jump to the next column)
      const stayT = Math.min(edgeT - .05, tL + 2.6); if (!platOK(id, tL, Math.min(stayT, tL + 1.6))) return null;
      const s = ride(stayT), [cx, cy] = segPos(s, tL + .3);
      const ev = makeThreat(k, cx, cy, tL, s);
      if (!ev) return null; out.threat = ev.ev; out.segs.push({ ...s, t1: ev.hitT }); out.fall = { t: ev.hitT, how: ev.how }; occUntil(ev.hitT + 1.5); return true; }
    return null; }
  function makeThreat(k, cx, cy, tL, s) {   // try lead times; keep the first that hits the victim and nobody else
    const kind = TH.kind, how = { lava: 'lava', parrots: 'parrots', icicles: 'icicle', blackhole: 'hole' }[kind];
    const leads = b.leads ? b.leads : b.lead != null ? [b.lead] : kind === 'lava' ? (k === 3 ? [-.6, -.5, -.4] : [.1, .2, .3, .45]) : kind === 'icicles' ? [-.35, -.25, -.15] : k === 3 ? [-.75, -.65, -.55] : [-.2, -.1, 0, .15, .3];
    for (const lead of leads) {
      let ev; if (kind === 'lava') ev = { col: k, t: +(tL + lead).toFixed(3) }; else if (kind === 'icicles') ev = { col: k, t: +(tL + lead).toFixed(3) };
      else { let cyy = cy; if (s.to) { cyy = segPos(s, (s.t0 + s.t1) / 2)[1]; } const band = Object.entries(TH.bands).find(([, [a, c]]) => cyy > a + 6 && cyy < c - 6); if (!band) return null; ev = { band: band[0], dir: b.dir ?? (rnd() < .5 ? 1 : -1), t: +(tL + lead).toFixed(3) }; }
      const list = kind === 'lava' ? R.splash : R.threats; list.push(ev);
      const hitT = segHit(s, tL, s.t1), ok = hitT != null && threatClean(b.id, ev);
      if (process.env.DBG === b.id) console.log('threat try', k, tL.toFixed(2), JSON.stringify(ev), 'cy', cy.toFixed(0), 'hit', hitT); list.pop(); if (ok) return { ev, hitT, how }; }
    return null; }
  // the ledge → column 1
  const t0 = ctx.t, dwL = b.ledgeWait || [0, 2.5];
  for (let tj = t0 + dwL[0]; tj <= t0 + dwL[1] + 1e-9; tj += DT) { const tl = tj + JT;
    for (const q of cands(0, tl, L.stand, b.first ? 400 : 55, b.first ? 400 : 110)) {
      if (victimAt(0) && b.out === 'threat' && !b.inFlight && !zoneOK(q.y - r)) continue;
      if (b.first && q.id !== b.first.plat) continue;
      if (!free(q.id, tl, tl + 1.2, b.id, b.col === 0 || b.follow ? b.guestOf : null) || !platOK(q.id, tl, tl + 1.0)) continue;
      if (b.only && b.only[0] && b.only[0] !== q.id) continue;
      if (b.landIn && b.landIn[0] && (tl < b.landIn[0][0] || tl > b.landIn[0][1])) continue;
      const x0 = slotX(ctx.rank), y0 = L.stand - r, off1 = b.first ? b.first.off : b.offs?.[0] ?? Math.round((rnd() - .5) * 30);
      const jseg = { id: b.id, t0: tj, t1: tl, x0, y0, to: q.id, off1, H: b.H || jumpH(y0, q.y - r) }; if (segHit(jseg) != null) continue;
      out.segs = [jseg]; out.jumps = [{ id: b.id, t: +tj.toFixed(3), to: 0, plat: q.id, off: off1, ...(b.first?.T ? { T: b.first.T } : {}), ...(b.H ? { H: b.H } : {}), ...(b.slips?.[0] ? { slip: b.slips[0] } : {}) }]; out.moves = [];
      if (b.first) { jseg.t1 = tj + b.first.T; }
      if (onPlat(0, q.id, b.first ? tj + b.first.T : tl, off1, 0)) return out; } }
  return null;
}
// ---------- commit a found route
function commit(b, rt) {
  segs.push(...rt.segs); jumps.push(...rt.jumps); moves.push(...(rt.moves || []));
  for (const s of rt.segs) if (s.ride) (occ[s.ride] = occ[s.ride] || []).push([s.t0, s.t1, b.id]);
  if (rt.occ) (occ[rt.occ[0]] = occ[rt.occ[0]] || []).push([rt.occ[1], rt.occ[2], b.id]);
  if (rt.cracked) R.cracked.push(rt.cracked);
  if (rt.threat) (TH.kind === 'lava' ? R.splash : R.threats).push(rt.threat);
  if (rt.fin) finCount++;
  if (rt.shoves) shoves.push(...rt.shoves); if (rt.hop) jumps.push(rt.hop);
  if (b.lunge) shoves.push({ id: b.id, t: +(b._host.next).toFixed(3), v: b.lunge });   // BR in space: lunges at the host the moment the host jumps to the shore
  if (b.guestOf) scuffle.push({ plat: b.only[b.col], ids: [b._host.id, b.id] });
  expect[b.id] = rt.fall ? { how: rt.fall.how, col: b.col + 1, t: +rt.fall.t.toFixed(2), ...(rt.fall.tol ? { tol: rt.fall.tol } : {}) } : { how: 'finish', t: +rt.fin.toFixed(2) };
}
// ---------- owner 12.12: no two events at once — a fall ≥ 3 s from any other fall and ≥ 1.5 s from any finish (b.near: ids exempt, scripted pairs)
const spaced = (b, cand) => { const mine = cand.fall ? { t: cand.fall.t, f: 1 } : { t: cand.fin, f: 0 };
  for (const [id, e] of Object.entries(expect)) { if ((b.near || []).includes(id) || S.items.find(q => q.id === id)?.near?.includes(b.id)) continue;
    const f = e.how !== 'finish', need = mine.f && f ? 3 : mine.f || f ? 1.5 : 0; if (Math.abs(e.t - mine.t) < need) { if (process.env.DBG) console.log('spaced', b.id, mine.t.toFixed(2), 'vs', id, e.t); return true; } } return false; };
// ---------- the items, in launch order
const queue = S.queue || S.items.map(b => b.id); let lastLaunch = -9, rankOf = id => queue.filter(q => !launched.has(q)).indexOf(id); const launched = new Set();
for (const b of S.items) {
  const est = b.out === 'pass' ? 0 : 1.2 + 3.2 * (b.col + 1) + (b.wait ? b.wait[0] : 0);
  if (b.guestOf) { const hj = jumps.find(j => j.id === b.guestOf && j.to === b.col), hl = hj.t + (hj.T || JT), nx = jumps.find(j => j.id === b.guestOf && j.t > hl), he = expect[b.guestOf];
    b._host = { id: b.guestOf, land: hl, plat: hj.plat, next: nx ? nx.t : null, end: he.how === 'finish' ? 1e9 : he.t };
    b.only = { ...(b.only || {}), [b.col]: hj.plat }; b.landIn = { ...(b.landIn || {}), [b.col]: [hl + b.guestWin[0], hl + b.guestWin[1]] };
    if (b.follow) for (let c = 0; c < b.col; c++) { const fj = jumps.find(j => j.id === b.guestOf && j.to === c), fl = fj.t + (fj.T || JT); b.only[c] = fj.plat; b.landIn[c] = [fl + b.guestWin[0], fl + b.guestWin[1]]; } }
  let tTry = Math.max(lastLaunch + (b.gap ?? 1.1), b.at ?? -9, b.fallAt != null ? b.fallAt - est - 3 : -9), rt = null;
  for (let n = 0; n < 160 && !rt; n++, tTry += .25) { const ctx = { t: tTry, rank: rankOf(b.id) }; const cand = route(b, ctx);
    if (cand && b.fallAt != null && cand.fall && cand.fall.t < b.fallAt - 1.5) continue;
    if (cand && spaced(b, cand)) continue; rt = cand; }
  if (!rt) { console.log('NO ROUTE for', b.id, b.out, b.col); process.exit(2); }
  if (process.env.DBGC) console.log('plan', b.id, rt.jumps[0].t, rt.fall ? 'fall ' + rt.fall.t.toFixed(2) : 'fin ' + rt.fin.toFixed(2));
  commit(b, rt); lastLaunch = rt.jumps[0].t; launched.add(b.id);
  if (b.after) b.after(rt, { jumps, shoves, moves, scuffle, chute, R, segs, occ, notes });
}
if (S.post) S.post({ jumps, shoves, moves, scuffle, chute, R, segs, occ, notes, expect });
// ---------- the round file + the physics
const outDir = `out/long_lifts_1/physics_${world}`, dur = S.dur;
const cfg = { _: `long_lifts_1 ${world}: made by tools/arena/lifts_plan.mjs from the scheme (moments and platforms only; the physics decides)`,
  world, outDir, fps: 60, dur, r, finFixed: true, phase: S.phase, cracked: R.cracked, splash: R.splash, threats: R.threats, chute: [...chute, ...(S.chute || [])], scuffle: [...scuffle],
  queue, jumps: jumps.sort((a, b) => a.t - b.t), moves, shoves, expect };
const file = `tools/arena/rounds/long_lifts_1_${world}.json`; writeFileSync(file, JSON.stringify(cfg, null, 1));
const ph = spawnSync('node', ['tools/arena/lifts_physics.mjs', file], { encoding: 'utf8' }); if (ph.status) { console.log(ph.stdout, ph.stderr); process.exit(3); }
const ev = ph.stdout.split('\n').map(l => l.match(/^\s*([\d.]+)\s+(out|finish)\s+(\{.*\})/)).filter(Boolean).map(m => ({ t: +m[1], type: m[2], ...JSON.parse(m[3]) }));
let bad = 0; const rows = [];
for (const b of S.items) { const e = expect[b.id], got = ev.find(q => q.id === b.id), how = got ? (got.type === 'finish' ? 'finish' : got.how) : 'NONE';
  const ok = got && how === e.how && Math.abs(got.t - e.t) < (e.tol || .6); if (!ok) bad++;
  rows.push(`${ok ? '  ' : '!!'} ${b.id.padEnd(3)} want ${e.how.padEnd(7)} K${e.col ?? '-'} ${String(e.t).padStart(7)}   physics ${how.padEnd(7)} ${got ? got.t.toFixed(2).padStart(7) : ''}`); }
const extra = ev.filter(q => !S.items.some(b => b.id === q.id)); bad += extra.length;
if (!process.argv.includes('--quiet')) console.log(rows.join('\n'));
console.log(`${world}: ${S.items.length} balls, ${Object.values(expect).filter(e => e.how !== 'finish').length} falls, threats ${R.splash.length + R.threats.length}, cracked ${R.cracked.length}; mismatches ${bad}`);
for (const n of notes) console.log('note:', n);
process.exit(bad ? 4 : 0);
