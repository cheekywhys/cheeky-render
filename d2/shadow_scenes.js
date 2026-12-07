// d2/shadow_scenes.js — shadow_1 «Тень» (STORYBOARD_shadow_1.md). One place: a shadow theatre seen from the stalls — red velvet
// curtains, a wooden stage, a big white screen, warm spotlights. World = 1080×1920 frame at camera (s 1, fx 540, fy 960); the wing
// behind the LEFT curtain continues to x −900 (Mexico + the chihuahua at a big spotlight). Every shadow is cast honestly: a lamp → the
// thing in a hand → the screen (S = L + (O − L)·m). Shapes morph point by point (all silhouettes resampled to the same N).
// SHD.draw(c, T, ks) draws the frame at T seconds (ks = output width / 1080). Music grid: tasks/shadow_1_music/beats.json (97.5 BPM).
window.SHD = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, exp = Math.exp, abs = Math.abs;
  const BT = 60 / 97.5, b = k => k * BT;                       // beat k of the video (video 0 = track 0:16 = a beat)
  const CUTB = [0, 3, 7, 11, 15, 20, 25], END = b(25);         // scenes: hook, Egypt, France, Britain, reveal, final
  const SC = CUTB.slice(0, 6).map((k, i) => ({ k: i, t0: b(k), t1: b(CUTB[i + 1]) }));
  const sceneAt = T => SC.find(s => T < s.t1) || SC[5];
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const GL = FUF.glove;
  const pulse = (u, a = .04, d = .12) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const mix = (a, b2, k) => a.map((v, i) => v + (b2[i] - v) * k);
  const blink = (t, seed) => { const p = (t + seed * 1.37) % 3.3; return p < .14 ? sin(p / .14 * PI) : 0; };

  // ---------- geometry of the place ----------
  const SCR = { x0: 150, x1: 930, y0: 190, y1: 1215 };        // the white screen
  const FLOOR = 1215, WING = -900;
  const HUD = { E: [292, 1640], F: [545, 1660], B: [795, 1640] }, R = 165;   // huddle spots (base point = bottom of the ball)
  const LAMP = { E: [262, 1790], F: [395, 1795], B: [845, 1790] };          // floor spotlights (base) — inside the hero close-ups, clear of the curtains
  const MXP = [-300, 1660], MLB = [-160, 1705], MLS = 1.6, MLA = -.75, MLAMP = [-160 + cos(-.75) * 40 * 1.6, 1705 - 48 * 1.6 + sin(-.75) * 40 * 1.6];              // Mexico and its big spotlight (lens centre) in the wing

  // ---------- silhouettes: authored polygons → Chaikin smoothing → resampled to N points ----------
  const N = 200;
  const chaikin = (P, it = 2) => { for (let k = 0; k < it; k++) { const Q = []; for (let i = 0; i < P.length; i++) { const a = P[i], c2 = P[(i + 1) % P.length]; Q.push([.8 * a[0] + .2 * c2[0], .8 * a[1] + .2 * c2[1]], [.2 * a[0] + .8 * c2[0], .2 * a[1] + .8 * c2[1]]); } P = Q; } return P; };
  function resample(P, n = N) {
    const L = [0]; for (let i = 1; i <= P.length; i++) L.push(L[i - 1] + Math.hypot(P[i % P.length][0] - P[i - 1][0], P[i % P.length][1] - P[i - 1][1]));
    const tot = L[P.length], out = []; let j = 0;
    for (let k = 0; k < n; k++) { const d = k / n * tot; while (L[j + 1] < d) j++; const q = (d - L[j]) / (L[j + 1] - L[j] || 1), a = P[j], c2 = P[(j + 1) % P.length]; out.push([lerp(a[0], c2[0], q), lerp(a[1], c2[1], q)]); }
    return out;
  }
  const shape = (P, it = 2) => resample(chaikin(P, it));
  // wolf = the chihuahua head in profile, blown up by the lamp: giant ears, long snout, jaw opens by J (0..1)
  function wolfPts(J) {
    const cx = 28, cy = 10, a = J * .62, rotP = ([x, y]) => { const dx = x - cx, dy = y - cy; return [cx + dx * cos(a) - dy * sin(a), cy + dx * sin(a) + dy * cos(a)]; };
    const top = [[-62, 170], [-64, 96], [-84, 80], [-64, 66], [-82, 46], [-58, 36], [-74, 14], [-50, 4], [-58, -16], [-44, -30],
      [-48, -40], [-60, -96], [-62, -132], [-48, -122], [-30, -92], [-12, -58], [-4, -60], [-2, -112], [8, -146], [18, -106], [30, -48],
      [42, -38], [52, -33], [66, -24], [80, -18], [89, -11], [90, -2], [83, 1], [79, 14], [74, 2], [66, 3], [62, 13], [58, 4], [46, 6], [36, 9], [cx, cy]];
    const jaw = [[40, 14], [50, 12], [54, 3], [58, 14], [68, 12], [72, 3], [76, 14], [81, 17], [79, 27], [62, 31], [44, 33]].map(rotP);
    const throat = [[30, 42], [38, 54], [24, 60], [32, 74], [16, 82], [24, 98], [10, 104], [18, 170]];
    return resample(chaikin([...top, ...jaw, ...throat], 1));
  }
  const WOLF_EYE = [47, -24];
  const CAT = shape([[-34, 0], [-36, -22], [-28, -44], [-12, -58], [4, -66], [8, -76], [10, -100], [14, -100], [22, -81], [30, -81], [38, -102], [42, -101], [44, -80],
    [50, -70], [56, -62], [50, -56], [42, -52], [34, -46], [32, -28], [34, -8], [38, 0], [-20, 0], [-44, 0], [-60, -8], [-66, -22], [-60, -34], [-56, -22], [-50, -10], [-38, -6]]);
  // the small shadow = the chihuahua itself (faces +x, feet on y 0): round apple head, ENORMOUS upright ears, a short snout,
  // a tiny body on thin legs, a curl of a tail over the back (≈150 units long, ≈165 tall)
  const CHI_SIL = resample(chaikin([[-34, 2], [-36, -10], [-40, -26], [-42, -44], [-40, -56], [-48, -66], [-56, -82], [-50, -98], [-36, -102], [-28, -92], [-36, -88],
    [-42, -80], [-36, -66], [-26, -60], [-4, -60], [14, -64], [24, -78], [24, -96], [26, -114], [8, -150], [2, -172], [22, -160], [40, -130], [52, -126],
    [62, -132], [84, -158], [100, -170], [96, -146], [80, -112], [82, -100], [92, -94], [100, -88], [100, -80], [90, -76], [80, -74], [70, -70], [60, -64],
    [56, -52], [50, -40], [50, -20], [50, -6], [58, -2], [58, 2], [38, 2], [40, -8], [40, -24], [38, -34], [20, -36], [-4, -38], [-16, -34], [-16, -20],
    [-14, -6], [-8, -2], [-8, 2]], 1));
  const CHI_EYE = [66, -100];
  // Sphinx in profile (faces +x): flat-topped nemes with a wide back flap flaring down to the shoulders, a false beard, paws forward
  const SPHINX = shape([[-92, 0], [-96, -12], [-88, -28], [-70, -34], [-54, -38], [-50, -42], [-66, -50], [-60, -62], [-48, -86], [-36, -110], [-28, -130], [-24, -138], [4, -140], [32, -139],
    [36, -130], [37, -118], [44, -114], [52, -106], [60, -97], [62, -92], [54, -91], [57, -86], [51, -83], [54, -79], [49, -75], [52, -70], [58, -54], [57, -48], [50, -48], [44, -62],
    [40, -62], [39, -48], [37, -40], [40, -28], [46, -14], [80, -12], [90, -6], [90, 0], [-20, 0]]);
  // nemes stripes on the shadow: light slits across the headcloth (local coords, before mirroring)
  const NEMES_SLITS = (() => { const back = [[-26, -136], [-28, -130], [-36, -110], [-48, -86], [-60, -62], [-62, -54]], bx = y => { for (let i = 1; i < back.length; i++) if (y <= back[i][1] && y >= back[i - 1][1]) { const q = (y - back[i - 1][1]) / (back[i][1] - back[i - 1][1]); return lerp(back[i - 1][0], back[i][0], q); } return -50; };
    // light gaps cut through the shadow (the screen shows through): stripes of the cap + back flap, the edge of the lappet that falls from
    // behind the ear onto the shoulder, short stripes on the lappet itself, the brow band edge in front
    const out = []; for (let y = -126; y <= -60; y += 9.5) out.push([[bx(y) + 7, y], [10, y + 2]]);
    out.push([[16, -118], [12, -96], [12, -72], [18, -52], [30, -44], [40, -44]]);            // lappet edge: behind the ear → down → onto the shoulder
    for (let y = -104; y <= -56; y += 9.5) out.push([[19, y], [y < -64 ? 30 : 34, y + 1.5]]);  // lappet stripes
    out.push([[28, -134], [32, -118]]);                                                       // brow band edge
    return out; })();
  const BAG = shape([[-11, 20], [-12, -40], [-11, -100], [-9, -160], [-4, -178], [4, -178], [9, -160], [11, -100], [12, -40], [11, 20], [6, 28], [-6, 28]], 1);
  // knight's sword: long blade (≈210) ≥ 3× the hilt (grip + pommel ≈ 62), a short cross-guard, a round pommel
  const SWORD = shape([[-8, -8], [-8, -150], [-7, -196], [0, -222], [7, -196], [8, -150], [8, -8], [24, -10], [27, -4], [24, 2], [5, 2], [5, 44], [9, 47], [11, 54],
    [8, 61], [0, 64], [-8, 61], [-11, 54], [-9, 47], [-5, 44], [-5, 2], [-24, 2], [-27, -4], [-24, -10]], 1);
  const CORGI = shape([[-50, 0], [-52, -16], [-56, -30], [-50, -44], [-10, -46], [20, -48], [24, -62], [26, -86], [30, -86], [36, -68], [42, -70], [50, -92], [54, -90], [56, -66],
    [62, -56], [72, -50], [74, -44], [64, -40], [52, -38], [44, -30], [40, -16], [42, 0], [34, 0], [32, -14], [-30, -14], [-34, 0]]);
  // a lion rearing up (sitting tall), huge mane, a crown, roaring
  const LION = shape([[-70, 0], [-96, -6], [-118, -30], [-110, -38], [-92, -20], [-76, -18], [-80, -40], [-74, -64], [-58, -84], [-44, -98], [-62, -112], [-46, -124], [-60, -142],
    [-38, -150], [-42, -170], [-18, -174], [-12, -180], [-16, -214], [0, -192], [10, -224], [20, -194], [36, -214], [32, -182], [48, -176], [46, -162], [60, -158], [66, -148],
    [84, -142], [92, -134], [86, -126], [76, -124], [66, -120], [88, -110], [86, -98], [66, -100], [56, -92], [64, -80], [48, -74], [56, -60], [40, -54], [42, -30], [50, -8], [60, 0], [-10, 0]]);
  const LION_EYE = [58, -148];

  // a silhouette on the screen: dark violet with a coloured glow around the edge (glow drawn first with 'lighter', body on top)
  function sil(c, pts, x, y, k, rot, glow, alpha = 1, sx = 1) {
    if (alpha <= 0 || k <= 0) return;
    const P = new Path2D(); pts.forEach(([px, py], i) => { const X = px * sx, Y = py, xx = x + k * (X * cos(rot) - Y * sin(rot)), yy = y + k * (X * sin(rot) + Y * cos(rot)); i ? P.lineTo(xx, yy) : P.moveTo(xx, yy); }); P.closePath();
    c.save(); c.globalAlpha *= alpha; c.lineJoin = 'round';
    c.globalCompositeOperation = 'lighter';
    for (const [w, a] of [[46, .07], [30, .12], [16, .22], [7, .45]]) { c.strokeStyle = glow.replace('A', a); c.lineWidth = w; c.stroke(P); }
    c.globalCompositeOperation = 'source-over';
    const g = c.createLinearGradient(x, y - 300, x, y + 300); g.addColorStop(0, '#3A1858'); g.addColorStop(1, '#22103A'); c.fillStyle = g; c.fill(P);
    c.strokeStyle = 'rgba(20,6,34,.9)'; c.lineWidth = 3; c.stroke(P);
    c.restore(); return P;
  }
  const at = (x, y, k, rot, [px, py], sx = 1) => [x + k * (px * sx * cos(rot) - py * sin(rot)), y + k * (px * sx * sin(rot) + py * cos(rot))];
  function glowEye(c, x, y, s, col, a) {   // a glowing slit (wolf / lion eyes on the shadow)
    if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a;
    const g = c.createRadialGradient(x, y, 0, x, y, s * 3); g.addColorStop(0, col.replace('A', .8)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
    c.globalCompositeOperation = 'source-over'; c.fillStyle = '#FFE9D0'; c.beginPath(); c.moveTo(x - s, y + s * .15); c.quadraticCurveTo(x, y - s * .55, x + s * 1.1, y - s * .2); c.quadraticCurveTo(x, y + s * .35, x - s, y + s * .15); c.fill();
    c.fillStyle = col.replace('A', 1); c.beginPath(); c.ellipse(x + s * .1, y - s * .05, s * .55, s * .14, -.15, 0, TAU); c.fill(); c.restore();
  }

  // ---------- the theatre ----------
  function wing(c, t) {   // backstage behind the left curtain: dark brick, ropes with sandbags, crates, a ladder
    c.fillStyle = '#1A0E16'; c.fillRect(WING - 300, 0, -WING + 300, FLOOR);
    c.save(); c.beginPath(); c.rect(WING - 300, 0, -WING + 300, FLOOR); c.clip();
    for (let row = 0; row < 40; row++) for (let i = 0; i < 16; i++) { const bx = WING - 300 + i * 80 + (row % 2) * 40, by = row * 34; c.fillStyle = `rgba(${70 + 25 * hash(row * 31 + i)},${30 + 10 * hash(i * 7 + row)},${36 + 10 * hash(row + i * 3)},.55)`; c.fillRect(bx + 2, by + 2, 76, 30); }
    const lg = c.createRadialGradient(MLAMP[0] + 60, MLAMP[1], 30, MLAMP[0] + 60, MLAMP[1], 700); lg.addColorStop(0, 'rgba(255,190,110,.35)'); lg.addColorStop(1, 'rgba(255,150,80,0)'); c.fillStyle = lg; c.fillRect(WING - 300, 0, -WING + 300, FLOOR);
    c.restore();
    // ropes + sandbags (swaying a little)
    for (const [rx, ry, ph] of [[-700, 820, 0], [-560, 640, 1.3], [-430, 900, 2.1]]) { const sw = 6 * sin(t * 1.3 + ph); c.strokeStyle = '#8A6A44'; c.lineWidth = 7; c.beginPath(); c.moveTo(rx, 0); c.quadraticCurveTo(rx + sw * .5, ry / 2, rx + sw, ry); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.stroke();
      c.save(); c.translate(rx + sw, ry); c.fillStyle = '#B08A5A'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-44, 60, -30, 90); c.quadraticCurveTo(0, 104, 30, 90); c.quadraticCurveTo(44, 60, 26, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(70,40,10,.35)'; c.fillRect(-20, 40, 40, 8); c.restore(); }
    // crates
    for (const [x, y, w, h] of [[-860, 1080, 220, 135], [-820, 945, 150, 135]]) { c.fillStyle = '#7A4E26'; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); c.strokeStyle = 'rgba(40,20,5,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke(); }
  }
  function screenBg(c, t, pools) {
    const { x0, x1, y0, y1 } = SCR;
    // back wall around the screen: deep plum with a warm glow
    const wg = c.createLinearGradient(0, 0, 0, FLOOR); wg.addColorStop(0, '#2A0E26'); wg.addColorStop(1, '#4A1A30'); c.fillStyle = wg; c.fillRect(0, 0, 1080, FLOOR);
    // the screen cloth: warm white, light pools from the lamps, a cool edge
    c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    c.fillStyle = '#CDB79E'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (const p of pools) { const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], p[2]); g.addColorStop(0, `rgba(255,248,228,${p[3]})`); g.addColorStop(.55, `rgba(255,228,180,${.75 * p[3]})`); g.addColorStop(1, 'rgba(255,214,160,0)'); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
    // cloth texture: faint vertical seams + soft wrinkles that breathe
    c.strokeStyle = 'rgba(120,80,60,.08)'; c.lineWidth = 3; for (let i = 1; i < 6; i++) { const x = x0 + i * (x1 - x0) / 6 + 4 * sin(t * .9 + i); c.beginPath(); c.moveTo(x, y0); c.lineTo(x + 6, y1); c.stroke(); }
    c.restore();
  }
  function screenFrame(c) {
    const { x0, x1, y0, y1 } = SCR, w = 22;
    c.save(); c.lineJoin = 'round';
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#9A6A34'); g.addColorStop(.5, '#C8954E'); g.addColorStop(1, '#7A4E22');
    c.fillStyle = g; c.beginPath(); c.rect(x0 - w, y0 - w, x1 - x0 + 2 * w, y1 - y0 + 2 * w); c.rect(x0, y0, x1 - x0, y1 - y0); c.fill('evenodd');
    c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(x0 - w, y0 - w, x1 - x0 + 2 * w, y1 - y0 + 2 * w); c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    c.fillStyle = 'rgba(255,230,170,.35)'; c.fillRect(x0 - w + 4, y0 - w + 4, x1 - x0 + 2 * w - 8, 5);
    c.restore();
  }
  function floor(c, t) {
    const g = c.createLinearGradient(0, FLOOR, 0, 1920); g.addColorStop(0, '#5A2E16'); g.addColorStop(.35, '#8A4A22'); g.addColorStop(1, '#B06A30'); c.fillStyle = g; c.fillRect(WING - 300, FLOOR, 1080 - WING + 600, 705);
    // planks: lines converging to a vanishing point above the screen
    c.save(); c.beginPath(); c.rect(WING - 300, FLOOR, 1080 - WING + 600, 705); c.clip();
    c.strokeStyle = 'rgba(40,16,4,.45)'; c.lineWidth = 3;
    for (let i = -24; i <= 24; i++) { const xb = 540 + i * 150; c.beginPath(); c.moveTo(540 + (xb - 540) * .32, FLOOR); c.lineTo(xb, 1920); c.stroke(); }
    for (const y of [1262, 1330, 1420, 1540, 1690, 1880]) { c.strokeStyle = 'rgba(40,16,4,.22)'; c.lineWidth = 2; c.beginPath(); c.moveTo(WING - 300, y); c.lineTo(1380, y); c.stroke(); }
    // warm sheen
    const sh = c.createRadialGradient(540, 1500, 50, 540, 1500, 700); sh.addColorStop(0, 'rgba(255,190,110,.32)'); sh.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = sh; c.fillRect(-200, FLOOR, 1480, 705);
    c.restore();
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(WING - 300, FLOOR, 1080 - WING + 600, 10);
  }
  function footlights(c, t) {   // a row of small warm bulbs at the front edge, flickering a little
    c.fillStyle = '#3A1A0C'; c.fillRect(WING - 300, 1890, 1080 - WING + 600, 30);
    for (let i = 0; i < 26; i++) { const x = -860 + i * 80, f = .75 + .25 * sin(t * 7 + i * 2.3) * hash(i * 13 + Math.floor(t * 6));
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, 1896, 0, x, 1896, 70); g.addColorStop(0, `rgba(255,200,120,${.5 * f})`); g.addColorStop(1, 'rgba(255,160,80,0)'); c.fillStyle = g; c.fillRect(x - 70, 1826, 140, 94); c.restore();
      c.fillStyle = '#FFE7B0'; c.beginPath(); c.ellipse(x, 1898, 14, 9, 0, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
  }
  // red velvet curtain: vertical folds (light/dark stripes), gathered by a gold rope; side −1 = left (x0..), +1 = right
  function curtain(c, t, side) {
    c.save();
    const xIn = side < 0 ? 0 : 1080, wTop = 165, wBot = 215, sw = 5 * sin(t * 1.1 + side);
    const edge = y => (y < 1100 ? wTop + (wBot - wTop) * Math.pow(y / 1100, 2) : wBot - 30 * Math.pow((y - 1100) / 820, .7)) + sw * y / 1920;
    const P = new Path2D(); P.moveTo(xIn - side * 40, -40);
    for (let y = -40; y <= 1960; y += 40) P.lineTo(xIn - side * edge(y), y);
    const EdgeP = new Path2D(); for (let y = -40; y <= 1960; y += 40) EdgeP[y === -40 ? 'moveTo' : 'lineTo'](xIn - side * edge(y), y);
    P.lineTo(xIn - side * 40, 1960); P.lineTo(xIn + side * 250, 1960); P.lineTo(xIn + side * 250, -40); P.closePath();
    // shadow cast on the stage/screen
    c.save(); c.translate(-side * 14, 0); c.fillStyle = 'rgba(10,0,8,.35)'; c.fill(P); c.restore();
    c.save(); c.clip(P);
    const g = c.createLinearGradient(xIn, 0, xIn - side * 230, 0);
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, i % 2 ? '#7A0A1C' : '#C8203A');
    c.fillStyle = g; c.fillRect(xIn - side * 260 - 3000, -40, 6000, 2000);
    const sh = c.createLinearGradient(0, 0, 0, 1920); sh.addColorStop(0, 'rgba(30,0,10,.5)'); sh.addColorStop(.4, 'rgba(30,0,10,0)'); sh.addColorStop(1, 'rgba(30,0,10,.45)'); c.fillStyle = sh; c.fillRect(xIn - side * 300 - 300, -40, 900, 2000);
    // velvet sheen
    c.globalCompositeOperation = 'lighter'; const sg = c.createLinearGradient(xIn - side * 200, 0, xIn - side * 130, 0); sg.addColorStop(0, 'rgba(255,90,90,0)'); sg.addColorStop(.6, 'rgba(255,120,110,.22)'); sg.addColorStop(1, 'rgba(255,90,90,0)'); c.fillStyle = sg; c.fillRect(xIn - side * 260 - 200, -40, 600, 2000);
    c.restore();
    c.strokeStyle = '#2A0008'; c.lineWidth = 6; c.stroke(EdgeP);
    // gold rope tie-back with a tassel
    const ty = 1180, tx = xIn - side * edge(ty) + side * 6;
    c.strokeStyle = '#E8B23A'; c.lineWidth = 14; c.beginPath(); c.moveTo(xIn + side * 10, ty - 30); c.quadraticCurveTo(tx + side * 30, ty + 20, tx, ty); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.save(); c.translate(tx, ty); c.rotate(.06 * sin(t * 2 + side)); c.fillStyle = '#F2C24A'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(0, 8, 14, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-12, 18); c.lineTo(-20, 80); c.lineTo(20, 80); c.lineTo(12, 18); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(120,70,0,.6)'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 5, 24); c.lineTo(i * 7.5, 78); c.stroke(); } c.restore();
    c.restore();
  }
  function valance(c, t) {   // top border: velvet swags with gold fringe
    c.save();
    const g = c.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, '#5A0614'); g.addColorStop(1, '#A8182E'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-1140, -20); c.lineTo(1140, -20); c.lineTo(1140, 110);
    for (let i = 5; i >= -5; i--) { const xa = i * 216 - 60 + 216, xb = i * 216 - 60; c.quadraticCurveTo((xa + xb) / 2, 205, xb, 110); }
    c.closePath(); c.fill(); c.strokeStyle = '#2A0008'; c.lineWidth = 6; c.stroke();
    // fringe
    for (let i = -5; i < 6; i++) { const xb = i * 216 - 60; for (let k = 1; k < 24; k++) { const q = k / 24, x = xb + 216 * q, y = 110 + 4 * 95 * q * (1 - q) * .95 + 2;
      c.strokeStyle = '#F0B83A'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2 * sin(t * 3 + k), y + 22); c.stroke(); } }
    c.restore();
  }
  // a small floor spotlight: black can on a yoke + base, brass ring, glowing lens; ang = where it points
  function lamp(c, x, y, s, ang, on = 1) {
    c.save(); c.translate(x, y); c.lineJoin = 'round';
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 4, 60 * s, 12 * s, 0, 0, TAU); c.fill();
    c.fillStyle = '#26232C'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 46 * s, 12 * s, 0, 0, TAU); c.fill(); c.stroke();
    c.fillRect(-6 * s, -40 * s, 12 * s, 40 * s); c.strokeRect(-6 * s, -40 * s, 12 * s, 40 * s);
    c.translate(0, -48 * s);
    c.strokeStyle = '#3B3742'; c.lineWidth = 9 * s; c.beginPath(); c.arc(0, 0, 34 * s, .2, PI - .2); c.stroke();
    c.rotate(ang);
    const bg = c.createLinearGradient(0, -26 * s, 0, 26 * s); bg.addColorStop(0, '#5A5664'); bg.addColorStop(.4, '#2B2832'); bg.addColorStop(1, '#141218');
    c.fillStyle = bg; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(-44 * s, -26 * s, 78 * s, 52 * s, 10 * s); c.fill(); c.stroke();
    for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 2; c.beginPath(); c.moveTo((-34 + i * 10) * s, -22 * s); c.lineTo((-34 + i * 10) * s, 22 * s); c.stroke(); }
    c.fillStyle = '#C99A3E'; c.beginPath(); c.ellipse(36 * s, 0, 9 * s, 30 * s, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = on > .5 ? '#FFF6D8' : '#8A8070'; c.beginPath(); c.ellipse(38 * s, 0, 6 * s, 23 * s, 0, 0, TAU); c.fill();
    if (on > 0) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(40 * s, 0, 0, 40 * s, 0, 90 * s); g.addColorStop(0, `rgba(255,230,170,${.8 * on})`); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(40 * s, 0, 90 * s, 0, TAU); c.fill(); }
    c.restore();
  }
  const lensOf = (x, y, s, ang) => [x + cos(ang) * 40 * s, y - 48 * s + sin(ang) * 40 * s];
  // a soft light cone from a lens towards a target (two edge rays spread by `wd`)
  function beam(c, L, T2, wd, a, col = '255,220,160') {
    if (a <= 0) return; const dx = T2[0] - L[0], dy = T2[1] - L[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(L[0], L[1], T2[0], T2[1]); g.addColorStop(0, `rgba(${col},${.32 * a})`); g.addColorStop(1, `rgba(${col},${.05 * a})`); c.fillStyle = g;
    c.beginPath(); c.moveTo(L[0] + nx * 10, L[1] + ny * 10); c.lineTo(T2[0] + nx * wd, T2[1] + ny * wd); c.lineTo(T2[0] - nx * wd, T2[1] - ny * wd); c.lineTo(L[0] - nx * 10, L[1] - ny * 10); c.closePath(); c.fill(); c.restore();
  }
  function motes(c, t, L, T2, wd, a) {   // dust floating in a beam (background life)
    if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const q = (hash(i * 7.1) + t * .05 * (1 + hash(i))) % 1, sd = (hash(i * 3.3) - .5) * 1.6, x = lerp(L[0], T2[0], q), y = lerp(L[1], T2[1], q), dx = T2[0] - L[0], dy = T2[1] - L[1], d = Math.hypot(dx, dy);
      const px = x - dy / d * sd * wd * q + 6 * sin(t * 1.5 + i), py = y + dx / d * sd * wd * q + 6 * cos(t * 1.2 + i);
      c.fillStyle = `rgba(255,235,190,${.5 * a * sin(q * PI)})`; c.beginPath(); c.arc(px, py, 2.5 + 2 * hash(i), 0, TAU); c.fill(); }
    c.restore();
  }

  // ---------- flags on the balls ----------
  const FLAGS = {
    EG(c, r) { c.fillStyle = '#CE1126'; c.fillRect(-r, -r, 2 * r, 2 * r / 3); c.fillStyle = '#FFFFFF'; c.fillRect(-r, -r / 3, 2 * r, 2 * r / 3); c.fillStyle = '#111111'; c.fillRect(-r, r / 3, 2 * r, 2 * r / 3);
      // eagle of Saladin (gold), small, low in the white band so the eyes stay clear
      c.save(); c.translate(0, .17 * r); const s = .13 * r; c.fillStyle = '#C09300'; c.strokeStyle = '#7A5C00'; c.lineWidth = .012 * r;
      c.beginPath(); c.moveTo(0, -1.25 * s); c.lineTo(.35 * s, -.8 * s); c.lineTo(1.4 * s, -.9 * s); c.lineTo(1.1 * s, .1 * s); c.lineTo(.5 * s, .5 * s); c.lineTo(.55 * s, 1.2 * s); c.lineTo(-.55 * s, 1.2 * s); c.lineTo(-.5 * s, .5 * s); c.lineTo(-1.1 * s, .1 * s); c.lineTo(-1.4 * s, -.9 * s); c.lineTo(-.35 * s, -.8 * s); c.closePath(); c.fill(); c.stroke(); c.restore(); },
    FR(c, r) { c.fillStyle = '#0055A4'; c.fillRect(-r, -r, 2 * r / 3, 2 * r); c.fillStyle = '#FFFFFF'; c.fillRect(-r / 3, -r, 2 * r / 3, 2 * r); c.fillStyle = '#EF4135'; c.fillRect(r / 3, -r, 2 * r / 3, 2 * r); },
    GB(c, r) { const W = 2.2 * r, H = W / 2, x0 = -W / 2; c.save(); c.scale(1, 2 * r / H); const y0 = -H / 2;
      c.fillStyle = '#012169'; c.fillRect(x0, y0, W, H);
      c.save(); c.beginPath(); c.rect(x0, y0, W, H); c.clip();
      c.strokeStyle = '#FFFFFF'; c.lineWidth = H / 5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + W, y0 + H); c.moveTo(x0 + W, y0); c.lineTo(x0, y0 + H); c.stroke();
      c.strokeStyle = '#C8102E'; c.lineWidth = H / 15; const o = H / 30;
      c.beginPath(); c.moveTo(x0, y0 - o); c.lineTo(0, -o); c.moveTo(0, o); c.lineTo(x0 + W, y0 + H + o); c.moveTo(x0 + W, y0 - o); c.lineTo(0, -o + 0); c.moveTo(0, o); c.lineTo(x0, y0 + H + o); c.stroke();
      c.restore(); c.fillStyle = '#FFFFFF'; c.fillRect(-H / 6, y0, H / 3, H); c.fillRect(x0, -H / 6, W, H / 3);
      c.fillStyle = '#C8102E'; c.fillRect(-H / 10, y0, H / 5, H); c.fillRect(x0, -H / 10, W, H / 5); c.restore(); },
  };

  // ---------- outfits ----------
  const hand = (side, hx, hy, a, kind, o = {}) => (c, r) => GL(c, side * .82 * r, .22 * r, hx * r, hy * r, .34 * r * (o.k || 1), a, kind, o);
  // Egypt: blue-gold striped nemes (cap on top + lappets behind the sides), a cobra on the brow, a wide gold collar low on the ball
  const nemesBack = (t) => (c, r) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1);
    const P = new Path2D(); P.moveTo(.7 * r, -.55 * r); P.lineTo(1.12 * r, .1 * r); P.lineTo(1.0 * r, .62 * r + .02 * r * sin(t * 3)); P.lineTo(.8 * r, .62 * r); P.lineTo(.78 * r, -.1 * r); P.closePath();
    c.fillStyle = '#E8B830'; c.fill(P); c.save(); c.clip(P); c.fillStyle = '#1F4FB0'; for (let i = 0; i < 9; i++) c.fillRect(.6 * r, -.6 * r + i * .14 * r, .7 * r, .07 * r); c.restore();
    c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(P); c.restore(); } };
  const nemesCap = (t) => (c, r) => {
    const P = new Path2D(); P.moveTo(-1.04 * r, -.36 * r); P.quadraticCurveTo(-1.0 * r, -1.22 * r, 0, -1.2 * r); P.quadraticCurveTo(1.0 * r, -1.22 * r, 1.04 * r, -.36 * r); P.quadraticCurveTo(.7 * r, -.5 * r, .66 * r, -.44 * r); P.quadraticCurveTo(0, -.66 * r, -.66 * r, -.44 * r); P.quadraticCurveTo(-.7 * r, -.5 * r, -1.04 * r, -.36 * r); P.closePath();
    c.save(); c.fillStyle = '#F0C23A'; c.fill(P); c.clip(P);
    for (let i = -8; i <= 8; i++) { c.save(); c.translate(i * .13 * r, -.3 * r); c.rotate(i * .07); c.fillStyle = '#1F4FB0'; c.fillRect(-.032 * r, -1.0 * r, .064 * r, 1.0 * r); c.restore(); }
    const g = c.createLinearGradient(-r, -1.2 * r, r, -.4 * r); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,0,40,.35)'); c.fillStyle = g; c.fill(P); c.restore();
    c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(P);
    // brow band gold + cobra (uraeus)
    c.fillStyle = '#F7D35A'; c.beginPath(); c.moveTo(-.66 * r, -.44 * r); c.quadraticCurveTo(0, -.66 * r, .66 * r, -.44 * r); c.lineTo(.66 * r, -.52 * r); c.quadraticCurveTo(0, -.74 * r, -.66 * r, -.52 * r); c.closePath(); c.fill(); c.stroke();
    c.save(); c.translate(0, -.66 * r); c.fillStyle = '#D89A1C'; c.beginPath(); c.moveTo(-.06 * r, .04 * r); c.quadraticCurveTo(-.1 * r, -.12 * r, 0, -.2 * r); c.quadraticCurveTo(.1 * r, -.12 * r, .06 * r, .04 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#1F4FB0'; c.beginPath(); c.ellipse(0, -.1 * r, .025 * r, .045 * r, 0, 0, TAU); c.fill(); c.restore();
  };
  const goldCollar = (c, r) => {   // usekh: bead rows along the bottom edge (narrow band)
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
    const rows = [['#F2C33A', .74], ['#1F6FD0', .8], ['#E0A020', .86], ['#C8102E', .92]];
    for (const [col, y] of rows) { c.strokeStyle = col; c.lineWidth = .065 * r; c.beginPath(); c.ellipse(0, (y - 1.05) * r, .95 * r, 1.0 * r, 0, .55, PI - .55); c.stroke(); }
    c.fillStyle = '#FFE58A'; for (let i = 0; i < 13; i++) { const a = .62 + i * (PI - 1.24) / 12; c.beginPath(); c.arc(cos(a) * .95 * r, (-.26 + 0) * r + sin(a) * 1.0 * r + .05 * r, .03 * r, 0, TAU); c.fill(); }
    c.restore();
  };
  // France: black beret (tilted, with a stalk), a striped marinière band at the bottom + red neckerchief, thin curled moustache
  const beret = (t) => (c, r) => { c.save(); c.translate(.1 * r, -.9 * r); c.rotate(-.18);
    const g = c.createRadialGradient(-.2 * r, -.15 * r, .05 * r, 0, 0, .8 * r); g.addColorStop(0, '#3A3A48'); g.addColorStop(1, '#0E0E14');
    c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = .045 * r; c.beginPath(); c.ellipse(0, 0, .78 * r, .3 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(.05 * r, -.28 * r); c.quadraticCurveTo(.08 * r, -.42 * r, .16 * r, -.44 * r + .02 * r * sin(t * 5)); c.lineWidth = .05 * r; c.strokeStyle = '#0E0E14'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-.3 * r, -.12 * r, .25 * r, .07 * r, -.2, 0, TAU); c.fill(); c.restore(); };
  const mariniere = (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); const y0 = .7 * r;
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-r, y0 + .05 * r); c.quadraticCurveTo(0, y0 - .05 * r, r, y0 + .05 * r); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); c.fill();
    c.fillStyle = '#1B2A6B'; for (let i = 0; i < 4; i++) { const y = y0 + .04 * r + i * .085 * r; c.beginPath(); c.moveTo(-r, y + .04 * r); c.quadraticCurveTo(0, y - .05 * r, r, y + .04 * r); c.lineTo(r, y + .08 * r); c.quadraticCurveTo(0, y - .01 * r, -r, y + .08 * r); c.closePath(); c.fill(); }
    c.restore(); };
  const kerchief = (t) => (c, r) => { c.save(); c.translate(.05 * r, .74 * r); c.fillStyle = '#E02A2A'; c.strokeStyle = INK; c.lineWidth = .035 * r;
    c.beginPath(); c.moveTo(-.12 * r, 0); c.lineTo(.02 * r, .26 * r + .02 * r * sin(t * 6)); c.lineTo(.12 * r, 0); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 0, .07 * r, .055 * r, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  const thinMoustache = (c, r) => { c.save(); c.translate(0, .24 * r); c.strokeStyle = '#141018'; c.lineCap = 'round'; c.lineWidth = .045 * r;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .02 * r, 0); c.bezierCurveTo(s * .14 * r, -.05 * r, s * .25 * r, .02 * r, s * .3 * r, -.08 * r); c.stroke(); c.beginPath(); c.arc(s * .3 * r, -.1 * r, .025 * r, 0, TAU); c.stroke(); } c.restore(); };
  // Britain: a tall silk top hat with a red band, a gold monocle on the right eye (chain), a red bow tie at the bottom
  function topHat(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round';
    const g = c.createLinearGradient(-.5 * s, 0, .5 * s, 0); g.addColorStop(0, '#2C2C36'); g.addColorStop(.35, '#4A4A58'); g.addColorStop(1, '#0C0C12');
    c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = .05 * s;
    c.beginPath(); c.moveTo(-.42 * s, 0); c.lineTo(-.46 * s, -1.05 * s); c.quadraticCurveTo(0, -1.14 * s, .46 * s, -1.05 * s); c.lineTo(.42 * s, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#B0152A'; c.fillRect(-.43 * s, -.3 * s, .86 * s, .18 * s); c.strokeRect(-.43 * s, -.3 * s, .86 * s, .18 * s);
    c.fillStyle = '#16161E'; c.beginPath(); c.ellipse(0, 0, .78 * s, .14 * s, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-.3 * s, -.98 * s, .08 * s, .62 * s); c.restore();
  }
  const hatOn = (c, r) => topHat(c, -.05 * r, -.84 * r, .95 * r, -.08);
  const monocle = (t) => (c, r) => { c.save(); c.strokeStyle = '#E2B23C'; c.lineWidth = .04 * r; c.beginPath(); c.arc(.3 * r, -.12 * r, .23 * r, 0, TAU); c.stroke(); c.strokeStyle = INK; c.lineWidth = .015 * r; c.stroke();
    c.fillStyle = 'rgba(200,230,255,.18)'; c.fill(); c.strokeStyle = '#E2B23C'; c.lineWidth = .018 * r; c.beginPath(); c.moveTo(.5 * r, .0); c.quadraticCurveTo(.62 * r + .03 * r * sin(t * 2), .4 * r, .45 * r, .62 * r); c.stroke(); c.restore(); };
  const bowTie = (c, r) => { c.save(); c.translate(0, .84 * r); c.fillStyle = '#C8102E'; c.strokeStyle = INK; c.lineWidth = .035 * r;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-.2 * r, -.09 * r); c.lineTo(-.2 * r, .09 * r); c.closePath(); c.moveTo(0, 0); c.lineTo(.2 * r, -.09 * r); c.lineTo(.2 * r, .09 * r); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 0, .05 * r, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  // Mexico: a huge sombrero with zigzag embroidery and pompoms, a striped serape band, a big bushy moustache
  const sombrero = (t) => (c, r) => { c.save(); c.translate(0, -.78 * r); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .045 * r;
    const brim = new Path2D(); brim.ellipse(0, 0, 1.75 * r, .36 * r, 0, 0, TAU);
    const bg = c.createRadialGradient(-.3 * r, -.1 * r, .2 * r, 0, 0, 1.8 * r); bg.addColorStop(0, '#F4D27A'); bg.addColorStop(1, '#C8902E'); c.fillStyle = bg; c.fill(brim); c.stroke(brim);
    c.save(); c.clip(brim); c.lineWidth = .06 * r; c.strokeStyle = '#D0202E'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, rr = 1.42 + (i % 2 ? .1 : -.02); c.lineTo(cos(a) * rr * r, sin(a) * rr * .2 * r * 1.0); } c.stroke();
    c.strokeStyle = '#0E7A3A'; c.lineWidth = .04 * r; c.beginPath(); c.ellipse(0, 0, 1.6 * r, .32 * r, 0, 0, TAU); c.stroke(); c.restore();
    for (let i = 0; i < 11; i++) { const a = PI * (.08 + i * .084), px = cos(a) * 1.72 * r, py = sin(a) * .35 * r + .05 * r, sw = .04 * r * sin(t * 4 + i); if (abs(px) < 1.15 * r) continue;
      c.strokeStyle = '#7A4A10'; c.lineWidth = .015 * r; c.beginPath(); c.moveTo(px, py); c.lineTo(px + sw, py + .1 * r); c.stroke(); c.fillStyle = ['#E02A5A', '#1FA0E0', '#F2C21A'][i % 3]; c.beginPath(); c.arc(px + sw, py + .14 * r, .055 * r, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = .02 * r; c.stroke(); }
    const crown = new Path2D(); crown.moveTo(-.55 * r, -.05 * r); crown.bezierCurveTo(-.6 * r, -.9 * r, -.2 * r, -1.0 * r, 0, -.95 * r); crown.bezierCurveTo(.2 * r, -1.0 * r, .6 * r, -.9 * r, .55 * r, -.05 * r); crown.quadraticCurveTo(0, .1 * r, -.55 * r, -.05 * r);
    const cg = c.createLinearGradient(-.6 * r, 0, .6 * r, 0); cg.addColorStop(0, '#F6DB8A'); cg.addColorStop(1, '#B67C22'); c.fillStyle = cg; c.lineWidth = .045 * r; c.fill(crown); c.stroke(crown);
    c.save(); c.clip(crown); c.fillStyle = '#D0202E'; c.fillRect(-.7 * r, -.3 * r, 1.4 * r, .14 * r); c.fillStyle = '#0E7A3A'; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * .1 * r, -.16 * r); c.lineTo(i * .1 * r + .05 * r, -.26 * r); c.lineTo(i * .1 * r + .1 * r, -.16 * r); c.fill(); } c.restore();
    c.restore(); };
  // Saltillo serape draped over the «shoulders»: bordeaux base, thin bright stripes (separated by the base, not a rainbow run),
  // a stepped diamond medallion in the middle, folds, a fringed hem; the hem and sides sway
  const serape = (t) => (c, r) => { c.save(); c.lineJoin = 'round';
    const sw = k => .022 * r * sin(t * 2.6 + k), hem = x => .9 * r + .03 * r * sin(t * 3.2 + x / r * 5) + .02 * r * (x / r) * (x / r);
    const P = new Path2D(); P.moveTo(-1.0 * r, .14 * r); P.quadraticCurveTo(-.45 * r, .2 * r, 0, .5 * r); P.quadraticCurveTo(.45 * r, .2 * r, 1.0 * r, .14 * r);
    P.quadraticCurveTo(1.1 * r + sw(0), .45 * r, 1.08 * r + sw(1), hem(1.08 * r));
    for (let i = 1; i <= 24; i++) { const x = (1.08 - i * 2.16 / 24) * r; P.lineTo(x + (i === 24 ? sw(3) : 0), hem(x)); }
    P.quadraticCurveTo(-1.1 * r + sw(2), .45 * r, -1.0 * r, .14 * r); P.closePath();
    c.fillStyle = '#7A0F24'; c.fill(P); c.save(); c.clip(P);
    // thin stripe groups (follow the drape: bent down in the middle)
    const band = (y0, col, w) => { c.fillStyle = col; c.beginPath(); c.moveTo(-1.2 * r, y0 * r - .1 * r); c.quadraticCurveTo(0, y0 * r + .12 * r, 1.2 * r, y0 * r - .1 * r); c.lineTo(1.2 * r, (y0 + w) * r - .1 * r); c.quadraticCurveTo(0, (y0 + w) * r + .12 * r, -1.2 * r, (y0 + w) * r - .1 * r); c.closePath(); c.fill(); };
    for (const [y0, col] of [[.3, '#1FC6C0'], [.335, '#FFD21A'], [.37, '#1FC6C0'], [.5, '#FF4FA0'], [.535, '#22B45A'], [.57, '#FF4FA0'], [.75, '#1FC6C0'], [.785, '#FFD21A'], [.82, '#FF4FA0']]) band(y0, col, .018);
    c.fillStyle = '#14080C'; for (const y0 of [.42, .66]) { band(y0, '#14080C', .03); }
    // stepped diamond medallion
    c.save(); c.translate(0, .68 * r);
    for (const [w, col] of [[.3, '#14080C'], [.26, '#FFD21A'], [.2, '#FF4FA0'], [.14, '#1FC6C0'], [.08, '#FFF2D0'], [.035, '#14080C']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, -w * .8 * r); c.lineTo(w * r, 0); c.lineTo(0, w * .8 * r); c.lineTo(-w * r, 0); c.closePath(); c.fill(); }
    c.restore();
    // folds: soft dark creases hanging from the shoulders
    for (const fx of [-.78, -.45, .45, .78]) { const g = c.createLinearGradient((fx - .1) * r, 0, (fx + .1) * r, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(20,0,10,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g;
      c.beginPath(); c.moveTo((fx - .1) * r, .1 * r); c.quadraticCurveTo((fx - .1) * r + sw(fx * 3), .6 * r, (fx - .1) * r + sw(fx * 3 + 1), 1.1 * r); c.lineTo((fx + .1) * r + sw(fx * 3 + 1), 1.1 * r); c.quadraticCurveTo((fx + .1) * r + sw(fx * 3), .6 * r, (fx + .1) * r, .1 * r); c.closePath(); c.fill(); }
    const lg = c.createLinearGradient(-r, 0, r, 0); lg.addColorStop(0, 'rgba(255,255,255,.14)'); lg.addColorStop(.5, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = lg; c.fill(P);
    c.restore();
    c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(P);
    // fringe
    c.lineCap = 'round'; for (let i = 0; i <= 26; i++) { const x = (-1.04 + i * 2.08 / 26) * r, y = hem(x), fl = .075 * r, wv = .02 * r * sin(t * 4 + i);
      c.strokeStyle = INK; c.lineWidth = .028 * r; c.beginPath(); c.moveTo(x, y); c.lineTo(x + wv, y + fl); c.stroke();
      c.strokeStyle = ['#F3E2B8', '#FFD21A', '#F3E2B8', '#1FC6C0'][i % 4]; c.lineWidth = .014 * r; c.stroke(); }
    c.restore(); };
  const bigMoustache = (t) => (c, r) => { c.save(); c.translate(0, .2 * r); c.fillStyle = '#2A1608'; c.strokeStyle = INK; c.lineWidth = .03 * r;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -.02 * r); c.bezierCurveTo(s * .2 * r, -.12 * r, s * .42 * r, -.04 * r, s * .46 * r, .16 * r + .02 * r * sin(t * 4)); c.bezierCurveTo(s * .36 * r, .04 * r, s * .18 * r, .08 * r, 0, .06 * r); c.closePath(); c.fill(); c.stroke(); } c.restore(); };

  // ---------- animals ----------
  // Egyptian mau, sitting, 3/4 to the right; s = px per unit (≈100 units tall, origin = bottom centre). o.hiss 0..1, o.leap 0..1
  function cat(c, x, y, s, o = {}) {
    const t = o.t || 0, hs = o.hiss || 0, br = 1 + .03 * sin(t * 4.5), dir = o.dir || 1;
    ob(c, 'cat', x, y - 50 * s, 50 * s);
    c.save(); c.translate(x, y); c.scale(dir * s, s); c.rotate(o.rot || 0); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3.2;
    const fur = '#C3C6CE', dark = '#3E3F4C';
    // tail (curled forward; puffed when hissing)
    c.lineWidth = 14 + 8 * hs; c.beginPath(); c.moveTo(-26, -6);
    if (o.tailDown) c.bezierCurveTo(-40, 4, -46, 30, -38 + 8 * sin(t * 3), 62); else c.bezierCurveTo(-60, -4, -70, -40 - 20 * hs, -52 + 6 * sin(t * 3), -60 - 30 * hs);
    c.strokeStyle = INK; c.stroke(); c.lineWidth = 9 + 8 * hs; c.strokeStyle = fur; c.stroke();
    c.lineWidth = 3.2; c.strokeStyle = INK;
    // body
    c.save(); c.scale(1, br * (1 + .12 * hs)); const B = new Path2D(); B.ellipse(0, -32, 32, 34, 0, 0, TAU); const bg = c.createRadialGradient(-10, -46, 4, 0, -32, 40); bg.addColorStop(0, '#E2E4EA'); bg.addColorStop(1, '#8E909C'); c.fillStyle = bg; c.fill(B);
    c.save(); c.clip(B); c.fillStyle = dark; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-22 + (i % 3) * 18 + 4 * hash(i), -54 + Math.floor(i / 3) * 18, 4.5, 3.4, .4, 0, TAU); c.fill(); } c.restore(); c.stroke(B);
    if (hs > 0) { c.fillStyle = fur; c.beginPath(); for (let i = 0; i <= 8; i++) { const a = PI + .4 + i * (PI - .8) / 8, rr = i % 2 ? 36 + 9 * hs : 33; c.lineTo(cos(a) * rr, -34 + sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); }
    c.restore();
    // front paws
    for (const px of [10, 24]) { c.fillStyle = '#D8DAE0'; c.beginPath(); c.ellipse(px, -4, 9, 6, 0, 0, TAU); c.fill(); c.stroke(); }
    // head
    c.save(); c.translate(18, -70 * br - 6 * hs); c.rotate((o.headRot || 0) + .05 * sin(t * 1.7));
    const ear = (ex, ang) => { c.save(); c.translate(ex, -14); c.rotate(ang - (hs ? .9 * hs * Math.sign(ex) : 0)); c.fillStyle = fur; c.beginPath(); c.moveTo(-11, 4); c.lineTo(-2, -26); c.lineTo(11, 4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#F2A9B8'; c.beginPath(); c.moveTo(-6, 2); c.lineTo(-2, -17); c.lineTo(6, 2); c.closePath(); c.fill(); c.restore(); };
    ear(-12, -.25); ear(13, .25);
    // gold earring on the right ear
    c.strokeStyle = '#F2C23A'; c.lineWidth = 3; c.beginPath(); c.arc(20, -14, 5, 0, TAU); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3.2;
    const H = new Path2D(); H.ellipse(0, 0, 25, 22, 0, 0, TAU); const hg = c.createRadialGradient(-8, -8, 3, 0, 0, 28); hg.addColorStop(0, '#EEF0F4'); hg.addColorStop(1, '#9A9CA8'); c.fillStyle = hg; c.fill(H);
    c.save(); c.clip(H); c.fillStyle = dark; for (const [mx, my] of [[-6, -18], [0, -20], [6, -18]]) { c.beginPath(); c.ellipse(mx, my, 2, 6, 0, 0, TAU); c.fill(); } c.restore(); c.stroke(H);
    // eyes: big green almonds with slit pupils and «kohl» lines (Mau), blink
    const lid = o.blink || 0;
    for (const ex of [-9, 9]) { c.save(); c.translate(ex + 2, -3); const E = new Path2D(); E.ellipse(0, 0, 7.5, 6.5 * (1 - lid) + .4, 0, 0, TAU); c.fillStyle = '#B6E04A'; c.fill(E);
      c.save(); c.clip(E); c.fillStyle = INK; c.beginPath(); c.ellipse(1.5 + (o.look || 0) * 2, 0, 1.6 + 1.5 * hs, 5.5, 0, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-2, -2.5, 1.6, 0, TAU); c.fill(); c.restore();
      c.lineWidth = 2.4; c.stroke(E); c.beginPath(); c.moveTo(ex > 0 ? 7 : -7, 0); c.lineTo(ex > 0 ? 12 : -12, 3); c.stroke(); c.restore(); }
    // nose + mouth (hiss: open with fangs)
    c.fillStyle = '#E87A92'; c.beginPath(); c.moveTo(0, 5); c.lineTo(-3.5, 2); c.lineTo(3.5, 2); c.closePath(); c.fill(); c.lineWidth = 2; c.stroke();
    if (hs > .2) { c.fillStyle = '#5A0E1C'; c.beginPath(); c.ellipse(0, 12, 8, 6 * hs, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; for (const fx of [-4, 4]) { c.beginPath(); c.moveTo(fx - 1.6, 7); c.lineTo(fx, 12); c.lineTo(fx + 1.6, 7); c.closePath(); c.fill(); } }
    else { c.beginPath(); c.moveTo(-5, 8); c.quadraticCurveTo(-2, 11, 0, 6); c.quadraticCurveTo(2, 11, 5, 8); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2; for (const s2 of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(s2 * 8, 6 + i * 2); c.lineTo(s2 * 24, 2 + i * 5); c.stroke(); }
    c.restore(); c.restore();
  }
  // corgi held up (Simba-style), side 3/4 to the right; s = px per unit (≈130 units long, origin = middle of the belly)
  function corgi(c, x, y, s, o = {}) {
    const t = o.t || 0, wag = sin(t * 14) * .5;
    ob(c, 'corgi', x, y, 62 * s);
    c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s); c.rotate(o.rot || 0); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3.4;
    const OR = '#E8892E', WH = '#FFF4E4';
    // stubby legs (paddling)
    for (const [lx, ph] of [[-38, 0], [-24, 1.4], [26, .7], [40, 2.1]]) { c.fillStyle = OR; c.beginPath(); c.roundRect(lx - 6, 10, 12, 22 + 3 * sin(t * 9 + ph), 6); c.fill(); c.stroke(); c.fillStyle = WH; c.beginPath(); c.ellipse(lx, 32 + 3 * sin(t * 9 + ph), 8, 5, 0, 0, TAU); c.fill(); c.stroke(); }
    // fluffy butt + tail nub wagging
    c.save(); c.translate(-56, -6); c.rotate(wag); c.fillStyle = OR; c.beginPath(); c.ellipse(-6, -4, 12, 8, -.4, 0, TAU); c.fill(); c.stroke(); c.restore();
    const B = new Path2D(); B.ellipse(0, 0, 58, 30, 0, 0, TAU); const g = c.createLinearGradient(0, -30, 0, 30); g.addColorStop(0, '#F4A048'); g.addColorStop(1, '#C8661A'); c.fillStyle = g; c.fill(B);
    c.save(); c.clip(B); c.fillStyle = WH; c.beginPath(); c.ellipse(4, 26, 50, 14, 0, 0, TAU); c.fill(); c.restore(); c.stroke(B);
    // head
    c.save(); c.translate(54, -26); c.rotate(.08 * sin(t * 2.2) + (o.headRot || 0));
    for (const [ex, ang] of [[-12, -.3], [10, .25]]) { c.save(); c.translate(ex, -16); c.rotate(ang); c.fillStyle = OR; c.beginPath(); c.moveTo(-12, 6); c.lineTo(0, -30); c.lineTo(12, 6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#FFD6C4'; c.beginPath(); c.moveTo(-6, 2); c.lineTo(0, -19); c.lineTo(6, 2); c.closePath(); c.fill(); c.restore(); }
    const H = new Path2D(); H.ellipse(0, 0, 26, 23, 0, 0, TAU); c.fillStyle = OR; c.fill(H);
    c.save(); c.clip(H); c.fillStyle = WH; c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(-6, 0, -20, 24); c.lineTo(28, 24); c.quadraticCurveTo(8, 0, 0, -24); c.fill(); c.restore(); c.stroke(H);
    c.fillStyle = WH; c.beginPath(); c.ellipse(16, 8, 16, 11, .2, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.ellipse(29, 3, 5, 4, 0, 0, TAU); c.fill();
    const lid = o.blink || 0; for (const ex of [-8, 8]) { c.fillStyle = INK; c.beginPath(); c.ellipse(ex, -4, 4.5, 5.5 * (1 - lid) + .5, 0, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; if (lid < .5) { c.beginPath(); c.arc(ex - 1.5, -6, 1.6, 0, TAU); c.fill(); } }
    if (o.scared) { c.fillStyle = '#5A0E1C'; c.beginPath(); c.ellipse(16, 15, 5, 5, 0, 0, TAU); c.fill(); c.stroke(); }
    else { c.fillStyle = '#E2566B'; c.beginPath(); c.ellipse(18, 18 + 2 * sin(t * 8), 5, 8, .1, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(10, 12); c.quadraticCurveTo(16, 17, 24, 12); c.stroke(); }
    c.restore();
    // Union Jack bandana on the neck
    c.save(); c.translate(40, 2); c.rotate(.3); const BD = new Path2D(); BD.moveTo(-18, -16); BD.lineTo(18, -16); BD.lineTo(0, 16 + 2 * sin(t * 5)); BD.closePath(); c.save(); c.clip(BD); c.translate(0, -6); FLAGS.GB(c, 18); c.restore(); c.lineWidth = 2.6; c.stroke(BD); c.restore();
    c.restore();
  }
  // chihuahua: tiny, beige, ENORMOUS ears and glossy eyes, trembles; s = px per unit (≈100 units tall incl. ears, origin = body centre)
  function chi(c, x, y, s, o = {}) {
    const t = o.t || 0, tr = o.trem ?? 1, jx = tr * 2.2 * sin(t * 97), jy = tr * 1.4 * sin(t * 83 + 1);
    ob(c, 'chihuahua', x, y - 20 * s, 45 * s);
    c.save(); c.translate(x + jx, y + jy); c.scale(s * (o.dir || 1), s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3;
    const FUR = '#E8C48E', FD = '#C2945A';
    // little body + tail
    c.save(); c.translate(-26, 18); c.rotate(-.6 + .3 * sin(t * 6)); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-14, -10, -10, -24); c.stroke(); c.strokeStyle = FUR; c.lineWidth = 4; c.stroke(); c.restore();
    const B = new Path2D(); B.ellipse(-4, 20, 30, 22, 0, 0, TAU); const bg = c.createLinearGradient(0, 0, 0, 44); bg.addColorStop(0, FUR); bg.addColorStop(1, FD); c.fillStyle = bg; c.fill(B); c.stroke(B);
    for (const lx of [-16, 10]) { c.fillStyle = FUR; c.beginPath(); c.roundRect(lx - 5, 30, 10, 16, 5); c.fill(); c.stroke(); }
    // head (apple dome), turned 3/4 right
    c.save(); c.translate(8, -16); c.rotate((o.headRot || 0) + .04 * sin(t * 2.3));
    const earA = o.earA ?? 0;
    for (const [ex, ang] of [[-16, -.42 - earA], [16, .42 + earA]]) { c.save(); c.translate(ex, -14); c.rotate(ang);
      const E = new Path2D(); E.moveTo(-16, 8); E.quadraticCurveTo(-18, -30, 0, -52); E.quadraticCurveTo(18, -30, 16, 8); E.closePath(); c.fillStyle = FUR; c.fill(E); c.stroke(E);
      c.fillStyle = '#F7B2B8'; c.beginPath(); c.moveTo(-9, 4); c.quadraticCurveTo(-10, -24, 0, -40); c.quadraticCurveTo(10, -24, 9, 4); c.closePath(); c.fill(); c.restore(); }
    const H = new Path2D(); H.ellipse(0, 0, 26, 24, 0, 0, TAU); const hg = c.createRadialGradient(-8, -10, 3, 0, 0, 30); hg.addColorStop(0, '#F6DDB0'); hg.addColorStop(1, FD); c.fillStyle = hg; c.fill(H); c.stroke(H);
    c.fillStyle = '#F4E2C0'; c.beginPath(); c.ellipse(5, 11, 11, 8, 0, 0, TAU); c.fill(); c.lineWidth = 2; c.stroke();
    // HUGE glossy eyes
    const lid = o.blink || 0;
    if (o.happy > .5) {   // eyes squeezed shut with pleasure: thick «^ ^» arcs + pink cheeks
      for (const ex of [-10, 12]) { c.lineWidth = 3.4; c.beginPath(); c.moveTo(ex - 8, 1); c.quadraticCurveTo(ex, -9, ex + 8, 1); c.stroke();
        c.fillStyle = 'rgba(255,120,140,.45)'; c.beginPath(); c.ellipse(ex + (ex < 0 ? -4 : 4), 9, 6, 3.5, 0, 0, TAU); c.fill(); }
    } else
    for (const ex of [-10, 12]) { c.save(); c.translate(ex, -2); const E = new Path2D(); E.ellipse(0, 0, 10, 11 * (1 - lid) + .5, 0, 0, TAU); c.fillStyle = '#1A1020'; c.fill(E); c.lineWidth = 2.4; c.stroke(E);
      if (lid < .6) { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-3 + (o.look || 0) * 2, -4, 3.6, 0, TAU); c.fill(); c.beginPath(); c.arc(3, 4, 1.6, 0, TAU); c.fill();
        c.fillStyle = 'rgba(150,210,255,.6)'; c.beginPath(); c.ellipse(0, 8, 6, 2, 0, 0, TAU); c.fill(); }
      c.restore(); }
    c.fillStyle = INK; c.beginPath(); c.ellipse(6, 6, 4, 3, 0, 0, TAU); c.fill();
    const yap = o.yap || 0;
    if (yap > 0) { c.fillStyle = '#5A0E1C'; c.beginPath(); c.ellipse(6, 16, 5, 7 * yap, 0, 0, TAU); c.fill(); c.lineWidth = 2; c.stroke(); c.fillStyle = '#E2566B'; c.beginPath(); c.ellipse(6, 16 + 4 * yap, 3, 2.4 * yap, 0, 0, TAU); c.fill(); }
    else { c.lineWidth = 2; c.beginPath(); c.moveTo(1, 13); c.quadraticCurveTo(4, 16, 6, 12); c.quadraticCurveTo(8, 16, 11, 13); c.stroke(); }
    c.restore();
    // tremble lines
    if (tr > .3) { c.strokeStyle = 'rgba(40,20,40,.55)'; c.lineWidth = 2.4; for (const s2 of [-1, 1]) for (let i = 0; i < 2; i++) { const ph = (t * 6 + i * .5) % 1; c.globalAlpha = 1 - ph; c.beginPath(); c.arc(8, -20, 44 + 10 * i + 6 * ph, s2 > 0 ? -.6 : PI - .4, s2 > 0 ? .4 : PI + .6); c.stroke(); } c.globalAlpha = 1; }
    c.restore();
  }
  // the real baguette: golden crust, diagonal scores, highlight; br = break point (0..1 from the hand end, null = whole)
  function baguette(c, x, y, L, w, ang, o = {}) {
    c.save(); c.translate(x, y); c.rotate(ang); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .12);
    const l0 = o.from || 0, l1 = o.to ?? 1, x0 = l0 * L, x1 = l1 * L;
    const P = new Path2D(); const rr = w / 2;
    if (o.jag1) { P.moveTo(x0 + rr * (l0 ? 0 : 1), -rr); P.lineTo(x1, -rr); for (let i = 0; i <= 6; i++) P.lineTo(x1 + (i % 2 ? -8 : 4), -rr + i * w / 6); P.lineTo(x0 + rr, rr); P.arc(x0 + rr, 0, rr, PI / 2, PI * 1.5); }
    else if (o.jag0) { P.moveTo(x0, -rr); for (let i = 0; i <= 6; i++) P.lineTo(x0 + (i % 2 ? 8 : -4), -rr + i * w / 6); P.lineTo(x1 - rr, rr); P.arc(x1 - rr, 0, rr, PI / 2, -PI / 2, true); P.closePath(); }
    else { P.roundRect(x0, -rr, x1 - x0, w, rr); }
    const g = c.createLinearGradient(0, -rr, 0, rr); g.addColorStop(0, '#F2BE62'); g.addColorStop(.5, '#D88C34'); g.addColorStop(1, '#9A5A1C'); c.fillStyle = g; c.fill(P);
    c.save(); c.clip(P);
    for (let i = 0; i < 6; i++) { const cx = (i + .7) * L / 6.4; if (cx < x0 - 10 || cx > x1 + 10) continue; c.fillStyle = '#F8DDA0'; c.beginPath(); c.ellipse(cx, -.1 * w, L / 18, w * .12, -.5, 0, TAU); c.fill(); c.strokeStyle = 'rgba(120,60,10,.6)'; c.lineWidth = 1.6; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x0, -rr * .8, x1 - x0, w * .14);
    if (o.jag1 || o.jag0) { const bx = o.jag1 ? x1 : x0; c.fillStyle = '#F6E7C4'; c.beginPath(); c.ellipse(bx, 0, 7, rr * .9, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,160,90,.6)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(bx - 3 + 6 * hash(i), -rr * .6 + i * w * .2, 1.8, 0, TAU); c.fill(); } }
    c.restore(); c.strokeStyle = INK; c.lineWidth = Math.max(2, w * .1); c.stroke(P);
    c.restore();
  }
  function crumbs(c, x, y, u, seed, n = 12) {
    if (u <= 0 || u >= 1) return; c.save();
    for (let i = 0; i < n; i++) { const a = -PI / 2 + (hash(seed + i) - .5) * 2.6, v = 260 + 260 * hash(seed + i * 3), px = x + cos(a) * v * u, py = y + sin(a) * v * u + 1200 * u * u, s = 4 + 5 * hash(seed + i * 7);
      c.fillStyle = hash(seed + i * 5) > .5 ? '#E8A850' : '#F6E2B4'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.ellipse(px, py, s, s * .7, i, 0, TAU); c.fill(); c.stroke(); }
    c.restore();
  }
  const sweat = (c, x, y, s, a) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = s * .14; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x + s * .7, y, x, y + s * .5); c.quadraticCurveTo(x - s * .7, y, x, y - s); c.fill(); c.stroke(); c.restore(); };
  const shakeLines = (c, x, y, r, t, a) => { if (a <= 0) return; c.save(); c.strokeStyle = `rgba(30,10,40,${.6 * a})`; c.lineWidth = .03 * r; c.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const yy = y - .4 * r + i * .35 * r, xx = x + s * (1.18 * r + 6 * sin(t * 40 + i)); c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + s * .16 * r, yy - .05 * r); c.stroke(); } c.restore(); };

  // ---------- heroes ----------
  // common «alive» layer: breathing squash, blink, tremble (fear 0..1)
  function hero(c, id, o) {
    const t = o.t, f = o.fear || 0, br = sin(t * 3.1 + id.charCodeAt(0));
    const jx = f * 3.5 * sin(t * 94 + id.charCodeAt(0)), x = o.x + jx, y = o.y;
    const b2 = Object.assign({ id, x, y, r: o.r || R, t, sx: (1 - .018 * br) * (o.sx || 1), sy: (1 + .022 * br) * (o.sy || 1), lid: Math.max(o.lid || 0, blink(t, id.charCodeAt(0) % 7)), fear: f * .9 }, o);
    b2.x = x; b2.sx = (1 - .018 * br) * (o.sx || 1); b2.sy = (1 + .022 * br) * (o.sy || 1);
    FUF.ball(c, b2);
    if (f > .3) { shakeLines(c, x, y - (o.air || 0) - b2.r, b2.r, t, f); sweat(c, x - .75 * b2.r, y - (o.air || 0) - 1.45 * b2.r + 10 * ((t * 1.3) % 1) * b2.r / 145, .1 * b2.r, f); }
  }
  const look2 = (from, to) => { const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  function egypt(c, o) {
    const r = o.r || R;
    hero(c, 'EG', Object.assign({ flagDraw: FLAGS.EG, under: [nemesBack(o.t)], inside: [goldCollar], deep: .05 }, o, { over: [nemesCap(o.t), ...(o.over || [])] }));
  }
  function france(c, o) { hero(c, 'FR', Object.assign({ flagDraw: FLAGS.FR, inside: [mariniere], props: [thinMoustache], deep: .05 }, o, { over: [kerchief(o.t), beret(o.t), ...(o.over || [])] })); }
  function britain(c, o) { hero(c, 'GB', Object.assign({ flagDraw: FLAGS.GB, props: [monocle(o.t)], deep: .05 }, o, { over: [bowTie, ...(o.hat === false ? [] : [hatOn]), ...(o.over || [])] })); }
  function mexico(c, o) { hero(c, 'MX', Object.assign({ props: [bigMoustache(o.t)], deep: .05 }, o, { over: [serape(o.t), sombrero(o.t), ...(o.over || [])] })); }

  // ---------- wolf state (on the screen): anchor (x, y), k px/unit, rot (lean), jaw 0..1, eyes 0..1 ----------
  const WOLF0 = { x: 470, y: 800, k: 3.35, rot: .1, jaw: .25, eye: 1 };   // the frame-0 pose (the loop arrives here)
  function hookWolf(u) {   // scene 1: grows and leans forward, the jaw opens wider; snap at b2
    const g = ease.io(seg(u, 0, 1.25)), sn = pulse(u - b(2), .05, .18);
    return { x: WOLF0.x + 30 * g + 25 * sn, y: WOLF0.y - 10 * g, k: WOLF0.k + .45 * g + .25 * sn, rot: WOLF0.rot + .1 * g + .06 * sn, jaw: lerp(WOLF0.jaw, .65, g) + .35 * sn * (1 - .6 * seg(u, b(2) + .25, b(3))), eye: 1 + .6 * sn };
  }
  // the wolf beside a hero shadow: idle at the left; snap(u0) = a short lunge with the jaw clacking shut
  const WOLF_SIDE = { x: 275, y: 820, k: 2.45, rot: .04 };
  function sideWolf(u, t, lungeAt, o = {}) {
    const ln = lungeAt == null ? 0 : seg(u, lungeAt - .1, lungeAt) * (1 - ease.io(seg(u, lungeAt + .15, lungeAt + .5)));
    const jaw = lungeAt == null ? .35 + .15 * sin(t * 2.5) : u < lungeAt - .1 ? .35 + .5 * seg(u, lungeAt - .4, lungeAt - .1) : u < lungeAt ? lerp(.85, 0, seg(u, lungeAt - .03, lungeAt)) : lerp(0, .35, seg(u, lungeAt + .2, lungeAt + .6));
    return { x: WOLF_SIDE.x + (o.dx || 170) * ln, y: WOLF_SIDE.y - 10 * ln + 6 * sin(t * 1.6), k: WOLF_SIDE.k * (1 + .12 * ln) * (1 + .015 * sin(t * 2)), rot: WOLF_SIDE.rot + .12 * ln, jaw, eye: 1 + .7 * ln };
  }
  // W.chi (0..1) morphs the wolf point by point into the chihuahua's own small shadow at pose W.cp {x, y, k} (feet on the anchor)
  function drawWolf(c, W, a = 1) {
    const q = W.chi || 0;
    if (q <= 0) {
      sil(c, wolfPts(cl(W.jaw)), W.x, W.y, W.k, W.rot, 'rgba(255,60,120,A)', a);
      const [ex, ey] = at(W.x, W.y, W.k, W.rot, WOLF_EYE); glowEye(c, ex, ey, 5.2 * W.k, 'rgba(255,40,40,A)', a * cl(W.eye, 0, 1.6));
      return;
    }
    const C = W.cp, ax = lerp(W.x, C.x, q), ay = lerp(W.y, C.y, q), wp = wolfPts(cl(W.jaw));
    const pts = wp.map((p, i) => { const w = at(W.x, W.y, W.k, W.rot, p), h = at(C.x, C.y, C.k, 0, CHI_SIL[i]); return [lerp(w[0], h[0], q) - ax, lerp(w[1], h[1], q) - ay]; });
    sil(c, pts, ax, ay, 1, 0, 'rgba(255,60,120,A)', a);
    const we = at(W.x, W.y, W.k, W.rot, WOLF_EYE), ce = at(C.x, C.y, C.k, 0, CHI_EYE), ea = a * cl(W.eye, 0, 1.6) * (1 - seg(q, 0, .6));
    glowEye(c, lerp(we[0], ce[0], q), lerp(we[1], ce[1], q), lerp(5.2 * W.k, 4 * C.k, q), 'rgba(255,40,40,A)', ea);
  }

  // ---------- the scenes: each returns { cam, wolf, hs (hero shadow), pools, beams, actors[], wingOn } ----------
  const CAM0 = { s: 1, fx: 540, fy: 960 };
  const camHook = u => ({ s: 1 + .06 * ease.io(seg(u, 0, 1.6)), fx: 540 - 20 * ease.io(seg(u, 0, 1.6)), fy: 960 - 60 * ease.io(seg(u, 0, 1.6)), sh: 0 });
  const huddle = (t, k = 1) => ({ E: [HUD.E[0] + 14 * k, HUD.E[1]], F: [HUD.F[0], HUD.F[1]], B: [HUD.B[0] - 14 * k, HUD.B[1]] });
  // wing lamp → wolf: the chihuahua is held right at the lens; the light pool on the left of the screen
  const wingPool = (a = 1) => [400, 760, 620, .9 * a];

  function trioScared(c, t, u, focus, o = {}) {   // the three huddled and trembling (scene 1 and the end of the loop)
    const H = o.pos || huddle(t), lk = p => look2([p[0], p[1] - R], focus);
    const acts = [];
    acts.push({ y: H.E[1], d: c2 => egypt(c2, { x: H.E[0], y: H.E[1], t, fear: 1, rot: .1, mouth: 'wavyP', brow: 'worried', wide: .6, look: lk(H.E),
      over: [hand(1, .95, .1, 1.2, 'open'), hand(-1, -.9, -.2, -1.6, 'open')] }) });
    acts.push({ y: H.B[1], d: c2 => britain(c2, { x: H.B[0], y: H.B[1], t, fear: 1, rot: -.1, mouth: 'gaspP', brow: 'up', wide: .8, look: lk(H.B),
      over: [hand(-1, -.95, .1, -1.2, 'open'), hand(1, .9, -.3, 1.7, 'open')] }) });
    acts.push({ y: H.F[1] + 1, d: c2 => france(c2, { x: H.F[0], y: H.F[1], t, fear: 1, mouth: 'ohP', brow: 'worried', wide: .5, look: lk(H.F), sy: .96,
      over: [hand(-1, -.78, .42, -.9, 'open'), hand(1, .78, .42, .9, 'open')] }) });
    return acts;
  }
  const lampsIdle = (acts, aim = {}) => { for (const k of ['E', 'F', 'B']) if (aim[k] !== false) acts.push({ y: LAMP[k][1], d: c2 => lamp(c2, LAMP[k][0], LAMP[k][1], 1, aim[k] ?? -1.25 - (k === 'B' ? .55 : 0) + (k === 'E' ? .1 : 0), aim[k + 'on'] ?? .4) }); };

  function S1(t, u) {
    const W = hookWolf(u), cam = camHook(u), sn = pulse(u - b(2), .04, .14);
    cam.s += .08 * sn; cam.sh = 14 * (u > b(2) ? exp(-(u - b(2)) / .15) : 0);
    const acts = trioScared(null, t, u, [W.x + 120, W.y - 200]); lampsIdle(acts);
    return { cam, wolf: W, pools: [wingPool()], beams: [['wing', 1]], actors: acts };
  }
  // hero scene template: shadow morph between a «small» and a «big» silhouette, the hero holding the object at its lamp
  function heroShadow(A, Bp, q) { return A.map((p, i) => [lerp(p[0], Bp[i][0], q), lerp(p[1], Bp[i][1], q)]); }

  function S2(t, u) {   // EGYPT: cat → Sphinx (b0.2–b2), proud; b3 the wolf snaps → the Sphinx shrinks, the cat hisses and bolts
    const tS = b(3), grow = ease.io(seg(u, .2, 1.45)), shrink = ease.io(seg(u, tS + .02, tS + .4)), q = grow * (1 - shrink);
    const cam = { s: 1 + .2 * ease.o(seg(u, 0, .45)), fx: 540 + 40 * ease.o(seg(u, 0, .45)), fy: 960 + 40 * ease.o(seg(u, 0, .45)), sh: 0 };
    cam.s += .06 * pulse(u - tS, .04, .12); cam.sh = 12 * (u > tS ? exp(-(u - tS) / .15) : 0);
    const W = sideWolf(u, t, tS, { dx: 190 });
    const step = ease.io(seg(u, 0, .4)), ex = lerp(HUD.E[0], 445, step), ey = lerp(HUD.E[1], 1712, step);
    const lmp = LAMP.E, la = -1.05, L = lensOf(lmp[0], lmp[1], 1, la);
    const hissK = seg(u, tS + .02, tS + .15), leap = ease.io(seg(u, tS + .12, tS + .6)), held = u < tS + .12;
    // the cat held up on both palms above the nemes (local to the ball centre), lifted a little more as the Sphinx grows
    const rr = R * (1 + .06 * step), lift = .12 * grow * (1 - shrink), CL = [.03 * rr, (-1.36 - lift) * rr + 6 * sin(t * 3.1)];
    const cx = lerp(ex + CL[0], 1250, leap), cy = lerp(ey - rr + CL[1], 1500, leap) - 260 * 4 * leap * (1 - leap);
    // shadow: anchor between the lamp ray and the screen
    const S = [lerp(620, 668, grow), lerp(1000, 990, grow)], k = lerp(2.4, 2.25, grow) * (1 - .55 * shrink);
    const hs = { pts: heroShadow(CAT, SPHINX, q), x: S[0], y: S[1], k, rot: 0, glow: 'rgba(255,200,60,A)', a: 1 - leap, sx: -1, slits: seg(q, .7, 1), slitPts: NEMES_SLITS };
    const acts = [];
    const catO = { t, hiss: hissK * (1 - leap), blink: blink(t, 2), look: 1 };
    acts.push({ y: ey, d: c2 => egypt(c2, { x: ex, y: ey, t, r: rr, rot: .06 * step - .15 * hissK * (1 - leap * .5),
      mouth: u < tS ? (grow > .55 ? 'smirkT' : 'smugP') : 'gaspP', brow: u < tS ? 'sly' : 'up', wide: u < tS ? 0 : .7, fear: u > tS ? .6 : 0, squint: u < tS && grow > .55 ? .45 : .15,
      look: u < tS ? [.1, -1] : [.8, -.3],
      over: held ? [(c3, r) => { cat(c3, CL[0], CL[1], 1.7, Object.assign({ dir: -1, tailDown: 1, rot: -.04 * sin(t * 3.1) }, catO));
          GL(c3, -.96 * r, -.12 * r, CL[0] - .4 * r, CL[1] + 4, .34 * r, -.25, 'palmUp', { bend: -30 }); GL(c3, .96 * r, -.12 * r, CL[0] + .4 * r, CL[1] + 6, .34 * r, PI + .25, 'palmUp', { bend: 30 }); }]
        : [hand(1, 1.05, -.6, 1.6, 'open'), hand(-1, -1.0, -.5, -1.6, 'open')] }) });
    if (!held) acts.push({ y: ey + 2, d: c2 => cat(c2, cx, cy, 1.3, Object.assign({ rot: leap * .3, dir: 1 }, catO)) });
    lampsIdle(acts, { E: la, Eon: 1 });
    return { cam, wolf: W, hs, pools: [wingPool(.8), [S[0] + 40, S[1] - 160, 520, .8]], beams: [['wing', .7], ['E', 1, L, [S[0], S[1] - 120]]], actors: acts };
  }
  function S3(t, u) {   // FRANCE: baguette → sword (b0.15–b2), lunge at b2, the wolf bites the sword at b3 → the real baguette snaps
    const tL = b(2), tB = b(3), grow = ease.io(seg(u, .15, 1.4));
    const cam = { s: 1 + .2 * ease.o(seg(u, 0, .45)), fx: 560, fy: 1000 * ease.o(seg(u, 0, .45)) + 960 * (1 - ease.o(seg(u, 0, .45))), sh: 0 };
    cam.s += .04 * pulse(u - tL, .04, .1) + .07 * pulse(u - tB, .04, .12); cam.sh = 13 * (u > tB ? exp(-(u - tB) / .15) : 0);
    const W = sideWolf(u, t, tB, { dx: 120 });
    const step = ease.io(seg(u, 0, .4)), fx = lerp(HUD.F[0], 560, step), fy = lerp(HUD.F[1], 1730, step);
    const lunge = ease.io(seg(u, tL - .2, tL + .15)) * (1 - ease.io(seg(u, tB + .4, tB + .6)));
    const broke = u >= tB, fall = seg(u, tB, tB + .55);
    const swRot = -.05 - .22 * lunge;   // the shadow sword chops towards the wolf (left), staying near vertical (≤ 20°)
    const S = [lerp(715, 690, lunge), lerp(1040, 1060, lunge)], k = lerp(1.9, 2.5, grow);
    const hs = { pts: heroShadow(BAG, SWORD, grow), x: S[0], y: S[1], k, rot: swRot, glow: 'rgba(80,200,255,A)', a: 1, cutY: broke ? -95 : null, fall };
    const lmp = LAMP.F, la = -1.35, L = lensOf(lmp[0], lmp[1], 1, la);
    // real baguette in the right hand, held up like a rapier
    const bang = -1.35 - .55 * lunge, hx = .78 - .3 * lunge, hy = -1.0 + .15 * lunge;
    const acts = [];
    acts.push({ y: fy, d: c2 => {
      const rr = R * (1 + .06 * step), bx = fx + hx * rr, by = fy - rr + hy * rr - .0;
      france(c2, { x: fx, y: fy, t, r: rr, rot: -.12 * lunge, sx: 1 + .08 * lunge, sy: 1 - .06 * lunge,
        mouth: broke ? (u > tB + .3 ? 'flatP' : 'gaspP') : lunge > .3 ? 'yellT' : 'smugP', brow: broke ? 'worried' : lunge > .3 ? 'angry' : 'sly', wide: broke && u < tB + .3 ? .7 : 0,
        look: broke && u > tB + .3 ? [.4, -.9] : [-.4, -.9], lid: broke && u > tB + .35 ? .35 : 0,
        over: [hand(-1, -1.05, -.35 + .2 * lunge, -2.0, 'open'), (c3, r) => {
          const L0 = 250, w = 30;
          if (!broke) baguette(c3, hx * r, hy * r, L0, w, bang);
          else { baguette(c3, hx * r, hy * r, L0, w, bang, { to: .45, jag1: true }); }
          GL(c3, .82 * r, .22 * r, hx * r, hy * r, .34 * r, bang + PI / 2, 'fist');
        }] });
      if (broke) { const r2 = R * (1 + .06 * step), x0 = fx + hx * r2 + cos(bang) * 250 * .6, y0 = fy - r2 + hy * r2 + sin(bang) * 250 * .6, ff = ease.i(fall);
        const px = x0 - 60 * fall, py = lerp(y0, 1700, ff), rot = bang + 3.2 * fall;
        if (u < tB + 1.6) { ob(c2, 'baguette piece', px, py, 60); baguette(c2, px - cos(rot) * 70, py - sin(rot) * 70, 250, 30, rot, { from: .45, jag0: true }); }
        crumbs(c2, x0, y0, seg(u, tB, tB + .7), 17, 14); }
    } });
    lampsIdle(acts, { F: la, Fon: 1 });
    return { cam, wolf: W, hs, pools: [wingPool(.8), [S[0], S[1] - 300, 520, .8]], beams: [['wing', .7], ['F', 1, L, [S[0], S[1] - 260]]], actors: acts };
  }
  function S4(t, u) {   // BRITAIN: corgi → crowned lion (b0.1–b2), ROAR at b2; the wolf roars back at b3, fills the screen; lion deflates, Britain faints
    const tR = b(2), tW = b(3), grow = ease.io(seg(u, .1, 1.35)), defl = ease.io(seg(u, tW + .05, tW + .4)), q = grow * (1 - defl);
    const pull = ease.o(seg(u, tW, tW + .3));
    const cam = { s: 1 + .18 * ease.o(seg(u, 0, .45)) - .18 * pull, fx: lerp(600, 540, pull), fy: lerp(lerp(960, 990, ease.o(seg(u, 0, .45))), 960, pull), sh: 0 };
    cam.s += .06 * pulse(u - tR, .04, .12); cam.sh = Math.max(10 * (u > tR ? exp(-(u - tR) / .15) : 0) * (u < tW ? 1 : 0), 18 * (u > tW ? exp(-(u - tW) / .25) : 0));
    const big = ease.o(seg(u, tW - .05, tW + .2));
    const Ws = sideWolf(u, t, null), W = { x: lerp(Ws.x, 470, big), y: lerp(Ws.y, 860, big), k: lerp(Ws.k, 5.6, big), rot: lerp(Ws.rot, .05, big), jaw: u < tW - .05 ? Ws.jaw : 1, eye: 1 + .6 * big };
    const step = ease.io(seg(u, 0, .4)), faint = ease.i(seg(u, tW + .25, SC[3].t1 - SC[3].t0));
    const bx = lerp(lerp(HUD.B[0], 655, step), 735, faint), by = lerp(HUD.B[1], 1712, step);
    const S = [lerp(640, 620, grow) + 380 * ease.i(seg(u, tW + .3, tW + .62)), 1000], k = lerp(1.6, 2.6, grow);
    const hs = { pts: heroShadow(CORGI, LION, q), x: S[0], y: S[1], k: k * (1 - .25 * defl), rot: 0, glow: 'rgba(255,150,40,A)', a: 1, sx: -1, roar: u > tR - .05 && u < tW ? 1 : 0, lionEye: q > .7 };
    const lmp = LAMP.B, la = -1.95, L = lensOf(lmp[0], lmp[1], 1, la);
    const hatFly = seg(u, tW + .25, tW + 1.3);
    const acts = [];
    acts.push({ y: by, d: c2 => {
      const rr = R * (1 + .06 * step), scared = u > tW;
      britain(c2, { x: bx, y: by, t, r: rr, rot: -1.45 * faint + (scared ? .1 * sin(t * 40) * (1 - faint) : 0), hat: hatFly <= 0,
        mouth: faint > .2 ? 'dizzyP' : scared ? 'gaspP' : u > tR - .05 ? 'yellT' : 'smugP', brow: scared ? 'up' : u > tR - .05 ? 'angry' : 'sly', wide: scared ? 1 : 0, dizzy: faint > .3 ? 1 : 0, fear: scared ? .8 * (1 - faint) : 0,
        look: scared ? [-.7, -.6] : [-.1, -.9],
        over: [(c3, r) => {
          // the corgi lifted high over the top hat on both palms (under the chest and under the hind legs), paddling its legs
          if (!scared || u < tW + .2) { const CX = -.05 * r, CY = -2.2 * r + 8 * sin(t * 3.4) - (scared ? 20 * seg(u, tW, tW + .2) : 0);
            corgi(c3, CX, CY, 1.45, { t, blink: blink(t, 4), scared, dir: -1, rot: .05 * sin(t * 2.2) });
            GL(c3, -.96 * r, -.12 * r, CX - .42 * r, CY + 34, .34 * r, -.2, 'palmUp', { bend: -30 }); GL(c3, .96 * r, -.12 * r, CX + .42 * r, CY + 34, .34 * r, PI + .2, 'palmUp', { bend: 30 }); }
          else { hand(-1, -1.2, -.6, -2.2, 'open')(c3, r); hand(1, 1.2, -.6, 2.2, 'open')(c3, r); }
        }] });
      if (u > tW + .2) { const cq = ease.io(seg(u, tW + .2, tW + .7)); corgi(c2, lerp(bx - .05 * rr, 1260, cq), lerp(by - rr - 2.2 * rr, 1690, ease.o(cq)) - 120 * sin(PI * cq), 1.05, { t, scared: true, blink: 0, rot: .4 * sin(PI * cq) }); }
      if (hatFly > 0) { const hx = bx + 380 * hatFly - 40, hy = by - 2.1 * R - 520 * 4 * hatFly * (1 - hatFly) + 400 * hatFly * hatFly; ob(c2, 'top hat', hx, hy - 60, 70); topHat(c2, hx, hy, .95 * R, -.08 + 7 * hatFly); }
    } });
    lampsIdle(acts, { B: la, Bon: 1 });
    return { cam, wolf: W, hs, pools: [wingPool(.8 + .4 * big), [S[0] - 40, S[1] - 220, 520, .8 * (1 - .5 * big)]], beams: [['wing', .7 + .3 * big], ['B', 1, L, [S[0] - 40, S[1] - 200]]], actors: acts };
  }
  // the lamp knocked by fainting Britain turns left: beam aims from the screen towards the wing
  const knockAng = u => lerp(-1.95, -PI + .12, ease.io(seg(u, 0, 1.15)));
  function S5(t, u) {   // REVEAL (track drop): boom → the beam swings left, the camera follows it behind the curtain → Mexico + chihuahua at the lamp; b2 step-zoom
    const tZ = b(2), pan = ease.io(seg(u, .08, 1.2)), z = ease.o(seg(u, tZ, tZ + .45));
    const cam = { s: 1 + .85 * z + .04 * seg(u, tZ + .45, 3.1), fx: lerp(lerp(540, -150, pan), -195, z), fy: lerp(960, 1480, z), sh: 16 * exp(-u / .14) };
    const W = { x: 470, y: 860, k: 5.6 - .2 * seg(u, 0, 1), rot: .05, jaw: .9 - .5 * seg(u, 0, 1.4), eye: 1.4 };
    const ang = knockAng(u), BL = lensOf(LAMP.B[0] - 20, LAMP.B[1] - 10, 1, ang);
    const acts = [];
    // Britain lying fainted by its lamp
    acts.push({ y: LAMP.B[1] - 160, d: c2 => britain(c2, { x: 735, y: 1712, t, rot: -1.45, hat: false, mouth: 'dizzyP', dizzy: 1, brow: 'up', look: [0, 0], over: [hand(-1, -1.1, .3, -1, 'open'), hand(1, 1.1, .3, 1, 'open')] }) });
    acts.push({ y: LAMP.B[1], d: c2 => lamp(c2, LAMP.B[0] - 20, LAMP.B[1] - 10, 1, ang, 1) });
    acts.push({ y: HUD.F[1], d: c2 => france(c2, { x: HUD.F[0] + 15, y: HUD.F[1] + 60, t, mouth: 'ohP', brow: 'up', wide: .6, look: [-1, 0], over: [hand(-1, -.9, .1, -1, 'fist'), (c3, r) => baguette(c3, .8 * r, -.2 * r, 250, 30, -1.4, { to: .45, jag1: true }), hand(1, .8, -.2, 1, 'fist')] }) });
    acts.push({ y: HUD.E[1], d: c2 => egypt(c2, { x: HUD.E[0] - 20, y: HUD.E[1] + 40, t, mouth: 'gaspP', brow: 'up', wide: .6, look: [-1, 0], over: [hand(-1, -.9, .1, -1, 'open'), hand(1, .9, .1, 1, 'open')] }) });
    lampsIdle(acts, { B: false });
    wingActors(acts, t, u, { look: z > .5 ? [.6, -.2] : [.9, -.5], mouth: z > .5 ? 'smileT' : 'smugP', brow: 'up', yap: 0, beamOnMexico: pan });
    const beamTo = [lerp(200, MLAMP[0] + 40, pan), lerp(900, 1560, pan)];
    return { cam, wolf: W, pools: [wingPool(1.1)], beams: [['wing', 1], ['K', 1, BL, beamTo]], actors: acts, wingLight: 1 };
  }
  function wingActors(acts, t, u, o) {   // Mexico + the chihuahua at the big spotlight in the wing
    const MX = MXP, rr = 160;
    acts.push({ y: MLB[1], d: c2 => lamp(c2, MLB[0], MLB[1], MLS, MLA, 1) });
    // the arms that hold / pat the dog are drawn AFTER the wing lamp (so they pass in front of it), in the ball's own transform:
    // right arm: shoulder → palm under the dog's belly at the lens; left arm (pat): across the body → on the dog's head
    acts.push({ y: MLB[1] + 1, d: c2 => { const H2 = window.__mxHand, dogX = o.dogX ?? (MLAMP[0] + 30), dogY = o.dogY ?? (MLAMP[1] - 18);
      const M0 = c2.getTransform(), r = H2 ? H2.r : 0, s = .3 * r;
      if (H2) { c2.setTransform(...H2.m); GL(c2, .82 * r, .22 * r, H2.x, H2.y, s, -.05, 'palmUp'); c2.setTransform(M0); }   // palm under the belly (behind the dog)
      chi(c2, dogX, dogY, 1.1, { t, blink: blink(t, 5), yap: o.yap || 0, trem: o.trem ?? 1, look: o.dogLook ?? 0, headRot: o.dogHead || 0, earA: o.earA || 0, happy: o.dogHappy || 0 });
      // palm down on the dog's head: the arm comes from the upper right of the ball, outside the serape, and strokes back and forth
      if (H2 && H2.pat) { c2.setTransform(...H2.m); GL(c2, .98 * r, .5 * r, H2.px, H2.py, .26 * r, PI + .1 + .08 * sin(t * 9), 'palmUp', { bend: 170 }); c2.setTransform(M0); }
    } });
    acts.push({ y: MX[1], d: c2 => {
      const dogX = o.dogX ?? (MLAMP[0] + 30), dogY = o.dogY ?? (MLAMP[1] - 18), pat = o.pat > 0;
      mexico(c2, { id: 'MX', x: MX[0] + (o.dx || 0), y: MX[1], r: rr, t, rot: o.rot || 0, mouth: o.mouth || 'smugP', brow: o.brow || 'sly', look: o.look || [.8, -.5], happy: o.happy || 0,
        over: [...(pat ? [] : [hand(-1, o.lh ? o.lh[0] : -1.0, o.lh ? o.lh[1] : .2, -1.2, o.lhk || 'fist')]), (c3, r) => {
          const lx = dogX - (MX[0] + (o.dx || 0)), ly = dogY - (MX[1] - r);   // the dog in ball-local coords
          const Mm = c3.getTransform();
          window.__mxHand = { m: [Mm.a, Mm.b, Mm.c, Mm.d, Mm.e, Mm.f], r, x: lx - 4, y: ly + 50, pat, px: lx + 6 + 9 * sin(t * 9), py: ly - 50 + 4 * abs(cos(t * 9)) }; }] });
    } });
  }
  function bigLamp(c, t) {   // the big theatre spotlight on a tall stand (lens at MLAMP), pointing right
    const [lx, ly] = MLAMP; c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 5;
    c.strokeStyle = '#2E2A34'; c.lineWidth = 12; c.beginPath(); c.moveTo(lx - 60, ly + 10); c.lineTo(lx - 60, ly + 260); c.moveTo(lx - 60, ly + 260); c.lineTo(lx - 140, ly + 330); c.moveTo(lx - 60, ly + 260); c.lineTo(lx + 10, ly + 330); c.moveTo(lx - 60, ly + 260); c.lineTo(lx - 60, ly + 340); c.stroke();
    c.save(); c.translate(lx - 60, ly); c.rotate(-.12);
    const bg = c.createLinearGradient(0, -55, 0, 55); bg.addColorStop(0, '#6A6474'); bg.addColorStop(.45, '#2E2A34'); bg.addColorStop(1, '#141218'); c.fillStyle = bg; c.strokeStyle = INK; c.lineWidth = 5;
    c.beginPath(); c.roundRect(-110, -52, 150, 104, 16); c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, -60); c.lineTo(70, -70); c.lineTo(70, 70); c.lineTo(40, 60); c.closePath(); c.fill(); c.stroke();
    for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-96 + i * 18, -46); c.lineTo(-96 + i * 18, 46); c.stroke(); }
    c.fillStyle = '#FFF4D0'; c.beginPath(); c.ellipse(72, 0, 12, 62, 0, 0, TAU); c.fill(); c.strokeStyle = '#C99A3E'; c.lineWidth = 6; c.stroke();
    c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(76, 0, 0, 76, 0, 170); g.addColorStop(0, 'rgba(255,240,200,.9)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(76, 0, 170, 0, TAU); c.fill();
    c.restore(); c.restore();
  }
  function S6(t, u) {   // FINAL + LOOP: b0 «yap!» → the three scream and run off right; b1 Mexico shrugs; b2 pats the dog; b3 dog back at the lens → the wolf grows again, camera back to frame 0, the three creep back in
    const tY = 0.02, tSh = b(1), tP = b(2), tG = b(3), endU = SC[5].t1 - SC[5].t0;
    // ONE distance drives everything: away = 0 → the dog at the lens (the wolf), 1 → at Mexico's chest, clear of the lens (its own small
    // shadow). Pulled back 0.05–1.30 (1.25 s), returned b3 → end (1.23 s); the shadow morphs wolf ↔ chihuahua by the same number.
    const away = ease.io(seg(u, .05, 1.3)) * (1 - ease.io(seg(u, tG, endU)));
    // camera: wide until b1, step-zoom onto Mexico + the dog on b1 (easeOut 0.45 s), hold through the pat; from b3 back right to frame 0
    const zin = ease.o(seg(u, tSh, tSh + .45)), back = ease.o(seg(u, tG, endU)), ZC = { s: 1.7, fx: -250, fy: 1355 };
    const cz = { s: lerp(1, ZC.s, zin), fx: lerp(0, ZC.fx, zin), fy: lerp(960, ZC.fy, zin) };
    const cam = { s: lerp(cz.s, 1, back) + .05 * pulse(u - tY, .03, .12) + .02 * seg(u, tSh + .45, tG) * (1 - back), fx: lerp(cz.fx, 540, back), fy: lerp(cz.fy, 960, back), sh: 10 * exp(-Math.max(0, u - tY) / .12) };
    // the shadow: big pose (the yap wolf before b3, the frame-0 wolf after) ↔ the chihuahua pose low on the left of the screen
    const big = u < tG ? { x: 470, y: 860, k: 5.2, rot: .05, jaw: .4 + .6 * pulse(u - tY, .03, .2), eye: 1.2 } : WOLF0;
    const W = Object.assign({}, big, { chi: away, cp: { x: 215, y: 1194, k: .88 } });
    const acts = [];
    // the three: scream + run off right (0.08–0.9), then creep back in from the right (b3 → end) to the frame-0 huddle
    const run = ease.i(seg(u, .08, .9)), ret = ease.o(seg(u, tG + .1, endU));
    const H0 = huddle(t);
    const pos = (key, x0, dl) => { const rx = lerp(x0, 1400 + dl, run); return u < tG ? [rx, H0[key][1] + 0] : [lerp(1350 + dl, H0[key][0], ret), H0[key][1]]; };
    const E = pos('E', 150, 0), F = pos('F', 330, 120), Bq = pos('B', 510, 240);
    const hop = (k2) => 22 * abs(sin(u * 16 + k2)) * (run > 0 && run < 1 ? 1 : 0) + 10 * abs(sin(u * 11 + k2)) * (ret > 0 && ret < 1 ? 1 : 0);
    const scream = u < tG, lk = p => u < tG ? [-1, -.3] : look2([p[0], p[1] - R], [W.x, W.y - 300]);
    const fearK = u < tG ? 1 : 1;
    acts.push({ y: E[1], d: c2 => egypt(c2, { x: E[0], y: E[1], air: hop(0), t, fear: fearK, rot: scream ? .2 : .1 * ret, mouth: scream ? 'gaspP' : 'wavyP', brow: scream ? 'up' : 'worried', wide: scream ? 1 : .6, look: lk(E), over: [hand(1, .95, .1, 1.2, 'open'), hand(-1, -.9, -.2, -1.6, 'open')] }) });
    acts.push({ y: Bq[1], d: c2 => britain(c2, { x: Bq[0], y: Bq[1], air: hop(2), t, fear: fearK, hat: u > tG, rot: scream ? .2 : -.1 * ret, mouth: scream ? 'yellT' : 'gaspP', brow: 'up', wide: scream ? 1 : .8, look: lk(Bq), over: [hand(-1, -.95, .1, -1.2, 'open'), hand(1, .9, -.3, 1.7, 'open')] }) });
    acts.push({ y: F[1] + 1, d: c2 => france(c2, { x: F[0], y: F[1], air: hop(1), t, fear: fearK, rot: scream ? .2 : 0, mouth: scream ? 'wheeP' : 'ohP', brow: scream ? 'up' : 'worried', wide: scream ? 1 : .5, look: lk(F), sy: .96, over: [hand(-1, -.7, .5, -.5, 'fist'), hand(1, .7, .5, .5, 'fist')] }) });
    lampsIdle(acts);
    // Mexico steps back a little with the dog held at the chest (right palm under it), pats its head b1 → b3 (the other hand from above,
    // outside the serape); the dog squeezes its eyes shut, the ears press back; on b3 the dog goes back to the lens
    const pat = seg(u, tSh, tSh + .2) * (1 - seg(u, tG - .12, tG)), mdx = -60 * away;
    const L0 = [MLAMP[0] + 30, MLAMP[1] - 18], C0 = [MXP[0] + mdx + 125, MXP[1] - 160 + 36];   // dog at the lens / at the chest
    const dogX = lerp(L0[0], C0[0], away), dogY = lerp(L0[1], C0[1], away) - 40 * sin(PI * away);
    wingActors(acts, t, u, { dogX, dogY, dx: mdx, yap: pulse(u - tY, .03, .25) > .1 ? 1 : 0, trem: pat > .3 ? 0 : u < tY + .3 ? .3 : .6, mouth: pat > .3 ? 'smileT' : 'smugP', brow: pat > .3 ? 'up' : 'sly',
      happy: pat > .5 ? 1 : 0, look: u < .5 ? [1, -.1] : pat > .3 ? [.9, .2] : [.9, -.4], rot: -.06 * pat,
      pat, dogHappy: pat > .4 ? 1 : 0, earA: .75 * pat, dogLook: u < tSh ? 1 : -1, dogHead: -.18 * pat + .06 * pat * sin(t * 9) });
    // the foreground left curtain whips past in ≈0.15 s right after b3 (with the plain ×2 parallax it covered the regrowing wolf for ≈0.4 s)
    const curtFx = lerp(ZC.fx, 540, ease.io(seg(u, tG + .05, tG + .5)));
    return { cam, wolf: W, pools: [wingPool(1)], beams: [['wing', 1]], actors: acts, wingLight: 1, curtFx };
  }
  const SCN = [S1, S2, S3, S4, S5, S6];

  // ---------- draw ----------
  function draw(c, T, ks = 1) {
    T = Math.min(T, END - 1e-6);
    const S = sceneAt(T), u = T - S.t0, st = SCN[S.k](T, u), cam = st.cam;
    const s = Math.max(1, cam.s), hw = 540 / s, hh = 960 / s, fx = cl(cam.fx, WING + hw, 1080 - hw), fy = cl(cam.fy, hh, 1920 - hh);
    const shx = cam.sh ? cam.sh * (hash(Math.floor(T * 60)) - .5) * 2 : 0, shy = cam.sh ? cam.sh * (hash(Math.floor(T * 60) + 9) - .5) * 2 : 0;
    if (window.TL) TL.cam(s);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0A0208'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(ks, 0, 0, ks, 0, 0); c.translate(540 + shx, 960 + shy); c.scale(s, s); c.translate(-fx, -fy);
    wing(c, T);
    screenBg(c, T, st.pools);
    // shadows on the screen (clipped to the cloth)
    c.save(); c.beginPath(); c.rect(SCR.x0, SCR.y0, SCR.x1 - SCR.x0, SCR.y1 - SCR.y0); c.clip();
    const hs = st.hs;
    if (hs) {
      if (hs.cutY != null) {   // the sword bitten: a ragged «teeth» edge across the blade; the lower part stays, the bitten piece tumbles down
        const cutY = hs.cutY, A2 = p => at(hs.x, hs.y, hs.k, hs.rot, p);
        const teeth = []; for (let i = 0; i <= 14; i++) { const x = -21 + i * 3; teeth.push([x, cutY + (i % 2 ? -7 : 5) + 2 * sin(i * 2.3)]); }
        const zz = [[-200, cutY], ...teeth, [200, cutY]];
        const cp = new Path2D(); zz.forEach((p, i) => { const q = A2(p); i ? cp.lineTo(...q) : cp.moveTo(...q); }); cp.lineTo(...A2([200, 400])); cp.lineTo(...A2([-200, 400])); cp.closePath();
        c.save(); c.clip(cp); sil(c, hs.pts, hs.x, hs.y, hs.k, hs.rot, hs.glow, hs.a); c.restore();
        const fq = ease.i(hs.fall || 0); c.save(); c.translate(-200 * fq, 700 * fq); const [px, py] = A2([0, cutY]); c.translate(px, py); c.rotate(-1.4 * fq); c.translate(-px, -py);
        const cp2 = new Path2D(); zz.forEach((p, i) => { const q = A2(p); i ? cp2.lineTo(...q) : cp2.moveTo(...q); }); cp2.lineTo(...A2([200, -300])); cp2.lineTo(...A2([-200, -300])); cp2.closePath(); c.clip(cp2);
        sil(c, hs.pts, hs.x, hs.y, hs.k, hs.rot, hs.glow, hs.a * (1 - .7 * fq)); c.restore();
      } else sil(c, hs.pts, hs.x, hs.y, hs.k, hs.rot, hs.glow, hs.a, hs.sx || 1);
      if (hs.slits > 0) {   // light gaps: clip to thin round-ended strips, repaint the screen cloth there (no gold — a shadow has no colour)
        const P = new Path2D(), hw2 = 1.25 * hs.k;
        for (const line of hs.slitPts) { const q = line.map(p => at(hs.x, hs.y, hs.k, hs.rot, p, hs.sx || 1));
          for (let i = 1; i < q.length; i++) { const [x0, y0] = q[i - 1], [x1, y1] = q[i], d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d * hw2, ny = (x1 - x0) / d * hw2;
            P.moveTo(x0 + nx, y0 + ny); P.lineTo(x1 + nx, y1 + ny); P.lineTo(x1 - nx, y1 - ny); P.lineTo(x0 - nx, y0 - ny); P.closePath(); }
          for (const [x0, y0] of q) { P.moveTo(x0 + hw2, y0); P.arc(x0, y0, hw2, 0, TAU); } }
        c.save(); c.globalAlpha *= hs.slits * hs.a; c.clip(P); screenBg(c, T, st.pools); c.restore(); }
      if (hs.lionEye) { const [ex, ey] = at(hs.x, hs.y, hs.k, hs.rot, LION_EYE, hs.sx || 1); glowEye(c, ex, ey, 4.5 * hs.k, 'rgba(255,190,40,A)', 1); }
    }
    if (st.wolf) drawWolf(c, st.wolf);
    c.restore();
    screenFrame(c);
    floor(c, T);
    // beams (additive)
    for (const bm of st.beams) {
      if (bm[0] === 'wing') { const a = bm[1], L = MLAMP; beam(c, L, [460, 700], 420, .9 * a); motes(c, T, L, [460, 700], 380, a); }
      else { beam(c, bm[2], bm[3], 260, bm[1]); motes(c, T, bm[2], bm[3], 220, bm[1] * .8); }
    }
    // main warm spotlight from above on the stage
    c.save(); c.globalCompositeOperation = 'lighter'; const tg = c.createLinearGradient(540, 0, 540, 1900); tg.addColorStop(0, 'rgba(255,200,130,.16)'); tg.addColorStop(1, 'rgba(255,170,90,.04)'); c.fillStyle = tg;
    c.beginPath(); c.moveTo(470, 0); c.lineTo(610, 0); c.lineTo(1000, 1880); c.lineTo(80, 1880); c.closePath(); c.fill(); c.restore();
    const acts = st.actors.slice().sort((a, b2) => a.y - b2.y);
    for (const a of acts) { c.save(); a.d(c); c.restore(); }
    footlights(c, T);
    c.save(); c.translate(Math.max(0, 540 - (st.curtFx ?? fx)) * 2, 0); curtain(c, T, -1); c.restore(); curtain(c, T, 1); valance(c, T);
    c.setTransform(ks, 0, 0, ks, 0, 0);
    const g = c.createRadialGradient(540, 980, 520, 540, 980, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,0,10,.42)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  }

  const R3 = x => +x.toFixed(3);
  const tlMeta = () => {
    const A = (i, a, b2, name) => ({ start: R3(SC[i].t0 + a), end: R3(SC[i].t0 + b2), name });
    const actions = [A(0, 0, b(3), 'wolf shadow grows + jaw opens; trio trembles'),
      A(1, .2, 1.45, 'cat → sphinx shadow'), A(1, b(3) + .12, b(4) - .02, 'cat hisses + bolts'),
      A(2, .15, 1.4, 'baguette → sword shadow'), A(2, b(2) - .2, b(3), 'musketeer lunge'), A(2, b(3) + .05, b(4) - .02, 'sad look at the stub'),
      A(3, .1, 1.35, 'corgi → crowned lion shadow'), A(3, b(3) + .25, b(4), 'Britain faints, hat flies'),
      A(4, .08, 1.2, 'beam swings, camera follows behind the curtain'), A(4, b(2) + .45, b(5), 'chihuahua trembles, all frozen'),
      A(5, .08, .9, 'trio screams and runs off'), A(5, .05, 1.3, 'dog pulled from the lens: wolf shadow shrinks into a chihuahua'), A(5, b(1), b(3), 'pats the dog (eyes shut, ears back)'),
      A(5, b(3), SC[5].t1 - SC[5].t0, 'dog back at the lens: shadow grows into the wolf, trio creeps back')];
    const effects = [A(0, b(2) - .05, b(2) + .35, 'wolf snap: push + shake'), A(1, 0, .45, 'step zoom'), A(1, b(3) - .1, b(3) + .45, 'wolf lunge + sphinx shrinks + shake'),
      A(2, 0, .45, 'step zoom'), A(2, b(3) - .1, b(3) + .7, 'bite + baguette snaps + crumbs + shake'), A(3, 0, .45, 'step zoom'), A(3, b(2) - .05, b(2) + .3, 'lion roar push'),
      A(3, b(3) - .05, b(3) + .7, 'wolf roars: fills the screen, pull-out, lion deflates, corgi runs'), A(4, 0, .3, 'boom shake'), A(4, b(2), b(2) + .45, 'step zoom on the chihuahua'),
      A(5, 0, .3, 'yap push'), A(5, b(1), b(1) + .45, 'step zoom on Mexico + the dog')];
    return { end: R3(END), cuts: SC.slice(1).map(s => R3(s.t0)), actions, effects, firstEvent: 0, title: { present: false, required: false } };
  };
  if (window.TL) TL.setMeta(tlMeta());
  return { draw, tlMeta, sceneAt, END, SC, BT };
})();
