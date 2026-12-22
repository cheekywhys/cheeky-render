// tools/arena/race_cars.js — «ГОНКА ЧЕРЕЗ МИР» (ENGINE_race.md): the 8 vehicles, side view, facing RIGHT, drawn «на максимум»
// (ink outline, volume, glass reflections, chrome, rotating wheels with spokes, suspension, wet sheen in the rain).
// Local units: the origin is the ground under the car's middle, y up = negative; s = scale. One car = { L, wheels:[[x, R]], seat:[x, y], r, wheelHand:[x, y] }.
//   RCARS.draw(c, id, o, driver)  o = { t, s, roll (rad wheel angle), bob (body px up), wet 0..1, lights 0..1, rev 0..1, music 0..1, exhaust 0..1, door }
//   driver(c, seatX, seatY, r) is called BETWEEN the back and the front layer (the ball sits IN the car); returns nothing.
//   RCARS.spec[id] — geometry for the scene (seat, ball radius, steering wheel point, wheel contact points).
window.RCARS = (() => {
  const INK = ART.INK, TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, cl = ART.cl;
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const rgrad = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([k, col]) => g.addColorStop(k, col)); return g; };
  const ln = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; };
  const fs = (c, P, fill, w) => { c.fillStyle = fill; c.fill(P); ln(c, w); c.stroke(P); };
  const rr = (x, y, w, h, r) => { const P = new Path2D(); P.roundRect(x, y, w, h, r); return P; };
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // glass: dark blue with two reflection streaks (+ rain drops when wet)
  function glass(c, P, x0, y0, x1, y1, o, tint = ['#9FD2F2', '#3E6E9C', '#24476E']) {
    c.save(); c.fillStyle = grad(c, x0, y0, x1, y1, [[0, tint[0]], [.5, tint[1]], [1, tint[2]]]); c.fill(P); c.clip(P);
    c.fillStyle = 'rgba(255,255,255,.35)'; const w = x1 - x0, h = y1 - y0;
    c.beginPath(); c.moveTo(x0 + w * .15, y1); c.lineTo(x0 + w * .38, y0); c.lineTo(x0 + w * .5, y0); c.lineTo(x0 + w * .27, y1); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(x0 + w * .58, y1); c.lineTo(x0 + w * .72, y0); c.lineTo(x0 + w * .77, y0); c.lineTo(x0 + w * .63, y1); c.fill();
    if (o.wet > 0) { c.fillStyle = `rgba(230,245,255,${.55 * o.wet})`; for (let i = 0; i < 9; i++) { const u = hash(i * 3.1 + x0), v = (hash(i * 7.7 + y0) + o.t * (.15 + .2 * hash(i))) % 1;
      c.beginPath(); c.ellipse(x0 + u * w, y0 + v * h, 1.6, 2.6, 0, 0, TAU); c.fill(); } }
    c.restore(); }
  // a wheel: tyre with tread, a coloured rim, spokes (they turn with roll), a hub cap with a highlight
  function wheel(c, x, y, R, roll, o = {}) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#1C1B22'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); ln(c, R * .1); c.stroke();
    c.save(); c.rotate(roll); c.strokeStyle = '#3A3944'; c.lineWidth = R * .09; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.beginPath(); c.moveTo(cos(a) * R * .82, sin(a) * R * .82); c.lineTo(cos(a) * R * .97, sin(a) * R * .97); c.stroke(); } c.restore();
    const rim = o.rim || '#C9CED8', Rr = R * (o.rimK || .6);
    c.fillStyle = rgrad(c, -Rr * .3, -Rr * .35, Rr * .1, Rr * 1.1, [[0, '#FFFFFF'], [.4, rim], [1, '#6B7180']]); c.beginPath(); c.arc(0, 0, Rr, 0, TAU); c.fill(); ln(c, R * .07); c.stroke();
    c.save(); c.rotate(roll); const n = o.spokes || 5; c.strokeStyle = o.spokeCol || 'rgba(40,40,55,.75)'; c.lineWidth = R * (o.spokeW || .11);
    for (let i = 0; i < n; i++) { const a = i / n * TAU; c.beginPath(); c.moveTo(cos(a) * Rr * .25, sin(a) * Rr * .25); c.lineTo(cos(a) * Rr * .9, sin(a) * Rr * .9); c.stroke(); }
    c.fillStyle = o.hub || '#E8EBF0'; c.beginPath(); c.arc(0, 0, Rr * .3, 0, TAU); c.fill(); ln(c, R * .05); c.stroke();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-Rr * .1, -Rr * .12, Rr * .09, 0, TAU); c.fill(); c.restore();
    c.restore(); }
  // the wheel arch: a dark hollow behind the wheel
  const arch = (c, x, y, R) => { c.fillStyle = '#121019'; c.beginPath(); c.arc(x, y, R * 1.18, PI, 0); c.closePath(); c.fill(); };
  // a headlight: chrome ring + glow (lights 0..1 → a soft beam)
  function lamp(c, x, y, R, o, col = '#FFF4C8') {
    if (o.lights > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x, y, 0, R * 5, [[0, `rgba(255,240,190,${.45 * o.lights})`], [1, 'rgba(255,240,190,0)']]); c.beginPath(); c.arc(x, y, R * 5, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = rgrad(c, x - R * .3, y - R * .3, 0, R, [[0, '#FFFFFF'], [.6, col], [1, '#D8B860']]); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); ln(c, R * .28, '#8A8FA0'); c.stroke(); ln(c, R * .12); c.beginPath(); c.arc(x, y, R * 1.15, 0, TAU); c.stroke(); }
  // the body sheen: a volume gradient over a path (light from the top-left) + the wet gloss
  function sheen(c, P, y0, y1, o) { c.save(); c.clip(P); c.fillStyle = grad(c, 0, y0, 0, y1, [[0, 'rgba(255,255,255,.28)'], [.35, 'rgba(255,255,255,0)'], [.75, 'rgba(0,0,20,.12)'], [1, 'rgba(0,0,20,.3)']]); c.fillRect(-400, y0 - 10, 800, y1 - y0 + 20);
    if (o.wet > 0) { c.fillStyle = `rgba(200,225,255,${.16 * o.wet})`; c.fillRect(-400, y0 - 10, 800, (y1 - y0) * .4); } c.restore(); }
  const stripe = (c, P, y0, h, col) => { c.save(); c.clip(P); c.fillStyle = col; c.fillRect(-400, y0, 800, h); c.restore(); };
  const steer = (c, x, y, R, a = -.35) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(.42, 1); ln(c, R * .55); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); ln(c, R * .3, '#3A3440'); c.stroke(); c.restore(); };
  // exhaust puffs behind (rev: grey smoke balls drifting back)
  function exhaust(c, x, y, o, k = 1) { if (!(o.exhaust > 0)) return; for (let i = 0; i < 4; i++) { const u = ((o.t * 2.2 + i / 4) % 1); c.fillStyle = `rgba(200,200,210,${.45 * (1 - u) * o.exhaust * k})`;
    c.beginPath(); c.arc(x - u * 70, y - u * 18 + sin(i * 3 + o.t * 5) * 4, 6 + u * 16, 0, TAU); c.fill(); } }

  // ========================================================= GB — mini double-decker, red, OPEN TOP (the driver rides up front on the top deck)
  const GB = { L: 330, wheels: [[-105, 27], [108, 27]], seat: [92, -150], r: 44, wheelHand: [140, -152],
    back(c, o) { const P = new Path2D(); P.moveTo(-165, -14); P.lineTo(-165, -150); P.quadraticCurveTo(-165, -162, -152, -162); P.lineTo(150, -162); P.quadraticCurveTo(165, -162, 165, -148); P.lineTo(165, -14); P.closePath();
      // the top deck's rear seats (red benches) + the railing posts behind the driver
      c.fillStyle = '#7A1418'; for (let i = 0; i < 4; i++) { const x = -140 + i * 52; c.beginPath(); c.roundRect(x, -190, 30, 34, 6); c.fill(); ln(c, 2.5); c.stroke(); }
      ln(c, 5, '#E9C46A'); c.beginPath(); c.moveTo(-160, -200); c.lineTo(162, -200); c.stroke(); ln(c, 2); c.beginPath(); c.moveTo(-160, -204); c.lineTo(162, -204); c.stroke();
      for (let i = 0; i < 7; i++) { const x = -158 + i * 53; ln(c, 4, '#E9C46A'); c.beginPath(); c.moveTo(x, -162); c.lineTo(x, -200); c.stroke(); } },
    front(c, o) {
      arch(c, -105, -27, 27); arch(c, 108, -27, 27);
      const P = new Path2D(); P.moveTo(-165, -10); P.lineTo(-165, -158); P.quadraticCurveTo(-165, -166, -156, -166); P.lineTo(152, -166); P.quadraticCurveTo(168, -166, 168, -148); P.lineTo(170, -24); P.quadraticCurveTo(170, -10, 158, -10); P.closePath();
      // cut the arches
      const body = new Path2D(); body.addPath(P); c.save(); c.beginPath(); c.rect(-200, -260, 400, 270); c.moveTo(-105 + 31, -27); c.arc(-105, -27, 31, 0, TAU, true); c.moveTo(108 + 31, -27); c.arc(108, -27, 31, 0, TAU, true); c.clip('evenodd');
      fs(c, body, grad(c, 0, -166, 0, -10, [[0, '#F0343C'], [.5, '#D5202A'], [1, '#A3141C']]), 4.5);
      stripe(c, body, -96, 12, '#F5E6C0'); stripe(c, body, -36, 8, '#7A0E14');
      sheen(c, body, -166, -10, o); c.restore();
      // the lower deck windows (passengers' row) + the windscreen
      for (let i = 0; i < 4; i++) { const x = -150 + i * 62, W = rr(x, -82, 50, 38, 7); glass(c, W, x, -82, x + 50, -44, o); ln(c, 3.5); c.stroke(W); }
      { const W = new Path2D(); W.moveTo(110, -84); W.lineTo(160, -84); W.quadraticCurveTo(166, -84, 166, -76); W.lineTo(166, -44); W.lineTo(110, -44); W.closePath(); glass(c, W, 110, -84, 166, -44, o); ln(c, 3.5); c.stroke(W); }
      // the door (folding, two panes) and the upper-deck panel windows
      { const D = rr(60, -82, 40, 64, 5); c.fillStyle = '#B5161E'; c.fill(D); ln(c, 3.5); c.stroke(D); for (const x of [64, 82]) { const W = rr(x, -76, 14, 50, 3); glass(c, W, x, -76, x + 14, -26, o); ln(c, 2.5); c.stroke(W); } }
      for (let i = 0; i < 5; i++) { const x = -150 + i * 58, W = rr(x, -150, 44, 34, 6); glass(c, W, x, -150, x + 44, -116, o); ln(c, 3); c.stroke(W); }
      // grille, lamps, bumper, a blank destination blind, the gold line under the top rail
      c.fillStyle = '#2A2630'; c.beginPath(); c.roundRect(150, -36, 18, 20, 3); c.fill(); ln(c, 2.5); c.stroke();
      lamp(c, 163, -26, 6.5, o); c.fillStyle = '#FF9A2E'; c.beginPath(); c.arc(166, -44, 3.5, 0, TAU); c.fill(); ln(c, 1.5); c.stroke();
      c.fillStyle = grad(c, 0, -16, 0, -6, [[0, '#E9ECF2'], [1, '#8D93A3']]); c.beginPath(); c.roundRect(-168, -16, 340, 9, 4); c.fill(); ln(c, 3); c.stroke();
      c.fillStyle = '#141220'; c.beginPath(); c.roundRect(112, -104, 50, 14, 3); c.fill(); c.fillStyle = '#FFC93C'; c.fillRect(116, -100, 42 * (.6 + .4 * hash(3)), 6);
      ln(c, 3, '#E9C46A'); c.beginPath(); c.moveTo(-160, -166); c.lineTo(165, -166); c.stroke();
      c.fillStyle = '#FF3B30'; c.beginPath(); c.roundRect(-168, -60, 7, 16, 2); c.fill(); ln(c, 1.5); c.stroke();
      // the steering column on the top deck
      ln(c, 6, '#3A3440'); c.beginPath(); c.moveTo(150, -166); c.lineTo(140, -146); c.stroke(); steer(c, 140, -150, 15); },
    exhaustAt: [-168, -18] };

  // ========================================================= BR — carnival float: a gold-skirted platform, a fan of feathers, blinking bulbs
  const BR = { L: 320, wheels: [[-110, 21], [110, 21]], seat: [40, -82], r: 44, wheelHand: [92, -96],
    back(c, o) {
      // the feather fan at the back (sways), yellow / green / blue, with quills
      const cols = ['#FFD400', '#19A84B', '#1F5BD6', '#FFD400', '#19A84B', '#FF5FA8', '#1F5BD6', '#FFD400', '#19A84B'];
      for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * .2 + .05 * sin(o.t * 2.3 + i), L = 140 + 22 * hash(i), x0 = -95, y0 = -70;   // fix1: lower (it covered GB's face on the bus top when BR passes)
        c.save(); c.translate(x0, y0); c.rotate(a + PI / 2); const P = new Path2D(); P.moveTo(0, 0); P.quadraticCurveTo(-26, -L * .55, 0, -L); P.quadraticCurveTo(26, -L * .55, 0, 0);
        fs(c, P, grad(c, 0, 0, 0, -L, [[0, '#FFFFFF'], [.25, cols[i]], [1, cols[(i + 3) % 9]]]), 2.5);
        ln(c, 2, 'rgba(255,255,255,.8)'); c.beginPath(); c.moveTo(0, -6); c.lineTo(0, -L + 12); c.stroke();
        c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.5; for (let k = 1; k < 7; k++) { const y = -L * k / 8; c.beginPath(); c.moveTo(-14 * sin(k / 8 * PI), y + 8); c.lineTo(0, y); c.lineTo(14 * sin(k / 8 * PI), y + 8); c.stroke(); }
        c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -L + 16, 5, 0, TAU); c.fill(); c.restore(); }
      // a big golden sun crest behind the seat
      c.save(); c.translate(-40, -132); c.rotate(o.t * .4); c.fillStyle = '#FFB800'; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-8, 0); c.lineTo(0, -46); c.lineTo(8, 0); c.fill(); }
      c.restore(); c.fillStyle = rgrad(c, -46, -138, 4, 32, [[0, '#FFF6B0'], [1, '#FFC400']]); c.beginPath(); c.arc(-40, -132, 29, 0, TAU); c.fill(); ln(c, 3.5); c.stroke(); },
    front(c, o) {
      // the platform: deck + a rounded front, green with a yellow band, a blue diamond; the gold fringe skirt hides the wheels' tops
      const P = new Path2D(); P.moveTo(-160, -22); P.lineTo(-160, -62); P.lineTo(130, -62); P.quadraticCurveTo(165, -62, 165, -30); P.lineTo(165, -22); P.closePath();
      fs(c, P, grad(c, 0, -62, 0, -22, [[0, '#23B858'], [1, '#0E7A34']]), 4); stripe(c, P, -50, 9, '#FFD400');
      c.fillStyle = '#1F5BD6'; c.beginPath(); c.moveTo(20, -52); c.lineTo(48, -42); c.lineTo(20, -32); c.lineTo(-8, -42); c.closePath(); c.fill(); ln(c, 2.5); c.stroke();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(20, -42, 6, 0, TAU); c.fill(); sheen(c, P, -62, -22, o);
      // the seat pedestal (behind the ball's bottom)
      c.fillStyle = grad(c, 0, -92, 0, -62, [[0, '#FFE16A'], [1, '#D9A300']]); c.beginPath(); c.roundRect(0, -92, 82, 30, 8); c.fill(); ln(c, 3.5); c.stroke();
      // fringe: gold tassels swinging
      for (let i = 0; i < 26; i++) { const x = -156 + i * 12.6, sw = 2.5 * sin(o.t * 6 + i * .7); c.fillStyle = i % 2 ? '#FFC400' : '#FFE680';
        c.beginPath(); c.moveTo(x - 5, -24); c.lineTo(x + 5, -24); c.lineTo(x + 2 + sw, -6); c.lineTo(x - 2 + sw, -6); c.closePath(); c.fill(); ln(c, 1.5); c.stroke(); }
      // the bulbs along the top edge: blinking in a chase
      for (let i = 0; i < 16; i++) { const x = -152 + i * 20, on = ((Math.floor(o.t * 6) + i) % 3) === 0, col = ['#FF3B6B', '#FFE14D', '#4DDBFF'][i % 3];
        if (on) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgrad(c, x, -64, 0, 16, [[0, col], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.arc(x, -64, 16, 0, TAU); c.fill(); c.restore(); }
        c.fillStyle = on ? '#FFFFFF' : col; c.beginPath(); c.arc(x, -64, 4.5, 0, TAU); c.fill(); ln(c, 1.5); c.stroke(); }
      // a little steering wheel on a gold post
      ln(c, 5, '#B8860B'); c.beginPath(); c.moveTo(100, -62); c.lineTo(94, -92); c.stroke(); steer(c, 94, -96, 14);
      c.fillStyle = '#D9A300'; c.beginPath(); c.roundRect(150, -36, 18, 12, 3); c.fill(); ln(c, 2); c.stroke(); lamp(c, 164, -46, 6, o); },
    exhaustAt: [-162, -26] };

  // ========================================================= IN — auto-rickshaw: green body, yellow canopy, 3 wheels (2 seen), marigold garland
  const IN = { L: 240, wheels: [[-70, 22], [84, 20]], seat: [22, -64], r: 42, wheelHand: [74, -92],
    back(c, o) {
      // the canopy's back half + the rear passenger bench
      c.fillStyle = '#1A1622'; c.beginPath(); c.roundRect(-108, -110, 70, 52, 8); c.fill();
      c.fillStyle = '#C21E56'; c.beginPath(); c.roundRect(-104, -78, 72, 22, 6); c.fill(); ln(c, 3); c.stroke(); },
    front(c, o) {
      arch(c, -70, -22, 22);
      // the lower body: a rear tub + a narrow front cowl to the front wheel
      const P = new Path2D(); P.moveTo(-118, -16); P.lineTo(-118, -62); P.quadraticCurveTo(-118, -72, -106, -72); P.lineTo(-30, -72); P.lineTo(-10, -40); P.lineTo(60, -40);
      P.quadraticCurveTo(96, -42, 104, -70); P.lineTo(112, -70); P.quadraticCurveTo(112, -30, 96, -16); P.closePath();
      c.save(); c.beginPath(); c.rect(-200, -200, 400, 210); c.moveTo(-70 + 26, -22); c.arc(-70, -22, 26, 0, TAU, true); c.clip('evenodd');
      fs(c, P, grad(c, 0, -72, 0, -16, [[0, '#2DBA55'], [1, '#147A34']]), 4); stripe(c, P, -36, 6, '#FFD21F'); sheen(c, P, -72, -16, o); c.restore();
      // the canopy: yellow roof over the front, black frame posts
      ln(c, 5); c.beginPath(); c.moveTo(-104, -72); c.lineTo(-100, -150); c.moveTo(92, -70); c.lineTo(80, -146); c.stroke();
      const R = new Path2D(); R.moveTo(-114, -146); R.quadraticCurveTo(-112, -178, -80, -180); R.lineTo(76, -176); R.quadraticCurveTo(100, -172, 98, -146); R.closePath();
      fs(c, R, grad(c, 0, -180, 0, -146, [[0, '#FFE45C'], [1, '#E8B400']]), 4);
      c.save(); c.clip(R); ln(c, 1.5, 'rgba(120,80,0,.4)'); for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-110 + i * 24, -182); c.lineTo(-108 + i * 24, -144); c.stroke(); } c.restore();
      // the windscreen (a small pane at the front post) + headlight on the cowl + the garland of marigolds under the canopy edge
      { const W = new Path2D(); W.moveTo(84, -146); W.lineTo(96, -146); W.lineTo(104, -100); W.lineTo(92, -100); W.closePath(); glass(c, W, 84, -146, 104, -100, o); ln(c, 3); c.stroke(W); }
      lamp(c, 106, -58, 7, o);
      for (let i = 0; i < 11; i++) { const x = -100 + i * 18, y = -142 + 7 * sin(i / 10 * PI) + 1.5 * sin(o.t * 4 + i); c.fillStyle = i % 2 ? '#FF8A00' : '#FFC21A';
        c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); ln(c, 1.5); c.stroke(); }
      // handlebar (scooter style) from the cowl
      ln(c, 6, '#2A2630'); c.beginPath(); c.moveTo(96, -70); c.lineTo(80, -94); c.lineTo(64, -96); c.stroke();
      c.fillStyle = '#C21E56'; c.beginPath(); c.roundRect(-122, -60, 8, 14, 2); c.fill(); ln(c, 1.5); c.stroke();
      c.fillStyle = grad(c, 0, -22, 0, -12, [[0, '#E9ECF2'], [1, '#8D93A3']]); c.beginPath(); c.roundRect(-122, -20, 40, 7, 3); c.fill(); ln(c, 2.5); c.stroke(); },
    exhaustAt: [-120, -16] };

  // ========================================================= JP — shinkansen kart: white, a long beaked nose, blue stripe, glass bubble over the driver
  const JP = { L: 340, wheels: [[-112, 19], [98, 19]], seat: [-16, -74], r: 40, wheelHand: [32, -84],
    win() { const G = new Path2D(); G.moveTo(-90, -86); G.quadraticCurveTo(-78, -164, -14, -166); G.quadraticCurveTo(54, -164, 82, -86); G.closePath(); return G; },
    glassTop(c, o) { const G = this.win(); c.save(); c.globalAlpha = .06; glass(c, G, -90, -166, 82, -86, o, ['#EAF8FF', '#BFE3FA', '#9CC6E8']); c.restore(); ln(c, 3.5); c.stroke(G);   // fix2: faint tint, the ball reads pure white
      c.save(); c.clip(G); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-58, -136, 18, 5, -.8, 0, TAU); c.fill(); c.restore(); },
    back(c, o) { c.fillStyle = '#1C2A44'; c.beginPath(); c.ellipse(-16, -66, 66, 48, 0, PI, 0); c.fill(); },
    front(c, o) {
      arch(c, -112, -19, 19); arch(c, 98, -19, 19);
      // the body: flat rear, a long tapering nose (the bullet beak) to the right
      const P = new Path2D(); P.moveTo(-168, -16); P.lineTo(-168, -70); P.quadraticCurveTo(-166, -86, -146, -88); P.lineTo(-84, -88);
      P.quadraticCurveTo(-60, -120, -10, -120); P.quadraticCurveTo(50, -118, 80, -82); P.bezierCurveTo(130, -64, 165, -46, 175, -22); P.quadraticCurveTo(176, -14, 164, -14); P.closePath();
      c.save(); c.beginPath(); c.rect(-220, -200, 420, 210); c.moveTo(-112 + 23, -19); c.arc(-112, -19, 23, 0, TAU, true); c.moveTo(98 + 23, -19); c.arc(98, -19, 23, 0, TAU, true); c.clip('evenodd');
      fs(c, P, grad(c, 0, -120, 0, -14, [[0, '#FFFFFF'], [.6, '#EEF1F6'], [1, '#BFC7D4']]), 4);
      // the blue stripes (the line runs along the whole body and swoops down the nose)
      c.save(); c.clip(P); c.fillStyle = '#1946B8'; c.beginPath(); c.moveTo(-170, -50); c.lineTo(60, -50); c.bezierCurveTo(110, -46, 150, -36, 180, -26); c.lineTo(180, -18); c.bezierCurveTo(140, -28, 100, -38, 60, -40); c.lineTo(-170, -40); c.closePath(); c.fill();
      c.fillStyle = '#4C8DFF'; c.fillRect(-170, -36, 240, 4); c.restore();
      sheen(c, P, -120, -14, o); c.restore();
      // the glass bubble over the driver (drawn translucent: the ball shows through it)
      { const G = new Path2D(); G.moveTo(-86, -88); G.quadraticCurveTo(-74, -150, -14, -152); G.quadraticCurveTo(50, -150, 78, -88); G.closePath();
        c.save(); c.globalAlpha = .16; glass(c, G, -86, -152, 78, -88, o, ['#CFEFFF', '#7FB8E6', '#4F7FB0']); c.restore(); ln(c, 3.5); c.stroke(G);
        c.save(); c.clip(G); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-52, -128, 20, 5, -.6, 0, TAU); c.fill(); c.restore(); }
      // the nose: a slit headlight, a nose cone seam, the tail light
      c.fillStyle = '#1C2A44'; c.beginPath(); c.moveTo(118, -60); c.quadraticCurveTo(140, -54, 156, -44); c.lineTo(150, -40); c.quadraticCurveTo(136, -48, 116, -54); c.closePath(); c.fill();
      lamp(c, 150, -44, 5, o); ln(c, 2, 'rgba(60,70,90,.5)'); c.beginPath(); c.moveTo(92, -80); c.quadraticCurveTo(100, -50, 96, -16); c.stroke();
      c.fillStyle = '#FF3B30'; c.beginPath(); c.roundRect(-170, -68, 6, 18, 2); c.fill(); ln(c, 1.5); c.stroke();
      // a tiny rising-sun-free roof antenna (pantograph) on top: a white zigzag
      ln(c, 3, '#5A6478'); c.beginPath(); c.moveTo(-120, -88); c.lineTo(-108, -104); c.lineTo(-96, -92); c.lineTo(-86, -106); c.stroke(); },
    exhaustAt: [-170, -22] };

  // ========================================================= IT — Vespa: mint, curvy rear cowl, leg shield, round lamp, chrome
  const IT = { L: 210, wheels: [[-64, 18], [68, 18]], seat: [-26, -84], r: 42, wheelHand: [60, -116],
    back(c, o) {
      // the rear rack with a little leather bag
      ln(c, 3.5, '#A8AEBB'); c.beginPath(); c.moveTo(-96, -82); c.lineTo(-62, -82); c.moveTo(-92, -82); c.lineTo(-88, -66); c.stroke();
      c.fillStyle = grad(c, 0, -104, 0, -82, [[0, '#B5713A'], [1, '#7A4520']]); c.beginPath(); c.roundRect(-100, -104, 34, 22, 5); c.fill(); ln(c, 2.5); c.stroke(); },
    front(c, o) {
      // the rear cowl (the Vespa bulge) over the back wheel + the floorboard + the leg shield + the front mudguard
      const P = new Path2D(); P.moveTo(-104, -40); P.bezierCurveTo(-104, -84, -64, -94, -22, -80); P.lineTo(4, -74); P.lineTo(12, -34); P.lineTo(46, -32);
      P.lineTo(54, -110); P.quadraticCurveTo(58, -124, 70, -120); P.quadraticCurveTo(74, -78, 66, -30); P.lineTo(30, -22); P.lineTo(-74, -24); P.quadraticCurveTo(-100, -26, -104, -40); P.closePath();
      c.save(); c.beginPath(); c.rect(-200, -200, 400, 210); c.moveTo(-64 - 21, -18); c.arc(-64, -18, 21, PI, 0); c.closePath(); c.clip('evenodd'); fs(c, P, grad(c, 0, -120, 0, -22, [[0, '#C8F2E4'], [.5, '#8FD9C3'], [1, '#56A890']]), 4); sheen(c, P, -120, -22, o); c.restore();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-62, -72, 26, 6, -.25, 0, TAU); c.fill();
      ln(c, 2, '#E9EEF5'); c.beginPath(); c.moveTo(-98, -46); c.bezierCurveTo(-90, -70, -60, -78, -24, -70); c.stroke();
      // the front mudguard over the front wheel
      const M = new Path2D(); M.moveTo(50, -26); M.quadraticCurveTo(68, -48, 88, -30); M.lineTo(82, -26); M.quadraticCurveTo(68, -40, 56, -24); M.closePath(); fs(c, M, '#8FD9C3', 3);
      // the seat (brown, quilted)
      const S = new Path2D(); S.moveTo(-78, -84); S.quadraticCurveTo(-74, -98, -50, -98); S.lineTo(10, -96); S.quadraticCurveTo(20, -92, 12, -84); S.closePath(); fs(c, S, grad(c, 0, -98, 0, -84, [[0, '#8A5230'], [1, '#4E2A14']]), 3);
      // the steering column + handlebar + the round headlight + a mirror
      ln(c, 6, '#C9CED8'); c.beginPath(); c.moveTo(66, -112); c.lineTo(64, -124); c.stroke();
      c.fillStyle = grad(c, 0, -134, 0, -116, [[0, '#C8F2E4'], [1, '#6FB8A2']]); c.beginPath(); c.roundRect(40, -134, 46, 16, 7); c.fill(); ln(c, 3); c.stroke();
      lamp(c, 82, -126, 8.5, o); ln(c, 2.5, '#A8AEBB'); c.beginPath(); c.moveTo(48, -132); c.lineTo(40, -152); c.stroke(); c.fillStyle = '#DCE6F0'; c.beginPath(); c.ellipse(38, -156, 7, 5, 0, 0, TAU); c.fill(); ln(c, 2); c.stroke();
      // chrome trim + side badge stripe + a tail light
      c.fillStyle = '#FF3B30'; c.beginPath(); c.roundRect(-108, -56, 7, 10, 2); c.fill(); ln(c, 1.5); c.stroke(); },
    exhaustAt: [-100, -26] };

  // ========================================================= MX — taco truck: cab + serving box, striped awning, papel picado, a giant taco on the roof
  const MX = { L: 330, wheels: [[-104, 27], [110, 27]], seat: [116, -98], r: 38, wheelHand: [150, -106],
    win() { const W = new Path2D(); W.moveTo(76, -160); W.lineTo(140, -160); W.quadraticCurveTo(158, -156, 162, -96); W.lineTo(76, -96); W.closePath(); return W; },
    glassTop(c, o) { const W = this.win(); c.save(); c.globalAlpha = .14; glass(c, W, 76, -160, 162, -96, o); c.restore(); ln(c, 3.5); c.stroke(W); steer(c, 150, -110, 14); },
    back(c, o) {
      // the giant taco on the roof (shell, lettuce, tomato, meat)
      c.save(); c.translate(-40, -186); c.rotate(.04 * sin(o.t * 3));
      c.fillStyle = '#7A3E1E'; c.beginPath(); c.ellipse(0, -4, 66, 20, 0, PI, 0); c.fill();
      c.fillStyle = '#5BC43A'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-58 + i * 14.5, -10 - 6 * sin(i), 10, 0, TAU); c.fill(); }
      c.fillStyle = '#E8322B'; for (const x of [-38, -6, 26]) { c.beginPath(); c.arc(x, -16, 9, 0, TAU); c.fill(); ln(c, 2); c.stroke(); }
      const T = new Path2D(); T.moveTo(-70, 0); T.quadraticCurveTo(-68, -46, 0, -48); T.quadraticCurveTo(68, -46, 70, 0); T.quadraticCurveTo(60, 8, 50, 2); T.quadraticCurveTo(0, -36, -50, 2); T.quadraticCurveTo(-60, 8, -70, 0); T.closePath();
      c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(-68, -46, 0, -48); c.quadraticCurveTo(68, -46, 70, 0); c.lineTo(70, 6); c.quadraticCurveTo(0, -20, -70, 6); c.closePath();
      c.fillStyle = grad(c, 0, -48, 0, 6, [[0, '#FFD35C'], [1, '#E09A1A']]); c.fill(); ln(c, 3.5); c.stroke();
      c.fillStyle = 'rgba(180,100,20,.5)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-50 + i * 14, -26 + 6 * hash(i), 3, 0, TAU); c.fill(); }
      c.restore(); ln(c, 4); c.beginPath(); c.moveTo(-70, -166); c.lineTo(-60, -184); c.moveTo(-10, -166); c.lineTo(-20, -184); c.stroke(); },
    front(c, o) {
      arch(c, -104, -27, 27); arch(c, 110, -27, 27);
      const P = new Path2D(); P.moveTo(-165, -12); P.lineTo(-165, -158); P.quadraticCurveTo(-165, -168, -154, -168); P.lineTo(140, -168);
      P.quadraticCurveTo(162, -166, 168, -100); P.lineTo(170, -26); P.quadraticCurveTo(170, -12, 156, -12); P.closePath();
      c.save(); c.beginPath(); c.rect(-200, -220, 400, 230); c.moveTo(-104 + 31, -27); c.arc(-104, -27, 31, 0, TAU, true); c.moveTo(110 + 31, -27); c.arc(110, -27, 31, 0, TAU, true); c.clip('evenodd');
      fs(c, P, grad(c, 0, -168, 0, -12, [[0, '#29D3C8'], [.55, '#13A9B2'], [1, '#0B7480']]), 4.5);
      stripe(c, P, -40, 10, '#FF3E8A'); stripe(c, P, -30, 6, '#FFD23C'); sheen(c, P, -168, -12, o); c.restore();
      // the serving window: an opening with the cook's counter (a pot, two tacos), the awning above (stripes, scalloped edge)
      c.fillStyle = '#3B1E10'; c.beginPath(); c.roundRect(-140, -132, 150, 70, 6); c.fill(); ln(c, 4); c.stroke();
      c.fillStyle = '#F7E2B5'; c.fillRect(-136, -96, 142, 30); c.fillStyle = '#6E6E78'; c.beginPath(); c.roundRect(-120, -116, 34, 22, 4); c.fill(); ln(c, 2.5); c.stroke();
      for (let k = 0; k < 2; k++) { const s = 1 + .1 * k, x = -40 + k * 30; c.fillStyle = '#FFCE4A'; c.beginPath(); c.ellipse(x, -100, 12 * s, 7 * s, 0, PI, 0); c.fill(); ln(c, 2); c.stroke(); c.fillStyle = '#5BC43A'; c.fillRect(x - 8, -106, 16, 3); }
      c.fillStyle = grad(c, 0, -66, 0, -58, [[0, '#E9ECF2'], [1, '#8D93A3']]); c.beginPath(); c.roundRect(-146, -66, 162, 8, 3); c.fill(); ln(c, 2.5); c.stroke();
      const sw = 2 * sin(o.t * 5);
      for (let i = 0; i < 8; i++) { const x = -150 + i * 22; c.fillStyle = i % 2 ? '#FFFFFF' : '#E8322B'; c.beginPath(); c.moveTo(x, -150); c.lineTo(x + 22, -150); c.lineTo(x + 24, -132 + sw); c.lineTo(x + 2, -132 + sw); c.closePath(); c.fill();
        c.beginPath(); c.arc(x + 13, -132 + sw, 11, 0, PI); c.fill(); }
      ln(c, 3); c.beginPath(); c.moveTo(-150, -150); c.lineTo(26, -150); c.stroke();
      // papel picado: a string of small cut-paper flags along the top (no text)
      ln(c, 1.5, '#2A2630'); c.beginPath(); c.moveTo(-160, -164); c.quadraticCurveTo(-60, -152, 60, -164); c.stroke();
      const pc = ['#FF3E8A', '#FFD23C', '#2DB4FF', '#5BC43A', '#FF7A1A', '#B05BFF'];
      for (let i = 0; i < 11; i++) { const u = i / 10, x = -156 + u * 212, y = -163 + 12 * sin(u * PI) - 0; c.fillStyle = pc[i % 6]; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.lineTo(x + 7, y + 14); c.lineTo(x, y + 10); c.lineTo(x - 7, y + 14); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x, y + 6, 2, 0, TAU); c.fill(); }
      // the cab: the windscreen (the driver behind it), side mirror, lamp, bumper, grille
      { const W = new Path2D(); W.moveTo(76, -160); W.lineTo(140, -160); W.quadraticCurveTo(158, -156, 162, -96); W.lineTo(76, -96); W.closePath(); c.save(); c.globalAlpha = .16; glass(c, W, 76, -160, 162, -96, o); c.restore(); ln(c, 3.5); c.stroke(W); }
      c.fillStyle = '#2A2630'; c.beginPath(); c.roundRect(154, -46, 16, 26, 3); c.fill(); lamp(c, 166, -56, 7, o);
      ln(c, 3, '#A8AEBB'); c.beginPath(); c.moveTo(160, -112); c.lineTo(176, -122); c.stroke(); c.fillStyle = '#DCE6F0'; c.beginPath(); c.roundRect(172, -132, 8, 16, 2); c.fill(); ln(c, 2); c.stroke();
      c.fillStyle = grad(c, 0, -16, 0, -6, [[0, '#E9ECF2'], [1, '#8D93A3']]); c.beginPath(); c.roundRect(-168, -16, 342, 9, 4); c.fill(); ln(c, 3); c.stroke();
      c.fillStyle = '#FF3B30'; c.beginPath(); c.roundRect(-168, -60, 7, 16, 2); c.fill(); ln(c, 1.5); c.stroke(); steer(c, 150, -110, 14) },
    exhaustAt: [-168, -18] };

  // ========================================================= DE — silver racing car: low, long, a big rear wing, open cockpit, side pods, black aero bits
  const DE = { L: 350, wheels: [[-116, 30], [110, 28]], seat: [-14, -84], r: 42, wheelHand: [34, -70],   // fix1: the ball sits higher, all three stripes above the cockpit
    back(c, o) { c.fillStyle = '#16141E'; c.beginPath(); c.ellipse(-12, -62, 52, 22, 0, PI, 0); c.fill(); },
    front(c, o) {
      // rear wing (end plate + two elements) behind / above the rear wheel
      c.fillStyle = '#20202A'; c.beginPath(); c.roundRect(-172, -118, 12, 70, 3); c.fill(); ln(c, 3); c.stroke();
      const Wg = new Path2D(); Wg.moveTo(-180, -122); Wg.lineTo(-108, -126); Wg.quadraticCurveTo(-104, -114, -112, -110); Wg.lineTo(-180, -108); Wg.closePath(); fs(c, Wg, grad(c, 0, -126, 0, -108, [[0, '#F4F6FA'], [1, '#9AA2B2']]), 3.5);
      c.fillStyle = '#20202A'; c.beginPath(); c.moveTo(-178, -104); c.lineTo(-120, -106); c.lineTo(-122, -98); c.lineTo(-178, -96); c.closePath(); c.fill();
      ln(c, 5, '#3A3A46'); c.beginPath(); c.moveTo(-140, -98); c.lineTo(-130, -64); c.stroke();
      // the body: long silver arrow with a cockpit opening and side pods, the nose with a front wing
      const P = new Path2D(); P.moveTo(-170, -24); P.lineTo(-170, -56); P.quadraticCurveTo(-150, -70, -100, -70); P.lineTo(-68, -70); P.quadraticCurveTo(-50, -86, -22, -86);
      P.quadraticCurveTo(10, -84, 28, -70); P.lineTo(70, -60); P.bezierCurveTo(120, -54, 160, -44, 176, -30); P.lineTo(176, -22); P.closePath();
      c.save(); c.beginPath(); c.rect(-220, -200, 420, 210); c.moveTo(-116 + 33, -30); c.arc(-116, -30, 33, 0, TAU, true); c.moveTo(110 + 31, -28); c.arc(110, -28, 31, 0, TAU, true); c.clip('evenodd');
      fs(c, P, grad(c, 0, -92, 0, -22, [[0, '#FFFFFF'], [.3, '#DDE2EA'], [.6, '#A9B1BF'], [1, '#6F7787']]), 4);
      c.save(); c.clip(P); c.fillStyle = '#20202A'; c.beginPath(); c.moveTo(-170, -34); c.lineTo(176, -28); c.lineTo(176, -20); c.lineTo(-170, -20); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(-160, -62, 300, 3); c.restore();
      sheen(c, P, -92, -22, o); c.restore();
      // the cockpit rim (the ball sits inside it: the rim crosses its lower half), side-pod air intake, the halo bar
      ln(c, 7, '#20202A'); c.beginPath(); c.moveTo(-64, -70); c.quadraticCurveTo(-20, -80, 26, -70); c.stroke();
      c.fillStyle = '#20202A'; c.beginPath(); c.moveTo(-60, -52); c.quadraticCurveTo(-40, -60, -10, -58); c.lineTo(-14, -44); c.quadraticCurveTo(-40, -44, -58, -40); c.closePath(); c.fill();
      // a white round number disc without a number: three black chevrons (no brand), the front wing, a mirror
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(80, -46, 12, 0, TAU); c.fill(); ln(c, 2.5); c.stroke(); c.fillStyle = '#20202A'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(72 + k * 6, -52); c.lineTo(78 + k * 6, -46); c.lineTo(72 + k * 6, -40); c.lineTo(75 + k * 6, -40); c.lineTo(81 + k * 6, -46); c.lineTo(75 + k * 6, -52); c.closePath(); c.fill(); }
      c.fillStyle = '#20202A'; c.beginPath(); c.moveTo(140, -14); c.lineTo(188, -12); c.lineTo(190, -4); c.lineTo(136, -6); c.closePath(); c.fill(); ln(c, 2); c.stroke();
      c.fillStyle = '#C9CED8'; c.beginPath(); c.ellipse(40, -80, 9, 5, 0, 0, TAU); c.fill(); ln(c, 2); c.stroke(); ln(c, 2.5, '#3A3A46'); c.beginPath(); c.moveTo(34, -76); c.lineTo(30, -70); c.stroke();
      c.fillStyle = '#FF3B30'; c.beginPath(); c.roundRect(-176, -52, 7, 12, 2); c.fill(); ln(c, 1.5); c.stroke(); steer(c, 34, -66, 12, -.6) },
    exhaustAt: [-176, -40], wheelO: { rim: '#B9C0CC', spokes: 6, rimK: .66, spokeCol: 'rgba(25,25,35,.9)' } };

  // ========================================================= NG — danfo: yellow minibus, two black stripes, roof rack with big speakers, open sliding door
  const NG = { L: 330, wheels: [[-106, 26], [110, 26]], seat: [114, -100], r: 38, wheelHand: [150, -108],
    win() { const W = new Path2D(); W.moveTo(72, -180); W.lineTo(118, -180); W.quadraticCurveTo(156, -176, 162, -98); W.lineTo(72, -98); W.closePath(); return W; },
    glassTop(c, o) { const W = this.win(); c.save(); c.globalAlpha = .14; glass(c, W, 72, -180, 162, -98, o); c.restore(); ln(c, 3.5); c.stroke(W); steer(c, 150, -112, 14); },
    back(c, o) {
      // the roof rack: luggage + two speakers that pump with the music (lifted 18 px onto the taller roof)
      c.save(); c.translate(0, -18);
      ln(c, 4, '#2A2630'); c.beginPath(); c.moveTo(-150, -184); c.lineTo(100, -184); c.moveTo(-140, -172); c.lineTo(-140, -184); c.moveTo(80, -172); c.lineTo(80, -184); c.stroke();
      c.fillStyle = '#4FA3FF'; c.beginPath(); c.roundRect(-30, -214, 50, 30, 5); c.fill(); ln(c, 3); c.stroke(); c.fillStyle = '#E23B3B'; c.beginPath(); c.roundRect(24, -206, 40, 22, 5); c.fill(); ln(c, 3); c.stroke();
      for (const [x, k] of [[-110, 0], [-66, 1]]) { const p = 1 + .08 * (o.music || 0) * Math.max(0, sin(o.t * 14 + k * 1.3)); c.fillStyle = '#1C1B22'; c.beginPath(); c.roundRect(x - 22, -246, 44, 62, 6); c.fill(); ln(c, 3); c.stroke();
        for (const [cy, R] of [[-228, 12], [-202, 8]]) { c.fillStyle = rgrad(c, x - 3, cy - 3, 1, R * p, [[0, '#8A8A99'], [1, '#2E2D38']]); c.beginPath(); c.arc(x, cy, R * p, 0, TAU); c.fill(); ln(c, 2); c.stroke(); c.fillStyle = '#C9CED8'; c.beginPath(); c.arc(x, cy, R * .3, 0, TAU); c.fill(); } }
      // music notes when the music is up
      if (o.music > 0) for (let i = 0; i < 4; i++) { const u = (o.t * .8 + i / 4) % 1, x = -88 + (i % 2 ? 30 : -30) + sin(u * 6 + i) * 14, y = -250 - u * 90; c.save(); c.globalAlpha = o.music * (1 - u);
        c.fillStyle = ['#FFD400', '#FF4FA0', '#4DFFB8', '#FFFFFF'][i]; c.beginPath(); c.ellipse(x, y, 8, 6, -.4, 0, TAU); c.fill(); ln(c, 2); c.stroke(); ln(c, 3); c.beginPath(); c.moveTo(x + 7, y - 2); c.lineTo(x + 7, y - 26); c.lineTo(x + 18, y - 20); c.stroke(); c.restore(); }
      c.restore(); },
    front(c, o) {
      arch(c, -106, -26, 26); arch(c, 110, -26, 26);
      const P = new Path2D(); P.moveTo(-165, -12); P.lineTo(-165, -166); P.quadraticCurveTo(-162, -190, -138, -190); P.lineTo(110, -190); P.quadraticCurveTo(160, -188, 168, -110);
      P.lineTo(170, -24); P.quadraticCurveTo(170, -12, 156, -12); P.closePath();
      c.save(); c.beginPath(); c.rect(-200, -220, 400, 230); c.moveTo(-106 + 30, -26); c.arc(-106, -26, 30, 0, TAU, true); c.moveTo(110 + 30, -26); c.arc(110, -26, 30, 0, TAU, true); c.clip('evenodd');
      fs(c, P, grad(c, 0, -190, 0, -12, [[0, '#FFE04A'], [.5, '#F7C600'], [1, '#C99400']]), 4.5);
      stripe(c, P, -92, 12, '#16141C'); stripe(c, P, -66, 12, '#16141C'); sheen(c, P, -190, -12, o); c.restore();
      // side windows (two passengers' silhouettes: no faces), the OPEN sliding door (dark, a seat, a grab rail)
      for (let i = 0; i < 3; i++) { const x = -150 + i * 52, W = rr(x, -156, 42, 44, 6); glass(c, W, x, -156, x + 42, -112, o); ln(c, 3); c.stroke(W); }
      c.fillStyle = '#2A1C10'; c.beginPath(); c.roundRect(10, -156, 56, 136, 4); c.fill(); ln(c, 3.5); c.stroke();
      c.fillStyle = '#8A3B2A'; c.beginPath(); c.roundRect(16, -82, 44, 20, 4); c.fill(); ln(c, 2); c.stroke(); ln(c, 3, '#A8AEBB'); c.beginPath(); c.moveTo(62, -150); c.lineTo(62, -96); c.stroke();
      // the windscreen (the driver behind it), lamp, grille stripes, bumper, mirror
      { const W = new Path2D(); W.moveTo(72, -180); W.lineTo(118, -180); W.quadraticCurveTo(156, -176, 162, -98); W.lineTo(72, -98); W.closePath(); c.save(); c.globalAlpha = .16; glass(c, W, 72, -180, 162, -98, o); c.restore(); ln(c, 3.5); c.stroke(W); }
      lamp(c, 162, -56, 8, o); c.fillStyle = '#16141C'; for (let k = 0; k < 3; k++) c.fillRect(150, -40 + k * 7, 18, 3);
      c.fillStyle = grad(c, 0, -16, 0, -6, [[0, '#E9ECF2'], [1, '#8D93A3']]); c.beginPath(); c.roundRect(-168, -16, 342, 9, 4); c.fill(); ln(c, 3); c.stroke();
      ln(c, 3, '#A8AEBB'); c.beginPath(); c.moveTo(158, -120); c.lineTo(176, -128); c.stroke(); c.fillStyle = '#DCE6F0'; c.beginPath(); c.roundRect(172, -140, 8, 16, 2); c.fill(); ln(c, 2); c.stroke();
      c.fillStyle = '#FF3B30'; c.beginPath(); c.roundRect(-168, -60, 7, 16, 2); c.fill(); ln(c, 1.5); c.stroke(); steer(c, 150, -112, 14) },
    exhaustAt: [-168, -18] };

  const spec = { GB, BR, IN, JP, IT, MX, DE, NG };
  // draw one car: shadow, back layer, the driver (callback), front layer (body + wheels), exhaust
  function draw(c, id, o, driver) {
    const S = spec[id], s = o.s || 1, bob = o.bob || 0;
    c.save(); c.scale(s, s);
    // ground shadow (soft, wider than the car)
    if (o.shadow !== 0) { c.save(); c.fillStyle = rgrad(c, 0, 0, 10, S.L * .62, [[0, `rgba(8,10,20,${.42 * (o.shadow ?? 1)})`], [1, 'rgba(8,10,20,0)']]); c.scale(1, .12); c.beginPath(); c.arc(0, 0, S.L * .62, 0, TAU); c.fill(); c.restore(); }
    if (S.exhaustAt) exhaust(c, S.exhaustAt[0], S.exhaustAt[1] - bob, o);
    c.save(); c.translate(0, -bob); c.rotate(o.pitch || 0);
    S.back(c, o);
    if (driver && !S.win) driver(c, S.seat[0], S.seat[1], S.r);
    S.front(c, o);
    // a cab driver (14.12): drawn AFTER the body, clipped to the window opening, then the glass + frame again on top
    if (S.win) { if (driver) { c.save(); c.clip(S.win()); driver(c, S.seat[0], S.seat[1], S.r); c.restore(); } S.glassTop(c, o); }
    if (o.top) o.top(c);
    c.restore();
    for (const [x, R] of S.wheels) wheel(c, x, -R, R, (o.roll || 0) * 30 / R, S.wheelO || {});
    if (o.after) o.after(c);
    c.restore(); }
  return { draw, spec, wheel, glass, lamp, steer, hash };
})();
