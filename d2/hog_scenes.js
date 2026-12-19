// d2/hog_scenes.js — hand_of_god_1 «РУКА БОГА» (Аргентина — Англия, 1986), STORYBOARD_hand_of_god_1.md.
// One place for the whole video: a sunny 1986 stadium seen from the side and above — the penalty box and the goal on the right.
// World = pixels of the base frame (z 1 → 1080×1920), projection P(X, Z, Y): X metres along the pitch (→ goal), Z metres into depth, Y up.
// Camera keys (centre + zoom ≥ 1) per scene, a time warp τ(T) for the slow motion of the jump (S3 ramp, S4 almost a freeze, S5 back to 1×).
// HOG.draw(c, T, ks) draws the frame at T seconds (ks = output width / 1080). Music grid: tasks/hand_of_god_music/beats.json
// (beat n = 0.0916 + 0.3493·n, 171.8 BPM; the bass hit = beat 28 = 9.872 s; end = beat 44 = 15.461 s).
// Mouths (stop-list p.10): every ball has its OWN set — AR hmP/smugP/laughP/grinT, EN_K flatP/pressP/gaspP/yellT,
// EN_D wavyP/ohP/wheeP/tightT, REF chewT/puffP/smileT; open mouths only inside SPEECH (laugh / shout windows).
window.HOG = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp, abs = Math.abs;
  const B = n => 0.0916 + 0.3493 * n, END = B(44);
  const SB = [0, B(4), B(12), B(20), B(28), B(36), END];
  const MISS = B(7), TAKE = B(13), INS = B(15), HAND0 = B(21), TOUCH = B(27), HIT = B(28), NET = B(32), RAY0 = 12.95, RAY1 = 13.9, PULL6 = B(39), PUNT = B(40);
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  // keyframes [[t, v(, ease)]…] — numbers or arrays, easeInOut by default ('o' = out, 'lin', 'back')
  const K = (T, keys) => { if (T <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b, e = 'io'] = keys[i], s = seg(T, t0, t1), u = e === 'lin' ? s : ease[e](s);
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); }
    return keys[keys.length - 1][1]; };
  const P = (X, Z, Y = 0) => [X * 100 + Z * 14, 1640 - Z * 46 - Y * 100];
  const dS = Z => 1 - .04 * (Z - 4);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.6 + s % .9); return u < .07 ? 1 : 0; };

  // ---------- time warp: slow motion from 4.9 s (×0.25 at 5.6), almost a freeze in S4 (×0.1), 1× again from the hit ----------
  const rate = T => T < 4.9 ? 1 : T < 5.6 ? lerp(1, .25, (T - 4.9) / .7) : T < 7.078 ? .25 : T < 7.4 ? lerp(.25, .1, (T - 7.078) / .322) : T < HIT ? .1 : 1;
  const TT = []; { let s = 4.9; for (let i = 0; i <= 5000; i++) { TT.push(s); s += rate(4.9 + (i + .5) / 1000) / 1000; } }
  const tauHIT = (() => { const x = (HIT - 4.9) * 1000, i = Math.floor(x); return lerp(TT[i], TT[i + 1], x - i); })();
  const tau = T => { if (T <= 4.9) return T; if (T >= HIT) return tauHIT + (T - HIT); const x = (T - 4.9) * 1000, i = Math.floor(x); return lerp(TT[i], TT[i + 1], x - i); };
  const JD = 2.54, LAND = HIT + (TAKE + JD - tauHIT);
  const jump = (τ, H) => { const u = (τ - TAKE) / JD; return u <= 0 || u >= 1 ? 0 : H * 4 * u * (1 - u); };

  // ---------- positions ----------
  const AR0 = P(4.4, 3.8), K0 = P(7.1, 4.4);           // the duel spot (533, 1465) / (752, 1438)
  const RA = 120, RK = 168, RD = 140, RR = 126, RB = 52;
  const arC = air => AR0[1] - .2 * RA - air - RA, kC = air => K0[1] - .2 * RK - air - RK;
  const HITP = [AR0[0] + .55 * RA, arC(jump(tauHIT, 300)) - 1.92 * RA];      // the ball at the strike (above AR's head, a little right)
  // fix3 (owner 09.12): the ball flies UNDER the bar, past the line, deep into the goal and hits the back net low (X 9.4, Y 2.9)
  const NZ = 6.3, NETX = 9.1, NETP = P(NETX, NZ, 2.6), REST = [840, 1436], KS6 = P(7.2, 4.0), LINEX = P(8.2, NZ)[0];   // NZ: the far half of the goal (the bar is higher on screen there → the ball passes the keeper, then under the bar)

  // ---------- the 1986 football: white, the Azteca triads around the 12 «pentagon» points ----------
  const PHI = (1 + Math.sqrt(5)) / 2, ICO = [];
  for (const [a, b] of [[1, PHI], [1, -PHI], [-1, PHI], [-1, -PHI]]) ICO.push([0, a, b], [a, b, 0], [b, 0, a]);
  ICO.forEach(v => { const n = Math.hypot(...v); v[0] /= n; v[1] /= n; v[2] /= n; });
  function fball(c, x, y, r, rot, id = 'ball') {
    ob(c, id, x, y, r);
    c.save(); c.translate(x, y);
    c.fillStyle = '#FBFBF7'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.save(); c.clip();
    const ca = cos(rot), sa = sin(rot), cb = cos(rot * .6 + .4), sb = sin(rot * .6 + .4);
    for (const v of ICO) {
      let [vx, vy, vz] = v; [vx, vz] = [vx * ca + vz * sa, -vx * sa + vz * ca]; [vy, vz] = [vy * cb - vz * sb, vy * sb + vz * cb];
      if (vz < -.2) continue;
      const ang = Math.atan2(vy, vx), k = Math.max(.15, vz);
      c.save(); c.translate(vx * r, vy * r); c.rotate(ang); c.scale(k, 1); c.rotate(-ang + rot * 1.3);
      c.strokeStyle = 'rgba(150,150,160,.55)'; c.lineWidth = .035 * r; c.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU; i ? c.lineTo(cos(a) * .46 * r, sin(a) * .46 * r) : c.moveTo(cos(a) * .46 * r, sin(a) * .46 * r); } c.stroke();
      c.fillStyle = '#1C2B26';
      for (let i = 0; i < 3; i++) { const a = i * TAU / 3; c.save(); c.rotate(a);
        c.beginPath(); c.moveTo(.08 * r, 0); c.lineTo(.36 * r, -.1 * r); c.lineTo(.36 * r, .1 * r); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(.4 * r, -.12 * r); c.lineTo(.46 * r, -.05 * r); c.lineTo(.46 * r, .05 * r); c.lineTo(.4 * r, .12 * r); c.closePath(); c.fill(); c.restore(); }
      c.restore();
    }
    const g = c.createRadialGradient(-.35 * r, -.4 * r, .1 * r, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,20,40,.42)');
    c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
    c.strokeStyle = INK; c.lineWidth = Math.max(1.5, .09 * r); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.restore();
  }
  function shadow(c, x, y, rx, a = .4) { if (a <= .01) return; c.save(); c.translate(x, y); c.scale(1, .26); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,30,10,${a})`); g.addColorStop(1, 'rgba(0,30,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); }

  // ---------- background: sky, stands, scoreboard, hoardings, pitch ----------
  const CLOUD = Array.from({ length: 9 }, (_, i) => [hash(i * 3.3) * 1700 - 300, -1050 + hash(i * 7.1) * 1150, 90 + 120 * hash(i * 1.9), hash(i * 5.5)]);
  function sky(c, T) {
    const g = c.createLinearGradient(0, -1200, 0, 260); g.addColorStop(0, '#1D5BC4'); g.addColorStop(.5, '#3F95E8'); g.addColorStop(.86, '#94CDF4'); g.addColorStop(1, '#E3F2F4');
    c.fillStyle = g; c.fillRect(-700, -1500, 2500, 1800);
    // the sun (Mexico, noon) + glare
    const sx = 905, sy = -420, sg = c.createRadialGradient(sx, sy, 0, sx, sy, 420); sg.addColorStop(0, 'rgba(255,253,235,1)'); sg.addColorStop(.12, 'rgba(255,245,200,.95)'); sg.addColorStop(.3, 'rgba(255,235,170,.35)'); sg.addColorStop(1, 'rgba(255,235,170,0)');
    c.fillStyle = sg; c.fillRect(sx - 430, sy - 430, 860, 860);
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,245,210,.18)'; c.lineWidth = 26; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + T * .08; c.beginPath(); c.moveTo(sx + cos(a) * 90, sy + sin(a) * 90); c.lineTo(sx + cos(a) * 520, sy + sin(a) * 520); c.stroke(); } c.restore();
    for (const [x0, y, s, h] of CLOUD) { const x = ((x0 + T * (14 + 10 * h) + 400) % 2200) - 500;
      c.fillStyle = 'rgba(255,255,255,.88)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + (k - 2) * s * .42, y - (k % 2) * s * .18 - (k === 2 ? s * .2 : 0), s * (.38 + .1 * (k % 3)), s * (.26 + .06 * (k % 2)), 0, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(160,190,225,.35)'; c.beginPath(); c.ellipse(x, y + s * .14, s * 1.05, s * .12, 0, 0, TAU); c.fill(); }
    // a flock of birds crossing the sky (life in the S6 tilt-up)
    c.strokeStyle = 'rgba(30,40,70,.8)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const x = -300 + ((T * 70 + i * 37) % 1900), y = -620 + 26 * sin(i * 2.1) + 18 * (i % 3) - T * 6, f = 8 * sin(T * 11 + i);
      c.beginPath(); c.moveTo(x - 14, y + f * .6); c.quadraticCurveTo(x - 6, y - 6, x, y); c.quadraticCurveTo(x + 6, y - 6, x + 14, y + f * .6); c.stroke(); }
  }
  // fans: rows from the front (y 872) to the back (y ≈ 250); AR fans on the left, England on the right, Mexico sprinkled in
  const FAN = [];
  { let y = 872, fr = 13.5, row = 0;
    while (y > 248) { const n = Math.ceil(2300 / (fr * 2.2));
      for (let i = 0; i < n; i++) { const x = -600 + i * fr * 2.2 + (row % 2) * fr * 1.1 + (hash(i * 7 + row) - .5) * 4, h = hash(row * 1000 + i), side = x + 120 * (hash(i * 3 + row * 9) - .5) < 560 ? 'AR' : 'EN';
        const pal = h < .14 ? ['#0B8A45', '#E23B3B'] : side === 'AR' ? (h < .6 ? ['#75AADB', '#FFFFFF'] : ['#FFFFFF', '#75AADB']) : (h < .6 ? ['#FFFFFF', '#CE1124'] : ['#CE1124', '#FFFFFF']);
        FAN.push({ x, y, r: fr * (.85 + .3 * hash(i + row * 31)), p: pal, side, ph: hash(i * 13 + row * 3) * TAU, flag: hash(i * 3 + row * 17) < .16, hat: h > .14 && h < .19, row }); }
      y -= fr * 1.85; fr *= .975; row++; } }
  function flagAR(c, x, y, w, h) { c.fillStyle = '#75AADB'; c.fillRect(x, y, w, h); c.fillStyle = '#FFFFFF'; c.fillRect(x, y + h / 3, w, h / 3); c.fillStyle = '#F6B40E'; c.beginPath(); c.arc(x + w / 2, y + h / 2, h * .11, 0, TAU); c.fill(); }
  function flagEN(c, x, y, w, h) { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); c.fillStyle = '#CE1124'; c.fillRect(x + w * .42, y, w * .16, h); c.fillRect(x, y + h * .4, w, h * .2); }
  function stands(c, T, st) {
    // the stand structure: a concrete bowl, the roof canopy on top
    const g = c.createLinearGradient(0, 190, 0, 905); g.addColorStop(0, '#5B6276'); g.addColorStop(1, '#8D93A3'); c.fillStyle = g; c.fillRect(-700, 190, 2500, 720);
    const cheer = st.cheer || 0, sad = st.sad || 0, wave = ((T * 520) % 2600) - 700;
    for (const f of FAN) {
      const ola = exp(-(((f.x - wave) / 110) ** 2)), jumpA = f.side === 'AR' ? cheer : 0;
      const bob = 2 * Math.max(0, sin(T * 8.5 + f.ph)) + 9 * ola + jumpA * (6 + 16 * Math.max(0, sin(T * 15 + f.ph))), x = f.x, y = f.y - bob;
      const r = f.r, dim = f.side === 'EN' ? sad * .35 : 0;
      c.fillStyle = f.p[0]; c.beginPath(); c.arc(x, y, r, PI, TAU); c.fill(); c.fillStyle = f.p[1]; c.beginPath(); c.arc(x, y, r, 0, PI); c.fill();
      if (dim > 0) { c.fillStyle = `rgba(40,30,70,${dim})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      if (f.hat) { c.fillStyle = '#E9C46A'; c.beginPath(); c.ellipse(x, y - r * .55, r * 1.5, r * .35, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, y - r * .85, r * .6, r * .5, 0, PI, TAU); c.fill(); }
      if (ola > .3 || jumpA > .3) { c.strokeStyle = f.p[0] === '#FFFFFF' ? '#DDE3EE' : f.p[0]; c.lineWidth = r * .32; c.lineCap = 'round';
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * .7, y - r * .1); c.lineTo(x + s * r * 1.1, y - r * (1.3 + .4 * sin(T * 14 + f.ph))); c.stroke(); } }
      if (f.flag) { const w = sin(T * 7 + f.ph) * .5, fx = x + r * .6, fy = y - r * 2.6 - jumpA * 8, fw = r * 2.2, fh = r * 1.4;
        c.strokeStyle = '#D8D2C2'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + r * .5, y - r * .2); c.lineTo(fx, fy); c.stroke();
        c.save(); c.translate(fx, fy); c.transform(1, w * .25, 0, 1, 0, 0); (f.side === 'AR' ? flagAR : flagEN)(c, 0, 0, fw, fh); c.restore(); }
    }
    // camera flashes (more at the goal)
    for (let i = 0; i < 8 + 10 * cheer; i++) { const slot = Math.floor(T * 7 + i * .37), h = hash(slot * 31 + i * 7); if (h > .5) continue; const f = FAN[Math.floor(hash(slot * 13 + i) * FAN.length)], k = 1 - ((T * 7 + i * .37) % 1);
      const fg = c.createRadialGradient(f.x, f.y - 4, 0, f.x, f.y - 4, 20 * k); fg.addColorStop(0, `rgba(255,255,255,${.9 * k})`); fg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fg; c.fillRect(f.x - 22, f.y - 26, 44, 44); }
    // the roof canopy + two big flags on poles
    c.fillStyle = '#3E4356'; c.beginPath(); c.moveTo(-700, 236); c.lineTo(1800, 236); c.lineTo(1800, 168); c.lineTo(-700, 168); c.closePath(); c.fill();
    c.fillStyle = '#C9CDD8'; c.fillRect(-700, 160, 2500, 12); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-700, 236, 2500, 10);
    for (const [x, fl] of [[60, flagAR], [1010, flagEN]]) { c.strokeStyle = '#E8E8EE'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 168); c.lineTo(x, 30); c.stroke();
      c.save(); c.translate(x, 34); const W = 150, H = 96; c.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12; c.lineTo(u * W, 9 * sin(T * 6 - u * 5) * u); } for (let i = 12; i >= 0; i--) { const u = i / 12; c.lineTo(u * W, H + 9 * sin(T * 6 - u * 5) * u); } c.closePath(); c.clip();
      c.save(); c.transform(1, .06 * sin(T * 6), 0, 1, 0, 0); fl(c, 0, -10, W, H + 20); c.restore(); c.restore(); }
  }
  // the scoreboard: a 1986 bulb board — cached lit-bulb images for 0–0 and 1–0 (+ a bright «flash» copy)
  const BRD = { x: 190, y: 255, w: 700, h: 224 }; let BC = null;
  function dots(text, font, h, step) {   // sample a string into bulb positions (relative, centred), returns { pts, w }
    const m = document.createElement('canvas'), mc = m.getContext('2d', { willReadFrequently: true }); mc.font = font;
    const w = Math.ceil(mc.measureText(text).width) + 8; m.width = w; m.height = Math.ceil(h * 1.4);
    mc.font = font; mc.fillStyle = '#FFF'; mc.textBaseline = 'middle'; mc.fillText(text, 4, m.height / 2);
    const d = mc.getImageData(0, 0, m.width, m.height).data, pts = [];
    for (let y = step / 2; y < m.height; y += step) for (let x = step / 2; x < m.width; x += step) if (d[(Math.floor(y) * m.width + Math.floor(x)) * 4 + 3] > 110) pts.push([x - m.width / 2, y - m.height / 2]);
    return { pts, w: m.width };
  }
  // fix1 (owner 09.12): «1986» read as «1Ø8Ø» — the year line now uses a real 5×7 bulb font (classic stadium matrix glyphs)
  // rows as pixel art (#/.), '/' between rows — not long digit strings (the cloud secret scan reads those as keys)
  const GLY = { M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#', E: '#####/#..../#..../####./#..../#..../#####', X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
    I: '.###./..#../..#../..#../..#../..#../.###.', C: '.###./#...#/#..../#..../#..../#...#/.###.', O: '.###./#...#/#...#/#...#/#...#/#...#/.###.',
    1: '..#../.##../..#../..#../..#../..#../.###.', 9: '.###./#...#/#...#/.####/....#/...#./.##..', 8: '.###./#...#/#...#/.###./#...#/#...#/.###.', 6: '..##./.#.../#..../####./#...#/#...#/.###.' };
  function matrix(text, p) {   // bulb centres for a 5×7 matrix string, pitch p, centred at (0,0)
    const pts = []; let cx = 0;
    for (const ch of text) { if (ch === ' ') { cx += 3 * p; continue; } const g = GLY[ch].replace(/\//g, ''); for (let i = 0; i < 35; i++) if (g[i] === '#') pts.push([cx + (i % 5) * p, Math.floor(i / 5) * p]); cx += 6 * p; }
    const w = cx - 2 * p; return { pts: pts.map(([x, y]) => [x - w / 2, y - 3 * p]), w };
  }
  function buildBoard() {
    const S = 2, W = BRD.w * S, H = BRD.h * S, mk = (score, flash) => {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
      // panel + unlit bulb grid
      c.fillStyle = '#121418'; c.fillRect(0, 0, W, H);
      const step = 6 * S; c.fillStyle = 'rgba(255,220,150,.09)'; for (let y = 10 * S; y < H - 6 * S; y += step) for (let x = 10 * S; x < W - 6 * S; x += step) c.fillRect(x - 1.4 * S, y - 1.4 * S, 2.8 * S, 2.8 * S);
      const lamp = (pts, ox, oy, col, gR = 6, dR = 2.3) => { c.save(); c.globalCompositeOperation = 'lighter';
        for (const [x, y] of pts) { const X = ox + x * S, Y = oy + y * S, g = c.createRadialGradient(X, Y, 0, X, Y, gR * S); g.addColorStop(0, col.replace('A', flash ? '.85' : '.55')); g.addColorStop(1, col.replace('A', '0')); c.fillStyle = g; c.fillRect(X - gR * S, Y - gR * S, 2 * gR * S, 2 * gR * S); }
        c.restore(); c.fillStyle = flash ? '#FFFFFF' : '#FFF2C4'; for (const [x, y] of pts) { c.beginPath(); c.arc(ox + x * S, oy + y * S, dR * S, 0, TAU); c.fill(); } };
      const f1 = '900 37px "Arial Black"', st = 5;
      const A = dots('ARGENTINA', f1, 37, st), E = dots('ENGLAND', f1, 37, st), d0 = dots(String(score[0]), '900 64px "Arial Black"', 64, st), d1 = dots(String(score[1]), '900 64px "Arial Black"', 64, st), dash = { pts: [] }; for (let x = -12; x <= 12; x += 5) for (let y = -4; y <= 4; y += 5) dash.pts.push([x, y]);
      const y1 = 76, amber = 'rgba(255,190,60,A)', white = 'rgba(255,250,230,A)';
      const gap = (BRD.w - 36 - A.w - E.w - 2 * 60 - 34) / 4, xA = 18 + A.w / 2, xc0 = 18 + A.w + gap + 30, cx = xc0 + 30 + gap + 17, xc1 = cx + 17 + gap + 30, xE = BRD.w - 18 - E.w / 2;
      lamp(A.pts, xA * S, y1 * S, amber); lamp(E.pts, xE * S, y1 * S, amber);
      // score cells
      for (const [x, dd] of [[xc0, d0], [xc1, d1]]) { c.fillStyle = '#1C1F26'; c.fillRect((x - 30) * S, (y1 - 44) * S, 60 * S, 88 * S); c.strokeStyle = '#3A3F4C'; c.lineWidth = 2 * S; c.strokeRect((x - 30) * S, (y1 - 44) * S, 60 * S, 88 * S); lamp(dd.pts, x * S, y1 * S, white); }
      lamp(dash.pts, cx * S, y1 * S, amber);
      const M = matrix('MEXICO 1986', 7.2); lamp(M.pts, BRD.w / 2 * S, 174 * S, 'rgba(120,220,255,A)', flash ? 4 : 4.6, 2.9);
      c.fillStyle = '#2E3340'; c.fillRect(20 * S, 128 * S, (BRD.w - 40) * S, 3 * S);
      return cv; };
    BC = { s00: mk([0, 0], false), s10: mk([1, 0], false), f10: mk([1, 0], true) };
  }
  function board(c, T) {
    if (!BC) buildBoard();
    const { x, y, w, h } = BRD;
    c.fillStyle = '#2A2E3A'; c.fillRect(x + 60, y + h, 24, 40); c.fillRect(x + w - 84, y + h, 24, 40);
    c.fillStyle = '#20232C'; c.fillRect(x - 14, y - 14, w + 28, h + 28); c.strokeStyle = '#0C0D12'; c.lineWidth = 5; c.strokeRect(x - 14, y - 14, w + 28, h + 28);
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x - 14, y - 14, w + 28, 8);
    const goal = T >= NET, u = T - NET;
    c.drawImage(goal ? BC.s10 : BC.s00, x, y, w, h);
    if (goal && u < 1.2) {   // the lamp flash: bright copy blinking 3×, then fading
      const a = u < .6 ? (Math.floor(u / .1) % 2 ? .35 : 1) : 1 - (u - .6) / .6;
      c.save(); c.globalAlpha = cl(a); c.drawImage(BC.f10, x, y, w, h); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w * .7); g.addColorStop(0, 'rgba(255,240,190,.2)'); g.addColorStop(.45, 'rgba(255,240,190,.12)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.fillRect(x - 200, y - 200, w + 400, h + 400); c.restore(); }   // fix1: softer halo — the year stays sharp
    bx(c, 'board', x, y, x + w, y + h);
    // a sun streak over the glass
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.moveTo(x + 80, y); c.lineTo(x + 200, y); c.lineTo(x + 120, y + h); c.lineTo(x, y + h); c.closePath(); c.fill(); c.restore();
  }
  function hoardings(c, T) {
    const cols = [['#F4D03F', '#1B4F9C'], ['#E74C3C', '#FFFFFF'], ['#1ABC9C', '#0E3B43'], ['#FFFFFF', '#2C3E50'], ['#8E44AD', '#F5B7B1']];
    for (let i = -6; i < 22; i++) { const x = i * 110, [a, b] = cols[(i + 30) % 5];
      c.fillStyle = a; c.fillRect(x, 880, 108, 30); c.fillStyle = b;
      const k = (i + 30) % 3; if (k === 0) for (let j = 0; j < 4; j++) c.fillRect(x + 8 + j * 26, 886, 14, 18); else if (k === 1) { c.beginPath(); c.moveTo(x + 10, 905); c.lineTo(x + 54, 884); c.lineTo(x + 98, 905); c.closePath(); c.fill(); } else { c.beginPath(); c.arc(x + 54, 895, 11, 0, TAU); c.fill(); c.fillRect(x + 12, 893, 84, 4); } }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-700, 910, 2500, 5);
  }
  function pitch(c, T) {
    c.fillStyle = '#1F9A45'; c.fillRect(-700, 905, 2500, 1500);
    for (let X = -9; X < 16; X++) { if ((X + 20) % 2) continue; const a = P(X, -12), b = P(X, 16), cc = P(X + 1, 16), d = P(X + 1, -12);
      c.fillStyle = '#27B052'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...cc); c.lineTo(...d); c.closePath(); c.fill(); }
    // haze at the far edge, sunlight
    const g = c.createLinearGradient(0, 905, 0, 1300); g.addColorStop(0, 'rgba(230,245,235,.45)'); g.addColorStop(1, 'rgba(230,245,235,0)'); c.fillStyle = g; c.fillRect(-700, 905, 2500, 400);
    // lines
    c.strokeStyle = 'rgba(255,255,255,.93)'; c.lineCap = 'round'; c.lineJoin = 'round';
    const L = (pts, w) => { c.lineWidth = w; c.beginPath(); pts.forEach(([X, Z], i) => { const [x, y] = P(X, Z); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); };
    L([[8.2, -12], [8.2, 16]], 7); L([[8.2, -.4], [6.6, -.4], [6.6, 8.4], [8.2, 8.4]], 6); L([[8.2, -3.4], [3.6, -3.4], [3.6, 11.4], [8.2, 11.4]], 6);
    c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 20; i++) { const a = PI / 2 + i / 20 * PI, [x, y] = P(5.0 + 1.7 * cos(a), 4 + 2.4 * sin(a)); if (5.0 + 1.7 * cos(a) > 3.6) continue; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    const [sx, sy] = P(5.0, 4); c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(sx, sy, 9, 5, 0, 0, TAU); c.fill();
    // corner of the pitch: a little flag far left (life)
  }
  // ---------- the goal ----------
  const GX = 8.2, GB = 9.6, GZ0 = .5, GZ1 = 7.5, GH = 4.6, GHB = 3.4;
  // fix1: the net holds the ball — a lasting bulge (.5) + a decaying wobble, its centre follows the ball down the net
  function netHold(T) {
    const u = T - NET; if (u <= 0 || T >= SB[5]) return { a: 0, X: GB - .5, Y: 3.0 };
    const a = (.5 + .35 * exp(-u * 2.2) * cos(u * 9)) * Math.min(1, u / .06);
    const Y = lerp(2.6, .55, ease.i(seg(u, .12, .62))) + .18 * sin(PI * seg(u, .62, .85));
    return { a, X: Math.min(9.55, NETX + .9 * a), Y };
  }
  function goalBack(c, T) {
    const n = netHold(T), a = n.a, cy = Math.max(1.2, n.Y);
    const pt = (Z, Y) => { const d2 = (Z - NZ) ** 2 + (Y - cy) ** 2; return P(GB + a * exp(-d2 / 2.2), Z, Y); };
    c.fillStyle = 'rgba(235,245,255,.08)'; c.beginPath(); [[GZ0, 0], [GZ1, 0], [GZ1, GHB], [GZ0, GHB]].forEach(([Z, Y], i) => { const [x, y] = pt(Z, Y); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(250,252,255,.62)'; c.lineWidth = 1.8;
    for (let i = 0; i <= 18; i++) { c.beginPath(); for (let j = 0; j <= 10; j++) { const [x, y] = pt(lerp(GZ0, GZ1, i / 18), GHB * j / 10); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    for (let j = 0; j <= 10; j++) { c.beginPath(); for (let i = 0; i <= 36; i++) { const [x, y] = pt(lerp(GZ0, GZ1, i / 36), GHB * j / 10); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    // the far side net + the far post
    c.strokeStyle = 'rgba(250,252,255,.45)'; c.lineWidth = 1.5;
    for (let j = 0; j <= 10; j++) { const [x0, y0] = P(GX, GZ1, GH * j / 10), [x1, y1] = P(GB, GZ1, GHB * j / 10); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    for (let i = 0; i <= 5; i++) { const X = lerp(GX, GB, i / 5), [x0, y0] = P(X, GZ1, 0), [x1, y1] = P(X, GZ1, lerp(GH, GHB, i / 5)); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    post(c, P(GX, GZ1, 0), P(GX, GZ1, GH), 15);
  }
  // fix3 (owner 09.12): past the goal line the NET is drawn OVER the ball — a dark mesh (white would vanish on the white ball) clipped to
  // the ball, in the back net's own directions (vertical + along the depth), bowed around the ball while the net holds it
  function netOver(c, T, bl) {
    const { x: bx, y: by, r } = bl, n = netHold(T), w = .25 + .5 * cl(n.a / .6), h = 15;
    const wrap = (px, py) => { const dx = px - bx, dy = py - by, q = cl(1 - (dx * dx + dy * dy) / (r * r)), k = 1 + w * q; return [bx + dx * k, by + dy * k]; };
    const line = (p0, v) => { c.beginPath(); for (let i = 0; i <= 24; i++) { const s = -1.2 * r + 2.4 * r * i / 24, [x, y] = wrap(p0[0] + v[0] * s, p0[1] + v[1] * s); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); };
    c.save(); c.beginPath(); c.arc(bx, by, r + 1, 0, TAU); c.clip(); c.lineCap = 'round';
    for (const [col, lw] of [['rgba(40,48,66,.68)', 2.4], ['rgba(255,255,255,.35)', 1]]) { c.strokeStyle = col; c.lineWidth = lw;
      for (let k = -5; k <= 5; k++) { line([bx + k * h, by], [0, 1]); line([bx, by + k * h], [1, 0]); } }
    c.restore();
  }
  function post(c, [x0, y0], [x1, y1], w) { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + 7; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = '#F7F7F4'; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(130,140,170,.45)'; c.lineWidth = w * .35; c.beginPath(); c.moveTo(x0 + w * .22, y0); c.lineTo(x1 + w * .22, y1); c.stroke(); }
  function goalFront(c) {
    c.strokeStyle = 'rgba(250,252,255,.5)'; c.lineWidth = 1.6;
    // roof
    for (let i = 0; i <= 18; i++) { const Z = lerp(GZ0, GZ1, i / 18), [x0, y0] = P(GX, Z, GH), [x1, y1] = P(GB, Z, GHB); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    for (let j = 1; j <= 4; j++) { const X = lerp(GX, GB, j / 4), Y = lerp(GH, GHB, j / 4), [x0, y0] = P(X, GZ0, Y), [x1, y1] = P(X, GZ1, Y); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    // near side net
    for (let j = 0; j <= 10; j++) { const [x0, y0] = P(GX, GZ0, GH * j / 10), [x1, y1] = P(GB, GZ0, GHB * j / 10); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    for (let i = 0; i <= 5; i++) { const X = lerp(GX, GB, i / 5), [x0, y0] = P(X, GZ0, 0), [x1, y1] = P(X, GZ0, lerp(GH, GHB, i / 5)); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    post(c, P(GX, GZ0, 0), P(GX, GZ0, GH), 16); post(c, P(GX, GZ0, GH), P(GX, GZ1, GH), 15);
  }

  // ---------- characters ----------
  const GL = FUF.glove;
  const STAND = [[-.36, 1.2], [.36, 1.2]];
  const legsL = (feet, sock, shorts, kickLeg) => (c, r) => {
    c.fillStyle = shorts; c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(-.55 * r, .7 * r); c.lineTo(.55 * r, .7 * r); c.lineTo(.5 * r, 1.08 * r); c.lineTo(.06 * r, 1.08 * r); c.lineTo(0, .98 * r); c.lineTo(-.06 * r, 1.08 * r); c.lineTo(-.5 * r, 1.08 * r); c.closePath(); c.fill(); c.stroke();
    for (const [i, [fx, fy]] of feet.entries()) { if (kickLeg && i === kickLeg.i) continue; const hx = (i ? .28 : -.28) * r, hy = .95 * r, x = fx * r, y = fy * r;
      c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .2 * r; c.beginPath(); c.moveTo(hx, hy); c.lineTo(x, y - .06 * r); c.stroke();
      c.strokeStyle = sock; c.lineWidth = .12 * r; c.stroke();
      boot(c, x, y, Math.atan2(y - hy, x - hx) - PI / 2, r, i ? 1 : -1); }
  };
  function boot(c, x, y, a, r, s) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#16141C'; c.beginPath(); c.ellipse(.05 * r * s, 0, .16 * r, .085 * r, 0, 0, TAU); c.fill();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.06 * r, -.025 * r); c.lineTo(.1 * r, -.025 * r); c.stroke(); c.fillStyle = '#9A9AA6'; for (const k of [-.08, 0, .08]) { c.beginPath(); c.arc(k * r, .085 * r, .018 * r, 0, TAU); c.fill(); } c.restore(); }
  // a leg drawn OVER the body (kicks): hip → knee → foot along the outside of the ball
  const kickLegO = (sock, hip, knee, foot) => (c, r) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .21 * r; c.beginPath(); c.moveTo(hip[0] * r, hip[1] * r); c.quadraticCurveTo(knee[0] * r, knee[1] * r, foot[0] * r, foot[1] * r); c.stroke(); c.strokeStyle = sock; c.lineWidth = .13 * r; c.stroke();
    boot(c, foot[0] * r, foot[1] * r, Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - PI / 2, r, 1); };
  function person(c, o) {
    const r = o.r, lift = (o.air || 0) + (o.lie ? 0 : .2 * r);
    if (o.shadowOn !== false) shadow(c, o.gx ?? o.x, o.y, r * 1.1, .42 * cl(1 - (o.air || 0) / (r * 3.2)));
    const b = Object.assign({}, o, { air: lift, shadow: 0 });
    b.under = [...(o.underPre || []), legsL(o.feet || STAND, o.sock, o.shorts || '#141418', o.kickLeg), ...(o.under || [])];
    FUF.ball(c, b);
  }
  const hand = (side, hx, hy, a, kind, o = {}) => (c, r) => GL(c, side * .82 * r, .22 * r, hx * r, hy * r, .34 * r * (o.k || 1), a, kind, o);
  // anger: red fill from the top (CHANNEL_RULES §6) — an «inside» layer
  const anger = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, .2 * r); g.addColorStop(0, `rgba(225,20,30,${.75 * k})`); g.addColorStop(1, 'rgba(225,20,30,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 1.2 * r); };
  const sweat = (x, y, a) => (c, r) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .02 * r; const s = .09 * r; c.beginPath(); c.moveTo(x * r, y * r - s); c.quadraticCurveTo(x * r + s * .7, y * r, x * r, y * r + s * .5); c.quadraticCurveTo(x * r - s * .7, y * r, x * r, y * r - s); c.fill(); c.stroke(); c.restore(); };
  const dizzyStars = (t, a) => (c, r) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; for (let i = 0; i < 3; i++) { const an = t * 5 + i * TAU / 3, x = cos(an) * .7 * r, y = -1.18 * r + sin(an) * .16 * r; c.fillStyle = '#FFE14D'; c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); for (let k = 0; k < 10; k++) { const aa = -PI / 2 + k * PI / 5, rr = (k % 2 ? .045 : .11) * r; k ? c.lineTo(x + cos(aa) * rr, y + sin(aa) * rr) : c.moveTo(x + cos(aa) * rr, y + sin(aa) * rr); } c.closePath(); c.fill(); c.stroke(); } c.restore(); };

  // --- Argentina: flag (sun on the side), big black curls, striped shirt band with «10», black shorts
  const arFlag = (c, r) => { c.fillStyle = '#74ACDF'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#FFFFFF'; c.fillRect(-r, -.33 * r, 2 * r, .66 * r);
    const sx = -.64 * r, sy = .04 * r; c.fillStyle = '#F6B40E'; c.strokeStyle = '#85340A'; c.lineWidth = .012 * r;
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, L = i % 2 ? .19 : .23; c.beginPath(); c.moveTo(sx + cos(a - .1) * .1 * r, sy + sin(a - .1) * .1 * r); c.lineTo(sx + cos(a) * L * r, sy + sin(a) * L * r); c.lineTo(sx + cos(a + .1) * .1 * r, sy + sin(a + .1) * .1 * r); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(sx, sy, .1 * r, 0, TAU); c.fill(); c.stroke(); };
  const arHair = (c, r, b) => { const bo = b.hairBo || 0;
    c.save(); c.beginPath(); c.arc(0, 0, r * 1.01, 0, TAU); c.clip(); c.fillStyle = '#17110F'; c.beginPath(); c.moveTo(-r, -r * 1.1);
    for (let i = 0; i <= 14; i++) { const x = -r + i / 14 * 2 * r; c.lineTo(x, -.72 * r + (i % 2 ? .07 : -.02) * r); } c.lineTo(r, -r * 1.1); c.closePath(); c.fill(); c.restore();
    for (let i = 0; i < 13; i++) { const a = -PI + .32 + i / 12 * (PI - .64), rr = (.17 + .05 * hash(i * 3.1)) * r, d = .9 * r + .05 * r * sin(i * 2.3) - bo * .05 * r * sin(i * 1.7 + b.t * 20);
      const x = cos(a) * d, y = sin(a) * d - bo * .03 * r * cos(i);
      c.fillStyle = '#17110F'; c.strokeStyle = INK; c.lineWidth = .025 * r; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(160,140,180,.55)'; c.lineWidth = .028 * r; c.beginPath(); c.arc(x, y, rr * .55, -2.4, -.9); c.stroke(); } };
  const stripeBand = (cols, num, numCol, y0 = .74) => (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const top = new Path2D(); top.moveTo(-r, y0 * r); top.quadraticCurveTo(0, (y0 - .1) * r, r, y0 * r); top.lineTo(r, r); top.lineTo(-r, r); top.closePath(); c.clip(top);
    if (cols.length > 1) for (let i = -8; i < 8; i++) { c.fillStyle = cols[(i + 16) % cols.length]; c.fillRect(i * .17 * r, 0, .17 * r, r); } else { c.fillStyle = cols[0]; c.fillRect(-r, 0, 2 * r, r); }
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-r, .93 * r, 2 * r, .1 * r);
    if (num) { c.fillStyle = numCol; c.font = `900 ${.2 * r}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#FFFFFF'; c.lineWidth = .03 * r; c.strokeText(num, .3 * r, (y0 + .15) * r); c.fillText(num, .3 * r, (y0 + .15) * r); }
    c.restore(); c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(-.68 * r, y0 * r - .0 * r); c.quadraticCurveTo(0, (y0 - .1) * r, .68 * r, y0 * r); c.stroke(); };
  // --- England keeper: grey-green sweater band «1», flat cap with a visor, huge gloves
  const enFlag = (c, r) => { c.fillStyle = '#FFFFFF'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#CE1124'; c.fillRect(-.17 * r, -r, .34 * r, 2 * r); c.fillRect(-r, -.17 * r, 2 * r, .34 * r); };
  const kCap = (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r * 1.04, PI + .66, TAU - .66); c.quadraticCurveTo(0, -.62 * r, -r * 1.04 * cos(.66), -r * 1.04 * sin(.66)); c.closePath();
    const g = c.createLinearGradient(0, -r, 0, -.6 * r); g.addColorStop(0, '#7F8C74'); g.addColorStop(1, '#4F5B48'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke();
    c.fillStyle = '#3B4536'; c.beginPath(); c.ellipse(-.1 * r, -.66 * r, .55 * r, .1 * r, -.05, 0, PI); c.fill(); c.stroke(); c.restore(); };
  const kGlove = (side, hx, hy, a, kind, s = .5) => (c, r) => { GL(c, side * .82 * r, .22 * r, hx * r, hy * r, s * r, a, kind, { sleeve: '#76866A' });
    c.save(); c.translate(hx * r, hy * r); c.rotate(a); c.fillStyle = '#2E9E4A'; c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.roundRect(-.27 * r * s / .5, .12 * r * s / .5, .54 * r * s / .5, .14 * r * s / .5, .05 * r); c.fill(); c.stroke(); c.restore(); };
  // --- England defender: blond mullet, white shirt band with a red/navy trim, navy shorts
  const dHair = (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r * 1.01, 0, TAU); c.clip(); c.fillStyle = '#E3B04B'; c.beginPath(); c.moveTo(-r, -r * 1.1); for (let i = 0; i <= 10; i++) { const x = -r + i / 10 * 2 * r; c.lineTo(x, -.74 * r + (i % 2 ? .08 : 0) * r); } c.lineTo(r, -r * 1.1); c.closePath(); c.fill(); c.restore();
    c.fillStyle = '#E3B04B'; c.strokeStyle = INK; c.lineWidth = .03 * r; for (let i = 0; i < 6; i++) { const a = -PI + .55 + i / 5 * (PI - 1.1); c.beginPath(); c.ellipse(cos(a) * .92 * r, sin(a) * .92 * r - .03 * r, .2 * r, .11 * r, a + PI / 2 + .5, 0, TAU); c.fill(); c.stroke(); }
    c.strokeStyle = 'rgba(140,90,20,.6)'; c.lineWidth = .02 * r; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-.5 * r + i * .25 * r, -.95 * r); c.quadraticCurveTo(-.45 * r + i * .25 * r, -.85 * r, -.5 * r + i * .25 * r, -.76 * r); c.stroke(); } };
  const dMullet = (c, r) => { c.fillStyle = '#D9A23E'; c.strokeStyle = INK; c.lineWidth = .03 * r; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .7 * r, -.6 * r); c.quadraticCurveTo(s * 1.12 * r, -.1 * r, s * .98 * r, .3 * r); c.lineTo(s * .8 * r, .1 * r); c.closePath(); c.fill(); c.stroke(); } };
  const dBand = (c, r) => { stripeBand(['#F4F4F2'], '', '')(c, r); c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.strokeStyle = '#CE1124'; c.lineWidth = .04 * r; c.beginPath(); c.moveTo(-r, .8 * r); c.quadraticCurveTo(0, .7 * r, r, .8 * r); c.stroke(); c.strokeStyle = '#1D2A5A'; c.beginPath(); c.moveTo(-r, .86 * r); c.quadraticCurveTo(0, .76 * r, r, .86 * r); c.stroke(); c.restore(); };
  // --- Referee (Tunisia): black shirt band with a white collar, whistle on a cord, a moustache, a wrist watch
  const tnFlag = (c, r) => { c.fillStyle = '#E70013'; c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -.04 * r, .5 * r, 0, TAU); c.fill();
    c.fillStyle = '#E70013'; c.beginPath(); c.arc(-.04 * r, -.04 * r, .38 * r, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(.06 * r, -.04 * r, .31 * r, 0, TAU); c.fill();
    c.fillStyle = '#E70013'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5 + .3, rr = (i % 2 ? .1 : .24) * r; i ? c.lineTo(.1 * r + cos(a) * rr, -.04 * r + sin(a) * rr) : c.moveTo(.1 * r + cos(a) * rr, -.04 * r + sin(a) * rr); } c.closePath(); c.fill(); };
  const refBand = (c, r) => { stripeBand(['#16161B'], '', '', .76)(c, r); c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = '#F2F2F2'; c.beginPath(); c.moveTo(-.2 * r, .68 * r); c.lineTo(0, .84 * r); c.lineTo(.2 * r, .68 * r); c.lineTo(.12 * r, .67 * r); c.lineTo(0, .77 * r); c.lineTo(-.12 * r, .67 * r); c.closePath(); c.fill(); c.restore(); };
  const whistle = inMouth => (c, r) => { c.strokeStyle = '#D0D0D8'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.55 * r, .66 * r); c.quadraticCurveTo(0, inMouth ? .25 * r : .95 * r, .55 * r, .66 * r); c.stroke();
    const wy = inMouth ? .4 * r : .82 * r, wx = inMouth ? .05 * r : 0; c.fillStyle = '#C0C4CC'; c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.roundRect(wx - .12 * r, wy - .06 * r, .24 * r, .12 * r, .05 * r); c.fill(); c.stroke(); c.beginPath(); c.arc(wx + .08 * r, wy + .02 * r, .07 * r, 0, TAU); c.fill(); c.stroke(); };
  const fX = (c, r, b) => { if (b.faceX) { c.translate(b.faceX * r, 0); c.scale(1 - .25 * abs(b.faceX), 1); } };
  const mous = (c, r, b) => { c.save(); fX(c, r, b); mous0(c, r, b); c.restore(); };
  const mous0 = (c, r, b) => { const x0 = (b.look || [0, 0])[0] * .08 * r; c.fillStyle = '#141014'; c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(x0, .25 * r); c.quadraticCurveTo(x0 - .14 * r, .2 * r, x0 - .3 * r, .32 * r); c.quadraticCurveTo(x0 - .15 * r, .3 * r, x0, .3 * r); c.quadraticCurveTo(x0 + .15 * r, .3 * r, x0 + .3 * r, .32 * r); c.quadraticCurveTo(x0 + .14 * r, .2 * r, x0, .25 * r); c.fill(); };
  const watchHand = (side, hx, hy, a) => (c, r) => { GL(c, side * .82 * r, .22 * r, hx * r, hy * r, .32 * r, a, 'fist', { sleeve: '#16161B' });
    c.save(); c.translate(hx * r, hy * r); c.rotate(a); c.fillStyle = '#3A3A44'; c.fillRect(-.2 * r, .12 * r, .4 * r, .09 * r); c.fillStyle = '#E8E2C8'; c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); c.arc(0, .17 * r, .09 * r, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  const gum = k => (c, r, b) => { if (k <= 0) return; c.save(); fX(c, r, b); gum0(k, c, r, b); c.restore(); };
  const gum0 = (k, c, r, b) => { const x0 = (b.look || [0, 0])[0] * .08 * r, R =.05 * r + .26 * r * k; c.fillStyle = 'rgba(255,120,190,.88)'; c.strokeStyle = '#A4306C'; c.lineWidth = .02 * r; c.beginPath(); c.arc(x0 - .02 * r, .4 * r + R * .6, R, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x0 - .02 * r - R * .35, .4 * r + R * .25, R * .25, R * .12, -.6, 0, TAU); c.fill(); };

  // ---------- states per character ----------
  const runFeet = (t, f = 9, a = .35) => [[-.36 + a * sin(t * f), 1.2 - .12 * Math.max(0, sin(t * f))], [.36 - a * sin(t * f), 1.2 - .12 * Math.max(0, -sin(t * f))]];
  const airFeet = k => [[-.4 - .1 * k, 1.12 - .1 * k], [.3 + .1 * k, 1.05 - .15 * k]];
  const crouch = (T, t0, t1) => { const u = seg(T, t0, t1); return u > 0 && u < 1 ? sin(PI * u) : 0; };
  const breath = (t, s) => [1 + .018 * sin(t * 3.1 + s), 1 - .018 * sin(t * 3.1 + s)];
  const lookAt = (fx, fy, tx, ty, k = 1) => { const dx = tx - fx, dy = ty - fy, d = Math.hypot(dx, dy) || 1; return [cl(dx / d * 1.1 * k, -1, 1), cl(dy / d * 1.1 * k, -1, 1)]; };

  function stAR(T, bl) {
    const t = T, τ = tau(T), [bsx, bsy] = breath(t, 0), o = { id: 'AR', r: RA, t, flagDraw: arFlag, sock: '#74ACDF', shorts: '#141418', mid: [stripeBand(['#74ACDF', '#FFFFFF'], '10', '#141418')], props: [arHair], lid: blink(t, 1) };
    let [x, y] = AR0, air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND; const over = [], under = [];
    if (T < SB[1]) {   // S1 hook: looking up at the falling ball, estimating; the keeper bumps him at B(2)
      const nud = pulse(T - B(2), .05, .25); x += 8 * sin(t * 6.5) - 16 * nud; sx *= 1 - .07 * nud; sy *= 1 + .05 * nud;
      const cr = seg(T, SB[1] - .35, SB[1]); sx *= 1 + .08 * cr; sy *= 1 - .08 * cr;
      Object.assign(o, { mouth: 'hmP', brow: T > B(2) && T < B(3) ? 'angry' : 'worried', browK: .7, squint: T >= B(3) ? .55 : .1, look: T > B(2) && T < B(3) ? [1, -.3] : lookAt(x, y - 300, 600, 520) });
      over.push(hand(-1, -.62, .42, .4, 'fist'));   // hand at the chin: estimating
    } else if (T < SB[2]) {   // S2: dribbling in from the left, then running under the candle
      const d = seg(T, 1.7, MISS), run = seg(T, 2.9, SB[2]);
      [x, y] = P(lerp(.6, 1.6, d) + 2.8 * ease.io(run), lerp(3.6, 3.8, ease.io(run)));
      feet = runFeet(t, T < MISS ? 10 : 13, .32); air = 75 * sin(PI * seg(T, 3.35, 3.9)); if (air > 5) feet = airFeet(.6); sy *= 1 + .04 * abs(sin(t * 10)); rot = .08;
      const up = T > MISS;
      Object.assign(o, { mouth: up ? 'hmP' : 'smugP', happy: up ? 0 : 1, wide: up ? 1 : 0, brow: up ? 'up' : 'sly', look: up ? lookAt(x, y - 200, ballAt(T).x, ballAt(T).y) : [.6, .6] });
      over.push(hand(-1, -1.05, .3 - .1 * sin(t * 10), .5, 'fist'), hand(1, 1.05, .3 + .1 * sin(t * 10), -.5, 'fist'));
    } else {   // S3–S6
      air = jump(τ, 300);
      if (T < TAKE) { const c0 = crouch(T, SB[2], TAKE + .05); sx *= 1 + .12 * c0; sy *= 1 - .12 * c0; }
      const tk = pulse(τ - TAKE, .05, .2); sx *= 1 - .08 * tk; sy *= 1 + .1 * tk;
      if (air > 0) feet = airFeet(cl(air / 120));
      if (T < SB[3]) {
        const gl = T >= INS && T < 6.75;
        Object.assign(o, { mouth: T < INS ? 'hmP' : 'smugP', brow: T < INS ? 'angry' : 'sly', browK: .8, squint: gl ? .55 : .15, look: gl ? [-1, -.75] : lookAt(x, arC(air), ballAt(T).x, ballAt(T).y) });
        over.push(hand(-1, -1.0, -.2, .9, 'fist'), hand(1, 1.0, -.1, -.9, 'fist'));
      } else if (T < SB[4]) {   // S4: the left hand creeps from behind the head to the ball
        const k = seg(T, SB[3], TOUCH), w = .5 + .5 * k;
        Object.assign(o, { mouth: 'smugP', mouthK: 1 + .7 * k, brow: T < B(24) ? 'sly' : 'angry', browK: .7, squint: .4 + .3 * k, look: lookAt(x, arC(air), ballAt(T).x, ballAt(T).y, .9) });
        over.push(hand(-1, -1.02, .15, .9, 'fist'));
        o.handC = sneak(T);
        under.push(sneakHand(o.handC));
        o.hairBo = .2 * k;
      } else if (T < SB[5]) {   // S5: the strike, a laugh in the air, landing, celebrating
        const st = seg(T, HIT, HIT + .12), land = pulse(T - LAND, .04, .15);
        sx *= 1 + .14 * land; sy *= 1 - .12 * land;
        if (T < HIT + .45) { o.handC = sneak(T); under.push(sneakHand(o.handC)); }
        const cele = T > LAND + .1;
        if (cele) { const j = Math.max(0, sin((T - LAND - .1) * PI / .35)); air = 55 * j; x -= 40 * seg(T, LAND, SB[5]); feet = j > .1 ? airFeet(.5) : STAND; sx *= 1 - .05 * j; sy *= 1 + .05 * j;
          over.push(hand(-1, -1.0, -1.0 - .15 * sin(t * 12), .3, 'fist'), hand(1, 1.0, -1.0 - .15 * sin(t * 12 + 1), -.3, 'fist')); }
        else over.push(hand(-1, -1.05, .05, .9, 'fist'));
        Object.assign(o, { mouth: cele ? 'grinT' : 'laughP', happy: 1, brow: 'up', look: [.3, -.2] });
        o.hairBo = 1;
      } else {   // S6: palm up under the golden ray, then watching the keeper's punt
        x = AR0[0] - 40; const raise = ease.o(seg(T, SB[5] + .05, 13.0)) * (1 - ease.io(seg(T, 14.0, 14.4)));
        const ray = T > RAY0 && T < RAY1 + .1;
        Object.assign(o, { mouth: T < 13.95 ? 'smugP' : 'hmP', mouthK: 1.2, happy: ray ? 1 : 0, brow: T < 13.95 ? 'up' : 'worried', browK: .6, look: T < 13.95 ? [.3, -1] : T < PUNT ? [1, 0] : lookAt(x, 1300, ballAt(T).x, ballAt(T).y) });
        o.palm = [lerp(1.0, .95, raise), lerp(.3, -1.38, raise)];
        over.push(hand(1, o.palm[0], o.palm[1], lerp(-.5, -.25, raise), raise > .5 ? 'palmUp' : 'fist', { k: 1.1 }), hand(-1, -1.0, .4, .6, 'fist'));
        sy *= 1 + .03 * raise;
      }
    }
    o.under = under; o.over = over;
    return Object.assign(o, { x, y, air, sx, sy, rot, feet });
  }
  // the sneaky left hand: positions in AR-local r units (behind the head → above → at the ball → push)
  function sneak(T) {
    // fix1 (owner 09.12): a real touch — the fist closes at TOUCH and punches INTO the ball at HIT (overlap, no gap), then follows it up
    const k = [[SB[3], [.25, -.3]], [HAND0, [.3, -.45]], [8.4, [.36, -1.1]], [9.15, [.38, -1.3]], [TOUCH, [.40, -1.40], 'o'], [HIT, [.46, -1.57]], [HIT + .12, [.74, -1.86], 'o'], [HIT + .45, [.9, -1.3]]];
    const [hx, hy] = K(T, k), w = T > HAND0 && T < TOUCH ? .12 * sin(T * 26) : 0;
    return { hx, hy, a: .55 + w + (T > HIT ? .3 : 0), kind: T > TOUCH - .05 ? 'fist' : 'open' };
  }
  const sneakHand = h => (c, r) => { GL(c, .5 * r, .1 * r, h.hx * r, h.hy * r, .46 * r, h.a, h.kind, { sleeve: '#74ACDF', bend: .25 * r }); if (window.TL) TL.box(c, 'hand', (h.hx - .3) * r, (h.hy - .35) * r, (h.hx + .3) * r, (h.hy + .25) * r); };

  function stK(T) {
    const t = T, τ = tau(T), [bsx, bsy] = breath(t, 2), o = { id: 'EN_K', r: RK, t, flagDraw: enFlag, sock: '#5E6B55', shorts: '#141418', mid: [stripeBand(['#76866A'], '1', '#141418', .76)], props: [kCap], lid: blink(t, 2.3) };
    let [x, y] = K0, air = 0, sx = bsx, sy = bsy, rot = 0, feet = [[-.5, 1.18], [.5, 1.18]]; const over = [], inside = [];
    if (T < SB[1]) {
      const nud = pulse(T - B(2), .05, .25); rot = -.1 * nud; x -= 6 * nud;
      const cr = seg(T, SB[1] - .35, SB[1]); sx *= 1 + .07 * cr; sy *= 1 - .07 * cr;
      Object.assign(o, { mouth: T < B(3) ? 'flatP' : 'pressP', brow: 'angry', browK: .6, look: lookAt(x, kC(0), 600, 540) });
      over.push(kGlove(-1, -.95 - .08 * nud, -1.2, -.5, 'open'), kGlove(1, .15, -1.48, .1, 'open'));
    } else if (T < SB[2]) {
      const w = seg(T, MISS + .2, SB[2]); x = lerp(K0[0] + 60, K0[0], ease.io(w)); feet = w > 0 && w < 1 ? runFeet(t, 9, .25) : feet;
      const up = T > MISS;
      Object.assign(o, { mouth: up ? 'pressP' : 'flatP', brow: 'angry', browK: up ? .4 : .7, wide: up ? 1 : 0, look: up ? lookAt(x, kC(0), ballAt(T).x, ballAt(T).y) : [-1, .1] });
      const clap = up ? 0 : Math.max(0, sin(t * 9));
      over.push(up ? kGlove(-1, -.95, -1.15, -.5, 'open') : kGlove(-1, -1.05 + .25 * clap, .25, -.3, 'open'), up ? kGlove(1, .2, -1.45, .1, 'open') : kGlove(1, 1.05 - .25 * clap, .25, .3, 'open'));
    } else if (T < SB[4]) {
      air = jump(τ, 380);
      if (T < TAKE) { const c0 = crouch(T, SB[2], TAKE + .05); sx *= 1 + .1 * c0; sy *= 1 - .1 * c0; }
      const tk = pulse(τ - TAKE, .05, .2); sx *= 1 - .07 * tk; sy *= 1 + .09 * tk;
      if (air > 0) feet = airFeet(cl(air / 140));
      const s4 = T >= SB[3], k = seg(T, SB[3], HIT);
      Object.assign(o, { mouth: s4 || T < B(16) ? 'pressP' : 'flatP', brow: s4 && T > B(26) ? 'worried' : 'angry', browK: .8, wide: (T >= B(16) && !s4) || (s4 && T > B(24)) ? 1 : 0, look: lookAt(x, kC(air), ballAt(T).x, ballAt(T).y) });
      over.push(kGlove(-1, -.62 - .08 * k, -1.42, -.3, 'open'), kGlove(1, .35 - .08 * k, -1.52, -.05, 'open'));
      if (s4) inside.push(sweat(.62, -.55, k));
    } else if (T < SB[5]) {
      air = jump(τ, 380); if (air > 0) feet = airFeet(cl(air / 140));
      const land = pulse(T - LAND, .04, .15); sx *= 1 + .14 * land; sy *= 1 - .12 * land;
      const yell = T >= NET + .1;
      // fix1 (owner 09.12): after the goal — shock + fury: brows down, an outraged open shout (roarT, corners DOWN — not a smile),
      // the head turned to the referee (faceX, eyes up-left), the left glove points at AR's hand, the right fist shakes high — far from the ball in the net
      Object.assign(o, { mouth: T < 10.7 ? 'gaspP' : yell ? 'roarT' : 'pressP', brow: T < 10.7 ? 'up' : 'angry', browK: yell ? 1.3 : 1, wide: T < 10.7 || yell ? 1 : 0, faceX: yell ? -.42 * ease.o(seg(T, NET + .1, NET + .3)) : 0,
        look: T < 10.7 ? lookAt(x, kC(air), ballAt(T).x, ballAt(T).y) : yell ? [-1, -.45] : [-1, -.1], jit: yell ? [1.5 * sin(t * 60), 1.5 * cos(t * 55)] : [0, 0] });
      inside.push(anger(seg(T, 10.7, 11.4)));
      if (yell) { const sh = sin(t * 16), pt = .06 * sin(t * 11); over.push(kGlove(-1, -1.22, -1.05 + pt, -1.8, 'thumb', .48), kGlove(1, .9, -1.2 + .12 * sh, .2 * sh, 'fist', .44)); rot = -.08; }
      else if (T < 10.7) over.push(kGlove(-1, -1.0, -1.0, -.6, 'open'), kGlove(1, .3, -1.4, .2, 'open'));
      else over.push(kGlove(-1, -1.05, .3, -.3, 'fist'), kGlove(1, 1.05, .3, .3, 'fist'));
    } else {   // S6: yelling, picks up the ball, squeezes it, drops it, punts it to the sky
      [x, y] = KS6;
      const pick = seg(T, 13.1, 13.45), kick = seg(T, PUNT - .12, PUNT + .25);
      const bend = sin(PI * pick); rot = .25 * bend; sy *= 1 - .08 * bend;
      const yell = T < 13.1 || (T > PUNT - .1 && T < PUNT + .5);
      Object.assign(o, { mouth: yell ? 'roarT' : T < PUNT + .5 ? 'pressP' : 'flatP', brow: T < PUNT + .5 ? 'angry' : 'up', browK: 1, look: T < 13.1 ? [-1, -.2] : T < PUNT ? [1, .4] : lookAt(x, kC(0), ballAt(T).x, ballAt(T).y), jit: yell ? [1.5 * sin(t * 60), 1.5 * cos(t * 55)] : [0, 0] });
      inside.push(anger(1 - .6 * seg(T, PUNT + .3, END)));
      const hold = T > 13.3 && T < 13.95;
      if (T < 13.1) over.push(kGlove(-1, -1.15, -.25 + .1 * sin(t * 13), -1.0, 'thumb', .44), kGlove(1, 1.05, .3, .3, 'fist'));
      else if (T < 14.0) { const sh = hold ? .02 * sin(t * 50) : 0; over.push(kGlove(-1, -1.05, .3 + sh, -.3, 'fist'), kGlove(1, 1.25 + sh, .32 + .3 * bend, .15, 'palmUp', .46)); }
      else over.push(kGlove(-1, -1.1, -.4, -.7, 'open'), kGlove(1, 1.1, -.4 - .3 * kick, .7, 'open'));
      if (kick > 0 && kick < 1) { const s = sin(PI * kick); o.kickLeg = { i: 1 }; over.push(kickLegO('#5E6B55', [.28, .95], [1.1, .9 - .5 * s], [.75 + .45 * s, 1.15 - 1.0 * s])); rot -= .15 * s; }
    }
    o.over = over; o.inside = inside;
    return Object.assign(o, { x, y, air, sx, sy, rot, feet });
  }

  function stD(T) {
    const t = T, [bsx, bsy] = breath(t, 4), o = { id: 'EN_D', r: RD, t, flagDraw: enFlag, sock: '#F2F2F2', shorts: '#1D2A5A', mid: [dBand], props: [dHair], underPre: [dMullet], lid: blink(t, 3.7) };
    let [x, y] = P(3.4, -1.5), air = 0, sx = bsx, sy = bsy, rot = 0, feet = STAND, lie = 0; const over = [];
    const lying = (k, sit) => { lie = k; rot = -1.35 * k + .75 * sit * k; };
    if (T < SB[1]) {   // lying dizzy after the miskick, sits up at B(2)
      const sit = ease.io(seg(T, B(2), B(3) + .1)); lying(1, sit);
      Object.assign(o, { mouth: 'wavyP', dizzy: 1, brow: 'worried', look: [0, 0] });
      over.push(dizzyStars(t, 1), hand(-1, -.6, -.95, -.5, 'open', { k: .9 }));
    } else if (T < SB[2]) {
      if (T < MISS) { const d = seg(T, 1.7, MISS - .05); [x, y] = P(lerp(4.9, 3.9, ease.io(d)), 3.4); feet = runFeet(t, 11, .3); rot = -.08;
        Object.assign(o, { mouth: 'tightT', brow: 'angry', browK: 1, look: [-1, .5] }); over.push(hand(-1, -1.05, .3, .5, 'fist'), hand(1, 1.05, .2, -.5, 'fist')); }
      else {   // the clumsy candle: leg above the head, then falling on the back
        const k = seg(T, MISS - .05, MISS + .25), f = ease.i(seg(T, MISS + .25, MISS + .7)), d = seg(T, MISS + .25, 3.4);
        [x, y] = P(lerp(3.9, 3.4, ease.o(d)), lerp(3.4, -1.5, ease.o(d)));
        const s = sin(PI * Math.min(1, k * 1.2));
        if (T < MISS + .3) { o.kickLeg = { i: 0 }; o.over2 = kickLegO('#F2F2F2', [-.28, .95], [-1.25, .7 - .6 * s], [-.65 - .2 * s, .9 - 2.15 * s]); rot = .35 * s; }
        lying(f, 0); rot += .35 * s * (1 - f); if (f > .2) feet = [[-.5, 1.1], [.6, .4]];
        const fall = T > MISS + .3;
        Object.assign(o, { mouth: T < MISS + .55 ? 'ohP' : 'wavyP', wide: fall && T > MISS + .55 ? 0 : 1, dizzy: T > MISS + .75 ? 1 : 0, brow: 'worried', look: lookAt(x, y - 200, ballAt(T).x, ballAt(T).y) });
        over.push(hand(-1, -1.1, -.4 * s + .2, .7, 'open'), hand(1, 1.1, -.5 * s + .2, -.7, 'open'));
        if (T > MISS + .75) over.push(dizzyStars(t, seg(T, MISS + .75, MISS + 1)));
      }
    } else if (T < SB[5]) {
      const sit = ease.io(seg(T, B(14), B(15))), up = ease.io(seg(T, 10.2, 10.8)); lying(1 - up, sit);
      if (T < SB[3]) { const look = T > B(17); Object.assign(o, { mouth: look ? 'tightT' : 'wavyP', dizzy: look ? 0 : 1, brow: 'worried', browK: 1, look: look ? [.8, -1] : [0, 0] }); over.push(look ? hand(-1, -1.05, .3, .4, 'fist') : hand(-1, -.6, -.95, -.5, 'open', { k: .9 })); if (!look) over.push(dizzyStars(t, 1)); }
      else { const grab = T >= B(33);
        Object.assign(o, { mouth: grab ? (T < 12.5 ? 'wheeP' : 'tightT') : T < B(24) ? 'tightT' : 'wavyP', brow: 'worried', browK: 1.2, wide: grab ? 1 : 0, look: grab ? [0, -.3] : [.9, -.6], jit: grab ? [1.2 * sin(t * 58), 1.2 * cos(t * 61)] : [0, 0] });
        if (grab) { sy *= 1 + .04 * sin(t * 18); over.push(hand(-1, -.78, -.86, -.9, 'open', { k: 1.05 }), hand(1, .78, -.86, .9, 'open', { k: 1.05 })); }
        else over.push(hand(-1, -1.05, .35, .4, 'fist'), hand(1, 1.05, .35, -.4, 'fist')); }
    } else {   // S6: arguing with the referee nose to nose, then slumps
      [x, y] = P(3.2, 11.6); o.r = RD * dS(11.6);
      const arg = T < 13.6;
      Object.assign(o, { mouth: arg ? 'tightT' : 'wavyP', brow: arg ? 'angry' : 'worried', browK: 1, look: arg ? [-1, .1] : [.6, -.6], jit: arg ? [1.2 * sin(t * 50), 0] : [0, 0] });
      if (arg) { x -= 6 * Math.max(0, sin(t * 9)); over.push(hand(-1, -1.25, -.2 + .12 * sin(t * 11), -1.4, 'thumb'), hand(1, 1.05, .3, .3, 'fist')); }
      else { sy *= .96; rot = .08; over.push(hand(-1, -1.0, .55, .4, 'fist'), hand(1, 1.0, .55, -.4, 'fist')); }
    }
    o.over = [...(o.over2 ? [o.over2] : []), ...over];
    if (lie > 0 || rot) { o.lie = 1; air += o.r * (1 - cos(rot)) + .2 * o.r * (1 - lie); o.gx = x; x -= o.r * sin(rot); }
    return Object.assign(o, { x, y, air, sx, sy, rot, feet });
  }

  function stR(T) {
    const t = T, [bsx, bsy] = breath(t, 6), o = { id: 'REF', t, flagDraw: tnFlag, sock: '#16161B', shorts: '#16161B', mid: [refBand], props: [], lid: blink(t, 5.1) };
    let X = 1.4, Z = 13, sx = bsx, sy = bsy, rot = 0, feet = STAND, air = 0; const over = [], props = [whistle(false)];
    if (T < SB[1]) { X = lerp(1.0, 1.6, T / SB[1]); feet = runFeet(t, 10, .25);
      const w = T > B(3); Object.assign(o, { mouth: 'chewT', brow: w ? 'flat' : 'up', look: w ? [-.8, .8] : [1, -.4] });
      over.push(w ? watchHand(-1, -.95, -.05, .9) : hand(-1, -1.05, .35 + .1 * sin(t * 10), .5, 'fist'), hand(1, 1.05, .35 - .1 * sin(t * 10), -.5, 'fist')); }
    else if (T < SB[2]) { X = lerp(1.6, -.5, seg(T, SB[1], SB[2])); feet = runFeet(t, 10, .25);
      const up = T > MISS && T < 3.5, w = T >= 3.5; Object.assign(o, { mouth: 'chewT', brow: up ? 'up' : 'flat', wide: up ? 1 : 0, look: up ? [.6, -1] : w ? [-.8, .8] : [1, 0] });
      over.push(w ? watchHand(-1, -.95, -.05, .9) : hand(-1, -1.05, .35, .5, 'fist'), hand(1, 1.05, .35, -.5, 'fist')); }
    else if (T < SB[4]) {   // S3/S4: turned away, looking at his watch, chewing gum → bubble
      X = -.5; const bub = T >= B(16);
      Object.assign(o, { mouth: bub ? 'puffP' : 'chewT', faceX: -.7, brow: 'flat', squint: .4, look: [-1, .9] });
      over.push(watchHand(-1, -.98, .02, .95), hand(1, 1.05, .4, -.4, 'fist'));
      if (bub) props.push(gum(Math.min(1, seg(T, B(16), 6.75) * 1.05)));
    } else if (T < SB[5]) {   // S5: runs in, whistles, shrugs with a smirk, points to the centre
      const run = seg(T, HIT + .1, 11.3); X = lerp(-.5, 2.6, ease.io(run)); Z = lerp(13, 10.5, ease.io(run)); if (run > 0 && run < 1) feet = runFeet(t, 11, .25);
      const wh = T >= NET && T < B(33), sh = T >= B(33), pt = T >= B(35);
      Object.assign(o, { mouth: wh ? 'puffP' : sh ? 'smileT' : 'chewT', mouthK: .8, brow: sh ? 'sly' : 'flat', squint: sh ? .5 : .1, wide: !wh && !sh && T > HIT + .3 ? 1 : 0, look: sh ? [.5, -.2] : [1, -.4] });
      if (wh) { props.length = 0; props.push(whistle(true)); }
      const shr = sh ? ease.o(seg(T, B(33), B(33) + .2)) : 0; sy *= 1 + .05 * shr;
      if (pt) over.push(hand(-1, -1.35, -.05, -1.55, 'thumb', { k: 1.05 }), hand(1, 1.15, -.15, .3, 'palmUp'));
      else if (sh) over.push(hand(-1, -1.15, -.2 * shr, -.3, 'palmUp'), hand(1, 1.15, -.2 * shr, .3, 'palmUp'));
      else over.push(hand(-1, -1.05, .35 + .1 * sin(t * 11), .5, 'fist'), hand(1, 1.05, .35 - .1 * sin(t * 11), -.5, 'fist'));
    } else {   // S6: shrugs at the defender, then walks away pointing to the centre, chewing
      const away = seg(T, 13.3, END); X = lerp(1.2, .5, away); Z = 12; if (away > 0) feet = runFeet(t, 7, .18);
      const sh = T < 13.3; Object.assign(o, { mouth: sh ? 'smileT' : 'chewT', mouthK: .8, brow: sh ? 'sly' : 'flat', squint: sh ? .5 : .2, look: sh ? [1, -.1] : [-1, -.2] });
      if (sh) { const s = .3 + .1 * sin(t * 6); sy *= 1.04; over.push(hand(-1, -1.15, -s, -.3, 'palmUp'), hand(1, 1.15, -s, .3, 'palmUp')); }
      else over.push(hand(-1, -1.35, -.05, -1.55, 'thumb', { k: 1.05 }), hand(1, 1.05, .35, -.4, 'fist'));
    }
    const [x, y] = P(X, Z);
    o.props = props; o.over = over; o.over.push(mous);
    return Object.assign(o, { x, y, air, sx, sy, rot, feet, r: RR * dS(Z), Z });
  }

  // ---------- the ball ----------
  const G1 = 2 * (1440 - 548) / ((3.95 - MISS) ** 2), G2 = 2 * (HITP[1] - 548) / ((tauHIT - 3.95) ** 2);
  const TA = END + .1, YE = -520, G3 = 2 * (1335 - YE) / ((TA - PUNT) ** 2);
  function ballAt(T) {
    let x, y, rot = T * 2.2, layer = 'front';
    if (T < SB[1]) { x = 600; y = 552 + .5 * 190 * (T + .02) ** 2; rot = T * 1.1; }
    else if (T < MISS) { const ax = P(lerp(.6, 1.6, seg(T, 1.7, MISS)), 3.6)[0]; x = ax + 1.12 * RA + 18 * sin(T * 10); y = 1440 - 26 * abs(sin(T * 10)); rot = T * 9; }
    else if (T < 3.95) { const u = seg(T, MISS, 3.95); x = lerp(344, 600, ease.i(u)); y = 548 + .5 * G1 * (3.95 - T) ** 2; rot = T * 6; }
    else if (T < HIT) { const τ = tau(T); x = 600 + 12 * seg(τ, 3.95, tauHIT); y = 548 + .5 * G2 * (τ - 3.95) ** 2; rot = 3.95 * 6 + (τ - 3.95) * 4; if (T > TOUCH - .15) layer = 'mid'; }
    else if (T < NET) { const s = seg(T, HIT, NET), u = 1 - Math.pow(1 - s, 1.5), A = HITP, C = [614, 667], D = NETP;
      x = (1 - u) ** 2 * A[0] + 2 * u * (1 - u) * C[0] + u * u * D[0]; y = (1 - u) ** 2 * A[1] + 2 * u * (1 - u) * C[1] + u * u * D[1]; rot = 3.95 * 6 + 2.1 * 4 + s * 9;
      // fix3: past the goal line (centre) the ball goes under the goal's front layers + the net over it
      layer = x >= LINEX ? 'goal' : T < HIT + .1 ? 'mid' : 'front'; }
    else if (T < SB[5]) {   // fix1: the ball STAYS in the net (behind the line), pushing the back net, sliding down it
      const n = netHold(T); [x, y] = P(n.X, NZ, n.Y); rot = 30 + (T - NET) * 3; layer = 'goal'; }
    else if (T < 13.1) { x = REST[0]; y = REST[1]; rot = 33; }
    else if (T < 13.95) { const k = stK(T), r = k.r, cx = k.x, cy = k.y - .2 * r - k.air - r, hp = [cx + 1.25 * r, cy + .05 * r], u = ease.io(seg(T, 13.1, 13.45));
      x = lerp(REST[0], hp[0], u); y = lerp(REST[1], hp[1], u) + (T > 13.45 ? 2.5 * sin(T * 50) : 0); rot = 40 + 2 * sin(T * 30) * u; }
    else if (T < PUNT) { const k = stK(13.94), r = k.r, cy = k.y - .2 * r - k.air - r, u = ease.i(seg(T, 13.95, PUNT)); x = lerp(k.x + 1.25 * r, 930, u); y = lerp(cy + .05 * r, 1335, u); rot = 40; }
    else { const u = seg(T, PUNT, END); x = lerp(930, 600, ease.o(u)); y = YE + .5 * G3 * (TA - T) ** 2; rot = 40 + (T - PUNT) * 14; }
    return { x, y, r: RB, rot, layer };
  }

  // ---------- camera ----------
  const CAM = [
    [0, [560, 1030, 1.2]], [SB[1] - .001, [575, 1050, 1.25]],
    [SB[1], [480, 1170, 1.0]], [MISS, [520, 1150, 1.12]], [3.95, [590, 900, 1.13]], [SB[2] - .001, [600, 880, 1.14]],
    [SB[2], [640, 1110, 1.25]], [TAKE, [640, 1110, 1.25]], [5.6, [640, 1010, 1.3]], [SB[3] - .001, [630, 1000, 1.33]],
    [SB[3], [600, 1060, 1.5]], [SB[3] + .25, [600, 1060, 1.6], 'o'], [TOUCH, [600, 1040, 1.78]], [HIT, [600, 1040, 1.8]],
    [HIT + .05, [600, 1040, 1.8]], [HIT + .43, [600, 1000, 1.12], 'o'], [NET, [615, 1000, 1.12]], [NET + .35, [630, 1000, 1.10], 'o'], [SB[5] - .001, [630, 1000, 1.10]],   // fix3: a bit wider — the ball sits deeper
    [SB[5], [570, 1220, 1.45]], [PULL6, [570, 1210, 1.5]], [PULL6 + .3, [650, 1150, 1.12], 'o'], [PUNT, [650, 1150, 1.12]]];
  function camAt(T) {
    let [cx, cy, z] = K(T, CAM);
    if (T > PUNT) { const b = ballAt(T), u = ease.io(seg(T, PUNT, 15.3)); z = lerp(1.12, 1.2, u); cy = Math.min(lerp(1150, b.y + (960 - 386) / z, u), b.y + (960 - 330) / z); cx = lerp(650, 580, u);
    }
    // punch on the strike, shake at the strike and at the net
    z *= 1 + .08 * pulse(T - HIT, .03, .12);
    let sx = 0, sy = 0; for (const [t0, a, d] of [[HIT, 16, .3], [NET, 10, .3], [PUNT, 6, .2]]) { const u = T - t0; if (u > 0 && u < d) { const k = a * (1 - u / d); sx += k * sin(u * 90); sy += k * cos(u * 77); } }
    return { cx: cx + sx / z, cy: cy + sy / z, z: Math.max(1, z) };
  }

  // ---------- effects ----------
  function rewind(c, T, ks) {   // VHS rewind into the backstory (S2 start)
    const u = seg(T, SB[1], SB[1] + .26); if (u <= 0 || u >= 1) return;
    const a = sin(PI * u);
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    c.fillStyle = `rgba(20,10,40,${.25 * a})`; c.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 14; i++) { const y = ((hash(i * 3.7) * 1920 + T * 2600 * (1 + hash(i))) % 1920), h = 6 + 30 * hash(i * 9.1); c.fillStyle = `rgba(255,255,255,${(.18 + .3 * hash(i * 1.3)) * a})`; c.fillRect(0, y, 1080, h); }
    c.globalAlpha = a; c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = 6;
    for (const dx of [0, 70]) { c.beginPath(); c.moveTo(150 + dx, 150); c.lineTo(80 + dx, 195); c.lineTo(150 + dx, 240); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  }
  function flash(c, T, ks) { const a = .3 * pulse(T - HIT, .02, .09) + .45 * pulse(T - NET, .02, .1); if (a < .01) return; c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,250,225,${a})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
  function confetti(c, T, ks) { const u = T - NET; if (u < 0 || u > 2.2) return;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    const cols = ['#75AADB', '#FFFFFF', '#F6B40E', '#75AADB', '#FFFFFF'];
    for (let i = 0; i < 110; i++) { const x = hash(i * 3.1) * 1180 - 50 + 40 * sin(u * 3 + i), y = -60 + hash(i * 5.3) * 500 + u * (420 + 260 * hash(i)), a = u * (5 + 4 * hash(i)) + i;
      c.save(); c.translate(x, y); c.rotate(a); c.scale(1, cos(u * 7 + i)); c.globalAlpha = cl(2.2 - u); c.fillStyle = cols[i % 5]; c.fillRect(-9, -5, 18, 10); c.restore(); }
    c.restore(); }
  function goldenRay(c, T, palmW) {   // in world coords onto the palm
    const a = seg(T, RAY0, RAY0 + .15) * (1 - seg(T, RAY1 - .2, RAY1 + .15)); if (a <= 0 || !palmW) return;
    const [px, py] = palmW;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(px, py - 1400, px, py); g.addColorStop(0, `rgba(255,215,90,${.0})`); g.addColorStop(.3, `rgba(255,220,110,${.35 * a})`); g.addColorStop(1, `rgba(255,240,170,${.75 * a})`);
    c.fillStyle = g; const w0 = 140, w1 = 46; c.beginPath(); c.moveTo(px - w0, py - 1400); c.lineTo(px + w0, py - 1400); c.lineTo(px + w1, py); c.lineTo(px - w1, py); c.closePath(); c.fill();
    for (let i = 0; i < 5; i++) { const s = i / 4 - .5; c.strokeStyle = `rgba(255,250,210,${.35 * a})`; c.lineWidth = 6; c.beginPath(); c.moveTo(px + s * 220, py - 1400); c.lineTo(px + s * 60, py); c.stroke(); }
    const R = 120 + 18 * sin(T * 9), hg = c.createRadialGradient(px, py, 0, px, py, R); hg.addColorStop(0, `rgba(255,250,220,${.95 * a})`); hg.addColorStop(.4, `rgba(255,220,120,${.5 * a})`); hg.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = hg; c.fillRect(px - R, py - R, 2 * R, 2 * R);
    c.restore();
    c.save(); c.globalAlpha = a; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + T * 2.5, d = 70 + 40 * ((T * 1.5 + i * .37) % 1); const x = px + cos(an) * d, y = py - 30 + sin(an) * d * .6; c.fillStyle = '#FFF6C8'; c.beginPath(); for (let k = 0; k < 8; k++) { const aa = k * PI / 4, rr = k % 2 ? 3 : 11; c.lineTo(x + cos(aa) * rr, y + sin(aa) * rr); } c.closePath(); c.fill(); } c.restore();
    if (window.TL) TL.box(c, 'ray', px - 60, py - 420, px + 60, py + 20);
  }

  function punchBurst(c, T, bl) {   // fix1: a comic impact star where the fist hits the ball (HIT−.04 … HIT+.16)
    const u = seg(T, HIT - .04, HIT + .16); if (u <= 0 || u >= 1) return;
    const b = ballAt(HIT), px = b.x - .35 * RB, py = b.y + .45 * RB, a = Math.min(1, 2.5 * sin(PI * u)), R = 120 + 70 * u;
    c.save(); c.globalAlpha = a; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const an = PI * .35 + i / 9 * TAU, r0 = R * .62, r1 = R * (1 + .25 * (i % 2));
      c.strokeStyle = INK; c.lineWidth = 11; c.beginPath(); c.moveTo(px + cos(an) * r0, py + sin(an) * r0); c.lineTo(px + cos(an) * r1, py + sin(an) * r1); c.stroke();
      c.strokeStyle = '#FFF3B0'; c.lineWidth = 6; c.stroke(); }
    c.restore();
  }

  // ---------- the frame ----------
  function charOrder(list) { return list.sort((a, b) => (b.Z ?? 0) - (a.Z ?? 0)); }
  function world(c, T, opt = {}) {
    sky(c, T);
    const cheer = T > NET ? Math.min(1, (T - NET) / .15) * (1 - .7 * seg(T, 13.5, END)) : 0;
    stands(c, T, { cheer, sad: cheer });
    board(c, T);
    hoardings(c, T); pitch(c, T);
    const R = stR(T), D = stD(T), A = stAR(T), Kp = stK(T), bl = ballAt(T);
    // depth order: referee (far) → defender (far in S6) → goal back → ball in the goal → goal front → keeper → AR → defender (near) → ball
    const far = [R]; if (T >= SB[5]) far.push(Object.assign(D, { Z: 11.6 }));
    for (const ch of charOrder(far)) person(c, ch);
    goalBack(c, T);
    const drawBall = () => { shadow(c, bl.x, groundY(bl), bl.r * 1.2, .45 * cl(1 - (groundY(bl) - bl.y - bl.r) / 600)); fball(c, bl.x, bl.y, bl.r, bl.rot); };
    if (bl.layer === 'goal') { drawBall(); if (bl.x >= LINEX) netOver(c, T, bl); }
    goalFront(c);
    person(c, Kp);
    if (T < SB[5]) person(c, D);
    punchBurst(c, T, bl);   // behind the ball and the fist
    if (bl.layer === 'mid') drawBall();   // fix1: around the strike the ball goes under AR's layers → his fist is drawn ON the ball (contact)
    person(c, A);
    if (A.palm && T >= SB[5]) { const r = A.r, cxA = A.x, cyA = A.y - .2 * r - A.air - r; goldenRay(c, T, [cxA + A.palm[0] * r * A.sx, cyA + (A.palm[1] - .15) * r * A.sy]); }
    if (bl.layer !== 'goal' && bl.layer !== 'mid') drawBall();
    return { R, A, Kp, D, bl };
  }
  const groundY = bl => bl.layer === 'goal' ? 1645 - 46 * NZ : bl.x < 700 && bl.y < 1300 ? 1460 : Math.max(bl.y + bl.r, 1440);
  function inset(c, T, ks, R) {   // S3: the referee close-up in a round inset — he is turned away, watching his watch
    const a = ease.back(seg(T, INS - .05, INS + .15)) * (1 - ease.i(seg(T, 6.85, SB[3] - .01))); if (a <= 0) return;
    const cx = 255, cy = 440, rad = 178 * a;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(cx + 8, cy + 10, rad + 12, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.clip();
    const s = 1.75 * a, rr = R.r, rcx = R.x, rcy = R.y - .2 * rr - rr;
    c.translate(cx, cy); c.scale(s, s); c.translate(-rcx, -rcy + 10);
    const tl = window.TL; window.TL = null;   // the inset repeats the world: not recorded twice (board box, the referee's face)
    try { sky(c, T); stands(c, T, {}); board(c, T); hoardings(c, T); pitch(c, T); person(c, R); } finally { window.TL = tl; }
    c.restore();
    c.lineWidth = 12; c.strokeStyle = '#F6C445'; c.beginPath(); c.arc(cx, cy, rad, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = INK; c.beginPath(); c.arc(cx, cy, rad + 7, 0, TAU); c.stroke();
    if (window.TL) TL.box(c, 'inset', cx - rad, cy - rad, cx + rad, cy + rad);
    c.restore();
  }
  function glanceLine(c, T, ks, A, cam) {   // a dotted look-line from AR's eyes to the inset
    const a = seg(T, INS + .1, INS + .3) * (1 - seg(T, 6.3, 6.6)); if (a <= 0) return;
    const r = A.r, ax = (A.x - cam.cx) * cam.z + 540, ay = (A.y - .2 * r - A.air - r - .15 * r - cam.cy) * cam.z + 960;
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.globalAlpha = .85 * a; c.strokeStyle = '#FFFFFF'; c.lineWidth = 7; c.setLineDash([4, 18]); c.lineCap = 'round';
    const tx = 255 + 120, ty = 440 + 140, u = seg(T, INS + .1, INS + .45);
    c.beginPath(); c.moveTo(ax - 30, ay - 40); c.quadraticCurveTo((ax + tx) / 2 - 40, (ay + ty) / 2 - 80, lerp(ax - 30, tx, u), lerp(ay - 40, ty, u)); c.stroke(); c.restore();
  }

  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6));
    const cam = camAt(T);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#88C4EE'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    if (window.TL) TL.cam(cam.z);
    c.save(); c.translate(540, 960); c.scale(cam.z, cam.z); c.translate(-cam.cx, -cam.cy);
    const W = world(c, T);
    c.restore();
    inset(c, T, ks, W.R);
    glanceLine(c, T, ks, W.A, cam);
    confetti(c, T, ks); flash(c, T, ks); rewind(c, T, ks);
    // soft vignette
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); const g = c.createRadialGradient(540, 960, 700, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,20,40,.28)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
  }

  const SPEECH = [{ who: 'EN_D', start: MISS - .1, end: MISS + .6 }, { who: 'AR', start: HIT, end: LAND + .1 }, { who: 'EN_K', start: HIT, end: 10.75 },
    { who: 'AR', start: LAND + .1, end: SB[5] }, { who: 'EN_K', start: NET + .05, end: 13.15 }, { who: 'EN_D', start: B(33) - .05, end: 12.55 }, { who: 'EN_K', start: PUNT - .15, end: PUNT + .55 }];
  const tlMeta = () => ({ end: END, cuts: SB.slice(1, -1), firstEvent: .05, title: { present: false, required: false }, speech: SPEECH,
    actions: [{ start: 0, end: SB[1], name: 'ball_falls_hook' }, { start: 1.7, end: MISS, name: 'dribble' }, { start: MISS, end: 3.95, name: 'candle' }, { start: SB[2], end: 5.6, name: 'jump' },
      { start: INS, end: 6.85, name: 'referee_inset' }, { start: HAND0, end: TOUCH, name: 'hand_sneaks' }, { start: HIT, end: NET, name: 'ball_to_net' }, { start: NET, end: SB[5], name: 'reactions' },
      { start: RAY0, end: RAY1, name: 'golden_ray' }, { start: PUNT, end: END, name: 'punt_to_sky' }],
    effects: [{ start: SB[1], end: SB[1] + .26, name: 'rewind' }, { start: HIT, end: HIT + .43, name: 'strike_pullout' }, { start: NET, end: NET + .3, name: 'net_shake' }, { start: PULL6, end: PULL6 + .3, name: 'pullout' }, { start: SB[3], end: SB[3] + .25, name: 'step_in' }] });
  return { draw, END, B, SB, tlMeta, tau, ballAt, camAt, stAR, stK, stD, stR };
})();
