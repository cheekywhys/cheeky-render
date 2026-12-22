// tools/arena/physics.mjs — the arena physics, computed ONCE per round → positions.json (the renderer only reads it).
// Own deterministic 2D circle physics (no matter.js: a rotating ring with gaps, kick-bounces and staged balls are simpler and fully
// repeatable this way): balls inside a ring whose wall turns, gravity down the screen, balls leave through the gap(s) and fall into the
// abyss (a scripted 1.6 s fall into depth). Fixed seed → identical output.
//   node tools/arena/physics.mjs tools/arena/rounds/test1.json [--seed N] [--out out/arena_test_1/positions.json]
// Steering (reported as cost, the seed search minimises it): balls that may not leave yet get a soft push away from the gap (guard);
// a ball whose exit window is open is drawn to the gap; balls of a staged insert are drawn towards their start spot in the 2.5 s
// before it. Everything else is plain physics.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const HERE = dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
await import(pathToFileURL(join(HERE, 'arena_core.js')).href);
const C = globalThis.ARENA_CORE;

export async function loadRound(file) {
  const cfg = JSON.parse(readFileSync(file, 'utf8'));
  let ST = { list: [] };
  if (cfg.stages) { await import(pathToFileURL(join(dirname(resolve(file)), '..', cfg.stages)).href); ST = globalThis.ARENA_STAGES[cfg.name]; }
  return { cfg, ST };
}

const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const eo = u => 1 - Math.pow(1 - u, 3);

