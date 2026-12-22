// distances.js: COUNTRY DISTANCES Part 1 (Cheeky Whys), 15.0 s = 32 beats at 128 BPM, 1080Г—1920, seamless loop.
// 4 pairs Г— 8 beats: close-up of ball A on its map в†’ sharp pull-out to the world map, arrow Aв†’B with the capital distance в†’
// dive into the place where the two countries almost touch в†’ cut (beat 4) to the SAME map seen close from above
// (Natural Earth 10m): both shores and the strait, the land under its flags, each ball on its own side, the reaction.
// Everything happens ON the map (channel rule). See STORYBOARD_distances.md. Map: distances_map.js; flags: distances_geo.js.
(() => {
  const BT = 60 / 128, PL = 8 * BT, CUT = 4 * BT;              // beat, pair length 3.75 s, the turn at 1.875 s
  const G_ = GEO;
  const INK = PAL.ink, WHITE = '#FFFDF6', RED = '#FF3B30';
  const SAFE_X = 940, SAFE_Y = 1570;                           // YouTube buttons: right 140 px, bottom 350 px
  const REGK = ['spm', 'aruba', 'kuril', 'ant'];

  const PAIRS = [
    { A: 'FR', B: 'CA', capA: [2.35, 48.86], capB: [-75.7, 45.42], ballA: [2.4, 46.6], ballB: [-100, 56], far: '5 600 KM', near: '19 KM', place: 'SAINT-PIERRE (FRANCE)' },
    { A: 'NL', B: 'VE', capA: [4.9, 52.37], capB: [-66.9, 10.48], ballA: [5.7, 52.2], ballB: [-65, 6.5], far: '7 900 KM', near: '27 KM', place: 'ARUBA (NETHERLANDS)' },
    { A: 'RU', B: 'JP', capA: [37.6, 55.76], capB: [139.7, 35.68], ballA: [48, 56], ballB: [139.5, 37.5], far: '7 500 KM', near: '3.7 KM', place: 'KURIL ISLANDS' },
    { A: 'NO', B: 'AU', capA: [10.75, 59.91], capB: [149.13, -35.28], ballA: [9, 61.5], ballB: [134, -25], far: '16 000 KM', near: '0 KM', place: 'ANTARCTICA' },
  ];
  const RB = 120;                                              // ball radius on screen in the map close-up
  PAIRS.forEach((p, i) => {
    p.touch = GEODATA.regions[REGK[i]].c;                      // the dive ends over the centre of the reaction view
    const pts = [p.capA, p.capB, p.touch, p.ballA, p.ballB].map(q => G_.proj(...q));
    const [a, b] = G_.bbox(pts), bw = b[0] - a[0] + 160, bh = b[1] - a[1] + 220;
    p.zw = Math.min(860 / bw, 1060 / bh); p.zc = 5 * p.zw;
    p.wideC = [(a[0] + b[0]) / 2 + 70 / p.zw, (a[1] + b[1]) / 2 + 10 / p.zw];
    p.rw = RB / p.zc;                                          // ball radius in world px
    const A = G_.proj(...p.ballA), Bp = G_.proj(...p.ballB);
    p.GA = A; p.GB = Bp; p.PA = [A[0], A[1] - p.rw * .95]; p.PB = [Bp[0], Bp[1] - p.rw * .95];
    p.T = G_.proj(...p.touch); p.CA = G_.proj(...p.capA); p.CB = G_.proj(...p.capB);
  });

  // ---------- expressions (blend numerically: faces act, never snap) ----------
  const EXPR = {
    calm: { size: .95, open: .95, lid: .12, tilt: -.15, shine: .5 }, smug: { size: 1, open: .6, lid: .5, tilt: -.2, shine: .4 },
    surprised: { size: 1.32, open: 1.2 }, delight: { size: 1.1, open: .3, happy: 1 }, greedy: { size: 1.15, open: 1, lid: .24, tilt: .55, shine: 1 },
    angry: { size: 1, open: .85, lid: .4, tilt: .85 }, innocent: { size: 1.38, open: 1.15, tilt: -.4, shine: 1.5 }, scared: { size: 1.35, open: 1.2, tilt: -.5 },
    cold: { size: 1, open: .7, lid: .3, tilt: -.6, asym: .2 }, cool: { size: 1, open: .55, lid: .45, tilt: .1, shine: .6 }, curious: { size: 1.1, open: 1, lid: .08, tilt: -.1, shine: .8 },
  };
  const FIELDS = ['size', 'open', 'lid', 'tilt', 'shine', 'asym', 'happy'];
  function expr(t, keys, tr = .14) {
    let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    const cur = EXPR[keys[i][1]], prev = i ? EXPR[keys[i - 1][1]] : cur, k = ease(seg(t, keys[i][0], keys[i][0] + tr)), o = { name: keys[i][1] };
    for (const f of FIELDS) o[f] = lerp(prev[f] || 0, cur[f] || 0, k);
    if (i) o.open *= 1 - .55 * Math.sin(Math.PI * k);
    return o;
  }
  function eyes(r, e, gx, gy, sw) {
    for (const s of [-1, 1]) {
      const a = s < 0 ? 1 - (e.asym || 0) * .5 : 1 + (e.asym || 0) * .35;
      const cx = s * .34 * r + gx * .24 * r, cy = -.1 * r + gy * .2 * r;
      const rx = .15 * r * e.size * a, ry = .2 * r * e.size * a * Math.max(.06, e.open);
      if (e.happy > .5) { inkLine([[cx - rx * 1.1, cy + .07 * r], [cx, cy - .07 * r], [cx + rx * 1.1, cy + .07 * r]], sw * 1.5, INK, 'ink', .4); continue; }
      const Ly = x => cy - ry + (e.lid || 0) * 2 * ry + (e.tilt || 0) * (x - cx) * (-s) * (ry / rx) * .8;
      const pts = ellPts(cx, cy, rx, ry, 24).map(([x, y]) => { const l = Ly(x); if (y >= l) return [x, y]; const bot = cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)); return [x, Math.min(l, bot)]; });
      paint(pts, { wash: '#FBF8F2', ink: INK, sw });
      if ((e.lid || 0) > .08 || Math.abs(e.tilt || 0) > .15) inkLine([[cx - rx * 1.2, Ly(cx - rx * 1.2)], [cx + rx * 1.2, Ly(cx + rx * 1.2)]], sw * 1.6, INK, 'ink', 0);
      if ((e.shine || 0) > .05) { const hx = cx + rx * .35, hy = Math.max(cy - ry * .35, Ly(hx) + ry * .3); if (hy < cy + ry * .7) paint(starPts(hx, hy, rx * .34 * e.shine, .3, 4), { wash: '#FFF3C4', ink: null }); }
    }
  }
  // ---------- a countryball: the flag clipped to a circle, painted shade, outline, eyes; hooks for clothes and faces ----------
  const CIRC = Array.from({ length: 44 }, (_, i) => [Math.cos(i / 44 * TAU), Math.sin(i / 44 * TAU)]);   // (ellPts needs p5's random(), not ready at load)
  function cball(x, y, r, id, o = {}) {
    const sw = o.sw ?? 2;
    push(); translate(x, y); rotate(o.rot || 0); scale(o.sx || 1, o.sy || 1);
    boilSeed('ball' + (o.key || id));
    const circ = CIRC.map(([a, b]) => [a * r, b * r]);
    for (const el of G_.FLAGS[id]()) {
      const E = el.pts.map(([u, v]) => [(u - .5) * 2 * r, (v - .5) * 2 * r]), Q = G_.clip(E, circ);
      if (Q.length > 2) paint(Q, { wash: el.col, ink: null });
    }
    const sh = []; for (let i = 0; i <= 16; i++) { const a = lerp(-.35, 2.05, i / 16); sh.push([Math.cos(a) * r * .97, Math.sin(a) * r * .97]); }
    for (let i = 16; i >= 0; i--) { const a = lerp(-.35, 2.05, i / 16); sh.push([-.2 * r + Math.cos(a) * r * .9, -.2 * r + Math.sin(a) * r * .9]); }
    paint(sh, { wash: '#1B0F3A', washOp: 60, ink: null });
    paint(ellPts(-.45 * r, -.6 * r, .17 * r, .08 * r, 14, 0, -.65), { wash: '#FFFFFF', washOp: 150, ink: null });
    if (o.under) o.under(r, sw);
    paint(circ, { ink: INK, sw: sw * 1.1 });
    if (o.e) eyes(r, o.e, o.gx || 0, o.gy || 0, sw * .8);
    if (o.face) o.face(r, sw);
    pop();
  }
  const ballPt = (b, x, y) => { const c = Math.cos(b.rot || 0), s = Math.sin(b.rot || 0), X = x * (b.sx || 1), Y = y * (b.sy || 1); return [b.x + X * c - Y * s, b.y + X * s + Y * c]; };
  function stub(from, to, w, col) {
    paint(ribbon([from, [lerp(from[0], to[0], .5), lerp(from[1], to[1], .5) + w * .2], to], w, w * .9), { wash: col, ink: INK, sw: 1.4 });
    paint(ellPts(to[0], to[1], w * .55, w * .55, 14), { wash: col, ink: INK, sw: 1.2 });
  }
  // a soft dark shadow on the map under a ball standing at ground point (x, g)
  function shadow(x, g, r, k = 1) { boilSeed('shadow' + Math.round(x)); paint(ellPts(x + .12 * r, g - .02 * r, .85 * r * k, .2 * r * k, 22), { wash: '#06123A', washOp: 120, ink: null }); }

  // ---------- flags as rectangles (header) ----------
  function flagRect(id, x, y, w, h) {
    boilSeed('hflag' + x);
    paint(rectPts(x + 9, y + 10, w, h), { wash: '#000000', washOp: 90, ink: null });
    for (const el of G_.FLAGS[id]()) paint(el.pts.map(([u, v]) => [x + u * w, y + v * h]), { wash: el.col, ink: null });
    paint(rectPts(x, y, w, h), { ink: INK, sw: 1.6 });
  }

  function arrowW(a, b, w, col) {   // a line with an arrowhead at b (world), width w
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, hl = w * 3.2;
    const e = [b[0] - ux * hl, b[1] - uy * hl];
    if (d > hl) paint(G_.band(a, e, w), { wash: col, ink: INK, sw: w / 9 });
    paint([[b[0], b[1]], [e[0] - uy * w * 1.7, e[1] + ux * w * 1.7], [e[0] + uy * w * 1.7, e[1] - ux * w * 1.7]], { wash: col, ink: INK, sw: w / 9 });
  }

  // ---------- map camera (pure function of the time inside the pair) ----------
  function mapCam(p, lt) {
    const close = z => [p.PA[0] + 70 / z, p.PA[1] - 40 / z];
    const z0 = p.zc, z1 = .93 * p.zc;
    if (lt < BT) { const z = lerp(z0, z1, ease(lt / BT) * .5 + lt / BT * .5); return { z, c: close(z) }; }
    if (lt < .85) { const k = easeOut(seg(lt, BT, .85)), z = Math.exp(lerp(Math.log(z1), Math.log(p.zw), k)); const c0 = close(z1); return { z, c: [lerp(c0[0], p.wideC[0], k), lerp(c0[1], p.wideC[1], k)] }; }
    const drift = d => [p.wideC[0] + 60 / p.zw * d, p.wideC[1]];
    if (lt < 1.65) return { z: p.zw, c: drift(lt - .85) };
    const k = easeIn(seg(lt, 1.65, CUT)), z = p.zw * Math.exp(Math.log(3.5) * k), c0 = drift(.8), c1 = p.T;
    return { z, c: [lerp(c0[0], c1[0], k), lerp(c0[1], c1[1], k)] };
  }

  function mapShot(i, lt, t) {
    const p = PAIRS[i], { z, c } = mapCam(p, lt);
    MAPL.render({ cx: c[0], cy: c[1], z }); MAPL.blit();
    camBegin(c[0], c[1], z);
    // capitals
    boilSeed('caps');
    for (const q of [p.CA, p.CB]) paint(ellPts(q[0], q[1], 7 / z, 7 / z, 12), { wash: WHITE, ink: INK, sw: .8 / z });
    // the two balls, alive: bob on the beat, A looks toward B, B looks back; shadows on their land
    const bob = k => -Math.abs(Math.sin((lt + k) * Math.PI / BT)) * .06;
    const dir = Math.sign(p.PB[0] - p.PA[0]);
    shadow(p.GA[0], p.GA[1], p.rw); shadow(p.GB[0], p.GB[1], p.rw);
    const eA = expr(lt, [[0, 'curious'], [1.0, 'smug']]), eB = expr(lt, [[0, 'calm'], [1.2, 'curious']]);
    cball(p.PA[0], p.PA[1] + bob(0) * p.rw * 4, p.rw, p.A, { e: eA, gx: dir * .8, gy: -.1, sw: 2.2 * p.rw / RB, key: 'A', sx: 1 + .03 * Math.sin(lt * 9), sy: 1 - .03 * Math.sin(lt * 9) });
    cball(p.PB[0], p.PB[1] + bob(.2) * p.rw * 4, p.rw, p.B, { e: eB, gx: -dir * .8, gy: -.1, sw: 2.2 * p.rw / RB, key: 'B' });
    // the distance arrow grows A в†’ B over 0.6 s (over the balls: it is the point of the shot)
    const g = easeOut(seg(lt, .85, 1.45));
    if (g > 0) {
      boilSeed('arrow');
      const tip = [lerp(p.CA[0], p.CB[0], g), lerp(p.CA[1], p.CB[1], g)];
      arrowW(tip, p.CA, 9 / z, WHITE); arrowW(p.CA, tip, 9 / z, WHITE);
      const m = [lerp(p.CA[0], p.CB[0], .5), lerp(p.CA[1], p.CB[1], .5) - 46 / z];
      letter('~' + p.far, m[0], m[1], 60 / z, WHITE, { stroke: INK, pop: seg(lt, 1.0, 1.25), font: null });
    }
    camEnd();
    return { z, c };
  }

  // ---------- reactions: the close-up map from above; characters in the region's base screen coords ----------
  const B = (k, lon, lat) => MAPL.toBase(k, lon, lat);          // lon/lat в†’ base screen point of the reaction view
  const emoteAt = (kind, x, y, s, rt, t0, t1) => { if (rt > t0 && rt < t1) emote(kind, x, y, s, seg(rt, t0, t0 + .15) * (1 - seg(rt, t1 - .12, t1)), rt - t0); };
  function ripples(x, y, t, s = 1) { boilSeed('rip' + Math.round(x)); for (let k = 0; k < 2; k++) { const u = ((t * .7 + k * .5) % 1); paint(ellPts(x, y, (14 + 40 * u) * s, (5 + 14 * u) * s, 20), { ink: mixCol('#DDF2FF', '#2A7AD8', u), sw: 1.2 * (1 - u) + .2 }); } }

  function beret(r, sw) {
    paint(ellPts(-.1 * r, -.9 * r, .62 * r, .2 * r, 22, 0, -.18), { wash: '#1E1B3A', ink: INK, sw });
    inkLine([[-.12 * r, -1.08 * r], [-.05 * r, -1.2 * r]], sw * 1.2, INK, 'ink', 0);
  }
  function shades(r, sw, gx = 0, gy = 0) {
    for (const s of [-1, 1]) paint(rrPts(s * .34 * r + gx * .24 * r - .2 * r, -.22 * r + gy * .2 * r, .4 * r, .25 * r, .08 * r), { wash: '#141221', ink: INK, sw });
    inkLine([[-.14 * r + gx * .24 * r, -.12 * r + gy * .2 * r], [.14 * r + gx * .24 * r, -.12 * r + gy * .2 * r]], sw * 1.3, INK, 'ink', 0);
    for (const s of [-1, 1]) inkLine([[s * .34 * r + gx * .24 * r - .1 * r, -.18 * r], [s * .34 * r + gx * .24 * r - .02 * r, -.2 * r]], sw * .8, '#7B7A9A', 'inkfine', 0);
  }
  function mouthO(r, m, gx, gy, sw) {
    if (m < .03) return; const mx = gx * .26 * r, my = .3 * r + gy * .18 * r, w = r * (.1 + .2 * m), h = r * (.03 + .22 * m);
    paint(ellPts(mx, my, w, h, 20), { wash: '#5A0F22', ink: INK, sw });
    paint(ellPts(mx, my + h * .45, w * .55, h * .38, 14), { wash: '#F0607A', ink: null });
  }

  // 1. Saint-Pierre (France) в†” Newfoundland (Canada), 19 km of sea. Canada fishes in the strait; France holds a baguette
  //    out over the water; Canada: "!" в†’ delight, and sends maple syrup back over the strait.
  function react1(rt, t) {
    const gF = B('spm', -56.19, 46.785), gC = B('spm', -55.85, 46.95);
    const F = { x: gF[0], y: gF[1] - 140 + 4 * Math.sin(t * 6.7), r: 140 }, Cn = { x: gC[0], y: gC[1] - 145, r: 145 };
    shadow(gF[0], gF[1], F.r); shadow(gC[0], gC[1], Cn.r);
    // Canada's rod over the strait, the line into the water, a bobber with ripples
    boilSeed('rod');
    const hr = ballPt(Cn, -.8 * Cn.r, .35 * Cn.r), tip = [hr[0] - 190, hr[1] - 70 + 5 * Math.sin(t * 5)], bob = [tip[0] - 15, tip[1] + 170 + 5 * Math.sin(t * 4.3)];
    ripples(bob[0], bob[1] + 8, t);
    inkLine([hr, tip], 2.2, '#7A4A2A', 'ink', 0);
    inkLine([tip, [lerp(tip[0], bob[0], .5) - 6, lerp(tip[1], bob[1], .5)], bob], .6, '#E9F4FF', 'inkfine', .3);
    paint(ellPts(bob[0], bob[1], 11, 11, 12), { wash: '#E3262C', ink: INK, sw: .8 });
    const eC = expr(rt, [[0, 'calm'], [.375, 'surprised'], [.875, 'delight']]), eF = expr(rt, [[0, 'curious'], [1.25, 'delight']]);
    // France: the baguette goes out over the strait toward Canada (1.2 s)
    const kb = ease(seg(rt, .125, 1.325)), hand = [lerp(F.x + 130, F.x + 190, kb), lerp(F.y + 40, F.y - 10, kb)];
    cball(F.x, F.y, F.r, 'FR', { e: eF, gx: .8, gy: -.35, key: 'F', face: beret });
    boilSeed('baguette');
    const bA = [hand[0] - 60, hand[1] + 22], bB = [hand[0] + 150, hand[1] - 60];
    paint(ribbon([bA, [lerp(bA[0], bB[0], .5), lerp(bA[1], bB[1], .5) - 6], bB], 36, 26), { wash: '#E2A14A', ink: INK, sw: 1.3 });
    for (let k = 1; k < 5; k++) { const q = [lerp(bA[0], bB[0], k / 5), lerp(bA[1], bB[1], k / 5)]; inkLine([[q[0] - 9, q[1] + 8], [q[0] + 9, q[1] - 10]], .7, '#9C5A1E', 'inkfine', 0); }
    stub(ballPt(F, .9 * F.r, .25 * F.r), hand, 30, '#EF3E3A');
    // Canada
    const lookC = rt < .375 ? [-.5, .7] : [-.8, .45];
    cball(Cn.x, Cn.y, Cn.r, 'CA', { e: eC, gx: lookC[0], gy: lookC[1], key: 'C' });
    stub(ballPt(Cn, -.6 * Cn.r, .55 * Cn.r), hr, 28, '#E3262C');   // the hand on the rod
    if (rt > .8) {   // the maple syrup jug goes over the strait to France (0.95 s)
      const ks = ease(seg(rt, .875, 1.825)), hs0 = ballPt(Cn, -1.05 * Cn.r, -.2 * Cn.r), hs1 = [F.x + 150, F.y - 120];
      const hs = [lerp(hs0[0], hs1[0], ks), lerp(hs0[1], hs1[1], ks) - 90 * Math.sin(Math.PI * ks)];
      boilSeed('syrup');
      paint(rrPts(hs[0] - 32, hs[1] - 52, 64, 88, 16), { wash: '#C46A16', fill: '#E89A3C', fillOp: 90, ink: INK, sw: 1.2 });
      paint(rrPts(hs[0] - 12, hs[1] - 66, 24, 18, 4), { wash: '#F6F3EC', ink: INK, sw: .9 });
      paint(G_.FLAGS.CA()[3].pts.map(([u, v]) => [hs[0] + (u - .5) * 70, hs[1] - 6 + (v - .5) * 60]), { wash: '#E3262C', ink: null });
      stub(ballPt(Cn, -.9 * Cn.r, -.15 * Cn.r), [hs[0] + 30, hs[1] + 6], 28, '#E3262C');
    }
    emoteAt('!', Cn.x - .55 * Cn.r, Cn.y - 1.1 * Cn.r, 34, rt, .375, 1.2);
    return [F, Cn];
  }

  // 2. Aruba (Netherlands) в†” ParaguanГЎ (Venezuela), 27 km. The Netherlands rides along Aruba on a bicycle with tulips and
  //    rings the bell; Venezuela sunbathes on a towel on ParaguanГЎ, jumps, the sunglasses fly into the sea.
  function bike(bx, g, t) {
    boilSeed('bike');
    const wr = 46, rw = [bx - 64, g - wr], fw = [bx + 68, g - wr], seat = [bx - 10, g - 104], bar = [bx + 52, g - 124];
    for (const w of [rw, fw]) {
      paint(ellPts(w[0], w[1], wr, wr, 26), { ink: INK, sw: 1.6 });
      for (let k = 0; k < 4; k++) { const a = -bx / wr + k * Math.PI / 4; inkLine([[w[0] - Math.cos(a) * wr * .9, w[1] - Math.sin(a) * wr * .9], [w[0] + Math.cos(a) * wr * .9, w[1] + Math.sin(a) * wr * .9]], .5, '#6A6480', 'inkfine', 0); }
    }
    for (const s_ of [[rw, seat], [seat, fw], [rw, [bx + 18, g - 54]], [[bx + 18, g - 54], seat], [fw, bar]]) inkLine(s_, 2.4, '#F07A1A', 'ink', 0);
    inkLine([[bar[0] - 18, bar[1] - 4], [bar[0] + 22, bar[1] + 4]], 2, INK, 'ink', 0);
    paint(rrPts(fw[0] - 8, g - 182, 74, 46, 8), { wash: '#A8743F', ink: INK, sw: 1.1 });   // basket
    const tc = ['#E3263A', '#FF6FA0', '#FFC21F', '#E3263A', '#B23AB8'];
    for (let k = 0; k < 5; k++) {
      const sx = fw[0] + 2 + k * 14, sy = g - 182, hx = sx + 4 * Math.sin(t * 3 + k), hy = sy - 32 - 10 * hash(k + 3);
      inkLine([[sx, sy], [hx, hy]], 1, '#2E8A3A', 'inkfine', .3);
      paint([[hx - 10, hy - 2], [hx - 8, hy - 18], [hx - 3, hy - 10], [hx, hy - 20], [hx + 3, hy - 10], [hx + 8, hy - 18], [hx + 10, hy - 2], [hx, hy + 6]], { wash: tc[k], ink: INK, sw: .7 });
    }
    return { seat, bell: [bar[0] + 18, bar[1] - 6] };
  }
  function react2(rt, t) {
    // Venezuela on a towel on ParaguanГЎ
    const gV = B('aruba', -70.02, 12.1);
    boilSeed('towel'); paint(rrPts(gV[0] - 170, gV[1] - 36, 340, 64, 12), { wash: '#FF5A7A', ink: INK, sw: 1 }); for (let k = 1; k < 5; k++) inkLine([[gV[0] - 170 + k * 68, gV[1] - 34], [gV[0] - 170 + k * 68, gV[1] + 26]], 1.4, '#FFF1C4', 'inkfine', 0);
    const jk = seg(rt, 1.18, 1.78), lie = 1 - ease(seg(rt, 1.18, 1.36));
    const Vr = 140, lift = -75 * Math.sin(Math.PI * jk), stretch = rt > 1.18 && rt < 1.78 ? .14 * Math.sin(Math.PI * jk) : 0;
    const V = { x: gV[0] + 10, r: Vr, sx: lerp(1, 1.2, lie) - stretch, sy: lerp(1, .8, lie) + stretch, rot: lerp(0, -.14, lie) };
    V.y = gV[1] - Vr * V.sy + lift;
    shadow(gV[0] + 10, gV[1] + 6, Vr, 1 - .4 * Math.sin(Math.PI * jk));
    const eV = expr(rt, [[0, 'cool'], [1.18, 'surprised']]), glassesOn = rt < 1.2;
    cball(V.x, V.y, Vr, 'VE', { ...V, e: eV, gx: .1, gy: -.6, key: 'V', face: (r, sw) => { if (glassesOn) shades(r, sw, .1, -.6); } });
    // the Netherlands rides along Aruba (NW в†’ SE, 1.2 s) and rings the bell
    const a0 = B('aruba', -70.045, 12.6), a1 = B('aruba', -69.93, 12.47), kr = ease(seg(rt, 0, 1.2));
    const g = [lerp(a0[0], a1[0], kr), lerp(a0[1], a1[1], kr)];
    shadow(g[0], g[1], 120);
    const b = bike(g[0], g[1], t);
    const N = { x: b.seat[0] - 8, y: b.seat[1] - 92 + 3 * Math.sin(t * 14) * (rt < 1.2 ? 1 : 0), r: 104 };
    cball(N.x, N.y, N.r, 'NL', { e: expr(rt, [[0, 'curious'], [1.1, 'delight']]), gx: .5, gy: .6, key: 'N' });
    stub(ballPt(N, .9 * N.r, .25 * N.r), [b.bell[0] - 16, b.bell[1] + 6], 24, '#24479A');
    boilSeed('bell');
    const ring = rt > 1.08 && rt < 1.5, bw = ring ? 4 * Math.sin(rt * 80) : 0;
    paint(ellPts(b.bell[0] + bw, b.bell[1], 12, 10, 12), { wash: '#FFD23F', ink: INK, sw: .9 });
    for (const t0 of [1.08, 1.25]) { const k = seg(rt, t0, t0 + .35); if (k > 0 && k < 1) for (const s of [-1, 1]) inkLine([[b.bell[0] + s * (18 + 40 * k), b.bell[1] - 22 - 10 * k], [b.bell[0] + s * (26 + 46 * k), b.bell[1]], [b.bell[0] + s * (18 + 40 * k), b.bell[1] + 22 + 10 * k]], 1.6 * (1 - k) + .3, '#FFF3C4', 'ink', .6); }
    if (!glassesOn && rt < 1.875) {   // the sunglasses fly off on an arc into the sea, a splash
      const k = seg(rt, 1.2, 1.875), p0 = [V.x, V.y - 30], p1 = [gV[0] + 330, gV[1] - 300], p = arcPt(p0, p1, 240, easeOut(k));
      if (k < .85) { push(); translate(p[0], p[1]); rotate(k * 7); shades(140, 1.6); pop(); } else ripples(p1[0], p1[1], t * 2, 1.2);
    }
    emoteAt('!', V.x + .35 * Vr, V.y - 1.15 * Vr, 36, rt, 1.15, 1.875);
    return [N, V];
  }

  // 3. Cape Nosappu, Hokkaido (Japan) в†” the Habomai islets (Russia), 3.7 km. Japan eats sushi on the cape; Russia on
  //    Tanfiliev island leans over the strait and licks its lips; Japan notices and hides the plate behind its back.
  function plate(x, y) {
    boilSeed('plate');
    paint(ellPts(x, y, 78, 22, 22), { wash: '#F4F1EA', ink: INK, sw: 1 });
    for (let k = 0; k < 3; k++) { const sx = x - 44 + k * 44; paint(rrPts(sx - 18, y - 22, 36, 18, 8), { wash: '#FAF7F0', ink: INK, sw: .7 }); paint(rrPts(sx - 20, y - 30, 40, 13, 6), { wash: '#FF7A4A', ink: INK, sw: .7 }); }
  }
  function react3(rt, t) {
    const gJ = B('kuril', 145.74, 43.36), gR = B('kuril', 145.94, 43.44);
    const J = { x: gJ[0], y: gJ[1] - 135, r: 135 };
    const lean = Math.sin(Math.PI * seg(rt, .05, 1.3)) * .9 + .1;
    const R = { x: gR[0] - 22 * lean, y: gR[1] - 135 + 6 * lean, r: 135, rot: -.22 * lean };
    shadow(gJ[0], gJ[1], J.r); shadow(gR[0], gR[1], R.r);
    // Russia: greedy в†’ licking в†’ innocent
    const eR = expr(rt, [[0, 'greedy'], [1.225, 'innocent']]);
    const lick = Math.sin(Math.PI * seg(rt, .1, 1.2));
    cball(R.x, R.y, R.r, 'RU', { ...R, e: eR, gx: -.85, gy: .45, key: 'R', face: (r, sw) => { if (lick > .05) mouthO(r, .35 * Math.sqrt(lick), -.85, .45, sw); } });
    if (lick > .05) {
      boilSeed('tongue');
      const M = ballPt(R, -.22 * R.r, .38 * R.r), a = lerp(-.3, Math.PI + .3, ease(seg(rt, .15, 1.15))), o = Math.min(1, lick * 1.8);
      const tip = [M[0] - Math.cos(a) * .3 * R.r * o, M[1] - (.1 * R.r * Math.sin(a) + .05 * R.r) * o];
      paint(ribbon([M, [lerp(M[0], tip[0], .5), lerp(M[1], tip[1], .5) - 6], tip], .15 * R.r, .12 * R.r), { wash: '#F0607A', ink: INK, sw: 1.2 });
    }
    // Japan: eats (0вЂ“0.6), notices (0.68), hides the plate behind its back (0.975вЂ“1.825, 0.85 s)
    const eJ = expr(rt, [[0, 'delight'], [.68, 'surprised'], [.95, 'angry']]);
    const kh = ease(seg(rt, .975, 1.825)), p0 = [J.x + 140, J.y + 120], p1 = [J.x - 95, J.y + 60];
    const pp = [lerp(p0[0], p1[0], kh), lerp(p0[1], p1[1], kh) - 70 * Math.sin(Math.PI * kh)];
    const chew = rt < .62 ? Math.abs(Math.sin(rt * 20)) * Math.sin(Math.PI * seg(rt, 0, .62)) : 0;
    const behind = kh > .45;
    if (behind) plate(pp[0], pp[1]);
    const lookJ = rt < .68 ? [.3, .6] : [.85, -.2];
    cball(J.x, J.y, J.r, 'JP', { e: eJ, gx: lookJ[0], gy: lookJ[1], key: 'J', face: (r, sw) => mouthO(r, chew * .5, lookJ[0], lookJ[1], sw) });
    if (!behind) { plate(pp[0], pp[1]); stub(ballPt(J, .9 * J.r, .4 * J.r), [pp[0] - 30, pp[1] + 6], 26, '#C8102E'); }
    else stub(ballPt(J, -.75 * J.r, .45 * J.r), [Math.max(pp[0] + 20, 30), pp[1] + 6], 26, '#C8102E');
    if (rt < .7) {   // chopsticks carry a sushi up (eating)
      boilSeed('chop');
      const k = Math.sin(Math.PI * seg(rt, 0, .62)), h = [lerp(p0[0] - 10, J.x + 40, k), lerp(p0[1] - 20, J.y + 50, k)];
      inkLine([[h[0] + 60, h[1] - 40], h], 1.2, '#7A4A2A', 'ink', 0); inkLine([[h[0] + 66, h[1] - 30], [h[0] + 4, h[1] + 8]], 1.2, '#7A4A2A', 'ink', 0);
      paint(rrPts(h[0] - 12, h[1] - 6, 24, 12, 5), { wash: '#FF7A4A', ink: INK, sw: .6 });
    }
    emoteAt('anger', J.x + .55 * J.r, J.y - 1.05 * J.r, 30, rt, 1.0, 1.875);
    return [R, J];
  }

  // 4. Antarctica: the claims of Norway (Queen Maud Land) and Australia meet on the meridian 44В°38вЂІ E вЂ” 0 km. White ice
  //    under both flags, the border dashed; Norway calm in a helmet on skis (left), Australia in shorts shivering (right),
  //    a penguin on the border line looks from one to the other; frost grows at the edges.
  function penguin(x, g, look, t) {
    boilSeed('peng');
    const bodyH = 150, by = g - bodyH / 2;
    paint(ellPts(x, by, 48, bodyH / 2, 26), { wash: '#1E2233', ink: INK, sw: 1.2 });
    paint(ellPts(x + look * 6, by + 18, 30, 52, 22), { wash: '#F3F6FA', ink: null });
    for (const s of [-1, 1]) paint(ellPts(x + s * 46, by + 10, 12, 40, 14, 0, s * .3 + .1 * Math.sin(t * 6)), { wash: '#1E2233', ink: INK, sw: .8 });
    for (const s of [-1, 1]) paint(ellPts(x + s * 18 + look * 8, by - 44, 9, 10, 10), { wash: '#FBF8F2', ink: INK, sw: .6 });
    for (const s of [-1, 1]) paint(ellPts(x + s * 18 + look * 11, by - 43, 3.5, 4.5, 8), { wash: INK, ink: null });
    paint([[x + look * 6 - 10, by - 30], [x + look * 34, by - 24], [x + look * 6 - 2, by - 16]], { wash: '#FF9A1F', ink: INK, sw: .7 });
    for (const s of [-1, 1]) paint(ellPts(x + s * 20, g - 4, 18, 7, 10), { wash: '#FF9A1F', ink: INK, sw: .7 });
  }
  function react4(rt, t) {
    const cold = ease(seg(rt, 0, 1.875));
    // the border: 44В°38вЂІ E, from the coast down, red-white dashes on the ice
    const top = B('ant', 44.633, -68.6), bot = B('ant', 44.633, -77);
    boilSeed('border');
    for (let y = top[1]; y < bot[1]; y += 56) { paint(rrPts(top[0] - 6, y, 12, 30, 5), { wash: '#C8102E', ink: INK, sw: .8 }); }
    const gN = B('ant', 41.6, -72.9), gA = B('ant', 47.6, -72.9), gP = B('ant', 44.633, -72.2);
    // Norway on skis, in a helmet, calm
    const N = { x: gN[0], y: gN[1] - 140 + 3 * Math.sin(t * 4), r: 140 };
    shadow(gN[0], gN[1] + 4, 150);
    boilSeed('skis');
    for (const s of [0, 14]) paint(rrPts(gN[0] - 165 + s, gN[1] + s * .4 - 4, 330, 14, 7), { wash: '#C8102E', ink: INK, sw: .9 });
    inkLine([[gN[0] - 130, gN[1] - 110], [gN[0] - 145, gN[1] + 10]], 1.2, '#4A4A5A', 'ink', 0); inkLine([[gN[0] + 130, gN[1] - 110], [gN[0] + 147, gN[1] + 10]], 1.2, '#4A4A5A', 'ink', 0);
    cball(N.x, N.y, N.r, 'NO', { e: expr(rt, [[0, 'cool']]), gx: .5, gy: .2, key: 'N', face: (r, sw) => {
      const H = []; for (let i = 0; i <= 18; i++) { const a = Math.PI + i / 18 * Math.PI; H.push([Math.cos(a) * r * 1.03, Math.sin(a) * r * 1.03 * .95 - .05 * r]); }
      H.push([r * .98, -.3 * r], [-r * .98, -.3 * r]);
      paint(G_.clip(H, rectPts(-2 * r, -2 * r, 4 * r, 1.7 * r)), { wash: '#9AA3B5', ink: INK, sw });
      inkLine([[-r * .98, -.3 * r], [r * .98, -.3 * r]], sw * 2, '#6E7790', 'ink', 0);
      for (const s of [-1, 1]) paint(ribbon([[s * .85 * r, -.55 * r], [s * 1.2 * r, -.95 * r], [s * 1.12 * r, -1.35 * r]], .26 * r, .04 * r), { wash: '#F1E6C8', ink: INK, sw });
    } });
    stub(ballPt(N, -.92 * N.r, .2 * N.r), [gN[0] - 130, gN[1] - 110], 24, '#C8102E'); stub(ballPt(N, .92 * N.r, .2 * N.r), [gN[0] + 130, gN[1] - 110], 24, '#C8102E');
    // Australia shivering in shorts
    const shiver = 5 * Math.sin(t * 72), A = { x: gA[0] + shiver, y: gA[1] - 140, r: 140 };
    shadow(gA[0], gA[1], 140);
    const chat = Math.abs(Math.sin(t * 40));
    cball(A.x, A.y, A.r, 'AU', { e: expr(rt, [[0, 'cold']]), gx: -.3, gy: 0, key: 'A',
      under: (r, sw) => {   // shorts
        const S = G_.clip(G_.rect(-r, .38 * r, r, r), CIRC.map(([a, b]) => [a * r, b * r]));
        paint(S, { wash: '#C9A66B', ink: INK, sw }); inkLine([[0, .4 * r], [0, .98 * r]], sw, '#8A6A3A', 'inkfine', 0);
        for (const s of [-1, 1]) paint(ellPts(s * .3 * r, .5 * r, .05 * r, .05 * r, 8), { wash: '#F6F3EC', ink: INK, sw: sw * .5 });
      },
      face: (r, sw) => {
        shades(r, sw, -.3, 0);
        const mx = -.08 * r, my = .24 * r; paint(rrPts(mx - .16 * r, my - .03 * r - .04 * r * chat, .32 * r, .06 * r + .08 * r * chat, .02 * r), { wash: '#FBF8F2', ink: INK, sw: sw * .8 });
        inkLine([[mx - .16 * r, my + .01 * r], [mx + .16 * r, my + .01 * r]], sw * .6, INK, 'inkfine', 0);
        paint([[-.13 * r, .02 * r], [-.03 * r, .02 * r], [-.08 * r, .02 * r + .32 * r * (.9 + .1 * Math.sin(t * 3))]], { wash: '#CFEFFF', fill: '#FFFFFF', fillOp: 60, ink: '#5A86A8', sw: sw * .6 });   // icicle on the nose
      } });
    // the penguin on the border looks from one to the other, on the beat
    const look = Math.floor(rt / BT) % 2 ? 1 : -1, lk = look * ease(seg(rt % BT, 0, .15)) + -look * (1 - ease(seg(rt % BT, 0, .15)));
    shadow(gP[0], gP[1], 55);
    penguin(gP[0], gP[1], rt < .1 ? -1 : lk, t);
    // snow, frost and the cold
    for (let i = 0; i < 46; i++) { boilSeed('snow' + i); const x = hash(i + 1) * 1100, y = (hash(i + 2) * 1900 + rt * (90 + 50 * hash(i + 3))) % 1900, s = 4 + 6 * hash(i + 4); paint(ellPts(x + 10 * Math.sin(t * 2 + i), y, s, s, 8), { wash: '#F7FBFF', ink: null }); }
    boilSeed('frost');
    paint(rectPts(-60, -60, 1200, 2040), { wash: '#BFE4FF', washOp: 60 * cold, ink: null });
    const fw = 30 + 110 * cold, edge = (pts) => paint(pts, { wash: '#E8F6FF', washOp: 215, ink: '#9FD0F0', sw: .8 });
    const zig = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, (i % 2 ? .55 : 1) * (.8 + .4 * hash(i * 7))));
    edge([[-20, -20], [-20, 1940], ...zig(24, (u, a) => [fw * a, 1940 - u * 1960])]);
    edge([[1100, -20], [1100, 1940], ...zig(24, (u, a) => [1080 - fw * a, 1940 - u * 1960])]);
    edge([[-20, 1940], [1100, 1940], ...zig(20, (u, a) => [1100 - u * 1120, 1920 - fw * .8 * a])]);
    return [N, A];
  }

  const REACT = [react1, react2, react3, react4];

  // ---------- header (screen space, never moves with the camera) ----------
  function header(i, lt) {
    const p = PAIRS[i];
    flagRect(p.A, 46, 132, 228, 152); flagRect(p.B, 806, 132, 228, 152);
    boilSeed('harrow');
    const ay = 292; paint(G_.band([432, ay], [648, ay], 14), { wash: RED, ink: INK, sw: 1 });
    for (const s of [-1, 1]) { const x = 540 + s * 132; paint([[x + s * 22, ay], [x - s * 6, ay - 22], [x - s * 6, ay + 22]], { wash: RED, ink: INK, sw: 1 }); }
    if (lt < CUT + .2) { const k = seg(lt, CUT, CUT + .2); if (k < 1) letter(p.far, 540, 212 + 110 * easeIn(k), 86, WHITE, { stroke: INK, alpha: 1 - k, screen: true }); }
    if (lt >= CUT) {
      letter(p.near, 540, 210, 104, RED, { stroke: WHITE, pop: seg(lt, CUT + .06, CUT + .26), screen: true });
      letter(p.place, 540, 362, 44, WHITE, { stroke: INK, pop: seg(lt, CUT + .14, CUT + .34), screen: true });
    }
  }
  // a dark band behind the header so the flags and numbers read over any map
  function headerShade() { boilSeed('hshade'); paint([[-40, -40], [1120, -40], [1120, 330], [540, 410], [-40, 330]], { wash: '#06103A', washOp: 110, ink: null }); }

  // ---------- the video ----------
  const reactCam = (i, rt, t) => {
    const z = 1 + .07 * ease(rt / (PL - CUT)), P0 = [470, 1100];
    const sh = i < 3 ? shakeXY(t, 25 * (1 - seg(rt, 0, .3)) ** 2) : [0, 0];
    return { z, cc: [P0[0] + (540 - P0[0]) / z + sh[0], P0[1] + (960 - P0[1]) / z + sh[1]] };
  };
  let LAST = null;
  function frame(t) {
    const i = Math.min(3, Math.floor(t / PL + 1e-9)), lt = t - i * PL;
    if (lt < CUT) { const m = mapShot(i, lt, t); LAST = { i, lt, mode: 'map', z: m.z, zrel: m.z / PAIRS[i].zc, c: m.c }; }
    else {
      const rt = lt - CUT, { z, cc } = reactCam(i, rt, t), R = MAPL.region(REGK[i]);
      MAPL.render({ cx: R.c[0] - (540 - cc[0]) / R.z, cy: R.c[1] - (960 - cc[1]) / R.z, z: R.z * z }, { region: REGK[i], ice: .55 });
      MAPL.blit();
      camBegin(cc[0], cc[1], z);
      const balls = REACT[i](rt, t);
      const boxes = balls.map(b => { const a = toScreen(b.x - b.r * (b.sx || 1), b.y - b.r * (b.sy || 1)), c = toScreen(b.x + b.r * (b.sx || 1), b.y + b.r * (b.sy || 1)); return [a[0], a[1], c[0], c[1]]; });
      camEnd();
      if (i === 3 && rt < .12) flash(1 - rt / .12, '#F4FBFF');
      LAST = { i, lt, mode: 'react', z, zrel: z, boxes };
    }
    headerShade();
    header(i, lt);
  }
  shots([[0, (t) => frame(t)]]);
  // for the check script: the planned camera and the screen boxes of the balls at time t
  window.DIST = { PAIRS, BT, PL, CUT, SAFE_X, SAFE_Y, cam: t => { const i = Math.min(3, Math.floor(t / PL + 1e-9)), lt = t - i * PL; if (lt < CUT) { const m = mapCam(PAIRS[i], lt); return { i, lt, mode: 'map', z: m.z, zrel: m.z / PAIRS[i].zc }; } const rt = lt - CUT; return { i, lt, mode: 'react', z: 1 + .07 * ease(rt / (PL - CUT)) }; }, last: () => LAST };
})();
