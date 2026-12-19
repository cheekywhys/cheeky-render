// d2/pen_scenes.js — penalty_1 «Серия пенальти» (STORYBOARD_penalty_1.md). One place for the whole video: an evening stadium seen from
// behind the kicker, 3/4 from above. World: X metres across (0 = goal centre), Z metres from the camera, Y metres up.
// Ground: screen y = HZ + BZ / Z; px per metre = SXK / Z. Characters use a softened perspective (rC) so the far keeper stays readable.
// PEN.draw(c, T, ks) draws the frame at T seconds (ks = output width / 1080). Music grid: tasks/penalty_1_music/beats.json.
window.PEN = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp;
  const BEAT = [0.011, 0.404, 0.798, 1.192, 1.586, 1.979, 2.373, 2.767, 3.161, 3.555, 3.948, 4.342, 4.736, 5.13, 5.524, 5.917, 6.311, 6.705,
    7.099, 7.492, 7.886, 8.28, 8.674, 9.068, 9.461, 9.855, 10.249, 10.643, 11.036, 11.43, 11.824, 12.218, 12.612, 13.005, 13.399, 13.793,
    14.187, 14.581, 14.974, 15.368, 15.762];
  const END = 15.75, NAMES = ['USA', 'GERMANY', 'JAPAN', 'BRAZIL', 'ENGLAND'];   // fix 07.12: Japan and Brazil swapped (interest grows)
  const SC = NAMES.map((n, i) => ({ k: i, name: n, t0: i ? BEAT[8 * i] : 0, t1: i < 4 ? BEAT[8 * i + 8] : END }));
  const bt = (i, k) => BEAT[8 * i + k] - SC[i].t0;          // beat k of scene i, scene-local seconds
  const sceneAt = T => SC[Math.max(0, SC.findIndex((s, i) => T >= s.t0 && (T < s.t1 || i === 4)))] || SC[4];
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };

  // ---------- projection ----------
  const HZ = 623.5, BZ = 7131, SXK = 1694;
  const gy = Z => HZ + BZ / Z, gs = Z => SXK / Z;
  const P = (X, Z, Y = 0) => [540 + X * gs(Z), gy(Z) - Y * gs(Z) * 1.25];
  const rC = (Z, R0 = 172, Z0 = 6.8) => R0 * Math.pow(Z0 / Z, .55);
  const GZ = 20, GW = 3.66, GH = 2.6, NZ = 22, SPOT = [0, 9];
  const ENG_B = [640, 400, 60];   // England: where the flying ball hangs on screen when the camera starts down (x, y, radius at 1080)
  const pulse = (u, a = .04, d = .1) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);

  // ---------- flags not in FUA ----------
  const FL = {
    BR(c, r) { c.fillStyle = '#1FA045'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#FEDF00'; c.beginPath(); c.moveTo(-.92 * r, 0); c.lineTo(0, -.62 * r); c.lineTo(.92 * r, 0); c.lineTo(0, .62 * r); c.closePath(); c.fill();
      c.fillStyle = '#1E3C96'; c.beginPath(); c.arc(0, 0, .36 * r, 0, TAU); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = .07 * r; c.beginPath(); c.arc(-.05 * r, .55 * r, .62 * r, -2.05, -1.0); c.stroke(); },
    JP(c, r) { c.fillStyle = '#FFFFFF'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#C8102E'; c.beginPath(); c.arc(0, 0, .52 * r, 0, TAU); c.fill(); },
    EN(c, r) { c.fillStyle = '#FFFFFF'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#CE1124'; c.fillRect(-.17 * r, -r, .34 * r, 2 * r); c.fillRect(-r, -.17 * r, 2 * r, .34 * r); },
    CH(c, r) { c.fillStyle = '#E20E17'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#FFFFFF'; c.fillRect(-.14 * r, -.56 * r, .28 * r, 1.0 * r); c.fillRect(-.5 * r, -.2 * r, 1.0 * r, .28 * r); },
  };

  // ---------- the football: white with black pentagons on a turning sphere, a shadow on the grass ----------
  const PHI = (1 + Math.sqrt(5)) / 2, ICO = [];
  for (const [a, b] of [[1, PHI], [1, -PHI], [-1, PHI], [-1, -PHI]]) ICO.push([0, a, b], [a, b, 0], [b, 0, a]);
  ICO.forEach(v => { const n = Math.hypot(...v); v[0] /= n; v[1] /= n; v[2] /= n; });
  function fball(c, x, y, r, rot, id = 'ball') {
    ob(c, id, x, y, r);
    c.save(); c.translate(x, y);
    c.fillStyle = '#FAFAF6'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.save(); c.clip();
    const ca = cos(rot), sa = sin(rot), cb = cos(rot * .6 + .4), sb = sin(rot * .6 + .4);
    for (const v of ICO) {
      let [vx, vy, vz] = v; [vx, vz] = [vx * ca + vz * sa, -vx * sa + vz * ca]; [vy, vz] = [vy * cb - vz * sb, vy * sb + vz * cb];
      if (vz < -.15) continue;
      const ang = Math.atan2(vy, vx), k = Math.max(.12, vz);
      c.save(); c.translate(vx * r, vy * r); c.rotate(ang); c.scale(k, 1); c.rotate(-ang + rot);
      c.fillStyle = '#16141C'; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; i ? c.lineTo(cos(a) * .3 * r, sin(a) * .3 * r) : c.moveTo(cos(a) * .3 * r, sin(a) * .3 * r); } c.closePath(); c.fill(); c.restore();
    }
    const g = c.createRadialGradient(-.35 * r, -.4 * r, .1 * r, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,10,40,.45)');
    c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
    c.strokeStyle = INK; c.lineWidth = Math.max(1.5, .09 * r); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.restore();
  }
  function shadow(c, x, y, rx, a = .4) { c.save(); c.translate(x, y); c.scale(1, .28); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,20,0,${a})`); g.addColorStop(1, 'rgba(0,20,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }
  // the football in world coordinates (shadow on the grass + the ball)
  function wball(c, X, Z, Y, rot) {
    const [gx, gyy] = P(X, Z), s = gs(Z), r = Math.max(9, .2 * s);
    shadow(c, gx, gyy, r * 1.3, .45 * cl(1 - Y / 6));
    const [x, y] = P(X, Z, Y); fball(c, x, y - r, r, rot); return [x, y - r, r];
  }

  // ---------- background: sky, stands with fans, floodlights, pitch ----------
  const FAN = [], STAR = [], PAL = [['#B22234', '#FFFFFF'], ['#1FA045', '#FEDF00'], ['#002395', '#FFFFFF'], ['#C8102E', '#FFFFFF'], ['#FFCE00', '#141414'],
    ['#009246', '#CE2B37'], ['#75AADB', '#FFFFFF'], ['#FF7F00', '#FFFFFF'], ['#E20E17', '#FFFFFF'], ['#003893', '#FFD100'], ['#EF3340', '#00843D']];
  for (let row = 0; row < 15; row++) {
    const y = 598 - row * 23.5 - row * row * .25, fr = 11.5 - row * .25, n = Math.ceil(1180 / (fr * 2.15));
    for (let i = 0; i < n; i++) { const h = hash(row * 1000 + i); FAN.push({ x: -50 + i * fr * 2.15 + (hash(i * 7 + row) - .5) * 5, y, r: fr * (.85 + .3 * hash(i + row * 31)), p: PAL[Math.floor(h * PAL.length)], ph: hash(i * 13 + row * 3) * TAU, flag: hash(i * 3 + row * 17) < .28, row }); }
  }
  for (let i = 0; i < 520; i++) STAR.push([hash(i * 1.7 + 5) * 1180 - 50, -2700 + hash(i * 2.3 + 9) * 2900, .6 + 2.2 * hash(i * 5.1) ** 3, hash(i * 9.7) * TAU]);
  const LAMPS = [[95, 96, 1], [985, 96, 1], [318, 168, .62], [762, 168, .62]];

  function sky(c, st) {
    const g = c.createLinearGradient(0, -2700, 0, 300); g.addColorStop(0, '#02030D'); g.addColorStop(.55, '#0A0E2E'); g.addColorStop(.85, '#1C1A52'); g.addColorStop(1, '#3B2464');
    c.fillStyle = g; c.fillRect(-200, -2800, 1480, 3200);
    for (const [x, y, r, ph] of STAR) { const a = Math.max(cl((180 - y) / 900), (st.stars || 0) * cl((172 - y) / 70) * cl((y + 950) / 300)) * (.55 + .45 * sin(st.t * 3 + ph)); if (a <= .02) continue; c.fillStyle = `rgba(255,250,235,${a})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  }
  function stands(c, st) {
    // the stand: a dark bowl behind the goal, then the roof edge
    c.fillStyle = '#15122A'; c.fillRect(-200, 180, 1480, 460);
    c.fillStyle = '#0C0A1C'; c.beginPath(); c.moveTo(-200, 230); c.quadraticCurveTo(540, 175, 1280, 230); c.lineTo(1280, 160); c.quadraticCurveTo(540, 110, -200, 160); c.closePath(); c.fill();
    const t = st.frozen != null ? st.frozen : st.t, live = st.frozen == null;
    for (const f of FAN) {
      // fix2 (England): fans have eyes; after the kick they look UP one after another and lift their heads
      const up = st.eyes ? ease.io(cl((st.t - st.eyes.t0 - .05 - .3 * hash(f.x * .37 + f.row * 7)) / .15)) : 0;
      const bob = live ? 2.2 * Math.max(0, sin(t * 9.5 + f.ph)) : 0, x = f.x, y = f.y - bob - 3 * up;
      c.fillStyle = f.p[0]; c.beginPath(); c.arc(x, y, f.r, PI, TAU); c.fill(); c.fillStyle = f.p[1]; c.beginPath(); c.arc(x, y, f.r, 0, PI); c.fill();
      if (f.flag) { const w = sin(t * 7 + f.ph) * .5, fx = x + f.r * .7, fy = y - f.r * 2.4;
        c.strokeStyle = '#D8D2C2'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + f.r * .5, y - f.r * .2); c.lineTo(fx + w * 4, fy); c.stroke();
        c.fillStyle = f.p[0]; c.beginPath(); c.moveTo(fx + w * 4, fy); c.quadraticCurveTo(fx + f.r * 1.1, fy + w * 5, fx + f.r * 2.1 + w * 3, fy + 2); c.lineTo(fx + f.r * 2.1 + w * 3, fy + f.r * 1.1); c.quadraticCurveTo(fx + f.r * 1.1, fy + f.r + w * 5, fx + w * 4, fy + f.r * 1.2); c.closePath(); c.fill(); }
      if (st.eyes) { const lx = lerp(st.eyes.look[0] + .6 * (hash(f.ph * 3) - .5), .15 * (hash(f.ph) - .5), up), ly = lerp(st.eyes.look[1], -1, up);
        for (const s of [-1, 1]) { const ex = x + s * .34 * f.r, ey = y - .1 * f.r; c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex, ey, .29 * f.r, 0, TAU); c.fill();
          c.fillStyle = '#121019'; c.beginPath(); c.arc(ex + lx * .12 * f.r, ey + ly * .12 * f.r, .16 * f.r, 0, TAU); c.fill(); } }
    }
    // camera flashes
    if (live) for (let i = 0; i < 9; i++) { const slot = Math.floor(t * 7 + i * .37), h = hash(slot * 31 + i * 7); if (h > .55) continue; const f = FAN[Math.floor(hash(slot * 13 + i) * FAN.length)], k = 1 - ((t * 7 + i * .37) % 1);
      const g = c.createRadialGradient(f.x, f.y - 4, 0, f.x, f.y - 4, 22 * k); g.addColorStop(0, `rgba(255,255,255,${.95 * k})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(f.x - 25, f.y - 29, 50, 50); }
    // a wave of light running along the stand
    if (live) { const wx = ((t * 520) % 1700) - 300; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(wx - 140, 0, wx + 140, 0); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(.5, 'rgba(255,240,200,.22)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(wx - 140, 230, 280, 380); c.restore(); }
    // a colour flash over the stand (Brazil: yellow-green)
    if (st.tint) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = st.tint; c.fillRect(-200, 220, 1480, 400); c.restore(); }
    // LED boards
    const bg = c.createLinearGradient(0, 604, 0, 642); bg.addColorStop(0, '#2B1E6E'); bg.addColorStop(1, '#120C38'); c.fillStyle = bg; c.fillRect(-200, 604, 1480, 38);
    for (let i = 0; i < 14; i++) { const x = -60 + i * 95 + ((t * 40) % 95); c.fillStyle = ['#FF3D7F', '#3DDCFF', '#FFD23D', '#7CFF6B'][i % 4]; c.globalAlpha = .75; c.fillRect(x, 612, 62, 22); c.globalAlpha = 1; }
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-200, 604, 1480, 2);
  }
  function floodlights(c, st, front) {
    const dim = st.dim || 0;
    for (const [x, y, k] of LAMPS) {
      if (!front) {   // the tower and the beams
        c.strokeStyle = '#0A0818'; c.lineWidth = 16 * k; c.beginPath(); c.moveTo(x, y + 40 * k); c.lineTo(x + (x < 540 ? -30 : 30) * k, 300); c.stroke();
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - .75 * dim) * k;
        const tx = x < 540 ? 760 : 320, g = c.createLinearGradient(x, y, tx, 1500); g.addColorStop(0, 'rgba(255,248,215,.20)'); g.addColorStop(1, 'rgba(255,248,215,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(x - 40 * k, y); c.lineTo(tx - 520, 1700); c.lineTo(tx + 520, 1700); c.lineTo(x + 40 * k, y); c.closePath(); c.fill(); c.restore();
        c.fillStyle = '#26223D'; c.fillRect(x - 62 * k, y - 34 * k, 124 * k, 68 * k); c.strokeStyle = '#0A0818'; c.lineWidth = 4; c.strokeRect(x - 62 * k, y - 34 * k, 124 * k, 68 * k);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.fillStyle = dim > .5 ? '#9C9480' : '#FFFBEA'; c.beginPath(); c.arc(x + (-45 + i * 30) * k, y + (-14 + j * 28) * k, 11 * k, 0, TAU); c.fill(); }
      } else {        // the glare in front of everything
        c.save(); c.globalCompositeOperation = 'lighter'; const a = (1 - .8 * dim) * k;
        const g = c.createRadialGradient(x, y, 0, x, y, 190 * k); g.addColorStop(0, `rgba(255,252,230,${.75 * a})`); g.addColorStop(.25, `rgba(255,236,190,${.25 * a})`); g.addColorStop(1, 'rgba(255,236,190,0)');
        c.fillStyle = g; c.fillRect(x - 200 * k, y - 200 * k, 400 * k, 400 * k);
        c.strokeStyle = `rgba(255,250,230,${.35 * a})`; c.lineWidth = 3 * k; for (const an of [0, PI / 2, PI / 4, -PI / 4]) { c.beginPath(); c.moveTo(x - cos(an) * 150 * k, y - sin(an) * 150 * k); c.lineTo(x + cos(an) * 150 * k, y + sin(an) * 150 * k); c.stroke(); }
        c.restore();
      }
    }
  }
  function pitch(c) {
    c.fillStyle = '#23862F'; c.fillRect(-200, 640, 1480, 1500);
    for (let Z = 3; Z < 60; Z += 1.6) { if (Math.round((Z - 3) / 1.6) % 2) continue; const y0 = Math.max(640, gy(Z + 1.6)), y1 = gy(Z); c.fillStyle = '#2FA03B'; c.fillRect(-200, y0, 1480, y1 - y0); }
    const g = c.createLinearGradient(0, 640, 0, 1920); g.addColorStop(0, 'rgba(10,20,40,.35)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(255,255,200,.06)'); c.fillStyle = g; c.fillRect(-200, 640, 1480, 1500);
    // lines: goal line, goal area, penalty spot
    c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineCap = 'round';
    const L = (pts, w) => { c.lineWidth = w; c.beginPath(); pts.forEach(([X, Z], i) => { const [x, y] = P(X, Z); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); };
    L([[-30, GZ], [30, GZ]], 5); L([[-9.16, GZ], [-9.16, GZ - 5.5], [9.16, GZ - 5.5], [9.16, GZ]], 6);
    const [sx, sy] = P(...SPOT); c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(sx, sy, 16, 5, 0, 0, TAU); c.fill();
  }
  // goal: back net (bulges at hit point), side nets, then (front) posts + crossbar
  function netBack(c, hit) {
    const N = 16, M = 8, pt = (X, Y) => { let dz = 0; if (hit) { const d2 = ((X - hit.X) ** 2 + (Y - hit.Y) ** 2); dz = hit.a * exp(-d2 / 1.1); } return P(X, NZ + dz, Y * (1 - .05 * (NZ - GZ))); };
    c.fillStyle = 'rgba(230,240,255,.06)'; c.beginPath(); [[-GW, 0], [GW, 0], [GW, GH], [-GW, GH]].forEach(([X, Y], i) => { const [x, y] = pt(X, Y); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(245,248,255,.5)'; c.lineWidth = 1.6;
    for (let i = 0; i <= N; i++) { c.beginPath(); for (let j = 0; j <= M; j++) { const [x, y] = pt(-GW + 2 * GW * i / N, GH * j / M); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    for (let j = 0; j <= M; j++) { c.beginPath(); for (let i = 0; i <= N * 2; i++) { const [x, y] = pt(-GW + 2 * GW * i / (N * 2), GH * j / M); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    // side nets + roof (straight)
    c.strokeStyle = 'rgba(245,248,255,.38)'; c.lineWidth = 1.3;
    for (const s of [-1, 1]) for (let j = 0; j <= M; j++) { const Y = GH * 1.12 * j / M, [x0, y0] = P(s * GW, GZ, Y * 1.12), [x1, y1] = P(s * GW, NZ, Y * (1 - .1)); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    for (let i = 0; i <= N; i++) { const X = -GW + 2 * GW * i / N, [x0, y0] = P(X, GZ, GH * 1.12 * 1.12), [x1, y1] = P(X, NZ, GH * .9); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  }
  function goalFrame(c) {
    const [lx, ly] = P(-GW, GZ), [rx] = P(GW, GZ), [, ty] = P(0, GZ, GH * 1.12 * 1.12), w = 15;
    c.lineCap = 'butt';
    for (const [x0, y0, x1, y1] of [[lx, ly, lx, ty], [rx, ly, rx, ty], [lx - w / 2, ty, rx + w / 2, ty]]) {
      c.strokeStyle = INK; c.lineWidth = w + 6; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.strokeStyle = '#F2F2F0'; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(120,130,160,.45)'; c.lineWidth = w * .35; c.beginPath(); c.moveTo(x0 + (y0 === y1 ? 0 : w * .25), y0 + (y0 === y1 ? w * .25 : 0)); c.lineTo(x1 + (y0 === y1 ? 0 : w * .25), y1 + (y0 === y1 ? w * .25 : 0)); c.stroke();
    }
  }

  // ---------- characters ----------
  const GL = FUF.glove;
  // legs (under the ball): feet [[x,y],[x,y]] in r units from the centre; boots dark with a white stripe; sock = colour
  const legs = (feet, sock = '#F2F2F2') => (c, r) => {
    for (const [i, [fx, fy]] of feet.entries()) { const hx = (i ? .3 : -.3) * r, hy = .7 * r, x = fx * r, y = fy * r;
      c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .2 * r; c.beginPath(); c.moveTo(hx, hy); c.lineTo(x, y - .06 * r); c.stroke();
      c.strokeStyle = sock; c.lineWidth = .12 * r; c.stroke();
      c.save(); c.translate(x, y); c.rotate(Math.atan2(y - hy, x - hx) - PI / 2); c.fillStyle = '#17151F'; c.beginPath(); c.ellipse(.04 * r * (i ? 1 : -1), 0, .15 * r, .08 * r, 0, 0, TAU); c.fill();
      c.strokeStyle = '#FFFFFF'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.06 * r, -.02 * r); c.lineTo(.08 * r, -.02 * r); c.stroke(); c.restore(); }
  };
  const STAND = [[-.36, 1.2], [.36, 1.2]];
  function person(c, o) {   // o: id, X, Z, r?, air?, feet, sock, + FUF.ball options
    const [x, y] = P(o.X, o.Z), r = o.r || rC(o.Z), feet = o.feet || STAND, lift = o.airAbs ?? (.2 * r + (o.jump || 0));
    shadow(c, x, y, r * 1.1, .45 * cl(1 - (o.jump || 0) / (r * 2)));
    const b = Object.assign({}, o, { x: x + (o.dx || 0), y, r, air: lift, shadow: 0, t: o.t });
    b.under = [(o.legsFn || (f => legs(f, o.sock)))(feet), ...(o.under || [])];
    FUF.ball(c, b);
    return { x: b.x, y: y - lift - r, r };
  }
  // hands: arm from the ball edge to a glove (ball-local coords)
  const hand = (side, hx, hy, a, kind, o = {}) => (c, r) => GL(c, side * .82 * r, .22 * r, hx * r, hy * r, .34 * r * (o.k || 1), a, kind, o);

  // USA: navy helmet with a white stripe and a star, a face cage; the football under the arm
  const helmet = (c, r) => {
    c.save(); c.beginPath(); c.arc(0, 0, r * 1.06, PI + .42, TAU - .42); c.quadraticCurveTo(0, -.3 * r, -r * 1.06 * cos(.42), -r * 1.06 * sin(.42)); c.closePath();
    const g = c.createLinearGradient(-r, -r, r, -.3 * r); g.addColorStop(0, '#3550A8'); g.addColorStop(1, '#141E4A'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = .05 * r; c.stroke();
    c.clip(); c.fillStyle = '#F4F4F4'; c.fillRect(-.07 * r, -1.1 * r, .14 * r, .8 * r); c.fillStyle = '#C8102E'; c.fillRect(-.025 * r, -1.1 * r, .05 * r, .8 * r);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-.45 * r, -.78 * r, .2 * r, .06 * r, -.6, 0, TAU); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = (i % 2 ? .045 : .11) * r; i ? c.lineTo(.48 * r + cos(a) * rr, -.66 * r + sin(a) * rr) : c.moveTo(.48 * r + cos(a) * rr, -.66 * r + sin(a) * rr); } c.closePath(); c.fill();
    c.restore();
    // ear hole
    for (const s of [-1, 1]) { c.fillStyle = '#141E4A'; c.beginPath(); c.arc(s * .9 * r, -.15 * r, .13 * r, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(); }
  };
  const cage = (c, r) => {
    c.lineCap = 'round'; const bar = (pts, w) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)); c.strokeStyle = INK; c.lineWidth = w * r + .03 * r; c.stroke(); c.strokeStyle = '#C9CDD6'; c.lineWidth = w * r; c.stroke(); };
    bar([[-.9, -.15], [-.5, .2], [.5, .2], [.9, -.15]], .045); bar([[-.78, .05], [-.42, .56], [.42, .56], [.78, .05]], .045); bar([[-.2, .2], [-.18, .56]], .035); bar([[.2, .2], [.18, .56]], .035);
  };
  // Italy keeper: a cap worn backwards, a lime jersey band with «1», big gloves with a velcro strap
  const capBack = (c, r) => { c.fillStyle = '#1B2B6B'; c.strokeStyle = INK; c.lineWidth = .04 * r; c.beginPath(); c.ellipse(.15 * r, -.98 * r, .5 * r, .13 * r, .25, PI, TAU); c.fill(); c.stroke(); };
  const cap = (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r * 1.04, PI + .62, TAU - .62); c.quadraticCurveTo(0, -.6 * r, -r * 1.04 * cos(.62), -r * 1.04 * sin(.62)); c.closePath();
    c.fillStyle = '#20348A'; c.fill(); c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -1.0 * r, .07 * r, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  const jersey = (c, r, col = '#B8F03A', num = '1') => { c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    c.fillStyle = col; c.beginPath(); c.moveTo(-r, .62 * r); c.quadraticCurveTo(0, .5 * r, r, .62 * r); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-r, .9 * r, 2 * r, .1 * r);
    if (num) { c.fillStyle = INK; c.font = `900 ${.3 * r}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, .02 * r, .79 * r); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(-.79 * r, .6 * r); c.quadraticCurveTo(0, .5 * r, .79 * r, .6 * r); c.stroke(); };
  const kGlove = (side, hx, hy, a, kind) => (c, r) => { GL(c, side * .82 * r, .2 * r, hx * r, hy * r, .48 * r, a, kind, { sleeve: '#B8F03A' });
    c.save(); c.translate(hx * r, hy * r); c.rotate(a); c.fillStyle = '#E8202E'; c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.roundRect(-.26 * r, .1 * r, .52 * r, .15 * r, .05 * r); c.fill(); c.stroke(); c.restore(); };
  // Switzerland referee: a narrow black band below, a whistle on a cord, cards in the pocket
  const refBand = (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = '#141418'; c.beginPath(); c.moveTo(-r, .7 * r); c.quadraticCurveTo(0, .6 * r, r, .7 * r); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); c.fill();
    c.fillStyle = '#FFD23D'; c.fillRect(.25 * r, .7 * r, .1 * r, .12 * r); c.fillStyle = '#E8202E'; c.fillRect(.33 * r, .69 * r, .1 * r, .13 * r); c.restore(); };
  const whistle = (inMouth) => (c, r) => { c.strokeStyle = '#D0D0D8'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.55 * r, .62 * r); c.quadraticCurveTo(0, inMouth ? .2 * r : .9 * r, .55 * r, .62 * r); c.stroke();
    const wy = inMouth ? .36 * r : .78 * r; c.fillStyle = '#C0C4CC'; c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.roundRect(-.12 * r, wy - .06 * r, .24 * r, .12 * r, .05 * r); c.fill(); c.stroke(); c.beginPath(); c.arc(.08 * r, wy + .02 * r, .07 * r, 0, TAU); c.fill(); c.stroke(); };
  const card = (side, hx, hy, k, col = '#E8202E') => (c, r) => { if (k <= 0) return; GL(c, side * .82 * r, .2 * r, hx * r, hy * r, .3 * r, side * .2, 'fist');
    c.save(); c.translate(hx * r, hy * r - .45 * r * k); c.rotate(side * .12); ob(c, 'card', 0, 0, .3 * r); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.roundRect(-.2 * r, -.3 * r, .4 * r, .56 * r, .04 * r); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-.15 * r, -.26 * r, .06 * r, .46 * r); c.restore(); GL(c, 0, 0, hx * r, hy * r, .3 * r, side * .2, 'fist', { noArm: true }); };
  // Germany: protractor (clear, with ticks), clipboard with a sheet and a pen
  const protractor = (x, y, R, a, alpha = 1) => c => { c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha *= alpha; ob(c, 'protractor', 0, -R / 2, R * .6);
    c.fillStyle = 'rgba(190,230,255,.32)'; c.strokeStyle = 'rgba(40,70,120,.9)'; c.lineWidth = R * .025; c.beginPath(); c.arc(0, 0, R, PI, TAU); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 0, R * .55, PI, TAU); c.stroke();
    for (let i = 0; i <= 36; i++) { const an = PI + i / 36 * PI, L = i % 9 ? (i % 3 ? .08 : .13) : .2; c.lineWidth = R * (i % 9 ? .012 : .022); c.beginPath(); c.moveTo(cos(an) * R, sin(an) * R); c.lineTo(cos(an) * R * (1 - L), sin(an) * R * (1 - L)); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-R * .45, -R * .7, R * .3, R * .05, -.5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(40,70,120,.9)'; c.beginPath(); c.arc(0, 0, R * .04, 0, TAU); c.fill(); c.restore(); };
  const clipboard = (x, y, s, ticks, pen) => c => { c.save(); c.translate(x, y); c.rotate(-.12); ob(c, 'clipboard', 0, 0, s * .6);
    c.fillStyle = '#9A6A3A'; c.strokeStyle = INK; c.lineWidth = s * .04; c.beginPath(); c.roundRect(-s * .42, -s * .55, s * .84, s * 1.1, s * .06); c.fill(); c.stroke();
    c.fillStyle = '#FBFAF4'; c.fillRect(-s * .34, -s * .44, s * .68, s * .92); c.fillStyle = '#B9BEC6'; c.beginPath(); c.roundRect(-s * .18, -s * .6, s * .36, s * .14, s * .03); c.fill(); c.stroke();
    for (let i = 0; i < 4; i++) { const yy = -s * .3 + i * s * .2; c.strokeStyle = INK; c.lineWidth = s * .02; c.strokeRect(-s * .27, yy - s * .05, s * .1, s * .1); c.strokeStyle = '#8A90A0'; c.beginPath(); c.moveTo(-s * .12, yy); c.lineTo(s * .26, yy); c.stroke();
      const k = cl(ticks * 4 - i); if (k > 0) { c.strokeStyle = '#1FA045'; c.lineWidth = s * .04; c.beginPath(); c.moveTo(-s * .27, yy); c.lineTo(-s * .23, yy + s * .05 * Math.min(1, k * 2)); if (k > .5) c.lineTo(-s * .23 + s * .14 * (k - .5) * 2, yy - s * .1 * (k - .5) * 2); c.stroke(); } }
    c.restore();
    if (pen) { const [px, py] = pen; c.save(); c.translate(px, py); c.rotate(.7); c.fillStyle = '#2B3A8A'; c.strokeStyle = INK; c.lineWidth = s * .02; c.beginPath(); c.roundRect(-s * .03, -s * .36, s * .06, s * .36, s * .02); c.fill(); c.stroke(); c.restore(); } };
  // Japan: broom + dustpan
  const broom = (x, y, a, s) => c => { c.save(); c.translate(x, y); c.rotate(a); ob(c, 'broom', 0, s * .5, s * .35);
    c.strokeStyle = INK; c.lineWidth = s * .07; c.beginPath(); c.moveTo(0, -s * .3); c.lineTo(0, s * .55); c.stroke(); c.strokeStyle = '#C98B4A'; c.lineWidth = s * .045; c.stroke();
    c.fillStyle = '#E9C46A'; c.strokeStyle = INK; c.lineWidth = s * .03; c.beginPath(); c.moveTo(-s * .07, s * .5); c.lineTo(s * .07, s * .5); c.lineTo(s * .2, s * .9); c.lineTo(-s * .2, s * .9); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#A7832F'; c.lineWidth = s * .012; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * s * .01, s * .52); c.lineTo(i * s * .032, s * .9); c.stroke(); }
    c.fillStyle = '#C0392B'; c.fillRect(-s * .08, s * .5, s * .16, s * .05); c.restore(); };
  const dustpan = (x, y, s) => c => { c.save(); c.translate(x, y); ob(c, 'dustpan', 0, 0, s * .3); c.fillStyle = '#3D8BD9'; c.strokeStyle = INK; c.lineWidth = s * .03; c.beginPath(); c.moveTo(-s * .25, -s * .1); c.lineTo(s * .25, -s * .1); c.lineTo(s * .3, s * .15); c.lineTo(-s * .3, s * .15); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = s * .06; c.beginPath(); c.moveTo(0, -s * .1); c.lineTo(0, -s * .35); c.stroke(); c.strokeStyle = '#3D8BD9'; c.lineWidth = s * .035; c.stroke(); c.restore(); };
  const sparkle = (c, x, y, s, a) => { if (a <= 0) return; c.save(); c.translate(x, y); c.globalAlpha *= a; c.fillStyle = '#FFFFFF'; c.beginPath(); for (let i = 0; i < 8; i++) { const an = i * PI / 4, rr = i % 2 ? s * .25 : s; c.lineTo(cos(an) * rr, sin(an) * rr); } c.closePath(); c.fill(); c.restore(); };
  const sweat = (c, x, y, s, a) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = s * .12; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x + s * .7, y, x, y + s * .5); c.quadraticCurveTo(x - s * .7, y, x, y - s); c.fill(); c.stroke(); c.restore(); };
  const confetti = (c, t0, t, n = 70, cols = ['#FF3D7F', '#3DDCFF', '#FFD23D', '#7CFF6B', '#FFFFFF']) => { const u = t - t0; if (u < 0 || u > 1.6) return;
    for (let i = 0; i < n; i++) { const x = hash(i * 3.1) * 1080, y = 200 + hash(i * 5.3) * 300 + u * (260 + 200 * hash(i)), a = u * 6 + i; c.save(); c.translate(x + 30 * sin(u * 4 + i), y); c.rotate(a); c.globalAlpha = cl(1.6 - u); c.fillStyle = cols[i % cols.length]; c.fillRect(-7, -4, 14, 8); c.restore(); } };

  // ---------- the keeper (Italy) and referee (Switzerland), with per-scene overrides ----------
  function keeper(c, t, o = {}) {
    const bob = abs(sin(t * PI / .3938)), crouch = o.still ? 0 : .06 * bob;
    const X = (o.X ?? (o.still ? 0 : .25 * sin(t * PI / (2 * .3938)))), Z = o.Z ?? 19.3, r = rC(Z) * 1.05;
    // fix 07.12: keeper's stance — gloves out to the sides (no clapping in front of the face), eyes open; the gloves sway a little with the bob
    const gx = 1.02 + (o.still ? 0 : .05 * bob), gy = -.02 - (o.still ? 0 : .05 * bob);
    return person(c, Object.assign({ id: 'IT', X, Z, r, sx: 1 + crouch, sy: 1 - crouch, t, feet: [[-.5, 1.18], [.5, 1.18]], sock: '#B8F03A',
      brow: 'angry', browK: .6, mouth: 'flatP', look: [0, .2], under: [capBack], mid: [jersey], props: [cap],
      over: [kGlove(-1, -gx, gy, -.45, 'open'), kGlove(1, gx, gy, .45, 'open')] }, o));
  }
  function referee(c, t, o = {}) {
    return person(c, Object.assign({ id: 'CH', X: -2.95, Z: 12.6, r: 98, t, flagDraw: FL.CH, sock: '#141418', brow: 'flat', mouth: 'flatP', look: [.4, 0],
      mid: [refBand], props: [whistle(false)], over: [hand(-1, -1.0, .45, -.2, 'fist'), hand(1, 1.0, .45, .2, 'fist')] }, o));
  }
  const abs = Math.abs;
  const stanceX = T => .25 * sin(T * PI / (2 * .3938));

  // ---------- fix2 (owner 07.12 14:33): the keeper DIVES in every scene ----------
  // diveSt(u, K) → the keeper's state in world px: centre (cx, cy), depth Z, body angle rho (+ = toward screen right), stretch sx/sy, reach of the
  // arms 0..1, phase. K: X0 (stance X), Z / ZP / ZL (depth at start / peak / landing), tA crouch, t0 take-off, tP peak at (xP, yP) with angle rP,
  // tL landing at ground X = XL with angle rL, then slide (m along X) until tS, lie, rise tR → tE (where it lies). Before tA → null (stance keeper).
  const KR = Z => rC(Z) * 1.05;
  const lieY = (X, Z, rho, sx, sy) => P(X, Z)[1] - KR(Z) * (sx * abs(sin(rho)) + sy * abs(cos(rho))) - .04 * KR(Z);
  function diveSt(u, K) {
    if (u < K.tA) return null;
    const Z0 = K.Z ?? 19.3, ZL = K.ZL ?? Z0, ZP = K.ZP ?? lerp(Z0, ZL, .5), r0 = KR(Z0), [x0, g0] = P(K.X0, Z0), c0 = g0 - 1.2 * r0, d = K.dir;
    let cx, cy, Z = Z0, rho, sx, sy, reach, ph;
    if (u < K.t0) { const k = sin(PI / 2 * seg(u, K.tA, K.t0)); ph = 'crouch';
      cx = x0 - d * 8 * k; cy = c0 + .15 * r0 * k; sy = 1 - .17 * k; sx = 1 + .13 * k; rho = -d * .12 * k; reach = .15 * k; }
    else if (u < K.tP) { const q = seg(u, K.t0, K.tP), st = ease.o(cl(q * 2.2)); ph = 'fly';
      cx = lerp(x0 - d * 8, K.xP, .4 * q + .6 * ease.o(q)); cy = lerp(c0 + .15 * r0, K.yP, ease.o(q)); Z = lerp(Z0, ZP, q);
      rho = lerp(-d * .12, K.rP, ease.o(cl(q * 1.8))); sy = lerp(.83, 1.3, st); sx = lerp(1.13, .82, st); reach = lerp(.15, 1, ease.o(cl(q * 2))); }
    else if (u < K.tL) { const q = seg(u, K.tP, K.tL); ph = 'fly';
      Z = lerp(ZP, ZL, q); rho = lerp(K.rP, K.rL, q); sy = lerp(1.3, 1.14, q); sx = lerp(.82, .9, q); reach = 1;
      cx = lerp(K.xP, P(K.XL, ZL)[0], q); cy = lerp(K.yP, lieY(K.XL, ZL, K.rL, .9, 1.14), ease.i(q)); }
    else {   // on the grass: impact squash + a small bounce, the slide, lying (breathing), then getting up slowly where it lies
      Z = ZL; const X = K.XL + (K.slide || 0) * ease.o(seg(u, K.tL, K.tS ?? K.tL + .3));
      const sq = .26 * sin(PI * seg(u, K.tL, K.tL + .1)) + .09 * sin(PI * seg(u, K.tL + .25, K.tL + .35));
      const hb = .2 * KR(Z) * sin(PI * seg(u, K.tL + .08, K.tL + .25)), br = .025 * sin((u - K.tL) * 6);
      const ri = ease.io(seg(u, K.tR ?? 99, K.tE ?? 99)); ph = ri > 0 ? 'rise' : 'lie';
      rho = lerp(K.rL, 0, ri); sx = lerp(.9 - sq + br, 1, ri); sy = lerp(1.14 + .5 * sq, 1, ri);
      cx = P(X, Z)[0]; cy = lerp(lieY(X, Z, K.rL, .9 - sq + br, 1.14 + .5 * sq) - hb, P(X, Z)[1] - 1.2 * KR(Z), ri);
      reach = lerp(lerp(1, .55, ease.io(seg(u, K.tL + .15, K.tL + .5))), 0, ri);
    }
    return { cx, cy, Z, rho, sx, sy, reach, ph, X: (cx - 540) / gs(Z) };
  }
  // draw the keeper from a dive state (o: face/look overrides; o.lookAt = [x, y] in world px → eyes turned in the rotated ball)
  function kDraw(c, t, S, o = {}) {
    const Z = S.Z, r = KR(Z), X = (S.cx - 540) / gs(Z), g = P(X, Z)[1], k = S.reach;
    const gx = lerp(1.02, .34, k), gyy = lerp(-.02, -1.32, k), ga = lerp(.45, .1, k);
    let look = o.look || [0, 0];
    if (o.lookAt) { const vx = o.lookAt[0] - S.cx, vy = o.lookAt[1] - S.cy, n = Math.hypot(vx, vy) || 1;
      look = [cl((vx * cos(S.rho) + vy * sin(S.rho)) / n * 1.1, -1, 1), cl((-vx * sin(S.rho) + vy * cos(S.rho)) / n * 1.1, -1, 1)]; }
    const fl = S.ph === 'fly' || S.ph === 'lie' ? 1 : S.ph === 'rise' ? 1 - S.reach : 0;
    const feet = [[lerp(-.5, -.44, fl), lerp(1.18, 1.32, fl)], [lerp(.5, .26, fl), lerp(1.18, 1.12, fl)]];
    const p = Object.assign({ id: 'IT', X, Z, r, t, rot: S.rho, sx: S.sx, sy: S.sy, airAbs: g - S.cy - r * S.sy * cos(S.rho), dx: -r * S.sy * sin(S.rho),
      jump: Math.max(0, g - S.cy - 1.2 * r), feet, sock: '#B8F03A', brow: 'up', browK: .8, mouth: 'gaspP', wide: .5, under: [capBack], mid: [jersey], props: [cap],
      over: [kGlove(-1, -gx, gyy, -ga, 'open'), kGlove(1, gx, gyy, ga, 'open')] }, o, { look });
    return person(c, p);
  }
  // landing dust: light puffs + flying grass blades (q 0..1)
  function dust(c, x, y, s, q, seed = 0, dir = 0) {
    if (q <= 0 || q >= 1) return;
    c.save();
    for (let i = 0; i < 7; i++) { const h = hash(seed + i * 7.3), a = (i / 6 - .5) * 2.6 + dir * .5, dd = s * (.3 + 1.1 * ease.o(q)) * (.6 + .5 * h);
      c.fillStyle = `rgba(222,214,178,${.55 * (1 - q) * (.6 + .4 * h)})`; c.beginPath(); c.arc(x + sin(a) * dd, y - abs(cos(a)) * dd * .35 - s * .15 * q, s * (.2 + .32 * q) * (.7 + .5 * h), 0, TAU); c.fill(); }
    c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const h = hash(seed * 3 + i * 4.1), h2 = hash(seed + i * 9.7), vx = (h - .5) * 2.4 * s + dir * s * .7, vy = (1.1 + 1.3 * h2) * s;
      const px = x + vx * q, py = y - vy * q + 2.4 * s * q * q, an = q * 9 * (h - .5) + h2 * 3, L = s * (.11 + .07 * h);
      c.strokeStyle = h2 > .5 ? '#47C853' : '#1F7A2B'; c.globalAlpha = cl((1 - q) * 2.2); c.lineWidth = Math.max(2, s * .045);
      c.beginPath(); c.moveTo(px - cos(an) * L, py - sin(an) * L); c.lineTo(px + cos(an) * L, py + sin(an) * L); c.stroke(); }
    c.restore();
  }
  // the dust where a dive lands (centre x of the landing, ground y)
  const landDust = (c, u, K, seed) => { const X = K.XL, Z = K.ZL ?? (K.Z ?? 19.3), [x, y] = P(X, Z); dust(c, x, y, KR(Z) * .9, seg(u, K.tL - .02, K.tL + .7), seed, K.dir); };

  // ---------- scenes: each returns { cam, hit (net bulge), draw(c) of the actors in depth order, bg options } ----------
  // camera: s (≥1), fx/fy focus, pan (px, world shifted down), shake
  const baseCam = u => ({ s: 1 + .04 * u / 3.15, fx: 540, fy: 1100, pan: 0, sh: 0 });
  const goalPush = (cam, u, tg, k = .08) => { const p = pulse(u - tg, .04, .08); cam.s += k * p; cam.sh = Math.max(cam.sh, 10 * (u > tg ? exp(-(u - tg) / .12) : 0)); };

  function S_usa(t, u) {   // scene-local u (0..3.161); also used for the loop tail (u < 0: before the scene, running in)
    const tTD = bt(0, 3), tW = bt(0, 5), tC = bt(0, 6), cam = baseCam(u);
    // fix2: run (0–.76) → Italy dives at USA's feet, USA hurdles it (.76–1.0, leftward) → lands in front of the goal → spikes the football onto
    // the grass in front of itself at tTD (Italy slid away to the right, behind) → dance until the red card; the referee runs in (1.3–1.85)
    const tJ0 = .76, tJ1 = 1.0;
    let X, Z, hopQ = 0;
    if (u < tJ0) { const q = u / tJ0; Z = lerp(6.8, 16.7, Math.pow(q, 1.25)); X = lerp(-.55, 1.25, ease.io(q)); }
    else if (u < tJ1) { const q = seg(u, tJ0, tJ1); Z = lerp(16.7, 17.4, q); X = lerp(1.25, -.4, ease.io(q)); hopQ = 4 * q * (1 - q); }
    else { Z = 17.4; X = -.4; }
    // camera: push in to s 1.7 on the touchdown (USA in the centre), then pull back to 1.3 so the referee is whole for whistle + card
    const pull = ease.io(seg(u, 1.5, 1.92));
    cam.s = 1 + .65 * ease.io(seg(u, .3, 1.12)) - .2 * pull + .03 * u / 3.15;
    cam.fx = 540 + 60 * ease.io(seg(u, .2, .8)) - 45 * ease.io(seg(u, .85, 1.15));
    cam.fy = 1100 - 400 * ease.io(seg(u, .2, 1.05));
    goalPush(cam, u, tTD); goalPush(cam, u, tC, .06);
    const stride = u * 9.5, hop = u < tJ0 ? abs(sin(stride)) : 0;
    const dance = seg(u, tTD + .2, tC), what = seg(u, tC + .05, tC + .3);
    const land = .22 * sin(PI * seg(u, tJ1, tJ1 + .12));
    const rU = rC(Z), [ux, ug] = P(X, Z), jumpPx = hop * .14 * rU + hopQ * 1.9 * rU, uC = [ux, ug - .2 * rU - rU - jumpPx];
    const actors = [];
    const usa = (c) => {
      const r = rU, legA = sin(stride), air = u >= tJ0 && u < tJ1;
      const feet = u < tJ0 ? [[-.36 + .1 * legA, 1.12 - .12 * Math.max(0, legA)], [.36 - .1 * legA, 1.12 - .12 * Math.max(0, -legA)]] : air ? [[-.62, .96], [.52, .86]] : STAND;
      const danceRot = dance > 0 && what === 0 ? .22 * sin((u - tTD) * PI / .3938) : 0;
      const over = [helmet, cage], spk = tTD - .03;
      if (u < 1.04) over.push((c, r) => { fball(c, .92 * r, .32 * r, .34 * r, -u * 2); }, hand(1, .82, .62, 1.9, 'grip'),
        air ? hand(-1, -1.2, -.25, -1.5, 'open') : hand(-1, -.95, .3 + .1 * sin(stride), -.4, 'fist'));
      else if (u < spk) {   // wind-up: the football up over the helmet in the right hand, then slammed down in front
        const w = ease.o(seg(u, 1.04, 1.12)), s = ease.i(seg(u, 1.12, spk)), hx = lerp(lerp(.82, .62, w), .78, s), hy = lerp(lerp(.62, -1.3, w), .7, s);
        over.push(hand(-1, -1.05, -.35, -1.6, 'open'), (c, r) => fball(c, hx * r, (hy - .3) * r, .34 * r, -u * 2), hand(1, hx, hy, lerp(.4, 2.6, s), 'open'));
      }
      else if (u < tTD + .12) over.push(hand(-1, -.4, -.65, -2.6, 'open'), hand(1, .4, -.65, 2.6, 'open'));
      else if (what === 0) { const a = (u - tTD) * PI / .3938; over.push(hand(-1, -1.1, -.6 + .3 * sin(a), -2.2, 'open'), hand(1, 1.1, -.6 - .3 * sin(a), 2.2, 'open')); }
      else over.push(hand(-1, -1.25, .05 - .1 * what, -1.3, 'palmUp'), hand(1, 1.25, .05 - .1 * what, 1.3 + PI, 'palmUp'));
      person(c, { id: 'US', X, Z, r, t, jump: jumpPx, feet, sock: '#FFFFFF', sy: 1 - land, sx: 1 + .6 * land,
        rot: danceRot + (u < tJ0 ? .08 * sin(stride) : 0) - .3 * hopQ + (what ? -.1 * what : 0),
        mouth: what > .3 ? 'hmP' : u < tTD ? 'smugP' : 'laughP', happy: dance > 0 && what === 0 ? 1 : 0, brow: what > .3 ? 'worried' : 'up', wide: what > .3 ? .4 : 0,
        look: what > .3 ? [-.9, -.2] : air ? [.7, .7] : [0, -.3], props: [], over });
    };
    actors.push({ Z, d: usa });
    // the spiked football: from the hand down onto the grass in front of USA, a big bounce, a small one, then it rolls a little
    if (u >= tTD - .03) { const q1 = seg(u, tTD, tTD + .55), q2 = seg(u, tTD + .55, tTD + .8), k0 = seg(u, tTD - .03, tTD), rl = ease.o(seg(u, tTD, tTD + 1.3));
      const BX = lerp(X + .45, -.3, k0) - .45 * rl, BZ = lerp(17.2, 16.8, k0) - .5 * rl, BY = u < tTD ? lerp(1.7, 0, k0) : 2.0 * 4 * q1 * (1 - q1) + .45 * 4 * q2 * (1 - q2);
      actors.push({ Z: BZ, d: c => { wball(c, BX, BZ, BY, u * 8 - 4 * rl); const [dx, dy] = P(-.3, 16.8); dust(c, dx, dy, .55 * rU, seg(u, tTD - .01, tTD + .6), 5, 0); } }); }
    // Italy: alert stance → crouch → flat dive at USA's feet (.62) → belly landing → slides on its nose to the right → lies in shock → gets up slowly
    const K = { X0: stanceX(.54), Z: 19.3, ZP: 18.5, ZL: 17.6, dir: 1, tA: .54, t0: .62, tP: .72, tL: .84, xP: P(.35, 18.5)[0], yP: gy(18.5) - 1.0 * KR(18.5),
      rP: 1.85, rL: 1.68, XL: .7, slide: 1.45, tS: 1.4, tR: 2.35, tE: 3.1 };
    const KS = diveSt(u, K);
    actors.push({ Z: KS ? KS.Z : 19.3, d: c => {
      if (!KS) return keeper(c, t, { look: [cl(X * .6, -1, 1), .45], brow: u > .4 ? 'angry' : 'flat', mouth: 'flatP' });
      const shock = seg(u, .88, 1.0);
      kDraw(c, t, KS, { lookAt: uC, wide: .3 + .7 * shock, mouth: shock > 0 ? 'gaspP' : 'flatP', brow: shock > 0 ? 'up' : 'angry' });
      landDust(c, u, K, 11);
      const sl = seg(u, K.tL + .05, K.tS); if (sl > 0 && sl < 1) { const [nx, ny] = P(KS.X + 1.0 * KR(17.6) / gs(17.6), 17.6); dust(c, nx, ny, .5 * KR(17.6), (u - K.tL - .05) % .25 / .25, Math.floor((u - K.tL) / .25) * 17 + 3, 1); }
    } });
    // referee: runs in closer (1.3–1.85) — whole in the frame for the whistle (cheeks puffed) at tW and the red card at tC
    const blow = seg(u, tW - .08, tW) * (1 - seg(u, tW + .35, tW + .45)), rw = seg(u, .45, 1.05), rZ = lerp(12.6, 18.0, ease.io(rw));
    actors.push({ Z: rZ, d: c => referee(c, t, { X: lerp(-2.95, -2.05, ease.io(rw)), Z: rZ, r: 98 * Math.pow(12.6 / rZ, .55), jump: rw > 0 && rw < 1 ? 16 * abs(sin(rw * PI * 4)) : 0,
      mouth: blow > .2 ? 'puffP' : 'flatP', brow: 'angry', look: [.6, -.2], props: [whistle(blow > .2)],
      over: u > tW + .1 ? [card(-1, -1.05, lerp(.5, -.9, ease.back(seg(u, tC - .2, tC))), seg(u, tC - .25, tC - .1)), hand(1, 1.0, .45, .2, 'fist')] : [hand(-1, -1.0, .45, -.2, 'fist'), hand(1, 1.0, .45, .2, 'fist')] }) });
    return { cam, hit: null, actors, confetti: tTD };
  }

  function S_germany(t, u) {
    const tK = bt(1, 5), tG = bt(1, 6), cam = baseCam(u); goalPush(cam, u, tG);
    const meas = seg(u, .1, bt(1, 3)), step = seg(u, bt(1, 3), tK - .1), kick = seg(u, tK - .1, tK), tick = seg(u, tG + .08, 3.0);
    const BX = SPOT[0], BZ0 = SPOT[1], TX = 3.0, TY = 2.25;
    const fl = seg(u, tK, tG), bz = lerp(BZ0, NZ - .3, fl), bx = lerp(BX, TX, fl), by = lerp(0, TY, fl);
    const gX = -.75, gZ = 6.8 + .35 * sin(step * PI * 2) * (1 - kick);
    const hit = u > tG - .05 ? { X: TX, Y: TY, a: .9 * pulse(u - tG, .05, .25) } : null;
    const actors = [];
    // dotted trajectory: appears while measuring, stays faint
    const dots = c => { const k = seg(u, .35, bt(1, 3)) * (1 - seg(u, tG + .3, tG + .8)); if (k <= 0) return; c.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 1; i < 26; i++) { if (i / 26 > k) break; const f = i / 26, [x, y] = P(lerp(BX, TX, f), lerp(BZ0, NZ - .3, f), lerp(.2, TY, f)); c.beginPath(); c.arc(x, y, 6 * gs(lerp(BZ0, NZ, f)) / gs(BZ0) + 2, 0, TAU); c.fill(); } };
    actors.push({ Z: 25, d: dots });
    actors.push({ Z: bz, d: c => wball(c, bx, bz, by, u > tK ? (u - tK) * 25 : 0) });
    // fix2: Italy dives PERFECTLY into the right corner at full stretch; the ball passes just over the gloves, on the dotted line; eyes on the ball
    const bAt = uu => { const f = seg(uu, tK, tG), z = lerp(BZ0, NZ - .3, f), rr = Math.max(9, .2 * gs(z)), [x, y] = P(lerp(BX, TX, f), z, lerp(0, TY, f)); return [x, y - rr, rr]; };
    const tPs = tK + (19.3 - BZ0) / (NZ - .3 - BZ0) * (tG - tK), [pbx, pby, pbr] = bAt(tPs), kr = KR(19.3), rP = 1.32, Lg = 1.32 * 1.3 * kr;
    const gxP = pbx + 34, gyP = pby + pbr + .47 * kr;   // the glove pair right under the ball
    const K = { X0: stanceX(SC[1].t0 + tK - .05), dir: 1, tA: tK - .05, t0: tK + .02, tP: tPs, tL: tPs + .13, xP: gxP - Lg * sin(rP), yP: gyP + Lg * cos(rP), rP, rL: 1.5,
      XL: (gxP - Lg * sin(rP) + 50 - 540) / gs(19.3), slide: .3, tS: tPs + .5, tR: 2.85, tE: 3.45 };
    const KS = diveSt(u, K), [cbx, cby] = bAt(u);
    actors.push({ Z: 19.3, d: c => { if (!KS) return keeper(c, t, { X: stanceX(t), look: [0, .2], mouth: 'flatP', brow: 'flat' });
      kDraw(c, t, KS, { lookAt: u < tG + .1 ? [cbx, cby] : P(TX, NZ, TY), mouth: KS.ph === 'fly' ? 'gaspP' : 'flatP', brow: KS.ph === 'fly' ? 'up' : 'worried', wide: KS.ph === 'fly' ? .7 : .2 });
      landDust(c, u, K, 23); } });
    actors.push({ Z: 12.6, d: c => referee(c, t, {}) });
    const g = c => {
      const r = rC(gZ), legK = kick * (1 - seg(u, tK + .05, tK + .25));
      const feet = [[-.36, 1.2], [.36 + .2 * legK, 1.2 - .45 * legK]];
      const over = [];
      // collar + neat side parting stroke
      const neat = (c, r) => { c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = .03 * r; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .05 * r, .72 * r); c.lineTo(s * .32 * r, .62 * r); c.lineTo(s * .24 * r, .86 * r); c.closePath(); c.fill(); c.stroke(); } };
      const [bxx, byy] = P(BX, BZ0); const m = c.getTransform();
      if (u < bt(1, 3) + .1) {   // protractor held out to the right toward the ball
        over.push(hand(1, 1.15, .55, 1.2, 'pinch'), hand(-1, -1.0, .35, -.3, 'fist'));
      } else if (u > tG - .03) over.push(hand(1, .75, .15, .3, 'pinch'), hand(-1, -.85, .15, -.2, 'palmUp'));
      else over.push(hand(1, 1.0, .5, .3, 'fist'), hand(-1, -1.0, .5, -.3, 'fist'));
      const p = person(c, { id: 'DE', X: gX, Z: gZ, r, t, feet, sock: '#141414', mouth: 'pressP', mouthK: .6, brow: 'angry', browK: .5,
        squint: meas > 0 && meas < 1 ? .55 + .2 * sin(u * 3) : .35, lidL: meas > 0 && meas < 1 ? .55 : undefined, look: u < bt(1, 3) ? [.9, .3] : u > tK && u < tG + .3 ? [.8, -.6] : [.2, 0],
        rot: (u > tG + .2 ? .08 * sin((u - tG) * 12) * (1 - tick) : 0) - .05 * step * (1 - kick), sy: 1 - .04 * sin(step * PI * 4), over });
      c.setTransform(m);
      if (u < bt(1, 3) + .1) protractor(bxx - 8, byy - 6, .78 * r, -.25 + .12 * sin(u * 2.1) * (1 - meas), cl((bt(1, 3) + .1 - u) / .1))(c);
      if (u > tG - .03) clipboard(p.x + .25 * p.r, p.y + .45 * p.r, .75 * r * (.6 + .4 * ease.back(seg(u, tG - .03, tG + .1))), tick, [p.x + (.45 + .2 * sin(u * 14)) * p.r * (tick < 1 ? 1 : 0) + (tick >= 1 ? .7 * p.r : 0), p.y + (.35 + .15 * tick) * p.r])(c);
    };
    actors.push({ Z: gZ, d: g });
    return { cam, hit, actors, confetti: tG };
  }

  // Brazil (fix 07.12): long thick legs — yellow socks with a green band, black boots with a white stripe and studs.
  // A leg is [footX, footY, kneeX, kneeY] in r units (ball-local, hip at ±.3, .58).
  const BRL = { st: [.38, 1.45, .36, 1.0], touch: [.76, 1.2, .56, .9], cock: [.66, 1.1, .78, .68], ext: [.3, 1.66, .31, 1.12], sup: [-.44, 1.12, -.86, .88] };
  const mir = l => [-l[0], l[1], -l[2], l[3]], lerpL = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const bigLegs = feet => (c, r) => {
    for (const [i, [fx, fy, kx, ky]] of feet.entries()) {
      const s = i ? 1 : -1, pts = [[s * .3 * r, .58 * r], [kx * r, ky * r], [fx * r, fy * r]];
      c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y));
      c.strokeStyle = INK; c.lineWidth = .3 * r; c.stroke(); c.strokeStyle = '#FEDF00'; c.lineWidth = .2 * r; c.stroke();
      const [ax, ay] = pts[1], [bx, by] = pts[2];
      c.lineCap = 'butt'; c.strokeStyle = '#1FA045'; c.beginPath(); c.moveTo(lerp(ax, bx, .1), lerp(ay, by, .1)); c.lineTo(lerp(ax, bx, .3), lerp(ay, by, .3)); c.stroke();
      c.save(); c.translate(bx, by); c.rotate(Math.atan2(by - ay, bx - ax) - PI / 2);
      c.fillStyle = '#17151F'; c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.ellipse(.07 * r * s, .06 * r, .23 * r, .125 * r, 0, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = '#FFFFFF'; c.lineWidth = .035 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(.07 * r * s - .1 * r, .03 * r); c.lineTo(.07 * r * s + .12 * r, .03 * r); c.stroke();
      c.fillStyle = '#C9CDD6'; for (const k of [-1, 0, 1]) { c.beginPath(); c.arc(.07 * r * s + k * .11 * r, .185 * r, .028 * r, 0, TAU); c.fill(); }
      c.restore();
    }
  };
  // owner 07.12: in the flip Brazil's mouth is a small open dark «o» (not the red tongue drop of wheeP)
  // (it sits on the blue disc of the flag → a thin light rim outside the ink outline keeps it readable)
  const ohSmall = (c, r) => { c.beginPath(); c.ellipse(0, .12 * r, .085 * r, .1 * r, 0, 0, TAU);
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = .085 * r; c.stroke(); c.fillStyle = '#1C0710'; c.fill(); c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(); };
  function S_brazil(t, u) {   // scene 4: juggling (2 touches) → flick up at b2 → backflip «bicycle kick» b2–b5 (slow-mo at the hit) → goal b6 → samba
    const I = 3, tF = bt(I, 2), tA = tF + .08, tK = bt(I, 5), tG = bt(I, 6), tL = tK + .42, LEN = SC[I].t1 - SC[I].t0, cam = baseCam(u);
    const zstep = ease.o(seg(u, tA - .05, tA + .25)) * (1 - ease.io(seg(u, tG + .05, tG + .45)));
    cam.s = 1 + .04 * u / 3.15 + .12 * zstep; cam.fx = 470; cam.fy = lerp(1100, 870, zstep); goalPush(cam, u, tG);   // frame the flip high, not the empty grass
    const bZ = 7.2, bX = -.55, r = rC(bZ), [gx0, gy0] = P(bX, bZ), LIFT = .45, Hm = 1.15 * r, cy0 = gy0 - LIFT * r - r;
    // time warp a→b: steady, then half speed over the last .2 s (the eye catches the hit), still arriving exactly at b
    const warp = (a, b) => { const k = 1 / (b - a - .1); return u <= a ? 0 : u < b - .2 ? (u - a) * k : Math.min(1, (b - .2 - a) * k + .5 * k * (u - b + .2)); };
    const p = warp(tA, tK);
    const th = u < tK ? PI * ease.io(p) : PI + PI * ease.io(seg(u, tK + .05, tL));                         // flip angle (counter-clockwise)
    const hgt = u < tA ? 0 : u < tK ? Hm * sin(PI / 2 * p) : Hm * cos(PI / 2 * ease.i(seg(u, tK + .03, tL)));  // centre height above standing
    const crouch = sin(PI * seg(u, tF - .02, tA + .04)), land = sin(PI * seg(u, tL - .03, tL + .16));
    const samba = ease.o(seg(u, tL + .05, tL + .25)), sw = sin((u - tL) * PI / .3938 * 2);
    const Cx = gx0 - .12 * r * sin(th / 2) + 28 * sw * samba, Cy = cy0 - hgt;
    const touches = [.2, bt(I, 1) + .2, tF];
    const kfe = u < tA ? ease.io(Math.max(...touches.map(tt => cl(1 - abs(u - tt) / .14)))) : 0;
    const rho = -th - .07 * kfe + .15 * sw * samba;
    // the football in screen coords: touch point on the boot, kick point at the boot over the head, goal (left top corner)
    const bR = Math.max(9, .2 * gs(7.0)), Pt = [gx0 + .8 * r, cy0 + 1.1 * r - bR], K = [gx0 - .12 * r - .37 * r, cy0 - Hm - 1.86 * r - bR];
    const TX = -2.8, TY = 2.2, G = P(TX, NZ - .3, TY), rG = Math.max(9, .2 * gs(NZ - .3));
    let bx, by, bz = 7.0, bRad = bR, spin = u * 7;
    if (u < touches[0]) { const a = u / touches[0]; bx = Pt[0] + 6; by = lerp(Pt[1] - 330, Pt[1], a * a); }
    else if (u < touches[1]) { const a = seg(u, touches[0], touches[1]); bx = Pt[0] + 14 * sin(a * PI); by = Pt[1] - 330 * 4 * a * (1 - a); }
    else if (u < tF) { const a = seg(u, touches[1], tF); bx = Pt[0] - 8 * sin(a * PI); by = Pt[1] - 130 * 4 * a * (1 - a); }
    else if (u < tK) { const q = warp(tF, tK), A = (520 - (K[1] - Pt[1])) / 4; bx = lerp(Pt[0], K[0], ease.io(q)); by = lerp(Pt[1], K[1], q) - 4 * A * q * (1 - q); }
    else if (u < tG) { const f = Math.pow(seg(u, tK, tG), 1.5); bx = lerp(K[0], G[0], f); by = lerp(K[1], G[1] - rG, f) - 150 * sin(PI * f); bRad = lerp(bR, rG, f); bz = lerp(7.0, NZ - .3, f); spin = (u - tK) * 22 + tK * 7; }
    else { const Q = P(TX, NZ - .3, TY * (1 - ease.i(seg(u, tG, tG + .45)))); bx = Q[0]; by = Q[1] - rG; bRad = rG; bz = NZ - .3; spin = (u - tK) * 22 + tK * 7; }
    const hit = u > tG - .05 ? { X: TX, Y: TY, a: .9 * pulse(u - tG, .05, .25) } : null;
    const actors = [];
    actors.push({ Z: u < tK ? bZ - .2 : bz, d: c => { shadow(c, bx, gy(bz), bRad * 1.3, .45 * cl(1 - (gy(bz) - by) / 700)); fball(c, bx, by, bRad, spin);
      const hk = seg(u, tK - .02, tK + .14); if (hk > 0 && hk < 1) { c.save(); c.globalAlpha = 1 - hk; c.strokeStyle = '#FFFFFF'; c.lineCap = 'round'; c.lineWidth = 7;   // impact lines at the hit
        for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .3, d0 = bR * (1.25 + .9 * hk), d1 = d0 + bR * .6; c.beginPath(); c.moveTo(K[0] + cos(a) * d0, K[1] + sin(a) * d0); c.lineTo(K[0] + cos(a) * d1, K[1] + sin(a) * d1); c.stroke(); } c.restore(); } } });
    // fix2: Italy dives after the ball into the top left corner, misses; lands — and spins like a top ON THE GROUND (2 turns), then staggers up
    const KD = { X0: stanceX(SC[3].t0 + tK - .04), dir: -1, tA: tK - .04, t0: tK + .02, tP: tK + .3, tL: tK + .42, xP: P(-1.35, 19.3)[0], yP: P(0, 19.3)[1] - 1.2 * KR(19.3) - 95,
      rP: -1.1, rL: -1.5, XL: -1.85, slide: -.12, tS: tK + .55 };
    const KS = diveSt(u, KD), tSp = KD.tL + .1, sp = seg(u, tSp + .08, tSp + .62), ph = ease.o(sp) * 2 * TAU, front = cos(ph) > -.15, stag = seg(u, tSp + .62, LEN + .15);
    actors.push({ Z: 19.3, d: c => {
      if (!KS) return keeper(c, t, { X: stanceX(t), look: [cl((bx - 540) / 300, -1, 1), cl((by - 900) / 400, -1, 1)] });
      if (u < tSp) { kDraw(c, t, KS, { lookAt: [bx, by], mouth: 'gaspP', brow: 'up', wide: .6 }); landDust(c, u, KD, 51); return; }
      // sit up while starting to spin (on the seat, low), 2 turns with dizzy spiral eyes, then stagger up with a wobble
      const X = KD.XL + KD.slide, Z = 19.3, kr = KR(Z), g = P(X, Z)[1], up = ease.o(seg(u, tSp, tSp + .14)), st = ease.io(stag);
      const S = { Z, cx: P(X, Z)[0], rho: lerp(KD.rL, 0, up) + (.16 * sin(ph * 2) * (1 - st) + .2 * sin((u - tSp - .62) * 13) * st) * up, sx: (.8 + .2 * abs(cos(ph))) * lerp(1, 1.06, 1 - st), sy: lerp(.86, 1, st), reach: .2, ph: 'spin' };
      S.cy = lerp(lieY(X, Z, KD.rL, .9, 1.14), lerp(g - .9 * kr, g - 1.2 * kr, st), up);
      kDraw(c, t, S, { fx: sp < 1 ? sin(ph) * .9 : 0, noFace: !front, dizzy: 1, mouth: front ? 'dizzyP' : undefined, look: [0, 0], brow: 'up', wide: 0,
        feet: st < .5 ? [[-.78, .92], [.78, .92]] : [[-.5, 1.18], [.5, 1.18]],
        over: [kGlove(-1, -.95 * cos(ph), .2, -.3, 'open'), kGlove(1, .95 * cos(ph), .2, .3, 'open')] });
      landDust(c, u, KD, 51); dust(c, P(X, Z)[0], g, kr * .7, (u - tSp) % .3 / .3 * (sp > 0 && sp < 1 ? 1 : 0), Math.floor((u - tSp) / .3) * 13 + 2, 0);
    } });
    // referee: ducks under the flying Brazil (round eyes, hands on the head), straightens up after the kick and fixes his whistle
    const duck = ease.o(seg(u, tA - .14, tA + .1)) * (1 - ease.io(seg(u, tL - .1, tL + .15))), fix = seg(u, tL + .2, tL + .7), fw = sin(PI * fix);
    actors.push({ Z: 12.6, d: c => referee(c, t, { sy: 1 - .45 * duck, sx: 1 + .14 * duck, wide: duck, brow: duck > .3 ? 'up' : fix > 0 ? 'angry' : 'flat', mouth: duck > .3 ? 'ohP' : 'flatP',
      look: duck > .3 ? [.7, -1] : [.5, -.3],
      over: [hand(-1, lerp(-1.0, -.42, duck), lerp(.45, -1.02, duck), lerp(-.2, -2.6, duck), 'open'),
        hand(1, lerp(lerp(1.0, .42, duck), .22 + .04 * sin(u * 30), fw), lerp(lerp(.45, -1.02, duck), .74, fw), lerp(lerp(.2, 2.6, duck), .3, fw), duck > .3 ? 'open' : fw > .3 ? 'pinch' : 'fist')] }) });
    actors.push({ Z: bZ, d: c => {
      const fA = ease.io(seg(u, tA - .04, tA + .3)) * (1 - ease.io(seg(u, tK + .12, tL - .02))), ext = ease.o(seg(u, tK - .38, tK - .02));
      let R = lerpL(BRL.st, BRL.touch, kfe), Lg = mir(BRL.st);
      if (fA > 0) { R = lerpL(R, lerpL(BRL.cock, BRL.ext, ext), fA); Lg = lerpL(Lg, BRL.sup, fA); }
      if (samba > 0) { R = lerpL(R, [.38 + .16 * sw, 1.42 - .08 * Math.max(0, sw), .4 + .1 * sw, .98], samba); Lg = lerpL(Lg, [-.38 + .16 * sw, 1.42 - .08 * Math.max(0, -sw), -.4 + .1 * sw, .98], samba); }
      const armJ = [[-1.05, .2 + .08 * kfe, -.6], [1.05, .2 - .08 * kfe, .6]], armF = [[-1.25, -.4, -1.6], [1.3, .95, 2.4]];
      const arm = [0, 1].map(i => armJ[i].map((v, j) => lerp(v, armF[i][j], fA)));
      const over = samba > 0 ? [hand(-1, -1.1, -.7 - .2 * sw, -2.4, 'open'), hand(1, 1.1, -.7 + .2 * sw, 2.4, 'open')] : [hand(-1, ...arm[0], 'open'), hand(1, ...arm[1], 'open')];
      // eyes follow the ball (in ball-local coords, so they stay right when upside down)
      const dxs = bx - Cx, dys = by - Cy, n = Math.hypot(dxs, dys) || 1, lx = (dxs * cos(-rho) - dys * sin(-rho)) / n, ly = (dxs * sin(-rho) + dys * cos(-rho)) / n;
      const band = (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = '#1E3C96'; c.beginPath(); c.moveTo(-r, -.62 * r); c.quadraticCurveTo(0, -.75 * r, r, -.62 * r); c.lineTo(r, -.5 * r); c.quadraticCurveTo(0, -.63 * r, -r, -.5 * r); c.fill(); c.restore(); };
      const sq = .12 * crouch + .14 * land, m = c.getTransform();
      person(c, { id: 'BR', X: bX, Z: bZ, r, t, flagDraw: FL.BR, airAbs: gy0 - Cy - r * cos(rho), dx: Cx - r * sin(rho) - gx0, jump: hgt, rot: rho, sy: 1 - sq, sx: 1 + .7 * sq,
        feet: [Lg, R], legsFn: bigLegs, mouth: fA > .3 ? undefined : 'laughP', happy: samba > 0 || (u < tF && kfe < .5) ? 1 : 0, brow: 'up', wide: fA > .3 ? .3 : 0,
        look: [cl(lx * 1.2, -1, 1), cl(ly * 1.2, -1, 1)], props: fA > .3 ? [band, ohSmall] : [band], over });
      c.setTransform(m);
      // the swoosh trailing the kicking boot around the turn
      const swA = seg(u, tK - .42, tK - .05) * (1 - seg(u, tK, tK + .15));
      if (swA > 0) { const bAng = Math.atan2(R[0] * r * sin(rho) + R[1] * r * cos(rho), R[0] * r * cos(rho) - R[1] * r * sin(rho)), rad = Math.hypot(R[0], R[1]) * r;
        c.save(); c.lineCap = 'round'; c.globalAlpha = swA;
        for (let i = 0; i < 3; i++) { c.strokeStyle = i ? 'rgba(255,255,255,.55)' : 'rgba(255,236,90,.95)'; c.lineWidth = 12 - 3.5 * i; c.beginPath(); c.arc(Cx, Cy, rad * (1.05 + .1 * i), bAng + .15, bAng + 1.25); c.stroke(); }
        c.restore(); }
    } });
    const tint = u > tG ? `rgba(${hash(Math.floor(u * 8)) > .5 ? '255,220,0' : '30,200,70'},${.22 * cl(1 - (u - tG) / .9) * (Math.floor(u * 8) % 2 ? 1 : .6)})` : null;
    return { cam, hit, actors, confetti: tG, tint };
  }

  function S_japan(t, u) {
    // fix2: the ball rolls slowly and politely (kick b5 → in the net b7, .79 s); Italy dives showily into the OTHER (right) corner .15 s before the kick
    const tK = bt(2, 5), tG = bt(2, 7), cam = baseCam(u); goalPush(cam, u, tG, .05);   // scene 3 (index 2) since fix 07.12
    const bowK = (s0) => { const a = seg(u, s0, s0 + .79); return sin(a * PI) ** 2; };
    const bJ = Math.max(bowK(0), bowK(bt(2, 3))), bI = bowK(bt(2, 1)), bS = bowK(bt(2, 2));
    const jX = -.75, jZ = 6.9, r = rC(jZ), sweep = seg(u, bt(2, 6) - .05, 3.1);
    const fl = seg(u, tK, tG), q = fl * (1.2 - .2 * fl), bx = lerp(SPOT[0], -2.6, q), bz = lerp(SPOT[1], NZ - .4, q);
    const hit = u > tG - .05 ? { X: -2.6, Y: .3, a: .5 * pulse(u - tG, .05, .25) } : null;
    const actors = [];
    actors.push({ Z: bz, d: c => wball(c, bx, bz, .0, q * 16) });
    const K = { X0: stanceX(SC[2].t0 + tK - .21), dir: 1, tA: tK - .21, t0: tK - .15, tP: tK + .03, tL: tK + .17, xP: P(1.35, 19.3)[0], yP: P(0, 19.3)[1] - 1.2 * KR(19.3) - 120,
      rP: 1.1, rL: 1.5, XL: 2.0, slide: .25, tS: tK + .5, tR: 2.95, tE: 3.55 };
    const KS = diveSt(u, K), [wbx, wby] = P(bx, bz, .2 * gs(bz) / gs(bz));
    actors.push({ Z: 19.3, d: c => { if (!KS) return keeper(c, t, { X: stanceX(t), sy: 1 - .2 * bI, rot: 0, happy: bI > .3 ? 1 : 0, mouth: bI > .3 ? 'smugP' : 'hmP', brow: 'flat', look: [0, .5 * bI],
      over: [kGlove(-1, -.55, .45 + .1 * bI, -.6, 'open'), kGlove(1, .55, .45 + .1 * bI, .6, 'open')] });
      const turn = ease.io(seg(u, K.tL + .2, K.tL + .55));   // lying, the head turns to the ball rolling into the empty corner
      kDraw(c, t, KS, { look: turn > 0 ? undefined : [.9, -.3], lookAt: turn > 0 ? [lerp(KS.cx + 400, wbx, turn), lerp(KS.cy, wby - 20, turn)] : undefined,
        mouth: KS.ph === 'fly' ? 'smugP' : turn > .5 ? 'ohP' : 'flatP', happy: KS.ph === 'fly' ? 1 : 0, brow: turn > .5 ? 'worried' : 'up', wide: turn > .5 ? .6 : 0 });
      landDust(c, u, K, 37); } });
    actors.push({ Z: 12.6, d: c => referee(c, t, { sy: 1 - .2 * bS, happy: bS > .3 ? 1 : 0, look: [.4, .5 * bS] }) });
    actors.push({ Z: jZ, d: c => {
      const kickLeg = seg(u, tK - .12, tK) * (1 - seg(u, tK + .08, tK + .3));
      const swp = sin(u * 9) * (sweep > 0 ? 1 : 0), m = c.getTransform();
      const over = sweep > 0 ? [hand(1, 1.15, .25, .4, 'grip'), hand(-1, -1.15, .55, -.3, 'grip')] : [hand(-1, -.62, .5 + .1 * bJ, -.2, 'open'), hand(1, .62, .5 + .1 * bJ, .2, 'open')];
      const p = person(c, { id: 'JP', X: jX + .15 * swp * .3, Z: jZ, r, t, flagDraw: FL.JP, sy: 1 - .22 * bJ, sx: 1 + .06 * bJ, feet: [[-.36, 1.2], [.36 + .25 * kickLeg, 1.2 - .1 * kickLeg]], sock: '#FFFFFF',
        happy: 1, mouth: 'smileT', mouthK: .55, brow: 'up', browK: .5, look: [.3, .4 * bJ], over });
      c.setTransform(m);
      if (sweep > 0) { broom(p.x + 1.25 * p.r, p.y + .1 * p.r, .5 + .35 * swp, 1.3 * r)(c); dustpan(p.x - 1.15 * p.r, p.y + 1.15 * p.r, .9 * r)(c);
        for (let i = 0; i < 7; i++) { const ph = (u * 2.2 + i / 7) % 1; sparkle(c, p.x + (hash(i) - .2) * 2.6 * p.r, p.y + (1.3 - .9 * ph) * p.r, (.08 + .06 * hash(i * 3)) * r, sin(ph * PI) * sweep); } }
    } });
    return { cam, hit, actors, confetti: tG };
  }

  function S_england(t, u) {
    const tK = bt(4, 5), cam = baseCam(u), L = SC[4].t1 - SC[4].t0;
    const quiet = ease.io(seg(u, 0, .45)) * (1 - ease.io(seg(u, L - .4, L - .1)));
    const fear = seg(u, 0, tK), shake = (2 + 6 * fear) * (u < tK + .3 ? 1 : 0);
    // the ball re-placed twice (lifted and put down a bit aside), then the kick: straight up over the stadium
    const m1 = seg(u, .15, .6), m2 = seg(u, .64, 1.08);   // sound fix: both moves inside the ~1.2 s tremble, run-up .8 s before the kick
    let bx = SPOT[0] + .3 * ease.io(m1) - .3 * ease.io(m2), by = .45 * sin(m1 * PI) + .45 * sin(m2 * PI), bz = SPOT[1];
    // flight: up and away; the camera pans up after it; then the camera comes back down and the ball drops onto USA (loop)
    // fix 07.12: the camera comes down over .3 s (L−.45 … L−.15) and stands still at frame-0 framing; the ball falls into USA's hands (usaLoop)
    // fix2: the camera rises only to the top of the stands (pan 900): the ball (bigger, with a trail) flies over the stands, the fans look up,
    // stars come out over the roof, Italy lies after its dive at the bottom of the frame; then down, the ball falls into USA's hands (loop)
    const dS = L - .45, down = seg(u, dS, L - .15);
    const panAt = uu => (690 * ease.io(seg(uu, tK + .08, tK + .55)) + 40 * seg(uu, tK + .55, dS)) * (1 - ease.io(seg(uu, dS, L - .15)));
    const pan = panAt(u);
    cam.pan = pan; cam.s = 1 + .04 * u / 3.15 * (1 - seg(u, tK, tK + .4));
    const [sx0, sy0] = P(SPOT[0], SPOT[1]);
    const ballS = uu => { const k = ease.o(seg(uu, tK, tK + .5)), q = ease.io(seg(uu, tK + .5, dS));   // screen position (s = 1, fy = 960) and radius
      return [lerp(sx0, ENG_B[0] - 30, k) + 30 * q, lerp(sy0 - 38, ENG_B[1] + 160, k) - 160 * q, lerp(38, ENG_B[2], k)]; };
    const actors = [];
    if (u < tK) actors.push({ Z: bz, d: c => wball(c, bx, bz, by, 0) });
    else if (u < dS) {   // flying: drawn in world px = screen − pan; the trail = where the ball was in the world (a streak below it)
      actors.push({ Z: 1, d: c => { const [x, y, r] = ballS(u);
        for (let i = 9; i >= 1; i--) { const uu = u - i * .03; if (uu < tK) continue; const [gx, gy2, gr] = ballS(uu);
          c.fillStyle = `rgba(255,250,225,${.32 * (1 - i / 10)})`; c.beginPath(); c.arc(gx, gy2 - panAt(uu), gr * (1 - .045 * i), 0, TAU); c.fill(); }
        fball(c, x, y - pan, r, u * 30); } });
    }                    // after dS the ball is drawn by usaLoop (falls from the top edge into USA's hands)
    // Italy dives into the right corner at the kick, lies and follows the ball upward with its eyes; gets up as the camera comes down
    const K = { X0: stanceX(SC[4].t0 + tK - .05), dir: 1, tA: tK - .05, t0: tK + .01, tP: tK + .3, tL: tK + .42, xP: P(1.2, 19.3)[0], yP: P(0, 19.3)[1] - 1.2 * KR(19.3) - 85,
      rP: 1.0, rL: 1.45, XL: 1.0, slide: .15, tS: tK + .7, tR: L - .55, tE: L - .2 };
    const KS = u < K.tE ? diveSt(u, K) : null, bw = u > tK && u < dS ? ballS(u) : [ENG_B[0], ENG_B[1]];
    actors.push({ Z: 19.3, d: c => {
      if (KS) { kDraw(c, t, KS, { lookAt: [bw[0], bw[1] - pan], mouth: 'gaspP', brow: 'up', wide: 1 }); landDust(c, u, K, 63); return; }
      keeper(c, t, { X: u < tK ? stanceX(t) : lerp(K.XL + K.slide, .2, ease.io(seg(u, K.tE, L))), jump: u > tK ? 10 * abs(sin((u - K.tE) * 22)) : 0,
        look: u > tK ? [.3, -1] : [0, .2], wide: u > tK ? 1 : 0, mouth: u > tK ? 'gaspP' : 'flatP', brow: u > tK ? 'up' : 'angry' }); } });
    actors.push({ Z: 12.6, d: c => referee(c, t, { look: u > tK ? [.5, -1] : [.5, 0], wide: u > tK ? .8 : 0, mouth: u > tK ? 'ohP' : 'flatP' }) });
    // England: trembling, sweating; leaves (runs off right) once the camera is up; USA runs in for the loop
    const eZ = 6.9, r = rC(eZ), gone = u > tK + .55;
    if (!gone) actors.push({ Z: eZ, d: c => {
      const tR0 = tK - .8, run = ease.io(seg(u, tR0, tK - .08)), sP = seg(u, tR0, tK - .15) * 3, sI = Math.min(2, Math.floor(sP)), sF = sP >= 3 ? 0 : sP - sI, stepL = sin(PI * sF) * (u > tR0 && u < tK - .15 ? 1 : 0), stepS = u > tR0 && u < tK - .1 ? .07 * (1 - sin(PI * Math.min(1, sF * 1.4))) : 0, kickLeg = seg(u, tK - .1, tK) * (1 - seg(u, tK + .1, tK + .3)), bend = Math.max(sin(m1 * PI), sin(m2 * PI));
      const jt = [shake * (hash(Math.floor(u * 60)) - .5) * 2, shake * (hash(Math.floor(u * 60) + 77) - .5) * 2];
      const over = bend > .05 ? [hand(-1, .45 + .4 * bend, .9 + .1 * bend, -.6, 'open'), hand(1, 1.0 + .2 * bend, .95 + .05 * bend, .6, 'open')] : [hand(-1, -1.0 + .06 * sin(u * 40), .35, -.3, 'fist'), hand(1, 1.0, .35 + .06 * sin(u * 37), .3, 'fist')];
      const m = c.getTransform();
      const p = person(c, { id: 'EN', X: -.76 + .02 * run, Z: eZ + .25 * run, r, t, flagDraw: FL.EN, dx: jt[0], jump: .1 * r * stepL, rot: .25 * bend + jt[1] * .004 + (sI % 2 ? .07 : -.07) * stepL, sy: 1 - .08 * bend - stepS, sx: 1 + .6 * stepS,
        feet: [[-.36 - (sI % 2 ? 0 : .1 * stepL), 1.2 - (sI % 2 ? 0 : .3 * stepL)], [.36 + .3 * kickLeg + (sI % 2 ? .1 * stepL : 0), 1.2 - .45 * kickLeg - (sI % 2 ? .3 * stepL : 0)]], sock: '#FFFFFF', pale: .35 * fear, fear: fear * .6,
        mouth: u > tK ? 'gaspP' : fear > .6 ? 'ohP' : 'wavyP', mouthK: u > tK ? 1.3 : 1, brow: 'worried', browK: 1.2, wide: .5 + .5 * fear, jit: [jt[0] * .1, jt[1] * .1], look: u > tK ? [.2, -1] : [.4, .5], over });
      c.setTransform(m);
      for (let i = 0; i < 4; i++) { const ph = (u * 1.6 + i / 4) % 1, s = i % 2 ? 1 : -1; sweat(c, p.x + s * (.75 + .5 * ph) * p.r, p.y - (.6 - .9 * ph) * p.r, .1 * r, sin(ph * PI) * cl(fear * 2)); }
    } });
    if (u >= dS) actors.push({ Z: 6.5, d: c => usaLoop(c, t, u - L) });
    return { cam, hit: null, actors, quiet, frozen: SC[4].t0 + .2, eyes: { t0: SC[4].t0 + tK, look: [0, .7] }, stars: ease.io(seg(u, tK + .2, tK + .6)) * (1 - ease.io(down)) };
  }
  // USA running in at the very end (du = u − L ≤ 0; du → 0 is frame 0). The ball falls from the top edge of the frame and lands under
  // the arm at du = −.1; from then on USA is posed exactly as in frame 0 of S_usa (same ball spot, same grip, same breathing time).
  function usaLoop(c, t, du) {
    const Z = 6.8 + 1.0 * du * 1.6, X = -.55 + .3 * du, r = rC(Z), stride = du * 9.5, legA = sin(stride);
    const dc = -.1, fall = ease.i(seg(du, -.45, dc)), g = ease.io(seg(du, dc - .05, dc + .05)), ks = c.getTransform().a;   // camera scale is 1 here
    // start = where the flying ball of S_england hangs on screen at L−.45 (x 640 + 30·sin 3u, y 440), so there is no jump
    const x0 = ENG_B[0] * ks, y0 = ENG_B[1] * ks;
    const ballL = (c, r) => {
      if (du >= dc) { fball(c, .92 * r, .32 * r, .34 * r, -2 * du); return; }
      const M = c.getTransform(), tp = M.transformPoint(new DOMPoint(.92 * r, .32 * r)), rr = .34 * r * Math.hypot(M.a, M.b);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); fball(c, lerp(x0, tp.x, fall), lerp(y0, tp.y, fall), lerp(ENG_B[2] * ks, rr, fall), -2 * du + 6 * (du - dc) + (30 * (SC[4].t1 - SC[4].t0 - .45) + 1.2) * (1 - fall)); c.restore();
    };
    person(c, { id: 'US', X, Z, r, t: t - END, jump: abs(sin(stride)) * .14 * r, feet: [[-.36 + .1 * legA, 1.12 - .12 * Math.max(0, legA)], [.36 - .1 * legA, 1.12 - .12 * Math.max(0, -legA)]], sock: '#FFFFFF', rot: .08 * sin(stride),
      mouth: 'smugP', brow: 'up', look: [lerp(.35, 0, g), lerp(-.9, -.3, g)],
      over: [helmet, cage, ballL, hand(1, lerp(.95, .82, g), lerp(-.45, .62, g), lerp(2.7, 1.9, g), g > .5 ? 'grip' : 'open'), hand(-1, -.95, .3 + .1 * sin(stride), -.4, 'fist')] });
  }

  const SCN = [S_usa, S_germany, S_japan, S_brazil, S_england];

  // ---------- draw ----------
  function draw(c, T, ks = 1) {
    T = Math.min(T, END - 1e-6);
    const S = sceneAt(T), u = T - S.t0, st = SCN[S.k](T, u);
    const cam = st.cam; let s = Math.max(1, cam.s);
    const hw = 540 / s, hh = 960 / s, fx = cl(cam.fx, hw, 1080 - hw), fy = cl(cam.fy, hh, 1920 - hh);
    const shx = cam.sh ? cam.sh * (hash(Math.floor(T * 60)) - .5) * 2 : 0, shy = cam.sh ? cam.sh * (hash(Math.floor(T * 60) + 9) - .5) * 2 : 0;
    if (window.TL) TL.cam(s);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#02030D'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ks, 0, 0, ks, 0, 0); c.translate(540 + shx, 960 + shy); c.scale(s, s); c.translate(-fx, -fy + (cam.pan || 0));
    const bgSt = { t: T, frozen: st.quiet > .3 ? st.frozen : null, dim: st.quiet || 0, tint: st.tint, eyes: st.eyes, stars: st.stars || 0 };
    sky(c, bgSt); floodlights(c, bgSt, false); stands(c, bgSt); pitch(c);
    if (st.quiet) { c.fillStyle = `rgba(4,2,20,${.5 * st.quiet})`; c.fillRect(-200, -200, 1480, 2400); }
    netBack(c, st.hit);
    const acts = st.actors.slice().sort((a, b) => b.Z - a.Z);
    for (const a of acts) if (a.Z > GZ) { c.save(); a.d(c); c.restore(); }
    goalFrame(c);
    for (const a of acts) if (a.Z <= GZ) { c.save(); a.d(c); c.restore(); }
    if (st.confetti != null) confetti(c, st.confetti, u);
    floodlights(c, bgSt, true);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    // vignette (England quiet): smooth, no hard edge
    const vq = st.quiet || 0, g = c.createRadialGradient(540, 980, 380, 540, 980, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,10,${.25 + .5 * vq})`);
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  }

  const R2 = x => +x.toFixed(3);
  const tlMeta = () => {
    const A = (i, a, b, name) => ({ start: R2(SC[i].t0 + a), end: R2(SC[i].t0 + b), name });
    const actions = [A(0, 0, bt(0, 3), 'USA run'), A(0, bt(0, 3) + .2, bt(0, 6), 'touchdown dance'), A(0, bt(0, 6) + .05, SC[0].t1 - SC[0].t0, 'USA what?'),
      A(1, 0, bt(1, 3), 'protractor'), A(1, bt(1, 3), bt(1, 5), 'robot steps'), A(1, bt(1, 6) + .08, 3.15, 'checklist'),
      A(2, 0, bt(2, 5), 'bows'), A(2, bt(2, 6) - .05, SC[2].t1 - SC[2].t0, 'sweeping'),
      A(3, 0, bt(3, 2) + .08, 'juggling (2 touches) + flick'), A(3, bt(3, 2), bt(3, 5), 'bicycle-kick backflip'), A(3, bt(3, 5) + .3, SC[3].t1 - SC[3].t0, 'landing + samba + keeper spin'),
      A(3, bt(3, 2) - .1, bt(3, 5) + .55, 'referee ducks and straightens'),
      A(4, 0, bt(4, 5) - .8, 'tremble + ball moved twice'), A(4, bt(4, 5) - .8, bt(4, 5), 'run-up (3 heavy steps)')];
    const effects = [A(0, .5, 1.0, 'keeper dive + hurdle'), A(0, bt(0, 3) - .05, bt(0, 3) + .4, 'touchdown slam + push'), A(0, bt(0, 5) - .1, bt(0, 6) + .3, 'whistle + red card push'),
      A(1, bt(1, 5) - .1, bt(1, 6) + .4, 'kick + goal push'), A(2, bt(2, 5) - .25, SC[2].t1 - SC[2].t0, 'keeper dive + slow roll + goal push'),
      A(3, bt(3, 2) + .03, bt(3, 2) + .33, 'step zoom'), A(3, bt(3, 5) - .2, bt(3, 6) + .45, 'slow-mo hit + ball flight + landing + goal push'), A(4, bt(4, 5) - .1, SC[4].t1 - SC[4].t0, 'ball over stadium: pan up + down (loop)')];
    return { end: END, cuts: SC.slice(1).map(s => s.t0), actions, effects, firstEvent: 0, title: { present: false, required: false } };
  };
  if (window.TL) TL.setMeta(tlMeta());
  return { draw, tlMeta, sceneAt, END, SC, BEAT };
})();