export function simulate(cfg, ST, opt = {}) {
  const seed = opt.seed ?? cfg.seed, rnd = mulberry(seed * 7919 + 13), record = opt.record !== false;
  const HZ = 240, dt = 1 / HZ, FPS = cfg.fps || 60, every = HZ / FPS, steps = Math.round(cfg.dur * HZ);
  const g = cfg.gravity, B = cfg.bounce, FALL = cfg.fall;
  const ring0 = C.ringAt(cfg, 0);
  // --- balls, random non-overlapping start inside the ring
  const balls = cfg.balls.map(b => ({ id: b.id, r: b.r, m: b.r * b.r, x: 0, y: 0, vx: 0, vy: 0, st: 'in', sq: 0, sqv: 0, sa: 0, rot: 0, sc: 1, cost: 0, exitT: null }));
  for (const b of balls) {
    for (let k = 0; k < 5000; k++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * (ring0.R - b.r - 30);
      const x = ring0.cx + Math.cos(a) * d, y = ring0.cy + Math.sin(a) * d;
      if (balls.every(o => o === b || o.st !== 'in' || o.x === 0 || Math.hypot(o.x - x, o.y - y) > o.r + b.r + 8)) { b.x = x; b.y = y; break; }
    }
    const a = rnd() * Math.PI * 2, v = 280 + rnd() * 320; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v;
  }
  const byId = Object.fromEntries(balls.map(b => [b.id, b]));
  const exitWin = Object.fromEntries((cfg.exits || []).map(e => [e.id, e.win]));
  const mayGo = (b, t) => { const w = exitWin[b.id]; return !!(w && t >= w[0] && b.exitT == null); };
  // long videos: falling floor tiles (decided here, recorded for the renderer) and wall spikes
  const TT = cfg.ring.tiles; if (TT) { TT.fall = []; TT.crack = []; }
  const spikeNear = (ring, phi, ok = null) => { let best = null; ring.spikes.segs.forEach(([a0, a1], i) => { if (ok && !ok(i)) return; const mid = (a0 + a1) / 2, half = (a1 - a0) / 2, d = C.angDiff(phi, mid), out = Math.max(0, Math.abs(d) - half);
    if (!best || out < best.out) best = { mid, half, d, out, i }; }); return best; };
  // fix2: retractable spikes — a global cycle (hidden → blink → up), a segment does not come up where a protected ball is (or will be carried
  // over it by the ring); the segment nearest to a ball whose spike exit window opens comes up for it (forced). Touching an up spike = pop.
  const SPK = cfg.ring.spikes && cfg.ring.spikes.cycle ? cfg.ring.spikes : null; if (SPK) SPK.cyc = [];
  const SPIKE_EX = new Set((cfg.exits || []).filter(e => e.by === 'spike').map(e => e.id));
  let airSaves = 0, spkSkips = 0;
  for (const S of ST.list) S.anc = {};   // per-run anchors (S.anchor sets them at the takeover)
  const stagePre = [];   // pre-stage attraction targets
  for (const S of ST.list) for (const id of S.balls) { const p = S.path(id, S.t0, C.ringAt(cfg, S.t0)); stagePre.push({ id, t0: S.t0, x: p.x, y: p.y, S }); }
  const events = [], frames = [], ringRec = [];
  let penalty = 0, unplanned = []; const savesLog = [];
  const evExit = (b, t, how) => { b.exitT = t; events.push({ t: +t.toFixed(3), type: 'exit', id: b.id, x: Math.round(b.x), y: Math.round(b.y), how }); };
  const kick = (b, J, nx, ny) => { if (J > 40) { b.sqv += Math.min(J, 1600) * .0011; b.sa = Math.atan2(ny, nx); } };

  for (let step = 0; step <= steps; step++) {
    const t = step * dt;
    if (TT && t >= TT.t0 && t < TT.t1) {   // tiles: crack on plan; fall on plan unless a ball that may not leave stands on it (then it waits)
      const w = (TT.a1 - TT.a0) / TT.n * C.D, R0 = C.ringAt(cfg, t).R;
      for (const [i, tc, tf] of TT.plan) {
        if (t >= tc && !TT.crack.some(q => q[0] === i)) TT.crack.push([i, +t.toFixed(3)]);
        if (t < tf || TT.fall.some(q => q[0] === i)) continue;
        const a0 = TT.a0 * C.D + w * i, a1 = a0 + w;
        const on = balls.some(b => { if (b.st !== 'in' || mayGo(b, t)) return false; const dx = b.x - cfg.ring.c[0], dy = b.y - cfg.ring.c[1], phi = Math.atan2(dy, dx), m = b.r / R0 * 1.15;
          return Math.hypot(dx, dy) > R0 - 2.4 * b.r && C.angDiff(phi, a0 - m) >= 0 && C.angDiff(a1 + m, phi) >= 0; });
        if (!on) TT.fall.push([i, +t.toFixed(3)]);
      }
    }
    if (SPK && C.ringAt(cfg, t).spikes.on > .5) {
      const Y = SPK.cycle, R0 = C.ringAt(cfg, t).R, H0 = SPK.h;
      const protNear = (i, tb) => balls.some(b => { if (b.st !== 'in' || mayGo(b, t)) return false; const dx = b.x - cfg.ring.c[0], dy = b.y - cfg.ring.c[1], d = Math.hypot(dx, dy); if (d < R0 - H0 - 2.4 * b.r) return false;
        const phi = Math.atan2(dy, dx); return [0, Y.blink, Y.blink + Y.up * .5, Y.blink + Y.up].some(dt2 => { const [a0, a1] = C.ringAt(cfg, tb + dt2).spikes.segs[i], mid = (a0 + a1) / 2, half = (a1 - a0) / 2;
          return Math.max(0, Math.abs(C.angDiff(phi, mid)) - half) < b.r / R0 + .1; }); });
      const k = Math.floor((t - Y.t0) / Y.P), tb = Y.t0 + k * Y.P;
      if (k >= 0 && t >= tb && t - dt < tb && !Y.quiet.some(([a, b]) => tb > a && tb < b))
        for (let i = 0; i < SPK.segs.length; i++) { if (protNear(i, tb)) { spkSkips++; continue; } SPK.cyc.push([i, +tb.toFixed(3), +(tb + Y.blink).toFixed(3), +(tb + Y.blink + Y.up).toFixed(3)]); }
      for (const b of balls) { if (b.st !== 'in' || !SPIKE_EX.has(b.id) || !mayGo(b, t) || b.spkCyc) continue;
        const rr = C.ringAt(cfg, t), sn = spikeNear(rr, Math.atan2(b.y - rr.cy, b.x - rr.cx));
        b.spkCyc = [sn.i, +t.toFixed(3), +(t + Y.blink).toFixed(3), +(t + Y.blink + 3.4).toFixed(3)]; SPK.cyc.push(b.spkCyc); }
    }
    const ring = C.ringAt(cfg, t), lively = ring.lively, spk = ring.spikes && ring.spikes.on > .02 ? ring.spikes : null;
    const wallE = B.wallE * lively + .3 * (1 - lively), ballE = B.ballE * lively + .35 * (1 - lively);
    // ---- staged balls
    for (const S of ST.list) {
      if (t < S.t0) continue;
      for (const id of S.balls) {
        const b = byId[id];
        if (t < S.t1) {
          if (b.st === 'gone') continue;
          if (!b.stage) { if (b.st !== 'in') { penalty += 1e5; unplanned.push(id + '@stage'); continue; }
            if (S.anchor) S.anchor(id, b, C.ringAt(cfg, S.t0));   // a stage may start where the ball really is (e.g. anywhere along a wall stretch)
            const p0 = S.path(id, S.t0, C.ringAt(cfg, S.t0)); b.stage = S; b.off = [b.x - p0.x, b.y - p0.y]; b.st = 'staged';
            b.cost += Math.hypot(...b.off) * 4; events.push({ t: +t.toFixed(3), type: 'stage', id, off: Math.round(Math.hypot(...b.off)) }); }
          if (b.stage !== S) continue;
          const p = S.path(id, t, ring), k = 1 - eo(C.cl((t - S.t0) / S.blend));
          const nx = p.x + b.off[0] * k, ny = p.y + b.off[1] * k;
          b.vx = (nx - b.x) / dt; b.vy = (ny - b.y) / dt; b.x = nx; b.y = ny; b.sc = p.sc ?? 1; b.prot = p.rot ?? 0; b.out = !!p.out;
          if (S.exitAt && S.exitAt[id] != null && t >= S.exitAt[id] && b.exitT == null) evExit(b, t, 'staged');
          if (p.gone) b.st = 'gone';
        } else if (b.stage === S) {   // hand back
          b.stage = null; b.prot = 0;
          if (b.out || b.exitT != null) { b.st = 'gone'; } else { b.st = 'in'; b.sc = 1; }
        }
      }
    }
    // ---- forces + integration of free balls
    for (const b of balls) {
      if (b.st !== 'in') continue;
      let ax = 0, ay = g;
      const dx = b.x - ring.cx, dy = b.y - ring.cy, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, phi = Math.atan2(dy, dx);
      const ng = C.nearestGap(ring, phi), win = exitWin[b.id];
      const allowed = win && t >= win[0] && b.exitT == null;
      const pre = stagePre.find(s => s.id === b.id && t > s.t0 - 2.5 && t < s.t0);
      let sx = 0, sy = 0;
      if (allowed) {   // drawn to a gap in the lower half (or towards the bottom while no gap is low); round 3: to the nearest spike segment
        const u = C.cl((t - win[0]) / (win[1] - win[0])), kk = 1200 + 2600 * u + (t > win[1] ? 3000 : 0);
        const low = ring.gaps.filter(q => Math.sin(q.a) > .25 && q.half > .05).sort((p, q) => Math.abs(C.angDiff(phi, p.a)) - Math.abs(C.angDiff(phi, q.a)))[0];
        const sn = spk && spk.on > .5 ? spikeNear(ring, phi, i => spk.up[i] > 0 || spk.blink[i] > 0) : null;
        const [px, py] = sn ? C.polar(ring, sn.mid + C.cl(sn.d, -sn.half * .7, sn.half * .7), ring.R - spk.h - b.r * .2) : low ? C.polar(ring, low.a, ring.R + b.r * .8) : [ring.cx, ring.cy + ring.R - b.r];   // beyond the mouth: pulled through, not held in it
        const L = Math.hypot(px - b.x, py - b.y) || 1; sx += (px - b.x) / L * kk; sy += (py - b.y) / L * kk;
        if (t > win[1]) penalty += dt * 400;
      } else if (spk) {   // guard: keep away from the spikes that are up or about to come up (radially inwards, near the wall over / next to a segment)
        const sn = spikeNear(ring, phi, i => spk.up[i] > 0 || spk.blink[i] > 0), H = sn ? spk.h * spk.on * Math.max(spk.up[sn.i], .6 * spk.blink[sn.i]) : 0, m = b.r / ring.R;
        if (sn && sn.out < m + .12 && d > ring.R - H - 2.6 * b.r) {
          const p = C.cl((d - (ring.R - H - 2.6 * b.r)) / (2.6 * b.r)), over = sn.out < m, k = (over ? 5200 : 2600) * p * (over ? 1 : 1 - (sn.out - m) / .12);
          sx -= nx * k; sy -= ny * k;
          if (over && d > ring.R - H - b.r * 1.1 && b.vx * nx + b.vy * ny > 0) { sx -= nx * 9000; sy -= ny * 9000; }
        }
      } else if (ng.half > .01) {   // guard: keep away from the gap
        const zone = pre ? ng.half : ng.half + (ring.gaps[ng.i].hole ? .07 : .16);
        if (Math.abs(ng.d) < zone && d > ring.R - 2.6 * b.r) {
          const p = C.cl((d - (ring.R - 2.6 * b.r)) / (2.6 * b.r)), inside = Math.abs(ng.d) < ng.half;
          const k = (inside ? 5200 : 2600) * p * (inside ? 1 : 1 - (Math.abs(ng.d) - ng.half) / .16);
          sx -= nx * k; sy -= ny * k;
          if (inside && d > ring.R - b.r * 1.1 && b.vx * nx + b.vy * ny > 0) { sx -= nx * 9000; sy -= ny * 9000; }
        }
      }
      if (pre) {   // PD steering to the stage start spot (ramps in over 1.5 s), capped
        const ramp = C.cl((t - (pre.t0 - 2.5)) / 1.5); let px = (14 * (pre.x - b.x) - 4.5 * b.vx) * ramp, py = (14 * (pre.y - b.y) - 4.5 * (b.vy) - g * .6) * ramp;
        const late = C.cl((t - (pre.t0 - 1.0)) / 1.0), L = Math.hypot(px, py), cap = 2600 + 2400 * late; if (L > cap) { px *= cap / L; py *= cap / L; } sx += px; sy += py; }
      // fix1: the stage start spots are reserved during the pre-steering — other free balls are pushed off them (never outwards)
      for (const s of stagePre) { if (!(t > s.t0 - 2.5 && t < s.t0) || s.S.balls.includes(b.id)) continue;
        const qx = b.x - s.x, qy = b.y - s.y, qd = Math.hypot(qx, qy) || 1, zone = 52 + b.r + 1.6 * b.r;
        if (qd < zone) { const rp = C.cl((t - (s.t0 - 2.5)) / 1.2), k = 2600 * rp * (1 - Math.max(0, qd - 52 - b.r) / (1.6 * b.r)); let fx = qx / qd * k, fy = qy / qd * k; const fr = fx * nx + fy * ny; if (fr > 0) { fx -= fr * nx; fy -= fr * ny; } sx += fx; sy += fy; } }
      // keep-out: free balls stay clear of a staged pair (so the close-up is readable)
      for (const o of balls) { if (o.st !== 'staged' || o.out) continue; const kp = (o.stage && o.stage.keep) ?? 2.0, qx = b.x - o.x, qy = b.y - o.y, qd = Math.hypot(qx, qy) || 1, zone = o.r + b.r + kp * b.r;
        if (qd < zone) { const k = 3200 * (1 - Math.max(0, qd - o.r - b.r) / (kp * b.r)); let fx = qx / qd * k, fy = qy / qd * k; const fr = fx * nx + fy * ny; if (fr > 0) { fx -= fr * nx; fy -= fr * ny; } sx += fx; sy += fy; } }
      b.cost += Math.hypot(sx, sy) * dt;
      ax += sx; ay += sy;
      b.vx += ax * dt; b.vy += ay * dt;
      const sp = Math.hypot(b.vx, b.vy), vmax = 1900; if (sp > vmax) { b.vx *= vmax / sp; b.vy *= vmax / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
    }
    // ---- ball–ball
    const solid = balls.filter(b => (b.st === 'in') || (b.st === 'staged' && !b.out));
    for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
      const a = solid[i], c = solid[j], dx = c.x - a.x, dy = c.y - a.y, dd = Math.hypot(dx, dy), md = a.r + c.r;
      if (dd >= md || dd === 0) continue;
      const nx = dx / dd, ny = dy / dd, ia = a.st === 'in' ? 1 / a.m : 0, ic = c.st === 'in' ? 1 / c.m : 0; if (!ia && !ic) continue;
      const pen = md - dd; a.x -= nx * pen * ia / (ia + ic); a.y -= ny * pen * ia / (ia + ic); c.x += nx * pen * ic / (ia + ic); c.y += ny * pen * ic / (ia + ic);
      const vn = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; if (vn >= 0) continue;
      const J = -(1 + ballE) * vn / (ia + ic);
      a.vx -= J * ia * nx; a.vy -= J * ia * ny; c.vx += J * ic * nx; c.vy += J * ic * ny;
      kick(a, -vn, nx, ny); kick(c, -vn, -nx, -ny);
      if (-vn > 420 && record) events.push({ t: +t.toFixed(3), type: 'hit', a: a.id, b: c.id, v: Math.round(-vn) });
    }
    // ---- wall, gap ends, exits
    for (const b of balls) {
      if (b.st !== 'in') continue;
      const dx = b.x - ring.cx, dy = b.y - ring.cy, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, phi = Math.atan2(dy, dx);
      const ng = C.nearestGap(ring, phi), inGap = Math.abs(ng.d) < ng.half;
      const wvx = -ring.w * dy + ring.dR * nx, wvy = ring.w * dx + ring.dR * ny;   // wall speed at the ball
      if (inGap && d > ring.R - b.r * .2) b.through = true; else if (d < ring.R - b.r * .5) b.through = false;
      // spikes: over a segment the wall is the spike tips; a ball that may leave pops there («PSSHH»), the others bounce off the tips (a save)
      let Rw = ring.R;
      let air = false;
      if (spk) { const sn = spikeNear(ring, phi, i => spk.up[i] > 0); if (sn && sn.out < b.r / ring.R * .8) { const up = spk.up[sn.i]; Rw = ring.R - spk.h * spk.on * up;
        if (d + b.r > Rw - 1 && mayGo(b, t) && spk.on > .5 && up > .5) { b.st = 'pop'; b.f0 = { t, x: b.x, y: b.y }; b.sc = 1; evExit(b, t, 'spike');
          if (b.spkCyc) b.spkCyc[3] = Math.min(b.spkCyc[3], +(t + 1.0).toFixed(3)); continue; }
        if (!mayGo(b, t)) { Rw -= 3; air = true; } } }   // fix2: a protected ball never touches an up spike — an invisible wall 3 px above the tips
      if (!inGap && d + b.r > Rw && !b.through) {
        b.x -= nx * (d + b.r - Rw); b.y -= ny * (d + b.r - Rw);
        const rvx = b.vx - wvx, rvy = b.vy - wvy, vn = rvx * nx + rvy * ny;
        if (vn > 0) {
          let vnNew = wallE * vn; const calm = mayGo(b, t) || stagePre.some(s => s.id === b.id && t > s.t0 - 2.5 && t < s.t0); if (lively > .5 && vn > 80 && !calm) vnNew = Math.max(vnNew, (B.kickMin + rnd() * B.kickRand) * lively);
          const tx = -ny, ty = nx, vt = (rvx * tx + rvy * ty) * (1 - B.friction);
          b.vx = wvx - vnNew * nx + vt * tx; b.vy = wvy - vnNew * ny + vt * ty;
          kick(b, vn, nx, ny); if (air && vn > 60) { airSaves++; b.cost += 1500; savesLog.push(`${b.id}@${t.toFixed(2)}^`); }
          if (vn > 500 && record) events.push({ t: +t.toFixed(3), type: 'wall', id: b.id, v: Math.round(vn) });
        }
      }
      // last resort (counted as a «save», expensive in the score): a ball that may not leave yet is turned back at the gap mouth
      if (inGap && d > ring.R - b.r * .25 && !(exitWin[b.id] && t >= exitWin[b.id][0] && b.exitT == null)) {
        const rvx = b.vx - wvx, rvy = b.vy - wvy, vn = rvx * nx + rvy * ny;
        if (vn <= 0) { b.x -= nx * (d - (ring.R - b.r * .25)); b.y -= ny * (d - (ring.R - b.r * .25)); }   // pushed out by others / the shrinking ring
        else { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; b.x -= nx * (d - (ring.R - b.r * .25)); b.y -= ny * (d - (ring.R - b.r * .25)); b.cost += 3000; b.saves = (b.saves || 0) + 1; savesLog.push(`${b.id}@${t.toFixed(2)}`); }
      }
      for (const q of ring.gaps) {   // the two ends of every gap: round posts
        if (q.half < .005) continue;
        for (const s of [-1, 1]) {
          const [ex, ey] = C.polar(ring, q.a + s * q.half, ring.R + ring.wall * .3), ddx = b.x - ex, ddy = b.y - ey, dd = Math.hypot(ddx, ddy), md = b.r + ring.wall * .5;
          if (dd >= md || dd === 0) continue;
          const mx = ddx / dd, my = ddy / dd; b.x += mx * (md - dd); b.y += my * (md - dd);
          const evx = -ring.w * (ey - ring.cy), evy = ring.w * (ex - ring.cx), vn = (b.vx - evx) * mx + (b.vy - evy) * my;
          if (vn < 0) { b.vx -= 1.55 * vn * mx; b.vy -= 1.55 * vn * my; kick(b, -vn, -mx, -my); }
        }
      }
      if (Math.hypot(b.x - ring.cx, b.y - ring.cy) > ring.R + b.r * .6) {   // left the ring
        const win = exitWin[b.id];
        if (!(win && t >= win[0] - .5)) { penalty += 2e4; unplanned.push(`${b.id}@${t.toFixed(2)}`); }
        b.st = 'fall'; b.f0 = { t, x: b.x, y: b.y, vx: b.vx, vy: b.vy }; evExit(b, t, 'physics');
      }
    }
    // ---- falling (into the depth of the abyss: down to y = FALL.Y, shrinking)
    for (const b of balls) {   // popped on a spike: stays where it popped (the scene deflates it and lets its ghost rise), then gone
      if (b.st !== 'pop') continue; b.vx = b.vy = 0; if (t - b.f0.t > 3.0) b.st = 'gone';
    }
    for (const b of balls) {
      if (b.st !== 'fall') continue;
      const f = b.f0, tau = t - f.t, u = C.cl(tau / FALL.T);
      b.x = f.x + f.vx * .3 * (1 - Math.exp(-2.5 * tau)) + Math.sin(u * 3 + b.r) * 14 * u; b.x += (cfg.ring.c[0] - b.x) * .4 * u * u;
      b.y = f.y + Math.min(f.vy, 400) * .25 * (1 - Math.exp(-3 * tau)) + (FALL.Y - f.y) * (u * u * (2.4 - 1.4 * u));
      b.sc = 1 + (FALL.scaleEnd - 1) * Math.pow(u, 1.8); b.prot = (b.prot || 0) + dt * 3.5 * Math.sign(f.vx || 1);
      if (u >= 1) b.st = 'gone';
    }
    // ---- squash spring + tilt
    for (const b of balls) {
      const k = (2 * Math.PI * 5.5) ** 2, c = 2 * .32 * Math.sqrt(k);
      b.sqv += (-k * b.sq - c * b.sqv) * dt; b.sq += b.sqv * dt; b.sq = C.cl(b.sq, -.16, .2);
      const rt = C.cl(b.vx / 2000, -.3, .3); b.rot += (rt - b.rot) * Math.min(1, dt * 7);
    }
    if (record && step % every === 0) {
      frames.push(balls.map(b => b.st === 'gone' ? 0 : [Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10, +b.sc.toFixed(3),
        +((b.st === 'in' ? b.rot : 0) + (b.prot || 0)).toFixed(3), +b.sq.toFixed(3), +b.sa.toFixed(2), b.st === 'in' ? 0 : b.st === 'staged' ? (b.out ? 2 : 1) : 2]));
      ringRec.push([+ring.a.toFixed(4), +ring.R.toFixed(1), ring.gaps.length, +(ring.gaps[1]?.half ?? 0).toFixed(4)]);
    }
  }
  const exits = events.filter(e => e.type === 'exit');
  const steer = balls.reduce((s, b) => s + b.cost, 0);
  for (const e of cfg.exits || []) { const ex = exits.find(q => q.id === e.id); if (!ex) penalty += 3e4; else if (ex.t > e.win[1]) penalty += (ex.t - e.win[1]) * 4000; }
  return { seed, ids: balls.map(b => b.id), r: balls.map(b => b.r), fps: FPS, frames, ring: ringRec, events, exits, unplanned, saves: savesLog, tiles: TT ? { fall: TT.fall.slice(), crack: TT.crack.slice() } : null, spikes: SPK ? SPK.cyc.map(c => c.slice()) : null, airSaves, spkSkips,
    steer: Math.round(steer), penalty: Math.round(penalty), score: Math.round(steer + penalty), perBall: Object.fromEntries(balls.map(b => [b.id, Math.round(b.cost)])) };
}

