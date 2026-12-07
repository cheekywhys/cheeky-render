// d2/aruba.js — style_test_aruba (05.12): the NEW style — a simple bright 2D map from Natural Earth outlines (no WebGL, no
// tiles, no downloads) and a LIVE scene with its own world: Aruba's beach close-up. The Netherlands ride in on a bike, Venezuela
// lies in a hammock between two palms with a cocktail, gets a shock, the cocktail flies into the sand.
// Rules: CHANNEL_RULES.md §10 (live balls) and §11 (beauty and life over accuracy, detailed props in 3/4 view with shadows,
// background life). World = px of the 1080×1920 frame; heights go UP the screen (camera from above at an angle).
window.ARUBA = (() => {
  const { ease, cl, seg, lerp, INK } = ART, L = LIFE, rnd = L.rnd;
  const DUR = 4.0;
  // ---------- the map: Aruba from d2/data/land.json (Natural Earth 10m), Web Mercator, smoothed (Chaikin) ----------
  const RING = [[-69.9743,12.56],[-69.959,12.5486],[-69.9469,12.5393],[-69.9379,12.5321],[-69.932,12.5271],[-69.9293,12.5241],[-69.9266,12.5205],[-69.9239,12.5163],[-69.9212,12.5114],[-69.9185,12.5059],[-69.9143,12.4991],[-69.9084,12.4909],[-69.901,12.4813],[-69.892,12.4703],[-69.8852,12.4604],[-69.8807,12.4515],[-69.8785,12.4437],[-69.8785,12.4369],[-69.8792,12.4313],[-69.8805,12.4269],[-69.8825,12.4236],[-69.8852,12.4215],[-69.8884,12.4199],[-69.892,12.4189],[-69.896,12.4184],[-69.9005,12.4184],[-69.9053,12.4189],[-69.9102,12.4199],[-69.9154,12.4215],[-69.9208,12.4236],[-69.926,12.4261],[-69.9309,12.4288],[-69.9356,12.4319],[-69.9401,12.4352],[-69.9422,12.4378],[-69.9417,12.4395],[-69.9388,12.4403],[-69.9334,12.4403],[-69.9293,12.4407],[-69.9266,12.4416],[-69.9253,12.4428],[-69.9253,12.4445],[-69.9273,12.4468],[-69.9314,12.4498],[-69.9374,12.4534],[-69.9455,12.4576],[-69.9559,12.4645],[-69.9685,12.474],[-69.9833,12.4861],[-70.0005,12.5009],[-70.0146,12.5125],[-70.0259,12.5209],[-70.0342,12.5262],[-70.0396,12.5283],[-70.0443,12.5302],[-70.0484,12.5319],[-70.0518,12.5334],[-70.0545,12.5347],[-70.0567,12.5362],[-70.0585,12.5381],[-70.0599,12.5404],[-70.0608,12.5429],[-70.0614,12.5454],[-70.0619,12.548],[-70.0621,12.5505],[-70.0621,12.553],[-70.0614,12.556],[-70.0601,12.5594],[-70.0581,12.5631],[-70.0554,12.5674],[-70.0531,12.5712],[-70.0513,12.5745],[-70.05,12.5775],[-70.0491,12.58],[-70.0486,12.583],[-70.0486,12.5864],[-70.0491,12.5902],[-70.05,12.5944],[-70.0511,12.5984],[-70.0524,12.6022],[-70.054,12.6058],[-70.0558,12.6092],[-70.0574,12.6124],[-70.0587,12.6156],[-70.0599,12.6187],[-70.0608,12.6216],[-70.0605,12.6243],[-70.0592,12.6266],[-70.0567,12.6286],[-70.0531,12.6303],[-70.0479,12.6286],[-70.0412,12.6235],[-70.0329,12.6151],[-70.023,12.6033],[-70.0149,12.5939],[-70.0086,12.5869],[-70.0041,12.5824],[-70.0014,12.5802],[-69.9955,12.5758],[-69.9865,12.5691],[-69.9743,12.56]];
  const GEO = { lon0: -70.0452, lat0: 12.5905, S: 34000, rot: 0 };
  const my = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
  const proj = ([lon, lat]) => { const x = (lon - GEO.lon0) * GEO.S, y = (my(GEO.lat0) - my(lat)) * GEO.S, a = GEO.rot; return [540 + x * Math.cos(a) - y * Math.sin(a), 960 + x * Math.sin(a) + y * Math.cos(a)]; };
  function chaikin(P, n) { for (let k = 0; k < n; k++) { const Q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; Q.push([.75 * a[0] + .25 * b[0], .75 * a[1] + .25 * b[1]], [.25 * a[0] + .75 * b[0], .25 * a[1] + .75 * b[1]]); } P = Q; } return P; }
  const COAST = chaikin(RING.map(proj), 4);
  const coastPath = c => { c.beginPath(); COAST.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); };
  const clipLand = c => { coastPath(c); c.clip(); };
  const clipSea = c => { c.beginPath(); c.rect(-3000, -3000, 7080, 7920); COAST.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.clip('evenodd'); };
  let hit = null; const onLand = (x, y) => { if (!hit) { hit = new OffscreenCanvas(4, 4).getContext('2d'); coastPath(hit); } return hit.isPointInPath(x, y); };
  const distCoast = (x, y) => { let m = 1e9; for (const p of COAST) { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < m) m = d; } return Math.sqrt(m); };

  // ---------- layout (world px) ----------
  const PALMS = [{ x: 205, y: 1035, H: 560, lean: -.55, seed: 1 }, { x: 905, y: 995, H: 600, lean: .5, seed: 2.7 }];
  const GROUND_VE = 1045;                           // the ground under the hammock
  const GULL = [2.5, [1200, 560], [-160, 330]];      // seconds of the flight, from, to (0.15 → 2.65)
  const COCK = [2.1, 3.3], LAND = [890, 1175];       // cocktail flight; where it lands
  const TOWEL = { o: [150, 1640], u: [290, 70], v: [-40, 165], t0: 2.3, t1: 3.3 };   // ground corner, length, width; throw + unroll (in the film the scene ends at 3.39)

  // ---------- the static world layer (painted once): sea depth, land, sand texture, shells, grass, cacti ----------
  const ST = { x0: -80, y0: -80, w: 1240, h: 2080 };
  function buildStatic(q) {
    const cv = new OffscreenCanvas(Math.round(ST.w * q), Math.round(ST.h * q)), c = cv.getContext('2d');
    c.scale(q, q); c.translate(-ST.x0, -ST.y0);
    // sea: deep blue → turquoise near the shore (blurred strokes along the coast, inside the sea)
    let g = c.createLinearGradient(0, 0, 300, 1920); g.addColorStop(0, '#1560C8'); g.addColorStop(1, '#1C7FDC');
    c.fillStyle = g; c.fillRect(ST.x0, ST.y0, ST.w, ST.h);
    c.save(); clipSea(c); c.lineJoin = 'round';
    for (const [w, col, bl] of [[820, '#1F86DF', 70], [520, '#25A1E6', 50], [300, '#2EBEE6', 30], [160, '#4FD6E2', 18], [70, '#8DEBDD', 9], [26, '#C6F7E8', 4]]) { c.filter = `blur(${bl}px)`; c.strokeStyle = col; c.lineWidth = w; coastPath(c); c.stroke(); }
    c.filter = 'none';
    // faint caustic net in the shallows
    c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 2.2;
    for (let i = 0; i < 260; i++) { const x = rnd(i * 3.1) * 1240 - 80, y = rnd(i * 7.3) * 2080 - 80; if (onLand(x, y) || distCoast(x, y) > 260) continue; const s = 14 + rnd(i) * 16; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + rnd(i + k) * .5; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * s, y + Math.sin(a) * s * .7); } c.closePath(); c.stroke(); }
    c.restore();
    // land: green inland, a wide sand belt along the coast with a soft edge
    c.save(); clipLand(c);
    g = c.createLinearGradient(400, 0, 1200, 1920); g.addColorStop(0, '#62C64C'); g.addColorStop(1, '#3FA642'); c.fillStyle = g; c.fillRect(ST.x0, ST.y0, ST.w, ST.h);
    c.lineJoin = 'round'; c.filter = 'blur(26px)'; c.strokeStyle = '#F2D49B'; c.lineWidth = 2 * 900; coastPath(c); c.stroke();
    c.filter = 'none'; c.lineWidth = 2 * 820; coastPath(c); c.stroke();
    g = c.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, 'rgba(255,240,205,.35)'); g.addColorStop(1, 'rgba(200,150,80,.18)'); c.fillStyle = g; c.fillRect(ST.x0, ST.y0, ST.w, ST.h);
    // damp sand at the water
    c.filter = 'blur(10px)'; c.strokeStyle = 'rgba(190,150,95,.55)'; c.lineWidth = 2 * 58; coastPath(c); c.stroke(); c.filter = 'none';
    // texture: grains, wind ripples, pebbles
    const sandCols = ['#E3BE82', '#FBE7C0', '#D3AA6E', '#C79858', '#FFF4DA'];
    for (let i = 0; i < 9000; i++) { const x = rnd(i * 1.37) * 1240 - 80, y = rnd(i * 2.91) * 2080 - 80; c.globalAlpha = .45 + .45 * rnd(i * 5.3); c.fillStyle = sandCols[i % 5]; c.beginPath(); c.arc(x, y, .9 + 1.9 * rnd(i * 4.1), 0, 7); c.fill(); }
    c.globalAlpha = 1; c.lineCap = 'round';
    for (let i = 0; i < 190; i++) { const x = rnd(i * 9.1) * 1240 - 80, y = rnd(i * 4.7) * 2080 - 80, Lr = 30 + 40 * rnd(i * 2.2), a = -.35 + .2 * rnd(i * 6.6);
      for (const [dy, col] of [[0, 'rgba(205,165,105,.55)'], [3, 'rgba(255,245,220,.55)']]) { c.strokeStyle = col; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - Lr * Math.cos(a), y + dy - Lr * Math.sin(a)); c.quadraticCurveTo(x, y + dy - 7, x + Lr * Math.cos(a), y + dy + Lr * Math.sin(a)); c.stroke(); } }
    for (let i = 0; i < 46; i++) { const x = rnd(i * 13.3) * 1240 - 80, y = rnd(i * 17.9) * 2080 - 80, s = 4 + 6 * rnd(i * 3.3); c.fillStyle = ['#B9A58C', '#9C8E80', '#D8C2A0'][i % 3]; c.strokeStyle = 'rgba(26,20,40,.55)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, s, s * .7, rnd(i) * 3, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x - s * .3, y - s * .25, s * .3, s * .18, 0, 0, 7); c.fill(); }
    // shells and starfish (detailed: outline, ribs, shading, highlight)
    let n = 0;
    for (let i = 0; n < 17 && i < 400; i++) {
      const x = rnd(i * 21.7 + 3) * 1080, y = 380 + rnd(i * 11.3 + 5) * 1520;
      if (!onLand(x, y) || distCoast(x, y) < 70) continue;
      const cell = [[520, 820, 330], [640, 1420, 300]].some(([cx, cy, R]) => Math.hypot(x - cx, y - cy) < R); if (cell) continue;
      shell(c, x, y, 13 + 7 * rnd(i * 5.5), rnd(i * 8.8) * 6.28, n % 4); n++;
    }
    c.restore();
    // coastline: a clear dark contour
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(26,20,40,.85)'; c.lineWidth = 6; coastPath(c); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.save(); clipSea(c); c.lineWidth = 16; c.strokeStyle = 'rgba(255,255,255,.25)'; coastPath(c); c.stroke(); c.restore();
    return cv;
  }
  function shell(c, x, y, s, a, kind) {
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = 'rgba(120,80,30,.25)'; c.beginPath(); c.ellipse(s * .25, s * .3, s * 1.05, s * .6, 0, 0, 7); c.fill();
    c.lineWidth = Math.max(1.6, s * .12); c.strokeStyle = INK; c.lineJoin = 'round';
    if (kind === 0 || kind === 2) {   // scallop: a fan with ribs
      const g = c.createLinearGradient(0, -s, 0, s); g.addColorStop(0, kind ? '#FFD3C2' : '#FFE7B8'); g.addColorStop(1, kind ? '#E98E86' : '#F0A65E');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, s * .8);
      for (let k = 0; k <= 8; k++) { const t = -2.3 + k / 8 * 1.6 * 2.9 / 1.6, r = s * (1 + .08 * (k % 2)); c.lineTo(Math.cos(t - .05) * r, -s * .1 + Math.sin(t - .05) * r * .95); }
      c.closePath(); c.fill(); c.stroke();
      c.lineWidth = Math.max(1, s * .07); c.strokeStyle = 'rgba(140,60,40,.55)';
      for (let k = 1; k < 8; k++) { const t = -2.3 + k / 8 * 2.9; c.beginPath(); c.moveTo(0, s * .7); c.lineTo(Math.cos(t) * s * .9, -s * .1 + Math.sin(t) * s * .85); c.stroke(); }
      c.fillStyle = kind ? '#E98E86' : '#E0954E'; c.strokeStyle = INK; c.lineWidth = Math.max(1.4, s * .1); c.beginPath(); c.rect(-s * .28, s * .62, s * .56, s * .26); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-s * .35, -s * .45, s * .22, s * .1, -.6, 0, 7); c.fill();
    } else if (kind === 1) {   // conch: a cone with a spiral
      const g = c.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, '#FFF1DC'); g.addColorStop(1, '#E7A777');
      c.fillStyle = g; c.beginPath(); c.moveTo(-s * 1.2, 0); c.quadraticCurveTo(-s * .2, -s * .8, s * .7, -s * .5); c.quadraticCurveTo(s * 1.15, 0, s * .7, s * .5); c.quadraticCurveTo(-s * .2, s * .8, -s * 1.2, 0); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(150,80,40,.6)'; c.lineWidth = Math.max(1, s * .08);
      for (let k = 0; k < 4; k++) { const xx = -s * .7 + k * s * .4; c.beginPath(); c.moveTo(xx, -s * (.25 + k * .07)); c.quadraticCurveTo(xx + s * .2, 0, xx, s * (.25 + k * .07)); c.stroke(); }
      c.fillStyle = '#F9C6A6'; c.strokeStyle = INK; c.lineWidth = Math.max(1.4, s * .1); c.beginPath(); c.ellipse(s * .55, 0, s * .28, s * .38, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-s * .3, -s * .28, s * .3, s * .09, -.2, 0, 7); c.fill();
    } else {   // starfish
      const g = c.createRadialGradient(-s * .2, -s * .2, s * .1, 0, 0, s * 1.3); g.addColorStop(0, '#FFB25A'); g.addColorStop(1, '#E3602E');
      c.fillStyle = g; c.beginPath();
      for (let k = 0; k < 10; k++) { const t = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? s * .45 : s * 1.25; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); }
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,240,200,.9)'; for (let k = 0; k < 5; k++) { const t = k / 5 * Math.PI * 2 - Math.PI / 2; for (const f of [.4, .7]) { c.beginPath(); c.arc(Math.cos(t) * s * f, Math.sin(t) * s * f, s * .07, 0, 7); c.fill(); } }
    }
    c.restore();
  }

  // ---------- the living sea: drifting wave strokes, glints, foam bands that run up the beach ----------
  let band = null;
  function strokeBand(c, ks, d0, d1, col, side, dash) {   // a band between distances d0..d1 from the coast, on 'sea' or 'land'
    const b = band; b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, b.canvas.width, b.canvas.height); b.setTransform(c.getTransform());
    b.lineJoin = 'round'; b.lineCap = 'round'; b.strokeStyle = col; b.setLineDash(dash || []);
    b.lineWidth = 2 * d1; coastPath(b); b.stroke(); b.setLineDash([]);
    if (d0 > 0) { b.globalCompositeOperation = 'destination-out'; b.lineWidth = 2 * d0; b.strokeStyle = '#000'; coastPath(b); b.stroke(); }
    b.globalCompositeOperation = 'destination-in'; b.fillStyle = '#000';
    if (side === 'land') { coastPath(b); b.fill(); } else { b.beginPath(); b.rect(-3000, -3000, 7080, 7920); COAST.forEach((p, i) => b[i ? 'lineTo' : 'moveTo'](p[0], p[1])); b.closePath(); b.fill('evenodd'); }
    b.globalCompositeOperation = 'source-over';
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(b.canvas, 0, 0); c.restore();
  }
  function sea(c, t) {
    // drifting wave strokes «~»
    c.save(); clipSea(c); c.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      let x = rnd(i * 4.4) * 1300 - 120 + t * (10 + 8 * rnd(i)), y = rnd(i * 6.1) * 2100 - 90 + t * 3; if (onLand(x, y)) continue;
      const a = .25 + .3 * Math.sin(t * 1.6 + i), s = 16 + 14 * rnd(i * 2.5);
      c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 4; c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x - s / 2, y - 7, x, y); c.quadraticCurveTo(x + s / 2, y + 7, x + s, y); c.stroke();
    }
    // glints: four-point stars twinkling
    for (let i = 0; i < 34; i++) {
      const x = rnd(i * 8.8 + 1) * 1200 - 60, y = rnd(i * 3.9 + 2) * 2000 - 40; if (onLand(x, y)) continue;
      const k = Math.max(0, Math.sin(t * (2.2 + rnd(i) * 2) + i * 1.7)), s = 5 + 13 * k * k;
      if (s < 6) continue; c.fillStyle = `rgba(255,255,240,${.9 * k})`; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s * .6, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s * .6, y); c.quadraticCurveTo(x, y, x, y - s); c.fill();
    }
    c.restore();
    // swash: two waves per 2.6 s — a foam line rolls in, runs up the sand, leaves wet sand, slides back
    const P = 2.6, ks = c.getTransform().a;
    strokeBand(c, ks, 0, 46, 'rgba(175,135,85,.32)', 'land');   // always-damp edge
    for (let w = 0; w < 2; w++) {
      const p = ((t + w * P / 2 + .4) / P) % 1;
      if (p < .55) { const u = p / .55, d = 170 * (1 - ease.i(u)) + 4; strokeBand(c, ks, d, d + 10 + 12 * u, `rgba(255,255,255,${.35 + .55 * u})`, 'sea', [18, 10]); strokeBand(c, ks, d + 4, d + 9 + 6 * u, `rgba(255,255,255,${.4 + .5 * u})`, 'sea'); }
      else {
        const u = p < .78 ? ease.o((p - .55) / .23) : 1 - ease.io((p - .78) / .22), run = 70 * u;
        strokeBand(c, ks, 0, 95, `rgba(160,120,70,${.28 * (p < .78 ? u : 1 - (p - .78) / .22 * .6)})`, 'land');   // wet sand
        if (run > 3) { strokeBand(c, ks, 0, run, `rgba(225,250,248,${.2 * (p < .78 ? 1 : u)})`, 'land'); strokeBand(c, ks, Math.max(0, run - 12), run, `rgba(255,255,255,${.95 * (p < .78 ? 1 : u)})`, 'land'); strokeBand(c, ks, Math.max(0, run - 26), run - 10, 'rgba(255,255,255,.6)', 'land', [6, 12]); }
      }
    }
  }

  // ---------- palms ----------
  const qb = (a, b, d, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * d[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * d[1]];
  function palmGeom(p, t) {
    const sw = Math.sin(t * 2 * Math.PI / 2.8 + p.seed * 2) + .35 * Math.sin(t * 2 * Math.PI / 1.3 + p.seed);
    const top = [p.x + p.lean * p.H * .3 + sw * 9, p.y - p.H + Math.abs(sw) * 2], ctrl = [p.x + p.lean * p.H * .02, p.y - p.H * .55];
    return { top, ctrl, sw, at: u => qb([p.x, p.y], ctrl, top, u) };
  }
  function palmShadow(c, p, t) {
    const g = palmGeom(p, t), S = [p.x + p.H * .5 + g.sw * 7, p.y + p.H * .2];
    c.save(); c.fillStyle = c.strokeStyle = SH; c.lineCap = 'round';
    c.lineWidth = 36; c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo(p.x + p.H * .26, p.y + p.H * .06, S[0], S[1]); c.stroke();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + p.seed + g.sw * .05; c.beginPath(); c.ellipse(S[0] + Math.cos(a) * 95, S[1] + Math.sin(a) * 55, 100, 26, a + Math.PI * .0, 0, 7); c.fill(); }
    c.restore();
  }
  function trunk(c, p, t) {
    const g = palmGeom(p, t), N = 26, Lp = [], Rp = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, a = g.at(u), b = g.at(Math.min(1, u + .01)), a0 = g.at(Math.max(0, u - .01)), tx = b[0] - a0[0], ty = b[1] - a0[1], l = Math.hypot(tx, ty), w = lerp(30, 17, u);
      Lp.push([a[0] - ty / l * w, a[1] + tx / l * w]); Rp.push([a[0] + ty / l * w, a[1] - tx / l * w]);
    }
    c.save(); c.beginPath(); Lp.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); for (let i = N; i >= 0; i--) c.lineTo(Rp[i][0], Rp[i][1]); c.closePath();
    const gr = c.createLinearGradient(p.x - 40, 0, p.x + 40, 0); gr.addColorStop(0, '#C99561'); gr.addColorStop(.5, '#A87545'); gr.addColorStop(1, '#73492A');
    c.fillStyle = gr; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.clip();
    c.strokeStyle = 'rgba(70,40,18,.6)'; c.lineWidth = 3.5;
    for (let i = 1; i < N; i += 1.5) { const k = Math.floor(i), a = Lp[k], b = Rp[k], m = g.at(k / N); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1] + 9, b[0], b[1]); c.stroke(); }
    c.fillStyle = 'rgba(255,230,190,.35)'; for (let i = 2; i < N; i += 3) { const a = Lp[i], m = g.at(i / N); c.beginPath(); c.ellipse((a[0] + m[0]) / 2, (a[1] + m[1]) / 2 + 3, 5, 3, 0, 0, 7); c.fill(); }
    c.restore();
  }
  function frond(c, T, a, Lf, dark, t, i) {
    const dir = [Math.cos(a), Math.sin(a) * .72], tip = [T[0] + dir[0] * Lf, T[1] + dir[1] * Lf + 34 + (dir[1] > 0 ? 30 : 0)], ctl = [T[0] + dir[0] * Lf * .55, T[1] + dir[1] * Lf * .55 - 46];
    const N = 18, Lp = [], Rp = [];
    for (let k = 0; k <= N; k++) {
      const u = k / N, m = qb(T, ctl, tip, u), m2 = qb(T, ctl, tip, Math.min(1, u + .02)), m0 = qb(T, ctl, tip, Math.max(0, u - .02)), tx = m2[0] - m0[0], ty = m2[1] - m0[1], l = Math.hypot(tx, ty) || 1;
      const w = 34 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), .7) * (k % 2 ? 1 : .55) * Lf / 210 + (u < .05 ? 4 : 0);
      Lp.push([m[0] - ty / l * w, m[1] + tx / l * w]); Rp.push([m[0] + ty / l * w, m[1] - tx / l * w]);
    }
    c.beginPath(); Lp.forEach((q, k) => c[k ? 'lineTo' : 'moveTo'](q[0], q[1])); for (let k = N; k >= 0; k--) c.lineTo(Rp[k][0], Rp[k][1]); c.closePath();
    const g = c.createLinearGradient(T[0], T[1], tip[0], tip[1]); g.addColorStop(0, dark ? '#1F6A33' : '#2C8A3C'); g.addColorStop(1, dark ? '#4FA543' : '#86DB58');
    c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = dark ? 'rgba(170,220,120,.6)' : 'rgba(215,250,150,.9)'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(T[0], T[1]); c.quadraticCurveTo(ctl[0], ctl[1], tip[0], tip[1]); c.stroke();
    c.strokeStyle = 'rgba(20,70,30,.35)'; c.lineWidth = 2; for (let k = 2; k < N - 1; k += 2) { const m = qb(T, ctl, tip, k / N); c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(Lp[k][0], Lp[k][1]); c.moveTo(m[0], m[1]); c.lineTo(Rp[k][0], Rp[k][1]); c.stroke(); }
  }
  function crown(c, p, t, layer) {
    const g = palmGeom(p, t), T = g.top;
    const fr = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + p.seed + .06 * Math.sin(t * 2.4 + i * 1.3) + g.sw * .04; fr.push([a, 200 + 40 * rnd(i * 3.3 + p.seed)]); }
    fr.sort((x, y) => Math.sin(x[0]) - Math.sin(y[0]));
    for (const [a, Lf] of fr) if ((Math.sin(a) < -.1) === (layer === 'back')) frond(c, T, a, Lf, layer === 'back', t, 0);
    if (layer === 'front') {   // coconuts
      for (const [dx, dy] of [[-17, 8], [16, 10], [0, 22]]) { const x = T[0] + dx, y = T[1] + dy, gr = c.createRadialGradient(x - 7, y - 7, 2, x, y, 22); gr.addColorStop(0, '#9A6A3E'); gr.addColorStop(1, '#4B2E17'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, 19, 0, 7); c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); c.fillStyle = 'rgba(255,240,210,.55)'; c.beginPath(); c.ellipse(x - 6, y - 7, 6, 3.5, -.5, 0, 7); c.fill(); }
    }
  }

  // ---------- hammock (fabric between the two trunks, stripes, cords, fringe) ----------
  function hammockGeom(t) {
    const pa = palmGeom(PALMS[0], t).at(.36), pb = palmGeom(PALMS[1], t).at(.34);
    const sw = swing(t), mid = [(pa[0] + pb[0]) / 2 + sw * 28, (pa[1] + pb[1]) / 2];
    const A = [lerp(pa[0], mid[0], .2), lerp(pa[1], mid[1], .2) + 10], B = [lerp(pb[0], mid[0], .2), lerp(pb[1], mid[1], .2) + 10];
    // (owner 05.12: Venezuela sits HIGHER in the hammock, the face is always whole: the front lip is lower, the cloth deeper)
    const lip = [mid[0] + sw * 8, mid[1] + 290], lipTop = .25 * (A[1] + 10) + .5 * lip[1] + .25 * (B[1] + 10);
    return { pa, pb, A, B, top: [mid[0], mid[1] + 160], bot: [mid[0] + sw * 10, mid[1] + 380], lip, lipTop, sw };
  }
  function swing(t) {   // the hammock: a gentle sway; after the jolt at 2.0 a big swing that dies down
    const base = Math.sin(t * 2 * Math.PI / 2.2) * .55;
    if (t < 2.0) return base;
    const k = t - 2.0; return base + Math.sin(k * 2 * Math.PI / 1.1) * 1.6 * Math.exp(-k * .9);
  }
  const edge = (c, A, Q, B, rev) => { if (!rev) { c.moveTo(A[0], A[1]); c.quadraticCurveTo(Q[0], Q[1], B[0], B[1]); } else { c.lineTo(B[0], B[1]); c.quadraticCurveTo(Q[0], Q[1], A[0], A[1]); } };
  function hammockBack(c, t) {
    const h = hammockGeom(t);
    // cords fanning from the trunk to the fabric ends
    c.lineCap = 'round';
    for (const [P, E] of [[h.pa, h.A], [h.pb, h.B]]) for (let k = 0; k < 5; k++) { const y = E[1] - 18 + k * 13; c.strokeStyle = INK; c.lineWidth = 4.5; c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(E[0], y); c.stroke(); c.strokeStyle = '#F1E3C2'; c.lineWidth = 2; c.stroke(); }
    for (const P of [h.pa, h.pb]) { c.fillStyle = '#E9D7AE'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.ellipse(P[0], P[1], 26, 12, 0, 0, 7); c.fill(); c.stroke(); }
    // fabric
    c.save(); c.beginPath(); edge(c, [h.A[0], h.A[1] - 22], h.top, [h.B[0], h.B[1] - 22]); c.lineTo(h.B[0], h.B[1] + 22); c.quadraticCurveTo(h.bot[0], h.bot[1], h.A[0], h.A[1] + 22); c.closePath();
    c.fillStyle = '#F4ECDA'; c.fill(); c.save(); c.clip();
    const cols = ['#E8463A', '#F7C843', '#F4ECDA', '#2BB3A8', '#F4ECDA', '#E8463A', '#F7C843'];
    for (let k = 0; k < 7; k++) { const u0 = k / 7, u1 = (k + 1) / 7, q0 = [lerp(h.top[0], h.bot[0], u0), lerp(h.top[1], h.bot[1], u0)], q1 = [lerp(h.top[0], h.bot[0], u1), lerp(h.top[1], h.bot[1], u1)];
      c.fillStyle = cols[k]; c.beginPath(); c.moveTo(h.A[0], h.A[1] - 22 + 44 * u0); c.quadraticCurveTo(q0[0], q0[1], h.B[0], h.B[1] - 22 + 44 * u0); c.lineTo(h.B[0], h.B[1] - 22 + 44 * u1); c.quadraticCurveTo(q1[0], q1[1], h.A[0], h.A[1] - 22 + 44 * u1); c.closePath(); c.fill(); }
    const sh = c.createLinearGradient(0, h.top[1] - 120, 0, h.bot[1]); sh.addColorStop(0, 'rgba(60,20,40,.35)'); sh.addColorStop(.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(60,20,40,.25)'); c.fillStyle = sh; c.fillRect(h.A[0] - 50, h.top[1] - 300, h.B[0] - h.A[0] + 100, 600);
    c.restore(); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore();
    return h;
  }
  function hammockShadow(c, t) { const h = hammockGeom(t); c.fillStyle = SH; c.beginPath(); c.ellipse(h.top[0] + 60, GROUND_VE + 30, 300, 48, .04, 0, 7); c.fill(); }
  function hammockFront(c, t, h) {   // the front lip of the fabric over the lower part of the ball + the fringe
    c.save(); c.beginPath(); c.moveTo(h.A[0] + 30, h.A[1] + 10); c.quadraticCurveTo(h.lip[0], h.lip[1], h.B[0] - 30, h.B[1] + 10); c.lineTo(h.B[0], h.B[1] + 22); c.quadraticCurveTo(h.bot[0], h.bot[1], h.A[0], h.A[1] + 22); c.closePath();
    const g = c.createLinearGradient(0, h.lip[1] - 80, 0, h.bot[1]); g.addColorStop(0, '#F7C843'); g.addColorStop(.35, '#F7C843'); g.addColorStop(.36, '#E8463A'); g.addColorStop(.7, '#E8463A'); g.addColorStop(.71, '#2BB3A8'); g.addColorStop(1, '#23988F');
    c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; c.beginPath(); c.moveTo(h.A[0] + 70, h.A[1] + 28); c.quadraticCurveTo(h.lip[0], h.lip[1] + 18, h.B[0] - 70, h.B[1] + 28); c.stroke();
    // fringe under the bottom edge, swinging
    for (let k = 1; k < 22; k++) { const u = k / 22, q = qb([h.A[0], h.A[1] + 22], h.bot, [h.B[0], h.B[1] + 22], u), sw = Math.sin(t * 5 + k * .7) * 4 + h.sw * 6;
      c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + sw, q[1] + 26); c.stroke(); c.strokeStyle = ['#E8463A', '#F7C843', '#2BB3A8'][k % 3]; c.lineWidth = 3.5; c.stroke(); }
    c.restore();
  }

  // ---------- the cocktail (hurricane glass, sunrise drink, ice, lime, striped straw, paper umbrella) ----------
  // drawn around its BASE (x, y), size s (1 = 150 px tall), rot, level 0..1, straw end override (world) or null
  function cocktail(c, x, y, s, rot, level, strawTo, T) {
    const devTo = strawTo ? c.getTransform().transformPoint(new DOMPoint(strawTo[0], strawTo[1])) : null;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    const H = 150, bowl = () => { c.beginPath(); c.moveTo(-14, -34); c.bezierCurveTo(-46, -60, -26, -100, -44, -142); c.lineTo(44, -142); c.bezierCurveTo(26, -100, 46, -60, 14, -34); c.closePath(); };
    // straw (behind the umbrella), from inside the glass to the mouth or up and out
    let se = [26, -205]; if (devTo) { const q = c.getTransform().inverse().transformPoint(devTo); se = [q.x, q.y]; }
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.moveTo(6, -60); c.lineTo(14, -150); c.lineTo(se[0], se[1]); c.stroke();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.stroke(); c.save(); c.setLineDash([9, 9]); c.strokeStyle = '#E83A4A'; c.stroke(); c.restore();
    // foot and stem
    c.fillStyle = 'rgba(230,245,255,.55)'; c.strokeStyle = INK; c.lineWidth = 4.5;
    c.beginPath(); c.ellipse(0, -4, 34, 10, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-6, -6); c.lineTo(-7, -34); c.lineTo(7, -34); c.lineTo(6, -6); c.closePath(); c.fill(); c.stroke();
    // liquid
    c.save(); bowl(); c.clip();
    const top = lerp(-38, -134, cl(level));
    const g = c.createLinearGradient(0, -36, 0, -140); g.addColorStop(0, '#E8283C'); g.addColorStop(.45, '#FF7A2A'); g.addColorStop(1, '#FFD23F');
    c.fillStyle = g; const slosh = Math.sin(T * 6) * 3; c.beginPath(); c.moveTo(-60, top + slosh); c.lineTo(60, top - slosh); c.lineTo(60, 0); c.lineTo(-60, 0); c.closePath(); c.fill();
    for (let k = 0; k < 6; k++) { const bx = -22 + 9 * k, by = -40 - ((T * 60 + k * 23) % 90); if (by > top + 4) { c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(bx, by, 2.6, 0, 7); c.fill(); } }
    if (level > .25) for (const [ix, iy, a] of [[-14, top + 12, .3], [12, top + 18, -.4]]) { c.save(); c.translate(ix, iy); c.rotate(a + Math.sin(T * 3) * .1); c.fillStyle = 'rgba(225,248,255,.8)'; c.strokeStyle = 'rgba(26,20,40,.6)'; c.lineWidth = 2.5; L.rr(c, -11, -11, 22, 22, 5); c.fill(); c.stroke(); c.restore(); }
    c.restore();
    // glass: tint, rim, highlight, outline
    bowl(); c.fillStyle = 'rgba(220,240,255,.18)'; c.fill(); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-30, -126); c.bezierCurveTo(-22, -100, -36, -70, -18, -48); c.stroke();
    c.fillStyle = 'rgba(255,215,110,.55)'; c.beginPath(); c.ellipse(0, -142, 44, 9, 0, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    // lime wheel on the rim
    c.save(); c.translate(-38, -146); c.rotate(-.5); c.fillStyle = '#9BDB3C'; c.beginPath(); c.arc(0, 0, 19, 0, 7); c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#E6F7A8'; c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill(); c.strokeStyle = '#7AB82E'; c.lineWidth = 2; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); c.stroke(); } c.restore();
    // paper umbrella: stick + a cone seen from above at an angle (segments)
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-8, -110); c.lineTo(-30, -196); c.stroke(); c.strokeStyle = '#F4D7A0'; c.lineWidth = 2; c.stroke();
    c.save(); c.translate(-32, -200); c.rotate(-.35);
    for (let k = 0; k < 8; k++) { const a0 = k / 8 * Math.PI * 2, a1 = (k + 1) / 8 * Math.PI * 2; c.fillStyle = k % 2 ? '#FF5FA2' : '#3FD3C8'; c.beginPath(); c.moveTo(0, -8); c.lineTo(Math.cos(a0) * 46, Math.sin(a0) * 18); c.lineTo(Math.cos(a1) * 46, Math.sin(a1) * 18); c.closePath(); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.ellipse(0, 0, 46, 18, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-46, 0); c.lineTo(0, -8); c.lineTo(46, 0); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-14, -6, 14, 4, -.2, 0, 7); c.fill(); c.restore();
    c.restore();
  }
  function hand(c, x, y, s, a) {   // a cartoon mitt (hands appear only to hold something)
    c.save(); c.translate(x, y); c.rotate(a || 0);
    c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 4.5; c.beginPath(); c.ellipse(0, 0, s, s * .82, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-s * .75, -s * .35, s * .38, s * .3, -.6, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(26,20,40,.5)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(s * .1, -s * .5); c.lineTo(s * .15, s * .2); c.moveTo(s * .5, -s * .45); c.lineTo(s * .5, s * .2); c.stroke();
    c.restore();
  }

  // ---------- the bike, seen from above at an angle: a 3D frame (X forward, Y up, Z side) mapped to the screen ----------
  // ground point G, heading d (unit, screen), lean (rad), R wheel radius, wa wheel angle, mode 'shadow' | 'back' | 'front'
  const BIKE_R = 92, UP = .74;
  function bikeBasis(G, d, lean, mode) {
    const n = [-d[1], d[0]];
    const u = mode === 'shadow' ? [.42, .2] : [n[0] * Math.sin(lean) * UP, -Math.cos(lean) * UP + n[1] * Math.sin(lean) * UP];
    return { n, u, pt: (X, Y, Z = 0) => [G[0] + X * d[0] + Y * u[0] + Z * n[0], G[1] + X * d[1] + Y * u[1] + Z * n[1]] };
  }
  function tube(c, P, Q, w, col, mode) {
    c.lineCap = 'round';
    if (mode === 'shadow') { c.strokeStyle = SH; c.lineWidth = w + 2; c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(Q[0], Q[1]); c.stroke(); return; }
    c.strokeStyle = INK; c.lineWidth = w + 7; c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(Q[0], Q[1]); c.stroke();
    c.strokeStyle = col; c.lineWidth = w; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = w * .3; c.beginPath(); c.moveTo(P[0] - 1, P[1] - w * .2); c.lineTo(Q[0] - 1, Q[1] - w * .2); c.stroke();
  }
  function wheel(c, B, d, hubX, wa, mode) {
    const R = BIKE_R, h = B.pt(hubX, R);
    c.save(); c.transform(d[0], d[1], B.u[0] / UP, B.u[1] / UP, h[0], h[1]); c.scale(1, -UP);   // the wheel's plane: X forward, Y up
    if (mode === 'shadow') { c.strokeStyle = SH; c.lineWidth = R * .2; c.beginPath(); c.arc(0, 0, R * .9, 0, 7); c.stroke(); c.restore(); return; }
    c.lineWidth = R * .24; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, R * .9, 0, 7); c.stroke();
    c.lineWidth = R * .15; c.strokeStyle = '#33343E'; c.stroke();
    c.strokeStyle = '#5A5C68'; c.lineWidth = R * .05; for (let k = 0; k < 20; k++) { const a = wa + k / 20 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * R * .84, Math.sin(a) * R * .84); c.lineTo(Math.cos(a + .08) * R * .97, Math.sin(a + .08) * R * .97); c.stroke(); }   // tread
    c.lineWidth = R * .06; c.strokeStyle = '#D5DAE4'; c.beginPath(); c.arc(0, 0, R * .78, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(26,20,40,.7)'; c.lineWidth = R * .02; c.beginPath(); c.arc(0, 0, R * .74, 0, 7); c.stroke();
    c.strokeStyle = '#EEF1F6'; c.lineWidth = R * .022; for (let k = 0; k < 16; k++) { const a = wa + k / 16 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * R * .1, Math.sin(a) * R * .1); c.lineTo(Math.cos(a + .2) * R * .75, Math.sin(a + .2) * R * .75); c.stroke(); }
    c.fillStyle = '#A7B0BE'; c.strokeStyle = INK; c.lineWidth = R * .03; c.beginPath(); c.arc(0, 0, R * .11, 0, 7); c.fill(); c.stroke();
    // mudguard
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = R * .17; c.beginPath(); c.arc(0, 0, R * 1.06, Math.PI * .12, Math.PI * .88); c.stroke(); c.strokeStyle = '#1F5FAE'; c.lineWidth = R * .1; c.stroke();
    c.restore();
  }
  function bike(c, G, d, lean, wa, mode, o) {
    const R = BIKE_R, B = bikeBasis(G, d, lean, mode), p = (X, Y, Z) => B.pt(X * R, Y * R, (Z || 0) * R), FR = '#1F5FAE';
    const RH = p(-1.3, 1), FH = p(1.3, 1), BB = p(-.15, .85), S = p(-.62, 2.3), HB = p(1.02, 1.95), HT = p(.95, 2.45);
    if (mode === 'shadow' || mode === 'back') {
      wheel(c, B, d, -1.3 * R, wa, mode);
      tube(c, RH, BB, 11, FR, mode); tube(c, RH, S, 9, FR, mode); tube(c, BB, S, 13, FR, mode);
      // chain guard
      if (mode !== 'shadow') { const q = [p(-1.3, 1.08, .15), p(-.15, .98, .15), p(-.15, .72, .15), p(-1.3, .9, .15)]; c.fillStyle = '#2A2B36'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); q.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.closePath(); c.fill(); c.stroke(); }
      // the low step-through tube and the fork live in front: drawn with 'front'
      if (mode !== 'shadow') {   // saddle
        const sd = [p(-.95, 2.36, 0), p(-.62, 2.42, .22), p(-.3, 2.38, 0), p(-.62, 2.42, -.22)];
        c.fillStyle = '#6B3D22'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); sd.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.closePath(); c.fill(); c.stroke();
        // pedals turning
        for (const q of pedals(p, wa)) { tube(c, BB, q, 6, '#9AA3B0', mode); c.fillStyle = '#2A2B36'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(q[0], q[1], 13, 6, Math.atan2(B.n[1], B.n[0]), 0, 7); c.fill(); c.stroke(); }
        o.pedals = pedals(p, wa);
      }
    }
    if (mode === 'shadow' || mode === 'front') {
      tube(c, BB, HB, 13, FR, mode); tube(c, HB, HT, 12, FR, mode);
      wheel(c, B, d, 1.3 * R, wa, mode);
      tube(c, HB, FH, 9, '#C8CED8', mode);
      // swept-back handlebar across (Z), grips
      const bar = [p(.7, 2.62, -.62), p(.98, 2.62, -.42), p(.98, 2.62, .42), p(.7, 2.62, .62)];
      tube(c, HT, p(.98, 2.62, 0), 8, '#C8CED8', mode);
      if (mode === 'shadow') { c.strokeStyle = SH; c.lineWidth = 9; c.beginPath(); bar.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.stroke(); return; }
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); bar.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.stroke(); c.strokeStyle = '#D9DEE7'; c.lineWidth = 7; c.stroke();
      for (const v of [bar[0], bar[3]]) { c.strokeStyle = INK; c.lineWidth = 17; c.beginPath(); c.moveTo(v[0], v[1]); const w = [v[0] - d[0] * 14, v[1] - d[1] * 14]; c.lineTo(w[0], w[1]); c.stroke(); c.strokeStyle = '#6B3D22'; c.lineWidth = 11; c.stroke(); }
      // basket in front with tulips
      basket(c, p, d, o.T, o.speed || 0);
      bell(c, p(.9, 2.66, .38), o.ring || 0, o.T);
      o.grips = [bar[0], bar[3]];
    }
  }
  // the two pedals (screen points) for the wheel angle wa: the crank turns with the wheels (ratio 0.55)
  const pedals = (p, wa) => { const ph = wa * .55; return [1, -1].map(s => p(-.15 + .36 * Math.cos(ph + (s > 0 ? 0 : Math.PI)), .85 + .36 * Math.sin(ph + (s > 0 ? 0 : Math.PI)), .32 * s)); };
  // mini legs (owner 05.12): thin black threads, like the arms on the handlebar, from the bottom of the ball to the pedals;
  // they turn with the crank, so they pedal in step with the wheels; a tiny round foot on each pedal
  function legs(c, nl, o) {
    if (!o.pedals) return;
    const cx = nl.x + (nl.dx || 0), cy = nl.y - nl.air + (nl.dy || 0), r = nl.r, a = nl.rot || 0;
    o.pedals.forEach((q, i) => {
      const s = i ? 1 : -1, hx = cx + Math.sin(a) * r * .02 + Math.cos(a) * s * .22 * r, hy = cy - Math.cos(a) * r * .02 + Math.sin(a) * s * .22 * r - r * .06;
      c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + q[0]) / 2 + s * 10, (hy + q[1]) / 2 + 6, q[0], q[1] - 4); c.stroke();
      // wooden clogs (klompen, outfits 06.12): yellow wood, the toe turned up, a painted red tulip stripe, a highlight
      const fx = q[0] + 4, fy = q[1] - 6, fs = Math.max(1, r / 218);
      c.save(); c.translate(fx, fy); c.scale(fs, fs); c.lineWidth = 3; c.strokeStyle = INK;
      c.beginPath(); c.moveTo(-16, 4); c.quadraticCurveTo(-18, -8, -8, -10); c.lineTo(8, -9); c.quadraticCurveTo(20, -10, 27, -17); c.quadraticCurveTo(28, -5, 20, 4); c.closePath();
      const cg = c.createLinearGradient(0, -14, 0, 5); cg.addColorStop(0, '#FFE07A'); cg.addColorStop(1, '#D9A535'); c.fillStyle = cg; c.fill(); c.stroke();
      c.fillStyle = '#4A3412'; c.beginPath(); c.ellipse(-6, -9, 7, 2.6, 0, 0, 7); c.fill();
      c.strokeStyle = '#E2353B'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(6, -5); c.quadraticCurveTo(12, -8, 17, -6); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(14, -10, 4, 1.6, -.4, 0, 7); c.fill();
      c.restore();
    });
  }
  function basket(c, p, d, T, speed) {
    const X0 = 1.12, X1 = 1.72, Y0 = 1.98, Y1 = 2.55, Z = .44;
    const V = (x, y, z) => p(x, y, z), quad = (q, col) => { c.fillStyle = col; c.beginPath(); q.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); };
    const weave = (q) => { c.save(); c.beginPath(); q.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.closePath(); c.clip(); c.strokeStyle = 'rgba(110,60,20,.55)'; c.lineWidth = 3; for (let k = 1; k < 5; k++) { const a = [lerp(q[0][0], q[3][0], k / 5), lerp(q[0][1], q[3][1], k / 5)], b = [lerp(q[1][0], q[2][0], k / 5), lerp(q[1][1], q[2][1], k / 5)]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } for (let k = 1; k < 7; k++) { const a = [lerp(q[0][0], q[1][0], k / 7), lerp(q[0][1], q[1][1], k / 7)], b = [lerp(q[3][0], q[2][0], k / 7), lerp(q[3][1], q[2][1], k / 7)]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } c.restore(); };
    const back = [V(X0, Y1, -Z), V(X1, Y1, -Z), V(X1, Y0, -Z), V(X0, Y0, -Z)], front = [V(X0, Y1, Z), V(X1, Y1, Z), V(X1, Y0, Z), V(X0, Y0, Z)];
    const sideA = [V(X1, Y1, -Z), V(X1, Y1, Z), V(X1, Y0, Z), V(X1, Y0, -Z)], sideB = [V(X0, Y1, -Z), V(X0, Y1, Z), V(X0, Y0, Z), V(X0, Y0, -Z)];
    const topQ = [V(X0, Y1, -Z), V(X1, Y1, -Z), V(X1, Y1, Z), V(X0, Y1, Z)];
    quad(topQ, '#5A3517');
    // tulips inside, swaying with the ride
    const cols = [['#FF3B4E', '#B5122A'], ['#FFD23F', '#D99A10'], ['#FF8FC8', '#D0437F']];
    for (let k = 0; k < 3; k++) {
      const z = (-.25 + .25 * k), b0 = V((X0 + X1) / 2 + (k - 1) * .1, Y1 - .05, z), sw = Math.sin(T * 7 + k * 2) * (3 + 6 * speed) - speed * 6 * d[0];
      const top = [b0[0] + sw + (k - 1) * 14, b0[1] - 74 - 10 * (k % 2)];
      c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(b0[0], b0[1]); c.quadraticCurveTo(b0[0] + sw * .3, (b0[1] + top[1]) / 2, top[0], top[1]); c.stroke(); c.strokeStyle = '#3FA34D'; c.lineWidth = 4.5; c.stroke();
      c.fillStyle = '#4DB85A'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(b0[0] + (k - 1) * 10 + 8, b0[1] - 30, 7, 20, .5 * (k - 1) + .3, 0, 7); c.fill(); c.stroke();
      const g = c.createLinearGradient(top[0], top[1] - 26, top[0], top[1] + 8); g.addColorStop(0, cols[k][0]); g.addColorStop(1, cols[k][1]);
      c.fillStyle = g; c.beginPath(); c.moveTo(top[0] - 15, top[1] - 20); c.lineTo(top[0] - 7, top[1] - 10); c.lineTo(top[0], top[1] - 24); c.lineTo(top[0] + 7, top[1] - 10); c.lineTo(top[0] + 15, top[1] - 20); c.quadraticCurveTo(top[0] + 17, top[1] + 6, top[0], top[1] + 6); c.quadraticCurveTo(top[0] - 17, top[1] + 6, top[0] - 15, top[1] - 20); c.closePath(); c.fill(); c.lineWidth = 3.5; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(top[0] - 6, top[1] - 6, 3, 7, .2, 0, 7); c.fill();
    }
    // the visible outer faces (the ones nearer the camera: larger screen y)
    const faces = [[front, '#D2984F'], [back, '#C38943'], [sideA, '#B8803C'], [sideB, '#B8803C']].sort((a, b) => (a[0][0][1] + a[0][2][1]) - (b[0][0][1] + b[0][2][1]));
    for (const [q, col] of faces.slice(2)) { quad(q, col); weave(q); }
    c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); topQ.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1])); c.closePath(); c.stroke(); c.strokeStyle = '#E3AE66'; c.lineWidth = 3; c.stroke();
  }
  function bell(c, P, ring, T) {
    const sh = ring > 0 ? Math.sin(T * 70) * 5 * ring : 0;
    c.save(); c.translate(P[0] + sh, P[1] - 4); c.rotate(sh * .04);
    const g = c.createRadialGradient(-6, -8, 2, 0, 0, 22); g.addColorStop(0, '#FFF3B0'); g.addColorStop(.5, '#F5C93A'); g.addColorStop(1, '#B9861A');
    c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 0, 17, Math.PI, 0); c.lineTo(17, 4); c.lineTo(-17, 4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#B9861A'; c.beginPath(); c.ellipse(0, 4, 17, 5, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#FFF'; c.beginPath(); c.ellipse(-6, -8, 4, 2.5, -.5, 0, 7); c.fill();
    c.fillStyle = '#D9DEE7'; c.beginPath(); c.moveTo(12, -2); c.lineTo(30, -10 - 6 * ring); c.lineTo(32, -4 - 6 * ring); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  // ---------- crab (seen from above), seagull (with its shadow), towel, sun ----------
  function crab(c, x, y, s, t, walk, claw) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(110,70,20,.3)'; c.beginPath(); c.ellipse(8, 14, 46, 18, 0, 0, 7); c.fill();
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {   // legs, alternating gait
      const ph = Math.sin(walk * Math.PI * 2 + k * 1.6 + (sd > 0 ? Math.PI : 0)), a = sd * (.35 + k * .28) + ph * .22, x0 = sd * 22, y0 = -2 + k * 6;
      const k1 = [x0 + sd * 22 * Math.cos(a * .6), y0 + 10 * Math.sin(Math.abs(a)) - 8], k2 = [k1[0] + sd * 16, k1[1] + 16 + ph * 4];
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(x0, y0); c.lineTo(k1[0], k1[1]); c.lineTo(k2[0], k2[1]); c.stroke(); c.strokeStyle = '#E8502E'; c.lineWidth = 4; c.stroke();
    }
    for (const sd of [-1, 1]) {   // claws
      const op = claw * (.5 + .5 * Math.sin(t * 9 + sd)), ax = sd * 30, ay = -22;
      c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(sd * 14, -14); c.lineTo(ax, ay); c.stroke(); c.strokeStyle = '#E8502E'; c.lineWidth = 5; c.stroke();
      c.save(); c.translate(ax + sd * 4, ay - 8); c.rotate(sd * .3);
      c.fillStyle = '#F2603A'; c.strokeStyle = INK; c.lineWidth = 3.5;
      c.beginPath(); c.ellipse(0, 0, 11, 15, 0, 0, 7); c.fill(); c.stroke();
      c.save(); c.rotate(-sd * (.3 + .5 * op)); c.beginPath(); c.ellipse(-sd * 6, -14, 5, 12, -sd * .2, 0, 7); c.fill(); c.stroke(); c.restore();
      c.save(); c.rotate(sd * (.3 + .4 * op)); c.beginPath(); c.ellipse(sd * 5, -15, 4.5, 11, sd * .2, 0, 7); c.fill(); c.stroke(); c.restore();
      c.restore();
    }
    const g = c.createRadialGradient(-8, -10, 4, 0, 0, 34); g.addColorStop(0, '#FF8A5C'); g.addColorStop(1, '#C9361F');
    c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 32, 23, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,220,190,.6)'; for (const [a, b] of [[-12, 4], [10, 7], [2, -6]]) { c.beginPath(); c.arc(a, b, 2.6, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-12, -11, 9, 4, -.3, 0, 7); c.fill();
    for (const sd of [-1, 1]) { const ex = sd * 9, ey = -28 - Math.abs(Math.sin(t * 5)) * 2; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(sd * 6, -18); c.lineTo(ex, ey); c.stroke(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(ex, ey, 6.5, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(ex + sd * 1.5, ey + 1, 3, 0, 7); c.fill(); }
    c.restore();
  }
  function gull(c, t, shadowOnly) {
    const u = seg(t, .15, .15 + GULL[0]); if (u <= 0 || u >= 1) return;
    const x = lerp(GULL[1][0], GULL[2][0], u), y = lerp(GULL[1][1], GULL[2][1], u) + Math.sin(u * 7) * 18, flap = Math.sin(t * 2 * Math.PI * 2.6), dir = Math.atan2(GULL[2][1] - GULL[1][1], GULL[2][0] - GULL[1][0]);
    const draw = (sh) => {
      c.save(); c.translate(sh ? x + 90 : x, sh ? y + 170 : y); c.rotate(dir + Math.PI); c.scale(1.45, 1.45);   // beak points along the flight
      const span = 92 * (.75 + .25 * Math.abs(flap)), lift = flap * 22;
      if (sh) c.fillStyle = SH;
      for (const sd of [-1, 1]) {
        c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-4, sd * span * .5 - lift * sd * .3, -26, sd * span); c.quadraticCurveTo(-18, sd * span * .45, 10, sd * 10); c.closePath();
        if (!sh) { c.fillStyle = '#F4F6FA'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); c.save(); c.clip(); c.fillStyle = '#2C2D38'; c.beginPath(); c.arc(-26, sd * span, 24, 0, 7); c.fill(); c.fillStyle = '#B9C2D0'; c.beginPath(); c.ellipse(-6, sd * span * .3, 9, span * .25, 0, 0, 7); c.fill(); c.restore(); }
        else c.fill();
      }
      c.beginPath(); c.ellipse(0, 0, 30, 11, 0, 0, 7);
      if (!sh) { c.fillStyle = '#FFFFFF'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#F2B233'; c.beginPath(); c.moveTo(-28, -3); c.lineTo(-42, 0); c.lineTo(-28, 3); c.closePath(); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(-20, -5, 2.2, 0, 7); c.arc(-20, 5, 2.2, 0, 7); c.fill(); c.fillStyle = '#C9D0DB'; c.beginPath(); c.moveTo(26, -6); c.lineTo(40, 0); c.lineTo(26, 6); c.closePath(); c.fill(); c.stroke(); }
      else c.fill();
      c.restore();
    };
    if (shadowOnly) draw(true); else draw(false);
  }
  function towel(c, k, T) {   // lying on the sand, unrolling from the corner o along u (k 0..1); NL colours + fringe
    if (k <= 0) return;
    const { o, u, v } = TOWEL, e = ease.o(k), U = [u[0] * e, u[1] * e];
    const corner = (a, b) => [o[0] + U[0] * a + v[0] * b, o[1] + U[1] * a + v[1] * b];
    const s0 = corner(0, 0), s1 = corner(1, 0), s2 = corner(1, 1), s3 = corner(0, 1);
    const cols = ['#E0302E', '#FFFFFF', '#1F4EA8'];
    for (let j = 0; j < 3; j++) { const a = corner(0, j / 3), b = corner(1, j / 3), cc = corner(1, (j + 1) / 3), d = corner(0, (j + 1) / 3); c.fillStyle = cols[j]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(cc[0], cc[1]); c.lineTo(d[0], d[1]); c.closePath(); c.fill(); }
    c.save(); c.beginPath(); c.moveTo(s0[0], s0[1]); c.lineTo(s1[0], s1[1]); c.lineTo(s2[0], s2[1]); c.lineTo(s3[0], s3[1]); c.closePath(); c.clip();
    c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 2; for (let i = 0; i < 30; i++) { const a = corner(i / 30, 0), b = corner(i / 30, 1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }   // terry texture
    const g = c.createLinearGradient(s0[0], s0[1], s2[0], s2[1]); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,40,.15)'); c.fillStyle = g; c.fillRect(-200, 1300, 1200, 800);
    c.restore();
    c.lineWidth = 4.5; c.strokeStyle = INK; c.lineJoin = 'round'; c.beginPath(); c.moveTo(s0[0], s0[1]); c.lineTo(s1[0], s1[1]); c.lineTo(s2[0], s2[1]); c.lineTo(s3[0], s3[1]); c.closePath(); c.stroke();
    // fringe at the fixed end
    for (let i = 0; i <= 10; i++) { const a = corner(0, i / 10); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0] - u[0] / 290 * 14, a[1] - u[1] / 290 * 14 + 2); c.stroke(); }
    // the roll still unrolling: a cylinder across the towel at its moving end
    if (k < 1) {
      const rr = 12 + 26 * (1 - e), a = corner(1, 0), b = corner(1, 1), up = [0, -rr * .9];
      c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 2 * rr + 8; c.beginPath(); c.moveTo(a[0] + up[0], a[1] + up[1]); c.lineTo(b[0] + up[0], b[1] + up[1]); c.stroke();
      const g2 = c.createLinearGradient(a[0], a[1] - 2 * rr, a[0], a[1]); g2.addColorStop(0, '#FF6A5E'); g2.addColorStop(1, '#A81E22'); c.strokeStyle = g2; c.lineWidth = 2 * rr; c.stroke();
      for (const P of [a, b]) { c.fillStyle = '#F6F3EC'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(P[0] + up[0], P[1] + up[1], rr * .55, rr, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#1F4EA8'; c.lineWidth = 2.5; c.beginPath(); for (let q = 0; q < 14; q++) { const ang = q * .9, rad = rr * .9 * q / 14; c.lineTo(P[0] + up[0] + Math.cos(ang) * rad * .55, P[1] + up[1] + Math.sin(ang) * rad); } c.stroke(); }
      c.restore();
    }
  }
  function sun(c, t) {   // screen space, the top-left corner: glow, slowly turning rays, a glossy disc
    const X = 70, Y = 330, R = 92;
    c.save();
    let g = c.createRadialGradient(X, Y, R * .5, X, Y, 620); g.addColorStop(0, 'rgba(255,236,150,.55)'); g.addColorStop(.4, 'rgba(255,214,120,.18)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1100);
    c.translate(X, Y); c.rotate(t * .28);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, Lr = k % 2 ? 230 : 330, w = k % 2 ? .07 : .1;
      const gr = c.createLinearGradient(0, 0, Math.cos(a) * Lr, Math.sin(a) * Lr); gr.addColorStop(0, 'rgba(255,230,120,.55)'); gr.addColorStop(1, 'rgba(255,230,120,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(Math.cos(a - w) * R * 1.05, Math.sin(a - w) * R * 1.05); c.lineTo(Math.cos(a) * Lr, Math.sin(a) * Lr); c.lineTo(Math.cos(a + w) * R * 1.05, Math.sin(a + w) * R * 1.05); c.closePath(); c.fill(); }
    c.rotate(-t * .28);
    g = c.createRadialGradient(-R * .3, -R * .3, R * .1, 0, 0, R); g.addColorStop(0, '#FFFBD0'); g.addColorStop(.55, '#FFD94A'); g.addColorStop(1, '#FFA62B');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * (1 + .02 * Math.sin(t * 4)), 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#E0751B'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-R * .35, -R * .4, R * .28, R * .13, -.6, 0, 7); c.fill();
    c.restore();
  }

  // ---------- the bike's path (cubic Bézier, arc length), timing ----------
  const BZ = [[1270, 1380], [1010, 1450], [780, 1620], [650, 1775]], RIDE = [.4, 2.0];
  const bz = u => { const v = 1 - u; return [0, 1].map(k => v * v * v * BZ[0][k] + 3 * v * v * u * BZ[1][k] + 3 * v * u * u * BZ[2][k] + u * u * u * BZ[3][k]); };
  const TAB = []; { let acc = 0, pv = bz(0); for (let i = 0; i <= 400; i++) { const q = bz(i / 400); acc += Math.hypot(q[0] - pv[0], q[1] - pv[1]); TAB.push([acc, i / 400]); pv = q; } }
  const LEN = TAB[TAB.length - 1][0];
  const uAt = s => { if (s <= 0) return 0; let lo = 0, hi = TAB.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (TAB[m][0] >= s) hi = m; else lo = m; } const i = hi; const [a, ua] = TAB[i - 1], [b, ub] = TAB[i]; return lerp(ua, ub, (s - a) / (b - a || 1)); };
  const distAt = t => { const u = seg(t, RIDE[0], RIDE[1]); return LEN * (1 - Math.pow(1 - u, 2.3)); };   // enters at speed, brakes to a stop
  const BSC = new Map();
  function bikeState(t) { const key = Math.round(t * 1e4); let v = BSC.get(key); if (!v) { v = bikeState0(t); if (BSC.size > 5000) BSC.clear(); BSC.set(key, v); } return v; }
  function bikeState0(t) {
    const s = distAt(t), u = uAt(s), G = bz(u), q = bz(Math.min(1, u + .004)), q0 = bz(Math.max(0, u - .004)), d0 = [q[0] - q0[0], q[1] - q0[1]], l = Math.hypot(d0[0], d0[1]), d = [d0[0] / l, d0[1] / l];
    const sp = (distAt(t + 1 / 120) - distAt(t - 1 / 120)) * 60;   // px/s
    const ang = a => { const uu = uAt(distAt(a)), qa = bz(Math.min(1, uu + .004)), qb2 = bz(Math.max(0, uu - .004)); return Math.atan2(qa[1] - qb2[1], qa[0] - qb2[0]); };
    let turn = ang(t + .03) - ang(t - .03); if (turn > Math.PI) turn -= 2 * Math.PI; if (turn < -Math.PI) turn += 2 * Math.PI;
    const lean = cl(-turn / .06 * .22 * Math.min(1, sp / 300), -.32, .32);
    return { G, d, s, sp, lean, wa: -s / BIKE_R };
  }

  // ---------- the camera ----------
  const FOC = [560, 1560];
  function camera(t) {
    const z = 1 + .06 * ease.io(seg(t, 0, 1.6)) + .014 * seg(t, 1.6, 4);
    let sx = 0, sy = 0; if (t >= 2.0 && t < 2.35) { const [a, b] = L.tremor(t, 7, 2.2 * (1 - seg(t, 2.0, 2.35))); sx = a; sy = b; }
    return { z, sx, sy };
  }

  // ---------- characters ----------
  const snapAt = (t, t0, a, peak, hold) => { const sn = seg(t, t0, t0 + .1); return sn < .5 ? lerp(a, peak, ease.o(sn / .5)) : lerp(peak, hold, ease.io((sn - .5) / .5)); };
  function veBall(t, h) {
    const shock = t >= 2.0, sk = shock ? snapAt(t, 2.0, 0, 1.12, 1) : 0, rt = t - 2.0;
    const br = Math.sin(t * 2 * Math.PI / 1.25);
    const r = 226, x = h.top[0] + 6, contact = h.lipTop + .22 * r;   // the mouth stays above the lip of the cloth
    let air = GROUND_VE - contact;
    if (shock) air += 120 * Math.sin(Math.PI * cl(rt / .42)) * (rt < .42 ? 1 : 0) + (rt >= .42 && rt < .62 ? -14 * Math.sin(Math.PI * (rt - .42) / .2) : 0);   // jumps up in the hammock, plops back
    const b = { id: 'VE', x, y: GROUND_VE, r, air, T: t, seed: 11, sy: 1 + .03 * br, sx: 1 - .015 * br, rot: .05 * h.sw + .02 * Math.sin(t * 1.3), boil: 1.1 };
    if (!shock) {   // bliss: shades on, a lazy smile, the sip
      const sip = seg(t, .3, 1.6), sp = Math.sin(Math.PI * sip);
      b.happy = .9; b.lid = 0; b.shadesDark = .82; b.props = [L.glasses(1)];
      b.mouth = sp > .35 ? { kind: 'O', k: .32 + .05 * Math.sin(t * 20), y: .5, x: .12 } : { kind: 'smile', k: .8 + .1 * Math.sin(t * 2), y: .5 };
      b.brows = { kind: 'up', k: .35 + .1 * Math.sin(t * 1.7) };
      b.cheek = 1;
    } else {
      const k = cl(sk);
      b.props = [L.glasses(snapAt(t, 2.0, 1, -.55, -.32))];
      b.eye = lerp(1, 2.15, sk) * (1 + .03 * Math.sin(t * 31)); b.pupil = lerp(.42, .26, k); b.veins = .55 * k; b.happy = 0;
      b.look = [.55, .62]; b.pj = [Math.sin(t * 47) * 2, Math.cos(t * 53) * 2];
      b.mouth = { kind: 'O', k: .95 * sk + .05 * Math.sin(t * 25), y: .4, h: .95 };
      b.brows = { kind: 'raise', k: 1.1 * k };
      if (rt > .1) { const [dx, dy] = L.tremor(t, 13, .8); b.dx = dx; b.dy = dy; }
      b.fx = { shake: rt > .1 ? .9 : 0, sweat: [{ k: seg(t, 2.25, 3.35), a0: -2.3, a1: -1.6, side: 1 }, { k: seg(t, 2.6, 3.8), a0: -2.5, a1: -1.4, side: -1, size: .8 }] };
      b.sy *= 1 + .06 * Math.sin(Math.PI * cl(rt / .2)); b.sx *= 1 - .05 * Math.sin(Math.PI * cl(rt / .2));
    }
    return b;
  }
  function nlBall(t, bs) {
    if (t < RIDE[0]) return null;
    const B = bikeBasis(bs.G, bs.d, bs.lean, 'back'), seatG = B.pt(-.62 * BIKE_R, 0), seat = B.pt(-.62 * BIKE_R, 2.38 * BIKE_R);
    const stopK = seg(t, 1.86, 2.4), lurch = Math.sin(Math.PI * stopK) * (1 - stopK);
    const bob = Math.sin(t * 2 * Math.PI * 2.1) * (bs.sp > 40 ? 5 : 0), br = Math.sin(t * 2 * Math.PI / 1.1);
    const b = { id: 'NL', r: 218, x: seat[0], y: seatG[1], air: seatG[1] - seat[1] - 30 + bob, T: t, seed: 5, sy: 1 + .03 * br, sx: 1 - .015 * br,
      rot: bs.lean * .6 + lurch * .22 * Math.sign(bs.d[0]) + .03 * Math.sin(t * 1.9) + .015 * Math.cos(t * 3.3), lid: L.blink(t + .7, 5), pj: L.saccade(t, 5, 3) };
    const ve = [560, 760];
    b.look = [cl((ve[0] - b.x) / 300, -1, 1) * .8, -.55];
    if (t < 2.05) {   // riding in, ringing, grinning
      b.mouth = { kind: 'smirk', k: 1, y: .48 }; b.brows = { kind: 'up', k: .7 };
    } else {   // stopped: pleased smile, eyes squeezed for a moment, then watches Venezuela
      const hap = seg(t, 2.1, 2.25) * (1 - seg(t, 2.75, 2.9));
      b.happy = hap; b.mouth = { kind: 'smile', k: 1, y: .48, w: 1.15 }; b.brows = { kind: 'up', k: .9 };
      if (t > 2.3 && t < 3.0) b.look = [-.9, .3];   // looks at the towel she throws
    }
    return b;
  }

  // ---------- one frame ----------
  let STATIC = null, Q = 1;
  let shc = null; const SH = '#5E3A10';
  function setup(scale) { Q = scale * 1.15; STATIC = buildStatic(Q); const w = Math.round(1080 * scale), h = Math.round(1920 * scale); band = new OffscreenCanvas(w, h).getContext('2d'); shc = new OffscreenCanvas(Math.round(w / 4), Math.round(h / 4)).getContext('2d'); }
  const balls = [];
  function paint(c, t, ks, po = {}) {
    const cam = camera(t); if (po.shake) { cam.sx += po.shake[0]; cam.sy += po.shake[1]; }
    c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = '#1560C8'; c.fillRect(0, 0, 1080, 1920);
    const world = () => c.setTransform(ks * cam.z, 0, 0, ks * cam.z, ks * (FOC[0] * (1 - cam.z) + cam.sx), ks * (FOC[1] * (1 - cam.z) + cam.sy));
    world();
    c.drawImage(STATIC, ST.x0, ST.y0, ST.w, ST.h);
    sea(c, t); world();
    const bs = bikeState(t);
    // ground layer: tracks, shadows, towel, landed cocktail, crab
    if (t > RIDE[0]) {
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      for (const off of [-1.3, 1.3]) { c.beginPath(); for (let s = 0; s <= bs.s; s += 8) { const u = uAt(s), G = bz(u), q = bz(Math.min(1, u + .004)), q0 = bz(Math.max(0, u - .004)), l = Math.hypot(q[0] - q0[0], q[1] - q0[1]), d = [(q[0] - q0[0]) / l, (q[1] - q0[1]) / l]; c.lineTo(G[0] + d[0] * off * BIKE_R, G[1] + d[1] * off * BIKE_R); } c.strokeStyle = 'rgba(150,105,55,.5)'; c.lineWidth = 11; c.stroke(); c.strokeStyle = 'rgba(255,240,210,.35)'; c.lineWidth = 3; c.stroke(); }
      c.restore();
    }
    // all ground shadows: one solid low-res layer (¼ size), laid over the sand semi-transparent — soft edges, no blur filter
    const sx = shc.canvas.width / 1080; shc.setTransform(1, 0, 0, 1, 0, 0); shc.clearRect(0, 0, shc.canvas.width, shc.canvas.height);
    shc.setTransform(sx * cam.z, 0, 0, sx * cam.z, sx * (FOC[0] * (1 - cam.z) + cam.sx), sx * (FOC[1] * (1 - cam.z) + cam.sy));
    for (const p of PALMS) palmShadow(shc, p, t);
    hammockShadow(shc, t); cockShadow(shc, t); gull(shc, t, true);
    if (t > RIDE[0]) bike(shc, bs.G, bs.d, 0, bs.wa, 'shadow', {});
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .27; c.imageSmoothingQuality = 'high'; c.drawImage(shc.canvas, 0, 0, c.canvas.width, c.canvas.height); c.restore();
    towel(c, seg(t, TOWEL.t0 + .3, TOWEL.t1), t);
    cocktailGround(c, t);
    crabNow(c, t);
    // dust from the rear wheel
    dust(c, t);
    // palms (trunks), hammock + Venezuela, crowns
    for (const p of PALMS) crown(c, p, t, 'back');
    for (const p of PALMS) trunk(c, p, t);
    const h = hammockBack(c, t);
    const ve = veBall(t, h); balls.length = 0; balls.push(ve);
    // the hand with the cocktail behind the ball? no: in front, at the right side
    L.ball(c, ve);
    hammockFront(c, t, h);
    veHand(c, t, ve);
    for (const p of PALMS) crown(c, p, t, 'front');
    // Netherlands on the bike
    if (t > RIDE[0]) {
      const o = { T: t, ring: ringK(t), speed: cl(bs.sp / 500) };
      bike(c, bs.G, bs.d, bs.lean, bs.wa, 'back', o);
      const nl = nlBall(t, bs); balls.push(nl); legs(c, nl, o); L.ball(c, nl);
      bike(c, bs.G, bs.d, bs.lean, bs.wa, 'front', o);
      nlHands(c, t, nl, o);
      throwRoll(c, t, nl);
    }
    cocktailFlying(c, t);
    gull(c, t);
    texts(c, t, ve, bs);
    // screen space: sun, warm light, vignette, header, label
    c.setTransform(ks, 0, 0, ks, 0, 0);
    sun(c, t);
    c.save(); c.globalCompositeOperation = 'soft-light'; const wg = c.createLinearGradient(0, 0, 1080, 1920); wg.addColorStop(0, 'rgba(255,190,90,.55)'); wg.addColorStop(1, 'rgba(255,150,80,.25)'); c.fillStyle = wg; c.fillRect(0, 0, 1080, 1920); c.restore();
    ART.vignette(c, .8);
    if (po.hud !== false) { ART.header(c, { A: 'NL', B: 'VE', num: '27 KM', red: 1 }); ART.place(c, 'ARUBA'); }
  }
  // the Netherlands on the bike, standalone (the close-up of pair 2 on the map): ground point G (screen), heading d,
  // ball size r (the bike scales with it), time T, how far ridden `dist` (wheels + pedals), ring 0..1
  function rider(c, G, r, T, dist, ring, look) {
    const s = r / 218, d = [1, .18], l = Math.hypot(d[0], d[1]); d[0] /= l; d[1] /= l;
    c.save(); c.translate(G[0], G[1]); c.scale(s, s); c.translate(-G[0], -G[1]);
    const bs = { G, d, lean: .05 * Math.sin(T * 2.3), sp: 300, wa: -dist / BIKE_R, s: dist };
    c.save(); c.globalAlpha = .3; bike(c, G, d, 0, bs.wa, 'shadow', {}); c.restore();
    const o = { T, ring, speed: .6 };
    bike(c, G, d, bs.lean, bs.wa, 'back', o);
    const nl = nlBall(T + .45, bs); nl.look = look || [.6, -.2]; nl.mouth = { kind: 'smile', k: 1, y: .48, w: 1.1 }; nl.happy = ring > .5 ? 1 : 0;
    legs(c, nl, o); L.ball(c, nl);
    bike(c, G, d, bs.lean, bs.wa, 'front', o);
    nlHands(c, 0, nl, o);
    c.restore();
    return nl;
  }
  const ringK = t => Math.max(0, 1 - Math.abs(t - 1.12) / .16) + Math.max(0, 1 - Math.abs(t - 1.42) / .16);
  function dust(c, t) {
    for (let ts = RIDE[0]; ts < Math.min(t, RIDE[1] + .2); ts += 1 / 40) {
      const age = t - ts; if (age > .75 || age < 0) continue;
      const st = bikeState(ts); if (st.sp < 30) continue;
      const B = bikeBasis(st.G, st.d, 0, 'back'), P = B.pt(-1.3 * BIKE_R, 0), j = Math.round(ts * 40), k = age / .75, brake = ts > 1.6 ? 1.8 : 1;
      const x = P[0] - st.d[0] * age * 60 + (rnd(j) - .5) * 40 * k, y = P[1] - st.d[1] * age * 60 - age * 70 + (rnd(j + 5) - .5) * 20, R = (10 + 46 * ease.o(k)) * brake * (.6 + .4 * rnd(j * 3));
      c.fillStyle = `rgba(240,215,165,${.55 * (1 - k)})`; c.strokeStyle = `rgba(120,85,40,${.35 * (1 - k)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.stroke();
    }
  }
  // Venezuela's hand + cocktail: resting on the belly → sip (0.3–1.6) → flies off at 2.1
  function veHand(c, t, ve) {
    if (t >= COCK[0]) { if (t < COCK[0] + .25) hand(c, ve.x + ve.r * .98 + (ve.dx || 0), ve.y - ve.air - ve.r * .55 + (ve.dy || 0) - 60 * seg(t, 2.1, 2.3), 26, -.6); return; }
    const sip = Math.sin(Math.PI * seg(t, .3, 1.6)), cx = ve.x, cy = ve.y - ve.air - ve.r;
    const hx = cx + ve.r * lerp(.92, .55, sip), hy = cy + ve.r * lerp(.5, .42, sip);
    const mouth = [cx + ve.r * .12, cy + ve.r * .5];
    const level = lerp(.82, .62, seg(t, .5, 1.4));
    cocktail(c, hx + 6, hy + 66, .72, lerp(.08, -.12, sip), level, sip > .35 ? mouth : null, t);
    hand(c, hx, hy + 36, 26, -.3);
  }
  // cocktail in flight 2.1–3.3 (≥1 s visible), then lying in the sand with a splash stain
  function cockPos(t) {
    const u = seg(t, COCK[0], COCK[1]), P0 = [880, 900], g0 = [900, GROUND_VE + 40];
    const gx = lerp(g0[0], LAND[0], u), gy = lerp(g0[1], LAND[1], u), h = lerp(GROUND_VE + 40 - P0[1], 0, u) + 380 * 4 * u * (1 - u);
    return { u, x: gx, y: gy - h, gx, gy, h };
  }
  function cocktailFlying(c, t) {
    if (t < COCK[0] || t >= COCK[1]) return;
    const p = cockPos(t), rot = .1 + p.u * Math.PI * 2.6, s = .72 * (1 + p.h * .0007);
    // droplets spilling from the rim along the way
    for (let ts = COCK[0] + .05; ts < t; ts += 1 / 30) { const age = t - ts; if (age > .45) continue; const q = cockPos(ts), j = Math.round(ts * 30), a = rnd(j) * 6.28, k = age / .45;
      c.fillStyle = `rgba(255,${120 + 80 * rnd(j + 1) | 0},40,${.9 * (1 - k)})`; c.strokeStyle = `rgba(26,20,40,${.6 * (1 - k)})`; c.lineWidth = 2; c.beginPath(); c.arc(q.x + Math.cos(a) * 60 * k, q.y - 80 + Math.sin(a) * 40 * k + 200 * k * k, 7 * (1 - k * .5), 0, 7); c.fill(); c.stroke(); }
    cocktail(c, p.x, p.y + 50, s, rot, lerp(.6, .25, p.u), null, t);
    // the ice cube that fell out
    if (p.u > .25) { const v = (p.u - .25) / .75, x = lerp(p.x, LAND[0] + 70, v), y = lerp(p.y, LAND[1] + 30, v) - 160 * 4 * v * (1 - v); c.save(); c.translate(x, y); c.rotate(t * 9); c.fillStyle = 'rgba(225,248,255,.9)'; c.strokeStyle = INK; c.lineWidth = 3; L.rr(c, -12, -12, 24, 24, 5); c.fill(); c.stroke(); c.restore(); }
  }
  function cockShadow(c, t) { if (t < COCK[0] || t >= COCK[1]) return; const p = cockPos(t), k = 1 / (1 + p.h / 300); c.fillStyle = SH; c.beginPath(); c.ellipse(p.gx + 20, p.gy + 6, 40 * k, 14 * k, 0, 0, 7); c.fill(); }
  function cocktailGround(c, t) {
    if (t < COCK[1]) return;
    const k = seg(t, COCK[1], COCK[1] + .3), rt = t - COCK[1];
    // stain spreading in the sand
    c.save(); c.fillStyle = `rgba(214,90,40,${.45 * ease.o(k)})`; c.beginPath();
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, R = (60 + 22 * rnd(i * 3.3)) * ease.o(k); c.lineTo(LAND[0] + 40 + Math.cos(a) * R * 1.4, LAND[1] + 10 + Math.sin(a) * R * .55); } c.closePath(); c.fill(); c.restore();
    // splash: sand puffs + orange drops flying out
    if (rt < .7) for (let i = 0; i < 12; i++) { const a = -Math.PI * (.1 + .8 * rnd(i * 7.1)), v = 160 + 120 * rnd(i * 2.2), kk = rt / .7, x = LAND[0] + 30 + Math.cos(a) * v * kk * 1.4, y = LAND[1] + Math.sin(a) * v * kk + 300 * kk * kk;
      c.fillStyle = i % 2 ? `rgba(255,140,50,${1 - kk})` : `rgba(240,215,165,${.8 * (1 - kk)})`; c.strokeStyle = `rgba(26,20,40,${.5 * (1 - kk)})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, i % 2 ? 7 : 16 + 20 * kk, 0, 7); c.fill(); c.stroke(); }
    // the glass lying on its side, a little bounce + rock
    const bounce = rt < .3 ? 34 * Math.sin(Math.PI * rt / .3) : 0, rock = Math.sin(rt * 14) * .12 * Math.exp(-rt * 4);
    cocktail(c, LAND[0], LAND[1] - bounce, .72, 1.75 + rock, .12, null, t);
    // the ice cube nearby
    c.save(); c.translate(LAND[0] + 70, LAND[1] + 30); c.rotate(.4); c.fillStyle = 'rgba(225,248,255,.9)'; c.strokeStyle = INK; c.lineWidth = 3; L.rr(c, -12, -12, 24, 24, 5); c.fill(); c.stroke(); c.restore();
  }
  function crabNow(c, t) {
    // scuttles sideways along the wet sand; startled by the cocktail at 3.3 → hops and runs for the sea
    let x, walk, claw = .6, hop = 0;
    if (t < 3.3) { x = 270 + 140 * Math.sin(t * .8 - .5) * .0 + lerp(240, 470, ease.io(seg(t, 0, 3.3))); walk = t * 3.2; }
    else { const k = seg(t, 3.3, 4.0); x = lerp(470, 250, ease.i(k)); walk = 3.3 * 3.2 + (t - 3.3) * 7; claw = 1; hop = t < 3.5 ? Math.sin(Math.PI * (t - 3.3) / .2) * 30 : 0; }
    crab(c, x, 1470 - hop + Math.sin(walk * Math.PI * 2) * 2, 1.3, t, walk, claw);
  }
  function nlHands(c, t, nl, o) {
    if (!o.grips) return;
    const cx = nl.x, cy = nl.y - nl.air - nl.r, throwK = seg(t, TOWEL.t0, TOWEL.t0 + .35);
    for (const [i, g] of o.grips.entries()) {
      if (i === 0 && t > TOWEL.t0 - .1 && t < TOWEL.t0 + .6) continue;   // the left hand throws the towel
      const sx = cx + (g[0] > cx ? .75 : -.75) * nl.r, sy = cy + .55 * nl.r;
      c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + g[0]) / 2, sy + 40, g[0], g[1]); c.stroke();
      hand(c, g[0], g[1] - 6, 21, 0);
    }
  }
  function throwRoll(c, t, nl) {   // the rolled towel flies from the basket hand to the corner on the sand, then unrolls
    if (t < TOWEL.t0 - .1 || t > TOWEL.t0 + .6) return;
    const cx = nl.x - nl.r * .85, cy = nl.y - nl.air - nl.r * .2, k = seg(t, TOWEL.t0, TOWEL.t0 + .3);
    hand(c, cx - 20 * k, cy + 10 - 30 * Math.sin(Math.PI * k), 22, -.4 - k);
    if (k > 0 && k < 1) { const e = TOWEL.o, x = lerp(cx, e[0] + TOWEL.u[0], k), y = lerp(cy, e[1] + TOWEL.u[1] + 40, k) - 120 * Math.sin(Math.PI * k);
      c.save(); c.translate(x, y); c.rotate(k * 5); c.fillStyle = '#E0302E'; c.strokeStyle = INK; c.lineWidth = 4; L.rr(c, -50, -20, 100, 40, 18); c.fill(); c.stroke(); c.fillStyle = '#1F4EA8'; c.fillRect(-10, -18, 20, 36); c.restore(); }
  }
  function texts(c, t, ve, bs) {
    // DING! next to the bell (two rings), with sound lines
    if (t > 1.0 && t < 2.0) {
      const k = Math.max(seg(t, 1.06, 1.18), 0), pop = ease.back(k), B = bikeBasis(bs.G, bs.d, bs.lean, 'front'), P = B.pt(.9 * BIKE_R, 2.66 * BIKE_R, .38 * BIKE_R);
      const fade = 1 - seg(t, 1.8, 2.0);
      c.save(); c.globalAlpha = fade; c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const a = -1.9 + i * .45, r0 = 30 + 10 * ringK(t), r1 = r0 + 26; c.beginPath(); c.moveTo(P[0] + Math.cos(a) * r0, P[1] + Math.sin(a) * r0); c.lineTo(P[0] + Math.cos(a) * r1, P[1] + Math.sin(a) * r1); c.stroke(); }
      ART.txt(c, 'DING!', P[0] - 40, P[1] - 110, { size: 62, fill: '#FFE14D', rot: -.18 + .05 * Math.sin(t * 30) * ringK(t), scale: pop * (1 + .12 * ringK(t)) });
      c.restore();
    }
    // ?! over Venezuela's head
    if (t >= 2.04) {
      const k = seg(t, 2.04, 2.22), cx = ve.x + (ve.dx || 0), cy = ve.y - ve.air - 2 * ve.r - 40 + (ve.dy || 0);
      ART.txt(c, '?!', cx + 40, cy - 20, { size: 120, fill: '#FFE14D', rot: .12 + .06 * Math.sin(t * 20), scale: ease.back(k) });
    }
  }
  // the screen frame at scene time t as a map camera (for the dive: the map must end exactly where the scene starts)
  function view(t) { const cam = camera(t), wx = FOC[0] + (540 - FOC[0]) / cam.z, wy = FOC[1] + (960 - FOC[1]) / cam.z;
    const lon = GEO.lon0 + (wx - 540) / GEO.S, myl = my(GEO.lat0) - (wy - 960) / GEO.S, lat = (2 * Math.atan(Math.exp(myl * Math.PI / 180)) - Math.PI / 2) * 180 / Math.PI;
    return { c: [lon, lat], z: Math.log2(GEO.S * cam.z * 360 / 512) }; }
  return { DUR, setup, paint, balls, COCK, cockPos, LAND, GEO, COAST, rider, view, T0: .5 };
})();
