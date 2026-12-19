// tools/arena/lib/survival_wear2.js — WARDROBE theme 'survival', the other 18 heroes of long_jungle_1 «LAST BALL STANDING» (16.12):
// DE PL GR NL PT CH IE CN PH VN TR MN SA MA ZA CO PE CU — each: the national look + one hiking piece (pack / straps / bandana / flask / rope),
// its own silhouette, nothing over the eyes or the mouth, the flag ≥ 70 % open (tools/arena/jungle_sheet.mjs measures it).
// Adds CU (Cuba: exact flag, name, idle face) to the library. Additive only. Load after lib/survival_wear.js.
(() => {
  const U = CLIB.U, INK = ART.INK, TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const ol = (c, r, k = .045, P) => { c.lineWidth = k * r; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; P ? c.stroke(P) : c.stroke(); };
  const lin = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rad = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const nat = (id, t) => CLIB.outfit(id, t, 'national');
  const P2 = () => new Path2D();
  const GOLD = [[0, '#FFF4B8'], [.45, '#F5C542'], [1, '#A8700E']], BRASS = [[0, '#FFF0B0'], [.5, '#D8A838'], [1, '#7A5410']];
  const glove = (c, ax, ay, hx, hy, s, a, kind = 'fist', o) => FUF.glove(c, ax, ay, hx, hy, s, a, kind, o);

  // ===== CUBA (new in the library): 5 stripes blue/white, the red hoist triangle with the white star (1:2)
  function CUf(c, x, y, w, h) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#002A8F'; c.fillRect(x, y + i * h / 5, w, h / 5 + 1); }
    const tw = h * .866; c.fillStyle = '#CF142B'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + tw, y + h / 2); c.lineTo(x, y + h); c.closePath(); c.fill();
    c.fillStyle = '#FFFFFF'; U.starN(c, x + tw * .36, y + h / 2, h * .17, 5, .4); c.fill(); c.restore(); }
  CLIB.add('CU', { flag: CUf, asp: 2, ballw: 1.2, name: 'CUBA', code: 'CUB', mouth: 'grinT', brow: 'up', set: 8 });

  // ===== shared hiking pieces (ball-local, r = radius)
  const straps = (col = '#6B4A2A') => (c, r) => { c.save(); for (const s of [-1, 1]) { const P = P2(); P.moveTo(s * .5 * r, -.88 * r); P.quadraticCurveTo(s * .82 * r, -.42 * r, s * .88 * r, .28 * r);
      P.lineTo(s * .81 * r, .32 * r); P.quadraticCurveTo(s * .75 * r, -.36 * r, s * .43 * r, -.92 * r); P.closePath(); c.fillStyle = lin(c, s * .5 * r, 0, s * .8 * r, 0, [[0, col], [1, '#2A1C0E']]); c.fill(P); ol(c, r, .03, P);
      c.beginPath(); c.roundRect(s * .82 * r - .05 * r, -.04 * r, .1 * r, .08 * r, .02 * r); c.fillStyle = '#C9C2B0'; c.fill(); ol(c, r, .02); } c.restore(); };
  const pack = (col = '#7A5A34', roll = '#3E6B3A') => (c, r) => { c.save(); c.beginPath(); c.roundRect(-.62 * r, -1.02 * r, 1.24 * r, .5 * r, .18 * r); c.fillStyle = lin(c, 0, -1.02 * r, 0, -.5 * r, [[0, col], [1, '#2A1C0E']]); c.fill(); ol(c, r, .04);
    c.beginPath(); c.ellipse(0, -1.06 * r, .66 * r, .14 * r, 0, 0, TAU); c.fillStyle = lin(c, 0, -1.2 * r, 0, -.92 * r, [[0, roll], [1, '#1E2A1C']]); c.fill(); ol(c, r, .035); c.restore(); };
  const flask = (t, s = 1, col = '#6B8E3A') => (c, r) => { c.save(); c.translate(s * .9 * r, .46 * r); c.rotate(s * .12 + .08 * sin(t * 3.1)); c.beginPath(); c.moveTo(-s * .25 * r, -.9 * r); c.quadraticCurveTo(-s * .05 * r, -.5 * r, 0, -.18 * r); c.lineWidth = .03 * r; c.strokeStyle = '#4A3420'; c.stroke();
    const P = P2(); P.ellipse(0, 0, .16 * r, .21 * r, 0, 0, TAU); c.fillStyle = lin(c, -.17 * r, 0, .17 * r, 0, [[0, '#8EA0A8'], [.5, '#D8E2E6'], [1, '#5E6E76']]); c.fill(P); ol(c, r, .035, P);
    c.beginPath(); c.roundRect(-.05 * r, -.29 * r, .1 * r, .1 * r, .02 * r); c.fillStyle = '#5A3A20'; c.fill(); ol(c, r, .025); c.fillStyle = col; c.fillRect(-.16 * r, -.04 * r, .32 * r, .08 * r); c.restore(); };
  // a coil of rope / vine over one shoulder, worn across the side (s = side)
  const coil = (t, s, col = '#C8A060', dark = '#7A5A2A') => (c, r) => { c.save(); c.translate(s * .78 * r, .3 * r); c.rotate(s * .25 + .03 * sin(t * 2));
    for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(0, k * .05 * r, .22 * r, .3 * r, 0, 0, TAU); c.lineWidth = .11 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .07 * r; c.strokeStyle = col; c.stroke();
      c.setLineDash([.04 * r, .04 * r]); c.lineWidth = .03 * r; c.strokeStyle = dark; c.stroke(); c.setLineDash([]); } c.restore(); };
  // a knotted bandana around the head with two fluttering tails (y = band height)
  const bandana = (t, col, dark, dots = '#FFFFFF', y = -.56) => (c, r) => { c.save(); const Y = y * r;
    c.save(); c.translate(-.84 * r, Y + .04 * r); for (const k of [0, 1]) { const w = sin(t * 6 + k * 1.4); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-.22 * r, (.05 + .1 * w) * r, -.36 * r, (.2 + .12 * w) * r, -.5 * r, (.26 + k * .14 + .1 * w) * r);
      c.lineCap = 'round'; c.lineWidth = .16 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .1 * r; c.strokeStyle = k ? dark : col; c.stroke(); } c.restore();
    const P = P2(); P.moveTo(-.88 * r, Y); P.quadraticCurveTo(0, Y - .2 * r, .88 * r, Y); P.lineTo(.83 * r, Y + .17 * r); P.quadraticCurveTo(0, Y - .02 * r, -.83 * r, Y + .17 * r); P.closePath();
    c.fillStyle = lin(c, 0, Y - .15 * r, 0, Y + .17 * r, [[0, col], [1, dark]]); c.fill(P); c.save(); c.clip(P); c.fillStyle = dots; for (let i = -7; i <= 7; i++) { c.beginPath(); c.arc(i * .12 * r, Y - .04 * r + .04 * r * (i % 2), .022 * r, 0, TAU); c.fill(); } c.restore(); ol(c, r, .035, P);
    c.beginPath(); c.ellipse(-.86 * r, Y + .06 * r, .1 * r, .09 * r, 0, 0, TAU); c.fillStyle = col; c.fill(); ol(c, r, .03); c.restore(); };

  // ===== GERMANY — engineer: yellow hard hat with goggles on its front, a big spanner in the hand, tool-belt straps
  const hardhat = t => (c, r) => { c.save(); c.translate(0, -.9 * r); c.rotate(-.04 + .015 * sin(t * 1.5));
    const B = P2(); B.ellipse(0, .12 * r, .96 * r, .17 * r, 0, 0, TAU); c.fillStyle = lin(c, 0, 0, 0, .3 * r, [[0, '#FFD84A'], [1, '#C89A10']]); c.fill(B); ol(c, r, .04, B);
    const D = P2(); D.moveTo(-.74 * r, .12 * r); D.bezierCurveTo(-.76 * r, -.66 * r, .76 * r, -.66 * r, .74 * r, .12 * r); D.quadraticCurveTo(0, .22 * r, -.74 * r, .12 * r);
    c.fillStyle = lin(c, -.6 * r, -.5 * r, .6 * r, .1 * r, [[0, '#FFF3A0'], [.45, '#FFCF1A'], [1, '#C88A00']]); c.fill(D); ol(c, r, .045, D);
    c.beginPath(); c.moveTo(-.12 * r, -.5 * r); c.lineTo(-.12 * r, .1 * r); c.lineTo(.12 * r, .1 * r); c.lineTo(.12 * r, -.5 * r); c.fillStyle = 'rgba(255,240,150,.7)'; c.fill(); ol(c, r, .025);
    // goggles pushed up on the hat: strap + two round lenses (above the eyes, never over them)
    c.beginPath(); c.moveTo(-.74 * r, -.02 * r); c.quadraticCurveTo(0, -.14 * r, .74 * r, -.02 * r); c.lineWidth = .09 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .055 * r; c.strokeStyle = '#3A3A44'; c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * .22 * r, -.1 * r, .16 * r, 0, TAU); c.fillStyle = '#5A5A66'; c.fill(); ol(c, r, .035); c.beginPath(); c.arc(s * .22 * r, -.1 * r, .11 * r, 0, TAU);
      c.fillStyle = rad(c, s * .22 * r - .04 * r, -.14 * r, .01 * r, .12 * r, [[0, '#E8FAFF'], [.5, '#6AC8E8'], [1, '#1E5A7A']]); c.fill(); ol(c, r, .02); }
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-.3 * r, -.36 * r, .14 * r, .05 * r, -.5, 0, TAU); c.fill(); c.restore(); };
  const spanner = t => (c, r) => { c.save(); const a = -.5 + .12 * sin(t * 2.4); c.translate(1.12 * r, .34 * r); glove(c, -.3 * r, -.1 * r, 0, 0, .34 * r, 0, 'fist', { sleeve: '#3A3A44' });
    c.rotate(a); const P = P2(); P.moveTo(-.06 * r, .1 * r); P.lineTo(-.06 * r, -.7 * r); P.arc(0, -.84 * r, .17 * r, PI * .65, PI * 2.35, false); P.lineTo(.06 * r, -.7 * r); P.lineTo(.06 * r, .1 * r); P.closePath();
    c.fillStyle = lin(c, -.17 * r, 0, .17 * r, 0, [[0, '#E8ECF0'], [.5, '#A8B0BA'], [1, '#5A626C']]); c.fill(P); ol(c, r, .035, P);
    c.beginPath(); c.moveTo(-.07 * r, -.96 * r); c.lineTo(0, -.84 * r); c.lineTo(.07 * r, -.96 * r); c.fillStyle = '#20202A'; c.fill(); c.restore(); };
  // ===== POLAND — winged hussar: two tall feathered wings rising behind the shoulders + the konfederatka cap
  // a curved wooden frame (red, gold rivets) from each shoulder up over the head, long eagle feathers fanning OUTWARD along it (white, grey tips)
  const wings = t => (c, r) => { c.save(); for (const s of [-1, 1]) { const fl = .04 * sin(t * 2.2 + s);
      const B = u => { const v = 1 - u, x0 = s * .72 * r, y0 = .2 * r, x1 = s * (1.42 + fl) * r, y1 = -.95 * r, x2 = s * .42 * r, y2 = -2.02 * r; return [v * v * x0 + 2 * v * u * x1 + u * u * x2, v * v * y0 + 2 * v * u * y1 + u * u * y2, 2 * v * (x1 - x0) + 2 * u * (x2 - x1), 2 * v * (y1 - y0) + 2 * u * (y2 - y1)]; };
      for (let i = 17; i >= 1; i--) { const u = i / 17, [x, y, tx, ty] = B(u), L0 = Math.hypot(tx, ty), ux = tx / L0, uy = ty / L0, nx = s > 0 ? -uy : uy, ny = s > 0 ? ux : -ux, L = (.62 - .22 * u) * r, w = .085 * r;
        const ex = x + nx * L - ux * L * .28, ey = y + ny * L - uy * L * .28 + .03 * r * sin(t * 3 + i);
        const F = P2(); F.moveTo(x, y); F.quadraticCurveTo((x + ex) / 2 + ux * w * 1.6, (y + ey) / 2 + uy * w * 1.6, ex, ey); F.quadraticCurveTo((x + ex) / 2 - ux * w, (y + ey) / 2 - uy * w, x, y); F.closePath();
        c.fillStyle = lin(c, x, y, ex, ey, [[0, '#FFFFFF'], [.65, '#ECE8DE'], [1, '#9A9488']]); c.fill(F); ol(c, r, .02, F);
        c.beginPath(); c.moveTo(x, y); c.lineTo((x + ex * 3) / 4, (y + ey * 3) / 4); c.lineWidth = .012 * r; c.strokeStyle = 'rgba(90,80,70,.6)'; c.stroke(); }
      c.beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = B(i / 24); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineWidth = .17 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .1 * r; c.strokeStyle = '#9A1A24'; c.stroke(); c.lineWidth = .03 * r; c.strokeStyle = 'rgba(255,200,200,.5)'; c.stroke();
      for (let i = 1; i < 6; i++) { const [x, y] = B(i / 6); c.beginPath(); c.arc(x, y, .035 * r, 0, TAU); c.fillStyle = '#F5C542'; c.fill(); ol(c, r, .015); } } c.restore(); };
  // ===== GREECE — hoplite: bronze helmet dome with a tall red crest (no cheek guards: the face stays open) + a round shield on the arm
  const hoplite = t => (c, r) => { c.save(); c.translate(0, -.7 * r);
    const crest = P2(); crest.moveTo(-.7 * r, -.38 * r); crest.bezierCurveTo(-.6 * r, -1.15 * r, .6 * r, -1.15 * r, .78 * r, -.3 * r); crest.lineTo(.56 * r, -.34 * r); crest.bezierCurveTo(.4 * r, -.84 * r, -.4 * r, -.84 * r, -.5 * r, -.4 * r); crest.closePath();
    c.fillStyle = lin(c, 0, -1.1 * r, 0, -.4 * r, [[0, '#F04040'], [1, '#981818']]); c.fill(crest); c.save(); c.clip(crest); c.strokeStyle = 'rgba(80,0,0,.45)'; c.lineWidth = .025 * r; for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(i * .09 * r, -1.2 * r); c.lineTo(i * .1 * r + .05 * r * sin(t * 3 + i), -.3 * r); c.stroke(); } c.restore(); ol(c, r, .04, crest);
    const D = P2(); D.moveTo(-.82 * r, .14 * r); D.bezierCurveTo(-.86 * r, -.6 * r, .86 * r, -.6 * r, .82 * r, .14 * r); D.lineTo(.6 * r, .12 * r); D.quadraticCurveTo(0, .04 * r, -.6 * r, .12 * r); D.closePath();
    c.fillStyle = lin(c, -.7 * r, -.5 * r, .7 * r, .1 * r, [[0, '#FFE6A0'], [.4, '#D8A040'], [1, '#7A4A10']]); c.fill(D); ol(c, r, .045, D);
    c.beginPath(); c.moveTo(-.8 * r, .02 * r); c.quadraticCurveTo(0, -.1 * r, .8 * r, .02 * r); c.lineWidth = .05 * r; c.strokeStyle = '#7A4A10'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-.36 * r, -.3 * r, .18 * r, .05 * r, -.5, 0, TAU); c.fill(); c.restore(); };
  const aspis = t => (c, r) => { c.save(); c.translate(-1.0 * r, .42 * r); c.rotate(-.08 + .04 * sin(t * 1.8)); c.scale(.62, 1);
    c.beginPath(); c.arc(0, 0, .48 * r, 0, TAU); c.fillStyle = lin(c, -.4 * r, -.4 * r, .4 * r, .4 * r, [[0, '#FFE6A0'], [.45, '#D8A040'], [1, '#6A3E0C']]); c.fill(); ol(c, r, .05);
    c.beginPath(); c.arc(0, 0, .36 * r, 0, TAU); c.fillStyle = '#1F5FB8'; c.fill(); ol(c, r, .03);
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 4; i++) c.fillRect(-.36 * r, (-.27 + i * .16) * r, .72 * r, .06 * r);
    c.beginPath(); c.arc(0, 0, .13 * r, 0, TAU); c.fillStyle = lin(c, -.1 * r, -.1 * r, .1 * r, .1 * r, GOLD); c.fill(); ol(c, r, .03); c.restore(); };
  // ===== NETHERLANDS — cyclist: orange aero helmet with vents + a bicycle under the ball (wheels left and right, the ball sits on the saddle)
  const aero = t => (c, r) => { c.save(); c.translate(0, -.72 * r); c.rotate(-.12);
    const D = P2(); D.moveTo(-.86 * r, .14 * r); D.bezierCurveTo(-.8 * r, -.62 * r, .5 * r, -.7 * r, .9 * r, -.08 * r); D.quadraticCurveTo(1.12 * r, .1 * r, .86 * r, .16 * r); D.quadraticCurveTo(0, .02 * r, -.86 * r, .14 * r);
    c.fillStyle = lin(c, -.6 * r, -.6 * r, .7 * r, .2 * r, [[0, '#FFC27A'], [.45, '#FF7A10'], [1, '#B04A00']]); c.fill(D); ol(c, r, .045, D);
    c.save(); c.clip(D); c.fillStyle = '#1A1A22'; for (const [x, y, a] of [[-.4, -.22, -.5], [-.05, -.36, -.2], [.32, -.3, .2], [.6, -.12, .5]]) { c.beginPath(); c.ellipse(x * r, y * r, .12 * r, .05 * r, a, 0, TAU); c.fill(); }
      c.fillStyle = '#FFFFFF'; c.fillRect(-.9 * r, -.02 * r, 1.8 * r, .05 * r); c.restore();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .74 * r, .12 * r); c.quadraticCurveTo(s * .84 * r, .5 * r, s * .6 * r, .86 * r); c.lineWidth = .04 * r; c.strokeStyle = INK; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(-.3 * r, -.34 * r, .2 * r, .05 * r, -.4, 0, TAU); c.fill(); c.restore(); };
  const bike = t => (c, r) => { c.save(); const sp = t * 7;
    for (const s of [-1, 1]) { const x = s * 1.12 * r, y = .7 * r; c.beginPath(); c.arc(x, y, .5 * r, 0, TAU); c.lineWidth = .14 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .08 * r; c.strokeStyle = '#2A2A30'; c.stroke();
      c.lineWidth = .02 * r; c.strokeStyle = '#C8CCD4'; for (let k = 0; k < 8; k++) { const a = sp + k * PI / 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * .44 * r, y + sin(a) * .44 * r); c.stroke(); }
      c.beginPath(); c.arc(x, y, .06 * r, 0, TAU); c.fillStyle = '#C8CCD4'; c.fill(); ol(c, r, .02); }
    c.lineCap = 'round'; for (const [w, col] of [[.12, INK], [.07, '#FF7A10']]) { c.lineWidth = w * r; c.strokeStyle = col; c.beginPath(); c.moveTo(-1.12 * r, .7 * r); c.lineTo(-.3 * r, .7 * r); c.lineTo(.5 * r, .1 * r); c.lineTo(1.12 * r, .7 * r); c.moveTo(-.3 * r, .7 * r); c.lineTo(-.55 * r, .05 * r); c.lineTo(.5 * r, .1 * r);
      c.moveTo(.5 * r, .1 * r); c.lineTo(.62 * r, -.2 * r); c.stroke(); }
    c.lineWidth = .07 * r; c.strokeStyle = INK; c.beginPath(); c.moveTo(.5 * r, -.22 * r); c.lineTo(.82 * r, -.26 * r); c.stroke(); c.restore(); };
  // ===== PORTUGAL — navigator: black tricorne with gold braid + a brass spyglass held out
  const tricorne = t => (c, r) => { c.save(); c.translate(0, -.8 * r); c.rotate(.06 + .02 * sin(t * 1.4));
    const P = P2(); P.moveTo(-1.02 * r, .1 * r); P.quadraticCurveTo(-.9 * r, -.3 * r, -.55 * r, -.22 * r); P.quadraticCurveTo(-.4 * r, -.68 * r, 0, -.62 * r); P.quadraticCurveTo(.4 * r, -.68 * r, .55 * r, -.22 * r);
    P.quadraticCurveTo(.9 * r, -.3 * r, 1.02 * r, .1 * r); P.quadraticCurveTo(0, -.02 * r, -1.02 * r, .1 * r); c.fillStyle = lin(c, 0, -.6 * r, 0, .1 * r, [[0, '#3A3A48'], [1, '#121218']]); c.fill(P); ol(c, r, .045, P);
    c.beginPath(); c.moveTo(-.98 * r, .06 * r); c.quadraticCurveTo(-.88 * r, -.26 * r, -.55 * r, -.18 * r); c.quadraticCurveTo(-.4 * r, -.62 * r, 0, -.57 * r); c.quadraticCurveTo(.4 * r, -.62 * r, .55 * r, -.18 * r); c.quadraticCurveTo(.88 * r, -.26 * r, .98 * r, .06 * r);
    c.lineWidth = .05 * r; c.strokeStyle = '#E8B830'; c.stroke();
    c.beginPath(); c.arc(-.5 * r, -.12 * r, .09 * r, 0, TAU); c.fillStyle = '#D0202E'; c.fill(); c.beginPath(); c.arc(-.5 * r, -.12 * r, .045 * r, 0, TAU); c.fillStyle = '#0A7A2A'; c.fill(); ol(c, r, .02); c.restore(); };
  const spyglass = t => (c, r) => { c.save(); c.translate(1.0 * r, .36 * r); glove(c, -.24 * r, -.12 * r, 0, 0, .34 * r, 0, 'fist', { sleeve: '#1A2A5A' }); c.rotate(-.55 + .06 * sin(t * 1.6));
    for (const [x0, x1, w] of [[-.1, .3, .13], [.3, .6, .11], [.6, .84, .09]]) { c.beginPath(); c.roundRect(x0 * r, -w * r, (x1 - x0) * r, 2 * w * r, .02 * r); c.fillStyle = lin(c, 0, -w * r, 0, w * r, BRASS); c.fill(); ol(c, r, .03); }
    c.beginPath(); c.ellipse(.86 * r, 0, .03 * r, .1 * r, 0, 0, TAU); c.fillStyle = '#9AE0FF'; c.fill(); ol(c, r, .02); c.fillStyle = '#5A3A1A'; c.fillRect(-.06 * r, -.13 * r, .12 * r, .26 * r); c.restore(); };
  // ===== SWITZERLAND — alpinist: the alpine hat (national) + a rope coil across + the many-blade pocket knife fanned open in the hand
  const knife = t => (c, r) => { c.save(); c.translate(1.02 * r, .36 * r); glove(c, -.24 * r, -.1 * r, 0, 0, .34 * r, 0, 'fist', { sleeve: '#C8202A' }); c.rotate(-.3);
    const n = 10, sw = .5 + .5 * sin(t * 1.2); for (let i = 0; i < n; i++) { c.save(); c.rotate(-1.4 + i * .28 * (.7 + .3 * sw)); const L = (.36 + .1 * (i % 3)) * r;
      c.beginPath(); c.moveTo(0, -.03 * r); c.lineTo(L, -.04 * r); c.lineTo(L + .06 * r, 0); c.lineTo(L, .03 * r); c.lineTo(0, .03 * r); c.closePath(); c.fillStyle = lin(c, 0, -.04 * r, 0, .04 * r, [[0, '#F4F6FA'], [1, '#8A929C']]); c.fill(); ol(c, r, .018); c.restore(); }
    c.beginPath(); c.roundRect(-.2 * r, -.08 * r, .4 * r, .16 * r, .07 * r); c.fillStyle = '#D52B1E'; c.fill(); ol(c, r, .03);
    c.fillStyle = '#FFFFFF'; c.fillRect(-.035 * r, -.055 * r, .07 * r, .11 * r); c.fillRect(-.055 * r, -.02 * r, .11 * r, .04 * r); c.restore(); };
  // ===== IRELAND — the lucky one: a tall green top hat with a shamrock and a gold buckle (silhouette up), straps + a flask
  const tophat = t => (c, r) => { c.save(); c.translate(.06 * r, -.8 * r); c.rotate(.1 + .03 * sin(t * 1.7));
    const B = P2(); B.ellipse(0, .08 * r, .78 * r, .16 * r, 0, 0, TAU); c.fillStyle = lin(c, 0, -.08 * r, 0, .24 * r, [[0, '#2AA04A'], [1, '#0E5A24']]); c.fill(B); ol(c, r, .04, B);
    const T = P2(); T.moveTo(-.46 * r, .06 * r); T.lineTo(-.54 * r, -.86 * r); T.quadraticCurveTo(0, -.96 * r, .54 * r, -.86 * r); T.lineTo(.46 * r, .06 * r); T.quadraticCurveTo(0, .14 * r, -.46 * r, .06 * r);
    c.fillStyle = lin(c, -.5 * r, 0, .5 * r, 0, [[0, '#46C86A'], [.5, '#1E8A3C'], [1, '#0A4A1C']]); c.fill(T); ol(c, r, .045, T);
    c.beginPath(); c.ellipse(0, -.86 * r, .54 * r, .1 * r, 0, 0, TAU); c.fillStyle = '#2AA04A'; c.fill(); ol(c, r, .035);
    c.beginPath(); c.moveTo(-.48 * r, -.18 * r); c.quadraticCurveTo(0, -.1 * r, .48 * r, -.18 * r); c.lineTo(.47 * r, -.02 * r); c.quadraticCurveTo(0, .06 * r, -.47 * r, -.02 * r); c.closePath(); c.fillStyle = '#1A1A1A'; c.fill(); ol(c, r, .025);
    c.beginPath(); c.roundRect(-.12 * r, -.17 * r, .24 * r, .17 * r, .02 * r); c.lineWidth = .045 * r; c.strokeStyle = lin(c, -.1 * r, 0, .1 * r, 0, GOLD); c.stroke();
    const sh = U.shamrock; if (sh) sh(c, .3 * r, -.42 * r, .22 * r, .3); else { c.fillStyle = '#3BB04A'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(.3 * r + cos(k * 2.1) * .07 * r, -.42 * r + sin(k * 2.1) * .07 * r, .07 * r, 0, TAU); c.fill(); ol(c, r, .02); } }
    c.restore(); };
  // ===== CHINA — kung-fu master: a long braid swinging behind, a black kung-fu jacket on the lower sides with gold frog buttons, a cloth cap
  const braid = t => (c, r) => { c.save(); const w = sin(t * 2.6); c.translate(.5 * r, -.7 * r);
    for (let i = 0; i < 9; i++) { const u = i / 8, x = (.35 + .4 * u) * r + .12 * r * w * u, y = (.1 + 1.25 * u) * r; c.beginPath(); c.ellipse(x, y, .1 * r * (1 - .3 * u), .09 * r, .5 + (i % 2) * -.9, 0, TAU);
      c.fillStyle = i % 2 ? '#1A1A22' : '#2E2E3A'; c.fill(); ol(c, r, .025); }
    c.beginPath(); c.moveTo(.75 * r + .12 * r * w, 1.38 * r); c.lineTo(.62 * r + .12 * r * w, 1.56 * r); c.lineTo(.9 * r + .12 * r * w, 1.56 * r); c.closePath(); c.fillStyle = '#D0202E'; c.fill(); ol(c, r, .025); c.restore(); };
  const kfJacket = t => (c, r) => { c.save(); for (const s of [-1, 1]) { const P = P2(); P.moveTo(s * .99 * r, -.04 * r); P.quadraticCurveTo(s * 1.04 * r, .55 * r, s * .62 * r, .9 * r);
      P.quadraticCurveTo(s * .72 * r, .4 * r, s * .88 * r, -.2 * r); P.closePath(); c.fillStyle = lin(c, s * r, 0, s * .5 * r, 0, [[0, '#0E0E14'], [1, '#2E2E3A']]); c.fill(P); ol(c, r, .04, P);
      c.beginPath(); c.moveTo(s * .88 * r, -.2 * r); c.quadraticCurveTo(s * .72 * r, .4 * r, s * .62 * r, .9 * r); c.lineWidth = .06 * r; c.strokeStyle = '#E8B830'; c.stroke();
      for (let i = 0; i < 3; i++) { const y = (.06 + i * .24) * r, x = s * (.86 - .07 * i) * r; c.beginPath(); c.ellipse(x - s * .06 * r, y, .09 * r, .035 * r, 0, 0, TAU); c.lineWidth = .03 * r; c.strokeStyle = '#E8B830'; c.stroke(); c.beginPath(); c.arc(x - s * .14 * r, y, .03 * r, 0, TAU); c.fillStyle = '#E8B830'; c.fill(); } } c.restore(); };
  const kfCap = t => (c, r) => { c.save(); c.translate(0, -.74 * r);
    const D = P2(); D.moveTo(-.66 * r, .12 * r); D.bezierCurveTo(-.68 * r, -.44 * r, .68 * r, -.44 * r, .66 * r, .12 * r); D.quadraticCurveTo(0, .2 * r, -.66 * r, .12 * r); c.fillStyle = lin(c, -.5 * r, -.4 * r, .5 * r, .1 * r, [[0, '#3A3A48'], [1, '#0E0E14']]); c.fill(D); ol(c, r, .04, D);
    c.save(); c.clip(D); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = .02 * r; for (const k of [-.4, -.13, .13, .4]) { c.beginPath(); c.moveTo(0, -.34 * r); c.lineTo(k * 1.6 * r, .2 * r); c.stroke(); } c.restore();
    c.beginPath(); c.moveTo(-.66 * r, .1 * r); c.quadraticCurveTo(0, .2 * r, .66 * r, .1 * r); c.lineWidth = .08 * r; c.strokeStyle = '#7A1018'; c.stroke();
    c.beginPath(); c.arc(0, -.34 * r, .08 * r, 0, TAU); c.fillStyle = '#D0202E'; c.fill(); ol(c, r, .025); c.restore(); };
  // ===== PHILIPPINES — the climber: a red bandana + a pair of flip-flops in the hand + a banana-leaf hiking pack
  const tsinelas = t => (c, r) => { c.save(); c.translate(1.02 * r, .38 * r); glove(c, -.24 * r, -.1 * r, 0, 0, .34 * r, 0, 'fist', { sleeve: '#F4D020' }); c.rotate(-.9 + .15 * sin(t * 3));
    for (const [dx, col] of [[-.06, '#1E5AC8'], [.08, '#2A6AE0']]) { c.save(); c.translate(dx * r, -.1 * r); c.rotate(dx * 3); c.beginPath(); c.ellipse(0, -.32 * r, .13 * r, .32 * r, 0, 0, TAU); c.fillStyle = col; c.fill(); ol(c, r, .03);
      c.beginPath(); c.moveTo(-.1 * r, -.36 * r); c.lineTo(0, -.52 * r); c.lineTo(.1 * r, -.36 * r); c.lineWidth = .04 * r; c.strokeStyle = '#F4F4F4'; c.stroke(); c.restore(); } c.restore(); };
  // ===== VIETNAM — the jungle master: the conical hat (national) + a coil of vine (trap maker) + a bamboo flask
  const bambooFlask = t => (c, r) => { c.save(); c.translate(.92 * r, .46 * r); c.rotate(.15 + .08 * sin(t * 2.8));
    c.beginPath(); c.moveTo(-.2 * r, -.88 * r); c.quadraticCurveTo(-.04 * r, -.5 * r, 0, -.3 * r); c.lineWidth = .03 * r; c.strokeStyle = '#4A6A20'; c.stroke();
    c.beginPath(); c.roundRect(-.1 * r, -.3 * r, .2 * r, .56 * r, .05 * r); c.fillStyle = lin(c, -.1 * r, 0, .1 * r, 0, [[0, '#B8D86A'], [.5, '#E0F0A0'], [1, '#6A8A2A']]); c.fill(); ol(c, r, .03);
    for (const y of [-.12, .1]) { c.beginPath(); c.moveTo(-.1 * r, y * r); c.lineTo(.1 * r, y * r); c.lineWidth = .03 * r; c.strokeStyle = '#4A6A20'; c.stroke(); } c.restore(); };
  // ===== TURKEY — pehlivan wrestler: a big curled moustache (between the eyes and the mouth), oiled leather kispet low on the ball, a sash
  const moustache = t => (c, r) => { c.save(); c.translate(0, .17 * r); c.scale(1.4, 1.25); const w = .02 * r * sin(t * 2);
    for (const s of [-1, 1]) { const P = P2(); P.moveTo(0, -.04 * r); P.bezierCurveTo(s * .18 * r, -.12 * r, s * .4 * r, -.04 * r, s * .46 * r, -.14 * r + w); P.bezierCurveTo(s * .54 * r, -.26 * r, s * .4 * r, -.32 * r, s * .38 * r, -.2 * r + w);
      P.bezierCurveTo(s * .44 * r, -.14 * r, s * .3 * r, .06 * r, 0, .03 * r); P.closePath(); c.fillStyle = lin(c, 0, -.2 * r, 0, .05 * r, [[0, '#3A2414'], [1, '#120A04']]); c.fill(P); ol(c, r, .025, P); } c.restore(); };
  const kispet = t => (c, r) => { c.save(); const P = P2(); P.moveTo(-.77 * r, .64 * r); P.quadraticCurveTo(0, .74 * r, .77 * r, .64 * r); P.arc(0, 0, r * 1.01, .69, PI - .69); P.closePath();
    c.fillStyle = lin(c, 0, .45 * r, 0, r, [[0, '#6A3E1C'], [.5, '#3A200C'], [1, '#22120A']]); c.fill(P); c.save(); c.clip(P); c.fillStyle = 'rgba(255,230,180,.35)'; c.beginPath(); c.ellipse(-.3 * r, .7 * r, .3 * r, .06 * r, -.2, 0, TAU); c.fill();
      c.strokeStyle = '#E8C890'; c.lineWidth = .025 * r; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * .18 * r - .04 * r, .78 * r); c.lineTo(i * .18 * r + .04 * r, .86 * r); c.moveTo(i * .18 * r + .04 * r, .78 * r); c.lineTo(i * .18 * r - .04 * r, .86 * r); c.stroke(); } c.restore(); ol(c, r, .04, P);
    c.beginPath(); c.moveTo(-.75 * r, .64 * r); c.quadraticCurveTo(0, .74 * r, .75 * r, .64 * r); c.lineWidth = .1 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .065 * r; c.strokeStyle = '#E30A17'; c.stroke(); c.restore(); };
  // ===== MONGOLIA — nomad archer: the fur hat (library) + a bow and a quiver of arrows behind the back + the deel collar band
  const bowBack = t => (c, r) => { c.save(); c.rotate(-.5);
    c.beginPath(); c.moveTo(-.2 * r, -1.25 * r); c.bezierCurveTo(-.75 * r, -.8 * r, -.75 * r, .8 * r, -.2 * r, 1.25 * r); c.lineWidth = .14 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .085 * r; c.strokeStyle = lin(c, -.8 * r, 0, 0, 0, [[0, '#5A3410'], [1, '#B87A34']]); c.stroke();
    c.beginPath(); c.moveTo(-.2 * r, -1.25 * r); c.lineTo(-.2 * r, 1.25 * r); c.lineWidth = .02 * r; c.strokeStyle = '#F4F0E0'; c.stroke(); c.restore();
    c.save(); c.translate(.62 * r, -.5 * r); c.rotate(.45); c.beginPath(); c.roundRect(-.13 * r, -.55 * r, .26 * r, .8 * r, .06 * r); c.fillStyle = lin(c, -.13 * r, 0, .13 * r, 0, [[0, '#8A2A1A'], [1, '#4A120A']]); c.fill(); ol(c, r, .035);
    for (let i = 0; i < 4; i++) { const x = (-.08 + i * .055) * r; c.beginPath(); c.moveTo(x, -.55 * r); c.lineTo(x, -.86 * r); c.lineWidth = .025 * r; c.strokeStyle = '#6A4A20'; c.stroke();
      c.beginPath(); c.moveTo(x, -.95 * r); c.lineTo(x - .05 * r, -.8 * r); c.lineTo(x + .05 * r, -.8 * r); c.closePath(); c.fillStyle = i % 2 ? '#F4F0E0' : '#D0202E'; c.fill(); ol(c, r, .015); } c.restore(); };
  // ===== SAUDI ARABIA — the sheikh: a WHITE ghutra with the black igal, a gold medallion chain UNDER the face, a jingling gold-coin pouch
  const whiteGhutra = t => (c, r) => { c.save(); const P = P2(); P.moveTo(-.98 * r, -.02 * r); P.bezierCurveTo(-1.02 * r, -.95 * r, -.4 * r, -1.2 * r, 0, -1.18 * r); P.bezierCurveTo(.4 * r, -1.2 * r, 1.02 * r, -.95 * r, .98 * r, -.02 * r);
    P.lineTo(.8 * r, -.2 * r); P.quadraticCurveTo(.66 * r, -.62 * r, 0, -.66 * r); P.quadraticCurveTo(-.66 * r, -.62 * r, -.8 * r, -.2 * r); P.closePath();
    c.fillStyle = lin(c, -.6 * r, -1.1 * r, .6 * r, -.1 * r, [[0, '#FFFFFF'], [.6, '#F0F0EC'], [1, '#C8C8C0']]); c.fill(P); ol(c, r, .04, P);
    c.strokeStyle = 'rgba(120,120,110,.35)'; c.lineWidth = .02 * r; for (const k of [-.5, 0, .5]) { c.beginPath(); c.moveTo(k * .9 * r, -1.1 * r); c.quadraticCurveTo(k * 1.2 * r, -.6 * r, k * 1.5 * r, -.15 * r); c.stroke(); }
    for (const k of [0, 1]) { c.strokeStyle = INK; c.lineWidth = .14 * r; c.beginPath(); c.ellipse(0, (-.9 + k * .13) * r, .66 * r, .14 * r, 0, PI * 1.04, PI * 1.96); c.stroke(); c.strokeStyle = '#2A2A30'; c.lineWidth = .08 * r; c.stroke(); }
    c.restore(); };
  const whiteGhutraBack = t => (c, r) => { c.save(); const f = .03 * r * sin(t * 2.2);
    for (const s of [-1, 1]) { const P = P2(); P.moveTo(s * .88 * r, -.55 * r); P.quadraticCurveTo(s * 1.24 * r, .2 * r, s * (1.08 * r - f), 1.0 * r); P.lineTo(s * .5 * r, .98 * r); P.quadraticCurveTo(s * .9 * r, .3 * r, s * .72 * r, -.4 * r); P.closePath();
      c.fillStyle = lin(c, s * .7 * r, 0, s * 1.2 * r, 0, [[0, '#FFFFFF'], [1, '#C8C8C0']]); c.fill(P); ol(c, r, .035, P); } c.restore(); };
  const goldChain = t => (c, r) => { c.save(); const y = 1.2 * r; c.beginPath(); c.moveTo(-.5 * r, .82 * r); c.quadraticCurveTo(0, y + .1 * r, .5 * r, .82 * r); c.lineWidth = .07 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .045 * r; c.strokeStyle = '#F5C542'; c.setLineDash([.05 * r, .03 * r]); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.arc(0, y + .06 * r, .16 * r, 0, TAU); c.fillStyle = lin(c, -.16 * r, y - .1 * r, .16 * r, y + .2 * r, GOLD); c.fill(); ol(c, r, .035);
    const g = (t * .6) % 1; c.save(); c.beginPath(); c.arc(0, y + .06 * r, .16 * r, 0, TAU); c.clip(); c.fillStyle = 'rgba(255,255,240,.75)'; c.translate((-.3 + .6 * g) * r, y); c.rotate(.6); c.fillRect(-.03 * r, -.3 * r, .06 * r, .6 * r); c.restore(); c.restore(); };
  const coinPouch = t => (c, r) => { c.save(); c.translate(1.02 * r, .4 * r); glove(c, -.24 * r, -.1 * r, 0, 0, .34 * r, 0, 'fist', { sleeve: '#F4F4F0' });
    c.translate(0, .26 * r); c.rotate(.1 * sin(t * 2.5)); const P = P2(); P.moveTo(-.1 * r, -.18 * r); P.quadraticCurveTo(-.32 * r, .02 * r, -.24 * r, .2 * r); P.quadraticCurveTo(0, .32 * r, .24 * r, .2 * r); P.quadraticCurveTo(.32 * r, .02 * r, .1 * r, -.18 * r); P.closePath();
    c.fillStyle = lin(c, -.3 * r, 0, .3 * r, 0, [[0, '#2A7A3A'], [1, '#0E3A18']]); c.fill(P); ol(c, r, .035, P); c.fillStyle = '#F5C542'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse((-.1 + i * .1) * r, -.2 * r - .03 * r * (i % 2), .07 * r, .04 * r, 0, 0, TAU); c.fill(); ol(c, r, .018); }
    U.starN(c, 0, .06 * r, .06 * r, 4, .4); c.fillStyle = '#F5C542'; c.fill(); c.restore(); };
  // ===== MOROCCO — desert traveller: the fez (national) + a striped burnous hood hanging behind + the cloak edges + a water skin
  const burnousBack = t => (c, r) => { c.save(); const f = .03 * r * sin(t * 1.8);
    const P = P2(); P.moveTo(-.98 * r, .8 * r); P.quadraticCurveTo(-1.22 * r + f, .1 * r, -.98 * r, -.5 * r); P.quadraticCurveTo(-.7 * r, -1.08 * r, 0, -1.1 * r); P.quadraticCurveTo(.6 * r, -1.12 * r, .9 * r, -.9 * r);
    P.quadraticCurveTo(1.25 * r, -1.0 * r, 1.42 * r - f, -.62 * r); P.quadraticCurveTo(1.2 * r, -.62 * r, 1.04 * r, -.4 * r); P.quadraticCurveTo(1.2 * r - f, .2 * r, .98 * r, .8 * r); P.closePath();
    c.fillStyle = lin(c, -r, -r, r, r, [[0, '#E8D6B0'], [1, '#A88A5A']]); c.fill(P); c.save(); c.clip(P); c.strokeStyle = 'rgba(120,70,30,.5)'; c.lineWidth = .06 * r; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * .25 * r, -1.4 * r); c.lineTo(i * .25 * r + .3 * r, 1 * r); c.stroke(); } c.restore(); ol(c, r, .04, P); c.restore(); };
  const waterskin = t => (c, r) => { c.save(); c.translate(-.92 * r, .5 * r); c.rotate(-.2 + .07 * sin(t * 2.6)); c.beginPath(); c.moveTo(.25 * r, -.9 * r); c.quadraticCurveTo(.05 * r, -.5 * r, 0, -.2 * r); c.lineWidth = .03 * r; c.strokeStyle = '#4A3420'; c.stroke();
    const P = P2(); P.moveTo(-.04 * r, -.24 * r); P.quadraticCurveTo(-.26 * r, -.1 * r, -.2 * r, .14 * r); P.quadraticCurveTo(0, .3 * r, .2 * r, .14 * r); P.quadraticCurveTo(.26 * r, -.1 * r, .04 * r, -.24 * r); P.closePath();
    c.fillStyle = lin(c, -.2 * r, 0, .2 * r, 0, [[0, '#B87A3A'], [1, '#6A3E14']]); c.fill(P); ol(c, r, .035, P); c.fillStyle = '#C1272D'; c.fillRect(-.2 * r, -.02 * r, .4 * r, .05 * r); c.restore(); };
  // ===== SOUTH AFRICA — rugby: a padded scrum cap, the green-and-gold jersey collar band, a rugby ball under the arm
  const scrumCap = t => (c, r) => { c.save(); c.translate(0, -.82 * r); c.scale(.92, .92);
    const D = P2(); D.moveTo(-.84 * r, .14 * r); D.bezierCurveTo(-.86 * r, -.56 * r, .86 * r, -.56 * r, .84 * r, .14 * r); D.quadraticCurveTo(0, .26 * r, -.84 * r, .14 * r);
    c.fillStyle = lin(c, -.6 * r, -.5 * r, .6 * r, .1 * r, [[0, '#2AA05A'], [1, '#00553A']]); c.fill(D); ol(c, r, .045, D);
    c.save(); c.clip(D); c.strokeStyle = INK; c.lineWidth = .03 * r; for (const k of [-.45, 0, .45]) { c.beginPath(); c.moveTo(k * .5 * r, -.45 * r); c.quadraticCurveTo(k * 1.3 * r, -.1 * r, k * 1.9 * r, .3 * r); c.stroke(); }
      c.beginPath(); c.moveTo(-.9 * r, -.12 * r); c.quadraticCurveTo(0, -.32 * r, .9 * r, -.12 * r); c.stroke(); c.restore();
    c.beginPath(); c.moveTo(-.84 * r, .12 * r); c.quadraticCurveTo(0, .24 * r, .84 * r, .12 * r); c.lineWidth = .07 * r; c.strokeStyle = '#FFB612'; c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .82 * r, .3 * r, .1 * r, .17 * r, 0, 0, TAU); c.fillStyle = '#00553A'; c.fill(); ol(c, r, .03); }
    c.beginPath(); c.moveTo(-.78 * r, .44 * r); c.quadraticCurveTo(0, .96 * r, .78 * r, .44 * r); c.lineWidth = .03 * r; c.strokeStyle = INK; c.stroke(); c.restore(); };
  const rugbyBall = t => (c, r) => { c.save(); c.translate(-1.0 * r, .4 * r); glove(c, .24 * r, -.1 * r, 0, .1 * r, .34 * r, 0, 'fist', { sleeve: '#007A4D' }); c.rotate(-.6 + .1 * sin(t * 2));
    c.beginPath(); c.ellipse(0, -.06 * r, .36 * r, .23 * r, 0, 0, TAU); c.fillStyle = lin(c, 0, -.3 * r, 0, .2 * r, [[0, '#FFFFFF'], [1, '#C8C8C0']]); c.fill(); ol(c, r, .04);
    c.beginPath(); c.ellipse(0, -.06 * r, .36 * r, .23 * r, 0, -.5, .5); c.lineWidth = .06 * r; c.strokeStyle = '#007A4D'; c.stroke(); c.beginPath(); c.ellipse(0, -.06 * r, .36 * r, .23 * r, 0, PI - .5, PI + .5); c.stroke();
    c.beginPath(); c.moveTo(-.12 * r, -.26 * r); c.lineTo(.12 * r, -.26 * r); c.lineWidth = .025 * r; c.strokeStyle = INK; c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * .05 * r, -.3 * r); c.lineTo(i * .05 * r, -.22 * r); c.stroke(); } c.restore(); };
  // ===== COLOMBIA — the tracker: the sombrero vueltiao (wide flat brim, black-and-cream bands) + a striped mochila bag on the side
  const vueltiao = t => (c, r) => { c.save(); c.translate(0, -.86 * r); c.rotate(-.04 + .02 * sin(t * 1.5));
    const B = P2(); B.ellipse(0, .1 * r, 1.22 * r, .24 * r, 0, 0, TAU); c.fillStyle = '#F2E6C4'; c.fill(B); c.save(); c.clip(B);
      for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(0, .1 * r, (1.18 - k * .14) * r, (.22 - k * .028) * r, 0, 0, TAU); c.lineWidth = .045 * r; c.strokeStyle = k % 2 ? '#F2E6C4' : '#1A1410'; c.stroke(); }
      c.strokeStyle = '#1A1410'; c.lineWidth = .02 * r; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; c.beginPath(); c.moveTo(cos(a) * .64 * r, .1 * r + sin(a) * .12 * r); c.lineTo(cos(a) * 1.2 * r, .1 * r + sin(a) * .24 * r); c.stroke(); } c.restore(); ol(c, r, .04, B);
    const D = P2(); D.moveTo(-.5 * r, .1 * r); D.lineTo(-.4 * r, -.5 * r); D.quadraticCurveTo(0, -.62 * r, .4 * r, -.5 * r); D.lineTo(.5 * r, .1 * r); D.quadraticCurveTo(0, .18 * r, -.5 * r, .1 * r);
    c.fillStyle = '#F2E6C4'; c.fill(D); c.save(); c.clip(D); for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#F2E6C4' : '#1A1410'; c.fillRect(-.6 * r, (-.58 + k * .12) * r, 1.2 * r, .06 * r); }
      c.fillStyle = '#1A1410'; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * .12 * r, -.22 * r); c.lineTo(i * .12 * r + .06 * r, -.3 * r); c.lineTo(i * .12 * r + .12 * r, -.22 * r); c.lineTo(i * .12 * r + .06 * r, -.14 * r); c.fill(); } c.restore(); ol(c, r, .045, D);
    c.restore(); };
  const mochila = t => (c, r) => { c.save(); c.translate(-.98 * r, .46 * r); c.rotate(-.15 + .07 * sin(t * 2.4)); c.beginPath(); c.moveTo(.3 * r, -.95 * r); c.quadraticCurveTo(.05 * r, -.6 * r, 0, -.28 * r); c.lineWidth = .05 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .03 * r; c.strokeStyle = '#FCD116'; c.stroke();
    const P = P2(); P.moveTo(-.22 * r, -.3 * r); P.lineTo(.22 * r, -.3 * r); P.quadraticCurveTo(.26 * r, .12 * r, .18 * r, .22 * r); P.lineTo(-.18 * r, .22 * r); P.quadraticCurveTo(-.26 * r, .12 * r, -.22 * r, -.3 * r); P.closePath();
    c.fillStyle = '#FCD116'; c.fill(P); c.save(); c.clip(P); const cols = ['#CE1126', '#003893', '#FCD116', '#1A8A3A']; for (let k = 0; k < 7; k++) { c.fillStyle = cols[k % 4]; c.fillRect(-.3 * r, (-.3 + k * .075) * r, .6 * r, .04 * r); }
      c.fillStyle = '#FFFFFF'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * .08 * r, -.06 * r); c.lineTo(i * .08 * r + .04 * r, -.11 * r); c.lineTo(i * .08 * r + .08 * r, -.06 * r); c.fill(); } c.restore(); ol(c, r, .035, P); c.restore(); };
  // ===== PERU — Andes climber: the chullo (library) + the poncho band (library) + a trekking pole in the hand
  const pole = t => (c, r) => { c.save(); c.translate(1.02 * r, .36 * r); glove(c, -.24 * r, -.1 * r, 0, 0, .34 * r, 0, 'fist', { sleeve: '#D91023' }); c.rotate(.18 + .05 * sin(t * 2));
    c.beginPath(); c.moveTo(0, -.9 * r); c.lineTo(0, .7 * r); c.lineWidth = .08 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .045 * r; c.strokeStyle = '#C8CCD4'; c.stroke();
    c.beginPath(); c.roundRect(-.05 * r, -1.0 * r, .1 * r, .24 * r, .03 * r); c.fillStyle = '#D91023'; c.fill(); ol(c, r, .025); c.beginPath(); c.arc(0, .58 * r, .09 * r, 0, TAU); c.fillStyle = '#2A2A30'; c.fill(); ol(c, r, .02); c.restore(); };
  // ===== CUBA — baseball: a navy cap with a red brim (an unlit cigar tucked in the band) + a bat on the shoulder
  const bbCap = t => (c, r) => { c.save(); c.translate(0, -.84 * r); c.rotate(.08);
    const V = P2(); V.moveTo(.2 * r, .12 * r); V.quadraticCurveTo(.9 * r, .06 * r, 1.08 * r, .24 * r); V.quadraticCurveTo(.8 * r, .3 * r, .2 * r, .24 * r); V.closePath(); c.fillStyle = lin(c, 0, .06 * r, 0, .3 * r, [[0, '#E83040'], [1, '#9A0A1A']]); c.fill(V); ol(c, r, .04, V);
    const D = P2(); D.moveTo(-.8 * r, .16 * r); D.bezierCurveTo(-.82 * r, -.6 * r, .82 * r, -.6 * r, .8 * r, .16 * r); D.quadraticCurveTo(0, .22 * r, -.8 * r, .16 * r); c.fillStyle = lin(c, -.6 * r, -.5 * r, .6 * r, .1 * r, [[0, '#3A5AC8'], [1, '#001A5A']]); c.fill(D); ol(c, r, .045, D);
    c.save(); c.clip(D); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .02 * r; for (const k of [-.4, 0, .4]) { c.beginPath(); c.moveTo(0, -.42 * r); c.quadraticCurveTo(k * r, -.2 * r, k * 1.7 * r, .2 * r); c.stroke(); } c.restore();
    c.beginPath(); c.arc(0, -.42 * r, .06 * r, 0, TAU); c.fillStyle = '#E83040'; c.fill(); ol(c, r, .02);
    c.fillStyle = '#E83040'; c.font = `900 ${.34 * r}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.scale(1, .9); c.fillText('C', -.08 * r, -.12 * r / .9); c.restore();
    c.save(); c.translate(-.55 * r, -.02 * r); c.rotate(-.35); c.beginPath(); c.roundRect(-.3 * r, -.05 * r, .6 * r, .1 * r, .05 * r); c.fillStyle = lin(c, 0, -.05 * r, 0, .05 * r, [[0, '#9A6A3A'], [1, '#5A3414']]); c.fill(); ol(c, r, .025);
      c.fillStyle = '#E8C060'; c.fillRect(.08 * r, -.05 * r, .08 * r, .1 * r); c.fillStyle = '#C8A080'; c.beginPath(); c.ellipse(-.3 * r, 0, .02 * r, .05 * r, 0, 0, TAU); c.fill(); c.restore(); c.restore(); };
  const bat = t => (c, r) => { c.save(); c.translate(1.0 * r, .38 * r); glove(c, -.24 * r, -.1 * r, 0, 0, .34 * r, 0, 'fist', { sleeve: '#002A8F' }); c.rotate(-2.3 + .08 * sin(t * 2.2));
    const P = P2(); P.moveTo(-.05 * r, .1 * r); P.lineTo(-.04 * r, -.4 * r); P.quadraticCurveTo(-.13 * r, -1.0 * r, -.1 * r, -1.18 * r); P.quadraticCurveTo(0, -1.26 * r, .1 * r, -1.18 * r); P.quadraticCurveTo(.13 * r, -1.0 * r, .04 * r, -.4 * r); P.lineTo(.05 * r, .1 * r); P.closePath();
    c.fillStyle = lin(c, -.12 * r, 0, .12 * r, 0, [[0, '#F0D8A8'], [.5, '#D8B070'], [1, '#8A6430']]); c.fill(P); ol(c, r, .035, P); c.beginPath(); c.ellipse(0, .12 * r, .08 * r, .04 * r, 0, 0, TAU); c.fillStyle = '#8A6430'; c.fill(); ol(c, r, .02); c.restore(); };

  const UB = k => U[k] || (() => () => {});
  const lift = (fn, dy) => (c, r, b) => { c.save(); c.translate(0, -dy * r); fn(c, r, b); c.restore(); };
  const natOver = (id, t) => nat(id, t).over || [], natUnder = (id, t) => nat(id, t).under || [];
  const W = {
    DE: t => ({ under: [pack('#3A3A44', '#C89A10')], over: [hardhat(t)], props: [straps('#3A3A44'), spanner(t)] }),
    PL: t => ({ under: [wings(t)], over: [...natOver('PL', t)], props: [flask(t, -1, '#DC143C')] }),
    GR: t => ({ under: [pack('#6A4A20', '#1F5FB8')], over: [hoplite(t)], props: [aspis(t), straps('#6A4A20')] }),
    NL: t => ({ under: [bike(t)], over: [aero(t)], props: [flask(t, -1, '#FF7A10')] }),
    PT: t => ({ under: [pack('#1A2A5A', '#C8A040')], over: [tricorne(t)], props: [straps('#1A2A5A'), spyglass(t)] }),
    CH: t => ({ under: [pack('#C8202A', '#F4F4F4')], over: [...natOver('CH', t)], props: [coil(t, -1), knife(t)] }),
    IE: t => ({ under: [pack('#6A4A2A', '#169B62')], over: [tophat(t)], props: [straps('#0E5A24'), flask(t, 1, '#FF883E')] }),
    CN: t => ({ under: [braid(t)], over: [kfCap(t)], props: [kfJacket(t)] }),
    PH: t => ({ under: [pack('#3A7A2A', '#F4D020')], over: [bandana(t, '#E8202E', '#8A0A14')], props: [straps('#3A5A20'), tsinelas(t)] }),
    VN: t => ({ under: [pack('#4A6A20', '#C8A040')], over: natOver('VN', t).map(f => lift(f, .1)), props: [coil(t, -1, '#5A8A2A', '#2A4A10'), bambooFlask(t)] }),
    TR: t => ({ over: [bandana(t, '#E30A17', '#8A0610', '#FFFFFF', -.72)], props: [kispet(t), moustache(t)] }),
    MN: t => ({ under: [bowBack(t)], over: [lift(UB('loovuuz')(t), .07)], props: [UB('deel')(t)] }),
    SA: t => ({ under: [whiteGhutraBack(t)], over: [whiteGhutra(t)], props: [goldChain(t), coinPouch(t)] }),
    MA: t => ({ under: [burnousBack(t)], over: [...natOver('MA', t)], props: [waterskin(t)] }),
    ZA: t => ({ over: [scrumCap(t)], props: [rugbyBall(t), flask(t, 1, '#FFB612')] }),
    CO: t => ({ under: [pack('#6A4A2A', '#CE1126')], over: [vueltiao(t)], props: [mochila(t)] }),
    PE: t => ({ under: [pack('#6A2A1A', '#F4F4F4')], over: [lift(UB('chullo')(t), .1)], props: [pole(t)] }),
    CU: t => ({ under: [pack('#002A8F', '#CF142B')], over: [bbCap(t)], props: [straps('#1A2A5A'), bat(t)] }) };
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'survival', fn);
})();
