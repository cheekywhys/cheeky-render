// tools/arena/lib/set4.js — the 12 countries added for long_fusion_1_v2 (10.12): BT KE PT LK EG MN KR JM LB ZA CY PE.
// BASE: new exact flags KE LK MN ZA CY (BT LB = d2/fr_art.js, PE = d2/fu_art.js, EG KR JM PT = flags_set1/2), names, codes, idle faces.
// WARDROBE theme 'show' («на максимум» for the Fusion Show v2; other countries fall back to 'national'):
//   BT gho + the dragon Druk on the shoulder · KE Maasai shield + spear in the hands, bead collar, beaded headband ·
//   PT green barrete + knit scarf + a surfboard held at the side · LK a baby elephant beside (caparison, waving trunk) + jasmine garland ·
//   EG nemes + a camel beside, held on a rein · MN loovuuz fur hat + deel collar + a HORSE ridden (outfit.lift: the caller raises the ball) ·
//   KR K-pop: headset mic, sequinned jacket, lightstick · JM tam in the FLAG colours (green / gold / black) + dreads ·
//   LB a little cedar in a pot held at the side · ZA makarapa hard hat + flag scarf + vuvuzela · CY green olive wreath · PE chullo + poncho + a llama beside.
// outfit.busy = the hand(s) already holding something ('L' / 'R' / 'LR') — a scene's gesture arms must use the other one.
// Ball-local: r = radius, origin = ball centre, top of the ball y = −r, the ground y = +r.
(() => {
  const { INK, lerp } = ART, { TAU, hash } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const { grad, rgrad, stroke, starN, V3 } = CLIB.U;
  const P2 = () => new Path2D();
  const glove = (c, r, ax, ay, hx, hy, a, kind = 'fist', s = .3) => FUF.glove(c, ax * r, ay * r, hx * r, hy * r, s * r, a, kind);
  // ======================================================= FLAGS =======================================================
  // Kenya 2:3 — black / white / red / white / green 6:1:4:1:6, the Maasai shield and two crossed white spears
  function keShield(c, x, y, s, o = {}) {   // s = shield height
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
    if (o.spears !== false) for (const k of [-1, 1]) { c.save(); c.rotate(k * .62); c.strokeStyle = '#FFFFFF'; c.lineWidth = s * .04; c.beginPath(); c.moveTo(0, s * .6); c.lineTo(0, -s * .45); c.stroke();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(0, -s * .7); c.quadraticCurveTo(s * .07, -s * .52, 0, -s * .42); c.quadraticCurveTo(-s * .07, -s * .52, 0, -s * .7); c.fill(); c.restore(); }
    const w = s * .38, P = P2(); P.ellipse(0, 0, w / 2, s / 2, 0, 0, TAU);
    c.fillStyle = '#BB0000'; c.fill(P); c.save(); c.clip(P);
    c.fillStyle = '#000000'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * w * .52, 0, w * .26, s * .46, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#FFFFFF'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(0, k * s * .25, w * .07, s * .13, 0, 0, TAU); c.fill(); }
    c.beginPath(); c.ellipse(0, 0, w * .045, s * .06, 0, 0, TAU); c.fill(); c.restore();
    if (o.rim) { c.strokeStyle = INK; c.lineWidth = s * .03; c.stroke(P); }
    c.restore(); }
  const KE = (c, x, y, w, h, o = {}) => { const u = h / 18; [['#000000', 6], ['#FFFFFF', 1], ['#BB0000', 4], ['#FFFFFF', 1], ['#006600', 6]].reduce((a, [col, n]) => { c.fillStyle = col; c.fillRect(x, y + a * u, w, n * u + 1); return a + n; }, 0);
    if (o.ball) keShield(c, x + w * .75, y + h * .6, h * .5); else keShield(c, x + w * .5, y + h / 2, h * .8); };
  // Sri Lanka 1:2 — yellow border, green + saffron stripes at the hoist, the maroon panel with the golden lion holding a sword, 4 bo leaves
  function boLeaf(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, s * .5); c.bezierCurveTo(s * .55, s * .2, s * .4, -s * .35, 0, -s * .5); c.bezierCurveTo(-s * .4, -s * .35, -s * .55, s * .2, 0, s * .5); c.fill(); c.restore(); }
  function lkLion(c, x, y, s, col = '#FFBE29') {   // facing the hoist (left), s = height; the sword raised in the right forepaw
    c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.ellipse(s * .12, s * .1, s * .42, s * .2, 0, 0, TAU); c.fill();                 // body
    c.lineWidth = s * .09; for (const [a, b] of [[-.18, -.2], [.05, -.02], [.3, .28], [.48, .42]]) { c.beginPath(); c.moveTo(s * a, s * .2); c.lineTo(s * b, s * .5); c.stroke(); }   // legs
    c.lineWidth = s * .05; c.beginPath(); c.moveTo(s * .52, s * .02); c.quadraticCurveTo(s * .75, -s * .25, s * .62, -s * .38); c.stroke(); c.beginPath(); c.arc(s * .62, -s * .42, s * .06, 0, TAU); c.fill();   // tail
    c.beginPath(); c.arc(-s * .3, -s * .14, s * .2, 0, TAU); c.fill();                                // mane
    for (let i = 0; i < 9; i++) { const a = -PI * .2 + i * .42; c.beginPath(); c.arc(-s * .3 + cos(a) * s * .2, -s * .14 + sin(a) * s * .2, s * .07, 0, TAU); c.fill(); }
    c.beginPath(); c.ellipse(-s * .5, -s * .12, s * .1, s * .07, 0, 0, TAU); c.fill();               // snout
    c.lineWidth = s * .07; c.beginPath(); c.moveTo(-s * .24, s * .05); c.lineTo(-s * .5, -s * .05); c.stroke();   // raised forepaw
    c.lineWidth = s * .045; c.beginPath(); c.moveTo(-s * .52, -s * .02); c.lineTo(-s * .5, -s * .5); c.stroke();  // sword blade
    c.lineWidth = s * .04; c.beginPath(); c.moveTo(-s * .6, -s * .02); c.lineTo(-s * .42, -s * .02); c.stroke();   // hilt
    c.fillStyle = 'rgba(120,30,40,.6)'; c.beginPath(); c.arc(-s * .42, -s * .18, s * .025, 0, TAU); c.fill();      // eye
    c.restore(); }
  const LK = (c, x, y, w, h, o = {}) => { const b = h * .065; c.fillStyle = '#FFBE29'; c.fillRect(x, y, w, h);
    const iw = w - 2 * b, ih = h - 2 * b, sw = iw * .1; c.fillStyle = '#00534E'; c.fillRect(x + b, y + b, sw, ih); c.fillStyle = '#F7941D'; c.fillRect(x + b + sw, y + b, sw, ih);
    const mx = x + b + 2 * sw + b, mw = x + w - b - mx; c.fillStyle = '#8D153A'; c.fillRect(mx, y + b, mw, ih);
    c.fillStyle = '#FFBE29'; const L = ih * .16; for (const [u, v, a] of [[0, 0, -.8], [1, 0, .8], [0, 1, -2.35], [1, 1, 2.35]]) boLeaf(c, mx + L * .6 + u * (mw - L * 1.2), y + b + L * .6 + v * (ih - L * 1.2), L, a);
    lkLion(c, mx + mw * .5, y + h * .5, ih * .62); };
  // Mongolia 1:2 — red / blue / red, the Soyombo in gold on the hoist stripe
  function soyombo(c, x, y, s, col = '#FFD900') {   // s = total height
    c.save(); c.translate(x, y); c.fillStyle = col; const u = s / 10, w = u * 2.4;
    c.beginPath(); c.moveTo(0, -5 * u); c.quadraticCurveTo(u * .5, -4.3 * u, 0, -3.8 * u); c.quadraticCurveTo(-u * .5, -4.3 * u, 0, -5 * u); c.fill();    // flame tongues
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * u * .55, -4.6 * u); c.quadraticCurveTo(k * u * .9, -4.1 * u, k * u * .4, -3.75 * u); c.quadraticCurveTo(k * u * .25, -4.1 * u, k * u * .55, -4.6 * u); c.fill(); }
    c.beginPath(); c.arc(0, -3.1 * u, u * .55, 0, TAU); c.fill();                                   // sun
    c.beginPath(); c.arc(0, -2.05 * u, u * .75, 0, PI); c.arc(0, -2.45 * u, u * .75, PI, 0, true); c.fill();   // moon (crescent opening up)
    c.beginPath(); c.moveTo(-w / 2, -1.1 * u); c.lineTo(w / 2, -1.1 * u); c.lineTo(0, -.3 * u); c.closePath(); c.fill();   // triangle
    c.fillRect(-w / 2, -.1 * u, w, u * .45);                                                         // bar
    c.beginPath(); c.arc(0, 1.25 * u, u * .95, 0, TAU); c.fill();                                   // taijitu disc
    c.fillStyle = '#DA2032'; c.beginPath(); c.arc(0, 1.25 * u, u * .95, -PI / 2, PI / 2); c.arc(0, 1.725 * u, u * .475, PI / 2, -PI / 2); c.arc(0, .775 * u, u * .475, PI / 2, -PI / 2, true); c.fill();
    c.fillStyle = col; c.beginPath(); c.arc(0, .775 * u, u * .14, 0, TAU); c.fill(); c.fillStyle = '#DA2032'; c.beginPath(); c.arc(0, 1.725 * u, u * .14, 0, TAU); c.fill(); c.fillStyle = col;
    c.fillRect(-w / 2, 2.4 * u, w, u * .45); c.beginPath(); c.moveTo(-w / 2, 3.05 * u); c.lineTo(w / 2, 3.05 * u); c.lineTo(0, 3.85 * u); c.closePath(); c.fill();
    c.fillRect(-w / 2, 4.05 * u, w, u * .45);
    for (const k of [-1, 1]) c.fillRect(k * (w / 2 + u * .35) - u * .22, -1.1 * u, u * .44, 5.6 * u);   // the two pillars
    c.restore(); }
  const MN = (c, x, y, w, h, o = {}) => { V3(['#DA2032', '#015197', '#DA2032'])(c, x, y, w, h); soyombo(c, x + w / 6, y + h * .5, h * .8); };
  // South Africa 2:3 — the green Y with white (red/blue side) and gold (black side) fimbriations
  function ZA(c, x, y, w, h) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#E03C31'; c.fillRect(x, y, w, h / 2 + 1); c.fillStyle = '#001489'; c.fillRect(x, y + h / 2, w, h / 2);
    const xc = x + w * .4, Y = () => { c.beginPath(); c.moveTo(x - h * .2, y - h * .1); c.lineTo(xc, y + h / 2); c.lineTo(x + w + 2, y + h / 2); c.moveTo(x - h * .2, y + h * 1.1); c.lineTo(xc, y + h / 2); };
    c.lineJoin = 'miter'; c.miterLimit = 10; c.strokeStyle = '#FFFFFF'; c.lineWidth = h / 3; Y(); c.stroke(); c.strokeStyle = '#007749'; c.lineWidth = h / 5; Y(); c.stroke();
    // hoist triangles bounded by lines parallel to the arms (arm: (x−.2h, y−.1h) → (xc, y + h/2))
    const ux = xc - (x - h * .2), uy = h * .6, L = Math.hypot(ux, uy), nx = -uy / L, ny = ux / L, sx0 = x - h * .2, sy0 = y - h * .1;
    const tri = (d, col) => { const px = sx0 + nx * d, py = sy0 + ny * d, s = (y + h / 2 - py) / (uy / L), ax = px + s * ux / L, s2 = (x - px) / (ux / L), y0 = py + s2 * uy / L;
      c.fillStyle = col; c.beginPath(); c.moveTo(x - 1, y0); c.lineTo(ax, y + h / 2); c.lineTo(x - 1, y + h - (y0 - y)); c.closePath(); c.fill(); };
    tri(h / 10, '#FFB81C'); tri(h / 10 + h / 15, '#000000'); c.restore(); }
  // Cyprus 2:3 — white, the copper-orange island, two green olive branches
  const CY_ISL = [[-.95, .08], [-.86, -.12], [-.62, -.18], [-.42, -.32], [-.12, -.28], [.14, -.34], [.36, -.46], [.64, -.62], [1.0, -.88], [.78, -.52], [.52, -.22], [.42, .02], [.3, .26], [0, .4], [-.3, .46], [-.56, .36], [-.82, .3]];
  function cyIsland(c, cx, cy, hw, hh, col = '#D57800') { c.fillStyle = col; c.beginPath(); CY_ISL.forEach(([u, v], i) => { const X = cx + u * hw, Y = cy + v * hh; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.fill(); }
  function oliveBranch(c, x, y, L, a, col = '#4E5B31', o = {}) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = L * .04; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .5, -L * .12, L, 0); c.stroke();
    for (let i = 1; i < 7; i++) { const u = i / 7, bx = L * u, by = -L * .12 * 4 * u * (1 - u) * .5; for (const k of [-1, 1]) { c.save(); c.translate(bx, by); c.rotate(k * .7 + (o.t ? .08 * sin(o.t * 3 + i) : 0)); c.beginPath(); c.ellipse(L * .07, 0, L * .085, L * .03, 0, 0, TAU); c.fill(); if (o.ink) { c.strokeStyle = INK; c.lineWidth = L * .008; c.stroke(); c.strokeStyle = col; c.lineWidth = L * .04; } c.restore(); } }
    if (o.olives) { c.fillStyle = '#2A2A1A'; for (const u of [.3, .62, .85]) { c.beginPath(); c.ellipse(L * u, L * .07, L * .035, L * .045, .3, 0, TAU); c.fill(); } }
    c.restore(); }
  const CY = (c, x, y, w, h) => { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); cyIsland(c, x + w * .5, y + h * .4, w * .3, h * .3);
    oliveBranch(c, x + w * .5, y + h * .78, w * .24, PI + .35); oliveBranch(c, x + w * .5, y + h * .78, w * .24, -.35); };
  const NEW = { KE, LK, MN, ZA, CY };
  // id: [new flag or null (reuse), aspect, flag width on the ball, NAME, code, idle mouth, brows]
  const B = {
    BT: [null, 1.5, 1.15, 'BHUTAN', 'BHU', 'smileT', 'up'], KE: ['KE', 1.5, 1.15, 'KENYA', 'KEN', 'grin', 'up'],
    PT: [null, null, null, 'PORTUGAL', 'POR', 'wobble', 'worried'], LK: ['LK', 2, 1.3, 'SRI LANKA', 'SRI', 'smile', 'up'],
    EG: [null, null, null, 'EGYPT', 'EGY', 'tightT', 'sly'], MN: ['MN', 2, 1.4, 'MONGOLIA', 'MGL', 'grinT', 'flat'],
    KR: [null, null, null, 'SOUTH KOREA', 'KOR', 'smirkT', 'sly'], JM: [null, null, null, 'JAMAICA', 'JAM', 'grinT', 'up'],
    LB: [null, 1.5, 1.1, 'LEBANON', 'LBN', 'smugP', 'up'], ZA: ['ZA', 1.5, 1.2, 'SOUTH AFRICA', 'RSA', 'laughP', 'up'],
    CY: ['CY', 1.5, 1.15, 'CYPRUS', 'CYP', 'smileT', 'flat'], PE: [null, 1.5, 1.1, 'PERU', 'PER', 'laugh', 'up'] };
  for (const [id, [f, asp, ballw, name, code, mouth, brow]] of Object.entries(B))
    CLIB.add(id, Object.assign({ name, code, mouth, brow, set: 4 }, f ? { flag: NEW[f] } : {}, asp ? { asp } : {}, ballw ? { ballw } : {}));
  // ======================================================= WARDROBE 'show' =======================================================
  const inBall = (c, r, f) => { c.save(); c.beginPath(); c.arc(0, 0, r * .995, 0, TAU); c.clip(); f(); c.restore(); };
  const rim = (c, r, a0 = .1, a1 = PI - .1) => { c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.arc(0, 0, r * 1.015, a0, a1); c.stroke(); };
  // a knit football scarf round the bottom: cols = stripes, tail hangs on the left and flutters
  const knitScarf = (cols, fringe) => t => (c, r) => { c.save();
    const P = P2(); P.moveTo(-.88 * r, .42 * r); P.quadraticCurveTo(0, .8 * r, .88 * r, .42 * r); P.lineTo(.8 * r, .66 * r); P.quadraticCurveTo(0, 1.02 * r, -.8 * r, .66 * r); P.closePath();
    const stripes = (clip, x0, y0, x1, y1) => { c.save(); c.clip(clip); const n = cols.length * 3; for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); const u0 = i / n, u1 = (i + 1) / n;
      c.moveTo(x0 + (x1 - x0) * u0 - r, y0 + (y1 - y0) * u0 - r); c.lineTo(x0 + (x1 - x0) * u1 - r, y0 + (y1 - y0) * u1 - r); c.lineTo(x0 + (x1 - x0) * u1 + r, y0 + (y1 - y0) * u1 + r); c.lineTo(x0 + (x1 - x0) * u0 + r, y0 + (y1 - y0) * u0 + r); c.fill(); }
      c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = .015 * r; for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(i * .08 * r, -r); c.lineTo(i * .08 * r + .3 * r, 2 * r); c.stroke(); } c.restore(); };
    stripes(P, -r, .5 * r, r, .5 * r); c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(P);
    const f = sin(t * 4.5), T = P2(); T.moveTo(-.46 * r, .76 * r); T.quadraticCurveTo(-.6 * r, 1.0 * r, -.52 * r + f * .04 * r, 1.26 * r); T.lineTo(-.74 * r + f * .04 * r, 1.22 * r); T.quadraticCurveTo(-.78 * r, .92 * r, -.66 * r, .7 * r); T.closePath();
    c.save(); c.clip(T); cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(-r, (.7 + i * .56 / cols.length) * r, r, .56 / cols.length * r + 1); }); c.restore(); c.stroke(T);
    c.fillStyle = fringe || cols[0]; for (let i = 0; i < 5; i++) { const fx = -.74 * r + i * .05 * r + f * .04 * r; c.fillRect(fx, 1.22 * r - i * .008 * r, .025 * r, .1 * r); }
    c.restore(); };
  // ---------- BT: gho (plaid robe, white lagay cuffs = the V collar) + the dragon Druk perched on the right shoulder ----------
  const gho = t => (c, r) => { const P = P2(); P.moveTo(-r, .5 * r); P.quadraticCurveTo(0, .74 * r, r, .5 * r); P.lineTo(r, r); P.lineTo(-r, r); P.closePath();
    inBall(c, r, () => { c.fillStyle = '#9A1E28'; c.fill(P); c.save(); c.clip(P);
      c.strokeStyle = 'rgba(255,196,40,.85)'; c.lineWidth = .04 * r; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * .13 * r, .4 * r); c.lineTo(i * .13 * r, r); c.stroke(); }
      c.strokeStyle = 'rgba(20,110,60,.8)'; c.lineWidth = .03 * r; for (let j = 0; j < 5; j++) { c.beginPath(); c.moveTo(-r, (.66 + j * .085) * r); c.lineTo(r, (.66 + j * .085) * r); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-r, .5 * r, 2 * r, .05 * r); c.restore();
      c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(P);
      const W = P2(); W.moveTo(-.56 * r, .57 * r); W.lineTo(0, 1.0 * r); W.lineTo(.56 * r, .57 * r); W.lineTo(.4 * r, .6 * r); W.lineTo(0, .86 * r); W.lineTo(-.4 * r, .6 * r); W.closePath();
      c.fillStyle = '#FFFFFF'; c.fill(W); c.lineWidth = .025 * r; c.stroke(W);
      // kabney (ceremonial sash) over the left shoulder: a yellow-orange band in the flag's colours
      const K = P2(); K.moveTo(.55 * r, .5 * r); K.lineTo(.78 * r, .48 * r); K.lineTo(.25 * r, r); K.lineTo(.02 * r, r); K.closePath(); c.fillStyle = '#FFB81C'; c.fill(K); c.save(); c.clip(K); c.fillStyle = '#FF6A13'; c.fillRect(.25 * r, .4 * r, r, .7 * r); c.restore(); c.stroke(K); });
    rim(c, r, .3, PI - .3); };
  const druk = t => (c, r) => { c.save(); c.translate(.98 * r, -.86 * r); c.rotate(-.5); c.scale(-1, 1);   // head to the right, perched on the shoulder
    FRA.dragon(c, 1.9 * r, { t, wave: .45, col: '#FFFFFF', unit: 1.5 * r });
    c.restore();
    // its claws grip the shoulder
    c.save(); c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = .025 * r; for (const [x, y] of [[.62, -.84], [.86, -.62]]) { c.beginPath(); c.ellipse(x * r, y * r, .07 * r, .04 * r, .6, 0, TAU); c.fill(); c.stroke(); } c.restore(); };
  // ---------- KE: Maasai — bead collar (lower half), beaded headband with dangles, shield in the left hand, spear in the right ----------
  const beadCollar = t => (c, r) => { inBall(c, r, () => { const cols = ['#D8202A', '#FFFFFF', '#1E5FD0', '#FFC81A', '#18A048', '#FF7A1A'];
      cols.forEach((col, i) => { const rr = .98 - i * .07; c.strokeStyle = col; c.lineWidth = .07 * r; c.beginPath(); c.ellipse(0, .5 * r, rr * r, rr * .5 * r, 0, .18, PI - .18); c.stroke(); });
      c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 26; i++) { const a = .2 + i / 25 * (PI - .4); c.beginPath(); c.arc(cos(a) * .85 * r, .5 * r + sin(a) * .425 * r, .018 * r, 0, TAU); c.fill(); }
      c.strokeStyle = INK; c.lineWidth = .025 * r; c.beginPath(); c.ellipse(0, .5 * r, 1.01 * r, .505 * r, 0, .18, PI - .18); c.stroke(); c.beginPath(); c.ellipse(0, .5 * r, .56 * r, .28 * r, 0, .18, PI - .18); c.stroke(); }); };
  const beadBand = t => (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r * 1.02, PI * 1.12, PI * 1.88); c.arc(0, 0, r * .9, PI * 1.86, PI * 1.14, true); c.closePath();
    c.fillStyle = '#D8202A'; c.fill(); stroke(c, .03 * r);
    const cols = ['#FFFFFF', '#1E5FD0', '#FFC81A', '#18A048']; for (let i = 0; i < 16; i++) { const a = PI * 1.14 + i / 15 * PI * .72; c.fillStyle = cols[i % 4]; c.beginPath(); c.arc(cos(a) * .96 * r, sin(a) * .96 * r, .035 * r, 0, TAU); c.fill(); }
    for (const k of [-1, 1]) for (let j = 0; j < 4; j++) { const a = PI * 1.5 + k * (.42 + j * .07), x = cos(a) * .9 * r, y = sin(a) * .9 * r, sw = .03 * r * sin(t * 4 + j);
      c.strokeStyle = cols[j]; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sw, y + (.18 + j * .03) * r); c.stroke(); c.fillStyle = '#E8B90F'; c.beginPath(); c.arc(x + sw, y + (.2 + j * .03) * r, .025 * r, 0, TAU); c.fill(); }
    c.restore(); };
  const maasaiArms = t => (c, r) => { const sw = .04 * sin(t * 2.2);
    // spear (right hand, upright): wooden shaft, long leaf blade, metal butt
    c.save(); c.translate(1.12 * r, .1 * r); c.rotate(.08 + sw);
    c.strokeStyle = INK; c.lineWidth = .085 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, .95 * r); c.lineTo(0, -1.25 * r); c.stroke(); c.strokeStyle = '#7A4A22'; c.lineWidth = .05 * r; c.stroke();
    c.fillStyle = grad(c, -.08 * r, 0, .08 * r, 0, [[0, '#F2F4F8'], [1, '#8A92A0']]); c.beginPath(); c.moveTo(0, -1.85 * r); c.quadraticCurveTo(.12 * r, -1.5 * r, 0, -1.2 * r); c.quadraticCurveTo(-.12 * r, -1.5 * r, 0, -1.85 * r); c.fill(); stroke(c, .025 * r);
    c.fillStyle = '#8A92A0'; c.fillRect(-.03 * r, .9 * r, .06 * r, .25 * r); c.restore();
    glove(c, r, .85, .05, 1.1 + .1 * sw, -.08, .25, 'fist');
    // shield (left hand, at the side: the face stays clear)
    keShield(c, -1.12 * r, .12 * r, 1.25 * r, { rot: -.08 - sw * .5, spears: false, rim: true });
    glove(c, r, -.86, .15, -1.02, .2, -.3, 'fist'); };
  // ---------- PT: barrete (national) + knit scarf (green / red, gold fringe) + a surfboard held upright at the right ----------
  const surfboard = t => (c, r) => { c.save(); c.translate(1.2 * r, -.15 * r); c.rotate(.12 + .03 * sin(t * 1.8));
    const P = P2(); P.moveTo(0, -1.45 * r); P.bezierCurveTo(.36 * r, -1.0 * r, .34 * r, .8 * r, 0, 1.15 * r); P.bezierCurveTo(-.34 * r, .8 * r, -.36 * r, -1.0 * r, 0, -1.45 * r);
    c.fillStyle = grad(c, -.3 * r, 0, .3 * r, 0, [[0, '#FFFFFF'], [.5, '#F4F1E8'], [1, '#CFC8B6']]); c.fill(P); c.save(); c.clip(P);
    c.fillStyle = '#046A38'; c.fillRect(-.4 * r, -.2 * r, .8 * r, .22 * r); c.fillStyle = '#DA291C'; c.fillRect(-.4 * r, .02 * r, .8 * r, .22 * r);
    c.fillStyle = '#FFD21A'; c.beginPath(); c.arc(0, .02 * r, .09 * r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .015 * r; c.beginPath(); c.moveTo(0, -1.4 * r); c.lineTo(0, 1.1 * r); c.stroke(); c.restore();
    c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(P); c.fillStyle = INK; c.beginPath(); c.moveTo(0, .9 * r); c.lineTo(.08 * r, 1.12 * r); c.lineTo(-.08 * r, 1.12 * r); c.fill(); c.restore(); };
  const ptHold = t => (c, r) => glove(c, r, .86, .1, 1.04, .1, .2, 'fist');
  const ptScarf = knitScarf(['#046A38', '#DA291C', '#FFD21A'], '#FFD21A');
  // ---------- LK: a baby elephant on the left (caparison of the Perahera: red + gold), the trunk waves; jasmine garland ----------
  function elephant(c, x, y, s, t, o = {}) {   // (x, y) = ground under the feet, s = height; faces right
    c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); const sk = '#9AA0AE', skD = '#6E7484', tw = sin(t * 2.6);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const leg = (lx, ph) => { const k = .03 * s * sin(t * 2 + ph); c.fillStyle = skD; c.beginPath(); c.roundRect(lx - .09 * s + k, -.36 * s, .18 * s, .36 * s, .06 * s); c.fill(); stroke(c, .025 * s); c.fillStyle = '#E8E2D4'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(lx - .05 * s + i * .05 * s + k, -.02 * s, .022 * s, 0, PI, true); c.fill(); } };
    leg(-.38 * s, 1); leg(.12 * s, 2);
    c.fillStyle = rgrad(c, -.25 * s, -.65 * s, .05 * s, .6 * s, [[0, '#C2C8D4'], [1, sk]]); c.beginPath(); c.ellipse(-.15 * s, -.52 * s, .42 * s, .3 * s, 0, 0, TAU); c.fill(); stroke(c, .03 * s);
    c.strokeStyle = INK; c.lineWidth = .025 * s; c.beginPath(); c.moveTo(-.55 * s, -.55 * s); c.quadraticCurveTo(-.66 * s, -.45 * s + .03 * s * sin(t * 5), -.62 * s, -.36 * s); c.stroke();   // tail
    leg(-.28 * s, 3); leg(.24 * s, 4);
    // caparison on the back
    const C = P2(); C.moveTo(-.42 * s, -.74 * s); C.quadraticCurveTo(-.15 * s, -.86 * s, .14 * s, -.74 * s); C.lineTo(.18 * s, -.44 * s); C.quadraticCurveTo(-.15 * s, -.36 * s, -.46 * s, -.44 * s); C.closePath();
    c.fillStyle = '#C0102A'; c.fill(C); c.save(); c.clip(C); c.fillStyle = '#FFC81A'; c.fillRect(-.5 * s, -.5 * s, .7 * s, .06 * s); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((-.38 + i * .1) * s, -.65 * s, .025 * s, 0, TAU); c.fill(); } c.restore(); stroke(c, .025 * s);
    c.fillStyle = '#FFC81A'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo((-.44 + i * .09) * s, -.44 * s); c.lineTo((-.4 + i * .09) * s, -.38 * s); c.lineTo((-.36 + i * .09) * s, -.44 * s); c.fill(); }
    // head + ear + trunk
    c.save(); c.translate(.28 * s, -.62 * s); c.rotate(.05 * sin(t * 1.5));
    c.fillStyle = sk; c.beginPath(); c.ellipse(-.12 * s, .02 * s, .2 * s, .26 * s, -.3 + .12 * sin(t * 3), 0, TAU); c.fill(); stroke(c, .028 * s);   // ear flaps
    c.fillStyle = 'rgba(230,170,180,.5)'; c.beginPath(); c.ellipse(-.12 * s, .02 * s, .12 * s, .17 * s, -.3 + .12 * sin(t * 3), 0, TAU); c.fill();
    c.fillStyle = rgrad(c, .04 * s, -.08 * s, .02 * s, .3 * s, [[0, '#CED4DE'], [1, sk]]); c.beginPath(); c.arc(.08 * s, 0, .22 * s, 0, TAU); c.fill(); stroke(c, .028 * s);
    // head cloth (nettipattam): gold with red
    c.fillStyle = '#FFC81A'; c.beginPath(); c.moveTo(-.02 * s, -.2 * s); c.lineTo(.22 * s, -.2 * s); c.lineTo(.2 * s, .06 * s); c.lineTo(.1 * s, .14 * s); c.lineTo(0, .06 * s); c.closePath(); c.fill(); stroke(c, .02 * s);
    c.fillStyle = '#C0102A'; c.beginPath(); c.arc(.1 * s, -.06 * s, .035 * s, 0, TAU); c.fill();
    // trunk: waves up and down (hello)
    const T = [[.24 * s, .06 * s]]; for (let i = 1; i <= 6; i++) { const u = i / 6, a = .5 - 1.9 * u * (.5 + .5 * tw); T.push([T[i - 1][0] + cos(a) * .07 * s, T[i - 1][1] + sin(-a) * -.07 * s]); }
    c.strokeStyle = INK; c.lineWidth = .11 * s; c.beginPath(); T.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); c.strokeStyle = sk; c.lineWidth = .075 * s; c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(.2 * s, .1 * s); c.quadraticCurveTo(.3 * s, .14 * s, .32 * s, .1 * s); c.lineTo(.22 * s, .06 * s); c.fill(); stroke(c, .012 * s);   // tusk
    const bl = (t * .6) % 1 < .07; c.fillStyle = INK; if (bl) c.fillRect(.07 * s, -.03 * s, .06 * s, .012 * s); else { c.beginPath(); c.arc(.1 * s, -.02 * s, .028 * s, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(.11 * s, -.03 * s, .01 * s, 0, TAU); c.fill(); }
    c.restore(); c.restore(); }
  const lkElephant = t => (c, r) => elephant(c, -1.3 * r, r, 1.25 * r, t);
  const lkPat = t => (c, r) => glove(c, r, -.86, .05, -1.02 + .03 * sin(t * 5), -.2 + .04 * sin(t * 5), -.6, 'open');
  const garland = t => (c, r) => { inBall(c, r, () => { for (let i = 0; i < 22; i++) { const a = .25 + i / 21 * (PI - .5), x = cos(a) * .86 * r, y = .38 * r + sin(a) * .5 * r;
      c.fillStyle = i % 4 === 0 ? '#FF8C1A' : '#FFFDF4'; c.beginPath(); for (let k = 0; k < 5; k++) { const b = k / 5 * TAU + i; c.ellipse(x + cos(b) * .03 * r, y + sin(b) * .03 * r, .03 * r, .02 * r, b, 0, TAU); } c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .008 * r; c.stroke();
      c.fillStyle = '#E8B90F'; c.beginPath(); c.arc(x, y, .012 * r, 0, TAU); c.fill(); } }); };
  // ---------- EG: nemes (national) + a camel on the right, held on a rein ----------
  function camel(c, x, y, s, t, o = {}) {   // (x, y) = ground, s = height to the head top; faces left (towards the rider)
    c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); const fur = '#D9A55A', furD = '#B07E38'; c.lineCap = 'round'; c.lineJoin = 'round';
    const leg = (lx, ph, col) => { const k = .02 * s * sin(t * 1.8 + ph); c.strokeStyle = INK; c.lineWidth = .11 * s; c.beginPath(); c.moveTo(lx, -.48 * s); c.lineTo(lx + k, -.24 * s); c.lineTo(lx + k * .5, -.02 * s); c.stroke(); c.strokeStyle = col; c.lineWidth = .075 * s; c.stroke(); };
    leg(.24 * s, 1, furD); leg(-.18 * s, 2, furD);
    const B = P2(); B.moveTo(-.34 * s, -.5 * s); B.quadraticCurveTo(-.3 * s, -.78 * s, -.06 * s, -.82 * s); B.quadraticCurveTo(.08 * s, -.96 * s, .24 * s, -.8 * s); B.quadraticCurveTo(.44 * s, -.74 * s, .4 * s, -.48 * s); B.quadraticCurveTo(.04 * s, -.4 * s, -.34 * s, -.5 * s);
    c.fillStyle = grad(c, 0, -.95 * s, 0, -.4 * s, [[0, '#ECC07A'], [1, fur]]); c.fill(B); stroke(c, .025 * s);
    // saddle blanket in the flag's colours
    const S = P2(); S.moveTo(-.16 * s, -.86 * s); S.quadraticCurveTo(.06 * s, -.97 * s, .26 * s, -.84 * s); S.lineTo(.28 * s, -.58 * s); S.lineTo(-.18 * s, -.58 * s); S.closePath();
    c.save(); c.clip(S); [['#CE1126', -.97], ['#FFFFFF', -.78], ['#000000', -.68]].forEach(([col, yy]) => { c.fillStyle = col; c.fillRect(-.3 * s, yy * s, .7 * s, .2 * s); }); c.restore(); c.strokeStyle = INK; c.lineWidth = .02 * s; c.stroke(S);
    c.fillStyle = '#E8B90F'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((-.14 + i * .08) * s, -.57 * s, .018 * s, 0, TAU); c.fill(); }
    leg(.32 * s, 3, fur); leg(-.26 * s, 4, fur);
    c.strokeStyle = INK; c.lineWidth = .02 * s; c.beginPath(); c.moveTo(.4 * s, -.55 * s); c.quadraticCurveTo(.48 * s, -.48 * s + .02 * s * sin(t * 4), .46 * s, -.38 * s); c.stroke();
    // neck + head (nods, chews)
    const nod = .05 * sin(t * 1.7); c.save(); c.translate(-.3 * s, -.6 * s); c.rotate(nod);
    c.strokeStyle = INK; c.lineWidth = .16 * s; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-.2 * s, -.05 * s, -.18 * s, -.32 * s); c.stroke(); c.strokeStyle = fur; c.lineWidth = .12 * s; c.stroke();
    c.fillStyle = fur; c.beginPath(); c.ellipse(-.24 * s, -.38 * s, .14 * s, .08 * s, -.25, 0, TAU); c.fill(); stroke(c, .022 * s);
    c.fillStyle = furD; c.beginPath(); c.ellipse(-.12 * s, -.47 * s, .03 * s, .05 * s, .5, 0, TAU); c.fill(); stroke(c, .015 * s);
    const ch = .01 * s * sin(t * 9); c.strokeStyle = INK; c.lineWidth = .015 * s; c.beginPath(); c.moveTo(-.36 * s, -.35 * s + ch); c.quadraticCurveTo(-.3 * s, -.32 * s + ch, -.25 * s, -.34 * s); c.stroke();
    const bl = (t * .5 + .3) % 1 < .07; c.fillStyle = INK; if (bl) c.fillRect(-.24 * s, -.43 * s, .05 * s, .01 * s); else { c.beginPath(); c.arc(-.21 * s, -.42 * s, .022 * s, 0, TAU); c.fill(); }
    c.fillStyle = '#E8B90F'; c.beginPath(); c.arc(-.3 * s, -.36 * s, .018 * s, 0, TAU); c.fill();   // the rein ring
    c.restore(); c.restore();
    const hx = x + (o.flip ? -1 : 1) * (-.3 * s + cos(nod) * -.3 * s), hy = y - .6 * s - .36 * s; return [hx, hy]; }
  const egCamel = t => (c, r) => { camel(c, 1.75 * r, r, 1.5 * r, t); };
  const egRein = t => (c, r) => { const s = 1.5 * r, [hx, hy] = [1.75 * r - .3 * s - .3 * s, r - .6 * s - .36 * s];
    c.strokeStyle = '#7A1E10'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(1.0 * r, .12 * r); c.quadraticCurveTo(1.05 * r, .0, hx, hy); c.stroke(); glove(c, r, .86, .1, 1.0, .14, .4, 'fist'); };
  // ---------- MN: loovuuz (fox-fur brim, red pointed top, tassel) + deel collar + a horse (the ball rides: outfit.lift) ----------
  const loovuuz = t => (c, r) => { c.save(); c.translate(0, -.72 * r);
    const T = P2(); T.moveTo(-.55 * r, -.05 * r); T.quadraticCurveTo(-.3 * r, -.6 * r, .05 * r, -.86 * r); T.quadraticCurveTo(.3 * r, -.55 * r, .55 * r, -.05 * r); T.closePath();
    c.fillStyle = grad(c, -.5 * r, -.8 * r, .5 * r, 0, [[0, '#E83A3A'], [1, '#9A0E18']]); c.fill(T); stroke(c, .04 * r);
    c.strokeStyle = '#FFD21A'; c.lineWidth = .03 * r; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-.4 * r + i * .07 * r, -.12 * r - i * .17 * r); c.quadraticCurveTo(.05 * r, -.2 * r - i * .17 * r, .4 * r - i * .07 * r, -.12 * r - i * .17 * r); c.stroke(); }
    // fur brim
    const F = P2(); F.moveTo(-.84 * r, .14 * r); F.quadraticCurveTo(-.9 * r, -.2 * r, -.5 * r, -.2 * r); F.quadraticCurveTo(0, -.3 * r, .5 * r, -.2 * r); F.quadraticCurveTo(.9 * r, -.2 * r, .84 * r, .14 * r); F.quadraticCurveTo(0, .26 * r, -.84 * r, .14 * r);
    c.fillStyle = grad(c, 0, -.3 * r, 0, .2 * r, [[0, '#D88A3A'], [1, '#8A4A18']]); c.fill(F); c.save(); c.clip(F); c.strokeStyle = 'rgba(255,230,190,.35)'; c.lineWidth = .02 * r; for (let i = 0; i < 40; i++) { const px = (hash(i * 2.3) - .5) * 1.9 * r, py = (hash(i * 5.1) - .6) * .4 * r; c.beginPath(); c.moveTo(px, py); c.lineTo(px + .04 * r, py - .07 * r); c.stroke(); } c.restore(); stroke(c, .04 * r);
    // red silk tassels from the tip
    c.save(); c.translate(.05 * r, -.86 * r); c.fillStyle = '#FFD21A'; c.beginPath(); c.arc(0, 0, .06 * r, 0, TAU); c.fill(); stroke(c, .02 * r);
    for (let i = 0; i < 5; i++) { const sw = .06 * r * sin(t * 3 + i * .7); c.strokeStyle = '#E02030'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.15 * r + sw, .1 * r, (.2 + i * .04) * r + sw, (.3 + i * .03) * r); c.stroke(); }
    c.restore(); c.restore(); };
  const deel = t => (c, r) => { inBall(c, r, () => { const P = P2(); P.moveTo(-r, .56 * r); P.quadraticCurveTo(0, .78 * r, r, .56 * r); P.lineTo(r, r); P.lineTo(-r, r); P.closePath();
      c.fillStyle = '#1E4FB0'; c.fill(P); c.save(); c.clip(P); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .02 * r; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc((i - 6) * .2 * r, .9 * r, .08 * r, PI, TAU); c.stroke(); } c.restore();
      // the diagonal flap (enger) with gold brocade + the orange sash
      const E = P2(); E.moveTo(-.2 * r, .7 * r); E.quadraticCurveTo(.2 * r, .7 * r, .55 * r, .62 * r); E.lineTo(.6 * r, .74 * r); E.quadraticCurveTo(.2 * r, .84 * r, -.14 * r, .82 * r); E.closePath(); c.fillStyle = '#FFD21A'; c.fill(E); c.strokeStyle = INK; c.lineWidth = .02 * r; c.stroke(E);
      c.fillStyle = '#FF8C1A'; c.fillRect(-r, .9 * r, 2 * r, .1 * r); c.fillStyle = '#E8B90F'; for (const x of [.3, .42]) { c.beginPath(); c.arc(x * r, .7 * r, .025 * r, 0, TAU); c.fill(); }
      c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(P); }); rim(c, r, .4, PI - .4); };
  function horse(c, x, y, s, t, o = {}) {   // (x, y) = the saddle top, s = body length; ground = y + .95 s; faces right
    c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); const coat = '#8A5226', coatD = '#5E3416', mane = '#2A1A10', g = o.gallop ? t * 9 : 0, st = o.gallop ? 1 : .15;
    c.lineCap = 'round'; c.lineJoin = 'round';
    const leg = (lx, ph, col) => { const a = st * .45 * sin(g + ph), kx = lx + sin(a) * .26 * s, ky = .22 * s + cos(a) * .26 * s, bx = kx + sin(a * 1.8 - .3 * st) * .26 * s, by = ky + .3 * s;
      c.strokeStyle = INK; c.lineWidth = .1 * s; c.beginPath(); c.moveTo(lx, .14 * s); c.lineTo(kx, ky); c.lineTo(bx, by); c.stroke(); c.strokeStyle = col; c.lineWidth = .07 * s; c.stroke();
      c.fillStyle = '#2A2420'; c.beginPath(); c.ellipse(bx + .02 * s, by + .02 * s, .055 * s, .035 * s, 0, 0, TAU); c.fill(); };
    leg(.34 * s, 0, coatD); leg(-.32 * s, 2.2, coatD);
    c.fillStyle = grad(c, 0, -.1 * s, 0, .3 * s, [[0, '#A8682E'], [1, coat]]); c.beginPath(); c.ellipse(0, .12 * s, .5 * s, .2 * s, 0, 0, TAU); c.fill(); stroke(c, .022 * s);
    // tail
    c.fillStyle = mane; c.beginPath(); c.moveTo(-.48 * s, .02 * s); c.quadraticCurveTo(-.72 * s, .1 * s + .05 * s * sin(t * 5), -.66 * s, .42 * s); c.quadraticCurveTo(-.56 * s, .2 * s, -.46 * s, .12 * s); c.fill(); stroke(c, .015 * s);
    leg(.42 * s, 3.1, coat); leg(-.24 * s, 1.1, coat);
    // saddle cloth (blue, gold trim)
    c.fillStyle = '#1E4FB0'; c.beginPath(); c.moveTo(-.26 * s, -.06 * s); c.lineTo(.22 * s, -.06 * s); c.lineTo(.26 * s, .2 * s); c.lineTo(-.3 * s, .2 * s); c.closePath(); c.fill(); stroke(c, .015 * s); c.fillStyle = '#FFD21A'; c.fillRect(-.3 * s, .17 * s, .56 * s, .03 * s);
    // neck + head
    const nod = .06 * sin(g * .5 + t * 1.3); c.save(); c.translate(.42 * s, .02 * s); c.rotate(nod);
    // neck: a thick arched column going up-forward, outside the rider
    const N = P2(); N.moveTo(-.06 * s, .16 * s); N.quadraticCurveTo(.02 * s, -.2 * s, .2 * s, -.42 * s); N.lineTo(.34 * s, -.36 * s); N.quadraticCurveTo(.2 * s, -.1 * s, .16 * s, .14 * s); N.closePath();
    c.fillStyle = grad(c, 0, -.4 * s, 0, .15 * s, [[0, '#A8682E'], [1, coat]]); c.fill(N); stroke(c, .02 * s);
    c.fillStyle = mane; for (let i = 0; i < 8; i++) { const u = i / 7, mx = lerp(-.05, .18, u) * s, my = lerp(.08, -.44, u) * s; c.beginPath(); c.ellipse(mx - .03 * s, my, .06 * s, .035 * s, -.9 + .2 * sin(t * 4 + i), 0, TAU); c.fill(); }
    // head: long, the muzzle down-forward; ears, eye, nostril, bridle
    c.save(); c.translate(.27 * s, -.42 * s); c.rotate(.75);
    const Hd = P2(); Hd.moveTo(-.07 * s, -.06 * s); Hd.quadraticCurveTo(.06 * s, -.11 * s, .26 * s, -.07 * s); Hd.quadraticCurveTo(.36 * s, -.03 * s, .34 * s, .05 * s); Hd.quadraticCurveTo(.3 * s, .1 * s, .2 * s, .08 * s); Hd.quadraticCurveTo(.05 * s, .11 * s, -.07 * s, .07 * s); Hd.closePath();
    c.fillStyle = grad(c, 0, -.1 * s, 0, .1 * s, [[0, '#B47436'], [1, coat]]); c.fill(Hd); stroke(c, .02 * s);
    c.fillStyle = '#F2E6D0'; c.beginPath(); c.ellipse(.12 * s, -.02 * s, .1 * s, .022 * s, -.1, 0, TAU); c.fill();   // white blaze
    c.fillStyle = '#3A2010'; c.beginPath(); c.ellipse(.3 * s, .02 * s, .02 * s, .015 * s, 0, 0, TAU); c.fill();
    for (const k of [0, 1]) { c.save(); c.translate((-.04 + k * .04) * s, -.06 * s); c.rotate(-1.9 + k * .3 + .12 * sin(t * 2.5 + k)); c.fillStyle = coat; c.beginPath(); c.moveTo(-.025 * s, 0); c.lineTo(0, -.1 * s); c.lineTo(.025 * s, 0); c.closePath(); c.fill(); stroke(c, .012 * s); c.restore(); }
    const bl = (t * .45 + .2) % 1 < .07; c.fillStyle = INK; if (bl) c.fillRect(.02 * s, -.04 * s, .05 * s, .01 * s); else { c.beginPath(); c.arc(.04 * s, -.035 * s, .022 * s, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(.047 * s, -.042 * s, .008 * s, 0, TAU); c.fill(); }
    c.strokeStyle = '#E02030'; c.lineWidth = .022 * s; c.beginPath(); c.moveTo(.0, -.07 * s); c.lineTo(.02 * s, .08 * s); c.moveTo(.0, .0); c.lineTo(.26 * s, .03 * s); c.stroke();   // bridle
    c.restore(); c.restore(); c.restore(); }
  const mnHorse = (lift, gallop) => t => (c, r) => horse(c, -.15 * r, .92 * r, 2.6 * r, t, { gallop });
  const mnReins = t => (c, r) => { c.strokeStyle = '#E02030'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(.7 * r, .3 * r); c.quadraticCurveTo(1.2 * r, .5 * r, 1.72 * r, .02 * r); c.stroke(); glove(c, r, .86, .12, .78, .34, .6, 'fist'); };
  // ---------- KR: K-pop — headset mic (boom on the left cheek, clear of the mouth), sequinned jacket, lightstick ----------
  const headset = t => (c, r) => { c.save(); c.strokeStyle = INK; c.lineWidth = .07 * r; c.beginPath(); c.arc(0, -.05 * r, 1.03 * r, PI * 1.08, PI * 1.92); c.stroke(); c.strokeStyle = '#3A3A44'; c.lineWidth = .04 * r; c.stroke();
    for (const k of [-1, 1]) { c.fillStyle = grad(c, k * .9 * r, -.2 * r, k * 1.1 * r, .1 * r, [[0, '#55555F'], [1, '#18181E']]); c.beginPath(); c.ellipse(k * .98 * r, -.1 * r, .1 * r, .17 * r, 0, 0, TAU); c.fill(); stroke(c, .03 * r);
      c.fillStyle = `rgba(80,200,255,${.6 + .4 * sin(t * 6 + k)})`; c.beginPath(); c.arc(k * .98 * r, -.1 * r, .035 * r, 0, TAU); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = .04 * r; c.beginPath(); c.moveTo(-.94 * r, .0); c.quadraticCurveTo(-.86 * r, .34 * r, -.6 * r, .34 * r); c.stroke(); c.strokeStyle = '#2A2A32'; c.lineWidth = .022 * r; c.stroke();
    c.fillStyle = '#1A1A20'; c.beginPath(); c.ellipse(-.56 * r, .34 * r, .06 * r, .045 * r, 0, 0, TAU); c.fill(); stroke(c, .015 * r); c.restore(); };
  const kpopJacket = t => (c, r) => { inBall(c, r, () => { const P = P2(); P.moveTo(-r, .52 * r); P.quadraticCurveTo(0, .74 * r, r, .52 * r); P.lineTo(r, r); P.lineTo(-r, r); P.closePath();
      c.fillStyle = grad(c, -r, .5 * r, r, r, [[0, '#2A2A3A'], [.5, '#0C0C14'], [1, '#22223A']]); c.fill(P); c.save(); c.clip(P);
      for (let i = 0; i < 70; i++) { const px = (hash(i * 1.7) - .5) * 2 * r, py = (.5 + hash(i * 4.9) * .5) * r, k = .5 + .5 * sin(t * 7 + i * 1.3); c.fillStyle = `rgba(${i % 3 ? '220,225,255' : '255,120,220'},${.35 + .6 * k})`; c.beginPath(); c.arc(px, py, .018 * r, 0, TAU); c.fill(); }
      c.restore(); c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(P);
      // white shirt V + gold chain
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-.3 * r, .64 * r); c.lineTo(0, .98 * r); c.lineTo(.3 * r, .64 * r); c.closePath(); c.fill(); c.lineWidth = .02 * r; c.stroke();
      c.strokeStyle = '#F2C230'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(-.22 * r, .66 * r); c.quadraticCurveTo(0, .86 * r, .22 * r, .66 * r); c.stroke(); }); rim(c, r, .35, PI - .35); };
  const lightstick = t => (c, r) => { const w = .15 * sin(t * 4.2); c.save(); c.translate(1.12 * r, -.35 * r); c.rotate(.25 + w);
    c.fillStyle = '#E8E8F0'; c.beginPath(); c.roundRect(-.05 * r, 0, .1 * r, .45 * r, .03 * r); c.fill(); stroke(c, .025 * r);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, 0, -.15 * r, 0, .4 * r, [[0, 'rgba(255,140,230,.7)'], [1, 'rgba(255,140,230,0)']]); c.beginPath(); c.arc(0, -.15 * r, .4 * r, 0, TAU); c.fill(); c.restore();
    c.fillStyle = rgrad(c, -.04 * r, -.2 * r, .01 * r, .17 * r, [[0, '#FFFFFF'], [.5, '#FF8CE0'], [1, '#C040B0']]); c.beginPath(); c.arc(0, -.13 * r, .16 * r, 0, TAU); c.fill(); stroke(c, .025 * r);
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(0, -.22 * r); c.bezierCurveTo(.08 * r, -.3 * r, .14 * r, -.16 * r, 0, -.06 * r); c.bezierCurveTo(-.14 * r, -.16 * r, -.08 * r, -.3 * r, 0, -.22 * r); c.fill();   // heart
    c.restore(); glove(c, r, .86, 0, 1.08 + .05 * w, .02, .2 + w, 'fist'); };
  // ---------- JM: tam in the FLAG colours (green / gold / black knit) + dreads (national) ----------
  const jmTam = t => (c, r) => { c.save(); c.translate(.05 * r, -.86 * r); c.rotate(.06 * sin(t * 1.6));
    const P = P2(); P.moveTo(-.7 * r, .1 * r); P.bezierCurveTo(-1.0 * r, -.58 * r, .32 * r, -.9 * r, .86 * r, -.26 * r); P.quadraticCurveTo(.88 * r, .02 * r, .68 * r, .12 * r); P.quadraticCurveTo(0, 0, -.7 * r, .1 * r);
    c.save(); c.clip(P); [['#009B3A', -.9], ['#FED100', -.62], ['#000000', -.4], ['#FED100', -.18], ['#009B3A', -.04]].forEach(([col, y]) => { c.fillStyle = col; c.fillRect(-1.1 * r, y * r, 2.2 * r, .3 * r); });
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = .02 * r; for (let i = -9; i < 10; i++) { c.beginPath(); c.moveTo(i * .1 * r, -.9 * r); c.lineTo(i * .1 * r + .06 * r, .2 * r); c.stroke(); } c.restore();
    c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(P);
    c.fillStyle = '#000000'; c.beginPath(); c.roundRect(-.7 * r, .0, 1.4 * r, .13 * r, .05 * r); c.fill(); c.strokeStyle = INK; c.stroke(); c.fillStyle = '#FED100'; for (let i = 0; i < 9; i++) { c.fillRect((-.64 + i * .15) * r, .045 * r, .07 * r, .04 * r); }
    c.restore(); };
  // ---------- LB: a little cedar in a terracotta pot, held at the right ----------
  const lbCedar = t => (c, r) => { c.save(); c.translate(1.18 * r, .55 * r);
    FRA.cedarTree(c, 0, -.28 * r, 1.45 * r, { sway: .04 * sin(t * 1.6) });
    const P = P2(); P.moveTo(-.3 * r, -.3 * r); P.lineTo(.3 * r, -.3 * r); P.lineTo(.22 * r, .3 * r); P.lineTo(-.22 * r, .3 * r); P.closePath();
    c.fillStyle = grad(c, -.3 * r, 0, .3 * r, 0, [[0, '#E08A50'], [1, '#A04A20']]); c.fill(P); stroke(c, .035 * r);
    c.fillStyle = '#ED1C24'; c.fillRect(-.27 * r, -.18 * r, .54 * r, .06 * r); c.fillStyle = '#FFFFFF'; c.fillRect(-.26 * r, -.12 * r, .52 * r, .06 * r); c.fillStyle = '#ED1C24'; c.fillRect(-.255 * r, -.06 * r, .51 * r, .06 * r);
    c.fillStyle = '#C0603A'; c.beginPath(); c.roundRect(-.34 * r, -.36 * r, .68 * r, .1 * r, .03 * r); c.fill(); stroke(c, .03 * r); c.restore();
    glove(c, r, .86, .2, .92, .5, .2, 'open'); };
  // ---------- ZA: makarapa (decorated miner's hard hat), flag scarf, vuvuzela ----------
  const makarapa = t => (c, r) => { c.save(); c.translate(0, -.66 * r);
    c.fillStyle = '#FFB81C'; c.beginPath(); c.ellipse(0, .06 * r, .98 * r, .16 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    const P = P2(); P.moveTo(-.8 * r, .06 * r); P.bezierCurveTo(-.84 * r, -.66 * r, .84 * r, -.66 * r, .8 * r, .06 * r); P.quadraticCurveTo(0, 0, -.8 * r, .06 * r);
    c.fillStyle = grad(c, -.6 * r, -.5 * r, .6 * r, .1 * r, [[0, '#FFE070'], [.5, '#FFC21A'], [1, '#C88A00']]); c.fill(P); c.save(); c.clip(P);
    c.fillStyle = '#007749'; c.fillRect(-.06 * r, -.6 * r, .12 * r, .7 * r); c.fillStyle = '#E03C31'; c.beginPath(); c.arc(-.42 * r, -.2 * r, .12 * r, 0, TAU); c.fill(); c.fillStyle = '#001489'; c.beginPath(); c.arc(.42 * r, -.2 * r, .12 * r, 0, TAU); c.fill(); c.restore(); stroke(c, .045 * r);
    // cut-out «horns» + a little cardboard hand on top, they wobble
    for (const k of [-1, 1]) { c.save(); c.translate(k * .5 * r, -.36 * r); c.rotate(k * (.5 + .06 * sin(t * 6 + k))); c.fillStyle = k < 0 ? '#E03C31' : '#001489'; c.beginPath(); c.moveTo(-.1 * r, 0); c.lineTo(0, -.42 * r); c.lineTo(.1 * r, 0); c.closePath(); c.fill(); stroke(c, .025 * r); c.restore(); }
    c.save(); c.translate(0, -.5 * r); c.rotate(.08 * sin(t * 5)); c.fillStyle = '#000000'; c.fillRect(-.04 * r, -.3 * r, .08 * r, .3 * r); c.fillStyle = '#FFB81C'; c.beginPath(); c.arc(0, -.36 * r, .12 * r, 0, TAU); c.fill(); stroke(c, .025 * r); c.fillStyle = '#007749'; starN(c, 0, -.36 * r, .07 * r, 5, .45); c.fill(); c.restore();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -.05 * r, .09 * r, 0, TAU); c.fill(); stroke(c, .02 * r); c.restore(); };
  const zaScarf = knitScarf(['#007749', '#FFB81C', '#E03C31', '#001489', '#000000'], '#FFB81C');
  const vuvuzela = (blow = 0) => t => (c, r) => { c.save(); c.translate(.72 * r, .42 * r); c.rotate(-.75 + .05 * sin(t * 2));
    const L = 1.7 * r, P = P2(); P.moveTo(0, -.03 * r); P.lineTo(L, -.22 * r); P.quadraticCurveTo(L + .05 * r, 0, L, .22 * r); P.lineTo(0, .03 * r); P.closePath();
    c.fillStyle = grad(c, 0, -.2 * r, 0, .2 * r, [[0, '#58D068'], [.5, '#18A038'], [1, '#0A6A20']]); c.fill(P); c.save(); c.clip(P); c.fillStyle = '#FFB81C'; for (let i = 1; i < 5; i++) c.fillRect(L * i / 5, -.3 * r, .06 * r, .6 * r); c.restore(); stroke(c, .03 * r);
    c.fillStyle = '#0A5A1A'; c.beginPath(); c.ellipse(L, 0, .05 * r, .22 * r, 0, 0, TAU); c.fill(); stroke(c, .025 * r);
    if (blow > 0) { c.strokeStyle = `rgba(255,255,255,${.7 * blow})`; c.lineWidth = .03 * r; for (let i = 0; i < 3; i++) { const k = ((t * 2 + i / 3) % 1); c.beginPath(); c.arc(L + .1 * r, 0, (.15 + k * .4) * r, -.7, .7); c.stroke(); } }
    c.restore(); glove(c, r, .86, .25, 1.02, .2, -.4, 'fist'); };
  // ---------- CY: green olive wreath (silvery leaves, black olives) ----------
  const cyWreath = t => (c, r) => { c.save();
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = -PI / 2 + s * (.18 + i * .15), x = cos(a) * .98 * r, y = sin(a) * .98 * r;
      c.save(); c.translate(x, y); c.rotate(a + s * 1.0 + .06 * sin(t * 2.6 + i)); c.fillStyle = i % 2 ? '#5A7A30' : '#8AA860'; c.beginPath(); c.ellipse(0, 0, .16 * r, .05 * r, 0, 0, TAU); c.fill(); stroke(c, .015 * r);
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = .01 * r; c.beginPath(); c.moveTo(-.12 * r, 0); c.lineTo(.12 * r, 0); c.stroke(); c.restore();
      if (i % 3 === 1) { c.fillStyle = '#2A2418'; c.beginPath(); c.ellipse(cos(a) * .9 * r, sin(a) * .9 * r, .04 * r, .05 * r, a, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(cos(a) * .9 * r - .012 * r, sin(a) * .9 * r - .015 * r, .012 * r, 0, TAU); c.fill(); } }
    c.strokeStyle = '#4A5A20'; c.lineWidth = .03 * r; c.beginPath(); c.arc(0, 0, .97 * r, -PI / 2 - 1.3, -PI / 2 + 1.3); c.stroke();
    c.fillStyle = '#D57800'; c.beginPath(); c.arc(0, -.97 * r, .05 * r, 0, TAU); c.fill(); stroke(c, .015 * r); c.restore(); };
  // ---------- PE: chullo (ear flaps, tassels, pattern) + poncho collar + a llama on the left ----------
  const chullo = t => (c, r) => { c.save(); c.translate(0, -.66 * r);
    const P = P2(); P.moveTo(-.86 * r, .14 * r); P.bezierCurveTo(-.92 * r, -.6 * r, -.3 * r, -.76 * r, 0, -.76 * r); P.bezierCurveTo(.3 * r, -.76 * r, .92 * r, -.6 * r, .86 * r, .14 * r); P.closePath();
    c.fillStyle = '#D91023'; c.fill(P); c.save(); c.clip(P);
    const rows = [['#FFFFFF', -.62], ['#FFD21A', -.44], ['#1E5FD0', -.26], ['#FFFFFF', -.08]];
    rows.forEach(([col, y], k) => { c.fillStyle = col; for (let i = -6; i <= 6; i++) { const x = i * .16 * r + (k % 2) * .08 * r; c.beginPath(); c.moveTo(x, (y - .06) * r); c.lineTo(x + .06 * r, y * r); c.lineTo(x, (y + .06) * r); c.lineTo(x - .06 * r, y * r); c.fill(); } });
    c.restore(); stroke(c, .04 * r);
    // ear flaps + braided ties with pompoms (they swing)
    for (const k of [-1, 1]) { const F = P2(); F.moveTo(k * .86 * r, .05 * r); F.quadraticCurveTo(k * 1.0 * r, .4 * r, k * .82 * r, .62 * r); F.quadraticCurveTo(k * .66 * r, .4 * r, k * .62 * r, .12 * r); F.closePath();
      c.fillStyle = '#D91023'; c.fill(F); c.save(); c.clip(F); c.fillStyle = '#FFD21A'; c.fillRect(k * .6 * r - .5 * r, .3 * r, r, .06 * r); c.restore(); stroke(c, .035 * r);
      const sw = .05 * r * sin(t * 3 + k); c.strokeStyle = '#FFFFFF'; c.lineWidth = .04 * r; c.beginPath(); c.moveTo(k * .82 * r, .62 * r); c.quadraticCurveTo(k * .84 * r + sw, .8 * r, k * .8 * r + sw, .96 * r); c.stroke();
      c.fillStyle = k < 0 ? '#FFD21A' : '#1E5FD0'; c.beginPath(); c.arc(k * .8 * r + sw, 1.0 * r, .07 * r, 0, TAU); c.fill(); stroke(c, .02 * r); }
    c.save(); c.translate(.05 * r * sin(t * 2.4), -.8 * r); c.fillStyle = '#FFFFFF'; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, rr = (i % 2 ? .13 : .16) * r; c.lineTo(cos(a) * rr, sin(a) * rr); } c.closePath(); c.fill(); stroke(c, .025 * r); c.restore();
    c.restore(); };
  const poncho = t => (c, r) => { inBall(c, r, () => { const P = P2(); P.moveTo(-r, .54 * r); P.quadraticCurveTo(0, .76 * r, r, .54 * r); P.lineTo(r, r); P.lineTo(-r, r); P.closePath();
      c.fillStyle = '#B01020'; c.fill(P); c.save(); c.clip(P); [['#FFD21A', .66], ['#1E8A4A', .74], ['#FFFFFF', .82], ['#1E5FD0', .9]].forEach(([col, y]) => { c.fillStyle = col; c.fillRect(-r, y * r, 2 * r, .04 * r); }); c.restore();
      c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(P); }); rim(c, r, .4, PI - .4); };
  function llama(c, x, y, s, t, o = {}) {   // (x, y) = ground, s = height to the ears; faces right (towards the ball)
    c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); const wool = '#F4EEE2', woolD = '#D8CDB6'; c.lineCap = 'round'; c.lineJoin = 'round';
    const leg = (lx, ph, col) => { const k = .015 * s * sin(t * 1.9 + ph); c.strokeStyle = INK; c.lineWidth = .075 * s; c.beginPath(); c.moveTo(lx, -.4 * s); c.lineTo(lx + k, -.02 * s); c.stroke(); c.strokeStyle = col; c.lineWidth = .048 * s; c.stroke(); };
    leg(-.24 * s, 1, woolD); leg(.14 * s, 2, woolD);
    const fluff = (cx, cy, rx, ry, n) => { c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU; c.arc(cx + cos(a) * rx, cy + sin(a) * ry, Math.min(rx, ry) * .42, 0, TAU); } c.fill(); };
    c.fillStyle = INK; fluff(-.06 * s, -.5 * s, .3 * s + .012 * s, .15 * s + .012 * s, 12); c.fillStyle = wool; fluff(-.06 * s, -.5 * s, .3 * s, .15 * s, 12);
    // blanket in the flag colours
    c.fillStyle = '#D91023'; c.beginPath(); c.roundRect(-.22 * s, -.66 * s, .32 * s, .22 * s, .03 * s); c.fill(); stroke(c, .015 * s); c.fillStyle = '#FFFFFF'; c.fillRect(-.12 * s, -.66 * s, .11 * s, .22 * s);
    c.fillStyle = '#FFD21A'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc((-.2 + i * .07) * s, -.43 * s, .015 * s, 0, TAU); c.fill(); }
    leg(-.16 * s, 3, wool); leg(.22 * s, 4, wool);
    // neck + head (turns towards the ball, ears twitch)
    c.save(); c.translate(.2 * s, -.58 * s); const tilt = .06 * sin(t * 1.4);
    c.rotate(tilt); c.fillStyle = INK; c.beginPath(); c.roundRect(-.085 * s, -.4 * s, .17 * s, .44 * s, .07 * s); c.fill(); c.fillStyle = wool; c.beginPath(); c.roundRect(-.07 * s, -.39 * s, .14 * s, .42 * s, .06 * s); c.fill();
    c.fillStyle = wool; c.beginPath(); c.ellipse(.06 * s, -.44 * s, .12 * s, .08 * s, .15, 0, TAU); c.fill(); stroke(c, .018 * s);
    for (const [ex, k] of [[-.04, 0], [.05, 1]]) { c.save(); c.translate(ex * s, -.5 * s); c.rotate(-.2 + k * .35 + .12 * sin(t * 3 + k * 2)); c.fillStyle = wool; c.beginPath(); c.ellipse(0, -.07 * s, .03 * s, .08 * s, 0, 0, TAU); c.fill(); stroke(c, .012 * s);
      c.fillStyle = ['#E02060', '#FFD21A'][k]; c.beginPath(); c.arc(0, -.12 * s, .035 * s, 0, TAU); c.fill(); c.restore(); }   // the ear tassels
    c.fillStyle = INK; const bl = (t * .55 + .6) % 1 < .07; if (bl) c.fillRect(.04 * s, -.47 * s, .04 * s, .008 * s); else { c.beginPath(); c.arc(.07 * s, -.46 * s, .02 * s, 0, TAU); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = .012 * s; c.beginPath(); c.moveTo(.15 * s, -.41 * s); c.quadraticCurveTo(.13 * s, -.39 * s + .005 * s * sin(t * 8), .1 * s, -.4 * s); c.stroke();
    c.restore(); c.restore(); }
  const peLlama = t => (c, r) => llama(c, -1.42 * r, r, 1.7 * r, t);
  // ---------- wardrobe ----------
  // ---------- BT (fix1 10.12): the «happiness meter» held in the right hand — a round gauge red → yellow → green, a needle, a heart on top.
  // METER.k (0..1, > 1 = off the scale, the needle shakes against the stop) is set by the scene; null = calm idle; METER.gone = burst (not drawn).
  const METER = { k: null, gone: false };
  const happyMeter = t => (c, r) => { if (METER.gone) return; const k = METER.k == null ? .72 + .05 * sin(t * 1.7) : METER.k;
    const over = Math.max(0, k - 1), kk = Math.min(1, k) + (over > 0 ? .03 * sin(t * 70) : 0), sh = over > 0 ? .02 * r * sin(t * 53) : 0;
    c.save(); c.translate(1.2 * r + sh, -.05 * r); c.rotate(.1); const R = .46 * r;
    c.strokeStyle = INK; c.lineWidth = .1 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, R * .9); c.lineTo(0, R * 1.5); c.stroke(); c.strokeStyle = '#B88A3A'; c.lineWidth = .06 * r; c.stroke();   // handle
    meterHead(c, r, kk, over); c.restore(); glove(c, r, .86, .3, 1.16 + sh / r, .66, -.1, 'fist'); };
  // the gauge alone at (0, 0) — also drawn by the scene when it pops off on its spring (owner 10.12: no confetti)
  function meterHead(c, r, kk, over) { const R = .46 * r;
    c.fillStyle = grad(c, -R, -R, R, R, [[0, '#FFF6DE'], [1, '#E2CFA4']]); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); stroke(c, .05 * r);
    c.lineWidth = .1 * r; c.lineCap = 'butt'; const A0 = PI * .85, A1 = PI * 2.15;
    for (let i = 0; i < 24; i++) { const u = i / 24, a = lerp(A0, A1, u); c.strokeStyle = u < .33 ? '#E0402A' : u < .66 ? '#F6C21A' : '#2EA84A'; c.beginPath(); c.arc(0, 0, R * .72, a, a + (A1 - A0) / 24 + .01); c.stroke(); }
    const na = lerp(A0, A1, kk); c.strokeStyle = INK; c.lineWidth = .045 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(na) * R * .78, Math.sin(na) * R * .78); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(0, 0, .06 * r, 0, TAU); c.fill();
    c.fillStyle = '#FF4A6A'; c.beginPath(); const hy = R * .42; c.moveTo(0, hy + .07 * r); c.bezierCurveTo(-.16 * r, hy - .03 * r, -.06 * r, hy - .14 * r, 0, hy - .05 * r); c.bezierCurveTo(.06 * r, hy - .14 * r, .16 * r, hy - .03 * r, 0, hy + .07 * r); c.fill(); stroke(c, .02 * r);
    if (over > 0) { c.fillStyle = `rgba(255,255,255,${Math.min(.8, over * 3)})`; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); } }
  const nat = (id, t) => (CLIB.ward[id] && CLIB.ward[id].national ? CLIB.ward[id].national(t) : {});
  // fix1 10.12 (owner): animals ONLY in the EG+MN race — no animal in the stands; the dragon, the elephant and the llama are gone.
  const W = {
    BT: t => ({ props: [gho(t), happyMeter(t)], busy: 'R' }),
    KE: t => ({ props: [beadCollar(t), maasaiArms(t)], over: [beadBand(t)], busy: 'LR' }),
    PT: t => ({ under: [surfboard(t)], props: [ptScarf(t), ptHold(t)], over: [...(nat('PT', t).over || [])], busy: 'R' }),
    LK: t => ({ props: [garland(t)] }),
    EG: t => { const n = nat('EG', t); return { under: [...(n.under || [])], over: [...(n.over || [])] }; },
    MN: t => ({ props: [deel(t)], over: [loovuuz(t)] }),   // in the stands: no horse (it does not fit a seat); the horse = theme 'ride' (the race to the machine)
    KR: t => ({ props: [kpopJacket(t), lightstick(t)], over: [headset(t)], busy: 'R' }),
    JM: t => ({ under: [...(nat('JM', t).under || [])], over: [jmTam(t)] }),
    LB: t => ({ props: [lbCedar(t)], busy: 'R' }),
    ZA: t => ({ props: [zaScarf(t), vuvuzela(0)(t)], over: [makarapa(t)], busy: 'R' }),
    CY: t => ({ over: [cyWreath(t)] }),
    PE: t => ({ props: [poncho(t)], over: [chullo(t)] }) };
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'show', fn);
  // the race (round 6 only): EG on its camel, held on a rein
  CLIB.wear('EG', 'ride', t => { const n = nat('EG', t); return { under: [egCamel(t), ...(n.under || [])], props: [egRein(t)], over: [...(n.over || [])], busy: 'R' }; });
  // fix1 10.12 — scene themes of the new rounds (the scene switches CLIB.theme for one ball):
  //  'race' (R6): EG RIDES the camel (saddle top = .88 s above the ground; faces right, running), MN gallops the horse to the left; outfit.lift raises the ball
  const RACE_S = 1.7, RACE_L = .88 * RACE_S;
  CLIB.wear('EG', 'race', t => { const n = nat('EG', t); return { under: [(c, r) => camel(c, 0, (1 + RACE_L) * r, RACE_S * r, t * 3.2, { flip: true }), ...(n.under || [])], over: [...(n.over || [])], lift: RACE_L }; });
  CLIB.wear('MN', 'race', t => ({ under: [(c, r) => horse(c, .15 * r, .92 * r, 2.6 * r, t, { gallop: true, flip: true })], props: [deel(t)], over: [loovuuz(t)], lift: 1.15 }));
  //  'surf' (R5): PT without the board in its hand (the scene draws the board + the wave under it)
  CLIB.wear('PT', 'surf', t => ({ props: [ptScarf(t)], over: [...(nat('PT', t).over || [])] }));
  //  'blow' (R9): ZA blows the vuvuzela — the mouthpiece at the mouth, the horn up-right, sound rings
  const vuvuBlow = t => (c, r) => { c.save(); c.translate(.1 * r, .4 * r); c.rotate(-.42 + .04 * sin(t * 30));
    const L = 1.9 * r, P = P2(); P.moveTo(0, -.04 * r); P.lineTo(L, -.24 * r); P.quadraticCurveTo(L + .05 * r, 0, L, .24 * r); P.lineTo(0, .04 * r); P.closePath();
    c.fillStyle = grad(c, 0, -.2 * r, 0, .2 * r, [[0, '#58D068'], [.5, '#18A038'], [1, '#0A6A20']]); c.fill(P); c.save(); c.clip(P); c.fillStyle = '#FFB81C'; for (let i = 1; i < 5; i++) c.fillRect(L * i / 5, -.3 * r, .06 * r, .6 * r); c.restore(); stroke(c, .035 * r);
    c.fillStyle = '#0A5A1A'; c.beginPath(); c.ellipse(L, 0, .05 * r, .24 * r, 0, 0, TAU); c.fill(); stroke(c, .025 * r);
    c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const k = ((t * 2.6 + i / 4) % 1); c.strokeStyle = `rgba(255,255,255,${.85 * (1 - k)})`; c.lineWidth = .05 * r * (1 - k * .5); c.beginPath(); c.arc(L + .05 * r, 0, (.2 + k * .9) * r, -.75, .75); c.stroke(); }
    c.restore(); glove(c, r, .86, .3, .62, .62, -.5, 'fist'); glove(c, r, -.86, .3, .22, .52, .4, 'fist'); };
  CLIB.wear('ZA', 'blow', t => ({ props: [zaScarf(t), vuvuBlow(t)], over: [makarapa(t)], busy: 'LR', cheeks: 1 }));
  CLIB.wear('MN', 'ride', t => ({ under: [mnHorse(1.15, false)(t)], props: [deel(t), mnReins(t)], over: [loovuuz(t)], lift: 1.15, busy: 'R' }));
  Object.assign(CLIB.U, { keShield, lkLion, boLeaf, soyombo, cyIsland, oliveBranch, knitScarf, elephant, camel, horse, llama, gho, druk, beadCollar, beadBand, surfboard, ptScarf, garland,
    loovuuz, deel, headset, kpopJacket, lightstick, jmTam, lbCedar, makarapa, zaScarf, vuvuzela, cyWreath, chullo, poncho, happyMeter, meterHead, METER, vuvuBlow, ZA_FLAG: ZA, MN_FLAG: MN });
})();
