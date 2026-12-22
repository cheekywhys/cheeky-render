// tools/arena/race_w_canyon.js — the FINAL STAGE · GRAND CANYON + the podium, drawn in code: a warm late-afternoon sky, the far rim of mesas
// and buttes with strata in purple haze, the gorge beyond the far kerb (its opposite wall, the deep shadow, a thin river far below),
// a road along the rim with marker posts, the finish arch with the checkered banner and the 8 flags, a grandstand of fans (countryballs from
// the library, cheering), confetti after the finish. The podium: the canyon vista, the 1-2-3 blocks, the crowd, confetti.
//   RCAN.back(c, cam, t, o) / RCAN.front(c, cam, t, o)   o = { finX, cheer 0..1, confetti t (s since the finish) | null, pod: true (podium) }
//   RCAN.crowd(c, X, Y, z, t, n, cheer) — a stand of fans (used by both)
window.RCAN = (() => {
  const { INK, TAU, cl, lerp, hash, grad, rgrad, ln, map, lerp3, hexA, strip, ridge, ridgePath, road, nearKerb, glow } = RWC, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const KF = RLON.KF, KN = RLON.KN;
  const FANS = ['US', 'FR', 'ES', 'CA', 'AU', 'KR', 'AR', 'EG', 'PT', 'NL', 'SE', 'PL', 'TR', 'GR', 'CH', 'IE', 'MA', 'ZA', 'CL', 'CO', 'UA', 'BE', 'NO', 'FI'];
  let fans = null; const fanIds = () => fans || (fans = FANS.filter(id => window.FUA && FUA.FLAG[id]));
  function sky(c, cam, t) { c.fillStyle = grad(c, 0, 0, 0, 640, [[0, '#4C86CF'], [.45, '#9CB8D8'], [.78, '#F6C88E'], [1, '#F59A64']]); c.fillRect(0, 0, 1920, 1080);
    glow(c, 360, 300, 520, 'rgba(255,214,150,.55)'); c.fillStyle = '#FFF4D8'; c.beginPath(); c.arc(360, 300, 64, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,236,214,.5)'; for (let i = 0; i < 4; i++) { const x = ((i * 700 - cam.x * .02 - t * 6) % 2800 + 2800) % 2800 - 300, y = 120 + 60 * hash(i * 2); c.beginPath(); c.ellipse(x, y, 240, 16, 0, 0, TAU); c.fill(); } }
  // a mesa/butte silhouette with strata
  function mesa(c, X, Yb, w, h, z, cols) { const P = new Path2D(); P.moveTo(X - w * .62, Yb); P.lineTo(X - w * .5, Yb - h * .62); P.lineTo(X - w * .42, Yb - h); P.lineTo(X + w * .4, Yb - h); P.lineTo(X + w * .47, Yb - h * .6); P.lineTo(X + w * .62, Yb); P.closePath();
    c.fillStyle = grad(c, X - w / 2, 0, X + w / 2, 0, [[0, cols[0]], [.6, cols[1]], [1, cols[2]]]); c.fill(P);
    c.save(); c.clip(P); for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? 'rgba(255,220,180,.18)' : 'rgba(90,30,20,.16)'; c.fillRect(X - w, Yb - h + k * h / 7, 2 * w, h / 14 + 2); } c.restore(); }
  function farRim(c, cam) {
    for (const [f, base, sc, cols, haze] of [[.05, 400, .8, ['#C9898A', '#B07078', '#8A5868'], .4], [.12, 440, 1.1, ['#D9845C', '#C0663E', '#8E4428'], .22]]) { const M = map(cam, f);   // fix3: the far rim higher — the gorge below it is deep
      strip(M, 1500, (i, x) => { mesa(c, M.X(x + 300 * hash(i)), M.Y(base), (500 + 300 * hash(i * 3)) * M.z * sc, (130 + 90 * hash(i * 5)) * M.z * sc, M.z, cols); mesa(c, M.X(x + 1000), M.Y(base), 260 * M.z * sc, 200 * M.z * sc, M.z, cols); });
      c.fillStyle = `rgba(200,150,200,${haze})`; c.fillRect(0, M.Y(base - 260), 1920, 300 * M.z); } }
  // the gorge (0.3): the opposite wall top at ~575, the wall face going down to the shadow, a thin river glinting at the bottom (screen-clipped above the road)
  // fix3: THE GORGE, deep: the opposite wall (0.18) from its rim (~430) down in layered red bands to the dark bottom with the river,
  // then stone buttes rising from the depth (0.5) — the drop reads at first glance; the road runs along our rim (the near edge, layer 1)
  function gorge(c, cam, t) { const M = map(cam, .18), z = M.z, TOP = 400;
    c.fillStyle = grad(c, 0, M.Y(TOP - 20), 0, M.Y(560), [[0, '#E89A5E'], [.4, '#C2643A'], [.75, '#6A2C26'], [1, '#26102A']]); ridgePath(c, M, 4.2, 30, TOP, 1080, 24); c.fill();
    const bands = ['rgba(255,210,160,.28)', 'rgba(120,40,30,.28)', 'rgba(255,190,140,.2)', 'rgba(90,30,30,.3)'];
    for (let k = 0; k < 8; k++) { c.fillStyle = bands[k % 4]; c.beginPath(); for (let sx = -20; sx <= 1960; sx += 30) { const y = M.Y(ridge(M.wx(sx), 4.2, 30 - k * 2, TOP) + 12 + k * 18 + 6 * Math.sin(M.wx(sx) * .004 + k)); sx > -20 ? c.lineTo(sx, y) : c.moveTo(sx, y); }
      for (let sx = 1960; sx >= -20; sx -= 30) { const y = M.Y(ridge(M.wx(sx), 4.2, 30 - k * 2, TOP) + 21 + k * 18 + 6 * Math.sin(M.wx(sx) * .004 + k)); c.lineTo(sx, y); } c.closePath(); c.fill(); }
    // vertical gullies (shadows) on the wall
    c.fillStyle = 'rgba(60,20,30,.28)'; strip(M, 420, (i, x) => { const X = M.X(x + 200 * hash(i)), y0 = M.Y(ridge(x, 4.2, 30, TOP) + 10); c.beginPath(); c.moveTo(X, y0); c.lineTo(X + 26 * z, y0); c.lineTo(X + 60 * z, M.Y(KF)); c.lineTo(X + 10 * z, M.Y(KF)); c.closePath(); c.fill(); });
    ln(c, 3 * z, 'rgba(60,24,24,.7)'); ridgePath(c, M, 4.2, 30, TOP, -50, 24); c.stroke();
    // the depth: haze and the river far below
    c.fillStyle = grad(c, 0, M.Y(500), 0, M.Y(565), [[0, 'rgba(50,22,60,0)'], [1, 'rgba(34,14,44,.9)']]); c.fillRect(0, M.Y(500), 1920, 1080 - M.Y(500));
    c.strokeStyle = 'rgba(150,210,235,.85)'; c.lineWidth = 5 * z; c.beginPath(); for (let sx = -20; sx <= 1960; sx += 30) { const y = M.Y(552) + 6 * Math.sin(M.wx(sx) * .008); sx > -20 ? c.lineTo(sx, y) : c.moveTo(sx, y); } c.stroke();
    buttes(c, cam, t); }
  function buttes(c, cam, t) { const M = map(cam, .5), z = M.z;
    strip(M, 1300, (i, x) => { if (hash(i * 2.2) < .5) return; const X = M.X(x + 400 * hash(i)), w = (180 + 200 * hash(i * 3)) * z, top = M.Y(455 + 50 * hash(i * 5)), bot = M.Y(585);
      const P = new Path2D(); P.moveTo(X - w * .62, bot); P.lineTo(X - w * .5, top + 30 * z); P.lineTo(X - w * .42, top); P.lineTo(X + w * .45, top); P.lineTo(X + w * .5, top + 40 * z); P.lineTo(X + w * .6, bot); P.closePath();
      c.fillStyle = grad(c, X - w / 2, 0, X + w / 2, 0, [[0, '#F0A060'], [.55, '#C8683C'], [1, '#7E3A26']]); c.fill(P);
      c.save(); c.clip(P); for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? 'rgba(255,220,180,.22)' : 'rgba(90,30,20,.22)'; c.fillRect(X - w, top + k * (bot - top) / 9, 2 * w, (bot - top) / 18 + 2); }
      c.fillStyle = 'rgba(40,16,30,.32)'; c.fillRect(X + w * .18, top, w, bot - top); c.fillStyle = grad(c, 0, top, 0, bot, [[0, 'rgba(40,18,50,0)'], [1, 'rgba(40,18,50,.7)']]); c.fillRect(X - w, top, 2 * w, bot - top); c.restore();
      c.lineWidth = 3 * z; c.strokeStyle = 'rgba(50,20,20,.85)'; c.stroke(P); });
    const Y = M.Y; c.fillStyle = grad(c, 0, Y(540), 0, Y(KF - 20), [[0, 'rgba(40,16,48,0)'], [.45, 'rgba(40,16,48,.9)'], [1, '#14061C']]); c.fillRect(0, Y(540), 1920, Y(KF + 10) - Y(540));
    c.strokeStyle = 'rgba(150,215,240,.9)'; c.lineWidth = 4 * z; c.beginPath(); for (let sx = -20; sx <= 1960; sx += 30) { const y = Y(600) + 7 * Math.sin(M.wx(sx) * .01); sx > -20 ? c.lineTo(sx, y) : c.moveTo(sx, y); } c.stroke(); }
  // the rim: rocky edge just behind the far kerb (the drop is behind it), marker posts
  function rim(c, cam, t, o) { const M = map(cam, 1), z = M.z, Y = M.Y;
    c.fillStyle = '#B5653A'; c.beginPath(); c.moveTo(-20, Y(KF + 4)); for (let sx = -20; sx <= 1960; sx += 40) c.lineTo(sx, Y(KF - 22 - 14 * hash(Math.floor(M.wx(sx) / 40)))); c.lineTo(1960, Y(KF + 4)); c.closePath(); c.fill(); ln(c, 3 * z); c.stroke();
    c.fillStyle = 'rgba(70,24,20,.55)'; for (let sx = -20; sx <= 1960; sx += 40) { const h = 14 * hash(Math.floor(M.wx(sx) / 40)); c.fillRect(sx, Y(KF - 22 - h), 40, 6 * z); }
    road(c, cam, { kerbF: '#E2B48A', top: '#8E5E48', bot: '#6E4232', grain: 'rgba(255,220,190,.07)', dash: 'rgba(255,244,220,.75)' });
    strip(M, 260, (i, x) => { const X = M.X(x); c.fillStyle = '#FFFFFF'; c.fillRect(X - 5 * z, Y(KF - 60), 10 * z, 54 * z); c.fillStyle = '#E8231E'; c.fillRect(X - 5 * z, Y(KF - 60), 10 * z, 12 * z); ln(c, 2 * z); c.strokeRect(X - 5 * z, Y(KF - 60), 10 * z, 54 * z); });
    if (o.finX != null) finish(c, M, o, t); }
  // the finish: the checkered line, the arch over the road, the 8 flags on poles, the grandstand of fans behind the far kerb
  function finish(c, M, o, t) { const z = M.z, X = M.X(o.finX), Y = M.Y; if (X < -1600 || X > 3500) return;
    crowd(c, X - 1000 * z, Y(KF - 40), z, t, 26, o.cheer || 0, 1500);
    for (let r = 0; r < 18; r++) for (let q = 0; q < 2; q++) { const y0 = KF + 10 + r * (KN - KF - 10) / 18, h = (KN - KF - 10) / 18; c.fillStyle = (r + q) % 2 ? '#FFFFFF' : '#16141C'; c.fillRect(X + q * 22 * z, Y(y0), 22 * z + 1, h * z + 1); }
    // the poles with the flags (behind the far kerb), waving
    const IDS = RMODEL.IDS; IDS.forEach((id, k) => { const px = X - 900 * z + k * 110 * z, py = Y(KF - 30); ln(c, 5 * z, '#5A5A66'); c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - 190 * z); c.stroke();
      c.save(); c.translate(px, py - 186 * z); const w = 80 * z, h = 52 * z; c.beginPath(); for (let q = 0; q <= 10; q++) { const u = q / 10; c.lineTo(u * w, 6 * z * sin(u * 5 - t * 6 + k)); } for (let q = 10; q >= 0; q--) { const u = q / 10; c.lineTo(u * w, h + 6 * z * sin(u * 5 - t * 6 + k)); } c.closePath(); c.save(); c.clip(); FUA.FLAG[id](c, 0, -6 * z, w, h + 12 * z, {}); c.restore(); ln(c, 2.5 * z); c.stroke(); c.restore(); });
    // the arch: two towers at the kerbs + the banner (checkered) with lights
    const top = Y(300), bl = 26 * z; for (const [yy, s] of [[KF - 4, .9], [KN + 4, 1.1]]) { const yb = Y(yy); c.fillStyle = grad(c, X - 30 * z, 0, X + 30 * z, 0, [[0, '#2A2A36'], [1, '#4A4A5A']]); c.fillRect(X - 26 * z * s, top, 52 * z * s, yb - top); ln(c, 3 * z); c.strokeRect(X - 26 * z * s, top, 52 * z * s, yb - top); }
    c.fillStyle = '#16141C'; c.fillRect(X - 50 * z, top - 70 * z, 100 * z, 80 * z); for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { c.fillStyle = (r + q) % 2 ? '#FFFFFF' : '#16141C'; c.fillRect(X - 44 * z + q * 22 * z, top - 64 * z + r * 22 * z, 22 * z, 22 * z); }
    ART.txt(c, 'FINISH', X, top - 100 * z, { size: 54 * z, stroke: 12 * z, fill: '#FFE14D', decor: true }); }   // the sign on the finish arch, not a caption
  // a grandstand of fans: rows of countryballs (library flags), bouncing and waving when cheering
  function crowd(c, X, Y, z, t, n, cheer, W = 1400) { const ids = fanIds(); if (!ids.length) return;
    c.fillStyle = '#6A4A3A'; for (let r = 0; r < 3; r++) { c.fillRect(X, Y - (r + 1) * 70 * z, W * z, 14 * z); } ln(c, 3 * z); for (let r = 0; r < 3; r++) c.strokeRect(X, Y - (r + 1) * 70 * z, W * z, 14 * z);
    for (let r = 2; r >= 0; r--) for (let k = 0; k < n; k++) { const id = ids[(k * 7 + r * 5) % ids.length], bx = X + (40 + k * (W - 80) / n + (r % 2) * 20) * z, by = Y - (r + 1) * 70 * z, R = 26 * z, hop = cheer * Math.max(0, sin(t * 9 + k * 1.3 + r)) * 18 * z;
      FUF.ball(c, { id, x: bx, y: by - hop, r: R, t, shadow: 0, look: [0, .2], happy: cheer > .5 && (k + r) % 3 ? .8 : 0, wide: cheer > .5 ? .3 : 0, brow: 'up', pool: FANM.map((_, q) => FANM[(q + k * 2 + r * 3 + Math.floor((t + 1.7 * hash(k * 3.1 + r)) / 3.4)) % FANM.length]), mouth: 'smugP', mouthK: 1, flagO: {} }); } }   // final 14.12: fans change their mouth every 3.4 s (stop-list: emotion > 8 s)
  const FANM = ['smileT', 'smugP', 'chewT', 'puffP', 'hmP', 'tightT', 'pressP'];
  function confetti(c, t, u) { if (u == null || u < 0 || u > 9) return; const k = 1 - cl((u - 7) / 2);
    for (let i = 0; i < 140; i++) { const x = (hash(i * 1.3) * 2100 - 90 + 60 * sin(t * 2 + i)), y = ((u * (180 + 160 * hash(i * 2.1))) + hash(i * 3.7) * 1200) % 1300 - 160, a = t * 4 + i;
      c.save(); c.globalAlpha = k; c.translate(x, y); c.rotate(a); c.fillStyle = ['#FF3B5C', '#FFD23C', '#3BC8FF', '#5BE08A', '#FF8A3B', '#B06BFF'][i % 6]; c.fillRect(-8, -4 * Math.abs(cos(a * 1.3)) - 1, 16, 8 * Math.abs(cos(a * 1.3)) + 2); c.restore(); } }
  // fix4 THE DROP under our road: a ledge of ground (KN … LIP), then the near cliff face falling ~1800 px in layered red bands,
  // gullies, ledges, purple depth haze, and the river far below (seen only when the camera pulls back: the «over a kilometre deep» shot)
  const LIP = KN + 250, RIVY = 2250;
  function cliff(c, cam, t) { const M = map(cam, 1), z = M.z, Y = M.Y; if (Y(LIP) > 1100) return;
    const edge = wx => LIP + 26 * Math.sin(wx * .004) + 16 * Math.sin(wx * .013 + 1) + 10 * hash(Math.floor(wx / 60));
    const face = new Path2D(); face.moveTo(-20, 1200); for (let sx = -20; sx <= 1960; sx += 24) face.lineTo(sx, Y(edge(M.wx(sx)))); face.lineTo(1960, Math.max(1200, Y(RIVY + 400))); face.lineTo(-20, Math.max(1200, Y(RIVY + 400))); face.closePath();
    c.fillStyle = grad(c, 0, Y(LIP), 0, Y(RIVY), [[0, '#D27546'], [.3, '#B0532F'], [.65, '#7A3224'], [1, '#3A1630']]); c.fill(face);
    c.save(); c.clip(face);
    // strata: wavy bands, thinner and darker with depth
    for (let k = 0; k < 13; k++) { const y0 = LIP + 40 + k * 72, th = 28 - k * .8; c.fillStyle = k % 2 ? `rgba(255,214,170,${.26 - k * .008})` : `rgba(90,28,22,${.24 + k * .006})`; c.beginPath();
      for (let sx = -20; sx <= 1960; sx += 30) { const wx = M.wx(sx), y = Y(y0 + 14 * Math.sin(wx * .0023 + k * 1.7) + 8 * Math.sin(wx * .009 + k)); sx > -20 ? c.lineTo(sx, y) : c.moveTo(sx, y); }
      for (let sx = 1960; sx >= -20; sx -= 30) { const wx = M.wx(sx), y = Y(y0 + th + 14 * Math.sin(wx * .0023 + k * 1.7) + 8 * Math.sin(wx * .009 + k)); c.lineTo(sx, y); } c.closePath(); c.fill(); }
    // gullies (vertical shadows) and lit ribs
    strip(M, 380, (i, x) => { const X = M.X(x + 180 * hash(i)), w = (30 + 40 * hash(i * 3)) * z, L2 = (700 + 900 * hash(i * 7)) * z, y0 = Y(edge(x) + 20);
      c.fillStyle = 'rgba(50,14,28,.32)'; c.beginPath(); c.moveTo(X, y0); c.lineTo(X + w, y0); c.lineTo(X + w * 2.2, y0 + L2); c.lineTo(X + w * .4, y0 + L2); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,200,150,.12)'; c.fillRect(X - 14 * z, y0, 10 * z, L2 * .8); });
    // ledges with small shrub-less rock lips
    strip(M, 520, (i, x) => { const X = M.X(x + 260 * hash(i * 1.3)), yy = Y(LIP + 150 + 700 * hash(i * 4.4)), w = (120 + 120 * hash(i * 2.2)) * z; c.fillStyle = 'rgba(240,170,110,.55)'; c.fillRect(X - w / 2, yy, w, 7 * z); c.fillStyle = 'rgba(60,20,30,.45)'; c.fillRect(X - w / 2, yy + 7 * z, w, 10 * z); });
    // depth haze
    c.fillStyle = grad(c, 0, Y(LIP + 500), 0, Y(RIVY - 40), [[0, 'rgba(70,30,80,0)'], [1, 'rgba(46,18,60,.75)']]); c.fillRect(-20, Y(LIP + 500), 1960, Y(RIVY + 400) - Y(LIP + 500));
    // the canyon floor + the river, far below
    c.fillStyle = '#2A1026'; c.fillRect(-20, Y(RIVY - 30), 1960, Y(RIVY + 400) - Y(RIVY - 30));
    const rv = sx => Y(RIVY + 18 * Math.sin(M.wx(sx) * .002));
    c.fillStyle = '#3E8DB8'; c.beginPath(); for (let sx = -20; sx <= 1960; sx += 24) sx > -20 ? c.lineTo(sx, rv(sx) - 16 * z) : c.moveTo(sx, rv(sx) - 16 * z); for (let sx = 1960; sx >= -20; sx -= 24) c.lineTo(sx, rv(sx) + 16 * z); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(200,240,255,.85)'; c.lineWidth = 3 * z; for (let i = 0; i < 26; i++) { const sx = ((i * 157 - t * 60 * z) % 2000 + 2000) % 2000 - 40; c.beginPath(); c.moveTo(sx, rv(sx) - 4 * z); c.lineTo(sx + 34 * z, rv(sx) - 4 * z); c.stroke(); }
    c.restore();
    // the lip: a dark rim line + a shadow just under it
    ln(c, 4 * z, 'rgba(50,18,18,.9)'); c.beginPath(); for (let sx = -20; sx <= 1960; sx += 24) { const y = Y(edge(M.wx(sx))); sx > -20 ? c.lineTo(sx, y) : c.moveTo(sx, y); } c.stroke(); }
  function front(c, cam, t, o) { if (o.pod) { confetti(c, t, o.confetti); return; }
    const M = map(cam, 1), z = M.z, Y = M.Y;
    nearKerb(c, cam, { kerb: '#E2B48A', g0: '#B5653A', g1: '#7A3A20' }); cliff(c, cam, t);
    strip(M, 340, (i, x) => { const X = M.X(x + 120 * hash(i)), s = (.7 + .5 * hash(i * 3)) * z, y = Y(KN + 40 + 60 * hash(i * 5)); c.fillStyle = '#9A4E2C'; c.beginPath(); c.moveTo(X - 50 * s, y); c.lineTo(X - 34 * s, y - 40 * s); c.lineTo(X + 10 * s, y - 52 * s); c.lineTo(X + 46 * s, y - 20 * s); c.lineTo(X + 52 * s, y); c.closePath(); c.fill(); ln(c, 2.5 * z); c.stroke(); });
    confetti(c, t, o.confetti); }
  // ================= the podium (a fixed composition, camera-independent): vista, blocks, fans
  function podiumBack(c, t, o) { const cam = { x: 0, y: 540, z: 1 };
    sky(c, cam, t); farRim(c, cam); gorge(c, cam, t);
    c.fillStyle = grad(c, 0, 650, 0, 1080, [[0, '#C9764A'], [1, '#8A4428']]); c.fillRect(0, 650, 1920, 430);
    crowd(c, 60, 700, 1, t, 9, o.cheer || 0, 560); crowd(c, 1300, 700, 1, t + 3, 9, o.cheer || 0, 560);
    // the blocks: 2 (left) 1 (middle) 3 (right)
    for (const [x, h, n, col] of [[700, 150, '2', '#C8CED8'], [960, 230, '1', '#FFD23C'], [1220, 100, '3', '#D98A4A']]) { const P = new Path2D(); P.roundRect(x - 120, 1000 - h, 240, h + 80, 12); c.fillStyle = grad(c, x - 120, 0, x + 120, 0, [[0, col], [.5, '#FFFFFF'], [1, col]]); c.fill(P); ln(c, 6); c.stroke(P);
      ART.txt(c, n, x, 1000 - h + 64, { size: 84, stroke: 14, fill: '#FFFFFF' }); } }
  // fix4: when the camera looks far down (the pull-back), the far layers follow it only a little (y parallax), so the far gorge stays in frame
  function back(c, cam, t, o) { if (o.pod) return podiumBack(c, t, o); const camF = cam.y > 850 ? { ...cam, y: 850 + (cam.y - 850) * .2 } : cam;
    sky(c, camF, t); farRim(c, camF); gorge(c, camF, t); rim(c, cam, t, o); }
  return { back, front, crowd, confetti, podiumBack };
})();
