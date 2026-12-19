// tools/arena/maze_art.js — the look of the maze (long_maze_probe): top-down with a 3/4 tilt — hedges stand HB tall (the top face shifted up,
// the front face below it, a shadow cast into the corridor), stone paving, the platform, the 8 glowing doors, the keys, the spikes, the water.
// Everything draws in WORLD units (the scene sets the camera transform); k = screen px per world unit (for line widths).
window.MZA = (() => {
  const M = MZM, INK = ART.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, hash = FRA.hash, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (h1, h2, u) => CLIB.U.mixHex(h1, h2, u), hexA = (h, a) => CLIB.U.hexA(h, a);
  const lw = k => Math.max(1.1, Math.min(2.6, 3.2 / k));          // outline width in world units (~3 px at close-up, 2.4 px wide)
  const H = 27;                                                     // the hedges' visible side wall (3/4 view: the top face is lifted by H)
  const SUN = [15, 11];                                             // the sun is upper left: shadows fall to the lower right by this much
  // ---------------- floor: worn paving with moss in the joints, grass patches, flowers at the hedge feet, petals; the platform; the hedges' cast shadow
  const STONE = ['#E8D2A0', '#E0C892', '#EDDAAE', '#D8BF86', '#E4CC98', '#DCC48E'];
  const h2 = (a, b) => hash(a * 12.9898 + b * 78.233);
  function floor(c, V, k, t) {
    const a0 = Math.max(0, M.fineColOf(V.x0) - 1), a1 = Math.min(M.FW - 1, M.fineColOf(V.x1) + 1), b0 = Math.max(0, M.fineRowOf(V.y0) - 1), b1 = Math.min(M.FH - 1, M.fineRowOf(V.y1 + H) + 1);
    c.fillStyle = '#9C8660'; c.fillRect(M.X0, M.Y0, M.X1 - M.X0, M.Y1 - M.Y0);                       // grout
    const S = 20, Lw = lw(k);
    for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { if (M.hedge(a, b)) continue;
      const x = M.tileX(a), y = M.tileY(b), w = M.tileW(a), h = M.tileH(b);
      for (let sy = Math.floor(y / S) * S; sy < y + h; sy += S) { const row = Math.round(sy / S), off = (row & 1) * S / 2;
        for (let sx = Math.floor((x - off) / S) * S + off; sx < x + w; sx += S) { const X = Math.max(sx, x), Y = Math.max(sy, y), X2 = Math.min(sx + S, x + w), Y2 = Math.min(sy + S, y + h); if (X2 <= X || Y2 <= Y) continue;
          const hh = h2(sx, sy), q = h2(sy, sx * 1.3), ww = X2 - X - 1.8, hg = Y2 - Y - 1.8; if (ww < 2 || hg < 2) continue;
          c.fillStyle = STONE[Math.floor(hh * STONE.length)]; c.fillRect(X + .9, Y + .9, ww, hg);
          c.fillStyle = 'rgba(255,250,228,.42)'; c.fillRect(X + .9, Y + .9, ww, 1.3); c.fillRect(X + .9, Y + .9, 1.3, hg);          // bevel: lit top-left
          c.fillStyle = 'rgba(96,72,36,.30)'; c.fillRect(X + .9, Y2 - 2.2, ww, 1.3); c.fillRect(X2 - 2.2, Y + .9, 1.3, hg);         // shade bottom-right
          if (q < .16) { c.fillStyle = 'rgba(150,120,80,.22)'; c.beginPath(); c.ellipse(X + ww * (.3 + .4 * hh), Y + hg * (.3 + .4 * q * 5), ww * .28, hg * .2, hh * 3, 0, TAU); c.fill(); }   // worn patch
          if (hh > .94) { c.strokeStyle = 'rgba(80,60,30,.45)'; c.lineWidth = Lw * .45; c.beginPath(); c.moveTo(X + 3, Y + hg * q * 4); c.lineTo(X + ww * .45, Y + hg * .5); c.lineTo(X + ww * .8, Y + hg - 2); c.stroke(); }   // crack
          if (q > .8) { c.fillStyle = q > .93 ? 'rgba(86,150,52,.75)' : 'rgba(104,150,62,.5)'; c.fillRect(X - .6, Y2 - 1.6, ww + 2.4, 2.6); if (q > .9) c.fillRect(X2 - 1.6, Y - .6, 2.6, hg + 2.4); } } }   // moss in the joints
      // grass patches (in cell tiles, against a hedge corner) and petals
      if (a % 2 && b % 2) { const g0 = h2(a * 3, b * 7);
        if (g0 < .42) { const corner = Math.floor(h2(a, b * 5) * 4), px = corner & 1 ? x + w - 9 : x + 9, py = corner & 2 ? y + h - 6 : y + 12; grassPatch(c, px, py, 7 + Math.floor(g0 * 14), g0, Lw); }
        for (let p = 0; p < 3; p++) { const u = h2(a * 11 + p, b * 13), v = h2(b * 17 + p, a * 19); if (u > .55) continue; const px = x + 8 + u * 1.7 * (w - 16), py = y + 8 + v * (h - 16), dr = sin(t * .6 + p + a) * 1.2;
          c.save(); c.translate(px + dr, py); c.rotate(u * 9 + t * .15); c.fillStyle = p % 2 ? 'rgba(255,170,205,.9)' : 'rgba(255,240,245,.9)'; c.beginPath(); c.ellipse(0, 0, 2.6, 1.5, 0, 0, TAU); c.fill(); c.restore(); } } }
    // the platform: a round stone plaza with a compass star
    { const x0 = M.cx(6) - 46, x1 = M.cx(8) + 46, y0 = M.cy(3) - 46, y1 = M.cy(4) + 46, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      c.save(); c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, 40); const g = c.createRadialGradient(mx - 60, my - 40, 10, mx, my, 320); g.addColorStop(0, '#FBF1D6'); g.addColorStop(1, '#D6C190'); c.fillStyle = g; c.fill();
      c.lineWidth = Lw * 1.4; c.strokeStyle = '#8F784A'; c.stroke(); c.clip();
      c.strokeStyle = 'rgba(150,120,70,.55)'; c.lineWidth = Lw; for (const rr of [60, 95, 130]) { c.beginPath(); c.ellipse(mx, my, rr * 1.7, rr * .62, 0, 0, TAU); c.stroke(); }
      c.fillStyle = 'rgba(214,165,60,.6)'; c.beginPath(); for (let i = 0; i < 16; i++) { const an = i * TAU / 16, rr = i % 2 ? 26 : 78; c[i ? 'lineTo' : 'moveTo'](mx + cos(an) * rr * 1.6, my + sin(an) * rr * .62); } c.closePath(); c.fill();
      c.restore(); }
    // the hedges' cast shadow (one path: overlaps never darken twice), a hard core + a soft rim
    const sc = c.getTransform().a; c.save(); c.filter = `blur(${Math.max(1, 5 * sc).toFixed(1)}px)`;
    for (const [ox, oy, al] of [[SUN[0], SUN[1], .36]]) { const p = new Path2D();
      for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) if (M.hedge(a, b)) { const x = M.tileX(a), y = M.tileY(b) - H * .3, w = M.tileW(a), h = M.tileH(b) + H * .3; p.rect(x + ox, y + oy, w, h); }
      c.fillStyle = `rgba(40,46,14,${al})`; c.fill(p); } c.restore();
  }
  function grassPatch(c, x, y, n, s, Lw) { c.save(); c.fillStyle = 'rgba(70,130,40,.35)'; c.beginPath(); c.ellipse(x, y, 11, 4.5, 0, 0, TAU); c.fill(); c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const u = hash(s * 91 + i * 1.7), bx = x + (u - .5) * 18, hh = 6 + 7 * hash(s * 13 + i), lean = (hash(i * 3.3 + s) - .5) * 7;
      c.strokeStyle = i % 3 ? '#4FA53A' : '#7DCB4E'; c.lineWidth = Lw * .8; c.beginPath(); c.moveTo(bx, y + 2); c.quadraticCurveTo(bx + lean * .3, y - hh * .6, bx + lean, y - hh); c.stroke(); }
    if (s < .2) { const col = ['#FFFFFF', '#FFD84A', '#FF8FC0'][Math.floor(s * 15) % 3]; flower(c, x + 4, y - 7, col, 1); } c.restore(); }
  function flower(c, x, y, col, sc = 1) { c.fillStyle = col; for (let p = 0; p < 5; p++) { const an = p * TAU / 5; c.beginPath(); c.arc(x + cos(an) * 2.4 * sc, y + sin(an) * 2.4 * sc, 2 * sc, 0, TAU); c.fill(); } c.fillStyle = '#E89A1A'; c.beginPath(); c.arc(x, y, 1.4 * sc, 0, TAU); c.fill(); }
  // ---------------- the water: the moat round the maze + the flooded edge cells (each floods once, the front walks inward); foam, glints, a light haze
  function bandPoly(B, t) { const p = new Path2D(), wob = (s, q) => (1.2 + 2.3 * B.f) * sin(s * .07 + t * 2.1 + q) + 1.4 * B.f * sin(s * .16 - t * 1.4 + q * 2), st = 8, pts = [];
    if (B.d === 'N') { pts.push([B.x0, B.y0], [B.x1, B.y0]); for (let x = B.x1; x >= B.x0 - .1; x -= st) pts.push([x, B.y1 + wob(x, 0)]); }
    if (B.d === 'S') { pts.push([B.x0, B.y1], [B.x1, B.y1]); for (let x = B.x1; x >= B.x0 - .1; x -= st) pts.push([x, B.y0 - wob(x, 1)]); }
    if (B.d === 'W') { pts.push([B.x0, B.y0], [B.x0, B.y1]); for (let y = B.y1; y >= B.y0 - .1; y -= st) pts.push([B.x1 + wob(y, 2), y]); }
    if (B.d === 'E') { pts.push([B.x1, B.y0], [B.x1, B.y1]); for (let y = B.y1; y >= B.y0 - .1; y -= st) pts.push([B.x0 - wob(y, 3), y]); }
    pts.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y)); p.closePath(); return { p, front: pts.slice(2) }; }
  function water(c, V, k, t) {
    const BS = M.allBands(t).filter(B => B.x1 > V.x0 - 40 && B.x0 < V.x1 + 40 && B.y1 > V.y0 - 40 && B.y0 < V.y1 + 40).map(B => ({ ...B, ...bandPoly(B, t) }));
    const P = new Path2D(); const big = new Path2D(); big.rect(V.x0 - 400, V.y0 - 400, V.x1 - V.x0 + 800, V.y1 - V.y0 + 800); big.rect(M.X0 + M.WT * .5, M.Y0 + M.WT * .5, M.X1 - M.X0 - M.WT, M.Y1 - M.Y0 - M.WT);
    c.save(); c.clip(big, 'evenodd'); paintWater(c, V, t); c.restore();                            // the moat (outside the outer hedge)
    if (BS.length) { BS.forEach(B => P.addPath(B.p)); c.save(); c.clip(P); paintWater(c, V, t); c.restore();
      // haze on the dry side of each front + the foam line
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      for (const B of BS) { if (B.f >= 1 && B.f <= 0) continue; const fr = B.front, nx = B.d === 'N' ? [0, 1] : B.d === 'S' ? [0, -1] : B.d === 'W' ? [1, 0] : [-1, 0];
        const g = c.createLinearGradient(fr[0][0], fr[0][1], fr[0][0] + nx[0] * 26, fr[0][1] + nx[1] * 26); g.addColorStop(0, `rgba(235,248,255,${.32 + .08 * sin(t * 1.3 + B.x0)})`); g.addColorStop(1, 'rgba(235,248,255,0)');
        c.fillStyle = g; const hz = new Path2D(); fr.forEach(([x, y], i) => hz[i ? 'lineTo' : 'moveTo'](x, y)); for (let i = fr.length - 1; i >= 0; i--) hz.lineTo(fr[i][0] + nx[0] * 26, fr[i][1] + nx[1] * 26); hz.closePath(); c.fill(hz);
        const fl = new Path2D(); fr.forEach(([x, y], i) => fl[i ? 'lineTo' : 'moveTo'](x, y));
        c.strokeStyle = 'rgba(190,235,255,.55)'; c.lineWidth = 9; c.stroke(fl); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4.2; c.stroke(fl);
        // bubbles riding on the front
        c.fillStyle = 'rgba(255,255,255,.9)'; for (let q = 0; q < fr.length; q += 2) { const ph = (t * .8 + hash(q * 3.1 + B.x0 + B.y0)) % 1, [x, y] = fr[q]; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(x - nx[0] * (3 + ph * 10), y - nx[1] * (3 + ph * 10), 1.4 + 1.8 * hash(q + B.y0), 0, TAU); c.fill(); } c.globalAlpha = 1;
        // side edges where the neighbour along the edge has less water
        const side = (sx0, sy0, sx1, sy1) => { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(sx0, sy0); c.lineTo(sx1, sy1); c.stroke(); };
        const lvl = (i, j) => { const F = M.FLOOD.get(i + ',' + j); if (!F) return null; const b = M.bands(F, t).find(q => q.d === B.d); return b || null; };
        if (B.d === 'N' || B.d === 'S') for (const [di, ex] of [[-1, B.x0], [1, B.x1]]) { const F = [...M.FLOOD.values()].find(q => q.dirs.includes(B.d) && Math.abs((B.x0 + B.x1) / 2 - (M.cx(q.i))) < 2 && (B.d === 'N' ? q.j === 0 : q.j === M.NR - 1)); if (!F) continue;
          const n = lvl(F.i + di, F.j), ownF = B.d === 'N' ? B.y1 : B.y0, nF = n ? (B.d === 'N' ? n.y1 : n.y0) : (B.d === 'N' ? M.Y0 + M.WT : M.Y1 - M.WT); if (B.d === 'N' ? ownF > nF + 2 : ownF < nF - 2) side(ex, nF, ex, ownF); }
        if (B.d === 'W' || B.d === 'E') for (const [dj, ey] of [[-1, B.y0], [1, B.y1]]) { const F = [...M.FLOOD.values()].find(q => q.dirs.includes(B.d) && Math.abs((B.y0 + B.y1) / 2 - (M.cy(q.j))) < 2 && (B.d === 'W' ? q.i === 0 : q.i === M.NC - 1)); if (!F) continue;
          const n = lvl(F.i, F.j + dj), ownF = B.d === 'W' ? B.x1 : B.x0, nF = n ? (B.d === 'W' ? n.x1 : n.x0) : (B.d === 'W' ? M.X0 + M.WT : M.X1 - M.WT); if (B.d === 'W' ? ownF > nF + 2 : ownF < nF - 2) side(nF, ey, ownF, ey); } }
      c.restore(); }
    // door daises: dry raised stone pads on the door cells once water is next to them
    for (const dr of M.DOORS) { const wet = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([di, dj]) => M.fl([dr.i + di, dr.j + dj], t) > 0); if (wet) daisAt(c, dr, k); }
  }
  function paintWater(c, V, t) {
    const g = c.createLinearGradient(0, M.Y0 - 200, 0, M.Y1 + 200); g.addColorStop(0, '#2C9BE6'); g.addColorStop(.5, '#3DB6F2'); g.addColorStop(1, '#2890DE'); c.fillStyle = g; c.fillRect(V.x0 - 400, V.y0 - 400, V.x1 - V.x0 + 800, V.y1 - V.y0 + 800);
    c.strokeStyle = 'rgba(225,247,255,.5)'; c.lineWidth = 2.2; c.lineCap = 'round';
    for (let i = 0; i < 420; i++) { const x = M.X0 - 260 + hash(i * 3.1) * (M.X1 - M.X0 + 520), y = M.Y0 - 200 + hash(i * 7.7) * (M.Y1 - M.Y0 + 400);
      if (x < V.x0 - 30 || x > V.x1 + 30 || y < V.y0 - 30 || y > V.y1 + 30) continue; const ph = t * 1.4 + i; c.globalAlpha = .3 + .3 * sin(ph);
      c.beginPath(); c.moveTo(x - 9, y); c.quadraticCurveTo(x - 3, y - 3 * sin(ph), x + 2, y); c.quadraticCurveTo(x + 6, y + 3 * sin(ph), x + 11, y); c.stroke(); }
    // sun glints (4-point stars that twinkle)
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 160; i++) { const x = M.X0 - 200 + hash(i * 5.3 + 1) * (M.X1 - M.X0 + 400), y = M.Y0 - 150 + hash(i * 2.9 + 4) * (M.Y1 - M.Y0 + 300);
      if (x < V.x0 - 20 || x > V.x1 + 20 || y < V.y0 - 20 || y > V.y1 + 20) continue; const a = Math.max(0, sin(t * 2.2 + i * 1.7)); if (a < .2) continue; c.globalAlpha = a * .9; const r1 = 5 * a, r2 = 1.1;
      c.beginPath(); for (let q = 0; q < 8; q++) { const an = q * Math.PI / 4, rr = q % 2 ? r2 : r1; c[q ? 'lineTo' : 'moveTo'](x + cos(an) * rr, y + sin(an) * rr); } c.closePath(); c.fill(); }
    c.globalAlpha = 1; }
  function daisAt(c, dr, k) { const x = M.cx(dr.i), y = M.cy(dr.j), h = 40, e = 7;
    c.fillStyle = '#7E6A47'; c.fillRect(x - h, y - h + e, 2 * h, 2 * h); c.fillStyle = '#DCC896'; c.beginPath(); c.roundRect(x - h, y - h, 2 * h, 2 * h, 4); c.fill(); c.lineWidth = lw(k); c.strokeStyle = '#6E5C3A'; c.stroke();
    c.strokeStyle = hexA(dr.hex, .8); c.lineWidth = 3; c.beginPath(); c.roundRect(x - h + 6, y - h + 6, 2 * h - 12, 2 * h - 12, 4); c.stroke(); }
  // ---------------- hedges: one fine row b, runs of consecutive hedge tiles; the side wall (front face) + the top, lit from the upper left
  const LEAF = ['#3FA548', '#48B34E', '#379A42', '#52BD55', '#2F8E3C'];
  function hedgeRow(c, b, a0, a1, k, t) {
    let a = a0; while (a <= a1) { if (!M.hedge(a, b)) { a++; continue; } let e = a; while (e + 1 <= a1 && M.hedge(e + 1, b)) e++;
      run(c, M.tileX(a), M.tileY(b), M.tileX(e) + M.tileW(e) - M.tileX(a), M.tileH(b), k, t, a, b, !M.hedge(a, b + 1) || !M.hedge(e, b + 1)); a = e + 1; } }
  function run(c, x, y, w, h, k, t, a, b) {
    const L = lw(k), fy = y + h - H, ty = y - H;
    // the side wall: leafy, dark at the foot, a contact shadow on the floor, flowers and grass at its foot
    c.fillStyle = 'rgba(30,36,10,.38)'; c.beginPath(); c.ellipse(x + w / 2, y + h + 1, w / 2 + 3, 4, 0, 0, TAU); c.fill();
    const g1 = c.createLinearGradient(0, fy, 0, y + h); g1.addColorStop(0, '#2E8A36'); g1.addColorStop(.55, '#1F6A2A'); g1.addColorStop(1, '#123F18');
    c.save(); c.beginPath(); c.roundRect(x, fy, w, H, [0, 0, 7, 7]); c.fillStyle = g1; c.fill(); c.clip();
    for (let s = x - 4; s < x + w + 4; s += 8) for (let r = 0; r < 3; r++) { const hh = hash(s * .7 + b * 3.1 + r * 9.7), py = fy + 4 + r * 8 + hh * 4, px = s + (r % 2) * 4;
      c.fillStyle = r === 0 ? 'rgba(90,170,80,.55)' : r === 1 ? 'rgba(40,110,45,.6)' : 'rgba(15,60,22,.55)'; c.beginPath(); c.arc(px, py, 5.2 - r * .6 + hh * 1.5, 0, TAU); c.fill(); }
    const sg = c.createLinearGradient(x, 0, x + Math.min(60, w), 0); sg.addColorStop(0, 'rgba(255,240,170,.22)'); sg.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = sg; c.fillRect(x, fy, Math.min(60, w), H);   // the sunlit west end
    c.restore();
    c.lineWidth = L; c.strokeStyle = INK; c.beginPath(); c.roundRect(x, fy, w, H, [0, 0, 7, 7]); c.stroke();
    c.lineCap = 'round'; for (let s = x + 3; s < x + w - 2; s += 5) { const hh = hash(s * 1.37 + b * 3); if (hh < .35) continue; c.strokeStyle = hh > .8 ? '#8AD45A' : '#5DB54A'; c.lineWidth = L * .85; c.beginPath(); c.moveTo(s, y + h + 1); c.lineTo(s + 2 - 4 * hh, y + h - 5 - 6 * hh); c.stroke(); }
    for (let s = Math.ceil(x / 23) * 23; s < x + w - 4; s += 23) { const hh = hash(s * 2.9 + b * 5.3); if (hh > .32) continue; flower(c, s + 6, y + h + 2, ['#FFFFFF', '#FFD84A', '#FF8FC0', '#B98CFF'][Math.floor(hh * 12.4) % 4], .9); }
    // the top: leaf clumps, sunlit upper-left, shade lower-right; glints that twinkle
    const g = c.createLinearGradient(x, ty, x + w * .3, ty + h); g.addColorStop(0, '#6ACF5F'); g.addColorStop(1, '#2E8A3C');
    c.fillStyle = g; c.beginPath(); c.roundRect(x, ty, w, h, 9); c.fill();
    c.save(); c.beginPath(); c.roundRect(x, ty, w, h, 9); c.clip();
    const st = 12; for (let yy = Math.floor(ty / st) * st; yy < ty + h + st; yy += st) for (let xx = Math.floor(x / st) * st; xx < x + w + st; xx += st) {
      const hh = hash(xx * .913 + yy * 3.37), px = xx + (hash(xx + yy * 1.7) - .5) * 8, py = yy + (hash(xx * 2.3 - yy) - .5) * 8, r = 6.5 + hh * 4;
      c.fillStyle = 'rgba(16,62,22,.42)'; c.beginPath(); c.arc(px + 2, py + 2.6, r, 0, TAU); c.fill();
      c.fillStyle = LEAF[Math.floor(hh * LEAF.length)]; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill();
      c.fillStyle = 'rgba(205,255,160,.42)'; c.beginPath(); c.arc(px - r * .32, py - r * .38, r * .5, 0, TAU); c.fill();
      if (hh > .86) { const tw = .5 + .5 * sin(t * 3 + xx * .3 + yy); c.fillStyle = `rgba(255,255,225,${.55 + .4 * tw})`; c.beginPath(); c.arc(px - r * .45, py - r * .5, 1.3 + 1.2 * tw, 0, TAU); c.fill(); } }
    for (let yy = Math.floor(ty / 31) * 31; yy < ty + h; yy += 31) for (let xx = Math.floor(x / 37) * 37; xx < x + w; xx += 37) { const hh = hash(xx * 7.1 + yy * .3); if (hh > .4) continue;
      flower(c, xx + hash(xx * 3 + yy) * 30, yy + hash(yy * 5 + xx) * 25, ['#FF7FB0', '#FFFFFF', '#FFD84A', '#B98CFF'][Math.floor(hh * 9.9) % 4], 1); }
    const sh = c.createLinearGradient(x + w - 14, 0, x + w, 0); sh.addColorStop(0, 'rgba(10,50,20,0)'); sh.addColorStop(1, 'rgba(10,50,20,.35)'); c.fillStyle = sh; c.fillRect(x + w - 14, ty, 14, h);
    const sb = c.createLinearGradient(0, ty + h - 12, 0, ty + h); sb.addColorStop(0, 'rgba(10,50,20,0)'); sb.addColorStop(1, 'rgba(10,50,20,.32)'); c.fillStyle = sb; c.fillRect(x, ty + h - 12, w, 12);
    c.restore();
    c.strokeStyle = 'rgba(225,255,180,.7)'; c.lineWidth = L * 1.1; c.beginPath(); c.moveTo(x + 8, ty + 2.5); c.lineTo(x + w - 9, ty + 2.5); c.stroke(); c.beginPath(); c.moveTo(x + 2.5, ty + 8); c.lineTo(x + 2.5, ty + h - 9); c.stroke();
    c.lineWidth = L; c.strokeStyle = INK; c.beginPath(); c.roundRect(x, ty, w, h, 9); c.stroke(); }  // ---------------- doors: a stone arch with a glowing gate of the door's colour; open 0…1 (the gate slides up into the arch)
  function door(c, dr, open, k, t, used, baseOv) {
    const L = lw(k), hex = dr.hex, pulse = .75 + .25 * sin(t * 3.2 + dr.i), AH = 74;
    c.save();
    if (dr.side === 'N' || dr.side === 'S') {
      const gx = dr.gate[0], base = baseOv != null ? baseOv : dr.side === 'N' ? M.Y0 + M.WT : M.Y1, hw = M.CW / 2 + 2;
      // glow on the floor inside the maze in front of the door
      if (!dr.flat) { const fy = dr.side === 'N' ? base + 26 : base - M.WT - 26, gg = c.createRadialGradient(gx, fy, 4, gx, fy, 80); gg.addColorStop(0, hexA(hex, .45 * pulse)); gg.addColorStop(1, hexA(hex, 0)); c.fillStyle = gg; c.fillRect(gx - 90, fy - 90, 180, 180); }
      // the opening (behind the gate): light of the door's colour
      const top = base - AH, ag = c.createLinearGradient(0, top, 0, base); ag.addColorStop(0, mix(hex, '#FFFFFF', .55)); ag.addColorStop(1, hex);
      c.beginPath(); c.moveTo(gx - hw, base); c.lineTo(gx - hw, top + hw); c.arc(gx, top + hw, hw, Math.PI, 0); c.lineTo(gx + hw, base); c.closePath(); c.fillStyle = ag; c.globalAlpha = .55 + .45 * open; c.fill(); c.globalAlpha = 1;
      // gate bars (slide up)
      c.save(); c.clip(); const lift = open * (AH + 10);
      c.fillStyle = mix(hex, '#1A1428', .25); for (let i = -3; i <= 3; i++) { const bx = gx + i * 11; c.fillRect(bx - 3, top - lift, 6, AH + 4); }
      c.fillRect(gx - hw, base - 22 - lift, 2 * hw, 5); c.fillRect(gx - hw, top + 26 - lift, 2 * hw, 5);
      c.strokeStyle = mix(hex, '#FFFFFF', .6); c.lineWidth = 1.6; for (let i = -3; i <= 3; i++) { const bx = gx + i * 11 - 1.5; c.beginPath(); c.moveTo(bx, top - lift); c.lineTo(bx, base - lift); c.stroke(); }
      // the lock (a keyhole plate) on the closed gate
      if (open < .05) { c.fillStyle = '#F2C94C'; c.beginPath(); c.roundRect(gx - 9, base - 44, 18, 22, 4); c.fill(); c.lineWidth = L; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(gx, base - 36, 3, 0, TAU); c.fill(); c.fillRect(gx - 1.5, base - 36, 3, 8); }
      c.restore();
      // the stone arch: two pillars + the curve, a gem of the door's colour at the top
      const stone = (x0, w) => { const sg = c.createLinearGradient(x0, 0, x0 + w, 0); sg.addColorStop(0, '#CFC6B4'); sg.addColorStop(1, '#8F8574'); c.fillStyle = sg; c.beginPath(); c.roundRect(x0, top - 6, w, AH + 6, 3); c.fill(); c.lineWidth = L; c.strokeStyle = INK; c.stroke();
        c.strokeStyle = 'rgba(60,50,40,.35)'; c.lineWidth = L * .7; for (let yy = top + 10; yy < base; yy += 13) { c.beginPath(); c.moveTo(x0 + 2, yy); c.lineTo(x0 + w - 2, yy); c.stroke(); } };
      stone(gx - hw - 13, 14); stone(gx + hw - 1, 14);
      c.lineWidth = 13; c.strokeStyle = '#B5AB97'; c.beginPath(); c.arc(gx, top + hw, hw + 6, Math.PI, 0); c.stroke(); c.lineWidth = L; c.strokeStyle = INK; c.beginPath(); c.arc(gx, top + hw, hw + 12.5, Math.PI, 0); c.stroke(); c.beginPath(); c.arc(gx, top + hw, hw - .5, Math.PI, 0); c.stroke();
      const gy = top + hw - hw - 7, glow = c.createRadialGradient(gx, gy, 2, gx, gy, 30); glow.addColorStop(0, hexA(hex, .9 * pulse)); glow.addColorStop(1, hexA(hex, 0)); c.fillStyle = glow; c.fillRect(gx - 30, gy - 30, 60, 60);
      c.fillStyle = mix(hex, '#FFFFFF', .2); c.beginPath(); c.moveTo(gx, gy - 9); c.lineTo(gx + 8, gy); c.lineTo(gx, gy + 9); c.lineTo(gx - 8, gy); c.closePath(); c.fill(); c.lineWidth = L; c.strokeStyle = INK; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(gx - 2.5, gy - 3, 2, 0, TAU); c.fill();
      if (used) { c.fillStyle = 'rgba(255,255,255,.0)'; }
    } else {
      // side doors (W / E): the same arch as N/S, squeezed to 55 % (turned toward the maze), standing in the gap; glow on the floor inside
      const gx = dr.gate[0], cy = M.cy(dr.j), fx = dr.side === 'W' ? gx + 50 : gx - 50, gg = c.createRadialGradient(fx, cy, 4, fx, cy, 80); gg.addColorStop(0, hexA(hex, .45 * pulse)); gg.addColorStop(1, hexA(hex, 0)); c.fillStyle = gg; c.fillRect(fx - 90, cy - 90, 180, 180);
      c.translate(gx, cy + M.CW / 2 + 2); c.scale(dr.side === 'W' ? .62 : -.62, 1); door(c, { ...dr, side: 'N', gate: [0, 0], i: dr.i, flat: true }, open, k, t, used, 0);
    }    c.restore(); }
  // ---------------- a key (world): x, y = ground; s = half length; spin 0…TAU turns it round its long axis (3/4 look), roll = in-plane angle
  function key(c, x, y, hex, o = {}) {
    const s = o.s || 22, k = o.k || 2, L = lw(k) * (o.lwK || 1), t = o.t || 0, lift = o.lift ?? (14 + 4 * sin(t * 2.6 + x * .01)), sq = o.spin != null ? cos(o.spin) : 1;
    c.save();
    if (o.beam) { const bg = c.createLinearGradient(0, y - 150, 0, y); bg.addColorStop(0, hexA(hex, 0)); bg.addColorStop(1, hexA(hex, .26 * o.beam)); c.fillStyle = bg; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x - 18, y - 150); c.lineTo(x + 18, y - 150); c.lineTo(x + 10, y); c.closePath(); c.fill(); }
    if (o.shadow !== false) { c.fillStyle = 'rgba(10,20,10,.3)'; c.beginPath(); c.ellipse(x, y, s * .8, s * .22, 0, 0, TAU); c.fill(); }
    const Y = y - lift - (o.z || 0);
    if (o.glow !== false) { const gg = c.createRadialGradient(x, Y, 2, x, Y, s * 1.9); gg.addColorStop(0, hexA(hex, .75)); gg.addColorStop(.45, hexA(hex, .3)); gg.addColorStop(1, hexA(hex, 0)); c.fillStyle = gg; c.fillRect(x - s * 2, Y - s * 2, s * 4, s * 4); }
    c.translate(x, Y); c.rotate(o.roll || 0); c.scale(Math.max(.18, Math.abs(sq)), 1);
    const br = s * .42, bx = -s * .55;
    const P = new Path2D(); P.arc(bx, 0, br, 0, TAU); P.rect(bx + br * .7, -s * .11, s * 1.35, s * .22);
    P.rect(s * .55, s * .08, s * .13, s * .26); P.rect(s * .3, s * .08, s * .11, s * .19); P.rect(s * .74, -s * .11, s * .14, s * .5);
    const hole = new Path2D(); hole.arc(bx, 0, br * .45, 0, TAU);
    const g = c.createLinearGradient(0, -br, 0, br); g.addColorStop(0, mix(hex, '#FFFFFF', .55)); g.addColorStop(.5, hex); g.addColorStop(1, mix(hex, '#1A1428', .35));
    c.fillStyle = g; c.fill(P); c.lineWidth = L; c.strokeStyle = INK; c.stroke(P);
    c.fillStyle = '#2A2238'; c.fill(hole); c.stroke(hole);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = L * .9; c.lineCap = 'round'; c.beginPath(); c.arc(bx, 0, br * .74, -2.6, -1.2); c.stroke(); c.beginPath(); c.moveTo(bx + br * .9, -s * .05); c.lineTo(s * .7, -s * .05); c.stroke();
    // gem in the bow
    c.restore();
    if (o.sparkle !== false) for (let i = 0; i < 3; i++) { const ph = (t * .9 + i / 3) % 1, a = sin(ph * Math.PI), px = x + cos(i * 2.1 + t * .5) * s * 1.1, py = Y + sin(i * 2.1 + t * .5) * s * .6 - 4;
      c.fillStyle = `rgba(255,255,240,${.9 * a})`; c.beginPath(); const r1 = 4.5 * a, r2 = 1.2; for (let q = 0; q < 8; q++) { const an = q * Math.PI / 4, rr = q % 2 ? r2 : r1; c[q ? 'lineTo' : 'moveTo'](px + cos(an) * rr, py + sin(an) * rr); } c.closePath(); c.fill(); }
  }
  // ---------------- spikes (the far half of the dead end): a dark plate, hazard stripes, rows of steel cones
  function spikes(c, k, t) {
    const z = M.SPIKE.zone, d = M.SPIKE.dir, L = lw(k);
    c.save(); c.fillStyle = '#4A4552'; c.fillRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0);
    // hazard stripe on the entry edge
    const ex = d[0] > 0 ? z.x0 : d[0] < 0 ? z.x1 : null, ey = d[1] > 0 ? z.y0 : d[1] < 0 ? z.y1 : null;
    c.save(); if (ex != null) { c.beginPath(); c.rect(ex - 5, z.y0, 10, z.y1 - z.y0); } else { c.beginPath(); c.rect(z.x0, ey - 5, z.x1 - z.x0, 10); } c.clip();
    c.fillStyle = '#FFD21E'; c.fillRect(z.x0 - 10, z.y0 - 10, z.x1 - z.x0 + 20, z.y1 - z.y0 + 20); c.fillStyle = '#1A1428'; for (let s = -100; s < 200; s += 12) { c.beginPath(); c.moveTo(z.x0 + s, z.y0 - 10); c.lineTo(z.x0 + s + 6, z.y0 - 10); c.lineTo(z.x0 + s + 6 + 100, z.y1 + 90); c.lineTo(z.x0 + s + 100, z.y1 + 90); c.closePath(); c.fill(); } c.restore();
    const cols = Math.max(2, Math.round((z.x1 - z.x0) / 15)), rows = Math.max(2, Math.round((z.y1 - z.y0) / 13));
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const x = z.x0 + (q + .5 + (r % 2) * .3) * (z.x1 - z.x0) / cols, y = z.y0 + (r + .8) * (z.y1 - z.y0) / rows, h = 15;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + 2, y, 5.5, 2.2, 0, 0, TAU); c.fill();
      const g = c.createLinearGradient(x - 5, 0, x + 5, 0); g.addColorStop(0, '#F4F6FA'); g.addColorStop(.5, '#B8BECB'); g.addColorStop(1, '#6E7484'); c.fillStyle = g;
      c.beginPath(); c.moveTo(x - 5.5, y); c.lineTo(x, y - h); c.lineTo(x + 5.5, y); c.closePath(); c.fill(); c.lineWidth = L * .8; c.strokeStyle = INK; c.stroke(); }
    c.restore(); }
  return { floor, water, hedgeRow, door, key, spikes, lw, daisAt, H };
})();
