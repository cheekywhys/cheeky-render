// tools/arena/lib/survival_wear.js — WARDROBE theme 'survival' (long_jungle_1 «LAST BALL STANDING», probe 16.12): the national look + a hiking piece
// (backpack straps / bandana / flask), «на максимум», nothing over the eyes or the mouth, the flag ≥ 70 % open. Ball-local (r = radius, eye line −0.13 r).
// Probe heroes: KR (champion: headset + gold medal on a ribbon UNDER the face + backpack straps), RU (bear-bogatyr: ushanka + open sheepskin coat),
// GB (lord traveller: pith helmet + moustache-free face, a teacup in the hand + flask), ES (matador: red cape + montera + flask), ID (silat: batik
// headband with tails + sarong wrap), KE (runner: vest with a race number + bead band). Load after lib/set4.js and lib/national_set2.js.
(() => {
  const U = CLIB.U, INK = ART.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const ol = (c, r, k = .045, P) => { c.lineWidth = k * r; c.strokeStyle = INK; c.lineJoin = 'round'; P ? c.stroke(P) : c.stroke(); };
  const lin = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const nat = (id, t) => CLIB.outfit(id, t, 'national');
  const GOLDG = [[0, '#FFF4B8'], [.45, '#F5C542'], [1, '#A8700E']];
  // ---------- shared: backpack straps over the shoulders (two bands from the top rim down to the lower sides) + a buckle
  const straps = (col = '#6B4A2A') => (c, r) => { c.save(); for (const s of [-1, 1]) { const P = new Path2D(); P.moveTo(s * .5 * r, -.88 * r); P.quadraticCurveTo(s * .82 * r, -.42 * r, s * .88 * r, .28 * r);
      P.lineTo(s * .81 * r, .32 * r); P.quadraticCurveTo(s * .75 * r, -.36 * r, s * .43 * r, -.92 * r); P.closePath(); c.fillStyle = lin(c, s * .5 * r, 0, s * .8 * r, 0, [[0, col], [1, '#3A2814']]); c.fill(P); ol(c, r, .03, P);
      c.beginPath(); c.roundRect(s * .82 * r - .05 * r, -.04 * r, .1 * r, .08 * r, .02 * r); c.fillStyle = '#C9C2B0'; c.fill(); ol(c, r, .02); } c.restore(); };
  // the backpack's top behind the ball (a rolled blanket peeking over the shoulders)
  const pack = (col = '#7A5A34', roll = '#3E6B3A') => (c, r) => { c.save(); c.beginPath(); c.roundRect(-.62 * r, -1.02 * r, 1.24 * r, .5 * r, .18 * r); c.fillStyle = lin(c, 0, -1.02 * r, 0, -.5 * r, [[0, col], [1, '#3A2814']]); c.fill(); ol(c, r, .04);
    c.beginPath(); c.ellipse(0, -1.06 * r, .66 * r, .14 * r, 0, 0, TAU); c.fillStyle = lin(c, 0, -1.2 * r, 0, -.92 * r, [[0, roll], [1, '#1E3A1C']]); c.fill(); ol(c, r, .035);
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .025 * r; for (const k of [-.3, 0, .3]) { c.beginPath(); c.moveTo(k * r, -1.18 * r); c.lineTo(k * r, -.94 * r); c.stroke(); } c.restore(); };
  // a flask on a cord at the side (swings)
  const flask = (t, s = 1) => (c, r) => { c.save(); c.translate(s * .9 * r, .42 * r); c.rotate(s * .12 + .08 * sin(t * 3.1)); c.beginPath(); c.moveTo(-s * .25 * r, -.9 * r); c.quadraticCurveTo(-s * .05 * r, -.5 * r, 0, -.18 * r); c.lineWidth = .03 * r; c.strokeStyle = '#4A3420'; c.stroke();
    const P = new Path2D(); P.ellipse(0, 0, .17 * r, .22 * r, 0, 0, TAU); c.fillStyle = lin(c, -.17 * r, 0, .17 * r, 0, [[0, '#8EA0A8'], [.5, '#D8E2E6'], [1, '#5E6E76']]); c.fill(P); ol(c, r, .035, P);
    c.beginPath(); c.roundRect(-.05 * r, -.3 * r, .1 * r, .1 * r, .02 * r); c.fillStyle = '#5A3A20'; c.fill(); ol(c, r, .025); c.fillStyle = '#6B8E3A'; c.fillRect(-.17 * r, -.04 * r, .34 * r, .08 * r); c.restore(); };
  // ---------- KOREA: the champion — headset (set4) + a gold medal on a short V ribbon UNDER the face (LONG_RULES 2б) + backpack straps
  const medal = t => (c, r) => { c.save(); const y = 1.22 * r, sw = .05 * sin(t * 2.2); c.translate(0, .82 * r); c.rotate(sw); c.translate(0, -.82 * r);
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * .42 * r, .78 * r); c.lineTo(sd * .1 * r, y - .12 * r); c.lineTo(0, y - .18 * r); c.lineTo(sd * .3 * r, .72 * r); c.closePath(); c.fillStyle = sd < 0 ? '#CD2E3A' : '#0047A0'; c.fill(); ol(c, r, .03); }
    c.beginPath(); c.arc(0, y, .2 * r, 0, TAU); c.fillStyle = lin(c, -.2 * r, y - .2 * r, .2 * r, y + .2 * r, GOLDG); c.fill(); ol(c, r, .04); U.starN(c, 0, y, .1 * r, 5, .45); c.fillStyle = '#FFFDF0'; c.fill();
    const g = (t * .7) % 1; c.save(); c.beginPath(); c.arc(0, y, .2 * r, 0, TAU); c.clip(); c.fillStyle = 'rgba(255,255,240,.7)'; c.translate((-.4 + .8 * g) * r, y); c.rotate(.6); c.fillRect(-.04 * r, -.3 * r, .08 * r, .6 * r); c.restore(); c.restore(); };
  // ---------- RUSSIA: open sheepskin coat (tulup) — two brown flaps on the lower sides with white fleece edges, the flag open in the middle
  const tulup = t => (c, r) => { c.save(); for (const s of [-1, 1]) { const P = new Path2D(); P.moveTo(s * .98 * r, -.12 * r); P.quadraticCurveTo(s * 1.06 * r, .5 * r, s * .64 * r, .9 * r);
      P.quadraticCurveTo(s * .74 * r, .35 * r + .02 * r * sin(t * 2), s * .9 * r, -.26 * r); P.closePath(); c.fillStyle = lin(c, s * r, 0, s * .55 * r, 0, [[0, '#6E4A2A'], [1, '#9A6E44']]); c.fill(P); ol(c, r, .04, P);
      c.beginPath(); c.moveTo(s * .9 * r, -.26 * r); c.quadraticCurveTo(s * .74 * r, .35 * r, s * .64 * r, .9 * r); c.lineWidth = .1 * r; c.strokeStyle = '#F4EEE2'; c.lineCap = 'round'; c.stroke();
      c.fillStyle = 'rgba(200,190,170,.8)'; for (let i = 0; i < 6; i++) { const u = i / 5, x = s * (.9 - .26 * u) * r, y = (-.26 + 1.16 * u) * r; c.beginPath(); c.arc(x + s * .03 * r, y, .035 * r, 0, TAU); c.fill(); } } c.restore(); };
  // ---------- GREAT BRITAIN: pith helmet (khaki dome, brim, a band), a teacup + saucer in the right hand (steam), a flask
  const pith = t => (c, r) => { c.save(); c.translate(0, -.88 * r); c.rotate(-.05 + .02 * sin(t * 1.3));
    const B = new Path2D(); B.ellipse(0, .1 * r, .98 * r, .2 * r, 0, 0, TAU); c.fillStyle = lin(c, 0, -.05 * r, 0, .3 * r, [[0, '#E8D9A8'], [1, '#B8A26A']]); c.fill(B); ol(c, r, .04, B);
    const D = new Path2D(); D.moveTo(-.7 * r, .1 * r); D.bezierCurveTo(-.7 * r, -.75 * r, .7 * r, -.75 * r, .7 * r, .1 * r); D.quadraticCurveTo(0, .2 * r, -.7 * r, .1 * r); c.fillStyle = lin(c, -.5 * r, -.6 * r, .5 * r, .1 * r, [[0, '#FFF6D6'], [.5, '#DCC890'], [1, '#A89058']]); c.fill(D); ol(c, r, .045, D);
    c.beginPath(); c.moveTo(-.69 * r, .02 * r); c.quadraticCurveTo(0, .12 * r, .69 * r, .02 * r); c.lineWidth = .1 * r; c.strokeStyle = '#4A3A22'; c.stroke();
    c.strokeStyle = 'rgba(120,100,60,.5)'; c.lineWidth = .02 * r; for (const k of [-.35, 0, .35]) { c.beginPath(); c.moveTo(k * .4 * r, -.52 * r); c.quadraticCurveTo(k * r, -.25 * r, k * 1.3 * r, .0); c.stroke(); }
    c.beginPath(); c.arc(0, -.55 * r, .07 * r, 0, TAU); c.fillStyle = '#C8B078'; c.fill(); ol(c, r, .025); c.restore(); };
  const teacup = t => (c, r) => { c.save(); c.translate(1.02 * r, .3 * r); FUF.glove(c, -.1 * r, -.12 * r, 0, .08 * r, .36 * r, -.3, 'fist');
    c.beginPath(); c.ellipse(0, .02 * r, .3 * r, .07 * r, 0, 0, TAU); c.fillStyle = '#F4F6FA'; c.fill(); ol(c, r, .03);
    const P = new Path2D(); P.moveTo(-.2 * r, -.22 * r); P.lineTo(.2 * r, -.22 * r); P.quadraticCurveTo(.18 * r, .02 * r, 0, .02 * r); P.quadraticCurveTo(-.18 * r, .02 * r, -.2 * r, -.22 * r); c.fillStyle = lin(c, -.2 * r, 0, .2 * r, 0, [[0, '#FFFFFF'], [1, '#C8D0E0']]); c.fill(P); ol(c, r, .035, P);
    c.beginPath(); c.arc(.24 * r, -.12 * r, .07 * r, -1.4, 1.4); c.lineWidth = .04 * r; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#1F4AA8'; c.fillRect(-.16 * r, -.15 * r, .32 * r, .04 * r);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .03 * r; c.lineCap = 'round'; for (const k of [-1, 1]) { const ph = t * 2 + k; c.beginPath(); c.moveTo(k * .06 * r, -.26 * r); c.bezierCurveTo(k * .06 * r + .06 * r * sin(ph), -.4 * r, k * .06 * r - .06 * r * sin(ph), -.5 * r, k * .06 * r, -.62 * r); c.stroke(); }
    c.restore(); };
  // ---------- INDONESIA: silat — a batik headband with two tails behind (brown/gold pattern), a sarong wrap low on the ball
  const BATIK = ['#6B3A1A', '#C8902A', '#2A1A0E'];
  const batikBand = t => (c, r) => { c.save(); const y = -.62 * r; c.save(); c.translate(.82 * r, y + .02 * r); for (const k of [0, 1]) { const w = sin(t * 5 + k * 1.3); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(.25 * r, (.08 + .1 * w) * r, .4 * r, (.25 + .12 * w) * r, .55 * r, (.32 + k * .12 + .1 * w) * r);
      c.lineCap = 'round'; c.lineWidth = .15 * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = .1 * r; c.strokeStyle = BATIK[k]; c.stroke(); } c.restore();
    const P = new Path2D(); P.moveTo(-.86 * r, y - .02 * r); P.quadraticCurveTo(0, y - .2 * r, .86 * r, y - .02 * r); P.lineTo(.8 * r, y + .16 * r); P.quadraticCurveTo(0, y - .02 * r, -.8 * r, y + .16 * r); P.closePath();
    c.fillStyle = BATIK[0]; c.fill(P); c.save(); c.clip(P); for (let i = -6; i <= 6; i++) { c.beginPath(); c.ellipse(i * .14 * r, y - .02 * r + .03 * r * (i % 2), .05 * r, .035 * r, .5, 0, TAU); c.fillStyle = BATIK[1]; c.fill(); c.beginPath(); c.arc(i * .14 * r + .07 * r, y + .05 * r, .015 * r, 0, TAU); c.fillStyle = '#F4E2B0'; c.fill(); } c.restore(); ol(c, r, .035, P);
    c.beginPath(); c.ellipse(.84 * r, y + .04 * r, .09 * r, .08 * r, 0, 0, TAU); c.fillStyle = BATIK[0]; c.fill(); ol(c, r, .03); c.restore(); };
  const sarong = t => (c, r) => { c.save(); const P = new Path2D(); P.moveTo(-.86 * r, .52 * r); P.quadraticCurveTo(0, .66 * r, .86 * r, .52 * r); P.arc(0, 0, r * 1.01, .55, Math.PI - .55); P.closePath();
    c.fillStyle = lin(c, 0, .4 * r, 0, r, [[0, '#2A5A8A'], [1, '#183A60']]); c.fill(P); c.save(); c.clip(P); c.strokeStyle = 'rgba(240,200,90,.75)'; c.lineWidth = .03 * r;
    for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(i * .14 * r, .4 * r); c.lineTo(i * .14 * r + .3 * r, r); c.stroke(); c.beginPath(); c.moveTo(i * .14 * r, .4 * r); c.lineTo(i * .14 * r - .3 * r, r); c.stroke(); } c.restore(); ol(c, r, .04, P);
    c.beginPath(); c.moveTo(.3 * r, .6 * r); c.quadraticCurveTo(.36 * r, .76 * r + .02 * r * sin(t * 3), .26 * r, .9 * r); c.lineWidth = .05 * r; c.strokeStyle = '#F0C85A'; c.stroke(); c.restore(); };
  // ---------- KENYA: runner — a vest (bands on the sides, the flag open in the middle) with a race number bib, the bead band (set4)
  const vest = t => (c, r) => { c.save(); for (const s of [-1, 1]) { const P = new Path2D(); P.moveTo(s * .6 * r, -.8 * r); P.quadraticCurveTo(s * 1.0 * r, -.1 * r, s * .8 * r, .6 * r); P.lineTo(s * .7 * r, .7 * r);
      P.quadraticCurveTo(s * .84 * r, -.1 * r, s * .5 * r, -.86 * r); P.closePath(); c.fillStyle = lin(c, s * .4 * r, 0, s * .95 * r, 0, [[0, '#F4F4F4'], [1, '#C8CCD2']]); c.fill(P); ol(c, r, .035, P); }
    const B = new Path2D(); B.roundRect(-.22 * r, .54 * r, .44 * r, .26 * r, .05 * r); c.fillStyle = '#FFFFFF'; c.fill(B); ol(c, r, .035, B); c.fillStyle = INK; c.font = `900 ${.18 * r}px "Arial Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('24', 0, .675 * r);
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * .17 * r, .58 * r, .02 * r, 0, TAU); c.fillStyle = '#B0B6BE'; c.fill(); } c.restore(); };
  const UB = k => U[k] || (() => () => {});
  CLIB.THEMES.survival = 'survival';
  const W = {
    KR: t => ({ under: [pack('#2A3A5A', '#C8C8D0')], over: [UB('headset')(t)], props: [straps('#2A3A5A'), medal(t)] }),
    RU: t => ({ under: [pack()], over: [FUA.ushanka(t, false)], props: [tulup(t)] }),
    GB: t => ({ under: [pack('#8A7A4A', '#5A4A2A')], over: [pith(t)], props: [straps('#7A6A3A'), flask(t, -1), teacup(t)] }),
    ES: t => { const n = nat('ES', t); return { under: [...(n.under || [])], over: [...(n.over || [])], props: [flask(t, 1)] }; },
    ID: t => ({ under: [pack('#5A3A1A', '#C8902A')], over: [batikBand(t)], props: [sarong(t)] }),
    KE: t => ({ over: [UB('beadBand')(t)], props: [vest(t), flask(t, -1)] }) };
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'survival', fn);
})();