// ---- CLI
if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'))) {
  const a = process.argv.slice(2), file = a[0], arg = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const { cfg, ST } = await loadRound(file);
  const seed = arg('--seed') != null ? +arg('--seed') : cfg.seed, out = arg('--out') || `${cfg.outDir || 'out/arena_' + cfg.name}/positions.json`;
  const t0 = performance.now(), res = simulate(cfg, ST, { seed }), ms = performance.now() - t0;
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify({ round: cfg.name, seed, fps: res.fps, dur: cfg.dur, ids: res.ids, r: res.r, ring: res.ring, frames: res.frames, events: res.events, tiles: res.tiles, spikes: res.spikes }));
  console.log(`seed ${seed}: ${(ms / 1000).toFixed(2)} s physics, ${res.frames.length} frames → ${out}`);
  console.log('exits:', res.exits.map(e => `${e.id} ${e.t.toFixed(2)} (${e.how})`).join(', '));
  console.log('saves:', res.saves.length, res.saves.join(' ')); if (res.spikes) console.log('spike cycles', res.spikes.length, '| skipped (protected ball near)', res.spkSkips, '| air saves', res.airSaves);
  console.log('unplanned:', res.unplanned.join(', ') || 'none', '| steer', res.steer, '| penalty', res.penalty, '| per ball', JSON.stringify(res.perBall));
}
