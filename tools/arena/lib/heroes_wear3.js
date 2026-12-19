// tools/arena/lib/heroes_wear3.js — WARDROBE theme 'heroes', part 3 (long_maze_1 15.12): BR footballer-capoeirista, AR gaucho (bolas), IT gladiator (crest + shield),
// CA hockey player (helmet, stick, skates), SE viking craftsman (horned helmet + toolbox), IN yogi (turban + prayer beads).
// Ball-local pieces (r = radius, eye line −0.13 r): nothing over the eyes or the mouth, the flag ≥ 70 % open (measured: FU_KEY → FU_SHARE).
// Items are HELD: a glove (FUF.glove) on the ball's side grips them. Everything moves with t.
(() => {
  const U = CLIB.U, INK = ART.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const ol = (c, r, k = .045, P) => { c.lineWidth = k * r; c.strokeStyle = INK; c.lineJoin = 'round'; P ? c.stroke(P) : c.stroke(); };
  const lin = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rad = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const STEEL = [[0, '#F4F7FB'], [.4, '#B9C3D2'], [1, '#5E6778']], GOLDG = [[0, '#FFF4B8'], [.45, '#F5C542'], [1, '#A8700E']], BRONZE = [[0, '#FFE2A8'], [.45, '#D69A45'], [1, '#7A4A16']];
  const crown = (c, r, y0, bow, fill) => { const P = new Path2D(); const a = Math.acos(Math.max(-1, Math.min(1, y0 / -r))); P.arc(0, 0, r * 1.01, -PI / 2 - a, -PI / 2 + a); P.quadraticCurveTo(0, y0 + bow, -Math.sin(a) * r * 1.01, y0); P.closePath();
    c.fillStyle = fill; c.fill(P); ol(c, r, .045, P); return P; };
  const hand = (c, r, ax, ay, hx, hy, a, kind = 'grip', sleeve) => FUF.glove(c, ax * r, ay * r, hx * r, hy * r, .3 * r, a, kind, sleeve ? { sleeve } : {});

  // ---------- BRAZIL: footballer-capoeirista — a short two-tone mohawk tuft, a capoeira cord (corda) tied low with tasselled ends, a football juggled in the right hand
  const tuft = t => (c, r) => { c.save(); const w = sin(t * 5) * .03 * r; const P = new Path2D(); P.moveTo(-.3 * r, -.94 * r);
    for (let i = 0; i <= 6; i++) { const x = -.3 * r + i * .1 * r, h = (.2 + .12 * Math.sin(i / 6 * PI)) * r; P.lineTo(x - .03 * r + w * (i / 6), -.94 * r - h); P.lineTo(x + .02 * r, -.96 * r - h * .45); }
    P.lineTo(.32 * r, -.94 * r); P.quadraticCurveTo(0, -1.02 * r, -.3 * r, -.94 * r); P.closePath();
    c.fillStyle = lin(c, 0, -1.3 * r, 0, -.92 * r, [[0, '#FFDF00'], [.45, '#FFDF00'], [.5, '#1D9A3C'], [1, '#13612A']]); c.fill(P); ol(c, r, .04, P); c.restore(); };
  const corda = t => (c, r) => { c.save(); const y = .8 * r; c.beginPath(); c.ellipse(0, y - .62 * r, .74 * r, .66 * r, 0, .26 * PI, .74 * PI); c.lineWidth = .11 * r; c.strokeStyle = INK; c.stroke();
    c.lineWidth = .065 * r; c.strokeStyle = '#FFDF00'; c.stroke();
    c.strokeStyle = '#1D9A3C'; c.lineWidth = .025 * r; for (let i = 0; i <= 14; i++) { const a = .27 * PI + i / 14 * .46 * PI, px = cos(a) * .74 * r, py = y - .62 * r + sin(a) * .66 * r; c.beginPath(); c.moveTo(px - .03 * r, py - .03 * r); c.lineTo(px + .03 * r, py + .03 * r); c.stroke(); }
    c.translate(.5 * r, y - .14 * r); for (const k of [0, 1]) { const w = sin(t * 4.5 + k * 1.7) * .05 * r; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.06 * r + w, .2 * r, .02 * r + k * .1 * r + w, .38 * r);
      c.lineWidth = .1 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = .06 * r; c.strokeStyle = k ? '#1D9A3C' : '#FFDF00'; c.stroke();
      c.beginPath(); c.ellipse(.02 * r + k * .1 * r + w, .43 * r, .05 * r, .08 * r, 0, 0, TAU); c.fillStyle = k ? '#1D9A3C' : '#FFDF00'; c.fill(); ol(c, r, .02); } c.restore(); };
  const football = (c, x, y, s, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fillStyle = rad(c, -.3 * s, -.35 * s, .1 * s, 1.1 * s, [[0, '#FFFFFF'], [1, '#C9CED8']]); c.fill();
    c.save(); c.clip(); c.fillStyle = '#1A1A22'; const pent = (px, py, q) => { c.beginPath(); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; c.lineTo(px + cos(a) * q, py + sin(a) * q); } c.closePath(); c.fill(); };
    pent(0, 0, .34 * s); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5 + PI / 5; pent(cos(a) * .95 * s, sin(a) * .95 * s, .3 * s); } c.restore();
    c.beginPath(); c.arc(0, 0, s, 0, TAU); c.lineWidth = s * .14; c.strokeStyle = INK; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-.35 * s, -.45 * s, .25 * s, .12 * s, -.5, 0, TAU); c.fill(); c.restore(); };
  const ballHand = t => (c, r) => { const b = Math.abs(sin(t * 3.2)); hand(c, r, .86, .3, 1.12, .38, -.4, 'palmUp', '#FFDF00'); football(c, 1.16 * r, (.08 - .22 * b) * r, .24 * r, t * 4); };

  // ---------- ARGENTINA: gaucho — a flat black hat with a wide brim and a sky-blue band, a chin cord; bolas (three leather balls on cords) whirling over the right hand
  const gauchoHat = t => (c, r) => { c.save(); c.translate(0, -.9 * r); c.rotate(-.05 + .02 * sin(t * 1.7));
    const B = new Path2D(); B.ellipse(0, .06 * r, 1.0 * r, .17 * r, 0, 0, TAU); c.fillStyle = lin(c, 0, -.1 * r, 0, .24 * r, [[0, '#3A3440'], [1, '#121016']]); c.fill(B); ol(c, r, .045, B);
    const C = new Path2D(); C.moveTo(-.5 * r, .04 * r); C.lineTo(-.46 * r, -.36 * r); C.quadraticCurveTo(0, -.42 * r, .46 * r, -.36 * r); C.lineTo(.5 * r, .04 * r); C.quadraticCurveTo(0, .12 * r, -.5 * r, .04 * r); C.closePath();
    c.fillStyle = lin(c, -.5 * r, 0, .5 * r, 0, [[0, '#2A2530'], [.5, '#4A4452'], [1, '#18151C']]); c.fill(C); ol(c, r, .045, C);
    c.beginPath(); c.moveTo(-.48 * r, -.06 * r); c.quadraticCurveTo(0, .02 * r, .48 * r, -.06 * r); c.lineTo(.49 * r, .03 * r); c.quadraticCurveTo(0, .1 * r, -.49 * r, .03 * r); c.closePath(); c.fillStyle = '#74ACDF'; c.fill(); ol(c, r, .02);
    c.beginPath(); c.arc(.3 * r, -.02 * r, .05 * r, 0, TAU); c.fillStyle = lin(c, 0, -.07 * r, 0, .03 * r, GOLDG); c.fill(); ol(c, r, .02); c.restore();
    c.save(); c.strokeStyle = '#3A2A1A'; c.lineWidth = .025 * r; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .93 * r, -.82 * r); c.quadraticCurveTo(s * 1.0 * r, -.2 * r, s * .86 * r, .5 * r); c.stroke(); } c.restore(); };
  const bolas = t => (c, r) => { const hx = 1.12, hy = .1; hand(c, r, .86, .2, hx, hy, -1.1, 'fist', '#74ACDF');
    c.save(); c.translate(hx * r, (hy - .12) * r); const a0 = t * 9;
    for (let k = 0; k < 3; k++) { const a = a0 + k * TAU / 3, L = .5 * r, px = cos(a) * L, py = sin(a) * L * .45 - .25 * r; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(px * .4, py * .6 - .1 * r, px, py);
      c.lineWidth = .06 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .03 * r; c.strokeStyle = '#C8A46A'; c.stroke();
      c.beginPath(); c.arc(px, py, .11 * r, 0, TAU); c.fillStyle = rad(c, px - .04 * r, py - .04 * r, .01 * r, .14 * r, [[0, '#D9A066'], [1, '#6E4222']]); c.fill(); ol(c, r, .03);
      c.strokeStyle = 'rgba(40,20,5,.6)'; c.lineWidth = .015 * r; c.beginPath(); c.moveTo(px - .1 * r, py); c.quadraticCurveTo(px, py + .05 * r, px + .1 * r, py); c.stroke(); }
    c.globalAlpha = .35; c.strokeStyle = '#FFFFFF'; c.lineWidth = .03 * r; c.beginPath(); c.ellipse(0, -.25 * r, .5 * r, .22 * r, 0, a0, a0 + 1.6); c.stroke(); c.restore(); };

  // ---------- ITALY: gladiator — a bronze helmet cap with a brim and a tall red horsehair crest (front to back), a round bronze-rimmed red shield on the left arm
  const galea = t => (c, r) => { c.save(); const w = sin(t * 6) * .02;
    c.save(); c.translate(0, -.98 * r); c.rotate(w); const Cr = new Path2D(); Cr.moveTo(-.62 * r, .1 * r); Cr.bezierCurveTo(-.6 * r, -.55 * r, .6 * r, -.55 * r, .62 * r, .1 * r); Cr.quadraticCurveTo(0, -.12 * r, -.62 * r, .1 * r); Cr.closePath();
    c.fillStyle = lin(c, 0, -.45 * r, 0, .1 * r, [[0, '#FF4A3A'], [.6, '#C8102E'], [1, '#7A0A18']]); c.fill(Cr); ol(c, r, .04, Cr);
    c.save(); c.clip(Cr); c.strokeStyle = 'rgba(255,200,190,.5)'; c.lineWidth = .02 * r; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * .09 * r, .05 * r); c.quadraticCurveTo(i * .1 * r, -.25 * r, i * .085 * r + sin(t * 6 + i) * .02 * r, -.45 * r); c.stroke(); } c.restore(); c.restore();
    const P = crown(c, r, -.6 * r, .08 * r, lin(c, -r, -r, r, -.5 * r, BRONZE));
    c.save(); c.clip(P); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-.35 * r, -.86 * r, .25 * r, .06 * r, -.3, 0, TAU); c.fill(); c.restore();
    const Bm = new Path2D(); Bm.moveTo(-1.02 * r, -.6 * r); Bm.quadraticCurveTo(0, -.46 * r, 1.02 * r, -.6 * r); Bm.lineTo(1.05 * r, -.5 * r); Bm.quadraticCurveTo(0, -.36 * r, -1.05 * r, -.5 * r); Bm.closePath();
    c.fillStyle = lin(c, 0, -.6 * r, 0, -.4 * r, BRONZE); c.fill(Bm); ol(c, r, .035, Bm);
    for (const x of [-.6, -.3, 0, .3, .6]) { c.beginPath(); c.arc(x * r, -.5 * r + Math.abs(x) * -.05 * r, .03 * r, 0, TAU); c.fillStyle = '#FFF1C0'; c.fill(); ol(c, r, .015); } c.restore(); };
  const parma = t => (c, r) => { const s = 1 + .02 * sin(t * 2.4); hand(c, r, -.86, .3, -1.08, .42, 2.6, 'fist', '#C8102E');
    c.save(); c.translate(-1.18 * r, .3 * r); c.rotate(-.12 + .04 * sin(t * 1.6)); c.scale(.62 * s, 1 * s);
    const R2 = .46 * r; c.beginPath(); c.arc(0, 0, R2, 0, TAU); c.fillStyle = rad(c, -.1 * r, -.12 * r, .05 * r, R2, [[0, '#E0303A'], [1, '#7A0A18']]); c.fill(); ol(c, r, .05);
    c.beginPath(); c.arc(0, 0, R2 - .05 * r, 0, TAU); c.lineWidth = .08 * r; c.strokeStyle = lin(c, -R2, -R2, R2, R2, BRONZE); c.stroke(); c.lineWidth = .02 * r; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, R2 - .1 * r, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,214,120,.9)'; c.lineWidth = .035 * r; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; c.beginPath(); c.moveTo(cos(a) * .12 * r, sin(a) * .12 * r); c.lineTo(cos(a) * .32 * r, sin(a) * .32 * r); c.stroke(); }
    c.beginPath(); c.arc(0, 0, .11 * r, 0, TAU); c.fillStyle = lin(c, -.1 * r, -.1 * r, .1 * r, .1 * r, GOLDG); c.fill(); ol(c, r, .03); c.restore(); };

  // ---------- CANADA: hockey player — a white helmet (red stripe, maple leaf, ear guards), a taped stick in the right hand, skates under the ball
  const leaf = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath();
    const pts = [[0, -1], [.18, -.62], [.42, -.74], [.36, -.36], [.72, -.42], [.62, -.18], [.86, 0], [.5, .14], [.56, .32], [.12, .26], [.08, .62], [-.08, .62], [-.12, .26], [-.56, .32], [-.5, .14], [-.86, 0], [-.62, -.18], [-.72, -.42], [-.36, -.36], [-.42, -.74], [-.18, -.62]];
    pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fillStyle = '#D52B1E'; c.fill(); c.restore(); };
  const hockeyHelmet = t => (c, r) => { c.save(); const P = crown(c, r, -.58 * r, .1 * r, lin(c, 0, -r, 0, -.5 * r, [[0, '#FFFFFF'], [1, '#D6DBE4']]));
    /* 15.12 owner: plain WHITE helmet, no red stripe / leaf (read as a red cross) */
    c.save(); c.clip(P); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-.4 * r, -.84 * r, .2 * r, .05 * r, -.3, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; for (const x of [-.55, -.38, .38, .55]) { c.beginPath(); c.ellipse(x * r, -.78 * r, .045 * r, .02 * r, 0, 0, TAU); c.fill(); } c.restore();
    for (const s of [-1, 1]) { const Q = new Path2D(); Q.ellipse(s * .93 * r, -.42 * r, .13 * r, .19 * r, s * .25, 0, TAU); c.fillStyle = lin(c, 0, -.6 * r, 0, -.25 * r, [[0, '#FFFFFF'], [1, '#C9CFD9']]); c.fill(Q); ol(c, r, .035, Q);
      c.fillStyle = '#20202A'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(s * .93 * r, (-.5 + k * .07) * r, .015 * r, 0, TAU); c.fill(); } }
    c.restore(); };
  const skates = t => (c, r) => { c.save(); for (const s of [-1, 1]) { const x = s * .36 * r, y = .88 * r + (s > 0 ? .02 * r * sin(t * 6) : 0);
      const P = new Path2D(); P.moveTo(x - .2 * r, y - .02 * r); P.lineTo(x - .16 * r, y + .2 * r); P.lineTo(x + .24 * r, y + .2 * r); P.quadraticCurveTo(x + .28 * r, y + .1 * r, x + .14 * r, y + .06 * r); P.lineTo(x + .1 * r, y - .04 * r); P.closePath();
      c.fillStyle = lin(c, 0, y, 0, y + .2 * r, [[0, '#2A2A34'], [1, '#0E0E14']]); c.fill(P); ol(c, r, .035, P);
      c.fillStyle = '#FFFFFF'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x - .1 * r + k * .07 * r, y + .02 * r + k * .02 * r, .015 * r, 0, TAU); c.fill(); }
      const B = new Path2D(); B.roundRect(x - .2 * r, y + .22 * r, .5 * r, .05 * r, .025 * r); c.fillStyle = lin(c, 0, y + .22 * r, 0, y + .27 * r, STEEL); c.fill(B); ol(c, r, .025, B);
      c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x - .12 * r, y + .225 * r, .25 * r, .012 * r); } c.restore(); };
  const stick = t => (c, r) => { const a = -.25 + .08 * sin(t * 2.1); hand(c, r, .86, .3, 1.08, .3, a, 'fist', '#D52B1E');
    c.save(); c.translate(1.08 * r, .3 * r); c.rotate(a + .35); const S = new Path2D(); S.moveTo(-.04 * r, -.62 * r); S.lineTo(.04 * r, -.62 * r); S.lineTo(.05 * r, .66 * r); S.lineTo(.36 * r, .74 * r); S.quadraticCurveTo(.4 * r, .82 * r, .34 * r, .84 * r); S.lineTo(-.04 * r, .78 * r); S.closePath();
    c.fillStyle = lin(c, -.05 * r, 0, .05 * r, 0, [[0, '#E7C38A'], [1, '#A8763E']]); c.fill(S); ol(c, r, .035, S);
    c.fillStyle = '#20202A'; c.fillRect(-.045 * r, -.62 * r, .09 * r, .16 * r); c.fillRect(-.02 * r, .7 * r, .3 * r, .1 * r); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .012 * r; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(-.02 * r + k * .065 * r, .7 * r); c.lineTo(.01 * r + k * .065 * r, .8 * r); c.stroke(); }
    c.restore(); };

  // ---------- SWEDEN: viking craftsman — a steel helmet with a riveted band and two curved horns, a red wooden toolbox (hammer and saw sticking out) in the left hand
  const horned = t => (c, r) => { c.save(); for (const s of [-1, 1]) { c.save(); c.translate(s * .62 * r, -.74 * r); c.scale(s, 1); c.rotate(.05 * sin(t * 2 + s));
      const H = new Path2D(); H.moveTo(0, .02 * r); H.bezierCurveTo(.3 * r, 0, .5 * r, -.18 * r, .52 * r, -.56 * r); H.bezierCurveTo(.44 * r, -.3 * r, .26 * r, -.18 * r, -.04 * r, -.14 * r); H.closePath();
      c.fillStyle = lin(c, 0, 0, .5 * r, -.5 * r, [[0, '#F2E6C8'], [.7, '#D8C7A0'], [1, '#9C875E']]); c.fill(H); ol(c, r, .04, H);
      c.strokeStyle = 'rgba(120,90,50,.5)'; c.lineWidth = .02 * r; for (const u of [.3, .55, .8]) { c.beginPath(); c.moveTo(.1 * r + u * .3 * r, -u * .1 * r); c.lineTo(.08 * r + u * .38 * r, -.12 * r - u * .22 * r); c.stroke(); } c.restore(); }
    const P = crown(c, r, -.6 * r, .1 * r, lin(c, -r, -r, r, -.5 * r, STEEL));
    c.save(); c.clip(P); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-.3 * r, -.86 * r, .22 * r, .05 * r, -.3, 0, TAU); c.fill(); c.fillStyle = 'rgba(60,70,90,.35)'; c.fillRect(-.05 * r, -1.05 * r, .1 * r, .5 * r); c.restore();
    const Bd = new Path2D(); Bd.moveTo(-1.02 * r, -.6 * r); Bd.quadraticCurveTo(0, -.47 * r, 1.02 * r, -.6 * r); Bd.lineTo(1.04 * r, -.5 * r); Bd.quadraticCurveTo(0, -.37 * r, -1.04 * r, -.5 * r); Bd.closePath();
    c.fillStyle = lin(c, 0, -.6 * r, 0, -.4 * r, [[0, '#FECC02'], [1, '#B8900A']]); c.fill(Bd); ol(c, r, .035, Bd);
    for (const x of [-.7, -.35, 0, .35, .7]) { c.beginPath(); c.arc(x * r, -.5 * r - Math.abs(x) * .06 * r, .03 * r, 0, TAU); c.fillStyle = '#5E6778'; c.fill(); } c.restore(); };
  const toolbox = t => (c, r) => { const sw = .06 * sin(t * 2.6); hand(c, r, -.86, .32, -1.08, .3, 1.6, 'fist', '#006AA7');
    c.save(); c.translate(-1.1 * r, .62 * r); c.rotate(sw);
    c.beginPath(); c.moveTo(-.12 * r, -.32 * r); c.quadraticCurveTo(0, -.44 * r, .12 * r, -.32 * r); c.lineWidth = .06 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .03 * r; c.strokeStyle = '#8A8F9A'; c.stroke();
    // a hammer and a saw sticking out
    c.save(); c.translate(.12 * r, -.2 * r); c.rotate(.5); c.fillStyle = '#B88A55'; c.fillRect(-.025 * r, -.34 * r, .05 * r, .3 * r); c.lineWidth = .02 * r; c.strokeStyle = INK; c.strokeRect(-.025 * r, -.34 * r, .05 * r, .3 * r);
    c.fillStyle = lin(c, 0, -.42 * r, 0, -.32 * r, STEEL); c.fillRect(-.1 * r, -.42 * r, .2 * r, .09 * r); c.strokeRect(-.1 * r, -.42 * r, .2 * r, .09 * r); c.restore();
    c.save(); c.translate(-.14 * r, -.2 * r); c.rotate(-.45); c.beginPath(); c.moveTo(0, 0); c.lineTo(.06 * r, -.36 * r); c.lineTo(-.04 * r, -.36 * r); c.closePath(); c.fillStyle = lin(c, 0, -.36 * r, 0, 0, STEEL); c.fill(); ol(c, r, .02);
    c.strokeStyle = INK; c.lineWidth = .01 * r; for (let k = 1; k < 7; k++) { c.beginPath(); c.moveTo(.06 * r - k * .008 * r, -k * .05 * r); c.lineTo(.08 * r - k * .008 * r, -k * .05 * r - .02 * r); c.stroke(); } c.restore();
    const Bx = new Path2D(); Bx.roundRect(-.3 * r, -.24 * r, .6 * r, .34 * r, .04 * r); c.fillStyle = lin(c, 0, -.24 * r, 0, .1 * r, [[0, '#E84A3A'], [1, '#8E1E14']]); c.fill(Bx); ol(c, r, .035, Bx);
    c.strokeStyle = 'rgba(70,20,10,.6)'; c.lineWidth = .015 * r; for (const y of [-.12, 0]) { c.beginPath(); c.moveTo(-.28 * r, y * r); c.lineTo(.28 * r, y * r); c.stroke(); }
    c.beginPath(); c.roundRect(-.06 * r, -.2 * r, .12 * r, .07 * r, .015 * r); c.fillStyle = lin(c, 0, -.2 * r, 0, -.13 * r, GOLDG); c.fill(); ol(c, r, .015); c.restore(); };

  // ---------- INDIA: yogi — a saffron turban (wraps, a jewel with a white plume), a tiny tilak dot, prayer beads (mala) swinging from the right hand, a soft lotus glow below
  const yogiTurban = t => (c, r) => { c.save(); const P = new Path2D(); P.moveTo(-1.0 * r, -.44 * r); P.bezierCurveTo(-1.08 * r, -1.2 * r, 1.08 * r, -1.2 * r, 1.0 * r, -.44 * r); P.quadraticCurveTo(0, -.6 * r, -1.0 * r, -.44 * r); P.closePath();
    c.fillStyle = lin(c, 0, -1.2 * r, 0, -.45 * r, [[0, '#FFB347'], [.6, '#FF8F1C'], [1, '#C8620A']]); c.fill(P); ol(c, r, .045, P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(150,60,0,.55)'; c.lineWidth = .03 * r; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(-1.0 * r, (-.58 - k * .12) * r); c.bezierCurveTo(-.3 * r, (-.4 - k * .16) * r, .3 * r, (-.85 - k * .06) * r, 1.0 * r, (-.62 - k * .1) * r); c.stroke(); }
    c.strokeStyle = 'rgba(255,230,180,.5)'; c.lineWidth = .02 * r; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-.9 * r, (-.64 - k * .12) * r); c.bezierCurveTo(-.3 * r, (-.46 - k * .16) * r, .3 * r, (-.9 - k * .06) * r, .9 * r, (-.68 - k * .1) * r); c.stroke(); } c.restore();
    const w = sin(t * 3) * .04 * r; c.beginPath(); c.moveTo(.12 * r, -.82 * r); c.bezierCurveTo(.1 * r + w, -1.1 * r, .3 * r + w, -1.3 * r, .4 * r + w * 2, -1.32 * r); c.bezierCurveTo(.26 * r + w, -1.12 * r, .24 * r, -.96 * r, .2 * r, -.82 * r); c.closePath();
    c.fillStyle = '#FFFFFF'; c.fill(); ol(c, r, .025);
    c.beginPath(); c.ellipse(.16 * r, -.78 * r, .08 * r, .1 * r, 0, 0, TAU); c.fillStyle = rad(c, .14 * r, -.8 * r, .01 * r, .1 * r, [[0, '#9CFFB0'], [1, '#138808']]); c.fill(); ol(c, r, .025);
    c.beginPath(); c.ellipse(.16 * r, -.78 * r, .13 * r, .15 * r, 0, 0, TAU); c.lineWidth = .025 * r; c.strokeStyle = lin(c, 0, -.9 * r, 0, -.65 * r, GOLDG); c.stroke();
    c.beginPath(); c.ellipse(0, -.4 * r, .035 * r, .05 * r, 0, 0, TAU); c.fillStyle = '#E2252B'; c.fill(); c.restore(); };
  const mala = t => (c, r) => { const sw = .25 * sin(t * 2.2); hand(c, r, .86, .26, 1.1, .2, -.6, 'pinch', '#FF8F1C');
    c.save(); c.translate(1.12 * r, .12 * r); c.rotate(sw); const n = 22;
    for (let i = 0; i < n; i++) { const a = PI / 2 + (i / (n - 1) - .5) * 4.6, px = cos(a) * .2 * r, py = .3 * r + sin(a) * .32 * r; c.beginPath(); c.arc(px, py, .035 * r, 0, TAU); c.fillStyle = i % 6 === 0 ? '#F5C542' : '#B5541A'; c.fill(); c.lineWidth = .012 * r; c.strokeStyle = INK; c.stroke(); }
    c.beginPath(); c.moveTo(0, .62 * r); c.lineTo(0, .72 * r); c.lineWidth = .02 * r; c.strokeStyle = '#B5541A'; c.stroke(); c.beginPath(); c.ellipse(0, .76 * r, .04 * r, .06 * r, 0, 0, TAU); c.fillStyle = '#E2252B'; c.fill(); ol(c, r, .015); c.restore(); };
  const lotusGlow = t => (c, r) => { c.save(); const a = .35 + .15 * sin(t * 2); c.globalCompositeOperation = 'lighter'; c.fillStyle = rad(c, 0, 1.02 * r, .05 * r, .8 * r, [[0, `rgba(255,200,120,${a})`], [1, 'rgba(255,160,60,0)']]);
    c.beginPath(); c.ellipse(0, 1.02 * r, .8 * r, .22 * r, 0, 0, TAU); c.fill(); c.restore();
    c.save(); for (let i = -3; i <= 3; i++) { const a = i * .32, px = sin(a) * .62 * r, py = 1.0 * r - cos(a) * .06 * r; c.save(); c.translate(px, py); c.rotate(a * .9); c.beginPath(); c.moveTo(0, .05 * r); c.quadraticCurveTo(-.11 * r, -.12 * r, 0, -.26 * r); c.quadraticCurveTo(.11 * r, -.12 * r, 0, .05 * r); c.closePath();
      c.fillStyle = lin(c, 0, -.26 * r, 0, .05 * r, [[0, '#FFD1E4'], [1, '#F27AA8']]); c.fill(); ol(c, r, .02); c.restore(); } c.restore(); };

  const W = {
    BR: t => ({ over: [tuft(t)], props: [corda(t), ballHand(t)] }),
    AR: t => ({ over: [gauchoHat(t)], props: [bolas(t)] }),
    IT: t => ({ over: [galea(t)], props: [parma(t)] }),
    CA: t => ({ under: [skates(t)], over: [hockeyHelmet(t)], props: [stick(t)] }),
    SE: t => ({ over: [horned(t)], props: [toolbox(t)] }),
    IN: t => ({ under: [lotusGlow(t)], over: [yogiTurban(t)], props: [mala(t)] }) };
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'heroes', fn);
  /* 15.12 owner fixes, ONLY on pages that load this file (maze1, arena1, wear_try): BR — the whole flag over the whole ball
     (green, yellow diamond, blue globe), not the shrunk 'patch' of flags_set1; CA — flag exactly ball-wide, so the red side bars show. */
  const brFlag = FUA.FLAG.BR; CLIB.add('BR', { flag: (c, x, y, w, h, o = {}) => brFlag(c, x, y, w, h, Object.assign({}, o, { ball: false })), ballw: 1.12 });
  const caFlag = FUA.FLAG.CA;
  CLIB.add('CA', { ballw: 1.25, flag: (c, x, y, w, h, o = {}) => { if (!o.ball) return caFlag(c, x, y, w, h, o);
    c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h); c.fillStyle = '#D52B1E'; c.fillRect(x, y, w / 4, h); c.fillRect(x + w * .75, y, w / 4, h);
    leaf(c, x + w / 2, y + h * .56, h * .21); } });
  window.HW3 = { football, leaf };
})();
