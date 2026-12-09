// d2/rivals_scenes.js — rivals_1 «SPAIN vs PORTUGAL: splitting the world» (format «Соперники», 9:16, 19.30 s).
// One flat map for the whole clip (light: d2/data/countries.json only), countries of the two rivals FILLED WITH THEIR FLAG,
// conquests spread as a ragged flag stain. RIV.draw(c, t, ks) paints the frame at time t (c is 1080·ks wide).
// Beat grid (tools/onsets.py on tasks/rivals_1_music, track from 0:22): beat k = 0.3827 + 0.5489·k s, main hit = b16 = 9.165.
window.RIV = (() => {
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eio = k => (k = cl(k), k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const eoc = k => 1 - Math.pow(1 - cl(k), 3), eob = k => { k = cl(k); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const hash = n => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const B = k => 0.3827 + 0.5489 * k, END = 19.30, LINE = -46.6;
  const INK = '#1A1024';

  // ---------- map data ----------
  const mY = lat => Math.log(Math.tan(Math.PI / 4 + cl(lat, -85, 85) * Math.PI / 360));
  const U = (lo, la) => [(lo + 180) / 360, (1 - mY(la) / Math.PI) / 2];
  let CT = [], BY = {}, CHUNK = null;
  const PAST = ['#F3E3B5', '#E9D3C2', '#D9E6C4', '#F0D9A8', '#DCDCEC', '#EEDFD0', '#CFE3CF'];
  async function load(base = 'data/') {
    const cs = await (await fetch(base + 'countries.json')).json();
    CT = cs.map((f, i) => {
      const rings = f.rings.map(r => r.map(([lo, la]) => U(lo, la)));
      const p = new Path2D(); let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
      for (const r of rings) { r.forEach(([u, v], j) => { j ? p.lineTo(u, v) : p.moveTo(u, v); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }); p.closePath(); }
      // mb = bbox of the main ring (the flag on the territory is laid over the mainland, not over far islands)
      const mr = rings.reduce((m, r) => r.length > m.length ? r : m); let a0 = 9, b0 = 9, a1 = -9, b1 = -9; for (const [u, v] of mr) { a0 = Math.min(a0, u); a1 = Math.max(a1, u); b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
      return { n: f.n, p, b: [x0, y0, x1, y1], mb: [a0, b0, a1, b1], col: PAST[(i * 3 + f.k) % PAST.length], ll: f.rings };
    });
    for (const c of CT) BY[c.n] = c;
    // the torn piece: Brazil's bulge = the main ring east of the Tordesillas line and north of 16° S, both cut edges ragged
    const br = BY['Brazil'].ll.reduce((m, r) => r.length > m.length ? r : m), SOUTH = -16;
    const clip = (poly, ins, cut) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if (ins(a)) out.push(a); if (ins(a) !== ins(b)) out.push(cut(a, b)); } return out; };
    let out = clip(br, p => p[0] >= LINE, (a, b) => { const k = (LINE - a[0]) / (b[0] - a[0]); return [LINE, a[1] + k * (b[1] - a[1])]; });
    out = clip(out, p => p[1] >= SOUTH, (a, b) => { const k = (SOUTH - a[1]) / (b[1] - a[1]); return [a[0] + k * (b[0] - a[0]), SOUTH]; });
    const jag = [];
    for (let i = 0; i < out.length; i++) {
      const a = out[i], b = out[(i + 1) % out.length]; jag.push(a);
      const onL = abs(a[0] - LINE) < 1e-6 && abs(b[0] - LINE) < 1e-6, onS = abs(a[1] - SOUTH) < 1e-6 && abs(b[1] - SOUTH) < 1e-6;
      if (onL || onS) { const d = onL ? abs(b[1] - a[1]) : abs(b[0] - a[0]), n = Math.max(2, Math.round(d / .8)); for (let j = 1; j < n; j++) { const o = .25 + .55 * hash(j * 3.3 + (onS ? 9 : 0)); jag.push(onL ? [LINE + o, lerp(a[1], b[1], j / n)] : [lerp(a[0], b[0], j / n), SOUTH + o]); } }
    }
    const uv = jag.map(([lo, la]) => U(lo, la)); let cx = 0, cy = 0; uv.forEach(([u, v]) => { cx += u; cy += v; }); cx /= uv.length; cy /= uv.length;
    const p = new Path2D(); uv.forEach(([u, v], j) => j ? p.lineTo(u, v) : p.moveTo(u, v)); p.closePath();
    const loc = new Path2D(); let ext = 0; uv.forEach(([u, v], j) => { ext = Math.max(ext, abs(u - cx), abs(v - cy)); }); uv.forEach(([u, v], j) => j ? loc.lineTo((u - cx) / ext, (v - cy) / ext) : loc.moveTo((u - cx) / ext, (v - cy) / ext)); loc.closePath();
    const bb = [9, 9, -9, -9]; uv.forEach(([u, v]) => { const a = (u - cx) / ext, b = (v - cy) / ext; bb[0] = Math.min(bb[0], a); bb[1] = Math.min(bb[1], b); bb[2] = Math.max(bb[2], a); bb[3] = Math.max(bb[3], b); });
    CHUNK = { p, loc, cu: cx, cv: cy, ext, bb };
  }

  // ---------- camera ----------
  // keys: [t, lon, lat, z]; between two keys an easeInOut (the step from key i to i+1 lasts until key i+1's time)
  const CAM = [
    [0, -6.0, 42.35, 6.0], [1.9, -6.0, 42.35, 6.0], [2.45, -5.55, 42.3, 6.02], [4.22, -5.55, 42.3, 6.02], [4.75, -6.5, 42.3, 6.02],
    [6.42, -6.5, 42.3, 6.02], [8.95, -4.6, 41.95, 6.14], [9.25, -4.6, 41.95, 6.14], [10.75, -44, 17, 2.5], [12.46, -45.5, 16.5, 2.44],
    // fix1: Portugal's answer — the balls' ground (−6, 40) held at screen y 580 (upper third), the frame below it = the caravel routes to Brazil and round Africa
    [13.45, -6, 40, 3.05, 545, 580], [15.0, -6, 40, 2.95, 540, 590], [15.2, -6, 40, 2.95, 540, 590], [16.25, -46.5, 4, 2.9], [17.4, -46.8, 3.6, 2.96],
    // the end: Portugal's ground point (−30, −1.5) placed at screen (700, 1330), Spain then at x ≈ 200
    [18.35, -30, -1.5, 3.42, 700, 1330], [END, -30, -1.5, 3.5, 690, 1340],
  ];
  // a key with a screen anchor [t, lon, lat, z, ax, ay] = put (lon, lat) at screen (ax, ay)
  const keyUV = a => { const [u, v] = U(a[1], a[2]); if (a.length < 6) return [u, v]; const W = 512 * 2 ** a[3]; return [u - (a[4] - 540) / W, v - (a[5] - 960) / W]; };
  function camAt(t) {
    let i = 0; while (i < CAM.length - 1 && CAM[i + 1][0] <= t) i++;
    const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)], k = b === a ? 0 : eio((t - a[0]) / (b[0] - a[0]));
    const [ua, va] = keyUV(a), [ub, vb] = keyUV(b);
    let z = lerp(a[3], b[3], k), cu = lerp(ua, ub, k), cv = lerp(va, vb, k);
    // breathing of the camera (alive): tiny zoom and drift
    z += .006 * sin(t * 1.3); const W0 = 512 * 2 ** z; cu += 3 * sin(t * .9) / W0; cv += 2.5 * sin(t * 1.1 + 1) / W0;
    // punch on the main hit (effect): 1.08 → 1.0 in 0.15 s; smaller punches on b22 and b28
    let s = 1; for (const [tp, a2, d] of [[B(16), .08, .15], [B(22), .04, .14], [B(28), .035, .14], [B(31), .03, .14]]) if (t >= tp && t < tp + d) s += a2 * (1 - eoc((t - tp) / d));
    return { cu, cv, z, W: 512 * 2 ** z, s };
  }
  const SP = (cam, lo, la) => { const [u, v] = U(lo, la); return [540 + (u - cam.cu) * cam.W, 960 + (v - cam.cv) * cam.W]; };
  const mat = cam => new DOMMatrix([cam.W, 0, 0, cam.W, 540 - cam.cu * cam.W, 960 - cam.cv * cam.W]);
  const visible = (cam, b) => { const x0 = 540 + (b[0] - cam.cu) * cam.W, x1 = 540 + (b[2] - cam.cu) * cam.W, y0 = 960 + (b[1] - cam.cv) * cam.W, y1 = 960 + (b[3] - cam.cv) * cam.W; return x1 > -60 && x0 < 1140 && y1 > -60 && y0 < 1980 && (x1 - x0 > .6 || y1 - y0 > .6); };
  const pathOf = (cam, ct, M) => { const p = new Path2D(); p.addPath(ct.p, M); return p; };

  // ---------- flags (drawn into a box x, y, w, h; used on balls and on the territory) ----------
  function shieldPT(c, x, y, s, royal) {   // Portuguese shield: red bordure with yellow castles, white inside with 5 blue quinas
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    const sh = () => { c.beginPath(); c.moveTo(-1, -1.1); c.lineTo(1, -1.1); c.lineTo(1, .25); c.quadraticCurveTo(1, 1.15, 0, 1.35); c.quadraticCurveTo(-1, 1.15, -1, .25); c.closePath(); };
    sh(); c.fillStyle = '#D21F2A'; c.fill(); c.lineWidth = .09; c.strokeStyle = INK; c.stroke();
    for (let i = 0; i < 7; i++) { const a = -Math.PI * .95 + i * Math.PI * 1.9 / 6, rx = i === 3 ? 0 : (i < 3 ? -.83 : .83), ry = [-.88, -.35, .45, 1.08, .45, -.35, -.88][i];
      c.fillStyle = '#F4C21B'; c.fillRect(rx - .12, ry - .12, .24, .22); c.fillRect(rx - .15, ry - .16, .08, .08); c.fillRect(rx + .07, ry - .16, .08, .08); void a; }
    c.save(); c.scale(.7, .7); sh(); c.restore(); c.fillStyle = '#FBFBF6'; c.save(); c.scale(.7, .7); sh(); c.restore(); c.fill();
    for (const [qx, qy] of [[0, -.45], [-.36, .02], [0, .02], [.36, .02], [0, .5]]) { c.fillStyle = '#1D3F9A'; c.beginPath(); c.moveTo(qx - .13, qy - .18); c.lineTo(qx + .13, qy - .18); c.lineTo(qx + .13, qy + .05); c.quadraticCurveTo(qx, qy + .22, qx - .13, qy + .05); c.closePath(); c.fill();
      c.fillStyle = '#fff'; for (const [dx, dy] of [[-.06, -.1], [.06, -.1], [0, -.03], [-.06, .04], [.06, .04]]) { c.beginPath(); c.arc(qx + dx, qy + dy, .022, 0, TAU); c.fill(); } }
    if (royal) {   // closed royal crown above
      c.fillStyle = '#F4C21B'; c.strokeStyle = INK; c.lineWidth = .07;
      c.beginPath(); c.moveTo(-.95, -1.22); c.lineTo(.95, -1.22); c.lineTo(1.05, -1.75); c.quadraticCurveTo(.5, -1.55, .3, -2.05); c.lineTo(0, -2.3); c.lineTo(-.3, -2.05); c.quadraticCurveTo(-.5, -1.55, -1.05, -1.75); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#D21F2A'; for (const gx of [-.55, 0, .55]) { c.beginPath(); c.arc(gx, -1.4, .09, 0, TAU); c.fill(); }
      c.fillStyle = '#F4C21B'; c.beginPath(); c.arc(0, -2.4, .13, 0, TAU); c.fill(); c.stroke(); c.fillRect(-.03, -2.7, .06, .25); c.fillRect(-.12, -2.62, .24, .06);
    }
    c.restore();
  }
  function armillary(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#F7D23A'; c.lineWidth = .12;
    c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.stroke();
    for (const [rx, ry, a] of [[1, .35, .3], [1, .35, -.3], [.35, 1, 0], [1, .12, 0]]) { c.beginPath(); c.ellipse(0, 0, rx, ry, a, 0, TAU); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = .05; c.beginPath(); c.arc(0, 0, 1.06, 0, TAU); c.stroke(); c.restore();
  }
  function arms_ES(c, x, y, s) {   // Spanish arms (simplified): two pillars, a crowned shield
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = .07;
    for (const px of [-1, 1]) { c.fillStyle = '#E8E4DC'; c.fillRect(px * .95 - .12, -.6, .24, 1.5); c.strokeRect(px * .95 - .12, -.6, .24, 1.5); c.fillStyle = '#F4C21B'; c.fillRect(px * .95 - .2, -.75, .4, .17); c.fillRect(px * .95 - .2, .88, .4, .15); c.fillStyle = '#C8102E'; c.fillRect(px * .95 - .16, .1, .32, .16); }
    c.beginPath(); c.moveTo(-.62, -.55); c.lineTo(.62, -.55); c.lineTo(.62, .4); c.quadraticCurveTo(.62, 1, 0, 1.1); c.quadraticCurveTo(-.62, 1, -.62, .4); c.closePath();
    c.fillStyle = '#C8102E'; c.fill(); c.save(); c.clip(); c.fillStyle = '#F6F0E6'; c.fillRect(0, -.6, .7, .8); c.fillStyle = '#F4C21B'; c.fillRect(-.7, .2, .7, 1); c.fillStyle = '#C8102E'; for (let i = 0; i < 4; i++) c.fillRect(-.6 + i * .16, .25, .08, .8); c.fillStyle = '#F4C21B'; c.fillRect(-.42, -.42, .26, .3); c.fillStyle = '#8A3FA0'; c.beginPath(); c.arc(.33, -.2, .14, 0, TAU); c.fill(); c.restore(); c.stroke();
    c.fillStyle = '#F4C21B'; c.beginPath(); c.moveTo(-.55, -.6); c.lineTo(.55, -.6); c.lineTo(.62, -1.0); c.lineTo(.3, -.85); c.lineTo(0, -1.15); c.lineTo(-.3, -.85); c.lineTo(-.62, -1.0); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  function raguly(c, x0, y0, x1, y1, w) {   // a knotted branch (Burgundy cross arm) from (x0,y0) to (x1,y1), width w
    const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
    c.save(); c.translate(x0, y0); c.rotate(a); c.fillStyle = '#C8102E';
    c.beginPath(); c.moveTo(0, -w / 2); for (let k = 0, n = Math.max(3, Math.round(L / (w * 1.3))); k <= n; k++) { const x = k * L / n; c.lineTo(x, -w / 2 + (k % 2 ? 0 : -w * .0)); if (k < n && k % 2 === 0) { c.lineTo(x + L / n * .3, -w / 2); c.lineTo(x + L / n * .45, -w * 1.02); c.lineTo(x + L / n * .7, -w * 1.02); c.lineTo(x + L / n * .55, -w / 2); } }
    c.lineTo(L, w / 2); for (let k = Math.max(3, Math.round(L / (w * 1.3))), n = k; k >= 0; k--) { const x = k * L / n; c.lineTo(x, w / 2); if (k > 0 && k % 2 === 1) { c.lineTo(x - L / n * .3, w / 2); c.lineTo(x - L / n * .45, w * 1.02); c.lineTo(x - L / n * .7, w * 1.02); c.lineTo(x - L / n * .55, w / 2); } }
    c.closePath(); c.fill(); c.restore();
  }
  const FLAG = {
    // on the territory (terr) — stripes only, no coat of arms (fix1: the pillars read as Spain's legs under the ball)
    PT(c, x, y, w, h, terr) { c.fillStyle = '#046A38'; c.fillRect(x, y, w * .4, h); c.fillStyle = '#DA291C'; c.fillRect(x + w * .4, y, w * .6, h); if (!terr) { armillary(c, x + w * .4, y + h * .5, h * .25); shieldPT(c, x + w * .4, y + h * .49, h * .13, false); } },
    ES(c, x, y, w, h, terr) { c.fillStyle = '#C60B1E'; c.fillRect(x, y, w, h); c.fillStyle = '#FFC400'; c.fillRect(x, y + h * .25, w, h * .5); if (!terr) arms_ES(c, x + w * .32, y + h * .5, h * .2); },
    BR(c, x, y, w, h) {   // Brazil: green, yellow rhombus, blue globe with the white band and a few stars
      c.fillStyle = '#009C3B'; c.fillRect(x, y, w, h);
      const cx = x + w / 2, cy = y + h / 2; c.fillStyle = '#FFDF00'; c.beginPath(); c.moveTo(x + w * .07, cy); c.lineTo(cx, y + h * .09); c.lineTo(x + w * .93, cy); c.lineTo(cx, y + h * .91); c.closePath(); c.fill();
      const R = Math.min(w, h) * .25; c.fillStyle = '#002776'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); c.strokeStyle = '#FFFFFF'; c.lineWidth = R * .2; c.beginPath(); c.arc(cx - R * .25, cy + R * 2.1, R * 2.45, -Math.PI * .72, -Math.PI * .2); c.stroke();
      c.fillStyle = '#fff'; for (const [dx, dy] of [[-.4, .35], [-.1, .5], [.25, .42], [.5, .2], [.05, .72], [-.55, .05], [.35, .65]]) { c.beginPath(); c.arc(cx + dx * R, cy + dy * R, R * .055, 0, TAU); c.fill(); } c.restore();
    },
    ESB(c, x, y, w, h) { c.fillStyle = '#FBFAF4'; c.fillRect(x, y, w, h); const s = Math.min(w, h) * .16; raguly(c, x, y, x + w, y + h, s); raguly(c, x + w, y, x, y + h, s); },
    PTR(c, x, y, w, h) { c.fillStyle = '#FBFAF4'; c.fillRect(x, y, w, h); shieldPT(c, x + w / 2, y + h * .56, Math.min(w, h) * .24, true); },
    VA(c, x, y, w, h) { c.fillStyle = '#FFE000'; c.fillRect(x, y, w / 2, h); c.fillStyle = '#FBFAF4'; c.fillRect(x + w / 2, y, w / 2, h);
      c.save(); c.translate(x + w * .75, y + h * .55); const s = h * .2; c.lineWidth = s * .14; c.lineCap = 'round';
      for (const [a, col] of [[.7, '#F4C21B'], [-.7, '#C9CCD3']]) { c.save(); c.rotate(a); c.strokeStyle = col; c.beginPath(); c.moveTo(0, -s); c.lineTo(0, s); c.stroke(); c.beginPath(); c.arc(0, s * 1.1, s * .2, 0, TAU); c.stroke(); c.restore(); }
      c.fillStyle = '#F4F4F0'; c.strokeStyle = '#F4C21B'; c.lineWidth = s * .06; c.beginPath(); c.ellipse(0, -s * .75, s * .35, s * .5, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); },
  };
  // a ragged blob around (x, y), radius R (screen px)
  function blob(R, x, y, seed) {
    const p = new Path2D(), n = 72;
    for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = R * (1 + .13 * sin(5 * a + seed) + .08 * sin(11 * a + seed * 2.3) + .05 * sin(23 * a + seed * 4.1)); i ? p.lineTo(x + rr * cos(a), y + rr * sin(a)) : p.moveTo(x + rr * cos(a), y + rr * sin(a)); }
    p.closePath(); return p;
  }

  // ---------- the scripts ----------
  // fix1 (owner 09.12): the balls keep their MODERN flags the whole clip (the power-up = outfit + empire, not a flag change)
  const flagStateS = () => ['ES', 'ES', 0];
  const flagStateP = () => ['PT', 'PT', 0];
  // conquests: [owner, countries, origin lon/lat, t0, t1, R° at the end]
  const SPAIN_G = [
    ['S', ['Mexico', 'Guatemala', 'Belize', 'Honduras', 'El Salvador', 'Nicaragua', 'Costa Rica', 'Panama'], [-97, 19.5], 10.25, 12.35, 26],
    ['S', ['Cuba', 'Haiti', 'Dominican Rep.', 'Jamaica', 'Puerto Rico', 'Bahamas'], [-74, 20], 10.6, 12.7, 12],
    ['S', ['Colombia', 'Venezuela', 'Ecuador', 'Peru', 'Bolivia', 'Chile', 'Argentina', 'Paraguay', 'Uruguay'], [-77, -11], 11.0, 13.1, 52],
  ];
  const PORT_G = [
    ['P', ['Angola'], [13.2, -8.8], 13.55, 14.95, 12],
    ['P', ['Mozambique'], [40.5, -15], 14.0, 15.25, 14],
    ['P', ['India'], [73.9, 15.4], 14.35, 15.65, 3.2],
    ['P', ['Guinea-Bissau', 'Cape Verde'], [-15.6, 11.9], 13.3, 14.6, 4],
  ];
  // Brazil: the coast first (13.8 → 15.4, east of the line anyway), after the line the stain runs up to the line (17.4 → 18.3)
  const brazilR = t => t < 17.4 ? 9 * eio(seg(t, 13.75, 15.45)) : lerp(9, 24, eio(seg(t, 17.4, 18.3)));
  const RIP = [17.62, 18.85];   // the bulge torn off the map and lifted over Portugal's head

  function mapDraw(c, t, cam) {
    const M = mat(cam), W = cam.W;
    // sea: bright turquoise → azure, sun glints, small waves (drawn first, the land covers them)
    let g = c.createLinearGradient(0, 0, 400, 1920); g.addColorStop(0, '#22B7E0'); g.addColorStop(.55, '#1AA6DD'); g.addColorStop(1, '#2CC4E3');
    c.fillStyle = g; c.fillRect(-20, -20, 1120, 1960);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [sp, ph, w, a] of [[60, 0, 280, .09], [-40, 900, 200, .07]]) { const x = ((t * sp + ph) % 2400 + 2400) % 2400 - 600, bg = c.createLinearGradient(x - w, 0, x + w, 600);
      bg.addColorStop(0, 'rgba(255,255,255,0)'); bg.addColorStop(.5, `rgba(200,245,255,${a})`); bg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = bg; c.fillRect(0, 0, 1080, 1920); }
    c.restore();
    const z0 = Math.floor(cam.z), s0 = 2 ** (cam.z - z0), gc = 120, ox = cam.cu * 512 * 2 ** z0, oy = cam.cv * 512 * 2 ** z0;
    c.lineCap = 'round';
    for (let gx = Math.floor((ox - 560 / s0) / gc) - 1; gx <= Math.floor((ox + 560 / s0) / gc) + 1; gx++) for (let gy = Math.floor((oy - 980 / s0) / gc) - 1; gy <= Math.floor((oy + 980 / s0) / gc) + 1; gy++) {
      const h = hash(gx * 17.1 + gy * 3.7 + z0 * 1.3); if (h > .75) continue;
      const sx = ((gx + h) * gc - ox) * s0 + 540 + ((t * 16) % 60), sy = ((gy + hash(gy * 7.7 + gx)) * gc - oy) * s0 + 960, L = 10 + 9 * hash(h * 9), a = .28 + .25 * sin(t * 2.2 + h * 40);
      c.strokeStyle = `rgba(240,252,255,${a})`; c.lineWidth = 3.2; c.beginPath(); c.moveTo(sx - L, sy); c.quadraticCurveTo(sx - L / 2, sy - 6, sx, sy); c.quadraticCurveTo(sx + L / 2, sy + 6, sx + L, sy); c.stroke();
      const k = Math.max(0, sin(t * (2.4 + h * 2) + h * 70)), s = 3 + 10 * k * k;
      if (h < .28 && s > 5) { const x2 = sx + 34, y2 = sy - 22; c.fillStyle = `rgba(255,255,245,${.85 * k})`; c.beginPath(); c.moveTo(x2, y2 - s); c.quadraticCurveTo(x2, y2, x2 + s * .6, y2); c.quadraticCurveTo(x2, y2, x2, y2 + s); c.quadraticCurveTo(x2, y2, x2 - s * .6, y2); c.quadraticCurveTo(x2, y2, x2, y2 - s); c.fill(); }
    }
    // visible countries → screen paths; shallow-water rim (wide light strokes under the land)
    const vis = []; for (const ct of CT) if (visible(cam, ct.b)) vis.push([ct, pathOf(cam, ct, M)]);
    const all = new Path2D(); for (const [, p] of vis) all.addPath(p);
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(150,240,230,.35)'; c.lineWidth = 34; c.stroke(all); c.strokeStyle = 'rgba(175,250,238,.55)'; c.lineWidth = 16; c.stroke(all);
    // foam dashes along the coast
    c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -t * 16; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6; c.stroke(all); c.restore();
    for (const [ct, p] of vis) { c.fillStyle = ct.col; c.fill(p); c.strokeStyle = ct.col; c.lineWidth = 2; c.stroke(p); }
    // soft relief light: a top-left light over the land
    // flag fills — the two homes (the new flag spreads from the middle of the country, ragged), then the conquests
    const home = (name, st, lo, la, seed) => {
      const ct = BY[name]; if (!visible(cam, ct.b)) return; const p = pathOf(cam, ct, M), mb = ct.mb, bx = (mb[0] - cam.cu) * W + 540, by = (mb[1] - cam.cv) * W + 960, bw = (mb[2] - mb[0]) * W, bh = (mb[3] - mb[1]) * W;
      c.save(); c.clip(p); FLAG[st[0]](c, bx, by, bw, bh, true);
      if (st[2] > 0) { const [x, y] = SP(cam, lo, la), R = st[2] * Math.hypot(bw, bh) * .75 + 1, bp = blob(R, x, y, seed); c.save(); c.clip(bp); FLAG[st[1]](c, bx, by, bw, bh, true); c.restore();
        if (st[2] < 1) { c.strokeStyle = 'rgba(255,250,210,.85)'; c.lineWidth = 6; c.stroke(bp); } }
      c.restore();
    };
    home('Spain', flagStateS(t), -3.7, 40.2, 2); home('Portugal', flagStateP(t), -8.1, 39.6, 5);
    const stain = (grp, flag, k, lo, la, Rdeg, seed, clipEast, boxDeg = Rdeg) => {
      if (k <= 0) return; const [x, y] = SP(cam, lo, la), [x2] = SP(cam, lo + Rdeg, la), RF = abs(SP(cam, lo + boxDeg, la)[0] - x), R = abs(x2 - x) * eio(k), bp = blob(R, x, y, seed);
      // the country's modern flag (stripes, no arms) over the box of the FINAL stain (both colours show in every stain), clipped to the countries and the growing stain
      const ps = new Path2D(); for (const n of grp) { const ct = BY[n]; if (ct && visible(cam, ct.b)) ps.addPath(pathOf(cam, ct, M)); }
      c.save(); c.clip(ps); c.clip(bp); if (clipEast) { const [lx] = SP(cam, LINE, 0); c.beginPath(); c.rect(lx, -50, 1200, 2100); c.clip(); }
      FLAG[flag](c, x - RF, y - RF, 2 * RF, 2 * RF, true); c.restore();
      if (k < 1) { c.save(); c.clip(ps); c.strokeStyle = 'rgba(255,248,200,.9)'; c.lineWidth = 7; c.stroke(bp); c.strokeStyle = 'rgba(120,20,20,.35)'; c.lineWidth = 2.5; c.stroke(bp); c.restore(); }
    };
    SPAIN_G.forEach(([, grp, o, t0, t1, R], i) => stain(grp, 'ES', seg(t, t0, t1), o[0], o[1], R, 3 + i, false));
    PORT_G.forEach(([, grp, o, t0, t1, R], i) => stain(grp, 'PT', seg(t, t0, t1), o[0], o[1], R, 7 + i, false));
    if (t > 13.75) stain(['Brazil'], 'PT', 1, -36.5, -8, brazilR(t), 11, true, 24);
    // borders + the dark coast line
    for (const [, p] of vis) { c.strokeStyle = 'rgba(60,40,60,.45)'; c.lineWidth = 1.6; c.stroke(p); }
    c.strokeStyle = 'rgba(16,22,50,.8)'; c.lineWidth = 2.6; c.stroke(all);
    // the hole the torn bulge leaves
    if (t >= RIP[0] && CHUNK) { const p = new Path2D(); p.addPath(CHUNK.p, M); c.save(); c.fillStyle = '#5B3A22'; c.fill(p); c.clip(p);
      c.strokeStyle = 'rgba(20,8,0,.65)'; c.lineWidth = 26; c.stroke(p); c.fillStyle = 'rgba(255,200,120,.12)'; c.fill(p); c.restore(); c.strokeStyle = '#2A170C'; c.lineWidth = 4; c.stroke(p); }
  }

  // ---------- ships (3/4 view from above, on the map) ----------
  function wake(c, x, y, a, L, t, k) {
    c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = .75 * k;
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(-L * .1, -L * .12); c.lineTo(-L * 1.3, -L * .42); c.lineTo(-L * 1.3, -L * .3); c.lineTo(-L * .2, 0); c.lineTo(-L * 1.3, L * .3); c.lineTo(-L * 1.3, L * .42); c.lineTo(-L * .1, L * .12); c.closePath(); c.fill();
    for (let i = 0; i < 5; i++) { const q = (t * 2.2 + i / 5) % 1; c.globalAlpha = .6 * (1 - q) * k; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(-L * (.3 + q), 0, L * (.1 + .3 * q), -1, 1); c.stroke(); }
    c.globalAlpha = .9 * k; c.fillStyle = '#fff'; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(L * .48, sd * L * .1, L * .12, L * .05, sd * .5, 0, TAU); c.fill(); }
    c.restore();
  }
  function ship(c, x, y, a, L, t, kind, k = 1) {
    // a = heading on screen; the ship is drawn with its deck seen from above at ~35° (3/4) and sails standing up
    wake(c, x, y, a, L, t, k);
    c.save(); c.translate(x, y); c.globalAlpha = k;
    const flip = cos(a) < 0 ? -1 : 1, rock = .05 * sin(t * 3.1 + x * .01);
    c.save(); c.fillStyle = 'rgba(0,30,60,.28)'; c.beginPath(); c.ellipse(4, L * .14, L * .58, L * .16, a, 0, TAU); c.fill(); c.restore();
    // fix1: a ship heading left is MIRRORED (bow to the left, sails still up), not rotated by π (that turned it upside down)
    c.rotate((flip < 0 ? Math.atan2(-sin(a) * .55, -cos(a)) : Math.atan2(sin(a) * .55, cos(a))) + rock); c.scale(flip, 1);
    // hull: dark wood, lighter deck seen from above
    c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = L * .03;
    c.fillStyle = '#6B3B1E'; c.beginPath(); c.moveTo(-L * .5, -L * .08); c.quadraticCurveTo(0, -L * .2, L * .55, -L * .04); c.quadraticCurveTo(L * .4, L * .14, 0, L * .16); c.quadraticCurveTo(-L * .45, L * .15, -L * .5, -L * .08); c.fill(); c.stroke();
    c.fillStyle = '#C58A4E'; c.beginPath(); c.moveTo(-L * .44, -L * .08); c.quadraticCurveTo(0, -L * .17, L * .46, -L * .05); c.quadraticCurveTo(L * .3, L * .05, 0, L * .07); c.quadraticCurveTo(-L * .38, L * .06, -L * .44, -L * .08); c.fill();
    c.strokeStyle = 'rgba(90,50,20,.6)'; c.lineWidth = L * .012; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * L * .12, -L * .11); c.lineTo(i * L * .12, L * .06); c.stroke(); }
    if (kind === 'galleon') { c.fillStyle = '#8A4E26'; c.strokeStyle = INK; c.lineWidth = L * .025; c.beginPath(); c.roundRect(-L * .52, -L * .16, L * .2, L * .26, L * .03); c.fill(); c.stroke(); c.fillStyle = '#F4C21B'; c.fillRect(-L * .5, -L * .02, L * .16, L * .03); }
    // masts + sails (standing up, slightly bellied, swaying)
    const masts = kind === 'galleon' ? [[-L * .2, .9], [L * .06, 1.05], [L * .3, .8]] : [[-L * .14, .85], [L * .16, 1]];
    for (const [mx, hk] of masts) {
      const H = L * .62 * hk, sw = .06 * sin(t * 2.4 + mx), bell = L * .05 * (1 + .25 * sin(t * 3 + mx));
      c.strokeStyle = '#4A2A12'; c.lineWidth = L * .03; c.beginPath(); c.moveTo(mx, -L * .02); c.lineTo(mx + H * sw, -H); c.stroke();
      c.save(); c.translate(mx, -L * .05); c.rotate(sw);
      if (kind === 'galleon') {
        for (const [y0, y1, w] of [[-H * .95, -H * .62, L * .17], [-H * .58, -H * .12, L * .23]]) {
          c.beginPath(); c.moveTo(-w, y0); c.lineTo(w, y0); c.quadraticCurveTo(w + bell, (y0 + y1) / 2, w * 1.05, y1); c.lineTo(-w * 1.05, y1); c.quadraticCurveTo(-w + bell, (y0 + y1) / 2, -w, y0); c.closePath();
          c.fillStyle = '#FBF5E6'; c.fill(); c.save(); c.clip(); raguly(c, -w, y0, w, y1, L * .05); raguly(c, w, y0, -w, y1, L * .05); c.fillStyle = 'rgba(120,90,60,.18)'; c.fillRect(-w * 1.1, (y0 + y1) / 2, w * 2.2, (y1 - y0)); c.restore();
          c.strokeStyle = INK; c.lineWidth = L * .02; c.stroke();
        }
      } else {   // caravel: lateen (triangle) sail with the red cross of the Order of Christ
        c.beginPath(); c.moveTo(-L * .2, -H * .2); c.lineTo(L * .05, -H * 1.02); c.quadraticCurveTo(L * .16 + bell, -H * .45, L * .14, -H * .14); c.closePath();
        c.fillStyle = '#FBF5E6'; c.fill(); c.save(); c.clip(); const cx2 = 0, cy2 = -H * .45, s = L * .1; c.fillStyle = '#D21F2A';
        c.beginPath(); for (let q = 0; q < 4; q++) { c.save(); c.translate(cx2, cy2); c.rotate(q * Math.PI / 2); c.moveTo(0, 0); c.lineTo(-s * .45, -s * 1.1); c.lineTo(s * .45, -s * 1.1); c.closePath(); c.restore(); } c.fill();
        c.fillStyle = '#fff'; c.fillRect(cx2 - s * .08, cy2 - s * .8, s * .16, s * 1.6); c.fillRect(cx2 - s * .8, cy2 - s * .08, s * 1.6, s * .16); c.restore();
        c.strokeStyle = INK; c.lineWidth = L * .02; c.stroke();
      }
      c.restore();
      // pennant
      c.fillStyle = kind === 'galleon' ? '#C8102E' : '#D21F2A'; c.beginPath(); c.moveTo(mx + H * sw, -H); c.lineTo(mx + H * sw - L * .16, -H - L * .03 + L * .02 * sin(t * 8 + mx)); c.lineTo(mx + H * sw, -H + L * .05); c.fill();
    }
    c.restore();
    if (window.TL) TL.obj(c, kind, x, y - L * .25, L * .55);
  }
  // a path in lon/lat → position + heading at fraction k
  function along(cam, pts, k) {
    const P = pts.map(([lo, la]) => SP(cam, lo, la)); let L = 0; const d = [0]; for (let i = 1; i < P.length; i++) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); d.push(L); }
    const s = cl(k) * L; let i = 1; while (i < P.length - 1 && d[i] < s) i++;
    const q = (s - d[i - 1]) / (d[i] - d[i - 1] || 1); return [lerp(P[i - 1][0], P[i][0], q), lerp(P[i - 1][1], P[i][1], q), Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])];
  }
  // fix1: the three end points ≥ 16° apart in longitude (≈ 125 px on the wide shot) — no hull sits on another
  const GALLEONS = [[[-6.3, 36.4], [-20, 32], [-45, 27], [-66, 25], [-84, 24]], [[-6.3, 36.2], [-22, 28], [-45, 21], [-60, 17.5], [-68, 16]], [[-6.2, 36], [-24, 25], [-40, 16], [-52, 12]]];
  // fix (must_see): the caravels set out off the coast south of the balls (Lisbon itself is under the balls on the wide plan)
  const CARAVELS = [[[-11.5, 33.5], [-20, 28], [-26, 12], [-30, -2], [-34.6, -7.5]], [[-12.5, 32.5], [-19, 25], [-20, 8], [-5, -8], [5, -22], [18, -37.5], [32, -32], [43, -16], [58, 2], [71.5, 14.5]]];

  // ---------- balls ----------
  function eye(c, x, y, rx, ry, px, py, lid, slant, r) {
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.clip();
    c.fillStyle = INK; c.beginPath(); c.arc(x + px * rx * .55, y + py * ry * .5, rx * .27, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + px * rx * .55 - rx * .08, y + py * ry * .5 - rx * .09, rx * .07, 0, TAU); c.fill();
    if (lid > 0) { c.fillStyle = 'rgba(0,0,0,0)'; c.save(); c.translate(x, y); c.rotate(slant); c.fillStyle = c.__lid || '#B89A88'; c.fillRect(-rx * 1.5, -ry * 1.3, rx * 3, ry * 2.6 * lid * .5 + ry * .02); c.strokeStyle = INK; c.lineWidth = r * .035; c.beginPath(); c.moveTo(-rx * 1.5, -ry * 1.3 + ry * 2.6 * lid * .5); c.lineTo(rx * 1.5, -ry * 1.3 + ry * 2.6 * lid * .5); c.stroke(); c.restore(); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = r * .045; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke();
  }
  function mouth(c, r, o, t) {
    const m = o.mouth, k = o.talk || 0, x = (o.look ? o.look[0] : 0) * .06 * r, y = .38 * r, D = '#4A0E1C', TG = '#E2566B';
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = r * .05;
    const fillS = () => { c.fillStyle = D; c.fill(); c.stroke(); };
    if (m === 'smirk') {   // Portugal: lopsided crescent grin, tongue tip
      c.beginPath(); c.moveTo(-.32 * r, -.06 * r); c.quadraticCurveTo(0, .02 * r + k * .1 * r, .36 * r, -.16 * r); c.quadraticCurveTo(.16 * r, .26 * r + k * .2 * r, -.32 * r, -.06 * r); fillS();
      c.save(); c.clip(); c.fillStyle = TG; c.beginPath(); c.ellipse(.05 * r, .17 * r + k * .1 * r, .16 * r, .09 * r, -.2, 0, TAU); c.fill(); c.restore();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-.25 * r, -.05 * r); c.quadraticCurveTo(0, 0, .3 * r, -.13 * r); c.lineTo(.27 * r, -.08 * r); c.quadraticCurveTo(0, .04 * r, -.22 * r, -.02 * r); c.fill();
    } else if (m === 'tongue') {   // tongue out (wiggling), eyes squint — «finders keepers!»
      c.beginPath(); c.ellipse(0, 0, .3 * r, .13 * r, 0, 0, TAU); fillS();
      const w = sin(t * 14) * .05 * r; c.fillStyle = TG; c.beginPath(); c.moveTo(-.16 * r, .02 * r); c.quadraticCurveTo(-.2 * r + w, .42 * r, w, .45 * r); c.quadraticCurveTo(.2 * r + w, .42 * r, .16 * r, .02 * r); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#A8243A'; c.lineWidth = r * .025; c.beginPath(); c.moveTo(w * .5, .1 * r); c.lineTo(w, .34 * r); c.stroke();
    } else if (m === 'laugh' || m === 'talkP') {   // big open D: laugh (wide, tongue) / talking (amp k)
      const h = m === 'laugh' ? (.26 + .06 * abs(sin(t * 16))) * r : (.07 + .2 * k) * r, w = m === 'laugh' ? .4 * r : (.3 + .05 * k) * r;
      c.beginPath(); c.moveTo(-w, -.05 * r); c.quadraticCurveTo(0, -.12 * r, w, -.05 * r); c.quadraticCurveTo(w * .9, h, 0, h + .02 * r); c.quadraticCurveTo(-w * .9, h, -w, -.05 * r); c.closePath(); fillS();
      c.save(); c.clip(); c.fillStyle = TG; c.beginPath(); c.ellipse(0, h, w * .6, h * .45 + .02 * r, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(-w, -.14 * r, 2 * w, .1 * r); c.restore(); c.stroke();
    } else if (m === 'shout' || m === 'shock' || m === 'gape') {   // Spain: trapezoid shout with teeth / shock oval with teeth / frozen gape
      const h = m === 'shout' ? (.14 + .2 * k) * r : m === 'shock' ? .3 * r : .26 * r, w = m === 'shout' ? .34 * r : .2 * r;
      c.beginPath(); if (m === 'shout') { c.moveTo(-w, -.08 * r); c.lineTo(w, -.08 * r); c.lineTo(w * .7, h); c.quadraticCurveTo(0, h + .05 * r, -w * .7, h); c.closePath(); } else c.ellipse(0, h * .4, w, h * .62, 0, 0, TAU);
      fillS(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-w, -.2 * r, 2 * w, m === 'shout' ? .14 * r : .08 * r + h * .4 - h * .62 + .1 * r);
      c.strokeStyle = '#C9C2C8'; c.lineWidth = r * .015; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * w * .35, -.2 * r); c.lineTo(i * w * .35, -.03 * r); c.stroke(); }
      c.fillStyle = TG; c.beginPath(); c.ellipse(0, h * .9, w * .55, h * .3, 0, 0, TAU); c.fill(); c.restore(); c.stroke();
    } else if (m === 'grit') {   // clenched teeth (boiling)
      c.beginPath(); c.roundRect(-.3 * r, -.1 * r, .6 * r, .2 * r, .07 * r); c.fillStyle = '#fff'; c.fill(); c.stroke();
      c.lineWidth = r * .025; c.beginPath(); c.moveTo(-.3 * r, 0); c.lineTo(.3 * r, 0); for (let i = -2; i <= 2; i++) { c.moveTo(i * .1 * r, -.1 * r); c.lineTo(i * .1 * r, .1 * r); } c.stroke();
    } else if (m === 'proud') {   // Spain proud wide grin with teeth
      c.beginPath(); c.moveTo(-.36 * r, -.08 * r); c.quadraticCurveTo(0, .02 * r, .36 * r, -.08 * r); c.quadraticCurveTo(.3 * r, .28 * r, 0, .29 * r); c.quadraticCurveTo(-.3 * r, .28 * r, -.36 * r, -.08 * r); fillS();
      c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-.4 * r, -.1 * r, .8 * r, .12 * r); c.fillStyle = TG; c.beginPath(); c.ellipse(0, .27 * r, .18 * r, .08 * r, 0, 0, TAU); c.fill(); c.restore(); c.stroke();
    } else if (m === 'o') {   // small round «o»
      c.beginPath(); c.ellipse(0, .05 * r, .09 * r, .11 * r, 0, 0, TAU); fillS();
    } else if (m === 'calm') {   // Vatican: small serene smile
      c.lineWidth = r * .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.16 * r, 0); c.quadraticCurveTo(0, .12 * r, .16 * r, 0); c.stroke();
    } else if (m === 'frown') {   // annoyed, corners down (filled band)
      c.beginPath(); c.moveTo(-.26 * r, .1 * r); c.quadraticCurveTo(0, -.12 * r, .26 * r, .1 * r); c.quadraticCurveTo(0, -.02 * r, -.26 * r, .1 * r); fillS();
    }
    c.restore();
  }
  // arm from the shoulder to the hand (ball-local, units of r); hand: open | fist | point | grip
  function arm(c, r, side, hx, hy, hand, rotH = 0) {
    const sx = side * .86 * r, sy = .18 * r, ex = (sx + hx * r) / 2 + side * .12 * r, ey = (sy + hy * r) / 2 + .14 * r;
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = r * .17; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(ex, ey, hx * r, hy * r); c.stroke();
    c.strokeStyle = '#F7F2EA'; c.lineWidth = r * .1; c.stroke();
    c.save(); c.translate(hx * r, hy * r); c.rotate(rotH); c.fillStyle = '#F7F2EA'; c.strokeStyle = INK; c.lineWidth = r * .045; const R = r * .15;
    if (hand === 'fist') { c.beginPath(); c.ellipse(0, 0, R * 1.05, R * .95, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = r * .025; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * R * .4, -R * .9); c.lineTo(i * R * .4, -R * .3); c.stroke(); } }
    else if (hand === 'point') { c.beginPath(); c.ellipse(0, 0, R, R * .85, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-R * .25, -R * 2.1, R * .5, R * 1.5, R * .25); c.fill(); c.stroke(); }
    else { c.beginPath(); c.ellipse(0, 0, R * 1.05, R, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = r * .025; for (let i = -1; i <= 2; i++) { c.beginPath(); c.moveTo(i * R * .38 - R * .2, -R * .95); c.lineTo(i * R * .38 - R * .2, -R * .5); c.stroke(); } c.beginPath(); c.ellipse(-R * .95, R * .1, R * .35, R * .22, .6, 0, TAU); c.fill(); c.stroke(); }
    c.restore();
  }
  function steam(c, r, t, k) {
    if (k <= 0) return;
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
      const q = (t * 1.6 + i / 4 + (sd > 0 ? .13 : 0)) % 1, x = sd * (1.02 + .35 * q) * r, y = -.35 * r - q * .9 * r, R = r * (.1 + .22 * q);
      c.globalAlpha = k * (1 - q) * .9; c.fillStyle = '#F4F6F8'; c.strokeStyle = 'rgba(120,130,150,.8)'; c.lineWidth = r * .02;
      c.beginPath(); c.arc(x, y, R, 0, TAU); c.arc(x + R * .6, y - R * .3, R * .7, 0, TAU); c.fill(); c.stroke();
    }
    c.globalAlpha = 1;
  }
  // o: { id, x, y (screen, ground point), r, flag: [from, to, k], look, mouth, talk, red, shake, sx, sy, rot, air, lid, slant, blink,
  //      back: [fn], front: [fn], arms: [[side, hx, hy, hand, rot]], steam, sweat }
  function ball(c, o, t) {
    const r = o.r, shx = o.shake ? o.shake * sin(t * 94) * r * .025 : 0, shy = o.shake ? o.shake * cos(t * 81) * r * .02 : 0;
    c.save();
    c.save(); c.globalAlpha = cl(1 - (o.air || 0) / (r * 2)) * .5; c.fillStyle = 'rgba(0,20,40,.8)'; c.beginPath(); c.ellipse(o.x, o.y - Math.min(0, o.air || 0), r * .85, r * .18, 0, 0, TAU); c.fill(); c.restore();   // air < 0 (dips in the flight): the shadow stays under the ball
    c.translate(o.x + shx, o.y - (o.air || 0) + shy); c.rotate(o.rot || 0); c.scale(o.sx || 1, o.sy || 1); c.translate(0, -r);
    if (window.TL) TL.ball(c, { id: o.id, r, face: true, key: [o.x, o.y, o.air || 0, r, o.sx || 1, o.sy || 1, o.rot || 0, ...(o.look || [0, 0]), o.talk || 0, o.blink || 0].map(v => +(+v).toFixed(3)).join(',') + o.mouth });
    for (const f of o.back || []) f(c, r);
    for (const a of (o.arms || []).filter(a => a[5] === 'back')) arm(c, r, ...a);
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const [f0, f1, fk] = o.flag;
    // fix1: the face stays clean — the arms go to the side / below the face, not under an eye
    if (f0 === 'ES') { FLAG.ES(c, -r * 1.25, -r, r * 2.5, r * 2, true); arms_ES(c, -.78 * r, 0, .13 * r); }
    else if (f0 === 'PT') { c.fillStyle = '#046A38'; c.fillRect(-r * 1.1, -r * 1.1, r * .7, r * 2.2); c.fillStyle = '#DA291C'; c.fillRect(-r * .4, -r * 1.1, r * 1.55, r * 2.2); armillary(c, -.4 * r, .74 * r, .13 * r); shieldPT(c, -.4 * r, .74 * r, .068 * r, false); }
    else FLAG[f0](c, -r * 1.25, -r, r * 2.5, r * 2);
    if (fk > 0) { const R = fk * 1.45 * r, bp = blob(R, 0, 0, o.id === 'ES' ? 1 : 4); c.save(); c.clip(bp); FLAG[f1](c, -r * 1.25, -r, r * 2.5, r * 2); c.restore(); if (fk < 1) { c.strokeStyle = 'rgba(255,245,190,.95)'; c.lineWidth = r * .07; c.stroke(bp); } }
    if (o.red > 0) { const g = c.createLinearGradient(0, -r, 0, r * .6); g.addColorStop(0, `rgba(230,20,10,${.75 * o.red})`); g.addColorStop(1, 'rgba(230,20,10,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); }
    const sh = c.createRadialGradient(-.4 * r, -.45 * r, .1 * r, -.1 * r, -.1 * r, 1.25 * r); sh.addColorStop(0, 'rgba(255,250,240,.28)'); sh.addColorStop(.45, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(15,0,30,.42)');
    c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-.55 * r, -.68 * r, .16 * r, .06 * r, -.8, 0, TAU); c.fill();
    c.restore();
    c.strokeStyle = INK; c.lineWidth = r * .06; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    // face
    const lk = o.look || [0, 0], bl = o.blink || 0, lid = Math.max(o.lid || 0, bl);
    c.__lid = o.lidCol || '#D8C6B8';
    const ex = .36 * r, ey = -.14 * r, rx = .25 * r, ry = .3 * r;
    eye(c, -ex + lk[0] * .05 * r, ey, rx, ry, lk[0], lk[1], lid, (o.slant || 0), r);
    eye(c, ex + lk[0] * .05 * r, ey, rx, ry, lk[0], lk[1], lid, -(o.slant || 0), r);
    if (o.brow) { c.strokeStyle = INK; c.lineWidth = r * .07; c.lineCap = 'round'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * (ex - rx * 1.1), ey - ry * 1.25 + o.brow * sd * 0); c.lineTo(sd * (ex + rx * .9), ey - ry * 1.25 + o.brow * r * .14); c.stroke(); } }
    mouth(c, r, o, t);
    if (o.sweat) { c.fillStyle = '#9FDBFF'; c.strokeStyle = INK; c.lineWidth = r * .02; const q = (t * .8) % 1; c.beginPath(); c.moveTo(.75 * r, -.5 * r + q * .4 * r); c.quadraticCurveTo(.86 * r, -.32 * r + q * .4 * r, .75 * r, -.26 * r + q * .4 * r); c.quadraticCurveTo(.64 * r, -.32 * r + q * .4 * r, .75 * r, -.5 * r + q * .4 * r); c.fill(); c.stroke(); }
    steam(c, r, t, o.steam || 0);
    for (const f of o.hat || []) f(c, r);
    for (const a of (o.arms || []).filter(a => a[5] !== 'back')) arm(c, r, ...a);
    for (const f of o.front || []) f(c, r);
    c.restore();
  }

  // ---------- props ----------
  // a little Portuguese flag on a stick stuck into the chunk: base at (0,0), total height H, cloth waving
  function stickFlag(c, H, t) {
    const pw = H * .05, cw = H * .62, ch = H * .42, top = -H;
    c.save(); c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = pw + H * .03; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, top); c.stroke();
    c.strokeStyle = '#8A5A2B'; c.lineWidth = pw; c.stroke(); c.fillStyle = '#F4C21B'; c.beginPath(); c.arc(0, top, pw * .9, 0, TAU); c.fill();
    const N = 8, wv = j => sin(t * 9 - j * .9) * ch * .1 * (j / N);
    c.beginPath(); c.moveTo(0, top + pw); for (let j = 0; j <= N; j++) c.lineTo(cw * j / N, top + pw + wv(j)); for (let j = N; j >= 0; j--) c.lineTo(cw * j / N, top + pw + ch + wv(j)); c.closePath();
    c.save(); c.clip();
    for (let j = 0; j < N; j++) { c.save(); c.beginPath(); c.rect(cw * j / N - .5, top - ch, cw / N + 1, ch * 3); c.clip(); c.translate(0, wv(j + .5)); FLAG.PT(c, 0, top + pw, cw, ch, true); armillary(c, cw * .4, top + pw + ch * .5, ch * .2); c.fillStyle = 'rgba(0,0,0,' + (.12 * (1 + sin(t * 9 - j * .9)) / 2) + ')'; c.fillRect(cw * j / N, top - ch, cw / N + 1, ch * 3); c.restore(); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = H * .025; c.lineJoin = 'round'; c.stroke();
    c.restore();
  }
  function chunkProp(c, s, rot, flag, t, crumbs = 1) {   // the torn Brazil bulge, size s px (half extent), centred at (0,0); fix1: Brazil's flag + a Portuguese flag stuck in
    if (!CHUNK) return; void flag;
    const [b0, b1, b2, b3] = CHUNK.bb;
    c.save(); c.rotate(rot);
    c.save(); c.translate(s * .05, s * .12); c.scale(s, s); c.fillStyle = '#5B3A22'; c.fill(CHUNK.loc); c.restore();   // the earth under it (thickness)
    c.save(); const P = new Path2D(); P.addPath(CHUNK.loc, new DOMMatrix([s, 0, 0, s, 0, 0])); c.clip(P);
    FLAG.BR(c, b0 * s, b1 * s, (b2 - b0) * s, (b3 - b1) * s);
    const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(20,0,30,.22)'); c.fillStyle = g; c.fillRect(-s * 1.2, -s * 1.2, s * 2.4, s * 2.4); c.restore();
    c.strokeStyle = INK; c.lineWidth = Math.max(3, s * .035); c.lineJoin = 'round'; c.stroke(P);
    // the Portuguese flag on a stick (≈15 % of the chunk's height + the cloth), stuck in the upper part of the chunk
    const H = Math.max(18, (b3 - b1) * s * .17); c.save(); c.translate(lerp(b0, b2, .42) * s, lerp(b1, b3, .3) * s); c.rotate(-rot * .6 + .08); stickFlag(c, H, t); c.restore();
    if (window.TL) TL.obj(c, 'brazil', 0, 0, s * .8);
    c.restore();
    // crumbs falling from the torn edge
    for (let i = 0; i < 9 * crumbs; i++) { const q = (t * 1.3 + i / 9) % 1, x = (hash(i * 3.1) - .2) * s * 1.2, y = s * .4 + q * s * 1.4; c.globalAlpha = (1 - q) * .9; c.fillStyle = i % 2 ? '#6E4A2C' : '#8A6440'; c.beginPath(); c.arc(x, y, s * (.025 + .02 * hash(i)), 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  const morion = (k, bounce) => (c, r) => {   // conquistador morion: steel, comb, curved brim, plume — falls (k 0→1) and bounces
    if (k <= 0) return; const y = -r * .72 - (1 - eob(k)) * r * 3.2 - bounce * r * .08;
    c.save(); c.translate(0, y); c.globalAlpha = cl(k * 4); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = r * .05;
    const st = c.createLinearGradient(-r, -r * .5, r, r * .2); st.addColorStop(0, '#F1F4F8'); st.addColorStop(.45, '#AEB7C4'); st.addColorStop(1, '#6E7787');
    c.fillStyle = st; c.beginPath(); c.moveTo(-1.08 * r, .05 * r); c.quadraticCurveTo(-1.2 * r, -.25 * r, -.95 * r, -.18 * r); c.quadraticCurveTo(0, -.02 * r, .95 * r, -.18 * r); c.quadraticCurveTo(1.2 * r, -.25 * r, 1.08 * r, .05 * r); c.quadraticCurveTo(0, .16 * r, -1.08 * r, .05 * r); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.62 * r, -.08 * r); c.quadraticCurveTo(-.6 * r, -.62 * r, 0, -.66 * r); c.quadraticCurveTo(.6 * r, -.62 * r, .62 * r, -.08 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#C3CBD6'; c.beginPath(); c.moveTo(-.42 * r, -.5 * r); c.quadraticCurveTo(0, -1.08 * r, .42 * r, -.5 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#F4C21B'; for (const bx of [-.45, -.15, .15, .45]) { c.beginPath(); c.arc(bx * r, -.08 * r, .035 * r, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = r * .03; c.beginPath(); c.moveTo(-.4 * r, -.4 * r); c.quadraticCurveTo(-.2 * r, -.6 * r, 0, -.62 * r); c.stroke();
    c.fillStyle = '#C8102E'; c.strokeStyle = INK; c.lineWidth = r * .03; c.beginPath(); c.moveTo(.45 * r, -.5 * r); c.quadraticCurveTo(1.0 * r, -1.2 * r, 1.25 * r, -.85 * r); c.quadraticCurveTo(.95 * r, -.8 * r, .55 * r, -.38 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFF3E0'; c.beginPath(); c.moveTo(.5 * r, -.46 * r); c.quadraticCurveTo(.85 * r, -1.0 * r, 1.05 * r, -.88 * r); c.quadraticCurveTo(.85 * r, -.75 * r, .55 * r, -.42 * r); c.fill();
    c.restore();
  };
  const navHat = (k, t) => (c, r) => {   // wide black navigator hat with a white plume
    if (k <= 0) return; const y = -r * .78 - (1 - eob(k)) * r * 3;
    c.save(); c.translate(0, y); c.rotate(-.1); c.globalAlpha = cl(k * 4); c.strokeStyle = INK; c.lineWidth = r * .05; c.lineJoin = 'round';
    c.fillStyle = '#26222C'; c.beginPath(); c.ellipse(0, 0, 1.22 * r, .25 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.6 * r, -.05 * r); c.quadraticCurveTo(-.62 * r, -.68 * r, 0, -.7 * r); c.quadraticCurveTo(.62 * r, -.68 * r, .6 * r, -.05 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#D21F2A'; c.fillRect(-.6 * r, -.22 * r, 1.2 * r, .14 * r); c.fillStyle = '#F4C21B'; c.beginPath(); c.arc(.2 * r, -.15 * r, .08 * r, 0, TAU); c.fill();
    const w = .12 * sin(t * 3.3); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(.25 * r, -.2 * r); c.quadraticCurveTo(-.4 * r, -1.25 * r + w * r, -1.1 * r, -.95 * r + w * r); c.quadraticCurveTo(-.5 * r, -.75 * r, .25 * r, -.12 * r); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(160,170,190,.9)'; c.lineWidth = r * .02; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(lerp(.25, -1.0, i / 6) * r, lerp(-.18, -.98, i / 6) * r + w * r * i / 6); c.lineTo(lerp(.25, -1.0, i / 6) * r + .08 * r, lerp(-.18, -.98, i / 6) * r + .14 * r + w * r * i / 6); c.stroke(); }
    c.restore();
  };
  function sword(c, r, a, k) {   // rapier held in the hand at the current origin, blade up along angle a
    if (k <= 0) return; c.save(); c.rotate(a); c.globalAlpha = cl(k * 3); c.strokeStyle = INK; c.lineWidth = r * .03; c.lineJoin = 'round';
    const L = r * 1.9 * eoc(k);
    c.fillStyle = '#E4E9F0'; c.beginPath(); c.moveTo(-r * .045, -r * .2); c.lineTo(-r * .02, -r * .2 - L); c.lineTo(r * .02, -r * .2 - L); c.lineTo(r * .045, -r * .2); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = r * .015; c.beginPath(); c.moveTo(-r * .01, -r * .25); c.lineTo(-r * .005, -r * .15 - L * .95); c.stroke();
    c.strokeStyle = INK; c.lineWidth = r * .03; c.fillStyle = '#F4C21B'; c.beginPath(); c.ellipse(0, -r * .17, r * .2, r * .08, 0, Math.PI, TAU); c.fill(); c.stroke();
    c.fillRect(-r * .32, -r * .2, r * .64, r * .05); c.strokeRect(-r * .32, -r * .2, r * .64, r * .05); c.fillStyle = '#5A2E14'; c.fillRect(-r * .04, -r * .15, r * .08, r * .22);
    c.fillStyle = '#F4C21B'; c.beginPath(); c.arc(0, r * .1, r * .06, 0, TAU); c.fill(); c.stroke();
    if (k > .3 && k < 1.6) { const q = (k - .3) / 1.3; c.fillStyle = `rgba(255,255,255,${1 - q})`; for (let i = 0; i < 4; i++) { const yy = -r * .2 - L * (.3 + .2 * i), s = r * .08 * (1 - q); c.beginPath(); c.moveTo(r * .1, yy - s); c.lineTo(r * .12, yy); c.lineTo(r * .1 + s, yy); c.lineTo(r * .12, yy); c.lineTo(r * .1, yy + s); c.fill(); } }
    c.restore();
  }
  function spyglass(c, r, k) {   // brass telescope from the right eye outwards (k = raised 0→1)
    if (k <= 0) return; c.save(); c.translate(.38 * r, -.14 * r); c.rotate(lerp(1.2, -.28, eio(k))); c.strokeStyle = INK; c.lineWidth = r * .035;
    const g = c.createLinearGradient(0, -r * .14, 0, r * .14); g.addColorStop(0, '#FFE08A'); g.addColorStop(.5, '#D9A21E'); g.addColorStop(1, '#8F6410');
    for (const [x0, x1, h] of [[r * .05, r * .5, .1], [r * .48, r * .95, .12], [r * .93, r * 1.45, .14]]) { c.fillStyle = g; c.beginPath(); c.roundRect(x0, -h * r, x1 - x0, 2 * h * r, r * .03); c.fill(); c.stroke(); c.fillStyle = '#5A3A10'; c.fillRect(x1 - r * .05, -h * r, r * .04, 2 * h * r); }
    c.fillStyle = '#9FE3FF'; c.beginPath(); c.ellipse(r * 1.45, 0, r * .05, r * .13, 0, 0, TAU); c.fill(); c.stroke();
    c.restore();
  }

  // ---------- words (one at a time, in the speaker's colour, popping 1.25 → 1.0 in 0.1 s) ----------
  // word onsets = the real voice (out/rivals_1/voice, RMS per 20 ms; placed by tools/rivals_voice.mjs): PT_C_valf / ES_A_harry
  const WORDS = [
    ['P', 'HEY', .12], ['P', 'SPAIN!', .6], ['P', 'LOOK!', 1.22, 1.95],
    ['S', 'WHAT?!', 2.1], ['S', "THAT'S", 3.11], ['S', 'MY', 3.35], ['S', 'SIDE!', 3.81, 4.35],
    ['P', 'FINDERS', 4.45], ['P', 'KEEPERS!', 5.11, 5.95],
    ['S', 'OH', 6.55], ['S', 'YEAH?!', 6.85, 7.7], ['S', 'WATCH', 8.05], ['S', 'THIS!', 8.61, 9.12],
  ];
  const STYLE = { P: ['#2FD36B', '#C8102E'], S: ['#FFD21F', '#C8102E'] };
  function wordAt(t) { for (let i = 0; i < WORDS.length; i++) { const [who, w, t0, t1] = WORDS[i], tn = t1 ?? WORDS[i + 1][2]; if (t >= t0 && t < tn) return { who, w, t0, k: t - t0 }; } return null; }
  const talkAmp = (t, who) => { const w = wordAt(t); if (!w || w.who !== who || w.k > .42) return 0; return abs(sin(w.k * 15)) * (1 - w.k / .5) + .2; };
  function word(c, wd, x, y) {
    // fix (overlay check): the word fits 54…950 px (5 % margin left, YouTube icons right): long words get a smaller font, x is clamped by its width
    const sc = 1.15 - .15 * eoc(wd.k / .1), [fill, edge] = STYLE[wd.who];
    c.save(); c.font = '900 118px "Arial Black"'; let fs = 118, w = c.measureText(wd.w).width; if (w > 760) { fs = Math.floor(118 * 760 / w); c.font = `900 ${fs}px "Arial Black"`; w = c.measureText(wd.w).width; }
    const half = (w / 2 + 22) * 1.02; x = cl(x, 54 + half, 950 - half);
    c.translate(x, y); c.scale(sc, sc); c.rotate(wd.who === 'S' ? -.05 : .04); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(wd.w, 6, 10);
    c.strokeStyle = '#fff'; c.lineWidth = 30; c.strokeText(wd.w, 0, 0); c.strokeStyle = edge; c.lineWidth = 18; c.strokeText(wd.w, 0, 0); c.fillStyle = fill; c.fillText(wd.w, 0, 0);
    if (window.TL) TL.text(c, wd.w, -w / 2 - 15, -fs * .6, w / 2 + 15, fs * .6);
    c.restore();
  }

  // ---------- the director ----------
  const jumpAir = (t, t0, d, h) => { const q = seg(t, t0, t0 + d); return q > 0 && q < 1 ? 4 * h * q * (1 - q) : 0; };
  const squash = (t, t0) => { const q = seg(t, t0, t0 + .28); return q > 0 && q < 1 ? sin(q * Math.PI) * (1 - q) : 0; };
  const blinkAt = (t, seed) => { const p = 2.6 + seed * .7, q = ((t + seed * 1.3) % p) / p; return q > .965 ? sin((q - .965) / .035 * Math.PI) : 0; };

  function draw(c, t, ks = 1) {
    t = cl(t, 0, END - 1e-6);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const cam = camAt(t); if (window.TL) TL.cam(cam.s);
    c.save(); c.translate(540, 960); c.scale(cam.s, cam.s); c.translate(-540, -960);
    // the main hit / b22 shake (effect)
    for (const [tp, a, d] of [[B(16), 16, .3], [B(22), 8, .22], [B(28), 7, .22]]) if (t >= tp && t < tp + d) { const q = 1 - (t - tp) / d; c.translate(a * q * sin(t * 90), a * q * cos(t * 73)); }
    mapDraw(c, t, cam);

    // the Tordesillas line: drawn top → bottom from b28 (15.75) to 17.05, golden, glowing, sparks at the tip
    const lk = eio(seg(t, B(28), 17.05));
    const [lx] = SP(cam, LINE, 0), ly0 = -40, ly1 = 1960, tipY = lerp(ly0, ly1, lk);
    if (lk > 0) {
      c.save(); c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,220,90,.35)'; c.lineWidth = 34; c.beginPath(); c.moveTo(lx, ly0); c.lineTo(lx, tipY); c.stroke();
      c.strokeStyle = '#F7C21E'; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#FFF6C8'; c.lineWidth = 4; c.stroke(); c.restore();
      if (lk < 1) for (let i = 0; i < 14; i++) { const a = hash(i * 7.7 + Math.floor(t * 30)) * TAU, d = 20 + 50 * hash(i * 3.1 + Math.floor(t * 30)); c.fillStyle = i % 2 ? '#FFF3A0' : '#FFB21E'; c.beginPath(); c.arc(lx + cos(a) * d, tipY + sin(a) * d * .6 - 10, 4 + 4 * hash(i), 0, TAU); c.fill(); }
    }

    // the giant ruler along the line (appears with the Vatican, slides down into place; under the balls)
    if (t > 15.25 && t < 17.6) {
      const rk = eio(seg(t, 15.3, B(28))); c.save(); c.globalAlpha = cl((17.5 - t) * 3);
      c.translate(lx + 14, lerp(-2000, 0, rk)); c.fillStyle = 'rgba(0,20,40,.25)'; c.fillRect(8, -12, 46, 1980); c.fillStyle = '#F4D27A'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(0, -20, 46, 1980, 8); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(90,60,20,.85)'; c.lineWidth = 2.5; for (let y = 0; y < 1940; y += 28) { c.beginPath(); c.moveTo(0, y); c.lineTo(y % 140 === 0 ? 24 : 12, y); c.stroke(); }
      c.restore();
    }
    // ships
    // fix1: ships of one fleet never overlap — a later ship that comes too close to an earlier one is held back along its own heading
    // (ellipse 1.35 L × 1.05 L around each ship; continuous, so no jitter)
    const fleet = (list, L) => {
      const out = [];
      for (const s of list) {
        let [x, y, a] = s; const bx = -cos(a), by = -sin(a), A = 1.35 * L, Bv = 1.05 * L;
        for (const o of out) { const dx = x - o[0], dy = y - o[1], cq = (dx / A) ** 2 + (dy / Bv) ** 2 - 1; if (cq >= 0) continue;
          const qa = (bx / A) ** 2 + (by / Bv) ** 2, qb = 2 * (dx * bx / A / A + dy * by / Bv / Bv), sh = (-qb + Math.sqrt(qb * qb - 4 * qa * cq)) / (2 * qa); x += bx * sh; y += by * sh; }
        out.push([x, y, a, s[3]]);
      }
      return out;
    };
    const LG = 118 * (cam.z > 3 ? 1.2 : 1), gal = [];
    GALLEONS.forEach((pts, i) => { const t0 = 9.85 + i * .25, k = seg(t, t0, t0 + 1.9); if (t < t0 || t > 13.3) return; gal.push([...along(cam, pts, eio(k)), cl((t - t0) * 4) * cl((13.3 - t) * 2.5)]); });
    for (const [x, y, a, al] of fleet(gal, LG)) ship(c, x, y, a, LG, t, 'galleon', al);
    const LC = lerp(105, 128, cl((cam.z - 2.4) / .7)), car = [];
    CARAVELS.forEach((pts, i) => { const t0 = 12.85 + i * .1, t1 = i ? 14.85 : 14.2, k = seg(t, t0, t1); if (t < t0 || t > 15.2) return; car.push([...along(cam, pts, eio(k)), cl((t - t0) * 4) * cl((15.2 - t) * 3)]); });
    for (const [x, y, a, al] of fleet(car, LC)) ship(c, x, y, a, LC, t, 'caravel', al);

    // ---------- balls ----------
    const SH = [-3.75, 40.1], PH = [-8.25, 39.85];   // home ground points (Spain, Portugal)
    const rHome = lerp(105, 172, cl((cam.z - 2.5) / 3.5));
    // flight to the line (15.2 → 16.45): Spain to the west of the line, Portugal to the east of it
    const fl = eio(seg(t, 15.2, 16.45)), SL = [-63, 0.5], PL = [-30, -1.5];
    const gS = [lerp(SH[0], SL[0], fl), lerp(SH[1], SL[1], fl)], gP = [lerp(PH[0], PL[0], fl), lerp(PH[1], PL[1], fl)];
    let [sx, sy] = SP(cam, ...gS), [px, py] = SP(cam, ...gP);
    // fix (must_see): the two swap sides in the flight (Spain → west, Portugal → east) — Spain arcs HIGH, Portugal low, so they pass one above the other
    const arc = fl > 0 && fl < 1 ? sin(fl * Math.PI) : 0;
    let rS = t < 15.2 ? rHome : lerp(rHome, 128, fl), rP = rS;
    if (t > 17.4) { const k = eio(seg(t, 17.4, 18.35)); rP = lerp(128, 168, k); rS = lerp(128, 138, k); }
    // on the wide plans the two homes are a few px apart: keep the balls side by side (Portugal west, Spain east)
    // Portugal steps out onto the Atlantic; wider while the spyglass sweeps towards Spain (fix: it covered Spain's face); the push fades out early in the flight
    if (fl < .35) { const need = (rS + rP) * lerp(1.1, 1.32, eio(seg(t, 12.5, 13.0))), d = sx - px; if (d < need) px -= (need - d) * (1 - eio(seg(fl, 0, .35))); }
    // the Vatican's place (its cloud) — needed before the balls: Spain's arc must pass under it
    const vatAt = () => { const kd = eoc(seg(t, 15.2, 15.75)), vy = t < B(28) ? lerp(-160, 330, kd) : Math.min(1400, Math.max(330, tipY - 130 * (1 - seg(t, 16.95, 17.15))));
      // fix2: it descends on the free right side (x 900; the line is still at the left edge where Portugal stands), moves onto the line 15.75–16.25
      return { vx: lerp(900, cl(lx + 95, 170, 880), eio(seg(t, 15.75, 16.25))), yy: vy - seg(t, 17.15, 17.55) * 900 }; };
    // fix2: the flight — Spain's arc stays ≥ 1 ball radius under the Vatican's cloud (hat included) where they are one above the other;
    // the two swap sides (Spain → west, Portugal → east): where they would overlap, Portugal dips lower (ellipse 2.4 r wide × 2.9 r tall between centres: bodies apart, the lower one's hat under the upper one's chin)
    let flyAirS = arc * 220, flyAirP = arc * 60;   // (the sword reaches right: the cap window is measured from Spain's sword side)
    if (t > 15.15 && t < 17.6) { const V = vatAt(), cap = sy - 3.9 * rS - (V.yy + 94), w = 1 - seg(abs(sx + .9 * rS - V.vx), rS + 110, rS + 260); if (flyAirS > cap) flyAirS -= w * (flyAirS - Math.max(0, cap)); }   // lowers the arc only (never pushes Spain under the ground when the Vatican rides the quill down)
    if (t > 15.2 && t < 17.4) { const dx = abs(sx - px), dmin = 2.4 * (rS + rP) / 2, need = 2.9 / 2.4 * Math.sqrt(Math.max(0, dmin * dmin - dx * dx)), dy = (py - flyAirP - rP) - (sy - flyAirS - rS); if (dy < need) flyAirP -= (need - dy) * Math.min(1, arc * 3); }   // only in the air: standing side by side at the line is fine
    // Portugal: hook (holding the bulge overhead) → hides it behind (4.22–5.45) → tongue → watches Spain → power-up → flight → laugh + rip
    const ws = wordAt(t), talkP = talkAmp(t, 'P'), talkS = talkAmp(t, 'S');
    const P = { id: 'PT', x: px, y: py, r: rP, flag: flagStateP(t), look: [.6, -.1], mouth: talkP > 0 ? 'talkP' : 'smirk', talk: talkP, blink: blinkAt(t, 1), arms: [], back: [], front: [], hat: [] };
    const S = { id: 'ES', x: sx, y: sy, r: rS, flag: flagStateS(t), look: [-.7, -.3], mouth: 'shock', blink: blinkAt(t, 2), arms: [], hat: [], front: [] };
    // ---- Portugal ----
    const hold = (lift, wob) => {   // chunk overhead, both hands up
      P.arms.push([-1, -.55, -1.25 - .1 * lift + wob * .03, 'open', -.3], [1, .55, -1.25 - .1 * lift - wob * .03, 'open', .3]);
      P.front.push((c, r) => { c.save(); c.translate(0, -1.95 * r - .12 * r * lift); c.rotate(.06 * sin(t * 5)); chunkProp(c, r * 1.2, 0, flagStateP(t)[2] > .5 ? 'PTR' : 'PT', t); c.restore(); });
    };
    if (t < 4.22) {
      const lift = .5 + .5 * sin(t * 7), q = seg(t, 0, .6); P.sy = 1 + .04 * sin(t * 7); P.sx = 1 - .03 * sin(t * 7); P.rot = .05 * sin(t * 3.5);
      P.look = t < 2 ? [.5, -.5] : [.8, 0]; if (t < 1.75) hold(lift + q, sin(t * 7)); else hold(lift * .5, sin(t * 5));
      P.air = t < .9 ? 14 * abs(sin(t * 7)) : 0;
      if (t > 2.1) { P.mouth = talkP > 0 ? 'talkP' : 'smirk'; P.look = [.9, -.1]; }
    } else if (t < 6.42) {   // hide it behind the back (≥1.2 s), then the tongue
      const k = eio(seg(t, 4.22, 5.45)), sw = sin(t * 4);
      if (k < .5) { hold(1 - k * 2, 0); P.arms = [[-1, lerp(-.55, -1.2, k * 2), lerp(-1.3, -.4, k * 2), 'open', -.3], [1, lerp(.55, -.3, k * 2), lerp(-1.3, -.9, k * 2), 'open', .3]]; P.front = []; P.front.push((c, r) => { c.save(); c.translate(lerp(0, -.9 * r, k * 2), lerp(-1.95 * r, -.9 * r, k * 2)); chunkProp(c, r * 1.05 * lerp(1, .92, k * 2), lerp(0, -.6, k * 2), 'PT', t, .5); c.restore(); }); }
      else { const q = (k - .5) * 2; P.back.push((c, r) => { c.save(); c.translate(lerp(-.9 * r, -1.0 * r, q), lerp(-.9 * r, -.35 * r, q)); chunkProp(c, r * .92, lerp(-.6, -.35, q) + .05 * sw, 'PT', t, 0); c.restore(); }); P.arms = [[-1, -1.1, -.05, 'open', -1.2, 'back'], [1, 1.0, .55, 'open', .4]]; }
      P.look = [.7, -.2]; P.rot = -.12 * k + .04 * sw; P.mouth = talkP > 0 ? 'talkP' : (t > 5.55 ? 'tongue' : 'smirk'); P.lid = t > 5.55 ? .55 : .2; P.slant = .15;
    } else if (t < B(22)) {   // smug, watching Spain boil; then the empire of Spain grows → annoyed
      P.back.push((c, r) => { c.save(); c.translate(-1.0 * r, -.35 * r); chunkProp(c, r * .92, -.35 + .04 * sin(t * 4), 'PT', t, 0); c.restore(); });
      P.arms = [[-1, -1.1, -.05, 'open', -1.2, 'back'], [1, 1.0, .5, 'open', .3]];
      P.look = [.8, -.1]; P.mouth = t < B(16) ? (t > 8.2 ? 'o' : 'smirk') : 'frown'; P.lid = t < B(16) ? .25 : .35; P.slant = t < B(16) ? .1 : -.2; P.sweat = t > 9.6 && t < 12.3;
      if (t > B(16)) { P.look = [-.6, .4]; P.back = []; P.arms = [[-1, -1.05, .45, 'fist', 0], [1, 1.05, .45, 'fist', 0]]; P.shake = .3; }
    } else if (t < 15.2) {   // power-up: flag → royal XVI c., the hat drops, the spyglass to the eye
      const kH = seg(t, B(22) + .25, B(22) + .95), kG = seg(t, 13.0, 14.1);
      P.hat.push(navHat(kH, t)); P.mouth = 'smirk'; P.lid = .3; P.slant = .12; P.look = [-.4, .5];
      P.arms = [[-1, -1.05, .45, 'open', -.2], [1, lerp(1.05, 1.0, eio(kG)), lerp(.45, -.28, eio(kG)), 'open', -.5]];
      P.front.push((c, r) => spyglass(c, r, kG));
      const sq = squash(t, B(22)); P.sy = 1 - .12 * sq; P.sx = 1 + .1 * sq; P.air = jumpAir(t, B(22) + .02, .4, 30);
    } else {   // flight to the line, reaching; frozen open-mouthed; then the laugh and the rip
      P.hat.push(navHat(1, t)); P.look = [-.9, .3];
      const reach = eio(seg(t, 15.6, 16.4));
      P.arms = [[-1, lerp(-1.05, -1.55, reach), lerp(.45, -.05, reach), 'open', -.8], [1, 1.05, .45, 'open', .2]];
      P.mouth = t < 15.9 ? 'smirk' : 'gape'; P.lid = 0; P.air = flyAirP; P.rot = fl > 0 && fl < 1 ? -.25 * sin(fl * Math.PI) : 0;
      if (t > 16.1 && t < 17.4) { P.shake = .25; P.look = [-.2, -.9]; P.sx = 1.03; P.sy = .97; }
      if (t >= 17.4) {
        P.mouth = 'laugh'; P.lid = .45; P.slant = .15; P.look = [0, -.6]; P.sy = 1 + .05 * sin(t * 18); P.sx = 1 - .04 * sin(t * 18); P.rot = .05 * sin(t * 9);
        const k = eio(seg(t, RIP[0], RIP[1]));
        if (t >= RIP[0]) {   // the bulge lifts out of the map, rotates and flies over Portugal's head
          P.arms = [[-1, lerp(-1.2, -.6, k), lerp(.2, -1.75, k), 'open', -.3], [1, lerp(1.2, .6, k), lerp(.2, -1.75, k), 'open', .3]];
          P.chunkFly = k;
        }
      }
    }
    // ---- Spain ----
    if (t < 2.03) {   // shock
      S.mouth = 'shock'; S.shake = 1; S.look = [-.8, -.5]; S.lid = 0; S.arms = [[-1, -1.05, .55, 'open', -.4], [1, 1.05, .55, 'open', .4]]; S.sweat = true;
      const q = seg(t, 0, .25); S.sy = 1 + .06 * q; S.sx = 1 - .04 * q;
    } else if (t < 4.22) {   // jumps, points, goes red, shouts
      const air = jumpAir(t, B(3), .5, 70), sq = squash(t, B(3) + .5); S.air = air; S.sy = 1 + (air > 0 ? .1 : -.14 * sq); S.sx = 1 + (air > 0 ? -.07 : .12 * sq);
      const kp = eio(seg(t, B(3), B(3) + .45)); S.arms = [[-1, lerp(-1.05, -1.75, kp), lerp(.55, -.35, kp), 'point', lerp(-.4, -1.45, kp)], [1, 1.05, .45, 'fist', 0]];
      S.red = .3 + .5 * eio(seg(t, B(3), 3.6)); S.mouth = talkS > 0 ? 'shout' : 'grit'; S.talk = talkS; S.look = [-.9, -.2]; S.lid = .2; S.slant = -.3; S.brow = 1; S.rot = -.08 + .03 * sin(t * 12);
    } else if (t < 6.42) {   // fuming at the tongue
      S.red = .8; S.mouth = 'grit'; S.look = [-.9, 0]; S.lid = .3; S.slant = -.35; S.brow = 1; S.shake = .5; S.arms = [[-1, -1.05, .45, 'fist', 0], [1, 1.05, .45, 'fist', 0]]; S.steam = seg(t, 5.3, 6.0) * .5;
    } else if (t < B(16)) {   // boiling: steam, clenched fists trembling, «OH YEAH?… WATCH THIS!»
      S.red = .85 + .15 * seg(t, 6.42, 8.9); S.steam = .5 + .5 * seg(t, 6.42, 7.4); S.shake = .7 + .5 * seg(t, 7.6, 9.0);
      S.mouth = talkS > 0 ? 'shout' : 'grit'; S.talk = talkS; S.look = t < 8 ? [-.9, 0] : [0, 0]; S.lid = .32; S.slant = -.38; S.brow = 1;
      S.arms = [[-1, -1.0, .42 - .05 * sin(t * 30), 'fist', 0], [1, 1.0, .42 + .05 * sin(t * 30), 'fist', 0]];
      const sw = seg(t, 7.9, 8.9); S.sy = 1 - .08 * sw; S.sx = 1 + .07 * sw;   // crouches before the jump of the power-up
    } else if (t < 15.2) {   // power-up: Burgundy cross, the morion falls with a bounce, the sword; proud
      const kM = seg(t, B(16) + .15, B(16) + .75), bounce = abs(sin(seg(t, B(16) + .75, B(16) + 1.1) * Math.PI * 2)) * (1 - seg(t, B(16) + .75, B(16) + 1.1));
      S.hat.push(morion(kM, bounce)); S.red = .6 * (1 - seg(t, B(16), B(16) + .8)); S.mouth = 'proud'; S.lid = .15; S.slant = -.1; S.look = [-.6, .4];
      const kS = seg(t, B(16) + .45, B(16) + 1.25);
      S.arms = [[-1, -1.05, .5, 'open', -.3], [1, lerp(1.05, 1.15, eio(kS)), lerp(.5, -.75, eio(kS)), 'fist', 0]];
      S.front.push((c, r) => { c.save(); c.translate(lerp(1.05, 1.15, eio(kS)) * r, lerp(.5, -.75, eio(kS)) * r); sword(c, r, .25 + .08 * sin(t * 4), kS * 1.7); c.restore(); });
      const sq = squash(t, B(16)); S.air = jumpAir(t, B(16) - .02, .45, 60); S.sy = 1 + (S.air > 0 ? .08 : -.12 * sq); S.sx = 1 + (S.air > 0 ? -.06 : .1 * sq);
      if (t > B(22)) { S.mouth = 'frown'; S.look = [.9, .4]; S.lid = .35; S.slant = -.3; S.red = .35 * seg(t, B(22), 13.5); }
    } else {   // flight to the line, reaching with the sword; frozen; facepalm
      S.hat.push(morion(1, 0)); S.look = [.9, .3]; const reach = eio(seg(t, 15.6, 16.4));
      S.arms = [[-1, -1.05, .5, 'open', -.3], [1, lerp(1.15, 1.6, reach), lerp(-.75, -.1, reach), 'fist', 0]];
      S.front.push((c, r) => { c.save(); c.translate(lerp(1.15, 1.6, reach) * r, lerp(-.75, -.1, reach) * r); sword(c, r, lerp(.25, 1.25, reach), 2); c.restore(); });
      S.mouth = t < 15.9 ? 'grit' : 'gape'; S.air = flyAirS; S.rot = fl > 0 && fl < 1 ? .25 * sin(fl * Math.PI) : 0; S.lid = 0;
      if (t > 16.1 && t < 17.4) { S.shake = .3; S.look = [.2, -.9]; }
      if (t > 17.62) {   // facepalm: the left hand onto the forehead (≥0.8 s), eyes squeezed
        const k = eio(seg(t, 17.62, 18.45)); S.arms = [[-1, lerp(-1.05, -.1, k), lerp(.5, -.78, k), 'open', lerp(-.3, -1.4, k)], [1, 1.25, .3, 'fist', 0]];
        S.front = [(c, r) => { c.save(); c.translate(1.25 * r, .3 * r); sword(c, r, 2.4, 2); c.restore(); }];
        S.mouth = k > .7 ? 'frown' : 'gape'; S.lid = .2 + .7 * k; S.look = [0, .6]; S.red = .5 * k; S.rot = -.1 * k;
        if (k > .95) { const q = seg(t, 18.45, 18.7); S.sy = 1 - .06 * sin(q * Math.PI); }
      }
    }
    // order: the farther (higher on screen) first
    // the flying bulge (from its place on the map to over Portugal's head). fix2 (owner 09.12): keeps its size (s0 → s1, no shrinking),
    // rises on an arc BEHIND Portugal's back: drawn after the other ball(s) and before Portugal, so it may cover Spain's hat/edge, never Portugal's face
    const chunkFly = () => {
      const k = P.chunkFly, x0 = 540 + (CHUNK.cu - cam.cu) * cam.W, y0 = 960 + (CHUNK.cv - cam.cv) * cam.W, s0 = CHUNK.ext * cam.W;
      const x1 = P.x, y1 = P.y - (P.air || 0) - 3.45 * P.r, s1 = P.r * 1.2;   // above the hat
      const kx = eio(seg(k, .15, 1)), ky = eoc(seg(k, 0, .8)), x = lerp(x0, x1, kx), y = lerp(y0, y1, ky) - sin(kx * Math.PI) * 40, s = lerp(s0, s1, eio(k));
      c.save(); c.translate(x, y); c.rotate(sin(k * Math.PI) * -.3 + .06 * sin(t * 5) * k); chunkProp(c, s, 0, 'PTR', t, k); c.restore();
    };
    const list = [P, S].sort((a, b) => a.y - b.y);
    for (const o of list) { if (o === P && P.chunkFly != null) chunkFly(); ball(c, o, t); }
    // Vatican: descends on a little cloud (15.2 → 15.75), «hm!», lays the giant ruler, rides the quill down drawing the line
    if (t > 15.15 && t < 17.6) {
      const { vx, yy } = vatAt(), vr = 62;
      c.save(); c.globalAlpha = 1;
      // cloud
      c.fillStyle = '#FFFFFF'; c.strokeStyle = 'rgba(120,150,190,.9)'; c.lineWidth = 3; for (const [dx, dy, R] of [[-40, 52, 30], [0, 58, 36], [42, 52, 28], [20, 40, 26], [-20, 40, 24]]) { c.beginPath(); c.arc(vx + dx, yy + dy, R, 0, TAU); c.fill(); c.stroke(); }
      const V = { id: 'VA', x: vx, y: yy + 40, r: vr, flag: ['VA', 'VA', 0], look: [-.8, .3], mouth: t < 15.75 ? 'o' : 'calm', blink: blinkAt(t, 3), lid: .3, arms: [[-1, -1.5, .25, 'fist', 0]],
        hat: [(c, r) => { c.save(); c.translate(0, -.8 * r); c.fillStyle = '#FBFAF4'; c.strokeStyle = INK; c.lineWidth = r * .07; c.beginPath(); c.moveTo(-.55 * r, .1 * r); c.lineTo(-.5 * r, -.7 * r); c.quadraticCurveTo(0, -1.5 * r, .5 * r, -.7 * r); c.lineTo(.55 * r, .1 * r); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#F4C21B'; c.fillRect(-.52 * r, -.08 * r, 1.04 * r, .16 * r); c.fillRect(-.07 * r, -1.1 * r, .14 * r, 1.1 * r); c.fillRect(-.3 * r, -.8 * r, .6 * r, .12 * r); c.restore(); }],
        front: [(c, r) => { c.save(); c.translate(-1.5 * r, .25 * r); c.rotate(-.5); c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = r * .05; c.beginPath(); c.moveTo(0, .2 * r); c.quadraticCurveTo(-.5 * r, -1.2 * r, .2 * r, -2.4 * r); c.quadraticCurveTo(.5 * r, -1.1 * r, 0, .2 * r); c.fill(); c.stroke(); c.strokeStyle = '#B8C0CC'; c.beginPath(); c.moveTo(0, .2 * r); c.lineTo(.08 * r, -2.1 * r); c.stroke(); c.fillStyle = '#F4C21B'; c.beginPath(); c.moveTo(-.06 * r, .2 * r); c.lineTo(.06 * r, .2 * r); c.lineTo(0, .55 * r); c.fill(); c.restore(); }] };
      V.rot = .08 * sin(t * 3); ball(c, V, t);
      if (t > 15.3 && t < 15.75) { c.save(); c.font = '900 64px "Arial Black"'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 12; c.fillStyle = '#fff'; const hw = c.measureText('HM!').width / 2 + 8, hx = vx - vr - hw - 14, hy = Math.max(yy + 12, 150); c.strokeText('HM!', hx, hy); c.fillText('HM!', hx, hy); if (window.TL) TL.text(c, 'HM!', hx - hw, hy - 36, hx + hw, hy + 36); c.restore(); }   // left of the Vatican, inside the 5 % margin
      c.restore();
    }
    c.restore();   // camera scale

    // flashes (effects): the main hit, b22
    for (const [tp, a, d] of [[B(16), .85, .16], [B(22), .5, .12], [B(28), .35, .1]]) if (t >= tp && t < tp + d) { c.fillStyle = `rgba(255,255,240,${a * (1 - (t - tp) / d)})`; c.fillRect(0, 0, 1080, 1920); }
    // vignette
    const vg = c.createRadialGradient(540, 900, 600, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,10,30,.32)'); c.fillStyle = vg; c.fillRect(0, 0, 1080, 1920);
    // the word on screen, next to the speaker (never in the right / bottom YouTube zones)
    const wd = wordAt(t);
    if (wd) {
      const o = wd.who === 'P' ? P : S, sp = cam.s, bx = 540 + (o.x - 540) * sp, top = 960 + (o.y - 2 * o.r - (o.air || 0) - 960) * sp;
      const lift = wd.who === 'P' && t < 4.22 ? 2.2 * o.r : .55 * o.r;
      word(c, wd, bx, cl(top - lift - 40, 170, 1380));
    }
    // WHO WINS? from 17.67 (b31.5)
    if (t >= B(31.5)) { const k = t - B(31.5), sc = 1.1 - .1 * eoc(k / .12);   // fix: 124 px, centred in 54…950 (5 % margin + YouTube icons)
      c.save(); c.translate(502, 250); c.scale(sc, sc); c.font = '900 124px "Arial Black"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText('WHO WINS?', 7, 12); c.strokeStyle = INK; c.lineWidth = 34; c.strokeText('WHO WINS?', 0, 0); c.strokeStyle = '#FFC81E'; c.lineWidth = 20; c.strokeText('WHO WINS?', 0, 0); c.fillStyle = '#FFFFFF'; c.fillText('WHO WINS?', 0, 0);
      if (window.TL) { const w = c.measureText('WHO WINS?').width; TL.text(c, 'WHO WINS?', -w / 2 - 17, -72, w / 2 + 17, 72); }
      c.restore(); }
  }
  const tlMeta = () => ({ end: END, cuts: [], firstEvent: .12, title: { present: false, required: false },
    actions: [{ start: 4.22, end: 5.45, name: 'hide' }, { start: B(16) + .15, end: B(16) + 1.25, name: 'morion_sword' }, { start: 10.25, end: 13.1, name: 'spain_fill' }, { start: B(22) + .25, end: 14.1, name: 'hat_spyglass' },
      { start: 13.3, end: 15.65, name: 'portugal_fill' }, { start: 15.2, end: 16.45, name: 'flight' }, { start: B(28), end: 17.05, name: 'line' }, { start: RIP[0], end: RIP[1], name: 'rip' }, { start: 17.62, end: 18.45, name: 'facepalm' }],
    effects: [{ start: B(16), end: B(16) + .3, name: 'hit' }, { start: B(22), end: B(22) + .22, name: 'b22' }, { start: B(28), end: B(28) + .22, name: 'b28' }, { start: 9.25, end: 10.75, name: 'pullout' }] });
  return { load, draw, END, B, tlMeta };
})();
