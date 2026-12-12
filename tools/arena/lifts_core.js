// tools/arena/lifts_core.js — «ЛИФТЫ» mechanics shared by the physics (Node), the checks (Node) and the renderer (browser):
// where every platform is at time t (game time), its tilt at the top, cracked / broken glass, the world threat (lava splash).
// One rule for everybody (LONG_RULES (А)): the hazards here do not know who is where — the physics and trap_check both read them.
//   R = round config: { world, phase:[px per column], cracked:[ids], splash:[{col, t}], breaks:{id: t} (written by the physics) }
// Platform id = 'k:i' (column k, index i). y = the TOP surface of the glass (world px). Loads as a plain script (globalThis.LIFTS_CORE).
(function (G) {
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = u => u * u * (3 - 2 * u);
  const Y_MIN = -260, Y_MAX = 1320;      // platforms are tracked in this band (beyond the frame both ways)
  const TIP_Y = 190, TIP_END = 40;       // a rising platform starts to tip when its top passes TIP_Y; upside down at TIP_END
  const W_ = R => typeof R.world === 'string' ? G.LIFTS_WORLDS[R.world] : R.world;
  const speedOf = (w, k) => Array.isArray(w.speed) ? w.speed[k] : w.speed;
  // y of platform i of column k at time t (unbounded); index range alive in the band at time t
  const yOf = (R, k, i, t) => { const w = W_(R); return 600 + (R.phase?.[k] || 0) + w.dirs[k] * speedOf(w, k) * t + i * w.gap; };
  function idxRange(R, k, t) { const w = W_(R), base = 600 + (R.phase?.[k] || 0) + w.dirs[k] * speedOf(w, k) * t; return [Math.ceil((Y_MIN - base) / w.gap), Math.floor((Y_MAX - base) / w.gap)]; }
  // tilt (rad) of a platform whose top is at y: only RISING columns tip at the top (dir −1); sign: tips toward the column's outer side
  function tiltAt(R, k, y) { const w = W_(R); if (w.dirs[k] > 0 || y >= TIP_Y) return 0; const u = cl((TIP_Y - y) / (TIP_Y - TIP_END)); return (k % 2 ? 1 : -1) * Math.PI * sm(u); }
  const sinking = (R, k, y) => W_(R).dirs[k] > 0 && y >= W_(R).lava - 22;   // a descending platform goes under the lava
  function plat(R, id, t) {
    const [k, i] = id.split(':').map(Number), w = W_(R), y = yOf(R, k, i, t), br = R.breaks?.[id];
    return { id, k, i, x: w.colX[k], y, w: w.plat.w, h: w.plat.h, tilt: tiltAt(R, k, y), cracked: (R.cracked || []).includes(id),
      broken: br != null && t >= br, breakT: br, sink: sinking(R, k, y), gone: br != null && t >= br };
  }
  function platforms(R, t) { const w = W_(R), out = []; for (let k = 0; k < w.cols; k++) { const [a, b] = idxRange(R, k, t); for (let i = a; i <= b; i++) out.push(plat(R, `${k}:${i}`, t)); } return out; }
  // a point on a platform's top surface at offset `off` from its centre (tilt about the slab centre)
  function surf(p, off) { const cx = p.x, cy = p.y + p.h / 2, a = p.tilt, dx = off, dy = -p.h / 2; return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]; }
  // the lava splash under a column: warn (bubbles) for threat.warn s, then the jet fills x ∈ colX ± half, y ≥ top for threat.hit s
  function splashes(R, t) {
    const w = W_(R), th = w.threat, out = [];
    for (const s of R.splash || []) { const u = t - s.t; if (u < 0 || u > th.warn + th.hit + .6) continue;
      const x = w.colX[s.col];
      if (u < th.warn) { out.push({ col: s.col, x, phase: 'warn', u: u / th.warn, top: 1200 }); continue; }
      const v = u - th.warn, rise = sm(cl(v / .22)), fall = v > th.hit ? sm(cl((v - th.hit) / .5)) : 0;
      const top = 1110 - (1110 - th.top) * rise + (1110 - th.top) * fall;
      out.push({ col: s.col, x, phase: v <= th.hit ? 'hit' : 'fade', u: v / th.hit, top, half: th.half }); }
    return out;
  }
  // does a ball (centre x, y, radius r) touch an ACTIVE splash jet? → the splash
  const inSplash = (R, t, x, y, r) => splashes(R, t).find(s => s.phase === 'hit' && Math.abs(x - s.x) < s.half + r * .6 && y + r * .6 > s.top) || null;
  // ---- all worlds (long_lifts_1): hazards(R, t) = every threat alive at t with its phase (warn / hit / fade) and zone; inHazard = the one
  // that touches a ball. The same zone for everybody — the threat never asks who is in it.
  //   lava      → splashes() above                       parrots / blackhole → R.threats [{t, band, dir}]   icicles → R.threats [{t, col}]
  function hazards(R, t) {
    const w = W_(R), th = w.threat;
    if (th.kind === 'lava') return splashes(R, t).map(s => ({ ...s, kind: 'lava', ph: s.phase }));
    const out = [], xa = w.ledgeL.edge, xb = w.ledgeR.edge;
    for (const h of R.threats || []) { const u = t - h.t; if (u < 0 || u > th.warn + th.hit + .6) continue;
      const ph = u < th.warn ? 'warn' : u < th.warn + th.hit ? 'hit' : 'fade', v = u - th.warn, uu = ph === 'warn' ? u / th.warn : cl(v / th.hit);
      if (th.kind === 'parrots' || th.kind === 'blackhole') { const [y0, y1] = th.bands[h.band], dir = h.dir || 1;
        const fx = th.kind === 'parrots' ? (dir > 0 ? xa - 80 + (xb - xa + 160) * cl(v / th.hit) : xb + 80 - (xb - xa + 160) * cl(v / th.hit)) : null;
        out.push({ kind: th.kind, ph, u: uu, v, y0, y1, dir, x: fx, xa, xb, t0: h.t, band: h.band }); }
      else if (th.kind === 'icicles') { const x = w.colX[h.col], tip = ph === 'warn' ? th.y0 : th.y0 + (th.y1 - th.y0) * cl(v / th.hit) ** 2;
        out.push({ kind: 'icicles', ph, u: uu, v, col: h.col, x, tip, y1: th.y1, half: th.half, t0: h.t }); } }
    return out;
  }
  function inHazard(R, t, x, y, r) {
    for (const h of hazards(R, t)) { if (h.ph !== 'hit') continue;
      if (h.kind === 'lava' && Math.abs(x - h.x) < h.half + r * .6 && y + r * .6 > h.top) return h;
      if (h.kind === 'parrots' && y + r * .5 > h.y0 && y - r * .5 < h.y1 && Math.abs(x - h.x) < 110 + r * .4) return h;
      if (h.kind === 'blackhole' && y + r * .5 > h.y0 && y - r * .5 < h.y1 && x > h.xa && x < h.xb) return h;
      if (h.kind === 'icicles' && Math.abs(x - h.x) < h.half + r * .6 && y - r < h.tip && y - r < h.y1) return h; }
    return null;
  }
  G.LIFTS_CORE = { cl, sm, TIP_Y, TIP_END, Y_MIN, Y_MAX, W_, yOf, idxRange, tiltAt, sinking, plat, platforms, surf, splashes, inSplash, hazards, inHazard, speedOf };
})(typeof window !== 'undefined' ? window : globalThis);
