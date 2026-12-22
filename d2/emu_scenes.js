// d2/emu_scenes.js — emu_war_1 «ВЕЛИКАЯ ВОЙНА С ЭМУ (1932)» (STORYBOARD_emu_war_1.md). A wheat field in Western Australia seen three-quarters
// from above: a real ground plane in perspective (X across, Z = depth from the camera, metres), every object stands on it and is sorted by Z.
// Music: Eternxlkz — SLAY! (SLOWED), 97.5 BPM; video 0 = track 0:10.461 (a beat): the track's own pause (track 13.54–14.77 = video 3.08–4.31)
// carries the jam freeze, the music comes back on video 4.31 = the camera punch + the emu's «cuckoo».
// EMU.draw(c, T, ks) draws the frame at T seconds (ks = output width / 1080).
window.EMU = (() => {
  const { ease, cl, seg, lerp, INK } = ART;
  const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, exp = Math.exp, max = Math.max, min = Math.min, atan2 = Math.atan2;
  const fr = x => x - Math.floor(x), H1 = n => fr(sin(n * 127.1 + 311.7) * 43758.5453), H2 = (a, b2) => H1(a * 12.9898 + b2 * 78.233);
  const BT = 60 / 97.5, b = k => k * BT;
  const CUT = [0, 4, 10, 17, 23, 30], END = b(30), TRACK0 = 10.461;
  const S0 = i => b(CUT[i]), sceneAt = T => T < b(4) ? 0 : T < b(10) ? 1 : T < b(17) ? 2 : T < b(23) ? 3 : 4;
  const sm = (t, a, c2) => ease.io(seg(t, a, c2));
  const pulse = (u, a = .03, d = .12) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixC = (a, b2, k) => { const A = hex(a), B = hex(b2); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
  const P = (V, X, Z, Y = 0) => { const k = V.f / Z; return { x: 540 + (X - V.x) * k, y: V.hor + (V.ch - Y) * k, k }; };

  // ======================================================================================================================
  // SKY, HORIZON, GROUND (sun: 0 = hot midday, 1 = sunset)
  // ======================================================================================================================
  function sky(c, V, T, sun) {
    const g = c.createLinearGradient(0, -200, 0, V.hor + 4);
    const st = [[0, '#2A6FD0', '#2B2457'], [.5, '#5FA8EC', '#9A3F6E'], [.8, '#B7DDF3', '#F07C4A'], [1, '#F6E2AE', '#FFD383']];
    st.forEach(([k, d, s2]) => g.addColorStop(k, mixC(d, s2, sun)));
    c.fillStyle = g; c.fillRect(-300, -300, 1680, V.hor + 306);
    // the sun: a hot white glare up right at noon, a big orange disc on the horizon at sunset
    const sx = lerp(900, 300, sun), sy = lerp(110, V.hor - 70, sun);
    const gl = c.createRadialGradient(sx, sy, 0, sx, sy, lerp(520, 640, sun));
    gl.addColorStop(0, sun < .5 ? 'rgba(255,255,240,.95)' : 'rgba(255,236,170,.95)'); gl.addColorStop(.12, sun < .5 ? 'rgba(255,250,215,.55)' : 'rgba(255,170,90,.55)'); gl.addColorStop(1, 'rgba(255,240,200,0)');
    c.fillStyle = gl; c.fillRect(-300, -300, 1680, V.hor + 306);
    if (sun > .5) { c.fillStyle = '#FFE39A'; c.beginPath(); c.arc(sx, sy, 92, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,150,60,.5)'; c.beginPath(); c.arc(sx, sy, 92, 0, TAU); c.fill(); }
    // thin high clouds, drifting
    c.save(); c.globalAlpha = .55;
    for (let i = 0; i < 5; i++) { const x = ((H1(i * 7) * 1500 + T * 9 * (1 + i * .2)) % 1700) - 300, y = 70 + i * (V.hor - 160) / 5 + 30 * H1(i);
      c.fillStyle = sun < .5 ? 'rgba(255,255,255,.75)' : 'rgba(255,190,170,.8)';
      c.beginPath(); c.ellipse(x, y, 170 + 60 * H1(i + 3), 13, 0, 0, TAU); c.ellipse(x + 90, y - 8, 90, 10, 0, 0, TAU); c.fill(); }
    c.restore();
  }
  // far hills (blue-grey) and a broken line of eucalyptus along the horizon, with parallax
  function horizon(c, V, sun) {
    const kh = V.f / 90;
    c.fillStyle = mixC('#9BAFC2', '#7B4C78', sun); c.beginPath(); c.moveTo(-300, V.hor + 3);
    for (let x = -300; x <= 1380; x += 30) { const X = V.x + (x - 540) / kh; c.lineTo(x, V.hor - 22 - 16 * sin(X * .09) - 9 * sin(X * .31 + 1.3)); }
    c.lineTo(1380, V.hor + 3); c.closePath(); c.fill();
    const Zt = 34, kt = V.f / Zt, y0 = V.hor + V.ch * kt - 2;
    const n0 = Math.floor((V.x - 700 / kt) / 2.6), n1 = Math.ceil((V.x + 700 / kt) / 2.6);
    for (let n = n0; n <= n1; n++) { if (H1(n * 1.7) < .3) continue;
      const X = n * 2.6 + 1.5 * H1(n * 3.3), x = 540 + (X - V.x) * kt, h = (6 + 5 * H1(n * 5.1)) * kt;
      gum(c, x, y0, h, n, sun, true); }
  }
  // a eucalyptus: pale streaky trunk, open grey-green crown of separate clumps (far = flat silhouette)
  function gum(c, x, y, h, seed, sun, far) {
    const tc = mixC('#E4DCCB', '#B98C8C', sun), cc = mixC('#6E8C5E', '#5A3E55', sun), cd = mixC('#4F6B45', '#43304A', sun), cl2 = mixC('#93AE78', '#8A5A6A', sun);
    c.save(); c.lineCap = 'round';
    c.strokeStyle = tc; c.lineWidth = max(1.5, h * .045); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + h * .06 * (H1(seed) - .5), y - h * .4, x + h * .05, y - h * .62); c.stroke();
    c.lineWidth *= .55; c.beginPath(); c.moveTo(x + h * .02, y - h * .45); c.lineTo(x - h * .16, y - h * .7); c.moveTo(x + h * .04, y - h * .55); c.lineTo(x + h * .2, y - h * .78); c.stroke();
    const cl3 = [[-.16, -.74, .16], [.18, -.8, .15], [0, -.88, .19], [-.05, -.66, .12], [.12, -.66, .11]];
    for (const [pass, col] of [[0, cd], [1, cc], [2, cl2]]) { if (far && pass === 2) continue; c.fillStyle = col;
      for (const [dx, dy, rr] of cl3) { const o = pass === 2 ? -.04 : pass === 1 ? -.015 : 0; c.beginPath(); c.ellipse(x + (dx + o) * h, y + (dy + o) * h, rr * h * (pass === 2 ? .55 : 1), rr * h * .62 * (pass === 2 ? .5 : 1), 0, 0, TAU); c.fill(); } }
    c.restore();
  }
  // the ground: gold wheat with furrows converging to the horizon, red earth patches (rects in X/Z with ragged edges)
  function inDirt(D, X, Z) { for (const d of D) { const j = .18 * (H2(Math.round(X * 4), Math.round(Z * 4)) - .5); if (X > d[0] + j && X < d[1] - j && Z > d[2] + j * .6 && Z < d[3] - j * .6) return true; } return false; }
  function ground(c, V, T, sun, D) {
    const g = c.createLinearGradient(0, V.hor, 0, 2000);
    [[0, '#EFD592', '#E7A863'], [.06, '#E6C068', '#D98F45'], [.3, '#D9A43E', '#C67A35'], [1, '#C4862A', '#9A5A26']].forEach(([k, d, s2]) => g.addColorStop(k, mixC(d, s2, sun)));
    c.fillStyle = g; c.fillRect(-300, V.hor, 1680, 2400);
    // furrows (rows run along Z → they converge) + a light ridge beside each
    c.save(); c.lineWidth = 2;
    const m0 = Math.floor((V.x - 40) / .5), m1 = Math.ceil((V.x + 40) / .5);
    for (let m = m0; m <= m1; m++) { const X = m * .5, a = P(V, X, 1.05), z = P(V, X, 60); if (max(a.x, z.x) < -300 || min(a.x, z.x) > 1380) continue;
      c.strokeStyle = 'rgba(120,70,10,.22)'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(z.x, z.y); c.stroke();
      c.strokeStyle = 'rgba(255,240,170,.16)'; c.beginPath(); c.moveTo(a.x + 9, a.y); c.lineTo(z.x + .3, z.y); c.stroke(); }
    c.restore();
    // red earth
    for (const d of D) {
      const pts = [], E = 14;
      const edge = (x0, z0, x1, z1, s2) => { for (let i = 0; i < E; i++) { const q = i / E, X = lerp(x0, x1, q), Z = lerp(z0, z1, q), j = .14 * (H2(i + s2, s2 * 3) - .5); pts.push(P(V, X + (z0 === z1 ? 0 : j), max(.6, Z + (z0 === z1 ? j : 0)))); } };
      edge(d[0], d[2], d[1], d[2], 1); edge(d[1], d[2], d[1], d[3], 2); edge(d[1], d[3], d[0], d[3], 3); edge(d[0], d[3], d[0], d[2], 4);
      c.fillStyle = mixC('#B9592C', '#9C4626', sun); c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x, p.y)); c.closePath(); c.fill();
      c.save(); c.clip();
      const g2 = c.createLinearGradient(0, V.hor, 0, 1920); g2.addColorStop(0, 'rgba(255,200,150,.35)'); g2.addColorStop(1, 'rgba(80,20,0,.12)'); c.fillStyle = g2; c.fillRect(-300, V.hor, 1680, 2000);
      for (let i = 0; i < 140; i++) { const X = lerp(d[0], d[1], H1(i * 3.7 + d[0])), Z = lerp(d[2], d[3], H1(i * 5.3 + d[3])); if (Z < .8) continue; const p = P(V, X, Z);
        c.fillStyle = i % 3 ? 'rgba(120,40,15,.35)' : 'rgba(240,170,120,.35)'; c.beginPath(); c.ellipse(p.x, p.y, .035 * p.k * (.5 + H1(i)), .012 * p.k, 0, 0, TAU); c.fill(); }
      if (d[4]) { c.strokeStyle = 'rgba(90,30,10,.35)'; c.lineWidth = 3; for (const zr of d[4]) { c.beginPath(); for (let X = V.x - 30; X <= V.x + 30; X += .5) { const p = P(V, X, zr + .02 * sin(X * 1.7)); c[X === V.x - 30 ? 'moveTo' : 'lineTo'](p.x, p.y); } c.stroke(); } }
      c.restore();
    }
    // far wheat texture: one hatch path per row (cheap)
    c.save(); c.lineCap = 'round';
    for (let Z = 60; Z > 7.5; Z /= 1.07) { const k = V.f / Z, y = V.hor + V.ch * k, hh = .5 * k;
      c.strokeStyle = mixC('#C99A35', '#B06A30', sun); c.lineWidth = max(1, .03 * k); c.beginPath();
      for (let x = -40; x < 1120; x += 5) { const X = V.x + (x - 540) / k; if (inDirt(D, X, Z)) continue; const q = H2(Math.round(X * 9), Math.round(Z * 10)); c.moveTo(x, y); c.lineTo(x + 2 * q, y - hh * (.6 + .5 * q)); }
      c.stroke();
      c.strokeStyle = mixC('#F4CF63', '#F0A35A', sun); c.lineWidth = max(1, .045 * k); c.beginPath();
      for (let x = -40; x < 1120; x += 7) { const X = V.x + (x - 540) / k; if (inDirt(D, X, Z)) continue; const q = H2(Math.round(X * 7), Math.round(Z * 13)); const yy = y - hh * (.7 + .5 * q); c.moveTo(x + 2 * q, yy); c.lineTo(x + 2 * q + .02 * k, yy - .06 * k); }
      c.stroke(); }
    c.restore();
  }
  // near wheat: tufts as depth items (eaten = ears gone, stalks cut)
  function tuftItems(V, T, D, items, eatAt) {
    for (let Z = 7.5; Z > 1.45; Z /= 1.075) {
      const k = V.f / Z, dx = .3 * max(1, Z / 2.2), half = 600 / k + .6, n0 = Math.floor((V.x - half) / dx), n1 = Math.ceil((V.x + half) / dx), zi = Math.round(Z * 100);
      for (let n = n0; n <= n1; n++) { const X = (n + .8 * (H2(n, zi) - .5)) * dx, Zt = Z * (1 + .05 * (H2(zi, n) - .5)); if (inDirt(D, X, Zt)) continue;
        const e = eatAt ? eatAt(X, Zt) : 0, seed = n * 31 + zi;
        items.push({ z: Zt, d: c => tuft(c, V, X, Zt, T, seed, e) }); }
    }
  }
  function tuft(c, V, X, Z, T, seed, eat) {
    const p = P(V, X, Z), k = p.k, h = (.36 + .12 * H1(seed)) * k, w = .15 * k, n = 7, sway = .03 * k * sin(T * 2.1 + X * 1.3 + Z);
    c.save(); c.lineCap = 'round';
    for (let j = 0; j < n; j++) { const q = j / (n - 1) - .5, gone = eat > (j + .5) / n, bx2 = p.x + q * w * .6, hj = h * (.78 + .3 * H1(seed + j)) * (gone ? .55 : 1);
      const tx = bx2 + q * w * .9 + sway * (1 + q), ty = p.y - hj;
      c.strokeStyle = j % 2 ? '#B8862C' : '#CF9D3A'; c.lineWidth = max(1, .014 * k); c.beginPath(); c.moveTo(bx2, p.y); c.quadraticCurveTo(bx2 + q * w * .2, p.y - hj * .5, tx, ty); c.stroke();
      if (gone) continue;
      const a = atan2(ty - (p.y - hj * .5), tx - (bx2 + q * w * .2)), L = .1 * k;
      c.save(); c.translate(tx, ty); c.rotate(a + PI / 2);
      c.fillStyle = '#F3C64F'; c.strokeStyle = k > 160 ? '#94661C' : 'rgba(0,0,0,0)'; c.lineWidth = max(1, .006 * k);
      c.beginPath(); c.ellipse(0, -L * .5, .022 * k, L * .55, 0, 0, TAU); c.fill(); c.stroke();
      if (k > 200) { c.strokeStyle = '#E8B84A'; c.lineWidth = 1.2; c.beginPath(); for (const s2 of [-1, 0, 1]) { c.moveTo(s2 * .01 * k, -L); c.lineTo(s2 * .03 * k, -L * 1.6); } c.stroke();
        c.strokeStyle = 'rgba(140,90,20,.6)'; c.beginPath(); for (let i = 1; i < 5; i++) { c.moveTo(-.02 * k, -L * i / 5); c.lineTo(.02 * k, -L * i / 5 - .01 * k); } c.stroke(); }
      c.restore(); }
    c.restore();
  }

  // ======================================================================================================================
  // THE EMU — side view (faces +x) in units of its height (feet at 0, head top at −1); gait run / stand / peck / sit;
  // head turns to the camera (camK), tilts (cuckoo), beak opens; wing waves; optional slouch hat. LOD below 40 px.
  // ======================================================================================================================
  const EC = { body: '#7A6550', bodyD: '#4D3D2F', bodyL: '#A99074', neck: '#7E97AE', skin: '#AFC6DA', head: '#4A3C31', leg: '#80828A', legD: '#5C5E66', beak: '#38322E', eye: '#EC7A1E' };
  function emu(c, e) {
    const u = e.u; if (u < 4) return;
    const dir = e.dir || 1, run = e.gait === 'run', ph = e.ph || 0, sit = e.sit || 0;
    c.save(); c.translate(e.x, e.y);
    c.fillStyle = `rgba(50,22,5,${.3 * (e.shA ?? 1)})`; c.beginPath(); c.ellipse(.04 * u * dir + (e.shX || 0) * u, 0, .32 * u, .06 * u, 0, 0, TAU); c.fill();
    c.scale(dir * u, u);
    const px = 1 / u, bob = run ? -.035 * abs(sin(ph)) : 0, by = -.67 + bob + sit * .38;
    const hip = [0, -.56 + bob + sit * .38];
    // the head position (units): override / run / stand, then peck towards the ground
    let Hd = e.head ? e.head.slice() : run ? [.4, -.94 + bob] : [.31, -1.0 + sit * .3];
    if (e.peck) { const pk = e.peck; Hd = [lerp(Hd[0], .55, pk), lerp(Hd[1], -.08, pk)]; }
    Hd[0] += e.bobX || 0; Hd[1] += e.bobY || 0;
    if (u < 40) {   // far LOD
      c.lineCap = 'round'; c.strokeStyle = EC.legD; c.lineWidth = .03;
      for (const i of [0, 1]) { const q = ph + i * PI, fx = run ? .25 * sin(q) : (i ? -.06 : .07), lf = run ? max(0, cos(q)) * .13 : 0; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo((hip[0] + fx) / 2 - .07, -.26 - lf * .5); c.lineTo(fx, -lf); c.stroke(); }
      c.fillStyle = EC.body; c.beginPath(); c.ellipse(-.03, by, .31, .2, -.12, 0, TAU); c.fill();
      c.fillStyle = EC.bodyD; c.beginPath(); c.ellipse(-.05, by + .07, .27, .1, -.12, 0, TAU); c.fill();
      c.strokeStyle = EC.neck; c.lineWidth = .065; c.beginPath(); c.moveTo(.17, by - .08); c.bezierCurveTo(.34, by - .16, Hd[0] - .13, Hd[1] + .13, Hd[0], Hd[1]); c.stroke();
      c.fillStyle = EC.head; c.beginPath(); c.arc(Hd[0], Hd[1], .075, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .015; c.stroke();
      c.strokeStyle = EC.beak; c.lineWidth = .045; c.beginPath(); c.moveTo(Hd[0] + .05, Hd[1] + .005); c.lineTo(Hd[0] + .15, Hd[1] + .025 + (e.peck || 0) * .06); c.stroke();
      if (u > 14) { c.fillStyle = EC.eye; c.beginPath(); c.arc(Hd[0] + .018, Hd[1] - .01, .028, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(Hd[0] + .022, Hd[1] - .01, .012, 0, TAU); c.fill(); }
      c.restore(); return;
    }
    c.lineCap = 'round'; c.lineJoin = 'round';
    // legs (far leg first, darker)
    for (const i of [1, 0]) {
      const q = ph + i * PI; let fx, lf;
      if (sit) { fx = i ? -.12 : .1; lf = 0; }
      else if (run) { fx = .28 * sin(q); lf = max(0, cos(q)) * .16; }
      else { fx = i ? -.07 : .08; lf = 0; }
      const F = [fx, -lf], A = [(hip[0] + fx) / 2 - .09 - lf * .15 - sit * .1, lerp(hip[1], F[1], .5) + .04 - lf * .2 + sit * .12];
      const lc = i ? EC.legD : EC.leg;
      c.strokeStyle = INK; c.lineWidth = .075; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(A[0], A[1]); c.stroke();
      c.strokeStyle = i ? '#5F4E3E' : '#7A6450'; c.lineWidth = .055; c.stroke();
      c.strokeStyle = INK; c.lineWidth = .045; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(F[0], F[1]); c.stroke();
      c.strokeStyle = lc; c.lineWidth = .028; c.stroke();
      c.strokeStyle = 'rgba(30,30,40,.45)'; c.lineWidth = .006; c.beginPath();
      for (let s2 = .15; s2 < .9; s2 += .12) { const x = lerp(A[0], F[0], s2), y = lerp(A[1], F[1], s2); c.moveTo(x - .012, y - .004); c.lineTo(x + .012, y + .004); } c.stroke();
      // three thick toes forward
      const tc2 = lf > .02 ? .5 : 0;
      for (const a of [-.45, 0, .45]) { const ex = F[0] + .085 * cos(a * .6 + tc2), ey = F[1] + .03 * sin(a) * .5 + tc2 * .05 + (lf ? .02 : 0);
        c.strokeStyle = INK; c.lineWidth = .036; c.beginPath(); c.moveTo(F[0], F[1]); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = lc; c.lineWidth = .02; c.stroke(); }
    }
    // body: a shaggy mop of drooping grey-brown feathers
    c.save(); c.translate(-.03, by); c.rotate(-.12 + (run ? .05 * sin(2 * ph) : 0));
    const sd = e.seed || 0;
    c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, .325, .215, 0, 0, TAU); c.fill();
    const g = c.createLinearGradient(0, -.2, 0, .2); g.addColorStop(0, EC.bodyL); g.addColorStop(.45, EC.body); g.addColorStop(1, EC.bodyD);
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, .31, .2, 0, 0, TAU); c.fill();
    // hanging strands round the lower edge and the tail
    for (let pass = 0; pass < 2; pass++)
      for (let j = 0; j < 26; j++) { const a = .05 * PI + j / 25 * 1.05 * PI, x0 = cos(a) * .3, y0 = sin(a) * .18, L = .06 + .05 * H1(sd + j) + (a > .8 * PI ? .07 : 0), sw = run ? .03 * sin(ph * 2 + j) : .01 * sin(j);
        c.strokeStyle = pass ? (j % 2 ? '#6B5844' : '#8E785E') : INK; c.lineWidth = pass ? .024 : .036;
        c.beginPath(); c.moveTo(x0 * .9, y0 * .7); c.quadraticCurveTo(x0 - .02, y0 + L * .5, x0 - .06 - .04 * H1(sd + j * 3) + sw, y0 + L); c.stroke(); }
    // shingled feathers on the back
    c.lineWidth = .012;
    for (let r2 = 0; r2 < 4; r2++) for (let j = 0; j < 7; j++) { const x = -.24 + j * .075 + (r2 % 2) * .035, y = -.13 + r2 * .065; if ((x / .3) ** 2 + (y / .19) ** 2 > .8) continue;
      c.strokeStyle = r2 < 2 ? 'rgba(210,190,160,.55)' : 'rgba(50,38,28,.45)'; c.beginPath(); c.moveTo(x - .03, y - .01); c.quadraticCurveTo(x - .01, y + .03, x + .03, y + .02); c.stroke(); }
    c.restore();
    // the little wing (waves when e.wing > 0)
    if (e.wing != null) { c.save(); c.translate(.07, by - .03); c.rotate(-.2 - 1.35 * e.wing); c.scale(e.wingS || 1, e.wingS || 1);
      for (let j = 0; j < 4; j++) { c.strokeStyle = INK; c.lineWidth = .045; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-.04 + j * .02, .06, -.06 + j * .035, .16 + .02 * j); c.stroke(); c.strokeStyle = j % 2 ? '#8A735B' : '#A28A6D'; c.lineWidth = .028; c.stroke(); }
      c.restore(); }
    // neck: bluish skin, fuzz at the base
    const pk0 = e.peck || 0, N0 = [.17, by - .08], c1 = [N0[0] + .17 - pk0 * .05, N0[1] - .08], c2 = [Hd[0] - .13 + pk0 * .02, Hd[1] + .13 - pk0 * .22];
    const neckP = () => { c.beginPath(); c.moveTo(N0[0], N0[1]); c.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], Hd[0], Hd[1]); };
    c.strokeStyle = INK; c.lineWidth = .085; neckP(); c.stroke(); c.strokeStyle = EC.neck; c.lineWidth = .062; neckP(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .015; c.save(); c.translate(-.012, -.006); neckP(); c.restore(); c.stroke();
    c.lineWidth = .018;
    for (let j = 0; j < 9; j++) { const q = j / 9 * .5, mt = 1 - q, bxp = mt ** 3 * N0[0] + 3 * mt * mt * q * c1[0] + 3 * mt * q * q * c2[0] + q ** 3 * Hd[0], byp = mt ** 3 * N0[1] + 3 * mt * mt * q * c1[1] + 3 * mt * q * q * c2[1] + q ** 3 * Hd[1];
      c.strokeStyle = j % 2 ? '#5D4D40' : '#76624F'; c.beginPath(); c.moveTo(bxp - .03, byp); c.lineTo(bxp + .03 * (H1(j + sd) - .5), byp + .045); c.stroke(); }
    // head
    c.save(); c.translate(Hd[0], Hd[1]); c.rotate((e.peck || 0) * 1.05 + (e.tilt || 0) + (run ? .08 : 0));
    const hs = e.hs || 1.45; c.scale(hs, hs);
    const camK = e.camK || 0, turn = camK < .5 ? 1 - 2 * camK : 2 * camK - 1;
    c.save(); c.scale(max(.12, turn), 1);
    if (camK < .5) emuHeadSide(c, e); else emuHeadFront(c, e);
    c.restore();
    if (e.hat) { c.save(); c.translate(0, .016); c.rotate(e.hat.rot || 0); hat(c, .075, e.hat); c.restore(); }
    c.restore();
    c.restore();
  }
  function emuHeadSide(c, e) {
    c.lineJoin = 'round';
    const op = e.beak || 0;
    // lower mandible (opens)
    c.save(); c.translate(.04, .012); c.rotate(.45 * op); c.fillStyle = '#4A433E'; c.strokeStyle = INK; c.lineWidth = .009;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.05, .006, .072, .006); c.quadraticCurveTo(.04, .02, 0, .014); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.fillStyle = EC.head; c.strokeStyle = INK; c.lineWidth = .012; c.beginPath(); c.ellipse(0, 0, .06, .047, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#3A2F27'; c.lineWidth = .01; c.beginPath();
    for (let j = 0; j < 7; j++) { const a = -2.6 + j * .32; c.moveTo(cos(a) * .05, sin(a) * .04); c.lineTo(cos(a) * .078, sin(a) * .066 - .006); } c.stroke();
    if (e.crest) { c.strokeStyle = '#2E241D'; c.lineWidth = .014; c.beginPath(); for (let j = 0; j < 5; j++) { c.moveTo(-.03 + j * .015, -.04); c.lineTo(-.045 + j * .02, -.09 - .012 * (j % 2)); } c.stroke(); }
    c.fillStyle = EC.skin; c.beginPath(); c.ellipse(.012, .004, .036, .028, 0, 0, TAU); c.fill();
    c.fillStyle = EC.beak; c.strokeStyle = INK; c.lineWidth = .009;   // upper beak
    c.beginPath(); c.moveTo(.036, -.014); c.quadraticCurveTo(.09, -.01, .118, .01); c.quadraticCurveTo(.085, .018, .04, .016); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#1C1612'; c.beginPath(); c.ellipse(.075, -.002, .007, .003, .1, 0, TAU); c.fill();
    eye(c, .014, -.007, .018, e.lid || 0, e.pupil || [0, 0]);
  }
  function emuHeadFront(c, e) {
    c.lineJoin = 'round';
    c.fillStyle = EC.head; c.strokeStyle = INK; c.lineWidth = .012; c.beginPath(); c.ellipse(0, 0, .07, .062, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#3A2F27'; c.lineWidth = .011; c.beginPath();
    for (let j = 0; j < 9; j++) { const a = -2.9 + j * .3; c.moveTo(cos(a) * .06, sin(a) * .05); c.lineTo(cos(a) * .088, sin(a) * .08 - .004); } c.stroke();
    if (e.crest) { c.strokeStyle = '#2B211A'; c.lineWidth = .016; c.beginPath(); for (let j = -3; j <= 3; j++) { c.moveTo(j * .012, -.05); c.lineTo(j * .022 + .004 * sin(j), -.105 - .014 * (j % 2 ? 1 : 0)); } c.stroke(); }
    c.fillStyle = EC.skin; for (const s2 of [-1, 1]) { c.beginPath(); c.ellipse(s2 * .03, -.004, .029, .026, 0, 0, TAU); c.fill(); }
    for (const s2 of [-1, 1]) eye(c, s2 * .03, -.007, .019, e.lid || 0, e.pupil || [0, 0]);
    // beak seen from the front: a broad flat wedge pointing down at the viewer, nostrils
    const op = e.beak || 0;
    if (op > .05) { c.fillStyle = '#5A1E22'; c.beginPath(); c.ellipse(0, .04, .022, .012 + .02 * op, 0, 0, TAU); c.fill(); }
    c.fillStyle = EC.beak; c.strokeStyle = INK; c.lineWidth = .009;
    c.beginPath(); c.moveTo(-.028, .016); c.quadraticCurveTo(0, .006, .028, .016); c.quadraticCurveTo(.018, .05 - .01 * op, .004, .062 - .012 * op); c.lineTo(-.004, .062 - .012 * op); c.quadraticCurveTo(-.018, .05 - .01 * op, -.028, .016); c.closePath(); c.fill(); c.stroke();
    if (op > .05) { c.fillStyle = '#4A433E'; c.beginPath(); c.moveTo(-.02, .06 + .016 * op); c.quadraticCurveTo(0, .055 + .03 * op, .02, .06 + .016 * op); c.quadraticCurveTo(0, .07 + .03 * op, -.02, .06 + .016 * op); c.fill(); c.stroke(); }
    c.fillStyle = '#16110D'; for (const s2 of [-1, 1]) { c.beginPath(); c.ellipse(s2 * .008, .028, .004, .0025, 0, 0, TAU); c.fill(); }
  }
  // an orange emu eye: iris, pupil (looks by p), glint, an upper lid down by lid (0..1)
  function eye(c, x, y, r, lid, p) {
    c.fillStyle = '#FFF5E0'; c.beginPath(); c.arc(x, y, r * 1.12, 0, TAU); c.fill();
    c.fillStyle = EC.eye; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = '#B4480C'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.arc(x, y, r * .7, 0, TAU, true); c.fill();
    c.fillStyle = '#0E0A08'; c.beginPath(); c.arc(x + p[0] * r * .35, y + p[1] * r * .35, r * .46, 0, TAU); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x - r * .32, y - r * .36, r * .22, 0, TAU); c.fill();
    if (lid > 0) { c.save(); c.beginPath(); c.arc(x, y, r * 1.14, 0, TAU); c.clip(); c.fillStyle = EC.head; c.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * (.15 + 2.2 * lid));
      c.strokeStyle = INK; c.lineWidth = r * .22; c.beginPath(); c.moveTo(x - r * 1.3, y - r * 1.15 + r * 2.2 * lid); c.lineTo(x + r * 1.3, y - r * 1.15 + r * 2.2 * lid); c.stroke(); c.restore(); }
    c.strokeStyle = INK; c.lineWidth = r * .2; c.beginPath(); c.arc(x, y, r * 1.12, 0, TAU); c.stroke();
  }

  // ======================================================================================================================
  // AUSTRALIA — FUF ball with the Australian flag, slouch hat (left brim pinned up, Rising Sun badge), cartridge belt;
  // the Lewis gun (fat barrel shroud, flat round pan on top, bipod), held for real by two gloves
  // ======================================================================================================================
  const KH = '#9C8A58', KHD = '#76673F', KHL = '#BCAA74';
  const auFlag = (c, r) => ART.flag(c, 'AU', -1.22 * r, -r, 2.44 * r, 2 * r);
  function belt(c, r) {
    c.save(); c.lineCap = 'butt';
    const arc = () => { c.beginPath(); c.ellipse(0, .2 * r, 1.08 * r, .58 * r, 0, .12 * PI, .88 * PI); };
    c.strokeStyle = INK; c.lineWidth = .2 * r; arc(); c.stroke(); c.strokeStyle = '#6E4524'; c.lineWidth = .16 * r; arc(); c.stroke();
    c.strokeStyle = 'rgba(255,220,170,.25)'; c.lineWidth = .025 * r; c.beginPath(); c.ellipse(0, .2 * r, 1.08 * r, .52 * r, 0, .15 * PI, .85 * PI); c.stroke();
    for (let i = 0; i < 9; i++) { const a = .2 * PI + i / 8 * .6 * PI, x = cos(a) * 1.08 * r, y = .2 * r + sin(a) * .58 * r;
      c.save(); c.translate(x, y); c.rotate(a - PI / 2);
      c.fillStyle = '#4E2F17'; c.fillRect(-.045 * r, -.07 * r, .09 * r, .14 * r);
      c.fillStyle = '#E0AE3E'; c.strokeStyle = INK; c.lineWidth = .012 * r; c.beginPath(); c.roundRect(-.03 * r, -.15 * r, .06 * r, .1 * r, .02 * r); c.fill(); c.stroke();
      c.fillStyle = '#B97A22'; c.beginPath(); c.arc(0, -.15 * r, .028 * r, PI, 0); c.fill(); c.restore(); }
    c.restore();
  }
  // the slouch hat in ball units (r = ball radius, brim at −0.8 r); o.up (0..1) = left brim pinned up
  function hat(c, r, o = {}) {
    const lw = .04 * r; c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = lw;
    const by = -.8 * r, up = o.up ?? 1;
    // brim (seen a little from above); the left third folds up when pinned
    c.save(); c.beginPath(); c.rect(-1.5 * r + up * .9 * r, -2 * r, 3 * r, 3 * r); c.clip();
    c.fillStyle = KHD; c.beginPath(); c.ellipse(0, by + .03 * r, 1.14 * r, .27 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = KH; c.beginPath(); c.ellipse(0, by, 1.1 * r, .23 * r, 0, 0, TAU); c.fill();
    c.restore();
    // crown with a pinch, puggaree band
    c.fillStyle = KH; c.beginPath(); c.moveTo(-.6 * r, by + .02 * r); c.quadraticCurveTo(-.64 * r, by - .45 * r, -.42 * r, by - .64 * r); c.quadraticCurveTo(-.15 * r, by - .56 * r, 0, by - .64 * r);
    c.quadraticCurveTo(.15 * r, by - .56 * r, .42 * r, by - .64 * r); c.quadraticCurveTo(.64 * r, by - .45 * r, .6 * r, by + .02 * r); c.quadraticCurveTo(0, by + .14 * r, -.6 * r, by + .02 * r); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(60,50,25,.55)'; c.lineWidth = lw * .7; c.beginPath(); c.moveTo(0, by - .62 * r); c.quadraticCurveTo(.03 * r, by - .4 * r, 0, by - .3 * r); c.stroke();
    c.fillStyle = 'rgba(255,255,230,.22)'; c.beginPath(); c.ellipse(-.3 * r, by - .35 * r, .12 * r, .22 * r, .2, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = lw; c.fillStyle = '#6A5B36';
    c.beginPath(); c.moveTo(-.61 * r, by - .02 * r); c.quadraticCurveTo(0, by + .08 * r, .61 * r, by - .02 * r); c.lineTo(.6 * r, by - .2 * r); c.quadraticCurveTo(0, by - .1 * r, -.6 * r, by - .2 * r); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(30,25,10,.5)'; c.lineWidth = lw * .5; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(i * .13 * r, by - .17 * r + abs(i) * .004 * r); c.lineTo(i * .13 * r + .03 * r, by - .01 * r); } c.stroke();
    // the pinned-up left side with the Rising Sun badge
    if (up > 0) { c.save(); c.translate(-.6 * r, by); c.scale(1, up);
      c.strokeStyle = INK; c.lineWidth = lw; c.fillStyle = KHL;
      c.beginPath(); c.moveTo(.06 * r, .06 * r); c.quadraticCurveTo(-.38 * r, .06 * r, -.48 * r, -.1 * r); c.quadraticCurveTo(-.5 * r, -.5 * r, -.2 * r, -.78 * r); c.quadraticCurveTo(-.02 * r, -.7 * r, .06 * r, -.5 * r); c.closePath(); c.fill(); c.stroke();
      c.translate(-.2 * r, -.36 * r); const R2 = .15 * r;
      c.fillStyle = '#D9A53A'; c.strokeStyle = '#6B4A12'; c.lineWidth = .015 * r;
      c.beginPath(); for (let i = 0; i <= 12; i++) { const a = PI + i / 12 * PI, rr = i % 2 ? R2 * .62 : R2; c.lineTo(cos(a) * rr, sin(a) * rr + .04 * r); } c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#F2CF6A'; c.beginPath(); c.arc(0, .04 * r, R2 * .38, PI, 0); c.fill();
      c.fillStyle = '#B8862A'; c.beginPath(); c.moveTo(-.07 * r, -.1 * r); c.lineTo(-.04 * r, -.15 * r); c.lineTo(0, -.12 * r); c.lineTo(.04 * r, -.15 * r); c.lineTo(.07 * r, -.1 * r); c.closePath(); c.fill();
      c.restore(); }
    c.restore();
  }
  function auBall(c, o) {
    const ins = [belt], over = [];
    if (o.hat !== false) over.push((cc, r) => { cc.save(); cc.translate(0, o.hatY || 0); cc.rotate(o.hatRot || 0); hat(cc, r); cc.restore(); });
    FUF.ball(c, { id: 'AU', x: o.x, y: o.y, r: o.r, t: o.t, flagDraw: auFlag, inside: ins, over, mouth: o.mouth, brow: o.brow, browK: o.browK, look: o.look || [0, 0], wide: o.wide, lid: o.lid, squint: o.squint,
      rot: o.rot || 0, sx: o.sx, sy: o.sy, air: o.air, jit: o.jit, mouthK: o.mouthK, rim: o.rim });
  }
  // gun-local → screen: grip at (gx, gy), axis angle a, unit u px
  const GP = (g, lx, ly) => { ly *= g.flip || 1; return [g.x + (lx * cos(g.a) - ly * sin(g.a)) * g.u, g.y + (lx * sin(g.a) + ly * cos(g.a)) * g.u]; };
  function lewis(c, g) {
    c.save(); c.translate(g.x, g.y); c.rotate(g.a); c.scale(g.u, g.u * (g.flip || 1)); c.translate(-(g.rec || 0), 0);
    c.lineJoin = 'round'; c.lineCap = 'round'; const L = .03;
    // folded bipod under the shroud
    if (!g.bipod) { c.strokeStyle = INK; c.lineWidth = .07; c.beginPath(); c.moveTo(1.0, .12); c.lineTo(.45, .2); c.moveTo(1.0, .12); c.lineTo(.5, .26); c.stroke(); c.strokeStyle = '#5B5F66'; c.lineWidth = .035; c.stroke(); }
    else { c.strokeStyle = INK; c.lineWidth = .07; c.beginPath(); c.moveTo(1.0, .12); c.lineTo(1.1, .75); c.moveTo(1.0, .12); c.lineTo(.84, .72); c.stroke(); c.strokeStyle = '#5B5F66'; c.lineWidth = .035; c.stroke(); }
    // wooden butt stock
    c.fillStyle = '#8A552A'; c.strokeStyle = INK; c.lineWidth = L;
    c.beginPath(); c.moveTo(-.36, -.09); c.lineTo(-1.08, -.05); c.quadraticCurveTo(-1.14, .08, -1.1, .24); c.lineTo(-.36, .1); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = .015; c.beginPath(); c.moveTo(-1.0, .02); c.lineTo(-.45, -.02); c.moveTo(-.95, .12); c.lineTo(-.5, .05); c.stroke();
    c.fillStyle = '#2B2D31'; c.strokeStyle = INK; c.lineWidth = L; c.beginPath(); c.moveTo(-1.08, -.05); c.quadraticCurveTo(-1.16, .08, -1.12, .25); c.lineTo(-1.07, .24); c.quadraticCurveTo(-1.1, .08, -1.03, -.05); c.closePath(); c.fill(); c.stroke();
    // pistol grip + trigger guard
    c.fillStyle = '#7A4A24'; c.beginPath(); c.moveTo(-.2, .08); c.lineTo(-.3, .4); c.quadraticCurveTo(-.22, .46, -.12, .42); c.lineTo(-.06, .08); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = INK; c.lineWidth = .035; c.beginPath(); c.moveTo(-.04, .1); c.quadraticCurveTo(.06, .28, -.1, .26); c.stroke();
    // receiver
    const gr = c.createLinearGradient(0, -.14, 0, .12); gr.addColorStop(0, '#6A6F77'); gr.addColorStop(.5, '#3B3F46'); gr.addColorStop(1, '#22252A');
    c.fillStyle = gr; c.strokeStyle = INK; c.lineWidth = L; c.beginPath(); c.roundRect(-.4, -.14, .58, .25, .04); c.fill(); c.stroke();
    // cocking handle
    c.fillStyle = '#9097A0'; c.beginPath(); c.arc(-.08 + (g.cock || 0), -.02, .045, 0, TAU); c.fill(); c.stroke();
    // the fat barrel shroud (radiator) with a tapered front and the muzzle
    const gs = c.createLinearGradient(0, -.16, 0, .16); gs.addColorStop(0, '#9AA1AA'); gs.addColorStop(.3, '#6B727B'); gs.addColorStop(1, '#2A2D33');
    c.fillStyle = gs; c.beginPath(); c.moveTo(.14, -.16); c.lineTo(1.12, -.16); c.quadraticCurveTo(1.2, -.15, 1.3, -.07); c.lineTo(1.3, .07); c.quadraticCurveTo(1.2, .15, 1.12, .16); c.lineTo(.14, .16); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(20,22,26,.55)'; c.lineWidth = .014; c.beginPath(); for (let x = .2; x < 1.1; x += .075) { c.moveTo(x, -.15); c.lineTo(x, .15); } c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .03; c.beginPath(); c.moveTo(.18, -.11); c.lineTo(1.1, -.11); c.stroke();
    c.fillStyle = '#2A2C30'; c.strokeStyle = INK; c.lineWidth = L; c.beginPath(); c.roundRect(1.29, -.05, .12, .1, .02); c.fill(); c.stroke();
    // the flat round pan magazine on top (3/4: an ellipse with radial ribs, spins while firing)
    c.save(); c.translate(-.13, -.2);
    c.fillStyle = '#1F2226'; c.beginPath(); c.ellipse(0, .06, .36, .11, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#2E3237'; c.fillRect(-.36, 0, .72, .06); c.strokeStyle = INK; c.beginPath(); c.moveTo(-.36, 0); c.lineTo(-.36, .06); c.moveTo(.36, 0); c.lineTo(.36, .06); c.stroke();
    const pt = c.createLinearGradient(0, -.11, 0, .11); pt.addColorStop(0, '#5A6068'); pt.addColorStop(1, '#2A2E33');
    c.fillStyle = pt; c.beginPath(); c.ellipse(0, 0, .36, .11, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(170,180,190,.55)'; c.lineWidth = .016; c.beginPath();
    for (let i = 0; i < 12; i++) { const a = (g.pan || 0) + i / 12 * TAU; c.moveTo(cos(a) * .1, sin(a) * .03); c.lineTo(cos(a) * .33, sin(a) * .1); } c.stroke();
    c.fillStyle = '#8D949C'; c.strokeStyle = INK; c.lineWidth = L * .8; c.beginPath(); c.ellipse(0, 0, .08, .025, 0, 0, TAU); c.fill(); c.stroke();
    c.restore();
    c.restore();
    // muzzle flash (screen space, over everything of the gun)
    if (g.flash > 0) { const m = GP(g, 1.42 - (g.rec || 0), 0), f = g.flash, R = .75 * g.u * f;
      c.save(); c.translate(m[0], m[1]); c.rotate(g.a);
      const gl = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.6); gl.addColorStop(0, 'rgba(255,250,210,.95)'); gl.addColorStop(.4, 'rgba(255,190,60,.6)'); gl.addColorStop(1, 'rgba(255,120,20,0)');
      c.fillStyle = gl; c.beginPath(); c.arc(R * .5, 0, R * 1.6, 0, TAU); c.fill();
      c.fillStyle = '#FFE680'; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, rr = i % 2 ? R * .35 : R * (i === 0 ? 1.5 : .9); c.lineTo(R * .45 + cos(a) * rr, sin(a) * rr * .7); } c.closePath(); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(R * .35, 0, R * .35, R * .2, 0, 0, TAU); c.fill(); c.restore(); }
  }
  // the gun held by AU: grip in the right glove, forend in the left; arms from the ball's sides
  function armedAU(c, o, g) {
    const r = o.r, cx = o.x, cy = o.y - r - (o.air || 0), s2 = .33 * r, sl = { sleeve: '#8E7E50' };
    const grip = GP(g, -.2 - (g.rec || 0), .26), fore = GP(g, .55 - (g.rec || 0), .2);
    FUF.glove(c, cx - .62 * r, cy + .38 * r, fore[0], fore[1] + .05 * r, s2, g.a + .2, 'fist', Object.assign({ bend: -.3 * r }, sl));
    lewis(c, g);
    FUF.glove(c, cx + .7 * r, cy + .2 * r, grip[0], grip[1], s2, g.a - .3, 'fist', sl);
  }
  // spent cartridges: thrown from the ejection port, fall, lie on the ground (screen space; ground = gy)
  function casings(c, shots, s, g, gy, reg, sEnd) {
    for (let i = 0; i < shots.length; i++) { const a = s - shots[i]; if (a < 0) continue;
      const E = GP(g, -.1, .14), vx = -260 - 160 * H1(i * 3.1), vy = -420 - 200 * H1(i * 5.7), G = 2600;
      let x = E[0] + vx * a * .9, y = E[1] + vy * a + G * a * a / 2, rot = a * (18 + 10 * H1(i));
      const land = gy - 10 - 26 * H1(i * 7.3); if (y > land) { const tl = (-vy + Math.sqrt(vy * vy + 2 * G * (land - E[1]))) / G; x = E[0] + vx * tl * .9 + vx * .05 * (1 - exp(-(a - tl) * 8)); y = land; rot = 1.57 + .4 * H1(i); }
      c.save(); c.translate(x, y); c.rotate(rot); const L = .16 * g.u, W = .06 * g.u;
      c.fillStyle = '#E2B13E'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(-L / 2, -W / 2, L, W, W * .4); c.fill(); c.stroke();
      c.fillStyle = '#FFF1B0'; c.fillRect(-L * .4, -W * .35, L * .6, W * .22); c.restore();
      if (reg && shots[i] < sEnd - .85) ob(c, `casing_${reg}_${i}`, x, y, L * .6); }
  }
  // tracer streaks from the muzzle to a ground point that misses, then a burst of red dirt there
  function tracers(c, shots, s, M, targets, m = 1) {
    for (let i = 0; i < shots.length; i++) { const a = s - shots[i]; if (a < 0 || a > .7) continue; const T2 = targets(i);
      if (a < .1) { const q1 = a / .1, q0 = max(0, (a - .045) / .1); c.save(); c.lineCap = 'round';
        c.strokeStyle = 'rgba(255,220,120,.9)'; c.lineWidth = 5 * m; c.beginPath(); c.moveTo(lerp(M[0], T2.x, q0), lerp(M[1], T2.y, q0)); c.lineTo(lerp(M[0], T2.x, q1), lerp(M[1], T2.y, q1)); c.stroke();
        c.strokeStyle = '#FFFFFF'; c.lineWidth = 2 * m; c.stroke(); c.restore(); }
      else dirtPuff(c, T2.x, T2.y, T2.k * m, a - .1, i); }
  }
  function dirtPuff(c, x, y, k, a, seed) {
    if (a > .6) return; const q = a / .6;
    c.save(); c.globalAlpha = 1 - q;
    c.fillStyle = 'rgba(205,120,70,.75)'; c.beginPath(); c.ellipse(x, y - .08 * k * q, .14 * k * (.4 + q), .08 * k * (.4 + q), 0, 0, TAU); c.fill();
    for (let j = 0; j < 6; j++) { const ang = -PI / 2 + (H1(seed * 7 + j) - .5) * 1.8, v = .9 * k * (.6 + .6 * H1(j + seed)); const px = x + cos(ang) * v * a, py = y + sin(ang) * v * a + 2.2 * k * a * a;
      c.fillStyle = j % 2 ? '#8E3E1C' : '#D99A42'; c.beginPath(); c.arc(px, py, max(1.5, .018 * k), 0, TAU); c.fill(); }
    c.restore();
  }
  function smoke(c, x, y, s, k, amt) {
    if (amt <= 0) return; c.save();
    for (let j = 0; j < 8; j++) { const a = fr(s * .9 + j / 8), yy = y - a * 1.1 * k, xx = x + sin(a * 5 + j * 1.3) * .09 * k + a * .12 * k, rr = (.025 + .1 * a) * k;
      c.globalAlpha = amt * (1 - a) * .55 * min(1, a * 6); c.fillStyle = j % 2 ? '#D8D6D2' : '#B8B5B0'; c.beginPath(); c.arc(xx, yy, rr, 0, TAU); c.fill(); }
    c.restore();
  }

  // ======================================================================================================================
  // THE TRUCK (1930s army lorry, side view, faces +x): open bed with slat sides, olive cab, long hood, round headlights,
  // spoked wheels. Drawn in two passes so passengers stand inside the bed: back (far wall + floor) → passengers → front.
  // ======================================================================================================================
  const TC = { body: '#5A6A38', bodyL: '#76874D', bodyD: '#3F4C27', wood: '#7E5B35', woodL: '#9A7447', woodD: '#5A3E22', black: '#1C1C1E' };
  function truckXf(c, t) { c.translate(t.x, t.y); c.scale(t.dir * t.k, t.k); }
  function wheel(c, x, r, ang) {
    c.save(); c.translate(x, -r);
    c.fillStyle = TC.black; c.strokeStyle = INK; c.lineWidth = .02; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .02; c.beginPath(); c.arc(0, 0, r * .86, -2.4, -1.2); c.stroke();
    c.fillStyle = '#6F7A44'; c.beginPath(); c.arc(0, 0, r * .62, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#3E4524'; c.lineWidth = .028; c.beginPath(); for (let i = 0; i < 10; i++) { const a = ang + i / 10 * TAU; c.moveTo(cos(a) * r * .14, sin(a) * r * .14); c.lineTo(cos(a) * r * .58, sin(a) * r * .58); } c.stroke();
    c.fillStyle = '#A9B07A'; c.beginPath(); c.arc(0, 0, r * .14, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .015; c.stroke();
    c.restore();
  }
  function truckBack(c, t) {
    c.save(); truckXf(c, t); c.lineJoin = 'round'; const L = .022;
    wheel(c, -.62, .3, t.ang); wheel(c, .7, .3, t.ang); if (t.wheelsOnly) { c.restore(); return; }
    c.translate(0, -t.bounce); c.rotate(t.tilt || 0);
    c.fillStyle = TC.black; c.fillRect(-1.05, -.5, 2.12, .1);
    // far wall of the bed (seen above the floor: 3/4 from above) + the floor
    c.fillStyle = TC.woodD; c.strokeStyle = INK; c.lineWidth = L; c.beginPath(); c.rect(-1.0, -1.0, 1.08, .22); c.fill(); c.stroke();
    c.fillStyle = '#6B4C2C'; c.beginPath(); c.moveTo(-1.12, -.66); c.lineTo(.14, -.66); c.lineTo(.08, -.8); c.lineTo(-1.0, -.8); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(30,15,5,.45)'; c.lineWidth = .012; c.beginPath(); for (let x = -.95; x < .1; x += .12) { c.moveTo(x, -.8); c.lineTo(x - .05, -.66); } c.stroke();
    c.restore();
  }
  function truckFront(c, t) {
    c.save(); truckXf(c, t); c.lineJoin = 'round'; const L = .022;
    c.translate(0, -t.bounce); c.rotate(t.tilt || 0);
    // near wall of the bed: slats
    c.strokeStyle = INK; c.lineWidth = L;
    for (let i = 0; i < 2; i++) { const y0 = -.84 + i * .1; c.fillStyle = i % 2 ? TC.wood : TC.woodL; c.beginPath(); c.rect(-1.14, y0, 1.28, .085); c.fill(); c.stroke(); }
    c.fillStyle = TC.woodD; for (const x of [-1.14, -.56, .06]) { c.beginPath(); c.rect(x, -.88, .08, .28); c.fill(); c.stroke(); }
    c.fillStyle = TC.black; c.beginPath(); c.rect(-1.16, -.62, 1.32, .06); c.fill();
    // rear fender over the rear wheel
    c.fillStyle = TC.bodyD; c.beginPath(); c.moveTo(-1.0, -.56); c.quadraticCurveTo(-.62, -.86, -.24, -.56); c.lineTo(-.3, -.52); c.quadraticCurveTo(-.62, -.76, -.94, -.52); c.closePath(); c.fill(); c.stroke();
    // cab
    const gc = c.createLinearGradient(0, -1.45, 0, -.5); gc.addColorStop(0, TC.bodyL); gc.addColorStop(.6, TC.body); gc.addColorStop(1, TC.bodyD);
    c.fillStyle = gc; c.beginPath(); c.moveTo(.12, -.55); c.lineTo(.12, -1.36); c.quadraticCurveTo(.13, -1.44, .24, -1.44); c.lineTo(.56, -1.44); c.quadraticCurveTo(.64, -1.42, .66, -1.3); c.lineTo(.7, -.98); c.lineTo(.7, -.55); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = TC.bodyL; c.beginPath(); c.moveTo(.13, -1.42); c.lineTo(.2, -1.5); c.lineTo(.6, -1.5); c.lineTo(.6, -1.44); c.closePath(); c.fill(); c.stroke();   // roof top (3/4)
    c.fillStyle = '#1F2B30'; c.beginPath(); c.moveTo(.2, -1.34); c.lineTo(.58, -1.34); c.lineTo(.62, -1.04); c.lineTo(.2, -1.04); c.closePath(); c.fill(); c.stroke();
    if (t.cabDraw) { c.save(); c.clip(); t.cabDraw(c); c.restore(); c.strokeStyle = INK; c.lineWidth = L; c.stroke(); }
    c.strokeStyle = 'rgba(200,230,240,.35)'; c.lineWidth = .03; c.beginPath(); c.moveTo(.27, -1.3); c.lineTo(.36, -1.08); c.moveTo(.33, -1.3); c.lineTo(.4, -1.14); c.stroke();
    c.strokeStyle = 'rgba(20,25,10,.6)'; c.lineWidth = .012; c.beginPath(); c.moveTo(.16, -1.0); c.lineTo(.66, -1.0); c.moveTo(.64, -.98); c.lineTo(.64, -.6); c.stroke();
    c.fillStyle = '#B9B27A'; c.beginPath(); c.roundRect(.5, -.86, .1, .025, .01); c.fill();
    // hood with louvres
    const gh = c.createLinearGradient(0, -1.08, 0, -.55); gh.addColorStop(0, TC.bodyL); gh.addColorStop(1, TC.bodyD);
    c.fillStyle = gh; c.strokeStyle = INK; c.lineWidth = L; c.beginPath(); c.moveTo(.68, -.58); c.lineTo(.68, -1.0); c.quadraticCurveTo(.9, -1.03, 1.12, -.98); c.lineTo(1.14, -.58); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = TC.bodyL; c.beginPath(); c.moveTo(.68, -1.0); c.lineTo(.74, -1.06); c.quadraticCurveTo(.94, -1.08, 1.1, -1.03); c.lineTo(1.12, -.98); c.quadraticCurveTo(.9, -1.03, .68, -1.0); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(20,25,10,.7)'; c.lineWidth = .014; c.beginPath(); for (let i = 0; i < 6; i++) { const x = .76 + i * .05; c.moveTo(x, -.9); c.lineTo(x + .02, -.7); } c.stroke();
    // radiator grille
    c.fillStyle = '#A7ADB3'; c.strokeStyle = INK; c.lineWidth = L; c.beginPath(); c.roundRect(1.12, -1.02, .08, .5, .02); c.fill(); c.stroke();
    c.strokeStyle = '#555B60'; c.lineWidth = .01; c.beginPath(); for (let y = -.98; y < -.55; y += .04) { c.moveTo(1.13, y); c.lineTo(1.19, y); } c.stroke();
    // front fender + running board
    c.fillStyle = TC.black; c.strokeStyle = INK; c.lineWidth = L; c.beginPath(); c.moveTo(.3, -.5); c.lineTo(.36, -.56); c.quadraticCurveTo(.7, -.92, 1.04, -.62); c.lineTo(1.18, -.5); c.lineTo(1.08, -.48); c.quadraticCurveTo(.7, -.78, .4, -.48); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2A2A2C'; c.fillRect(-.24, -.52, .6, .05);
    // round headlights on the fender (the far one first)
    for (const [hx, hy, s2, dk] of [[1.0, -.95, .07, 1], [1.08, -.88, .085, 0]]) { c.fillStyle = dk ? '#555' : '#C9CDD1'; c.beginPath(); c.arc(hx, hy, s2, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = dk ? '#9C8F5A' : '#FFEFB0'; c.beginPath(); c.arc(hx + .01, hy, s2 * .68, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(hx - s2 * .2, hy - s2 * .25, s2 * .2, 0, TAU); c.fill(); }
    c.fillStyle = '#B5BABE'; c.beginPath(); c.roundRect(1.14, -.5, .12, .06, .02); c.fill(); c.stroke();
    c.restore();
  }
  // dust thrown up behind the rear wheel (screen space, relative to the truck; v = px/s backwards)
  function truckDust(c, t, s, v) {
    for (let j = 0; j < 9; j++) { const per = .13, a = fr((s + j * per) / (9 * per)) * 9 * per; if (a > 1.1) continue;
      const q = a / 1.1, x = t.x + t.dir * (-.85 * t.k) - t.dir * v * a, y = t.y - .1 * t.k - .5 * t.k * q, rr = (.12 + .4 * q) * t.k;
      c.save(); c.globalAlpha = (1 - q) * .55; c.fillStyle = j % 2 ? '#D9A06A' : '#C98656'; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.restore(); }
  }

  // 3/4 from above: the far side (darker) at Z + TW, the top faces between the sides (bed floor, tailgate, cab back + roof, hood),
  // the passengers in the bed, then the near side. dir = +1 faces +X. Returns Q(x, y, z) truck-local → screen.
  const TW = 1.05;
  function truck3(c, V, o) {
    const dir = o.dir, pn = P(V, o.X, o.Z), pf = P(V, o.X, o.Z + TW);
    const base = { dir, bounce: o.bounce, tilt: 0, ang: o.ang };
    const tn = Object.assign({ x: pn.x, y: pn.y, k: pn.k, cabDraw: o.cabDraw }, base), tf = Object.assign({ x: pf.x, y: pf.y, k: pf.k }, base);
    c.save(); c.filter = 'brightness(0.6)'; truckBack(c, tf); truckFront(c, tf); c.restore();
    const Q = (x, y, z) => P(V, o.X + dir * x, o.Z + z, y + o.bounce);
    const face = (pts, col) => { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = max(1.5, .006 * pn.k); c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x, p.y)); c.closePath(); c.fill(); c.stroke(); };
    face([Q(-1.12, .64, 0), Q(.12, .64, 0), Q(.12, .64, TW), Q(-1.12, .64, TW)], '#6E4E2D');
    c.strokeStyle = 'rgba(30,15,5,.45)'; c.lineWidth = 1.5; c.beginPath(); for (let z = .15; z < TW; z += .15) { const a = Q(-1.12, .64, z), b2 = Q(.12, .64, z); c.moveTo(a.x, a.y); c.lineTo(b2.x, b2.y); } c.stroke();
    face([Q(-1.12, .64, 0), Q(-1.12, .88, 0), Q(-1.12, .88, TW), Q(-1.12, .64, TW)], TC.woodD);
    face([Q(.12, .55, .06), Q(.12, 1.42, .06), Q(.12, 1.42, TW - .06), Q(.12, .55, TW - .06)], TC.bodyD);
    face([Q(.12, 1.44, .06), Q(.66, 1.44, .06), Q(.66, 1.44, TW - .06), Q(.12, 1.44, TW - .06)], TC.bodyL);
    face([Q(.68, 1.0, .16), Q(1.13, .98, .16), Q(1.13, .98, TW - .16), Q(.68, 1.0, TW - .16)], '#6F8146');
    c.strokeStyle = 'rgba(20,25,10,.6)'; c.lineWidth = 1.5; c.beginPath(); for (let x = .75; x < 1.1; x += .06) { const a = Q(x, .99, .25), b2 = Q(x, .99, TW - .25); c.moveTo(a.x, a.y); c.lineTo(b2.x, b2.y); } c.stroke();
    if (o.passengers) o.passengers(c, Q);
    truckBack(c, Object.assign({ wheelsOnly: true }, tn)); truckFront(c, tn);
    return { Q, pn, pf };
  }
  function truckBox(c, Q) { const pts = []; for (const x of [-1.15, 1.25]) for (const y of [0, 1.5]) for (const z of [0, TW]) pts.push(Q(x, y, z));
    bx(c, 'truck', min(...pts.map(p => p.x)), min(...pts.map(p => p.y)), max(...pts.map(p => p.x)), max(...pts.map(p => p.y))); }

  // ======================================================================================================================
  // SHOTS, SHAKE, CAMERA HELPERS
  // ======================================================================================================================
  const burst = (t0, n, dt = .085) => Array.from({ length: n }, (_, j) => t0 + j * dt);
  const flashAt = (shots, s) => { let f = 0; for (const t of shots) { const a = s - t; if (a >= 0 && a < .06) f = max(f, 1 - a / .06); } return f; };
  const recAt = (shots, s) => { let f = 0; for (const t of shots) { const a = s - t; if (a >= 0 && a < .08) f = max(f, .1 * (1 - a / .08)); } return f; };
  const shake = (beats, s, amp = 16, d = .13) => { let x = 0, y = 0; for (const t of beats) { const a = s - t; if (a < 0 || a > .5) continue; const e = amp * exp(-a / d); x += e * sin(a * 95 + t * 7); y += e * cos(a * 77 + t * 3); } return [x, y]; };
  const punch = (dh, a) => dh < 0 ? 0 : a * (dh < .04 ? dh / .04 : exp(-(dh - .04) * 9));

  // ======================================================================================================================
  // SCENE 0 — HOOK (0 – b4): the field, ~120 emus pecking; Australia already firing the Lewis; emus scatter in small groups
  // ======================================================================================================================
  const FLOCK = [];
  // near groups run AT the camera and break out sideways in small groups; a far band runs sideways
  for (let g = 0; g < 30; g++) {
    const far = g >= 16, Zg = far ? 11 + 10 * H1(g * 3.1 + 1) : 3.0 + 4.0 * H1(g * 3.1 + 1), Xg = (H1(g * 7.7 + 2) - .5) * Zg * (far ? 1.2 : .42) + .45;
    const n = 3 + Math.floor(H1(g * 5.3) * 3), ts = far ? .3 + .6 * H1(g * 2.2 + 4) : -.4 + 1.7 * H1(g * 2.2 + 4);
    const side = Xg > .7 ? 1 : Xg < .1 ? -1 : (H1(g * 3.9) > .5 ? 1 : -1), a = far ? .05 : .95 + .3 * H1(g * 9.1), sp = far ? 3.2 + .9 * H1(g * 4.4) : 1.7 + .7 * H1(g * 4.4);
    for (let m = 0; m < n; m++) { const da = (H1(g + m * 7) - .5) * .3;
      FLOCK.push({ g, X: Xg + (H1(g * 13 + m) - .5) * .9, Z: Zg + (H1(g * 17 + m * 3) - .5) * .8, ts: ts + .07 * m * H1(m + g), vx: side * cos(a + da), vz: -sin(a + da), sp: sp * (.9 + .2 * H1(m * 3 + g)),
        Zmin: 1.65 + .6 * H1(g * 5 + m), seed: g * 10 + m, ph0: H1(g * 31 + m) * 6, peckK: H1(g * 41 + m) }); }
  }
  const AU0 = { X: -.2, Z: 1.1 }, V0 = { x: 0, f: 900, hor: 330, ch: 1.7 }, D0 = [[-9, .3, .5, 1.95], [-9, 9, .5, 1.5], [-30, -6.5, 2, 60], [7.5, 30, 3, 60]];
  const SH0 = [].concat(...[0, 1, 2, 3].map(k => burst(b(k), 4)));
  function flockAt(e, s) {
    const tau = s - e.ts;
    if (tau < 0) { const pk = e.peckK > .35 ? max(0, sin(s * 6.5 + e.ph0)) ** 2 : 0; return { X: e.X, Z: e.Z, gait: 'stand', peck: pk * .9, ph: 0, dir: H1(e.seed) > .5 ? 1 : -1, beak: 0 }; }
    const d = e.sp * max(0, tau - .18 * (1 - exp(-tau / .18))), zr = e.Z + e.vz * d, over = max(0, e.Zmin - zr);
    return { X: e.X + e.vx * d + Math.sign(e.vx) * over * .6, Z: max(e.Zmin, zr), gait: 'run', peck: 0, ph: e.ph0 + d / .5 * PI, dir: e.vx >= 0 ? 1 : -1, beak: H1(e.seed * 3) > .4 ? .75 : .2, wing: .5 + .5 * sin(d * 9 + e.seed) };
  }
  function scene0(c, s, T, V) {
    const items = [];
    const au = P(V, AU0.X, AU0.Z), r = .3 * au.k, tk = flashAt(SH0, s);
    const g = { x: au.x + .3 * r, y: au.y - r + .72 * r, a: -.3 + .02 * sin(s * 40) * (tk > 0), u: .82 * r, rec: recAt(SH0, s), flash: tk, pan: s * 9, bipod: 0 };
    const eats = [];
    for (const e of FLOCK) { const q = flockAt(e, s); const p = P(V, q.X, q.Z); if (p.x < -500 || p.x > 1580) continue;
      if (q.peck > .3) eats.push([q.X + .55 * q.dir * .75, q.Z]);
      items.push({ z: q.Z, d: cc => emu(cc, { x: p.x, y: p.y, u: 1.25 * p.k, dir: q.dir, gait: q.gait, ph: q.ph, peck: q.peck, beak: q.beak, wing: q.wing, seed: e.seed }) }); }
    tuftItems(V, T, D0, items, (X, Z) => { for (const [ex, ez] of eats) if (abs(X - ex) < .35 && abs(Z - ez) < .3) return .45 + .5 * fr(s * .7 + X); return 0; });
    items.push({ z: AU0.Z, d: cc => {
      auBall(cc, { x: au.x, y: au.y, r, t: T, mouth: SH0.some(t2 => s >= t2 && s - t2 < .1) ? 'grinT' : 'smugP', brow: 'angry', look: [1, -.4], jit: [tk * 3, 0], rot: -.02 * tk });
      armedAU(cc, { x: au.x, y: au.y, r }, g);
    } });
    return { items, after: cc => {
      const M = GP(g, 1.42, 0);
      tracers(cc, SH0, s, M, i => { const R0 = FLOCK.filter(e => e.g < 16 && e.X > .6), e = R0[(i * 7) % R0.length], q = flockAt(e, SH0[i] + .1), p = P(V, max(.4, q.X - .6 * q.dir), q.Z + .4); return p; }, 1.8);
      casings(cc, SH0, s, g, au.y + 4, 'h', S0(1));
    } };
  }
  // ======================================================================================================================
  // SCENE 1 — JAM (b4 – b10): «click», a thread of smoke; BRAKING — the main emu runs in front of the lens and freezes,
  // stares at the camera through the track's pause (slow push-in); music back on b7 = PUNCH +8 % + the cuckoo nod, it runs off;
  // Australia shakes the gun.
  // ======================================================================================================================
  const V1 = { x: 0, f: 900, hor: 420, ch: 1.6 }, AU1 = { X: -.5, Z: 1.25 }, D1 = [[-9, .1, .3, 1.9], [-30, -6, 2, 60]];
  const J_IN = .62, J_HIT = b(3), J_CU = .62, J_OFF = J_HIT + .62;   // emu arrives by the pause; the music returns at local b3 (= video b7)
  const jSpeed = s => s < J_IN ? lerp(1, .03, ease.o(s / J_IN)) : s < J_HIT ? .03 : 1;
  const jWarp = s => { let w = 0; const n = 40, h = s / n; for (let i = 0; i < n; i++) w += jSpeed((i + .5) * h) * h; return w; };
  const BG1 = Array.from({ length: 12 }, (_, i) => ({ X: -5 + 10 * H1(i * 3.3), Z: 4 + 8 * H1(i * 5.9), sp: 2.6 + 1.2 * H1(i), dir: H1(i * 7) > .5 ? 1 : -1, seed: 500 + i, ph0: H1(i * 9) * 6 }));
  function mainEmu1(s) {   // the main emu: X / Z, run phase, head state
    const X0 = 2.3, X1 = .36, Z = 1.16;
    if (s < J_IN) { const q = ease.o(s / J_IN); const X = lerp(X0, X1, q); return { X, Z, gait: 'run', ph: (X0 - X) / .5 * PI, camK: sm(s, .35, J_IN), dir: -1, beak: .1 }; }
    if (s < J_HIT) return { X: X1, Z, gait: 'stand', ph: 0, camK: 1, dir: -1, lid: .25 + .1 * sm(s, 1.2, 1.7), beak: 0 };
    const u = s - J_HIT;
    if (u < J_CU) { const env = sin(PI * u / J_CU); return { X: X1, Z, gait: 'stand', camK: 1, dir: -1, tilt: .5 * sin(u / J_CU * TAU * 1.5) * env, bobX: .05 * sin(u / J_CU * TAU * 3) * env, beak: .8 * abs(sin(u / J_CU * TAU * 1.5)), lid: 0 }; }
    const v = u - J_CU, d = 4.5 * v * v / (v + .25);
    return { X: X1 + d, Z, gait: 'run', ph: d / .5 * PI, camK: 1 - sm(v, 0, .25), dir: 1, beak: .3 };
  }
  function scene1(c, s, T, V) {
    const items = [], w = jWarp(s);
    const au = P(V, AU1.X, AU1.Z), r = .3 * au.k;
    const shaking = s > J_HIT + .15 ? sm(s, J_HIT + .15, J_HIT + .35) : 0, shk = shaking * sin(s * 52);
    const g = { x: au.x + .3 * r + shk * .06 * r, y: au.y - r + .72 * r + shaking * .04 * r * cos(s * 47), a: -.22 + shk * .16, u: .82 * r, rec: 0, flash: 0, pan: shk * .3, cock: s < .12 ? -.12 * sin(s / .12 * PI) : shaking * .06 * sin(s * 60) };
    for (const e of BG1) { const X = e.X + e.dir * e.sp * w, p = P(V, X, e.Z); items.push({ z: e.Z, d: cc => emu(cc, { x: p.x, y: p.y, u: 1.25 * p.k, dir: e.dir, gait: 'run', ph: e.ph0 + e.sp * w / .5 * PI, seed: e.seed, beak: .3 }) }); }
    tuftItems(V, T, D1, items);
    const me = mainEmu1(s), mp = P(V, me.X, me.Z);
    items.push({ z: me.Z, d: cc => { const E = { x: mp.x, y: mp.y, u: 1.25 * 1.15 * mp.k, dir: me.dir, gait: me.gait, ph: me.ph, camK: me.camK, tilt: me.tilt, bobX: me.bobX, beak: me.beak, lid: me.lid, crest: 1, seed: 77, hs: 1.55,
      head: me.gait === 'stand' ? [.22, -1.02] : null };
      emu(cc, E); regEmu(cc, E, mp); } });
    items.push({ z: AU1.Z, d: cc => {
      const face = s < .1 ? ['grinT', 'angry', [1, -.3], 0] : s < .45 ? ['ohP', 'up', [1, .5], 1] : s < J_HIT ? ['flatP', 'up', [1, .5], 1] : ['pressP', 'angry', [.6, .3], 0];
      auBall(cc, { x: au.x, y: au.y, r, t: T, mouth: face[0], brow: face[1], look: face[2], wide: face[3], jit: [shk * 3, 0], rot: shk * .03 });
      armedAU(cc, { x: au.x, y: au.y, r }, g);
      if (s < .14) { const R0 = GP(g, -.08, -.02); cc.save(); cc.strokeStyle = '#FFFFFF'; cc.lineWidth = 4; cc.lineCap = 'round'; cc.beginPath();
        for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * .5, q = s / .14; cc.moveTo(R0[0] + cos(a) * .18 * r, R0[1] + sin(a) * .18 * r); cc.lineTo(R0[0] + cos(a) * (.22 + .2 * q) * r, R0[1] + sin(a) * (.22 + .2 * q) * r); } cc.stroke(); cc.restore(); }
      const M = GP(g, 1.42, 0); smoke(cc, M[0], M[1], s, .35 * au.k, sm(s, .05, .3) * (1 + shaking));
      if (s > .3) bx(cc, 'smoke', M[0] - .1 * au.k, M[1] - .5 * au.k, M[0] + .15 * au.k, M[1]);
    } });
    return { items, me, mp };
  }
  // the main emu as a «ball» for the timeline (face sheet + stop-list faces): centre = its head
  function regEmu(c, E, p) {
    if (!window.TL) return; const u = E.u, hd = E.head || [.31, -1.0];
    c.save(); c.translate(p.x, p.y); c.scale(E.dir * u, u); c.translate(hd[0] + (E.bobX || 0), hd[1]); c.scale(E.dir * (E.hs || 1), E.hs || 1);
    TL.ball(c, { id: 'EMU', r: .085, face: true, key: [p.x, p.y, E.camK || 0, E.tilt || 0, E.beak || 0, E.lid || 0].map(v => (+v).toFixed(3)).join(','), mouth: (E.beak || 0) > .3 ? 'beakOpen' : 'beak', eyes: ((E.camK || 0) > .5 ? 'cam' : 'side') + ((E.lid || 0) > .2 ? '|lid' : '') });
    c.restore();
  }

  // ======================================================================================================================
  // SCENE 2 — TRUCK CHASE (b10 – b17): Australia on the bed firing, the truck bouncing on red earth; the camera pans with it;
  // every bullet misses; the emus OVERTAKE the truck; one runs alongside and waves a wing at the camera.
  // ======================================================================================================================
  const VT = 2.0, TZ = 3.0, D2 = [[-200, 200, 2.7, 4.4, [3.05, 3.6]], [-200, 200, 6.5, 7.2]];
  const truckX = s => VT * s;
  const camX2 = s => truckX(s) + lerp(-.22, -.3, sm(s, 0, b(7)));
  // [Z, X relative to the truck at 0, speed]: a band behind the truck + emus running in the foreground (bottom third)
  const TE = [[4.9, -2.6, 3.3], [5.4, -1.6, 3.55], [6.1, -4.4, 3.9], [4.6, -.4, 3.0], [7.4, -5.2, 4.2], [8.6, -1.2, 3.4], [6.6, 1.0, 3.1], [10, -6, 4.4], [9.2, -3.5, 3.8], [5.8, -6.8, 4.6],
    [2.15, -2.0, 3.5], [2.4, -3.7, 3.3], [2.25, -5.8, 4.0], [2.5, -1.1, 2.9], [2.2, -8.2, 4.3]];
  const SH2 = [].concat(...[1, 2, 3, 4, 5, 6].map(k => burst(b(k), 3, .1)));
  const WV = { Z: 2.05 }, wvRel = s => s < 1.25 ? lerp(-2.8, .3, ease.o(seg(s, 0, 1.25))) : s < 2.95 ? .3 + .05 * sin(s * 3) : .3 + 2.0 * (s - 2.95) ** 2 / ((s - 2.95) + .3);
  // emu targets of the chase: burst k aims at an emu that is LEFT of the truck's rear (behind / beside it, foreground first)
  const emuAt2 = (j, t) => { const [Z, rel0, sp] = TE[j], X = truckX(t) + rel0 + (sp - VT) * t; return { X, Z }; };
  function tgt2(k, t) {
    const V = { x: camX2(t), f: 900, hor: 360, ch: 3.0 }, rear = P(V, truckX(t) - 1.25, TZ).x;
    const c = []; TE.forEach((e, j) => { const q = emuAt2(j, t), p = P(V, q.X + .25, q.Z, .55); if (p.x > 60 && p.x < rear - 40) c.push({ p, fg: j >= 10 }); });
    const fg = c.filter(o => o.fg), pool = fg.length ? fg : c;
    if (!pool.length) return P(V, truckX(t) - 2.2, TZ - .8);
    return pool[k % pool.length].p;
  }
  // the gun follows the target of the coming burst (eases between bursts)
  function aim2(s) {
    const B = [1, 2, 3, 4, 5, 6].map(k => b(k)); let k = B.findIndex(t => t > s - .35); if (k < 0) k = B.length - 1;
    const cur = tgt2(k, s), prev = k > 0 ? tgt2(k - 1, s) : cur, q = k > 0 ? ease.io(seg(s, B[k - 1] + .3, B[k] - .05)) : 1;
    return { x: lerp(prev.x, cur.x, q), y: lerp(prev.y, cur.y, q) };
  }
  function scene2(c, s, T, V) {
    const items = [], X = truckX(s);
    const bump = .045 * abs(sin(X * 2.9)) + .02 * abs(sin(X * 7.1 + 1)), ang = -X / .3;
    TE.forEach(([Z, rel0, sp], j) => { const Xe = X + rel0 + (sp - VT) * s, p = P(V, Xe, Z); if (p.x < -450 || p.x > 1550) return;
      items.push({ z: Z, d: cc => emu(cc, { x: p.x, y: p.y, u: 1.25 * p.k, dir: 1, gait: 'run', ph: Xe / .5 * PI * .9, seed: 40 + j * 7, beak: .4, wing: .4 + .4 * sin(s * 9 + Z) }) }); });
    tuftItems(V, T, D2, items);
    // the waving emu, big, in front: slows beside the truck, straightens its neck, looks at the camera and flaps a wing
    const wx = X + wvRel(s), wp = P(V, wx, WV.Z), wave = s > 1.25 && s < 2.95 ? sm(s, 1.25, 1.45) * (1 - sm(s, 2.75, 2.95)) : 0, wu = 1.25 * 1.15 * wp.k;
    items.push({ z: WV.Z, d: cc => {
      emu(cc, { x: wp.x, y: wp.y, u: wu, dir: 1, gait: 'run', ph: wx / .5 * PI * .9, seed: 900, camK: wave, head: [lerp(.4, .06, wave), lerp(-.94, -1.04, wave)], wing: wave > 0 ? .5 + .5 * sin(s * 11) : .2, wingS: 1 + 1.3 * wave, beak: wave * .5 * abs(sin(s * 6)), lid: .1, hs: 1.6 });
      if (wave > 0) { bx(cc, 'wave_emu', wp.x - .36 * wu, wp.y - .84 * wu, wp.x + .32 * wu, wp.y - .4 * wu); ob(cc, 'wing', wp.x + .07 * wu, wp.y - .75 * wu, .15 * wu); }
    } });
    items.push({ z: TZ + .5, d: cc => {
      const lose = sm(s, 2.4, 3.0); let g = null;
      const R = truck3(cc, V, { X, Z: TZ, dir: 1, bounce: bump, ang, passengers: (c2, Q) => {
        const bp = Q(-.95, .64, TW * .2), r = .38 * bp.k, air = .06 * bp.k * abs(sin(X * 2.9 + .6)), gx = bp.x - .3 * r, gy = bp.y - air - r + .72 * r;
        // aim backwards over the near rear corner at the emus running beside/behind the truck (never forward through the cab)
        const tp = aim2(s), aa = Math.atan2(tp.y - gy, tp.x - gx);
        g = { x: gx, y: gy, a: aa, flip: -1, u: .82 * r, rec: recAt(SH2, s), flash: flashAt(SH2, s), pan: s * 6 };
        auBall(c2, { x: bp.x, y: bp.y, r, t: T, air, mouth: lose > .5 ? (s < 2.85 ? 'yellT' : 'flatP') : SH2.some(t2 => s >= t2 && s - t2 < .1) ? 'grinT' : 'pressP', brow: 'angry', look: [-1, .3 + lose * .2], rot: -.03 * sin(X * 2.9) });
        armedAU(c2, { x: bp.x, y: bp.y, r, air }, g);
        casings(c2, SH2, s, g, bp.y + 6, null, 99);
      } });
      truckDust(cc, { x: R.pn.x, y: R.pn.y, k: R.pn.k, dir: 1 }, s, VT * R.pn.k * .8);
      truckBox(cc, R.Q);
      const M = GP(g, 1.42, 0);
      tracers(cc, SH2, s, M, i => tgt2(Math.floor(i / 3), SH2[i] + .1), 1.4);
    } });
    return { items };
  }

  // ======================================================================================================================
  // SCENE 3 — COUNTERS (b17 – b23): AMMO 10 000 → 140 runs down, EMUS 20 000 barely moves; on b21 the FLASH-GLITCH, the EMUS
  // number breaks and «puffs» back as 19 014; Australia in shock; DARKENING until the cut.
  // ======================================================================================================================
  const V3 = { x: 0, f: 900, hor: 660, ch: 1.5 }, AU3 = { X: -.12, Z: 1.2 }, D3 = [[-9, .55, .5, 1.75], [-30, -5, 2, 60]];
  const C_HIT = b(4), SH3 = [].concat(...[0, 1, 2, 3].map(k => burst(b(k), 5, .09)));
  const PK3 = Array.from({ length: 14 }, (_, i) => ({ X: -3.5 + 7.5 * H1(i * 4.1 + 2), Z: 3.2 + 6 * H1(i * 6.7 + 1), dir: H1(i * 2.9) > .5 ? 1 : -1, seed: 700 + i, ph: H1(i * 8) * 6 }));
  const ME3 = { X: 1.0, Z: 2.7 };
  const fmt = n => { const s2 = String(Math.max(0, Math.round(n))); return s2.length > 3 ? s2.slice(0, -3) + ' ' + s2.slice(-3) : s2; };
  function scene3(c, s, T, V) {
    const items = [], au = P(V, AU3.X, AU3.Z), r = .3 * au.k; au.y += 2.5 * sin(s * 9.5);   // breathing: never still 3 frames (stop-list p.5)
    const shock = s >= C_HIT, tk = flashAt(SH3, s);
    const g = { x: au.x + .3 * r, y: au.y - r + .72 * r, a: -.34 + (shock ? .25 * sm(s, C_HIT, C_HIT + .3) : 0), u: .82 * r, rec: recAt(SH3, s), flash: tk, pan: s * 8 };
    const eats = [];
    for (const e of PK3) { const p = P(V, e.X, e.Z), pk = max(0, sin(s * 5.5 + e.ph)) ** 2, hop = SH3.some(t2 => s - t2 > .1 && s - t2 < .35 && ((t2 * 37 + e.seed) % 5) < 1) ? .08 : 0;
      eats.push([e.X + .4 * e.dir, e.Z]);
      items.push({ z: e.Z, d: cc => emu(cc, { x: p.x, y: p.y - hop * p.k, u: 1.25 * p.k, dir: e.dir, gait: 'stand', peck: pk * .95, seed: e.seed }) }); }
    const mp = P(V, ME3.X, ME3.Z), look = shock ? sm(s, C_HIT + .15, C_HIT + .5) : 0;
    items.push({ z: ME3.Z, d: cc => { const E = { x: mp.x, y: mp.y, u: 1.25 * 1.15 * mp.k, dir: -1, gait: 'stand', peck: (1 - look) * max(0, sin(s * 4.6)) ** 2 * .95, camK: look, lid: .35 * look, crest: 1, seed: 77, hs: 1.55, head: look > 0 ? [.25, -1.0] : null }; emu(cc, E); regEmu(cc, E, mp); } });
    tuftItems(V, T, D3, items, (X, Z) => { for (const [ex, ez] of eats) if (abs(X - ex) < .4 && abs(Z - ez) < .35) return min(1, s / 3); return 0; });
    items.push({ z: AU3.Z, d: cc => {
      auBall(cc, { x: au.x, y: au.y, r, t: T, mouth: shock ? (s < C_HIT + .45 ? 'gaspP' : 'flatP') : SH3.some(t2 => s >= t2 && s - t2 < .1) ? (s > b(2) ? 'yellT' : 'grinT') : 'smugP', brow: shock ? 'up' : 'angry', wide: shock ? 1 : 0, look: shock ? [0, -.2] : [1, -.6], jit: [tk * 2, 0], air: shock ? .12 * r * sin(PI * seg(s, C_HIT, C_HIT + .35)) : 0 });
      armedAU(cc, { x: au.x, y: au.y, r, air: shock ? .12 * r * sin(PI * seg(s, C_HIT, C_HIT + .35)) : 0 }, g);
    } });
    return { items, after: cc => {
      const M = GP(g, 1.42, 0);
      tracers(cc, SH3, s, M, i => { const e = PK3[(i * 5 + 2) % PK3.length]; return P(V, e.X + .6 * (H1(i) - .5) - .3, e.Z + .25); });
      casings(cc, SH3, s, g, au.y + 4, 'c', C_HIT + .9);
    } };
  }
  // the counters (over the picture, after the darkening): label + number per row; the EMUS number breaks on the hit
  function counters(c, s) {
    const nShots = SH3.filter(t2 => t2 <= s).length, fShot = min(1, nShots / SH3.length), ammo = s >= C_HIT - .02 ? 140 : 10000 - 9860 * fShot * .985;
    const emus0 = 20000 - 400 * ease.io(seg(s, 0, C_HIT)), emus = s >= C_HIT ? 19014 : emus0;
    const red = seg(10000 - ammo, 6000, 9860);
    const row = (lab, y, num, col, scale = 1, alpha = 1) => {
      ART.txt(c, lab, 340, y - 6, { size: 58, align: 'right', fill: '#FFD23F' });
      c.save(); c.globalAlpha *= alpha; ART.txt(c, num, 370, y, { size: 108, align: 'left', fill: col, scale }); c.restore();
    };
    row('AMMO', 300, fmt(ammo), mixC('#FFFFFF', '#FF4A3D', red), 1 + .08 * pulse(s - (SH3.filter(t2 => t2 <= s).pop() ?? -9), .02, .08));
    // EMUS: before the hit the plain number; after: the old string in flying halves + the new number puffing up
    if (s < C_HIT) row('EMUS', 450, fmt(emus), '#FFFFFF');
    else {
      ART.txt(c, 'EMUS', 340, 444, { size: 58, align: 'right', fill: '#FFD23F' });
      const a = s - C_HIT, old = fmt(20000 - 400), q = a / .3;
      if (q < 1) { c.save(); c.font = '900 108px "Arial Black", Arial, sans-serif'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
        let x = 370; for (let i = 0; i < old.length; i++) { const ch = old[i], w2 = c.measureText(ch).width; if (ch !== ' ') for (const half of [0, 1]) {
          const vx = (i < old.length / 2 ? -1 : 1) * (650 + 450 * H1(i * 7 + half)), vy = (half ? 350 : 60) + 200 * H1(i * 3 + half), rot = (H1(i * 5 + half) - .5) * 9;
          c.save(); c.globalAlpha = 1 - q * q; c.translate(x + w2 / 2 + vx * (a + .07), 450 + (half ? 30 : -10) + vy * a + 1600 * a * a); c.rotate(rot * a);
          c.beginPath(); c.rect(-w2, half ? -32 : -120, w2 * 2, half ? 80 : 88); c.clip();
          c.lineWidth = 21.6; c.strokeStyle = INK; c.strokeText(ch, -w2 / 2, 29); c.fillStyle = '#FFFFFF'; c.fillText(ch, -w2 / 2, 29); c.restore(); }
          x += w2; }
        c.restore(); }
      const sc = 1 + .22 * exp(-a / .07) * cos(a * 30) * (a < .35);
      if (sc > .02) { c.save(); c.globalAlpha = min(1, .55 + a / .08); ART.txt(c, fmt(19014), 370, 450, { size: 108, align: 'left', fill: '#FFFFFF', scale: sc }); c.restore(); }
    }
  }

  // ======================================================================================================================
  // SCENE 4 — FINALE (b23 – b30), sunset: Australia trudges off with a little white flag; the main emu plucks her slouch hat and
  // puts it on; a second emu hops onto the truck bed behind the Lewis; the main emu runs to the cab; ZOOM-OUT STEP ×0.8 on b27;
  // the truck drives off into the sunset, the gunner fires a happy burst (→ loop into the hook's shooting).
  // ======================================================================================================================
  const V4 = { x: 0, f: 900, hor: 560, ch: 1.6 }, D4 = [[-9, 1.1, .5, 2.15], [-200, 200, 2.15, 4.7, [2.7, 3.2]]];
  const F_GRAB = .35, F_LIFT = .75, F_LAND = 1.3, F_RUN = 1.6, F_IN = 2.15, F_GO = 2.15, F_ZOOM = b(6) - .05;
  const SH4 = [].concat(burst(3.72, 3, .09), burst(4.0, 3, .09));
  const AUW = s => ({ X: -.2 - .025 * s, Z: 1.42 });
  // the truck waits (cab towards −X), then passes close in front of the camera and swings away into the sunset (left)
  const TRK4 = s => { if (s < F_GO) return { X: 1.75, Z: 3.6 };
    const P1 = [1.75, 3.6], P2 = [.12, 3.0], P3 = [-.1, 3.05], P4 = [-1.7, 7.6];
    if (s < F_GO + .7) { const q = ease.io(seg(s, F_GO, F_GO + .7)); return { X: lerp(P1[0], P2[0], q), Z: lerp(P1[1], P2[1], q) }; }
    if (s < 3.4) { const q = seg(s, F_GO + .7, 3.4); return { X: lerp(P2[0], P3[0], q), Z: lerp(P2[1], P3[1], q) }; }
    const q = seg(s, 3.4, END - S0(4)), qe = q * q * (1.6 - .6 * q); return { X: lerp(P3[0], P4[0], qe), Z: lerp(P3[1], P4[1], qe) }; };
  function mainEmu4(s) {
    const X0 = .24, Z0 = 1.72;
    if (s < F_RUN) {
      const reach = sm(s, F_GRAB - .2, F_GRAB) * (1 - sm(s, F_LIFT, F_LIFT + .25));
      return { X: X0, Z: Z0, gait: 'stand', dir: -1, head: [lerp(.31, .4, reach), lerp(-1.0, -.6, reach)], camK: s > F_LAND ? sm(s, F_LAND + .02, F_LAND + .2) : 0, lid: s > F_LAND ? .35 : 0, beak: reach > .5 ? .25 : 0 };
    }
    const q = seg(s, F_RUN, F_IN);
    return { X: lerp(X0, 1.4, ease.io(q)), Z: lerp(Z0, 3.4, ease.io(q)), gait: q < 1 ? 'run' : 'gone', dir: 1, ph: (s - F_RUN) * 14, camK: 0 };
  }
  function scene4(c, s, T, V) {
    const items = [], tr = TRK4(s), drive = s > F_GO ? s - F_GO : 0;
    const me = mainEmu4(s), inCab = s >= F_IN, hopT = seg(s, .75, 1.35);
    tuftItems(V, T, D4, items);
    let tsx = P(V, tr.X, tr.Z).x;
    items.push({ z: tr.Z + .5, d: cc => {
      let tb = null;
      const R = truck3(cc, V, { X: tr.X, Z: tr.Z, dir: -1, bounce: drive > 0 ? .03 * abs(sin(drive * 9)) : 0, ang: drive * drive * 6,
        cabDraw: inCab ? c3 => { c3.save(); c3.translate(.42, -1.32); emuHeadOnly(c3, { u: 2.0, head: [.02, .1], camK: 1, crest: 1, seed: 77, hs: 1.4, hat: { up: 1 }, lid: .3 }); c3.restore(); } : null,
        passengers: (c2, Q) => {
          const bp = Q(-.35, .64, TW * .5), k = bp.k, gr = P(V, tr.X + 1.5, tr.Z - .3);
          const gx = lerp(gr.x, bp.x, ease.io(hopT)), gy = lerp(gr.y, bp.y, ease.io(hopT)) - .9 * k * sin(PI * hopT);
          const mount = Q(-.8, .64, TW * .5), fl = flashAt(SH4, s);
          const gg = { x: mount.x - .25 * k, y: mount.y - .5 * k, a: -.6, u: .3 * k, rec: recAt(SH4, s), flash: fl, pan: s * 5, bipod: 1 };
          emu(c2, { x: gx, y: gy, u: 1.25 * k, dir: 1, gait: hopT > 0 && hopT < 1 ? 'run' : 'stand', ph: hopT * 6, sit: ease.io(seg(s, 1.3, 1.6)), seed: 300, head: hopT >= 1 ? [.3, -.82] : null, beak: fl > 0 ? .7 : 0, wing: .4 + (fl > 0 ? .3 : 0) });
          lewis(c2, gg); tb = [gx, gy, k];
        } });
      if (drive > 0) truckDust(cc, { x: R.pn.x, y: R.pn.y, k: R.pn.k, dir: -1 }, s, 300);
      truckBox(cc, R.Q);
      if (tb && s > F_IN && s < 3.6) bx(cc, 'gunner', tb[0] - .25 * tb[2], tb[1] - 1.0 * tb[2], tb[0] + .45 * tb[2], tb[1]);
    } });
    // Australia trudging left with the white flag; from the moment the truck moves she watches it go
    const aw = AUW(s), ap = P(V, aw.X, aw.Z), r = .3 * ap.k, step = abs(sin(s * 5.2)), hatOn = s < F_GRAB + .02;
    items.push({ z: aw.Z, d: cc => {
      const by = ap.y - .03 * r * step, watch = sm(s, F_GO - .2, F_GO + .2), lx = cl((tsx - ap.x) / 350, -1, 1);
      const surprised = s > F_LIFT && s < F_LIFT + .4;
      auBall(cc, { x: ap.x, y: by, r, t: T, mouth: surprised ? 'ohP' : 'wavyP', brow: 'worried', browK: 1.2, look: watch > .5 ? [lx, -.1] : surprised ? [.7, -.6] : [-.5, .6], lid: watch > .5 ? .2 : s > F_LAND ? .35 : .15, hat: hatOn, rot: -.08 + .03 * sin(s * 5.2), sy: .97, sx: 1.02 });
      const hx = ap.x + .78 * r, hy = by - .95 * r, top = [hx + .3 * r, hy - 1.3 * r];
      FUF.glove(cc, ap.x + .7 * r, by - r + .1 * r, hx, hy, .3 * r, .6, 'fist', { sleeve: '#8E7E50' });
      cc.save(); cc.strokeStyle = INK; cc.lineWidth = .075 * r; cc.lineCap = 'round'; cc.beginPath(); cc.moveTo(hx + .08 * r, hy + .2 * r); cc.lineTo(top[0], top[1]); cc.stroke(); cc.strokeStyle = '#8A5A2B'; cc.lineWidth = .045 * r; cc.stroke();
      cc.lineWidth = .03 * r; cc.strokeStyle = INK; cc.fillStyle = '#FBFAF4'; cc.beginPath(); cc.moveTo(top[0], top[1]);
      const fw = .75 * r, fh = .48 * r; for (let i = 0; i <= 8; i++) { const q = i / 8; cc.lineTo(top[0] + fw * q, top[1] + .02 * r + sin(q * 5 - s * 9) * .05 * r * q); }
      for (let i = 8; i >= 0; i--) { const q = i / 8; cc.lineTo(top[0] + fw * q, top[1] + fh + sin(q * 5 - s * 9 + .6) * .05 * r * q); }
      cc.closePath(); cc.fill(); cc.stroke(); cc.restore();
      bx(cc, 'white_flag', top[0] - .05 * r, top[1] - .05 * r, top[0] + fw, top[1] + fh + .1 * r);
      ob(cc, 'white_flag', top[0] + fw / 2, top[1] + fh / 2, .4 * r);
    } });
    // the main emu + the hat (on AU → in the beak → flying → sitting on the emu's head)
    if (me.gait !== 'gone') { const mp = P(V, me.X, me.Z);
      items.push({ z: me.Z, d: cc => {
        const u = 1.25 * 1.15 * mp.k, onHead = s >= F_LAND;
        const E = { x: mp.x, y: mp.y, u, dir: me.dir, gait: me.gait, ph: me.ph, head: me.head || null, camK: me.camK, lid: me.lid, beak: me.beak, crest: 1, seed: 77, hs: 1.55, hat: onHead ? { up: 1, rot: -.12 * (1 - sm(s, F_LAND, F_LAND + .2)) } : null };
        emu(cc, E); if (s < F_RUN) regEmu(cc, E, mp);
        if (onHead && s < F_RUN) { const hd = E.head || [.31, -1]; bx(cc, 'hat', mp.x + me.dir * (hd[0] - .12) * u, mp.y + (hd[1] - .17) * u, mp.x + me.dir * (hd[0] + .12) * u, mp.y + (hd[1] - .01) * u); }
      } }); }
    if (s >= F_GRAB && s < F_LAND) items.push({ z: 1.0, d: cc => {
      const mp = P(V, me.X, me.Z), u = 1.25 * 1.15 * mp.k;
      const hd = me.head, B = [mp.x - (hd[0] + .1 * 1.55) * u, mp.y + hd[1] * u], start = [ap.x, ap.y - 2 * r - .2 * r], end = [mp.x - .31 * u, mp.y - 1.0 * u];
      let x, y, rot, sc2;
      if (s < F_LIFT) { const q = sm(s, F_GRAB, F_LIFT); sc2 = lerp(r, .6 * r, q); x = lerp(start[0], B[0] + .45 * sc2, q); y = lerp(start[1], B[1] + .05 * u, q); rot = -.3 * q; }
      else { const q = seg(s, F_LIFT, F_LAND), qe = ease.io(q); sc2 = lerp(.6 * r, .075 * 1.55 * u, qe); x = lerp(B[0] + .27 * r, end[0], qe); y = lerp(B[1], end[1], qe) - .2 * u * sin(PI * q); rot = -.3 + TAU * qe; }
      cc.save(); cc.translate(x, y + .8 * sc2); cc.rotate(rot); hat(cc, sc2); cc.restore();
      bx(cc, 'hat', x - 1.1 * sc2, y - .7 * sc2, x + 1.1 * sc2, y + .9 * sc2); ob(cc, 'hat', x, y, 1.1 * sc2);
    } });
    return { items };
  }
  // the head of the main emu alone (in the cab window), local units: u px per unit
  function emuHeadOnly(c, E) { c.save(); c.scale(E.u, E.u); c.translate(E.head[0], E.head[1]); c.scale(E.hs, E.hs);
    c.strokeStyle = INK; c.lineWidth = .085; c.beginPath(); c.moveTo(-.05, .5); c.quadraticCurveTo(-.02, .2, 0, 0); c.stroke(); c.strokeStyle = EC.neck; c.lineWidth = .06; c.stroke();
    emuHeadFront(c, E); c.translate(0, .016); hat(c, .075, E.hat); c.restore(); }

  // ======================================================================================================================
  // CAMERA per scene: zoom (around a focus) + shake
  // ======================================================================================================================
  function cam(i, s, ctx) {
    if (i === 0) { const sh = shake([0, 1, 2, 3].map(b), s, 18); return { z: 1 + .035 * sm(s, 0, b(4)), fx: 400, fy: 1100, sh }; }
    if (i === 1) { const push = .06 * sm(s, J_IN, J_HIT) * (1 - sm(s, J_OFF, J_OFF + .5)), pz = punch(s - J_HIT, .08), mp = ctx.mp;
      const hx = mp.x - .3 * 1.4 * mp.k, hy = mp.y - 1.25 * 1.15 * mp.k;
      return { z: 1 + push + pz, fx: lerp(540, hx, .9), fy: lerp(960, hy, .9), sh: shake(s > J_HIT + .15 ? [J_HIT + .15, J_HIT + .5, J_HIT + .85, J_HIT + 1.2] : [], s, 6) }; }
    if (i === 2) { const sh = shake(SH2.filter((_, j) => j % 3 === 0), s, 12); const X = truckX(s); return { z: 1.02, fx: 540, fy: 960, sh: [sh[0] + 3 * sin(X * 9), sh[1] + 5 * sin(X * 6.3)] }; }
    if (i === 3) { const sh = shake([0, 1, 2, 3].map(b), s, 12); return { z: 1 + .03 * sm(s, 0, C_HIT) + punch(s - C_HIT, .05), fx: 540, fy: 1150, sh }; }
    const z = lerp(1.25, 1.0, ease.o(seg(s, F_ZOOM, F_ZOOM + .6)));
    return { z, fx: 420, fy: 1250, sh: shake(SH4.filter((_, j) => j % 3 === 0), s, 6) };
  }
  // ======================================================================================================================
  // EFFECTS: RGB split + white flash (the hit), dark vignette
  // ======================================================================================================================
  const OFF = [];
  const off = (k, W, H) => { let o = OFF[k]; if (!o) o = OFF[k] = document.createElement('canvas'); if (o.width !== W || o.height !== H) { o.width = W; o.height = H; } return o; };
  function rgbSplit(c, ks, k, fn) {
    const W = c.canvas.width, H = c.canvas.height, O = off(0, W, H), o = O.getContext('2d');
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.setTransform(ks, 0, 0, ks, 0, 0);
    const keep = window.TL; window.TL = null; try { fn(o); } finally { window.TL = keep; }
    for (const [n, col, dx] of [[1, '#FF0000', -6], [2, '#00FFFF', 6]]) {
      const Q = off(n, W, H), q = Q.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.drawImage(O, 0, 0);
      q.globalCompositeOperation = 'multiply'; q.fillStyle = col; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-in'; q.drawImage(O, 0, 0); q.globalCompositeOperation = 'source-over';
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .9 * k; c.globalCompositeOperation = 'screen'; c.drawImage(Q, dx * ks, 0); c.restore();
    }
  }
  function darkVignette(c, ks, k, cx, cy) {
    if (k <= 0) return; c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalAlpha = k;
    c.translate(cx, cy); c.scale(1, 1920 / 1080);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 720); g.addColorStop(0, 'rgba(0,0,0,.04)'); g.addColorStop(.38, 'rgba(0,0,0,.1)'); g.addColorStop(.55, 'rgba(0,0,0,.5)'); g.addColorStop(.8, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,.82)');
    c.fillStyle = g; c.fillRect(-1400, -1400, 2800, 2800); c.restore();
  }

  // ======================================================================================================================
  // FRAME
  // ======================================================================================================================
  const SCN = [[scene0, V0, D0, 0], [scene1, V1, D1, 0], [scene2, null, D2, 0], [scene3, V3, D3, 0], [scene4, V4, D4, 1]];
  function draw(c, T, ks = 1) {
    T = cl(T, 0, END - 1e-6);
    const i = sceneAt(T), s = T - S0(i), [fn, V0i, D, sun] = SCN[i];
    const V = i === 2 ? { x: camX2(s), f: 900, hor: 360, ch: 3.0 } : V0i;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    const res = { v: null };
    const world = cc => {
      cc.save();
      sky(cc, V, T, sun); horizon(cc, V, sun);
      // a couple of nearer gums at the field edges (depth items)
      ground(cc, V, T, sun, D);
      const r = fn(cc, s, T, V); res.v = r;
      for (const [X, Z, h, sd] of GUMS[i]) { const p = P(V, X, Z); if (p.x > -500 && p.x < 1600) r.items.push({ z: Z, d: c3 => gum(c3, p.x, p.y, h * p.k, sd, sun, false) }); }
      r.items.sort((a, b2) => b2.z - a.z); for (const it of r.items) it.d(cc);
      if (r.after) r.after(cc);
      if (sun) { cc.save(); cc.globalCompositeOperation = 'multiply'; cc.fillStyle = 'rgba(255,196,150,.45)'; cc.fillRect(-300, -300, 1680, 2600); cc.restore(); }
      cc.restore();
    };
    // camera transform needs the scene's own positions for scene 1 → a dry run of the main emu
    const ctx = i === 1 ? { mp: P(V1, mainEmu1(s).X, mainEmu1(s).Z) } : {};
    const k = cam(i, s, ctx);
    if (window.TL) TL.cam(k.z);
    const scene = cc => { cc.save(); cc.translate(k.sh[0], k.sh[1]); cc.translate(k.fx, k.fy); cc.scale(k.z, k.z); cc.translate(-k.fx, -k.fy); world(cc); cc.restore(); };
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const gl = i === 3 && s >= C_HIT && s < C_HIT + .12 ? 1 - (s - C_HIT) / .12 : 0;
    if (gl > 0) rgbSplit(c, ks, gl, scene);
    scene(c);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    // a soft heat haze / lens edge
    { const g = c.createRadialGradient(540, 1000, 700, 540, 1000, 1350); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,10,0,.35)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
    if (i === 3) { const dk = seg(s, C_HIT, C_HIT + .1); if (dk > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(120,70,90,${.18 * dk})`; c.fillRect(0, 0, 1080, 1920); c.restore(); } darkVignette(c, ks, dk, 470, 1250); }
    if (gl > 0) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .75 * gl; c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); }
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (i === 3) counters(c, s);
    if (i === 0 && T < 2.1) { c.save(); c.globalAlpha = 1 - seg(T, 1.8, 2.05); ART.txt(c, '1932', 175, 175, { size: 60, fill: '#FFE7A8' }); c.restore(); }
  }
  const GUMS = [
    [[-4.2, 9, 9, 3], [6.5, 11, 10, 5], [-7.5, 15, 8, 8]],
    [[-3.6, 8, 9, 3], [5.2, 10, 9, 5]],
    [[-6, 12, 9, 1], [3, 14, 10, 2], [12, 11, 9, 3], [21, 13, 10, 4], [29, 12, 8, 6], [-2, 10.5, 8, 7]],
    [[-4.5, 9, 9, 3], [5.5, 12, 10, 5]],
    [[-4.5, 9, 9, 3], [8.5, 14, 10, 5], [-8, 15, 8, 8]],
  ];

  // ======================================================================================================================
  // TIMELINE META (stop-list / must_see)
  // ======================================================================================================================
  const f3 = v => +v.toFixed(3);
  const tlMeta = () => {
    const scenes = [1, 2, 3, 4].map(i => f3(S0(i)));
    const t1 = S0(1), t2 = S0(2), t3 = S0(3), t4 = S0(4);
    const actions = [
      { start: 0, end: f3(t1), name: 'hook_AU_fires_emus_scatter_in_groups' },
      { start: f3(t1), end: f3(t1 + J_HIT), name: 'jam_click_braking_emu_freezes_stares' },
      { start: f3(t1 + J_HIT), end: f3(t2), name: 'emu_cuckoo_runs_off_AU_shakes_gun' },
      { start: f3(t2), end: f3(t3), name: 'truck_chase_pan_emus_overtake' },
      { start: f3(t2 + 1.25), end: f3(t2 + 2.95), name: 'emu_alongside_waves_wing' },
      { start: f3(t3), end: f3(t3 + C_HIT), name: 'counters_AMMO_runs_down_EMUS_stands' },
      { start: f3(t3 + C_HIT), end: f3(t4), name: 'EMUS_breaks_shock_darkening' },
      { start: f3(t4), end: f3(END), name: 'AU_trudges_off_white_flag' },
      { start: f3(t4 + F_GRAB - .2), end: f3(t4 + F_RUN), name: 'emu_takes_the_hat_puts_it_on' },
      { start: f3(t4 + .45), end: f3(t4 + 1.65), name: 'gunner_emu_hops_on_the_bed' },
      { start: f3(t4 + F_RUN), end: f3(t4 + 3.4), name: 'emu_into_the_cab_truck_passes_close' }, { start: f3(t4 + 3.4), end: f3(END), name: 'truck_drives_into_sunset' },
    ];
    const effects = [];
    [0, 1, 2, 3].forEach(k => effects.push({ start: f3(b(k)), end: f3(b(k) + .3), name: `hook_burst_shake_${k}` }));
    effects.push({ start: f3(t1), end: f3(t1 + .14), name: 'jam_click' }, { start: f3(t1 + J_IN), end: f3(t1 + J_HIT), name: 'slow_push_in_on_emu' }, { start: f3(t1 + J_HIT), end: f3(t1 + J_HIT + .3), name: 'punch_8' });
    [1, 2, 3, 4, 5, 6].forEach(k => effects.push({ start: f3(t2 + b(k)), end: f3(t2 + b(k) + .3), name: `truck_burst_${k}` }));
    [0, 1, 2, 3].forEach(k => effects.push({ start: f3(t3 + b(k)), end: f3(t3 + b(k) + .45), name: `counter_burst_${k}` }));
    effects.push({ start: f3(t3 + C_HIT), end: f3(t3 + C_HIT + .12), name: 'hit_glitch' }, { start: f3(t3 + C_HIT), end: f3(t3 + C_HIT + .45), name: 'EMUS_number_breaks_puffs' });
    effects.push({ start: f3(t4 + F_ZOOM), end: f3(t4 + F_ZOOM + .6), name: 'zoom_out_step_0.8' }, { start: f3(t4 + b(6)), end: f3(END), name: 'gunner_burst_loop' });
    const mustSee = [
      { id: 'AU', from: 0, to: f3(t1 - .05), name: 'Australia ball with the Lewis' },
      { id: 'EMU', from: f3(t1 + J_IN), to: f3(t1 + J_HIT + J_CU), name: 'main emu staring into the camera' },
      { id: 'truck', from: f3(t2 + .1), to: f3(t3 - .1), name: 'the truck', key: true },
      { id: 'wave_emu', from: f3(t2 + 1.5), to: f3(t2 + 2.7), name: 'emu waving' },
      { id: 'hat', from: f3(t4 + F_GRAB + .05), to: f3(t4 + F_RUN - .05), name: 'the slouch hat', key: true }, { id: 'truck', from: f3(t4 + F_GO + .75), to: f3(t4 + 3.4), name: 'truck passing close', key: true },
      { id: 'white_flag', from: f3(t4 + .1), to: f3(END - .1), name: 'white flag', key: true },
      { id: 'gunner', from: f3(t4 + F_GO + .75), to: f3(t4 + 3.4), name: 'emu at the gun on the truck' },
    ];
    return { end: f3(END), cuts: scenes, scenes, firstEvent: 0, title: { present: false, required: false }, speech: [], actions, effects, mustSee };
  };

  return { draw, END, tlMeta, BT, b, TRACK0, CUT, S0 };
})();
