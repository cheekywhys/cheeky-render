// tools/arena/maze1_maze3d.js — long_maze_1 covers: THE SAME maze (MZM: hedge tiles, doors) drawn in perspective — a low camera beside it,
// tall leafy hedges running away into the distance, sunlit tops, golden-hour sky. Load after maze1_model.js + maze_art.js (maze1.html).
//   MAZE3D.draw(c, { w, h, cx, cy, cam: { u, v, z, lookU, lookV, pitch, f }, hedgeH }) — draws into c (w×h px), returns nothing.
window.MAZE3D = (() => {
  const TAU = Math.PI * 2, hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function draw(c, o) {
    const M = window.MZM, W = o.w, H = o.h, X0 = M.X0, Y0 = M.Y0, MW = M.X1 - M.X0, MD = M.Y1 - M.Y0, HH = o.hedgeH || 125, cam = o.cam;
    const yaw = Math.atan2(cam.lookU - cam.u, -(cam.lookV - cam.v)), pitch = cam.pitch, f = cam.f;
    const d = [Math.sin(yaw), -Math.cos(yaw)], r = [Math.cos(yaw), Math.sin(yaw)], cp = Math.cos(pitch), sp = Math.sin(pitch);
    const P = (u, v, z) => { const dx = u - cam.u, dy = v - cam.v, up = z - cam.z, fw = dx * d[0] + dy * d[1], rg = dx * r[0] + dy * r[1];
      const dep = fw * cp - up * sp, vv = up * cp + fw * sp; return [o.cx + f * rg / dep, o.cy - f * vv / dep, dep]; };
    const poly = pts => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
    const horizon = o.cy - f * Math.tan(pitch);
    // ---- sky: golden hour, a sun low on the right, soft clouds, far hills + a colosseum silhouette (where they go next)
    if (!o.noSky) {   // o.noSky (cover B, owner 15.12): no landscape, the maze and the lawn only
    const sky = c.createLinearGradient(0, 0, 0, horizon); sky.addColorStop(0, '#3E7BD8'); sky.addColorStop(.6, '#8FC4F2'); sky.addColorStop(1, '#FFE2A8'); c.fillStyle = sky; c.fillRect(0, 0, W, horizon + 2);
    const sun = c.createRadialGradient(W * .78, horizon - 40, 10, W * .78, horizon - 40, 420); sun.addColorStop(0, 'rgba(255,250,215,1)'); sun.addColorStop(.12, 'rgba(255,236,170,.85)'); sun.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, horizon + 2);
    for (let i = 0; i < 7; i++) { const x = hash(i * 3.3) * W, y = horizon * (.15 + .5 * hash(i * 7.1)), s = 60 + 90 * hash(i * 1.9); c.fillStyle = 'rgba(255,255,255,.75)';
      for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + (k - 2) * s * .55, y + (k % 2) * s * .12, s * (.5 + .2 * hash(i + k)), s * .28, 0, 0, TAU); c.fill(); } }
    c.fillStyle = '#9DBF8C'; c.beginPath(); c.moveTo(0, horizon + 2); for (let x = 0; x <= W; x += 20) c.lineTo(x, horizon - 38 - 30 * Math.sin(x * .004 + 1) - 14 * Math.sin(x * .013)); c.lineTo(W, horizon + 2); c.closePath(); c.fill();
    { const cx = W * .62, cy = horizon - 20, cw = 150, ch = 62; c.fillStyle = '#C9A77A'; c.beginPath(); c.ellipse(cx, cy, cw, ch * .45, 0, Math.PI, TAU); c.rect(cx - cw, cy, 2 * cw, 18); c.fill();   // far colosseum
      c.fillStyle = 'rgba(120,90,60,.55)'; for (let k = 0; k < 11; k++) { const x = cx - cw * .9 + k * cw * .18; c.fillRect(x, cy - ch * .25, 8, 12); c.fillRect(x, cy - 4, 8, 12); } }
    }
    // ---- ground: a lawn to the horizon, then the maze floor (warm stone pavers) with its grid
    const hz = o.noSky ? 0 : horizon, lawn = c.createLinearGradient(0, hz, 0, H); lawn.addColorStop(0, '#C2D676'); lawn.addColorStop(1, '#5E9A35'); c.fillStyle = lawn; c.fillRect(0, hz, W, H - hz);
    for (let k = -40; k < 60; k += 2) { const s0 = [[k * 120, -6000, 0], [(k + 1) * 120, -6000, 0], [(k + 1) * 120, 3000, 0], [k * 120, 3000, 0]].map(([u, v, z]) => P(u, v, z)); if (s0.some(p => p[2] < 20)) { const cl = s0.map(p => p); } 
      const sv = [[k * 120, -6000], [(k + 1) * 120, -6000], [(k + 1) * 120, 2600], [k * 120, 2600]].map(([u, v]) => { const dv = Math.min(v, cam.v + 2600); return P(u, v, 0); }); if (sv.every(p => p[2] > 20)) { poly(sv); c.fillStyle = 'rgba(255,255,210,.07)'; c.fill(); } }
    { const rim = [[-26, -26], [MW + 26, -26], [MW + 26, MD + 26], [-26, MD + 26]].map(([u, v]) => P(u, v, 0)); poly(rim); c.fillStyle = '#E8E1CF'; c.fill(); c.strokeStyle = 'rgba(90,80,60,.5)'; c.lineWidth = 2; c.stroke(); }
    // owner 15.12 «дороже»: warm low sun from the ARENA side (screen right = south-east of the maze): long soft shadows to the north-west,
    // lit south/east faces, shaded west/north; stone pavers with bevels; the far part lighter (warm air)
    const TS0 = Math.hypot(cam.lookU - cam.u, cam.lookV - cam.v), TOSUN = [(cam.lookU - cam.u) / TS0, (cam.lookV - cam.v) / TS0];   // 16.12: the sun is BEHIND the maze, over the arena (the maze runs towards it)
    const SUN = [-TOSUN[0] - .25 * TOSUN[1], -TOSUN[1] + .25 * TOSUN[0]], SH = HH * 1.1;   // shadow direction (towards the camera, a little to the left), long: a low evening sun
    const fl = [[0, 0], [MW, 0], [MW, MD], [0, MD]].map(([u, v]) => P(u, v, 0));
    const TS = 38; for (let v = 0; v < MD; v += TS) for (let u = 0; u < MW; u += TS) { const q = [[u, v], [u + TS, v], [u + TS, v + TS], [u, v + TS]].map(([x, y]) => P(Math.min(x, MW), Math.min(y, MD), 0)); if (q.some(p => p[2] < 20)) continue;
      const h1 = hash(u * .37 + v * 1.91), h2 = hash(u * 1.13 - v * .71); poly(q); c.fillStyle = `rgb(${244 - 34 * h1 | 0},${210 - 36 * h1 - 8 * h2 | 0},${150 - 40 * h1 | 0})`; c.fill();
      c.strokeStyle = 'rgba(255,250,230,.8)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(q[3][0], q[3][1]); c.lineTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.stroke();   // lit bevel
      c.strokeStyle = 'rgba(110,70,30,.75)'; c.beginPath(); c.moveTo(q[1][0], q[1][1]); c.lineTo(q[2][0], q[2][1]); c.lineTo(q[3][0], q[3][1]); c.stroke(); }
    // the hedges' shadows on the paths: one path (no double darkening), blurred
    { const SP = new Path2D(); for (let b = 0; b < M.FH; b++) for (let a = 0; a < M.FW; a++) if (M.hedge(a, b)) { const u0 = M.tileX(a) - X0, v0 = M.tileY(b) - Y0, u1 = u0 + M.tileW(a), v1 = v0 + M.tileH(b), du = SUN[0] * SH, dv = SUN[1] * SH;
        const pts = [[u0, v0], [u1, v0], [u1, v1], [u0, v1], [u0 + du, v0 + dv], [u1 + du, v0 + dv], [u1 + du, v1 + dv], [u0 + du, v1 + dv]].map(([x, y]) => P(Math.max(-26, x), Math.max(-26, y), 0)); if (pts.some(p => p[2] < 20)) continue;
        const hull = (() => { const ps = pts.map(p => [p[0], p[1]]).sort((A, B) => A[0] - B[0] || A[1] - B[1]), cr = (o2, A, B) => (A[0] - o2[0]) * (B[1] - o2[1]) - (A[1] - o2[1]) * (B[0] - o2[0]), lo = [], up = [];
          for (const p of ps) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of ps.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); })();
        hull.forEach(([x, y], i) => i ? SP.lineTo(x, y) : SP.moveTo(x, y)); SP.closePath(); }
      c.save(); c.filter = 'blur(7px)'; c.fillStyle = 'rgba(70,38,30,.42)'; c.fill(SP, 'nonzero'); c.filter = 'blur(2px)'; c.fillStyle = 'rgba(40,22,10,.18)'; c.fill(SP, 'nonzero'); c.restore(); }
    // ---- hedge boxes (one per hedge tile), far → near; only faces looking at the camera and not hidden by a neighbour tile
    const boxes = [];
    for (let b = 0; b < M.FH; b++) for (let a = 0; a < M.FW; a++) if (M.hedge(a, b)) { const u0 = M.tileX(a) - X0, v0 = M.tileY(b) - Y0, u1 = u0 + M.tileW(a), v1 = v0 + M.tileH(b);
      boxes.push({ a, b, u0, v0, u1, v1, dep: P((u0 + u1) / 2, (v0 + v1) / 2, HH / 2)[2] }); }
    boxes.sort((p, q) => q.dep - p.dep);
    const dMin = Math.min(...boxes.map(B => B.dep)), dMax = Math.max(...boxes.map(B => B.dep)), fogA = dep => .3 * Math.pow(Math.max(0, (dep - dMin) / (dMax - dMin)), 1.4);
    const LEAF = ['#2F9A3C', '#3FAE48', '#278634', '#55BE4E', '#1F7430'], nrm = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }, light = Object.fromEntries(Object.entries(nrm).map(([k2, n]) => [k2, .62 + .55 * Math.max(0, n[0] * TOSUN[0] + n[1] * TOSUN[1])]));
    const face = (pts3, tone, seed, top, dep, open = [1, 1, 1, 1]) => { const pts = pts3.map(p => P(...p)); if (pts.some(p => p[2] < 30)) return;
      poly(pts); const k = tone, fo = fogA(dep);
      c.fillStyle = top ? `rgb(${Math.min(255, 128 * k) | 0},${Math.min(255, 196 * k) | 0},${58 * k | 0})` : `rgb(${26 * k | 0},${96 * k | 0},${40 * k | 0})`; c.fill();
      c.save(); poly(pts); c.clip();
      // leaf clumps on a world grid (~15 units), jittered, radius by the distance: dense small leaves, not bubbles
      const A = pts3[0], B = pts3[1], C = pts3[2], D = pts3[3], lerp = (p, r2, x) => p.map((v, m) => v + (r2[m] - v) * x), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      const nu = Math.max(2, Math.round(dist(A, B) / 15)), nv = Math.max(2, Math.round(dist(A, D) / 15)), sc = f / dep;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const s = hash(seed * 13.1 + i * 7.7 + j * 3.3), t2 = hash(seed * 5.3 + i * 2.1 + j * 9.1);
        const pt = lerp(lerp(A, B, (i + .2 + .6 * s) / nu), lerp(D, C, (i + .2 + .6 * s) / nu), (j + .2 + .6 * t2) / nv), [x, y] = P(...pt), rr = 9.5 * sc * (.75 + .5 * s);
        if (rr < .6) continue;
        c.fillStyle = 'rgba(14,58,20,.32)'; c.beginPath(); c.arc(x + rr * .3, y + rr * .35, rr, 0, TAU); c.fill();
        c.fillStyle = LEAF[Math.floor(s * LEAF.length)]; c.globalAlpha = .6 + .4 * Math.min(1, k); c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.globalAlpha = 1;
        if (top || k > .9) { c.fillStyle = `rgba(255,240,140,${top ? .32 : .2})`; c.beginPath(); c.arc(x - rr * .3, y - rr * .35, rr * .42, 0, TAU); c.fill(); }
        if (top && s > .965) { c.fillStyle = ['#FFFFFF', '#FFD84A', '#FF8FC0'][Math.floor(t2 * 3)]; c.beginPath(); c.arc(x, y - rr * .2, rr * .35, 0, TAU); c.fill(); } }   // a few blossoms on the tops
      if (!top) { const g = c.createLinearGradient(0, Math.min(...pts.map(p => p[1])), 0, Math.max(...pts.map(p => p[1]))); g.addColorStop(0, 'rgba(255,215,120,.5)'); g.addColorStop(.12, 'rgba(255,215,120,.12)'); g.addColorStop(.4, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,30,20,.72)'); /* light top, dark foot */ c.fillStyle = g; c.fillRect(0, 0, W, H); }
      if (!top) { c.fillStyle = `rgba(255,225,150,${.12 * Math.max(0, k - .95) * 8})`; c.fillRect(0, 0, W, H); }   // sunlit faces glow warm
      if (fo > 0) { c.fillStyle = `rgba(255,226,170,${fo})`; c.fillRect(0, 0, W, H); }
      c.restore(); c.strokeStyle = `rgba(14,40,16,${.75 - fo})`; c.lineWidth = Math.max(1, 2.6 * f / dep * 1.2); c.lineCap = c.lineJoin = 'round';
      c.beginPath(); for (let e = 0; e < 4; e++) if (open[e]) { const p0 = pts[e], p1 = pts[(e + 1) % 4]; c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); } c.stroke(); };
    // ---- the eight coloured gates: two cream stone pillars with a coloured cap + an arch in the door colour; sorted with the hedges
    const gateDraw = D => { const gx = D.gate[0] - X0, gy = D.gate[1] - Y0, hor = D.side === 'N' || D.side === 'S', half = M.CW / 2 + 6, pw = 15, ph = HH * 1.18;
      const ends = [-1, 1].map(s2 => hor ? [gx + s2 * half, gy] : [gx, gy + s2 * half]);
      const pillar = ([pu, pv]) => { const b3 = [[pu - pw, pv - pw], [pu + pw, pv - pw], [pu + pw, pv + pw], [pu - pw, pv + pw]];
        const fc = [[b3[3], b3[2], cam.v > pv + pw, '#E9E0C8'], [b3[1], b3[0], cam.v < pv - pw, '#CFC3A3'], [b3[0], b3[3], cam.u < pu - pw, '#DCD1B4'], [b3[2], b3[1], cam.u > pu + pw, '#C9BC9A']];
        for (const [p, q, vis, col] of fc) if (vis) { const pts = [P(p[0], p[1], ph), P(q[0], q[1], ph), P(q[0], q[1], 0), P(p[0], p[1], 0)]; if (pts.some(z => z[2] < 30)) return; poly(pts); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(60,50,30,.8)'; c.lineWidth = Math.max(1, 2.2 * f / pts[0][2]); c.stroke(); }
        const cap = [[pu - pw - 4, pv - pw - 4], [pu + pw + 4, pv - pw - 4], [pu + pw + 4, pv + pw + 4], [pu - pw - 4, pv + pw + 4]].map(([u, v]) => P(u, v, ph)); poly(cap); c.fillStyle = D.hex; c.fill(); c.stroke();
        const k = P(pu, pv, ph + 10); c.fillStyle = '#FFD84A'; c.strokeStyle = 'rgba(60,40,0,.8)'; c.beginPath(); c.arc(k[0], k[1], Math.max(2, 9 * f / k[2]), 0, TAU); c.fill(); c.stroke(); };
      const arch = () => { const pts = []; for (let q = 0; q <= 16; q++) { const a = Math.PI * q / 16, x = -Math.cos(a), z = ph + 4 + Math.sin(a) * half * .55; pts.push(hor ? P(gx + x * half, gy, z) : P(gx, gy + x * half, z)); }
        if (pts.some(z => z[2] < 30)) return; const lw = Math.max(3, 13 * f / pts[8][2]); c.lineCap = c.lineJoin = 'round';
        c.beginPath(); pts.forEach(([x, y], q) => q ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = 'rgba(30,25,20,.9)'; c.lineWidth = lw * 1.5; c.stroke();
        c.strokeStyle = D.hex; c.lineWidth = lw; c.shadowColor = D.hex; c.shadowBlur = 22; c.stroke(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = lw * .28; c.stroke();   // the shine
        const top = pts[8]; c.fillStyle = '#FFD84A'; c.strokeStyle = 'rgba(60,40,0,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(top[0], top[1], lw * .9, 0, TAU); c.fill(); c.stroke(); };
      const far = ends.map(e => P(e[0], e[1], ph)[2]); const order = far[0] > far[1] ? [0, 1] : [1, 0];
      pillar(ends[order[0]]); arch(); pillar(ends[order[1]]); };
    for (const D of M.DOORS) { const gx = D.gate[0] - X0, gy = D.gate[1] - Y0; boxes.push({ gate: D, dep: P(gx, gy, HH / 2)[2] }); }
    boxes.sort((p, q) => q.dep - p.dep);
    for (const B of boxes) { if (B.gate) { gateDraw(B.gate); continue; } const { u0, v0, u1, v1, a, b, dep } = B, seed = a * 31 + b * 7, cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
      // a contact shadow on the floor (sun from the back-right → shadow towards the camera-left)
      { const s = [[u0 - 18, v0 + 10, 0], [u1 - 18, v0 + 10, 0], [u1 - 18, v1 + 22, 0], [u0 - 18, v1 + 22, 0]].map(p => P(...p)); if (s.every(p => p[2] > 30)) { poly(s); c.fillStyle = 'rgba(40,50,20,.22)'; c.fill(); } }
      const h = (p, q) => M.hedge(p, q);   // a side face continues into the neighbour's same face → no vertical seam there
      const sides = [['S', [[u0, v1, 0], [u1, v1, 0], [u1, v1, HH], [u0, v1, HH]], cam.v > v1, h(a, b + 1), [h(a + 1, b) && !h(a + 1, b + 1), h(a - 1, b) && !h(a - 1, b + 1)]],
        ['N', [[u1, v0, 0], [u0, v0, 0], [u0, v0, HH], [u1, v0, HH]], cam.v < v0, h(a, b - 1), [h(a - 1, b) && !h(a - 1, b - 1), h(a + 1, b) && !h(a + 1, b - 1)]],
        ['W', [[u0, v0, 0], [u0, v1, 0], [u0, v1, HH], [u0, v0, HH]], cam.u < u0, h(a - 1, b), [h(a, b + 1) && !h(a - 1, b + 1), h(a, b - 1) && !h(a - 1, b - 1)]],
        ['E', [[u1, v1, 0], [u1, v0, 0], [u1, v0, HH], [u1, v1, HH]], cam.u > u1, h(a + 1, b), [h(a, b - 1) && !h(a + 1, b - 1), h(a, b + 1) && !h(a + 1, b + 1)]]];
      for (const [nm, q, vis, hid, [contR, contL]] of sides) if (vis && !hid) face([q[3], q[2], q[1], q[0]], light[nm], seed + nm.charCodeAt(0), false, dep, [1, !contR, 0, !contL]);
      face([[u0, v0, HH], [u1, v0, HH], [u1, v1, HH], [u0, v1, HH]], 1.05, seed + 99, true, dep, [!h(a, b - 1), !h(a + 1, b), !h(a, b + 1), !h(a - 1, b)]); }
    // ---- warm light over all + a soft vignette
    // 16.12: a warm golden grade (overlay) + the sun's bloom from the arena side (screen) + a darker near corner → depth
    { const sx = o.lightX ?? W, sy = -60; c.save(); c.globalCompositeOperation = 'overlay'; c.fillStyle = 'rgba(255,170,70,.25)'; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'screen'; const sb = c.createRadialGradient(sx, sy, 0, sx, sy, W * .62); sb.addColorStop(0, 'rgba(255,225,150,.75)'); sb.addColorStop(.35, 'rgba(255,190,100,.32)'); sb.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = sb; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'multiply'; const nb = c.createRadialGradient(0, H, 0, 0, H, W * .55); nb.addColorStop(0, 'rgba(90,70,90,.55)'); nb.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = nb; c.fillRect(0, 0, W, H); c.restore(); }
  }
  return { draw };
})();
