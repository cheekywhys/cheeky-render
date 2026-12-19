// tools/arena/lib/heroes_wear2.js — WARDROBE theme 'heroes', part 2 (long_arena_probe 15.12): JP ninja, MX luchador, FR musketeer, AU tracker, KR esports pro, UA cossack.
// Separate from heroes_wear.js so the accepted maze probe stays as it was (the maze page does not load this file). Ball-local pieces (r = radius, eye line −0.13 r):
// nothing over the eyes or the mouth, the flag ≥ 70 % open (measured: FU_KEY → FU_SHARE). Weapons are NOT here — the battle_w_* modules put them in the hands.
// Needs lib/race_wear.js (U.halfMask, U.luchaTies) loaded before.
(() => {
  const U = CLIB.U, INK = ART.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const ol = (c, r, k = .045, P) => { c.lineWidth = k * r; c.strokeStyle = INK; c.lineJoin = 'round'; P ? c.stroke(P) : c.stroke(); };
  const lin = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const STEEL = [[0, '#F4F7FB'], [.4, '#B9C3D2'], [1, '#5E6778']], GOLDG = [[0, '#FFF4B8'], [.45, '#F5C542'], [1, '#A8700E']];
  // a cap on the crown: the part of the ball above y0 (curved), filled, outlined
  const crown = (c, r, y0, bow, fill) => { const P = new Path2D(); const a = Math.acos(Math.max(-1, Math.min(1, y0 / -r))); P.arc(0, 0, r * 1.01, -Math.PI / 2 - a, -Math.PI / 2 + a); P.quadraticCurveTo(0, y0 + bow, -Math.sin(a) * r * 1.01, y0); P.closePath();
    c.fillStyle = fill; c.fill(P); ol(c, r, .045, P); return P; };
  // ---------- JAPAN: ninja — a dark hood cap with a steel forehead plate (a shuriken mark), long headband tails behind, faint smoke wisps
  // fix1: a real ninja — a dark hood (cap + narrow side drapes framing the face) and a cloth mask over the lower part, up to the mouth (eyes and mouth stay open)
  const hoodSides = (c, r) => { for (const s of [-1, 1]) { const P = new Path2D(); P.arc(0, 0, r * 1.01, s > 0 ? -.27 * Math.PI : 1.27 * Math.PI, s > 0 ? .2 * Math.PI : .8 * Math.PI, s < 0);
      P.quadraticCurveTo(s * .98 * r, -.05 * r, s * .74 * r, -.62 * r); P.closePath(); c.fillStyle = lin(c, s * r, 0, s * .7 * r, 0, [[0, '#17141F'], [1, '#2E2A40']]); c.fill(P); ol(c, r, .035, P); } };
  const ninjaMask = t => (c, r) => { c.save(); const y = .64 * r; const P = new Path2D(); P.moveTo(-1.05 * r, y + .12 * r); P.quadraticCurveTo(-.5 * r, y - .04 * r, 0, y - .02 * r); P.quadraticCurveTo(.5 * r, y - .04 * r, 1.05 * r, y + .12 * r); P.lineTo(1.05 * r, 1.1 * r); P.lineTo(-1.05 * r, 1.1 * r); P.closePath();
    c.fillStyle = lin(c, 0, y, 0, r, [[0, '#2E2A40'], [1, '#141220']]); c.fill(P); ol(c, r, .04, P);
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = .025 * r; for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(-.55 * r + k * .05 * r, y + .12 * r + k * .09 * r); c.quadraticCurveTo(0, y + .06 * r + k * .1 * r, .55 * r - k * .05 * r, y + .12 * r + k * .09 * r); c.stroke(); }
    c.restore(); };
  const ninjaCap = t => (c, r) => { c.save(); hoodSides(c, r); const P = crown(c, r, -.64 * r, .1 * r, lin(c, 0, -r, 0, -.5 * r, [[0, '#3A3550'], [1, '#17141F']]));
    c.save(); c.clip(P); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .03 * r; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * .2 * r, -r); c.quadraticCurveTo(i * .22 * r, -.7 * r, i * .26 * r, -.5 * r); c.stroke(); } c.restore();
    const Q = new Path2D(); Q.roundRect(-.28 * r, -.74 * r, .56 * r, .17 * r, .05 * r); c.fillStyle = lin(c, 0, -.74 * r, 0, -.57 * r, STEEL); c.fill(Q); ol(c, r, .035, Q);
    c.save(); c.translate(0, -.655 * r); c.rotate(t * .5); U.starN(c, 0, 0, .065 * r, 4, .35); c.fillStyle = '#4A4E5C'; c.fill(); c.restore();
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * .21 * r, -.655 * r, .022 * r, 0, TAU); c.fillStyle = '#4A4E5C'; c.fill(); }
    c.restore(); };
  const ninjaTails = t => (c, r) => { c.save(); c.translate(-.78 * r, -.62 * r);
    for (const k of [0, 1]) { const w = sin(t * 7 + k * 1.4), w2 = sin(t * 7 + k * 1.4 + 1.3); c.beginPath(); c.moveTo(0, k * .06 * r); c.bezierCurveTo(-.3 * r, (.02 + .1 * w) * r, -.55 * r, (.1 + .18 * w2) * r, -.9 * r, (.05 + k * .14 + .15 * w) * r);
      c.lineCap = 'round'; c.lineWidth = .16 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .1 * r; c.strokeStyle = k ? '#BC002D' : '#23202E'; c.stroke(); }
    c.restore(); };
  const smoke = t => (c, r) => { c.save(); for (let i = 0; i < 4; i++) { const ph = (t * .5 + i / 4) % 1, x = (-.9 + .5 * i) * r * .9, y = (.8 - ph * .9) * r; c.globalAlpha = .28 * sin(ph * Math.PI);
      c.beginPath(); c.arc(x + .1 * r * sin(t + i), y, (.12 + .1 * ph) * r, 0, TAU); c.fillStyle = '#B8B4C8'; c.fill(); } c.restore(); };
  // ---------- MEXICO: luchador — the red half-mask (race_wear), the ties, a gold champion belt low on the ball
  const champBelt = t => (c, r) => { c.save(); const y = .6 * r; c.beginPath(); c.ellipse(0, y - .5 * r, .86 * r, .62 * r, 0, .2 * Math.PI, .8 * Math.PI); c.lineWidth = .2 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .13 * r; c.strokeStyle = '#1A1428'; c.stroke();
    const P = new Path2D(); P.ellipse(0, y + .05 * r, .3 * r, .2 * r, 0, 0, TAU); c.fillStyle = lin(c, 0, y - .15 * r, 0, y + .25 * r, GOLDG); c.fill(P); ol(c, r, .04, P);
    c.beginPath(); c.ellipse(0, y + .05 * r, .18 * r, .11 * r, 0, 0, TAU); c.fillStyle = '#006847'; c.fill(); ol(c, r, .025); U.starN(c, 0, y + .05 * r, .08 * r, 5, .45); c.fillStyle = '#FFE58A'; c.fill();
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * .38 * r, y + .02 * r, .06 * r, 0, TAU); c.fillStyle = lin(c, 0, y - .06 * r, 0, y + .08 * r, GOLDG); c.fill(); ol(c, r, .025); }
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-.1 * r, y - .04 * r, .08 * r, .03 * r, -.3, 0, TAU); c.fill(); c.restore(); };
  // ---------- FRANCE: musketeer — a wide cavalier hat tilted with a big plume, a blue tabard cape with the silver cross behind, a white lace collar
  const cavalier = t => (c, r) => { c.save(); c.translate(.08 * r, -.98 * r); c.rotate(-.16);
    const B = new Path2D(); B.ellipse(0, .12 * r, .98 * r, .2 * r, 0, 0, TAU); c.fillStyle = lin(c, 0, 0, 0, .3 * r, [[0, '#2A2F55'], [1, '#141834']]); c.fill(B); ol(c, r, .045, B);
    const C = new Path2D(); C.moveTo(-.5 * r, .1 * r); C.quadraticCurveTo(-.52 * r, -.42 * r, 0, -.46 * r); C.quadraticCurveTo(.52 * r, -.42 * r, .5 * r, .1 * r); C.closePath(); c.fillStyle = lin(c, -.5 * r, 0, .5 * r, 0, [[0, '#3A4170'], [1, '#161A3A']]); c.fill(C); ol(c, r, .045, C);
    c.beginPath(); c.moveTo(-.5 * r, .02 * r); c.quadraticCurveTo(0, -.05 * r, .5 * r, .02 * r); c.lineTo(.5 * r, .1 * r); c.quadraticCurveTo(0, .03 * r, -.5 * r, .1 * r); c.closePath(); c.fillStyle = '#C8901A'; c.fill(); ol(c, r, .025);
    // the plume: white and red, waving
    const w = sin(t * 3.2) * .08; c.save(); c.translate(-.3 * r, -.1 * r); c.rotate(-1.0 + w);
    for (const [k, col] of [[0, '#FFFFFF'], [1, '#EF4135']]) { const P = new Path2D(); P.moveTo(0, 0); P.bezierCurveTo(.2 * r, -.3 * r - k * .05 * r, .9 * r, -.35 * r, 1.25 * r - k * .2 * r, .05 * r + k * .08 * r); P.bezierCurveTo(.8 * r, -.1 * r, .3 * r, -.02 * r, 0, .06 * r); P.closePath();
      c.fillStyle = col; c.fill(P); ol(c, r, .03, P); c.save(); c.clip(P); c.strokeStyle = k ? 'rgba(120,10,20,.45)' : 'rgba(150,160,190,.6)'; c.lineWidth = .02 * r; for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(i * .13 * r, -.25 * r); c.lineTo(i * .13 * r + .08 * r, .06 * r); c.stroke(); } c.restore(); }
    c.restore(); c.restore(); };
  const tabard = t => (c, r) => { c.save(); const w = sin(t * 2.6) * .08 * r;
    const P = new Path2D(); P.moveTo(-.85 * r, -.25 * r); P.quadraticCurveTo(-1.22 * r + w, .5 * r, -.98 * r + w, 1.06 * r); P.quadraticCurveTo(0, 1.2 * r, .98 * r - w, 1.06 * r); P.quadraticCurveTo(1.22 * r - w, .5 * r, .85 * r, -.25 * r); P.closePath();
    c.fillStyle = lin(c, 0, -.2 * r, 0, 1.1 * r, [[0, '#2E6BD0'], [1, '#123A8A']]); c.fill(P); ol(c, r, .045, P);
    c.save(); c.clip(P); c.fillStyle = '#E8EDF4'; for (const s of [-1, 1]) { c.fillRect(s * 1.0 * r - .07 * r, .1 * r, .14 * r, .85 * r); c.fillRect(s * 1.0 * r - .22 * r, .42 * r, .44 * r, .13 * r); } c.restore(); c.restore(); };
  const lace = t => (c, r) => { c.save(); const y = .7 * r; const P = new Path2D(); P.moveTo(-.55 * r, y - .2 * r); P.quadraticCurveTo(0, y + .02 * r, .55 * r, y - .2 * r);
    for (let i = 6; i >= -6; i--) { const x = i * .09 * r; P.quadraticCurveTo(x + .045 * r, y + .18 * r - Math.abs(i) * .015 * r, x, y + .06 * r - Math.abs(i) * .02 * r); } P.closePath();
    c.fillStyle = '#FFFFFF'; c.fill(P); ol(c, r, .035, P); c.strokeStyle = 'rgba(140,150,180,.6)'; c.lineWidth = .015 * r; for (let i = -5; i <= 5; i++) { c.beginPath(); c.arc(i * .09 * r, y + .02 * r - Math.abs(i) * .02 * r, .03 * r, 0, TAU); c.stroke(); } c.restore(); };
  // ---------- AUSTRALIA: tracker — a slouch hat with one side pinned up (gold rising-sun badge), a red bandana low on the ball
  const slouch = t => (c, r) => { c.save(); c.translate(0, -.98 * r); c.rotate(.06);
    const B = new Path2D(); B.moveTo(-1.0 * r, .14 * r); B.quadraticCurveTo(-.4 * r, .3 * r, .4 * r, .2 * r); B.lineTo(.62 * r, -.5 * r); B.quadraticCurveTo(.8 * r, -.25 * r, .92 * r, .1 * r); B.quadraticCurveTo(.2 * r, .42 * r, -1.0 * r, .26 * r); B.closePath();
    const C = new Path2D(); C.moveTo(-.55 * r, .18 * r); C.quadraticCurveTo(-.6 * r, -.36 * r, -.05 * r, -.42 * r); C.quadraticCurveTo(.48 * r, -.4 * r, .5 * r, .15 * r); C.closePath();
    c.fillStyle = lin(c, -.6 * r, 0, .6 * r, 0, [[0, '#A8885A'], [1, '#6E5532']]); c.fill(C); ol(c, r, .045, C); c.beginPath(); c.moveTo(-.1 * r, -.42 * r); c.quadraticCurveTo(-.05 * r, -.2 * r, -.12 * r, .05 * r); ol(c, r, .025);
    c.fillStyle = lin(c, 0, -.4 * r, 0, .4 * r, [[0, '#B8996A'], [1, '#7A5E38']]); c.fill(B); ol(c, r, .045, B);
    c.beginPath(); c.moveTo(-.56 * r, .1 * r); c.quadraticCurveTo(0, .2 * r, .5 * r, .07 * r); c.lineTo(.5 * r, .0 * r); c.quadraticCurveTo(0, .12 * r, -.56 * r, .02 * r); c.closePath(); c.fillStyle = '#3A2A1A'; c.fill(); ol(c, r, .02);
    c.save(); c.translate(.62 * r, -.12 * r); c.beginPath(); c.arc(0, 0, .13 * r, Math.PI, TAU); c.closePath(); c.fillStyle = lin(c, 0, -.13 * r, 0, 0, GOLDG); c.fill(); ol(c, r, .025);
    for (let i = 0; i < 7; i++) { const a = Math.PI + (i + .5) * Math.PI / 7; c.beginPath(); c.moveTo(cos(a) * .13 * r, sin(a) * .13 * r); c.lineTo(cos(a) * .2 * r, sin(a) * .2 * r); c.lineWidth = .03 * r; c.strokeStyle = '#C8901A'; c.stroke(); } c.restore();
    c.restore(); };
  const bandana = t => (c, r) => { c.save(); const y = .62 * r; const P = new Path2D(); P.moveTo(-.62 * r, y - .22 * r); P.quadraticCurveTo(0, y + .02 * r, .62 * r, y - .22 * r); P.lineTo(.18 * r, y + .32 * r); P.quadraticCurveTo(0, y + .38 * r, -.18 * r, y + .32 * r); P.closePath();
    c.fillStyle = lin(c, 0, y - .2 * r, 0, y + .35 * r, [[0, '#E4002B'], [1, '#9A0A1C']]); c.fill(P); ol(c, r, .04, P);
    c.save(); c.clip(P); c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(i * .16 * r + (j % 2) * .08 * r, y - .1 * r + j * .13 * r, .025 * r, 0, TAU); c.fill(); } c.restore();
    c.save(); c.translate(.66 * r, y - .2 * r); for (const k of [-1, 1]) { const w = sin(t * 6 + k) * .05 * r; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.2 * r, k * .05 * r + w, .3 * r, .14 * r * k + .1 * r + w); c.lineWidth = .1 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = .06 * r; c.strokeStyle = '#E4002B'; c.stroke(); } c.restore();
    c.restore(); };
  const strap = t => (c, r) => { c.save(); const P = new Path2D(); P.moveTo(-.98 * r, .02 * r); P.quadraticCurveTo(-.7 * r, .3 * r, -.38 * r, .9 * r); P.lineTo(-.18 * r, .98 * r); P.quadraticCurveTo(-.52 * r, .32 * r, -.97 * r, -.18 * r); P.closePath();
    c.fillStyle = lin(c, -r, 0, -.2 * r, r, [[0, '#9A6A3A'], [1, '#5E3B1C']]); c.fill(P); ol(c, r, .035, P);
    for (const u of [.25, .5, .75]) { const x = -.97 * r + (-.28 * r + .97 * r) * u, y = (-.08 + .98 * u) * r; c.beginPath(); c.roundRect(x - .055 * r, y - .04 * r, .11 * r, .08 * r, .02 * r); c.fillStyle = lin(c, 0, y - .04 * r, 0, y + .04 * r, GOLDG); c.fill(); ol(c, r, .018); }
    c.restore(); };
  // ---------- KOREA: esports pro — a gaming headset (band over the crown, RGB ear cups, a mic boom to the cheek), a light chest plate with neon lines
  const headset = t => (c, r) => { c.save();
    c.beginPath(); c.arc(0, -.05 * r, 1.04 * r, Math.PI * 1.12, Math.PI * 1.88); c.lineCap = 'round'; c.lineWidth = .2 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .13 * r; c.strokeStyle = lin(c, -r, -r, r, -r, [[0, '#2B2F45'], [.5, '#5B6488'], [1, '#2B2F45']]); c.stroke();
    c.lineWidth = .035 * r; c.strokeStyle = '#2EF2FF'; c.beginPath(); c.arc(0, -.05 * r, 1.04 * r, Math.PI * 1.3, Math.PI * 1.7); c.stroke();
    const hue = (t * 120) % 360;
    for (const s of [-1, 1]) { c.save(); c.translate(s * .97 * r, -.12 * r); const P = new Path2D(); P.ellipse(0, 0, .2 * r, .32 * r, 0, 0, TAU); c.fillStyle = lin(c, -.2 * r, -.3 * r, .2 * r, .3 * r, [[0, '#4A5070'], [1, '#191C2C']]); c.fill(P); ol(c, r, .045, P);
      c.beginPath(); c.ellipse(s * .02 * r, 0, .11 * r, .2 * r, 0, 0, TAU); c.lineWidth = .05 * r; c.strokeStyle = `hsl(${(hue + (s > 0 ? 120 : 0)) % 360},95%,60%)`; c.stroke();
      c.globalCompositeOperation = 'lighter'; c.fillStyle = `hsla(${(hue + (s > 0 ? 120 : 0)) % 360},95%,60%,.35)`; c.beginPath(); c.ellipse(0, 0, .3 * r, .42 * r, 0, 0, TAU); c.fill(); c.restore(); }
    c.restore(); };
  const micBoom = t => (c, r) => { c.save(); c.beginPath(); c.moveTo(-.9 * r, .05 * r); c.quadraticCurveTo(-.85 * r, .32 * r, -.56 * r, .34 * r); c.lineCap = 'round'; c.lineWidth = .08 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .04 * r; c.strokeStyle = '#5B6488'; c.stroke();
    c.beginPath(); c.ellipse(-.52 * r, .34 * r, .07 * r, .055 * r, 0, 0, TAU); c.fillStyle = '#191C2C'; c.fill(); ol(c, r, .025); c.fillStyle = '#2EF2FF'; c.beginPath(); c.arc(-.52 * r, .34 * r, .02 * r, 0, TAU); c.fill(); c.restore(); };
  const chestPlate = t => (c, r) => { c.save(); const y = .66 * r; const P = new Path2D(); P.moveTo(-.6 * r, y - .14 * r); P.quadraticCurveTo(0, y - .02 * r, .6 * r, y - .14 * r); P.lineTo(.42 * r, y + .24 * r); P.quadraticCurveTo(0, y + .34 * r, -.42 * r, y + .24 * r); P.closePath();
    c.fillStyle = lin(c, 0, y - .14 * r, 0, y + .3 * r, [[0, '#E8EDF4'], [.5, '#AEB7C6'], [1, '#5E6778']]); c.fill(P); ol(c, r, .04, P);
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(46,242,255,${.7 + .3 * sin(t * 4)})`; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.4 * r, y + .02 * r); c.lineTo(-.12 * r, y + .1 * r); c.lineTo(.12 * r, y + .1 * r); c.lineTo(.4 * r, y + .02 * r); c.stroke();
    c.beginPath(); c.moveTo(0, y + .1 * r); c.lineTo(0, y + .24 * r); c.stroke(); c.restore();
    c.fillStyle = '#CD2E3A'; c.beginPath(); c.arc(-.05 * r, y + .04 * r, .05 * r, Math.PI, 0); c.fill(); c.fillStyle = '#0047A0'; c.beginPath(); c.arc(.05 * r, y + .04 * r, .05 * r, 0, Math.PI); c.fill(); c.restore(); };
  // ---------- UKRAINE: cossack — the long forelock (chub) from the crown curling over to the side, a gold earring, a red sash with tassels low on the ball
  const chub = t => (c, r) => { c.save(); const w = sin(t * 3.4) * .05 * r;
    const P = new Path2D(); P.moveTo(-.12 * r, -.98 * r); P.bezierCurveTo(-.05 * r, -1.35 * r, .55 * r, -1.32 * r, .78 * r + w, -1.0 * r); P.bezierCurveTo(1.02 * r + w, -.72 * r, .98 * r + w, -.38 * r, .82 * r + w, -.18 * r);
    P.bezierCurveTo(.92 * r + w, -.45 * r, .86 * r, -.8 * r, .6 * r, -.98 * r); P.bezierCurveTo(.4 * r, -1.12 * r, .12 * r, -1.08 * r, .1 * r, -.96 * r); P.closePath();
    c.fillStyle = lin(c, 0, -1.3 * r, .9 * r, -.2 * r, [[0, '#4A3424'], [1, '#1E140C']]); c.fill(P); ol(c, r, .04, P);
    c.strokeStyle = 'rgba(255,220,170,.35)'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(.05 * r, -1.08 * r); c.bezierCurveTo(.4 * r, -1.25 * r, .85 * r, -1.05 * r, .88 * r + w, -.5 * r); c.stroke(); c.restore(); };
  const earring = t => (c, r) => { c.save(); c.translate(-.98 * r, .02 * r); c.beginPath(); c.arc(0, .06 * r, .08 * r, 0, TAU); c.lineWidth = .05 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .03 * r; c.strokeStyle = '#F5C542'; c.stroke(); c.restore(); };
  const sash = t => (c, r) => { c.save(); const y = .6 * r; c.beginPath(); c.ellipse(0, y - .5 * r, .88 * r, .64 * r, 0, .18 * Math.PI, .82 * Math.PI); c.lineWidth = .24 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .17 * r; c.strokeStyle = '#D9262C'; c.stroke();
    c.lineWidth = .025 * r; c.strokeStyle = '#1A1428'; c.setLineDash([.06 * r, .05 * r]); c.beginPath(); c.ellipse(0, y - .5 * r, .88 * r, .64 * r, 0, .2 * Math.PI, .8 * Math.PI); c.stroke(); c.setLineDash([]);
    c.save(); c.translate(-.5 * r, y + .02 * r); for (const k of [0, 1]) { const w = sin(t * 4 + k) * .05 * r; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-.06 * r + w, .2 * r, -.04 * r + k * .1 * r + w, .36 * r); c.lineWidth = .11 * r; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = .07 * r; c.strokeStyle = '#D9262C'; c.stroke();
      c.beginPath(); c.arc(-.04 * r + k * .1 * r + w, .4 * r, .055 * r, 0, TAU); c.fillStyle = '#F5C542'; c.fill(); ol(c, r, .02); } c.restore(); c.restore(); };
  const W = {
    JP: t => ({ under: [ninjaTails(t), smoke(t)], inside: [ninjaMask(t)], over: [ninjaCap(t)] }),
    MX: t => ({ inside: [U.halfMask(t)], under: [U.luchaTies(t)], props: [champBelt(t)] }),
    FR: t => ({ under: [tabard(t)], over: [cavalier(t)], props: [lace(t)] }),
    AU: t => ({ over: [slouch(t)], props: [strap(t)] }),   // fix1: the bandana read as a second mouth — a leather bandolier across the side instead
    KR: t => ({ over: [headset(t)], props: [micBoom(t), chestPlate(t)] }),
    UA: t => ({ over: [chub(t)], props: [sash(t), earring(t)] }) };
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'heroes', fn);
})();
