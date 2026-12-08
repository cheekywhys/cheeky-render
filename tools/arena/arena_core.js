// tools/arena/arena_core.js — shared by the physics (Node) and the renderer (browser): the ring of a round config at time t.
// Loads as a plain script: sets globalThis.ARENA_CORE (works with `await import()` in Node and <script> in a page).
(function (G) {
  const D = Math.PI / 180;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = u => u * u * (3 - 2 * u);
  // keys [[t, v], …] → piecewise smoothstep between keys (holds outside)
  function keyed(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      if (typeof v0 !== 'number') return t1 - t < 1e-9 ? v1 : v0;
      return v0 + (v1 - v0) * smooth((t - t0) / (t1 - t0));
    }
    return keys[keys.length - 1][1];
  }
  // spin keys [[t, angle°, speed °/s], …] → cubic Hermite: { a (rad), w (rad/s) }
  function spin(keys, t) {
    if (t <= keys[0][0]) return { a: keys[0][1] * D, w: keys[0][2] * D };
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
      const [t0, a0, w0] = keys[i - 1], [t1, a1, w1] = keys[i], h = t1 - t0, u = (t - t0) / h;
      const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
      const d00 = 6 * u ** 2 - 6 * u, d10 = 3 * u ** 2 - 4 * u + 1, d01 = -6 * u ** 2 + 6 * u, d11 = 3 * u ** 2 - 2 * u;
      const a = h00 * a0 + h10 * h * w0 + h01 * a1 + h11 * h * w1, w = (d00 * a0 + d10 * h * w0 + d01 * a1 + d11 * h * w1) / h;
      return { a: a * D, w: w * D };
    }
    const [tl, al, wl] = keys[keys.length - 1]; return { a: (al + wl * (t - tl)) * D, w: wl * D };
  }
  // ring state: centre, radius (+ its speed), gaps [{a, half}], angular speed, colour, liveliness
  function ringAt(cfg, t) {
    const rg = cfg.ring, s = spin(rg.spin, t), R = keyed(rg.radius, t), R2 = keyed(rg.radius, t + 1e-3);
    let n = 1, tn = 0; for (const [tk, nk] of rg.gaps) if (t >= tk) { n = nk; tn = tk; }
    const half0 = (rg.gapHalf ? keyed(rg.gapHalf, t) : rg.gapHalfDeg) * D, gaps = [];   // gapHalf keys (long videos): gaps can close / reopen
    for (let k = 0; k < n; k++) {
      const fresh = k > 0 && n > 1 ? cl((t - tn) / (rg.gapOpen || 1)) : 1;   // a newly added gap opens over gapOpen s
      gaps.push({ a: s.a + k * 2 * Math.PI / n, half: half0 * smooth(fresh) });
    }
    // falling floor tiles (long_ring_1 semi-final): a fallen tile is a hole in the wall (world angles — the ring stands still meanwhile)
    let tiles = null;
    if (rg.tiles && t >= rg.tiles.t0 && t < rg.tiles.t1) { const T = rg.tiles, w = (T.a1 - T.a0) / T.n; tiles = { a0: T.a0 * D, w: w * D, n: T.n, fall: T.fall };
      for (const [i, tf] of T.fall) if (t >= tf) gaps.push({ a: (T.a0 + w * (i + .5)) * D, half: w / 2 * D, hole: true, tile: i }); }
    // wall spikes (round 3): segments turn with the ring; on = 0..1 (the spike strip is installed). Retractable (fix2): rg.spikes.cyc =
    // [[seg, tBlink, tUp, tDown]] (decided by the physics, recorded in positions.json) → per segment up 0..1 (out of the floor) and blink;
    // without cyc every segment is up (old behaviour)
    let spikes = null;
    if (rg.spikes) { const segs = rg.spikes.segs.map(([a0, a1]) => [a0 * D + s.a, a1 * D + s.a]), cyc = rg.spikes.cyc;
      const up = segs.map(() => cyc ? 0 : 1), blink = segs.map(() => 0);
      if (cyc) for (const [i, tb, tu, td] of cyc) { if (t < tb || t > td + .25) continue;
        if (t < tu) blink[i] = Math.max(blink[i], 1); else up[i] = Math.max(up[i], cl((t - tu) / .15) * (1 - cl((t - td) / .25))); }
      spikes = { on: keyed(rg.spikes.on, t), h: rg.spikes.h, segs, up, blink }; }
    return { cx: rg.c[0], cy: rg.c[1], R, dR: (R2 - R) / 1e-3, wall: rg.wall, gaps, a: s.a, w: s.w, color: keyed(rg.color, t), lively: keyed(rg.lively, t), spikes, tiles };
  }
  // angular distance a − b wrapped to (−π, π]
  const angDiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d <= -Math.PI) d += 2 * Math.PI; return d; };
  // the nearest gap to angle phi: { i, d (signed angular distance), half }
  function nearestGap(ring, phi) {
    let best = null; ring.gaps.forEach((g, i) => { const d = angDiff(phi, g.a); if (!best || Math.abs(d) < Math.abs(best.d)) best = { i, d, half: g.half, a: g.a }; }); return best;
  }
  const polar = (ring, ang, rad) => [ring.cx + Math.cos(ang) * rad, ring.cy + Math.sin(ang) * rad];
  G.ARENA_CORE = { D, cl, smooth, keyed, spin, ringAt, angDiff, nearestGap, polar };
})(typeof window !== 'undefined' ? window : globalThis);
