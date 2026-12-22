// d2/outfits.js — rich national outfits for the 8 balls of distances_2 (task distances_2_outfits, 06.12).
// LIFE.ball is wrapped: every ball with one of the 8 ids is dressed the same way in every scene (map close-up, general
// plan, the live reaction scenes). The old simple outfit props (tagged in life.js / art.js / antarctica.js: glasses,
// ushanka, beret, underArm, scarf, icicles, horned, shorts, snowCap) are swapped for the rich ones; their arguments drive
// the new ones (glasses on/off, ear-flap angle, icicles and snow growth). Everything that can move has SECONDARY motion:
// a slow swing (0.6–1.2 s a cycle) with a phase lag behind the ball's own tilt (b.rot) — fringe, ear flaps, corks, pompom,
// scarf ends, braids, the beret's tail, tulips (aruba.js), lei flowers.
// Layers: b.wear (on the body, under the face: jackets, sweaters, shirts), props (over the face: hats, moustaches, the lei,
// the gum bubble, things in the hands), ground (flip-flops).
// window.OUTFIT_SCENE = 'map' | 'DIOMEDE' | 'ARUBA' | 'STPIERRE' | 'ANTARCTICA' (set by story2.js) — what the scene itself
// already provides (the rod in Saint-Pierre, the cocktail on Aruba, the poles in Antarctica) is not added twice.
window.OUTFIT = (() => {
  const INK = '#1C2140', TAU = Math.PI * 2, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const rnd = n => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const sw = (T, per, ph = 0) => Math.sin(TAU * T / per - ph);
  const lin = (c, x0, y0, x1, y1, ...st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const rad = (c, x, y, r0, r1, ...st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const fs = (c, fill, lw = .04) => { c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } };
  const ell = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); };
  const U = f => (c, r, b) => { c.save(); c.scale(r, r); c.lineCap = 'round'; c.lineJoin = 'round'; f(c, b, b.T || 0, b.rot || 0); c.restore(); };   // unit space: ball radius 1
  function star(c, x, y, R, n = 5, k = .45, a0 = -Math.PI / 2) { c.beginPath(); for (let i = 0; i < 2 * n; i++) { const a = a0 + i * Math.PI / n, q = i % 2 ? R * k : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  // fluffy fur along a polyline / round an ellipse: overlapping tufts, darker base, light tips
  // (outfits v2: no outlined beads — a soft mass + a dense layer of short wavy strands sticking out in all directions,
  // dark ones under light ones, each strand sways a little: reads as fluffy fur, not a rope)
  // (outfits_fix 06.12, channel rule: fur / wool CARTOON-like) — big soft puffs like little clouds: one ink outline round
  // the whole mass, inside a shade at the bottom of each puff, a thin inner arc between puffs, a highlight top-left;
  // every puff breathes/sways a little (secondary motion)
  function puffs(c, pts, R, base, shade, hi, T, seed = 0, lw = .045, body = null, arcs = true) {
    const C = pts.map(([x, y], i) => [x + .012 * Math.sin(T * 4.6 + i * 1.9 + seed), y + .01 * Math.sin(T * 3.7 + i * 1.3 + seed), R * (.86 + .28 * rnd(i * 1.7 + seed))]);
    const all = () => { c.beginPath(); if (body) body(c); for (const [x, y, q] of C) { c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } };   // body: a solid core (one fur mass, scalloped by the puffs)
    all(); c.strokeStyle = INK; c.lineWidth = lw * 2; c.lineJoin = 'round'; c.stroke();   // outer outline (the fill covers its inner half)
    all(); c.fillStyle = base; c.fill();
    c.save(); all(); c.clip();
    const y0 = Math.min(...C.map(q => q[1] - q[2])), y1 = Math.max(...C.map(q => q[1] + q[2])), ym = (y0 + y1) / 2;
    if (body) { c.fillStyle = lin(c, 0, y0, 0, y1, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', shade); c.fillRect(-3, y0, 6, y1 - y0 + .1); }   // one soft shade for one fur mass
    else { c.fillStyle = shade; for (const [x, y, q] of C) { ell(c, x + q * .18, y + q * .62, q * .95, q * .5); c.fill(); } }
    if (arcs) { c.strokeStyle = 'rgba(28,33,64,.38)'; c.lineWidth = lw * .55; for (const [x, y, q] of C) { c.beginPath(); c.arc(x, y, q * .98, Math.PI * .95, Math.PI * 1.55); c.stroke(); } }
    c.fillStyle = hi; for (const [x, y, q] of C) { if (body && y > ym) continue; ell(c, x - q * .3, y - q * .36, q * .32, q * .19, -.5); c.fill(); }
    c.restore();
  }
  const curve = (f, n) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
  const qpt = (a, b, cc, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * cc[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * cc[1]];
  // a swinging strand / chain of segments: from p, base angle a0 (0 = right, π/2 = down), length L, n parts, each part
  // swings a bit more than the previous one (secondary motion travelling down the strand)
  function chain(p, a0, L, n, T, per, amp, ph, rot) {
    const pts = [p.slice()]; let x = p[0], y = p[1];
    for (let j = 1; j <= n; j++) { const a = a0 + amp * (j / n) * sw(T, per, ph + j * .45) - rot * .9 * (j / n); x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; pts.push([x, y]); }
    return pts;
  }
  const strokeChain = (c, pts, w, col) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.strokeStyle = INK; c.lineWidth = w + .045; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  // the lower body + sides (a coat / jacket / shirt), open in front down to `open` (0 closed … 1 open V)
  function coatPath(c, top = .58, side = -.05, open = .0) {
    c.beginPath(); c.moveTo(-1.1, side); c.quadraticCurveTo(-.78, .22, -.72, top);
    if (open > 0) { c.quadraticCurveTo(-.3, top + .14, -.12 * open, top + .3 * open); c.lineTo(0, top + .48 * open); c.lineTo(.12 * open, top + .3 * open); c.quadraticCurveTo(.3, top + .14, .72, top); }
    else c.quadraticCurveTo(0, top + .24, .72, top);
    c.quadraticCurveTo(.78, .22, 1.1, side); c.lineTo(1.1, 1.1); c.lineTo(-1.1, 1.1); c.closePath();
  }
  const coatEdge = (top = .58, side = -.05) => [...curve(t => qpt([-1.0, side + .02], [-.78, .22], [-.72, top], t), 6), ...curve(t => qpt([-.72, top], [0, top + .24], [.72, top], t), 9).slice(1), ...curve(t => qpt([.72, top], [.78, .22], [1.0, side + .02], t), 6).slice(1)];
  const mouthOf = b => b.mouth && b.mouth.k > 0 ? b.mouth : null;
  const calmMouth = b => { const m = mouthOf(b); return !m || ['smile', 'smirk', 'flat'].includes(m.kind); };
  const emo = b => { const m = mouthOf(b); return (b.fear || 0) > .2 || (m && ['grit', 'O', 'scream', 'chatter', 'grumble'].includes(m.kind)) || (b.eye || 1) > 1.2; };
  function hand(c, x, y, s, a = 0, col = '#FFFFFF') {   // a cartoon mitt in unit space
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = s * .14;
    ell(c, 0, 0, s * .55, s * .48); c.fill(); c.stroke(); ell(c, -s * .42, -s * .22, s * .2, s * .14, -.6); c.fill(); c.stroke();
    c.lineWidth = s * .07; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(s * .2, -s * .2 + i * s * .2); c.lineTo(s * .45, -s * .2 + i * s * .2); c.stroke(); }
    c.restore();
  }
  // breath steam in the cold: small clouds from the mouth every ~1.5 s, drifting out and up
  function steam(c, b, T) {
    const m = b.mouth || {}, mx = (m.x || 0) + (b.look ? b.look[0] * .15 : 0), my = m.y ?? .5, dir = (b.look && b.look[0] < 0) ? -1 : 1;
    for (let j = 0; j < 2; j++) { const p = ((T + j * .75) % 1.5) / 1.5; if (p > .75) continue; const k = p / .75;
      ell(c, mx + dir * (.12 + .5 * k), my - .05 - .25 * k, .08 + .16 * k, .06 + .12 * k); c.fillStyle = `rgba(255,255,255,${.75 * (1 - k)})`; c.fill(); }
  }

  // ================= 1. USA: cowboy hat, aviators (the scene's on/off), gum bubble, fringed suede vest =================
  const usHatShadow = U(c => { ell(c, 0, -.7, .95, .16); c.fillStyle = 'rgba(30,15,5,.28)'; c.fill(); });
  const usHat = U((c, b, T, rot) => {
    c.save(); c.translate(0, -.82); c.rotate(-.07 + .03 * sw(T, 1.05, .4) - rot * .25);
    // brim (curled up at the sides), stitched edge
    c.beginPath(); c.moveTo(-1.28, -.24); c.bezierCurveTo(-1.18, .02, -.7, .12, 0, .14); c.bezierCurveTo(.7, .12, 1.18, .02, 1.28, -.24);
    c.bezierCurveTo(1.12, -.1, .8, -.06, 0, -.05); c.bezierCurveTo(-.8, -.06, -1.12, -.1, -1.28, -.24); c.closePath();
    fs(c, lin(c, 0, -.2, 0, .14, '#A9693A', '#7A4520'), .05);
    c.setLineDash([.045, .035]); c.strokeStyle = 'rgba(255,225,180,.7)'; c.lineWidth = .02;
    c.beginPath(); c.moveTo(-1.18, -.17); c.bezierCurveTo(-1.08, .0, -.68, .07, 0, .09); c.bezierCurveTo(.68, .07, 1.08, .0, 1.18, -.17); c.stroke(); c.setLineDash([]);
    // crown with the pinch in the middle
    c.beginPath(); c.moveTo(-.58, -.04); c.bezierCurveTo(-.62, -.4, -.52, -.66, -.3, -.7); c.quadraticCurveTo(-.12, -.62, 0, -.58); c.quadraticCurveTo(.12, -.62, .3, -.7);
    c.bezierCurveTo(.52, -.66, .62, -.4, .58, -.04); c.quadraticCurveTo(0, .03, -.58, -.04); c.closePath();
    fs(c, lin(c, -.6, -.7, .6, 0, '#C98A50', '#9A5C2E', '#6E3C18'), .05);
    c.strokeStyle = 'rgba(70,35,10,.6)'; c.lineWidth = .025; c.beginPath(); c.moveTo(0, -.57); c.quadraticCurveTo(.03, -.35, 0, -.22); c.stroke();
    c.fillStyle = 'rgba(255,240,210,.35)'; ell(c, -.38, -.42, .07, .2, .15); c.fill();
    // band with stars
    c.beginPath(); c.moveTo(-.59, -.08); c.quadraticCurveTo(0, -.01, .59, -.08); c.lineTo(.58, -.22); c.quadraticCurveTo(0, -.15, -.58, -.22); c.closePath(); fs(c, '#3A2012', .03);
    for (const x of [-.32, 0, .32]) { star(c, x, -.13 + Math.abs(x) * .08, .055); fs(c, '#FFFFFF', .015); }
    c.restore();
  });
  // the sheriff star (outfits_fix: instead of the fringed vest) — gold, ball tips, a bevel and a glint, swings a little on its pin
  const usStar = U((c, b, T, rot) => {
    c.save(); c.translate(-.5, .5); c.rotate(.12 * sw(T, 1.0, .5) - rot * .6); c.translate(0, .14);
    star(c, .02, .03, .2, 5, .5); c.fillStyle = 'rgba(60,30,0,.35)'; c.fill();
    star(c, 0, 0, .2, 5, .5); fs(c, lin(c, -.2, -.2, .2, .2, '#FFF1A8', '#F2C230', '#C98E1A'), .035);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; ell(c, Math.cos(a) * .2, Math.sin(a) * .2, .04, .04); fs(c, '#F6D45A', .022); }
    star(c, 0, 0, .1, 5, .5); fs(c, '#E0A82A', .02); ell(c, 0, 0, .035, .035); fs(c, '#FFF1A8', .015);
    const g = (T * .45) % 1; c.save(); star(c, 0, 0, .2, 5, .5); c.clip(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .05; c.beginPath(); c.moveTo(-.3 + .6 * g, -.25); c.lineTo(-.4 + .6 * g, .25); c.stroke(); c.restore();
    c.restore();
  });
  // the gum: every ~3.4 s a pink bubble grows for 1.0 s and pops (only while the mouth is calm)
  const usGum = U((c, b, T) => {
    if (!calmMouth(b)) return;
    const p = (T + 1.1 + (b.seed || 0) * .13) % 3.4, m = b.mouth || {}, mx = (m.x || 0) + .02, my = (m.y ?? .5) + .04;
    if (p >= 1.9 && p < 2.9) {
      const k = (p - 1.9) / 1.0, R = .05 + .3 * (1 - (1 - k) * (1 - k)), wob = 1 + .03 * Math.sin(T * 17);
      ell(c, mx + R * .15, my + R * .2, R * wob, R / wob); fs(c, rad(c, mx - R * .2, my - R * .1, R * .1, R * 1.1, '#FFC2E4', '#FF7EC0', '#E04E9A'), .035);
      ell(c, mx - R * .3 + R * .15, my - R * .3 + R * .2, R * .25, R * .13, -.6); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
    } else if (p >= 2.9 && p < 3.12) {   // pop: pink shreds flying out, a little stuck on the face
      const k = (p - 2.9) / .22;
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3, d = .1 + .28 * k; ell(c, mx + Math.cos(a) * d, my + Math.sin(a) * d * .8, .05 * (1 - k * .5), .025, a); c.fillStyle = `rgba(240,90,160,${1 - k})`; c.fill(); }
      ell(c, mx, my + .02, .12, .05); c.fillStyle = 'rgba(240,110,170,.9)'; c.fill();
    }
  });

  // ================= 2. Russia: real fur ushanka (ears swing with a lag, red star), sheepskin tulup, breath steam =================
  const ruHat = (flap, flut) => U((c, b, T, rot) => {
    for (const s of [-1, 1]) {   // ear flaps: hang with a lag behind the head's tilt, swing slowly
      const th = flap + flut * s + .16 * sw(T, 1.1, .6 + s * .4) - s * rot * .8, dx = s * Math.sin(th), dy = Math.cos(th), px = s * .78, py = -.62;
      const cx = px + dx * .3, cy = py + dy * .3, rr = Math.atan2(dy, dx) - Math.PI / 2;
      c.save(); c.translate(cx, cy); c.rotate(rr);
      c.strokeStyle = INK; c.lineWidth = .06; c.beginPath(); c.moveTo(0, .3); c.quadraticCurveTo(.03, .44, -.02 + .05 * sw(T, .8, s), .56); c.stroke();
      c.strokeStyle = '#5A3A22'; c.lineWidth = .028; c.stroke();   // the tie string
      puffs(c, [[-.1, .2], [.0, .25], [.1, .2], [-.13, .02], [.13, .02]], .1, '#93704F', '#6E4F35', 'rgba(255,240,220,.5)', T, s * 3, .045, x => x.ellipse(0, -.02, .19, .3, 0, 0, TAU), false);
      c.restore();
    }
    // the crown (leather top)
    c.beginPath(); c.moveTo(-.8, -.68); c.bezierCurveTo(-.82, -1.46, .82, -1.46, .8, -.68); c.closePath(); fs(c, lin(c, 0, -1.4, 0, -.68, '#6D4A30', '#43291A'), .045);
    c.strokeStyle = 'rgba(255,220,180,.2)'; c.lineWidth = .03; c.beginPath(); c.moveTo(0, -1.25); c.quadraticCurveTo(.03, -1.0, 0, -.8); c.stroke();
    c.fillStyle = 'rgba(255,235,210,.18)'; ell(c, -.35, -1.08, .2, .09, -.3); c.fill();
    // the front fur roll: one row of big soft puffs (a fur cloud), the cockade on it
    const rollY = x => -.86 - .1 * (1 - (x / .9) ** 2);
    puffs(c, [...curve(t => { const x = -.84 + 1.68 * t; return [x, rollY(x) - .11]; }, 9), ...curve(t => { const x = -.84 + 1.68 * t; return [x, rollY(x) + .11]; }, 9), [-.9, rollY(-.9)], [.9, rollY(.9)]], .085, '#9C7752', '#7A593C', 'rgba(255,240,220,.5)', T, 1, .045,
      x => { x.moveTo(-.9, rollY(-.9) - .12); for (let k = 0; k <= 12; k++) { const xx = -.9 + 1.8 * k / 12; x.lineTo(xx, rollY(xx) - .12); } for (let k = 12; k >= 0; k--) { const xx = -.9 + 1.8 * k / 12; x.lineTo(xx, rollY(xx) + .12); } x.closePath(); }, false);
    // the red star cockade with a gold rim
    star(c, 0, -.9, .15); fs(c, '#F2C230', .03); star(c, 0, -.9, .105); fs(c, lin(c, 0, -1.0, 0, -.8, '#FF4A42', '#B8151C'), 0);
    c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, -.03, -.95, .025, .015, -.5); c.fill();
  });
  const ruCoat = U((c, b, T) => {
    // (outfits_fix: no fur ring round the face — only a narrow band at the bottom: the tulup + its sheepskin collar)
    c.beginPath(); c.moveTo(-1.1, .78); c.quadraticCurveTo(0, .98, 1.1, .78); c.lineTo(1.1, 1.1); c.lineTo(-1.1, 1.1); c.closePath(); fs(c, lin(c, 0, .8, 0, 1, '#9C6A40', '#5A361A'), .045);
    for (const x of [-.12, .12]) { c.save(); c.translate(x, .97); c.rotate(.2); c.beginPath(); c.roundRect(-.06, -.018, .12, .036, .018); fs(c, '#E8D3A6', .015); c.restore(); }
    puffs(c, curve(t => { const x = -1 + 2 * t; return [x, .8 + .19 * (1 - x * x) - .03]; }, 10), .09, '#8E6A47', '#664A31', 'rgba(255,240,220,.45)', T, 2);   // (draft_v4: brown fur like the ushanka — white puffs read as teeth under an open mouth)
  });
  const ruSteam = U((c, b, T) => steam(c, b, T));

  // ================= 3. Netherlands: orange supporter scarf (ends flutter behind on the ride); clogs, tulips, bell in aruba.js =================
  const nlScarfBand = U(c => {
    c.beginPath(); c.moveTo(-1.08, .52); c.quadraticCurveTo(0, .8, 1.08, .52); c.lineTo(1.08, .76); c.quadraticCurveTo(0, 1.04, -1.08, .76); c.closePath();
    fs(c, lin(c, 0, .55, 0, 1, '#FF9A2E', '#FF7400', '#D95A00'), .045);
    c.strokeStyle = '#FFFFFF'; c.lineWidth = .035; for (const d of [.07, .17]) { c.beginPath(); c.moveTo(-1.08, .52 + d); c.quadraticCurveTo(0, .8 + d, 1.08, .52 + d); c.stroke(); }
    c.strokeStyle = 'rgba(120,50,0,.35)'; c.lineWidth = .015; for (let i = -9; i <= 9; i++) { const x = i * .11, y = .66 + .28 * (1 - x * x) * .5; c.beginPath(); c.moveTo(x, y - .07); c.lineTo(x + .02, y + .06); c.stroke(); }
  });
  const nlScarfEnds = U((c, b, T, rot) => {
    ell(c, -.58, .8, .13, .1, .3); fs(c, lin(c, -.7, .7, -.45, .9, '#FF9A2E', '#E06400'), .04);
    for (const [j, a0] of [[0, Math.PI * .82], [1, Math.PI * .93]]) {
      const pts = chain([-.62, .84], a0, .62, 6, T, .7, .5, j * 1.3, rot);
      for (let i = 1; i < pts.length; i++) {   // a flat strip: quads between the chain points, stripes, a white fringe at the tip
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1, w = .075;
        c.beginPath(); c.moveTo(x0 + nx / l * w, y0 + ny / l * w); c.lineTo(x1 + nx / l * w, y1 + ny / l * w); c.lineTo(x1 - nx / l * w, y1 - ny / l * w); c.lineTo(x0 - nx / l * w, y0 - ny / l * w); c.closePath();
        c.fillStyle = i === pts.length - 2 ? '#FFFFFF' : (i % 2 ? '#FF7A00' : '#F36A00'); c.fill();
      }
      c.strokeStyle = INK; c.lineWidth = .03; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
      const e = pts[pts.length - 1]; c.strokeStyle = '#FFFFFF'; c.lineWidth = .018; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(e[0] + k * .02, e[1]); c.lineTo(e[0] + k * .025 - .05, e[1] + .07 + .01 * Math.sin(T * 9 + k)); c.stroke(); }
    }
  });

  // ================= 4. Venezuela: wide straw hat, bright shades, flower lei, cocktail in the hand (map; Aruba has its own) =================
  const veHatShadow = U(c => { ell(c, 0, -.66, 1.0, .18); c.fillStyle = 'rgba(60,40,0,.25)'; c.fill(); });
  const veHat = U((c, b, T, rot) => {
    c.save(); c.translate(0, -.84); c.rotate(.06 + .03 * sw(T, 1.2, .2) - rot * .25);
    const brim = () => { c.beginPath(); c.ellipse(0, 0, 1.42, .32, 0, 0, TAU); };
    brim(); fs(c, lin(c, 0, -.3, 0, .32, '#FBE3A0', '#E7BF62', '#C99A3E'), .05);
    c.save(); brim(); c.clip(); c.strokeStyle = 'rgba(150,100,30,.45)'; c.lineWidth = .018;
    for (let i = 1; i < 6; i++) { c.beginPath(); c.ellipse(0, 0, 1.42 * i / 6 + .2, .32 * i / 6 + .04, 0, 0, TAU); c.stroke(); }
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * .6, Math.sin(a) * .13); c.lineTo(Math.cos(a) * 1.42, Math.sin(a) * .32); c.stroke(); }
    c.restore();
    c.strokeStyle = 'rgba(160,110,40,.8)'; c.lineWidth = .02; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = Math.cos(a) * 1.42, y = Math.sin(a) * .32; c.beginPath(); c.moveTo(x, y); c.lineTo(x * 1.04, y * 1.08 + .02); c.stroke(); }
    c.beginPath(); c.moveTo(-.58, -.02); c.bezierCurveTo(-.6, -.5, -.45, -.6, 0, -.6); c.bezierCurveTo(.45, -.6, .6, -.5, .58, -.02); c.quadraticCurveTo(0, .1, -.58, -.02); c.closePath();
    fs(c, lin(c, -.6, -.6, .6, 0, '#FFF0B8', '#E9C46A', '#C79A3C'), .05);
    c.save(); c.clip(); c.strokeStyle = 'rgba(150,100,30,.4)'; c.lineWidth = .018; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * .1 - .2, .1); c.lineTo(i * .1 + .2, -.62); c.stroke(); c.beginPath(); c.moveTo(i * .1 + .2, .1); c.lineTo(i * .1 - .2, -.62); c.stroke(); } c.restore();
    // band in Venezuela's colours
    for (const [y, col] of [[-.2, '#FFCC00'], [-.13, '#1F3C9E'], [-.06, '#D4202F']]) { c.beginPath(); c.moveTo(-.58, y + .035); c.quadraticCurveTo(0, y + .1, .58, y + .035); c.lineTo(.58, y - .035); c.quadraticCurveTo(0, y + .03, -.58, y - .035); c.closePath(); c.fillStyle = col; c.fill(); }
    c.strokeStyle = INK; c.lineWidth = .025; c.beginPath(); c.moveTo(-.58, -.235); c.quadraticCurveTo(0, -.17, .58, -.235); c.moveTo(-.58, -.025); c.quadraticCurveTo(0, .04, .58, -.025); c.stroke();
    c.restore();
  });
  const veShades = on => (c, r, b) => {   // bright mirrored shades: hot-pink frame, orange→violet lenses, a glint that slides
    const k = cl(on), eyY = LIFE.eyePos(r, b, 1).ey / r, y = (1 - k) * -.56 + k * eyY, sc = .78 + .22 * k;
    U((c2, bb, T) => {
      c2.save(); c2.translate(0, y); c2.scale(sc, sc);
      for (const s of [-1, 1]) {
        c2.beginPath(); c2.moveTo(s * .08, -.12); c2.quadraticCurveTo(s * .34, -.2, s * .6, -.12); c2.quadraticCurveTo(s * .63, .18, s * .36, .19); c2.quadraticCurveTo(s * .1, .18, s * .08, -.12); c2.closePath();
        fs(c2, lin(c2, 0, -.15, 0, .2, '#FFB23E', '#FF4F8B', '#7A3CC8'), .06);
        c2.strokeStyle = '#FF3FA4'; c2.lineWidth = .03; c2.stroke();
        const gx = s * .34 + .2 * Math.sin((bb.T || 0) * 1.3 + s);
        c2.save(); c2.clip(); c2.strokeStyle = 'rgba(255,255,255,.85)'; c2.lineWidth = .05; c2.beginPath(); c2.moveTo(gx - .08, -.12); c2.lineTo(gx + .04, .2); c2.stroke(); c2.restore();
      }
      c2.strokeStyle = '#FF3FA4'; c2.lineWidth = .05; c2.beginPath(); c2.moveTo(-.08, -.08); c2.quadraticCurveTo(0, -.15, .08, -.08); c2.stroke();
      c2.restore();
    })(c, r, b);
  };
  const veLei = U((c, b, T, rot) => {
    const off = .03 * sw(T, 1.1) - rot * .3, F = ['#FF4F7E', '#FFD23F', '#FFFFFF', '#FF8A3D', '#E84DD8'];
    const P = i => { const t = i / 12, x = -.86 + 1.72 * t + off * Math.sin(Math.PI * t), y = .5 + .42 * Math.sin(Math.PI * t) + .02 * Math.sin(T * 4 + i); return [x, y]; };
    for (let i = 0; i <= 12; i++) { const [x, y] = P(i), [x2, y2] = P(Math.min(12, i + .5)); ell(c, (x + x2) / 2, (y + y2) / 2 + .02, .05, .025, .8); c.fillStyle = '#2E9A48'; c.fill(); }
    for (let i = 0; i <= 12; i++) {
      const [x, y] = P(i), R = .085, a0 = T * .8 * (i % 2 ? 1 : -1) * .3 + i;
      c.fillStyle = F[i % F.length];
      for (let k = 0; k < 5; k++) { const a = a0 + k / 5 * TAU; ell(c, x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .55, R * .5, R * .32, a); c.fill(); c.lineWidth = .015; c.strokeStyle = INK; c.stroke(); }
      ell(c, x, y, R * .25, R * .25); fs(c, '#FFE14D', .012);
    }
  });
  const veCocktail = U((c, b, T) => {   // map only: hurricane glass in the right hand, sips through the straw, the level drops
    const cyc = T % 3.2, sp = Math.sin(Math.PI * cl((cyc - .6) / 1.3)), n = Math.floor(T / 3.2);
    const hx = .95 - .55 * sp, hy = .5 - .02 * sp, lvl = cl(.86 - .07 * (n % 8) - .07 * cl((cyc - .6) / 1.3));
    c.save(); c.translate(hx, hy); c.rotate(-.1 - .25 * sp);
    const glass = () => { c.beginPath(); c.moveTo(-.12, -.5); c.bezierCurveTo(-.2, -.3, -.06, -.2, -.1, -.05); c.lineTo(-.04, .02); c.lineTo(.04, .02); c.lineTo(.1, -.05); c.bezierCurveTo(.06, -.2, .2, -.3, .12, -.5); c.closePath(); };
    glass(); c.fillStyle = 'rgba(220,245,255,.45)'; c.fill();
    c.save(); glass(); c.clip(); const ly = -.03 - .45 * lvl; c.fillStyle = lin(c, 0, ly, 0, 0, '#FFB33A', '#FF5A3C'); c.fillRect(-.3, ly + .008 * Math.sin(T * 6), .6, .6); c.restore();
    glass(); c.lineWidth = .03; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-.03, .02); c.lineTo(-.03, .12); c.moveTo(-.1, .13); c.lineTo(.1, .13); c.lineWidth = .035; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, -.08, -.35, .02, .08, .2); c.fill();
    // the striped straw towards the mouth while sipping, the paper umbrella
    const sx2 = .02 - .2 * sp, sy2 = -.68 - .05 * sp; c.lineWidth = .05; c.strokeStyle = INK; c.beginPath(); c.moveTo(.03, -.2); c.lineTo(sx2, sy2); c.stroke();
    c.lineWidth = .028; c.strokeStyle = '#FF3B4E'; c.setLineDash([.04, .04]); c.stroke(); c.setLineDash([]);
    c.strokeStyle = INK; c.lineWidth = .02; c.beginPath(); c.moveTo(.06, -.3); c.lineTo(.18, -.62); c.stroke();
    c.beginPath(); c.moveTo(.18, -.62); c.lineTo(.02, -.62 + .05 * sw(T, .9)); c.lineTo(.34, -.62 - .05 * sw(T, .9)); c.closePath(); fs(c, '#4FC3F7', .02);
    c.restore();
    hand(c, hx + .02, hy + .02, .16, -.3);
  });

  // ================= 5. France: beret with a tail, marinière, brush moustache, baguette under the arm, neck scarf =================
  const frStripes = U(c => {
    c.save(); c.beginPath(); c.moveTo(-1.1, .5); c.quadraticCurveTo(0, .74, 1.1, .5); c.lineTo(1.1, 1.1); c.lineTo(-1.1, 1.1); c.closePath(); c.clip();
    c.fillStyle = '#F7F7F2'; c.fillRect(-1.1, .4, 2.2, .8);
    c.strokeStyle = '#1E3A8A'; c.lineWidth = .055; for (let i = 0; i < 6; i++) { const d = .1 + i * .11; c.beginPath(); c.moveTo(-1.1, .5 + d); c.quadraticCurveTo(0, .74 + d, 1.1, .5 + d); c.stroke(); }
    c.restore();
    c.lineWidth = .04; c.strokeStyle = INK; c.beginPath(); c.moveTo(-1.1, .5); c.quadraticCurveTo(0, .74, 1.1, .5); c.stroke();
  });
  const frScarf = U((c, b, T, rot) => {
    for (const [j, a0] of [[0, Math.PI * .62], [1, Math.PI * .45]]) strokeChain(c, chain([.48, .7], a0, .34, 4, T, .8, .45, j * 1.1, rot), .075, j ? '#C8102E' : '#E2353B');
    ell(c, .48, .69, .09, .07); fs(c, '#E2353B', .035);
    c.fillStyle = '#FFFFFF'; for (const [x, y] of [[.45, .67], [.51, .71]]) { ell(c, x, y, .015, .015); c.fill(); }
  });
  const frBeret = U((c, b, T, rot) => {
    c.save(); c.rotate(-.2 - rot * .2);
    ell(c, .06, -.88, .84, .32, -.05); fs(c, lin(c, 0, -1.2, 0, -.6, '#3B3766', '#1D1A3A'), .05);
    ell(c, -.22, -1.0, .34, .08, -.1); c.fillStyle = 'rgba(255,255,255,.17)'; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .02; c.beginPath(); c.ellipse(.06, -.86, .74, .25, -.05, .2, 2.9); c.stroke();
    const a = -.4 + .5 * sw(T, .8, .3) - rot * .8, tx = .08, ty = -1.17;   // the little tail on top wags
    c.beginPath(); c.moveTo(tx - .03, ty + .02); c.quadraticCurveTo(tx + Math.cos(a - 1.2) * .1, ty - .1, tx + Math.sin(a) * .16, ty - .16); c.lineWidth = .07; c.strokeStyle = INK; c.stroke(); c.lineWidth = .035; c.strokeStyle = '#1D1A3A'; c.stroke();
    c.restore();
  });
  const frMoustache = U((c, b, T) => {
    const e = emo(b), wig = e ? .12 * Math.sin(T * 2 * Math.PI * 7) : .04 * Math.max(0, Math.sin(T * 2 * Math.PI / 2.3)) * Math.sin(T * 40), y = (b.mouth ? (b.mouth.y ?? .5) : .5) - .16;
    c.save(); c.translate((b.mouth && b.mouth.x) || 0, y);
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1); c.rotate(wig * (e ? 1 : .5) + (e ? .12 : 0));
      c.beginPath(); c.moveTo(.01, -.035); c.quadraticCurveTo(.14, -.06, .2, -.02); c.quadraticCurveTo(.22, .04, .16, .05); c.quadraticCurveTo(.08, .03, .01, .04); c.closePath();
      fs(c, lin(c, 0, -.06, 0, .05, '#4A3022', '#22140C'), .025);
      c.strokeStyle = 'rgba(120,85,60,.7)'; c.lineWidth = .012; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(.03 + i * .035, -.03); c.lineTo(.035 + i * .035, .035); c.stroke(); }
      c.restore();
    }
    c.restore();
  });
  const frBaguette = U((c, b, T) => {   // pressed under the right arm, the mitt holds its end
    const bob = .015 * sw(T, 1.0);
    c.save(); c.scale(1 / 1, 1); c.restore();
    c.save(); c.translate(.86, .38 + bob); c.rotate(-.62); const L = 1.25, w = L * .14;
    ell(c, 0, 0, L / 2, w); fs(c, lin(c, 0, -w, 0, w, '#F2C46B', '#D99A3E', '#A8682A'), .04);
    c.strokeStyle = 'rgba(255,240,200,.9)'; c.lineWidth = .03; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * L * .17 - L * .05, -w * .35); c.lineTo(i * L * .17 + L * .05, w * .05); c.stroke(); }
    c.restore();
    hand(c, 1.0, .58 + bob, .16, -.2);
  });

  // ================= 6. Canada: buffalo-check lumberjack jacket, tuque with a springy pompom, a fishing rod (map) =================
  const caJacket = U(c => {
    coatPath(c, .56, -.05, .4); c.save(); c.clip();
    c.fillStyle = '#C8202A'; c.fillRect(-1.1, -.2, 2.2, 1.4);
    c.fillStyle = 'rgba(20,10,20,.55)'; for (let i = -6; i < 6; i++) c.fillRect(i * .2, -.2, .1, 1.4);
    for (let j = 0; j < 7; j++) c.fillRect(-1.1, -.15 + j * .2, 2.2, .1);
    c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = .01; for (let i = -22; i < 22; i++) { c.beginPath(); c.moveTo(i * .05, -.2); c.lineTo(i * .05 + .3, 1.2); c.stroke(); }
    c.restore(); coatPath(c, .56, -.05, .4); c.lineWidth = .045; c.strokeStyle = INK; c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .72, .56); c.quadraticCurveTo(s * .4, .62, s * .1, .76); c.lineTo(s * .3, .6); c.closePath(); fs(c, '#9E1A22', .03); }
    for (const y of [.88, 1.0]) { ell(c, 0, y, .035, .035); fs(c, '#2A1A12', .015); }
  });
  const caTuque = U((c, b, T, rot) => {
    c.beginPath(); c.moveTo(-.8, -.64); c.bezierCurveTo(-.85, -1.4, .85, -1.4, .8, -.64); c.closePath(); fs(c, lin(c, -.8, -1.3, .8, -.6, '#E8343C', '#B81822'), .045);
    c.save(); c.clip(); c.strokeStyle = 'rgba(90,0,10,.35)'; c.lineWidth = .02; for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(i * .1, -.6); c.quadraticCurveTo(i * .07, -1.0, i * .03, -1.36); c.stroke(); }
    c.fillStyle = '#FFFFFF'; for (const y of [-1.02, -1.12]) c.fillRect(-1, y, 2, .04); c.restore();
    // the ribbed cuff (white with a red maple-leaf stripe)
    c.beginPath(); c.moveTo(-.92, -.56); c.quadraticCurveTo(0, -.46, .92, -.56); c.lineTo(.88, -.82); c.quadraticCurveTo(0, -.73, -.88, -.82); c.closePath(); fs(c, '#F6F2EA', .045);
    c.strokeStyle = 'rgba(150,140,130,.5)'; c.lineWidth = .018; for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(i * .072, -.5 - .05 * (1 - (i / 12) ** 2)); c.lineTo(i * .07, -.77 - .04 * (1 - (i / 12) ** 2)); c.stroke(); }
    star(c, 0, -.65, .08, 5, .5); fs(c, '#D52B1E', .015);
    // the pompom on a spring: lags and bounces
    const px = .07 * sw(T, .8, .7) - rot * .5, py = -1.42 - .05 * Math.abs(sw(T, .8, .7));
    c.strokeStyle = INK; c.lineWidth = .03; c.beginPath(); c.moveTo(0, -1.28); c.quadraticCurveTo(px * .4, -1.36, px, py + .12); c.stroke();
    const tuft = curve(t => [px + Math.cos(t * TAU) * .13, py + Math.sin(t * TAU) * .13], 12);
    void tuft; puffs(c, curve(t => [px + Math.cos(t * TAU) * .085, py + Math.sin(t * TAU) * .085], 6).slice(0, 5).concat([[px, py]]), .095, '#FFFFFF', '#D3DAE8', 'rgba(255,255,255,1)', T, 4, .035);
  });
  const caRod = U((c, b, T) => {   // map: the rod rests in the left hand, the line hangs from the tip and trembles
    const bend = .03 * sw(T, 1.1), base = [-.92, .52], tip = [-1.75, -1.0 + bend];
    c.lineWidth = .085; c.strokeStyle = INK; c.beginPath(); c.moveTo(base[0], base[1]); c.quadraticCurveTo(-1.2, -.6, tip[0], tip[1]); c.stroke();
    c.lineWidth = .045; c.strokeStyle = '#B06A2E'; c.stroke();
    ell(c, -1.0, .32, .07, .07); fs(c, '#9AA3B0', .03);
    const jx = .012 * Math.sin(T * 31) + .03 * sw(T, 1.3), end = [tip[0] + jx, tip[1] + 1.25];
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = .018; c.beginPath(); c.moveTo(tip[0], tip[1]); c.quadraticCurveTo(tip[0] + jx * 2, tip[1] + .6, end[0], end[1]); c.stroke();
    c.beginPath(); c.arc(end[0], end[1] + .05, .06, Math.PI, 0); c.closePath(); fs(c, '#E2353B', .02); c.beginPath(); c.arc(end[0], end[1] + .05, .06, 0, Math.PI); c.closePath(); fs(c, '#FFFFFF', .02);
    hand(c, base[0], base[1], .17, -.5);
  });

  // ================= 7. Norway: Viking helmet with fur + rivets (horns stay), knitted sweater, braided moustache, poles (map) =================
  const noSweater = U(c => {
    c.save(); c.beginPath(); c.moveTo(-1.1, .6); c.quadraticCurveTo(0, .78, 1.1, .6); c.lineTo(1.1, 1.1); c.lineTo(-1.1, 1.1); c.closePath(); c.clip();   // outfits_fix: a narrow band (≤ 20 % of the height)
    c.fillStyle = '#1E3363'; c.fillRect(-1.1, .3, 2.2, .9);
    const yA = x => .74 + .08 * (1 - x * x);   // pattern rows follow the body's curve
    c.fillStyle = '#C8202E'; c.beginPath(); for (let x = -1.1; x <= 1.1; x += .05) c.lineTo(x, yA(x) - .04); for (let x = 1.1; x >= -1.1; x -= .05) c.lineTo(x, yA(x) + .05); c.fill();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = .022; c.beginPath(); for (let i = 0; i <= 44; i++) { const x = -1.1 + i * .05; c.lineTo(x, yA(x) + (i % 2 ? -.03 : .03)); } c.stroke();
    for (let i = -4; i <= 4; i++) {   // snowflake stars (8 points)
      const x = i * .24, y = yA(x) + .13; c.strokeStyle = '#FFFFFF'; c.lineWidth = .02;
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; c.beginPath(); c.moveTo(x - Math.cos(a) * .055, y - Math.sin(a) * .055); c.lineTo(x + Math.cos(a) * .055, y + Math.sin(a) * .055); c.stroke(); }
      c.fillStyle = '#FFFFFF'; ell(c, x, y, .02, .02); c.fill();
    }
    c.fillStyle = '#FFFFFF'; for (let i = -10; i <= 10; i++) { const x = i * .1 + .05; ell(c, x, yA(x) + .24, .018, .018); c.fill(); }
    c.restore();
    // ribbed collar line
    c.beginPath(); c.moveTo(-1.1, .6); c.quadraticCurveTo(0, .78, 1.1, .6); c.lineTo(1.1, .66); c.quadraticCurveTo(0, .84, -1.1, .66); c.closePath(); fs(c, '#F4F1EA', .035);
  });
  const noHelmet = U((c, b, T) => { c.save(); c.translate(0, -.09);   // outfits_fix: sits higher (more flag)
    for (const s of [-1, 1]) {   // horns: ivory with gold rings and a light edge
      c.beginPath(); c.moveTo(s * .6, -.78); c.quadraticCurveTo(s * 1.15, -.95, s * 1.12, -1.45); c.quadraticCurveTo(s * .95, -1.05, s * .5, -.98); c.closePath();
      fs(c, lin(c, s * .5, -.8, s * 1.12, -1.45, '#E8D8B0', '#FFF6DE', '#D9C08A'), .045);
      for (const k of [.25, .5]) { const x = s * (.6 + .45 * k), y = -.85 - .25 * k; c.strokeStyle = '#C9962E'; c.lineWidth = .05; c.beginPath(); c.moveTo(x - s * .04, y + .1); c.lineTo(x + s * .1, y - .03); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .025; c.beginPath(); c.moveTo(s * .7, -.92); c.quadraticCurveTo(s * 1.02, -1.02, s * 1.05, -1.32); c.stroke();
    }
    c.beginPath(); c.moveTo(-.8, -.62); c.bezierCurveTo(-.82, -1.34, .82, -1.34, .8, -.62); c.closePath(); fs(c, lin(c, -.7, -1.3, .7, -.6, '#E3E7EE', '#A2A9B8', '#6C7384'), .045);
    c.fillStyle = 'rgba(255,255,255,.45)'; ell(c, -.34, -1.0, .1, .2, .5); c.fill();
    c.beginPath(); c.moveTo(-.06, -1.17); c.lineTo(.06, -1.17); c.lineTo(.06, -.68); c.lineTo(-.06, -.68); c.closePath(); fs(c, '#B08A3E', .03);
    for (let i = 0; i < 4; i++) { ell(c, 0, -1.1 + i * .12, .022, .022); fs(c, '#F2D27A', .012); }
    // the rivet band + fur trim
    c.beginPath(); c.moveTo(-.86, -.6); c.quadraticCurveTo(0, -.78, .86, -.6); c.lineTo(.84, -.5); c.quadraticCurveTo(0, -.68, -.84, -.5); c.closePath(); fs(c, '#B08A3E', .035);
    for (let i = -6; i <= 6; i++) { const x = i * .13, y = -.6 - .09 * (1 - (x / .86) ** 2); ell(c, x, y + .045, .022, .022); fs(c, '#F6DE8E', .01); }
    const fur = curve(t => { const x = -.9 + 1.8 * t; return [x, -.5 - .1 * (1 - (x / .9) ** 2) + .03]; }, 14);
    puffs(c, [...fur.filter((_, j) => j % 2 === 0).map(([x, y]) => [x, y - .05]), ...fur.filter((_, j) => j % 2 === 1).map(([x, y]) => [x, y + .05])], .07, '#9A7452', '#76563A', 'rgba(255,238,215,.5)', T, 9, .04,
      x => { x.moveTo(fur[0][0], fur[0][1] - .06); for (const [xx, yy] of fur) x.lineTo(xx, yy - .06); for (let k = fur.length - 1; k >= 0; k--) x.lineTo(fur[k][0], fur[k][1] + .06); x.closePath(); }, false);
    c.restore();
  });
// outfits_fix: a light straw-ginger BEARD from the bottom of the ball (soft cartoon puffs) with two braids that swing
  // with a lag (red ties) — instead of the braided moustache under the mouth
  const noBeard = U((c, b, T, rot) => {
    for (const s of [-1, 1]) {
      const pts = chain([s * .16, .95], Math.PI / 2 + s * .08, .42, 5, T, 1.05, .35, s * .6, rot);
      for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], a = Math.atan2(y1 - y0, x1 - x0), w = .085 * (1 - i * .08);
        ell(c, (x0 + x1) / 2, (y0 + y1) / 2, .07, w, a + (i % 2 ? .45 : -.45)); fs(c, lin(c, x0, y0 - w, x0, y0 + w, '#F8D27A', '#D99A36'), .025);
        c.fillStyle = 'rgba(255,250,220,.55)'; ell(c, (x0 + x1) / 2 - .015, (y0 + y1) / 2 - .02, .03, .015, a); c.fill(); }
      const e = pts[pts.length - 1]; ell(c, e[0], e[1] - .02, .045, .03); fs(c, '#C8202E', .02);
      for (let k = -1; k <= 1; k++) { c.strokeStyle = INK; c.lineWidth = .045; c.beginPath(); c.moveTo(e[0] + k * .025, e[1]); c.lineTo(e[0] + k * .035, e[1] + .07); c.stroke(); c.strokeStyle = '#E9B04A'; c.lineWidth = .025; c.stroke(); }
    }
    puffs(c, curve(t => { const a = Math.PI * (.1 + .8 * t); return [Math.cos(a) * .32, .77 + Math.sin(a) * .18]; }, 6), .08, '#F4C764', '#D8A040', 'rgba(255,250,220,.7)', T, 13, .045,
      x => { x.moveTo(-.36, .68); x.quadraticCurveTo(0, .75, .36, .68); x.quadraticCurveTo(.32, .93, 0, 1.03); x.quadraticCurveTo(-.32, .93, -.36, .68); x.closePath(); }, false);
    c.strokeStyle = 'rgba(150,90,20,.75)'; c.lineWidth = .025; for (const k of [-1, 0, 1]) { const w = .02 * Math.sin(T * 3 + k); c.beginPath(); c.moveTo(k * .2, .72); c.quadraticCurveTo(k * .22 + .06 + w, .8, k * .17, .86); c.quadraticCurveTo(k * .13 - .05 + w, .92, k * .1, .96); c.stroke(); }
  });  const noPoles = U((c, b, T) => {   // map: ski poles in both hands
    for (const s of [-1, 1]) {
      const hx = s * .92, hy = .42 + .02 * sw(T, 1.2, s), gx = s * 1.12 + .03 * sw(T, 1.2, s + 1), gy = 1.12;
      c.lineWidth = .06; c.strokeStyle = INK; c.beginPath(); c.moveTo(hx, hy - .1); c.lineTo(gx, gy); c.stroke(); c.lineWidth = .03; c.strokeStyle = '#C9CED8'; c.stroke();
      ell(c, gx, gy - .04, .08, .03); fs(c, '#2A2B36', .015);
      hand(c, hx, hy, .15, s * .3);
    }
  });

  // ================= 8. Australia: Akubra with dangling corks, Hawaiian shirt, flip-flops; icicles + snow in Antarctica =================
  const auShirt = U(c => {
    const band = () => { c.beginPath(); c.moveTo(-1.1, .6); c.quadraticCurveTo(-.5, .76, -.14, .72); c.lineTo(0, .86); c.lineTo(.14, .72); c.quadraticCurveTo(.5, .76, 1.1, .6); c.lineTo(1.1, 1.1); c.lineTo(-1.1, 1.1); c.closePath(); };   // outfits_fix: narrow band
    band(); c.save(); c.clip();
    c.fillStyle = '#1FA9B8'; c.fillRect(-1.1, -.2, 2.2, 1.4);
    const fl = (x, y, R, col) => { c.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + x; ell(c, x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .55, R * .55, R * .38, a); c.fill(); } ell(c, x, y, R * .2, R * .2); c.fillStyle = '#FFE14D'; c.fill(); };
    for (const [x, y, a] of [[-.7, .78, .5], [.75, .8, -.4], [-.3, .95, .2], [.42, .93, 1]]) { c.fillStyle = '#2E8B3E'; ell(c, x + .1, y + .1, .16, .06, a); c.fill(); ell(c, x - .1, y + .08, .14, .05, -a); c.fill(); }
    for (const [x, y, R, col] of [[-.6, .78, .13, '#FF4F7E'], [.6, .8, .13, '#FFD23F'], [-.3, .92, .12, '#FFFFFF'], [.3, .9, .13, '#FF7A3D'], [-.88, .74, .1, '#FFD23F'], [.9, .72, .1, '#FF4F7E'], [0, 1.0, .1, '#FFFFFF']]) fl(x, y, R, col);
    c.restore(); band(); c.lineWidth = .045; c.strokeStyle = INK; c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .5, .7); c.quadraticCurveTo(s * .3, .74, s * .14, .72); c.lineTo(s * .02, .84); c.lineTo(s * .3, .82); c.closePath(); fs(c, '#F6F2EA', .03); }
    for (const y of [.93, 1.02]) { ell(c, 0, y, .03, .03); fs(c, '#F6F2EA', .012); }
  });
  const auHat = (ice, snow) => U((c, b, T, rot) => {
    c.save(); c.translate(0, -.93); c.rotate(-.05 + .02 * sw(T, 1.0) - rot * .2);
    // brim (a little down-turned at the front), crown with the pinch, leather band
    c.beginPath(); c.moveTo(-1.3, -.06); c.bezierCurveTo(-1.2, .2, -.6, .22, 0, .2); c.bezierCurveTo(.6, .22, 1.2, .2, 1.3, -.06); c.bezierCurveTo(1.1, -.14, .7, -.12, 0, -.1); c.bezierCurveTo(-.7, -.12, -1.1, -.14, -1.3, -.06); c.closePath();
    fs(c, lin(c, 0, -.14, 0, .22, '#9C6A3A', '#6E4524'), .05);
    c.beginPath(); c.moveTo(-.6, -.06); c.bezierCurveTo(-.64, -.5, -.5, -.66, -.22, -.66); c.lineTo(-.05, -.56); c.lineTo(.05, -.56); c.lineTo(.22, -.66); c.bezierCurveTo(.5, -.66, .64, -.5, .6, -.06); c.quadraticCurveTo(0, .02, -.6, -.06); c.closePath();
    fs(c, lin(c, -.6, -.66, .6, 0, '#B07E4A', '#865A30', '#5E3C1E'), .05);
    c.fillStyle = 'rgba(255,235,200,.25)'; ell(c, -.38, -.36, .07, .18, .15); c.fill();
    c.beginPath(); c.moveTo(-.61, -.1); c.quadraticCurveTo(0, -.02, .61, -.1); c.lineTo(.6, -.22); c.quadraticCurveTo(0, -.14, -.6, -.22); c.closePath(); fs(c, '#3E2414', .03);
    if (snow > 0) { const h = .22 * snow; c.beginPath(); c.moveTo(-.6, -.5); c.quadraticCurveTo(-.5, -.66 - h, -.1, -.68 - h); c.quadraticCurveTo(.4, -.7 - h, .6, -.48); c.quadraticCurveTo(.2, -.58, -.6, -.5); c.closePath(); fs(c, '#FFFFFF', .025);
      c.beginPath(); c.moveTo(-1.2, -.1); c.quadraticCurveTo(-.9, -.2 - h * .4, -.65, -.12); c.closePath(); fs(c, '#FFFFFF', .02); }
    // corks on strings round the brim: pendulums with a lag (and a shiver when the ball trembles)
    const shiver = (b.dx || 0) / Math.max(1, b.r) * 6;
    for (let i = 0; i < 7; i++) {
      const x = -1.1 + i * (2.2 / 6), y = .14 - .14 * Math.abs(x / 1.3) ** 2, L = .17 + .05 * (i % 2);
      const a = Math.PI / 2 + .35 * sw(T, .85 + .05 * (i % 3), i * .6) - rot * 1.0 + shiver * (i % 2 ? 1 : -1) * .3;
      const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
      c.strokeStyle = '#3E2414'; c.lineWidth = .014; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke();
      c.save(); c.translate(ex, ey); c.rotate(a - Math.PI / 2); c.beginPath(); c.roundRect(-.035, 0, .07, .11, .02); fs(c, lin(c, -.035, 0, .035, 0, '#E9C48A', '#C99A5A'), .016);
      ell(c, 0, .11, .035, .012); c.fillStyle = '#A9783E'; c.fill(); c.restore();
    }
    if (ice > 0) for (let i = 0; i < 9; i++) {   // icicles hanging from the brim
      const x = -1.15 + i * .29, y = .15 - .14 * Math.abs(x / 1.3) ** 2, L = (.1 + .1 * rnd(i + 3)) * ice;
      c.beginPath(); c.moveTo(x - .035, y - .01); c.lineTo(x + .035, y - .01); c.lineTo(x + .005, y + L); c.closePath(); fs(c, lin(c, 0, y, 0, y + L, '#F2FBFF', '#9FD8FF'), .012);
    }
    c.restore();
  });
  const auFlipFlops = (c, r, b) => {   // ground (screen space)
    c.save(); c.lineWidth = .03 * r; c.strokeStyle = INK;
    for (const k of [-1, 1]) { c.fillStyle = '#2FB36B'; c.beginPath(); c.ellipse(b.x + k * .35 * r, b.y + .03 * r, .2 * r, .07 * r, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#FFE14D'; c.beginPath(); c.ellipse(b.x + k * .35 * r, b.y + .03 * r, .06 * r, .025 * r, 0, 0, 7); c.fill(); }
    c.restore();
  };
  // the joey (screen space, map plan of pair 4): hops beside Australia, ~0.6 s a hop, squash on landing, tail balancing
  function joey(c, x, y, s, T) {
    const p = (T % .62) / .62, h = p < .62 ? Math.sin(Math.PI * p / .62) : 0, sq = p >= .62 && p < .8 ? Math.sin(Math.PI * (p - .62) / .18) : 0;
    c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 0, 2, 26 * (1 - .3 * h), 6 * (1 - .3 * h)); c.fillStyle = `rgba(5,15,45,${.3 * (1 - .4 * h)})`; c.fill();
    c.translate(0, -h * 34); c.scale(1 + .12 * sq - .05 * h, 1 - .14 * sq + .08 * h); c.rotate(-.15 * h);
    c.lineJoin = 'round'; c.lineWidth = 2.6; c.strokeStyle = INK;
    c.beginPath(); c.moveTo(-8, -6); c.quadraticCurveTo(-30, -2 + 6 * Math.sin(T * 9), -38, 4); c.quadraticCurveTo(-26, -8, -6, -14); c.closePath(); c.fillStyle = '#B5652F'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-12, -2); c.bezierCurveTo(-18, -26, -6, -48, 8, -50); c.bezierCurveTo(16, -36, 16, -14, 10, -2); c.closePath(); c.fillStyle = lin(c, -14, 0, 16, 0, '#E8A266', '#C8743C', '#9A5228'); c.fill(); c.stroke();
    ell(c, 2, -24, 6, 13, .1); c.fillStyle = '#F6CFA0'; c.fill();
    c.beginPath(); c.moveTo(-14, -2); c.lineTo(14, -2); c.lineTo(20, 2); c.lineTo(-16, 2); c.closePath(); c.fillStyle = '#9A5228'; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(10, -54, 10, 8, .3, 0, 7); c.fillStyle = '#D88448'; c.fill(); c.stroke();
    for (const [ex, ey, a] of [[3, -62, -.3], [11, -64, .2]]) { c.beginPath(); c.ellipse(ex, ey - 6, 3, 8, a + .15 * Math.sin(T * 6), 0, 7); c.fillStyle = '#C8743C'; c.fill(); c.stroke(); }
    ell(c, 15, -55, 2.4, 2.6); c.fillStyle = '#141A30'; c.fill(); ell(c, 15.6, -56, .8, .8); c.fillStyle = '#fff'; c.fill();
    ell(c, 20, -51, 2.2, 1.6); c.fillStyle = '#2A1A12'; c.fill();
    c.restore();
  }

  // ================= dressing =================
  const OLD = new Set(['glasses', 'ushanka', 'beret', 'underArm', 'scarf', 'icicles', 'horned', 'shorts', 'snowCap']);
  function dress(b) {
    if (window.OUTFITS_OFF || !b || !b.id || b._dressed) return b;
    const id = b.id, sc = window.OUTFIT_SCENE || 'map', old = {}, keep = [];
    if (!['US', 'RU', 'NL', 'VE', 'FR', 'CA', 'NO', 'AU'].includes(id)) return b;
    for (const p of b.props || []) { if (p.tag && OLD.has(p.tag)) old[p.tag] = p.args || []; else keep.push(p); }
    const o = { ...b, _dressed: 1 }, wear = [...(b.wear || [])], pre = [], post = [], ground = [...(b.ground || [])];
    const story = sc === 'ANTARCTICA' && old.scarf ? [LIFE.scarf(...old.scarf)] : [];   // the scarf the story throws across stays
    const cold = sc === 'DIOMEDE' || sc === 'ANTARCTICA';
    if (id === 'US') {
      wear.push(usHatShadow); post.push(usStar);
      if (old.glasses) post.push(LIFE.glasses(...old.glasses)); else post.push(LIFE.glasses(0));
      post.push(usHat, usGum);
    } else if (id === 'RU') {
      wear.push(ruCoat); const [fl = .3, fu = 0] = old.ushanka || [];
      post.push(ruHat(fl, fu)); if (cold || sc === 'map') post.push(ruSteam);
    } else if (id === 'NL') {
      wear.push(nlScarfBand); pre.push(nlScarfEnds);
    } else if (id === 'VE') {
      wear.push(veHatShadow); post.push(veLei, veShades(old.glasses ? old.glasses[0] : 1), veHat);
      if (sc === 'map') { post.push(veCocktail); const cyc = (b.T || 0) % 3.2; if (cyc > .9 && cyc < 1.7) o.mouth = { kind: 'O', k: .3, y: .5, x: .12 }; }
    } else if (id === 'FR') {
      wear.push(frStripes); post.push(frMoustache, frScarf, frBeret, frBaguette);
    } else if (id === 'CA') {
      wear.push(caJacket); post.push(caTuque); if (sc === 'map') post.push(caRod);
    } else if (id === 'NO') {
      wear.push(noSweater); post.push(noBeard, noHelmet, ...story); if (sc === 'map') post.push(noPoles); if (cold) post.push(ruSteam);
    } else if (id === 'AU') {
      wear.push(auShirt);
      const ice = old.icicles ? old.icicles[0] : 0, snow = old.snowCap ? old.snowCap[0] : 0;
      post.push(auHat(ice, snow), ...story); if (cold) post.push(ruSteam);
      if (sc === 'map') ground.push(auFlipFlops);
    }
    o.wear = wear; o.props = [...pre, ...keep, ...post]; o.ground = ground;
    return o;
  }
  // ================= THE DANUBE TEN (danube_1, 21.12) — reusable items, each its own function, ball-local (radius 1), they turn / squash
  // with the body (FUF.ball layers). Body clothes go to b.inside (clipped by the ball: vests / coats cut by vest() — panels, V opening, armholes, trim, volume),
  // hats to b.over, things behind the ball (coat tails) to b.under. b.T = time (s); b.rot = the ball's tilt (secondary motion lags behind it);
  // b.twirl = 0…1 (the waltz: coat tails fly out). OUTFIT.kit(id) → { under, inside, over } for DE AT SK HU HR RS RO BG MD UA.
  const band = (c, y0, bow = .1) => { c.beginPath(); c.moveTo(-1.2, y0 + bow); c.quadraticCurveTo(0, y0 - bow * .6, 1.2, y0 + bow); c.lineTo(1.2, 1.3); c.lineTo(-1.2, 1.3); c.closePath(); };
  const vNeck = (c, y0, w, d) => { c.beginPath(); c.moveTo(-w, y0 - .05); c.lineTo(0, y0 + d); c.lineTo(w, y0 - .05); c.closePath(); };
  const cloth = (c, base, dark, light) => { c.fillStyle = lin(c, -1, .5, 1, 1.1, light, base, dark); c.fill(); };
  const seam = (c, y0, bow = .1) => { c.beginPath(); c.moveTo(-1.2, y0 + bow); c.quadraticCurveTo(0, y0 - bow * .6, 1.2, y0 + bow); c.lineWidth = .045; c.strokeStyle = INK; c.stroke(); };
  const flower = (c, x, y, R, petal, mid, n = 5, a0 = 0) => { c.fillStyle = petal; for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU; ell(c, x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .55, R * .5, R * .32, a); c.fill(); }
    c.lineWidth = R * .14; c.strokeStyle = 'rgba(28,33,64,.55)'; for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU; ell(c, x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .55, R * .5, R * .32, a); c.stroke(); }
    ell(c, x, y, R * .28, R * .28); c.fillStyle = mid; c.fill(); };
  const leaf = (c, x, y, L, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .5, -L * .35, L, 0); c.quadraticCurveTo(L * .5, L * .35, 0, 0); c.fillStyle = col; c.fill(); c.lineWidth = L * .08; c.strokeStyle = 'rgba(28,33,64,.5)'; c.stroke(); c.restore(); };
  const xStitch = (c, x, y, s, col) => { c.strokeStyle = col; c.lineWidth = s * .35; c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); };
  const button = (c, x, y, R, col = '#E8C04A') => { ell(c, x, y, R, R); c.fillStyle = rad(c, x - R * .3, y - R * .3, R * .1, R, col, '#8A6A10'); c.fill(); c.lineWidth = R * .25; c.strokeStyle = INK; c.stroke(); ell(c, x - R * .3, y - R * .35, R * .3, R * .18); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); };
  const hatTilt = (c, b, T, k = 1) => { c.rotate((-(b.rot || 0) * .35 + .03 * sw(T, 1.3)) * k); };   // the hat lags behind the body's tilt
  // ---- the cut of a vest / coat ON A SPHERE (owner 21.12: a silhouette, not a flag-like band at the bottom): two front panels with a V opening
  // (the shirt shows in it), armholes rising to the ball's sides, a trim along the edges, shade toward the rim + a highlight (volume), folds, buttons.
  // g = { x, y: the neck corners (±x, y); bx: the opening at the bottom; sy: the armhole height at the rim } — the mouth sits at y ≈ .45, the neck below it
  const NK = { x: .24, y: .53, bx: .05, sy: -.08 };
  const panel = (c, k, g = NK) => { c.beginPath(); c.moveTo(k * g.x, g.y); c.bezierCurveTo(k * (g.x + .22), g.y - .03, k * .8, g.sy + .3, k * 1.12, g.sy); c.lineTo(k * 1.2, 1.3); c.lineTo(k * g.bx, 1.3); c.quadraticCurveTo(k * (g.bx + .03), .9, k * g.x, g.y); c.closePath(); };
  const opening = (c, g = NK) => { c.beginPath(); c.moveTo(-g.x - .05, g.y - .06); c.lineTo(g.x + .05, g.y - .06); c.lineTo(g.bx + .06, 1.3); c.lineTo(-g.bx - .06, 1.3); c.closePath(); };
  const edgeX = (g, y) => g.x + (g.bx - g.x) * cl((y - g.y) / (1.3 - g.y));
  function sphereShade(c, path) {
    c.save(); path(); c.clip();
    c.fillStyle = rad(c, -.2, .05, .3, 1.12, 'rgba(0,0,0,0)', 'rgba(0,0,0,.1)', 'rgba(0,0,12,.55)'); c.fillRect(-1.3, -.3, 2.6, 1.7);
    c.fillStyle = 'rgba(255,255,255,.2)'; ell(c, -.52, .5, .3, .09, -.55); c.fill(); ell(c, .42, .56, .16, .05, .55); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill();
    c.restore(); }
  function folds(c, k, col) { c.strokeStyle = col || 'rgba(0,0,0,.35)'; c.lineWidth = .028;
    for (const [x0, y0, x1, y1] of [[.42, .76, .34, 1.08], [.66, .6, .6, 1.0], [.86, .4, .84, .7]]) { c.beginPath(); c.moveTo(k * x0, y0); c.quadraticCurveTo(k * (x0 + .06), (y0 + y1) / 2, k * x1, y1); c.stroke(); } }
  function vest(c, T, o) {
    const g = o.g || NK;
    opening(c, g); c.fillStyle = lin(c, 0, g.y, 0, 1.15, o.shirt || '#FFFFFF', o.shirtD || '#D8D4CC'); c.fill();
    if (o.inShirt) { c.save(); opening(c, g); c.clip(); o.inShirt(c, g); c.restore(); }
    for (const k of [-1, 1]) {
      c.save(); panel(c, k, g); c.clip(); o.fill(c, k, g); c.restore();
      sphereShade(c, () => panel(c, k, g));
      c.save(); panel(c, k, g); c.clip(); folds(c, k, o.fold); if (o.over) o.over(c, k, g); c.restore();
      panel(c, k, g); c.lineWidth = .12; c.strokeStyle = INK; c.stroke(); c.lineWidth = .07; c.strokeStyle = o.trim || '#E8C04A'; c.stroke();
      if (o.trimDots) { c.save(); panel(c, k, g); c.lineWidth = .025; c.strokeStyle = o.trimDots; c.setLineDash([.035, .035]); c.stroke(); c.restore(); }
      c.save(); panel(c, k, g); c.clip(); c.lineWidth = .05; c.strokeStyle = 'rgba(0,0,0,.35)'; c.translate(k * .03, .03); panel(c, k, g); c.stroke(); c.restore(); }   // the panel's own thickness
    if (o.collar !== false) for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, g.y + .03); c.lineTo(k * (g.x + .04), g.y - .08); c.quadraticCurveTo(k * (g.x + .02), g.y + .06, k * (g.x - .07), g.y + .12); c.closePath(); fs(c, lin(c, 0, g.y - .1, 0, g.y + .12, o.shirt || '#FFFFFF', o.shirtD || '#D8D4CC'), .035); }
    if (o.buttons) for (const k of o.buttons.sides || [-1, 1]) for (const y of o.buttons.y) button(c, k * (edgeX(g, y) + (o.buttons.dx || .1)), y, o.buttons.R || .04, o.buttons.col);
    if (o.after) o.after(c, g);
  }

  // ---- Germany: the Bavarian hat (green felt, twisted cord, the Gamsbart brush + a feather)
  const deHat = U((c, b, T) => {
    c.save(); hatTilt(c, b, T); c.translate(0, -.06);
    ell(c, .03, -.73, .74, .15); c.fillStyle = 'rgba(10,25,5,.3)'; c.fill();
    // feather behind the crown (sways)
    c.save(); c.translate(.34, -.98); c.rotate(-.55 + .12 * sw(T, .9, .4) - (b.rot || 0) * .6);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.22, -.36, .1, -.78); c.quadraticCurveTo(-.04, -.4, 0, 0); c.fillStyle = lin(c, 0, 0, 0, -.8, '#5B4630', '#9C7A4E', '#E9DFC8'); c.fill(); c.lineWidth = .03; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(40,25,10,.6)'; c.lineWidth = .012; for (let i = 1; i < 7; i++) { const y = -i * .1; c.beginPath(); c.moveTo(.06, y); c.lineTo(.15, y - .06); c.moveTo(.06, y); c.lineTo(-.01, y - .05); c.stroke(); }
    c.restore();
    // brim
    ell(c, 0, -.8, .78, .17); fs(c, lin(c, -.8, -.9, .8, -.7, '#5C8A43', '#3E6A2C', '#24431A'), .05);
    // crown with the centre dent
    c.beginPath(); c.moveTo(-.5, -.84); c.bezierCurveTo(-.52, -1.12, -.46, -1.36, -.3, -1.38); c.quadraticCurveTo(-.12, -1.4, 0, -1.3); c.quadraticCurveTo(.12, -1.4, .3, -1.38); c.bezierCurveTo(.46, -1.36, .52, -1.12, .5, -.84); c.quadraticCurveTo(0, -.76, -.5, -.84); c.closePath();
    fs(c, lin(c, -.5, -1.3, .5, -.85, '#6E9C50', '#45722F', '#28471B'), .05);
    c.strokeStyle = 'rgba(20,40,10,.55)'; c.lineWidth = .03; c.beginPath(); c.moveTo(0, -1.3); c.quadraticCurveTo(-.02, -1.15, .02, -1.02); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .012; for (let i = 0; i < 9; i++) { const x = -.42 + i * .1; c.beginPath(); c.moveTo(x, -.9); c.lineTo(x + .03, -1.28); c.stroke(); }   // felt nap
    ell(c, -.28, -1.2, .1, .05, -.6); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
    // twisted cord (white + green) with the knot
    c.beginPath(); c.moveTo(-.5, -.9); c.quadraticCurveTo(0, -.82, .5, -.9); c.lineWidth = .1; c.strokeStyle = INK; c.stroke(); c.lineWidth = .07; c.strokeStyle = '#F3EFE2'; c.stroke();
    c.strokeStyle = '#2E5A22'; c.lineWidth = .025; for (let i = 0; i < 12; i++) { const x = -.46 + i * .083, y = -.9 + .08 * (1 - (x / .5) ** 2) * .9; c.beginPath(); c.moveTo(x - .025, y - .03); c.lineTo(x + .025, y + .03); c.stroke(); }
    ell(c, -.38, -.88, .06, .05); fs(c, '#F3EFE2', .03);
    // the Gamsbart: a silver holder + a brush of dark hair with pale tips (sways)
    c.save(); c.translate(.38, -.95); c.rotate(.35 + .14 * sw(T, .75, 1.1) - (b.rot || 0) * .8);
    for (let i = 0; i < 16; i++) { const a = -PI / 2 + (i / 15 - .5) * 1.1, L = .34 + .08 * rnd(i), wv = .03 * sw(T, .5 + .1 * (i % 3), i);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * L * .5 + wv, Math.sin(a) * L * .5, Math.cos(a) * L + wv * 2, Math.sin(a) * L); c.lineWidth = .05; c.strokeStyle = INK; c.stroke(); c.lineWidth = .032; c.strokeStyle = lin(c, 0, 0, 0, -.4, '#2A1E14', '#5A4632', '#E8DCC0'); c.stroke(); }
    c.beginPath(); c.moveTo(-.07, .02); c.lineTo(.07, .02); c.lineTo(.04, -.07); c.lineTo(-.04, -.07); c.closePath(); fs(c, lin(c, -.07, 0, .07, 0, '#F4F6FA', '#9AA2B0'), .025);
    c.restore(); c.restore();
  });
  // ---- Austria: the tailcoat (black, satin lapels, the white shirt front, studs), the bow tie, the tails behind
  const atTails = U((c, b, T) => {
    const tw = b.twirl || 0, s = sw(T, .9) * .06;
    for (const k of [-1, 1]) { const fly = tw * (.55 + .25 * Math.sin(T * 6 + k)), tipx = k * (.62 + .55 * fly), tipy = 1.2 - .45 * fly + s;
      c.beginPath(); c.moveTo(k * .3, .7); c.quadraticCurveTo(k * .7, .9, tipx, tipy); c.lineTo(tipx - k * .22, tipy + .06); c.quadraticCurveTo(k * .4, 1.0, k * .1, .85); c.closePath(); fs(c, lin(c, 0, .7, 0, 1.3, '#2A2A34', '#0E0E14'), .05); }
  });
  const atCoat = U((c, b, T) => {
    const g = { x: .26, y: .53, bx: .1, sy: -.1 };
    vest(c, T, { g, trim: '#2C2C38', fold: 'rgba(255,255,255,.14)', shirt: '#FFFFFF', shirtD: '#D4DAE4',
      inShirt: (c2, g2) => { c2.strokeStyle = 'rgba(28,33,64,.3)'; c2.lineWidth = .02; for (const x of [-.09, -.03, .03, .09]) { c2.beginPath(); c2.moveTo(x * 1.3, g2.y); c2.lineTo(x * .7, 1.3); c2.stroke(); }   // the pleated shirt front
        for (const y of [.78, .92, 1.06]) { ell(c2, 0, y, .032, .032); c2.fillStyle = '#F4F6FA'; c2.fill(); c2.lineWidth = .02; c2.strokeStyle = INK; c2.stroke(); } },
      fill: (c2, k) => { c2.fillStyle = lin(c2, k * .2, .3, k * 1, 1.1, '#3A3A48', '#17171F', '#050508'); c2.fillRect(-1.3, -.2, 2.6, 1.6); },
      after: (c2, g2) => { for (const k of [-1, 1]) {   // the satin lapels (a notch at the top), the pocket square
        c2.beginPath(); c2.moveTo(k * g2.x, g2.y); c2.quadraticCurveTo(k * .46, g2.y - .1, k * .66, g2.y - .17); c2.lineTo(k * .6, g2.y - .01); c2.lineTo(k * .72, g2.y + .04); c2.quadraticCurveTo(k * .44, .82, k * (edgeX(g2, 1.0) + .04), 1.0); c2.lineTo(k * edgeX(g2, 1.0), 1.0); c2.closePath();
        fs(c2, lin(c2, k * .3, g2.y - .1, k * .5, 1, '#5A5A6C', '#24242E', '#0C0C12'), .045);
        c2.strokeStyle = 'rgba(255,255,255,.45)'; c2.lineWidth = .025; c2.beginPath(); c2.moveTo(k * (g2.x + .06), g2.y + .04); c2.quadraticCurveTo(k * .4, .76, k * (edgeX(g2, .95) + .08), .95); c2.stroke(); }
        c2.save(); c2.translate(-.6, .86); c2.rotate(-.2); c2.beginPath(); c2.moveTo(-.09, .02); c2.lineTo(-.03, -.1); c2.lineTo(.02, -.03); c2.lineTo(.08, -.11); c2.lineTo(.12, .02); c2.closePath(); fs(c2, '#FFFFFF', .03); c2.restore();
        for (const y of [.9, 1.06]) button(c2, .02 + edgeX(g2, y) + .14, y, .04, '#2A2A34'); } });
  });
  const atBow = U((c, b, T) => {
    c.save(); c.translate(0, .62); c.scale(1.25, 1.25); c.rotate(.04 * sw(T, 1.1)); const fl = .04 * sw(T, .45);
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * .04, 0); c.quadraticCurveTo(k * .12, -.12 - fl, k * .2, -.09); c.quadraticCurveTo(k * .24, 0, k * .2, .09); c.quadraticCurveTo(k * .12, .12 + fl, k * .04, 0); c.closePath(); fs(c, lin(c, 0, -.1, 0, .1, '#3A3A48', '#0A0A10'), .035);
      ell(c, k * .14, -.05, .04, .015, k * .4); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); }
    c.beginPath(); c.roundRect(-.045, -.05, .09, .1, .03); fs(c, '#22222C', .03); c.restore();
  });
  // ---- Slovakia: the shepherd's hat (black felt, wide flat brim, the embroidered ribbon, a small feather) — also held in the hand (skHatAt)
  function skHatUnit(c, T, rot) {
    ell(c, 0, -.8, .98, .2); fs(c, lin(c, -1, -.9, 1, -.7, '#3A3A44', '#1A1A20', '#08080C'), .05);
    ell(c, -.4, -.86, .3, .05, -.1); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill();
    c.beginPath(); c.moveTo(-.46, -.84); c.bezierCurveTo(-.48, -1.06, -.36, -1.18, 0, -1.18); c.bezierCurveTo(.36, -1.18, .48, -1.06, .46, -.84); c.quadraticCurveTo(0, -.77, -.46, -.84); c.closePath();
    fs(c, lin(c, -.46, -1.15, .46, -.85, '#3C3C46', '#1C1C24', '#0A0A10'), .05);
    ell(c, -.2, -1.08, .14, .04, -.2); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill();
    c.save(); c.beginPath(); c.moveTo(-.47, -.95); c.quadraticCurveTo(0, -.86, .47, -.95); c.lineTo(.47, -.86); c.quadraticCurveTo(0, -.77, -.47, -.86); c.closePath(); fs(c, '#C8202E', .03); c.clip();
    for (let i = 0; i < 8; i++) { const x = -.42 + i * .12, y = -.885 + .06 * (1 - (x / .47) ** 2); flower(c, x, y, .035, i % 2 ? '#FFFFFF' : '#FFD23F', '#2E7A22', 4, T * 0); } c.restore();
    c.save(); c.translate(-.36, -.93); c.rotate(-.9 + .15 * Math.sin(TAU * T / .8) - rot * .6); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.12, -.22, .02, -.46); c.quadraticCurveTo(-.06, -.22, 0, 0); fs(c, lin(c, 0, 0, 0, -.46, '#FFFFFF', '#C8202E'), .025); c.restore();
  }
  const skHat = U((c, b, T) => { c.save(); hatTilt(c, b, T); c.translate(0, -.04); ell(c, .03, -.74, .85, .14); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill(); skHatUnit(c, T, b.rot || 0); c.restore(); });
  const skHatAt = (cc, x, y, s, ang, T) => { cc.save(); cc.translate(x, y); cc.rotate(ang); cc.scale(s, s); cc.translate(0, .95); cc.lineCap = 'round'; cc.lineJoin = 'round'; skHatUnit(cc, T, 0); cc.restore(); };
  // ---- Hungary: the black embroidered vest (red-green-white flowers, gold buttons) over the white shirt
  const huVest = U((c, b, T) => {
    vest(c, T, { trim: '#D62030', trimDots: '#FFFFFF', fold: 'rgba(255,255,255,.12)', buttons: { y: [.68, .84, 1.0], R: .045, dx: .11 },
      fill: (c2, k) => { c2.fillStyle = lin(c2, k * .2, .3, k * 1, 1.1, '#3A3A46', '#1A1A22', '#060608'); c2.fillRect(-1.3, -.2, 2.6, 1.6); },
      over: (c2, k) => { const fx = k * .6, fy = .7;   // the Kalocsa flowers: big, bright, on each panel
        leaf(c2, fx - k * .2, fy + .1, .2, k > 0 ? 2.5 : .65, '#2E8A3A'); leaf(c2, fx + k * .04, fy - .2, .18, k > 0 ? -1.9 : -1.25, '#2E8A3A'); leaf(c2, fx + k * .2, fy + .16, .16, k > 0 ? .7 : 2.45, '#3FA34B');
        flower(c2, fx, fy, .22, '#D62030', '#FFD23F', 6, T * .3 * k); flower(c2, k * .88, .36, .13, '#FFFFFF', '#D62030', 5); flower(c2, k * .44, 1.08, .12, '#FFD23F', '#D62030', 5); flower(c2, k * .86, 1.0, .1, '#3E7BD6', '#FFFFFF', 5); } });
  });
  // ---- Croatia: the red-white checkerboard vest (šahovnica), the row of gold coins, the white shirt
  const hrVest = U((c, b, T) => {
    vest(c, T, { trim: '#171796', trimDots: '#FFFFFF', buttons: { y: [.68, .84, 1.0], R: .052, dx: .12, col: '#F2C94C' },   // the gold coin buttons
      fill: (c2, k) => { const sq = .17; for (let i = -9; i < 9; i++) for (let j = -2; j < 9; j++) {   // the šahovnica, the squares bend with the sphere
          const x = i * sq, y = j * sq * (1 - .12 * Math.abs(x)) + .04 * x * x; c2.fillStyle = (i + j) % 2 ? '#FFFFFF' : '#E3141E'; c2.fillRect(x, y, sq + .006, sq * (1 - .12 * Math.abs(x)) + .006); } } });
  });
  // ---- Serbia: the šajkača (grey-olive cap, the boat shape with the dip in the middle, the tricolour cockade)
  const rsCap = U((c, b, T) => {
    c.save(); hatTilt(c, b, T); c.translate(0, -.04);
    ell(c, .02, -.74, .66, .12); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
    c.beginPath(); c.moveTo(-.62, -.8); c.bezierCurveTo(-.66, -1.02, -.5, -1.2, -.26, -1.16); c.quadraticCurveTo(-.08, -1.0, 0, -1.0); c.quadraticCurveTo(.08, -1.0, .26, -1.16); c.bezierCurveTo(.5, -1.2, .66, -1.02, .62, -.8); c.quadraticCurveTo(0, -.7, -.62, -.8); c.closePath();
    fs(c, lin(c, -.6, -1.15, .6, -.8, '#8A8A66', '#6B6B4C', '#46462F'), .05);
    c.strokeStyle = 'rgba(30,30,15,.55)'; c.lineWidth = .025; c.beginPath(); c.moveTo(-.26, -1.14); c.quadraticCurveTo(-.08, -.98, 0, -.97); c.quadraticCurveTo(.08, -.98, .26, -1.14); c.stroke();   // the fold
    c.beginPath(); c.moveTo(-.6, -.86); c.quadraticCurveTo(0, -.76, .6, -.86); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .012; for (let i = 0; i < 8; i++) { const x = -.5 + i * .14; c.beginPath(); c.moveTo(x, -.86); c.lineTo(x + .02, -1.05); c.stroke(); }
    ell(c, -.36, -1.06, .12, .04, -.5); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill();
    // cockade
    c.save(); c.translate(0, -.88); const sh = .02 * sw(T, 1.6); ell(c, 0, 0, .13, .1); fs(c, '#C8C8D0', .03); ell(c, 0, 0, .1, .075); c.fillStyle = '#C6363C'; c.fill(); ell(c, 0, 0, .065, .05); c.fillStyle = '#0C4076'; c.fill(); ell(c, 0, 0, .03, .024); c.fillStyle = '#FFFFFF'; c.fill();
    ell(c, -.04 + sh, -.04, .03, .012, -.4); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); c.restore();
    c.restore();
  });
  // ---- Romania: the white embroidered shirt (ie) + the black vest with coloured stitching
  const roShirt = U((c, b, T) => {   // the ie (white shirt, big cross-stitch columns) under the black sheepskin vest (white fur trim, flowers)
    const g = { x: .34, y: .53, bx: .24, sy: -.06 };
    vest(c, T, { g, trim: '#F4F2EA', fold: 'rgba(255,255,255,.12)',
      inShirt: (c2, g2) => { for (let j = 0; j < 9; j++) { const y = g2.y + .08 + j * .085; xStitch(c2, 0, y, .034, j % 2 ? '#1A1A22' : '#C8202E'); for (const k of [-1, 1]) xStitch(c2, k * .17, y + .04, .024, '#C8202E'); }
        c2.strokeStyle = 'rgba(120,110,90,.35)'; c2.lineWidth = .02; for (const k of [-1, 1]) { c2.beginPath(); c2.moveTo(k * .09, g2.y); c2.lineTo(k * .1, 1.3); c2.stroke(); } },
      fill: (c2, k) => { c2.fillStyle = lin(c2, k * .3, .3, k * 1, 1.1, '#3A3A40', '#1C1C22', '#08080C'); c2.fillRect(-1.3, -.2, 2.6, 1.6); },
      over: (c2, k, g2) => { flower(c2, k * .64, .7, .17, '#C8202E', '#FFD23F', 6, T * .25 * k); flower(c2, k * .88, .38, .11, '#2E8A3A', '#FFFFFF', 5); flower(c2, k * .58, 1.08, .1, '#3E7BD6', '#FFD23F', 5);
        leaf(c2, k * .78, .92, .16, k > 0 ? .8 : 2.35, '#2E8A3A'); leaf(c2, k * .5, .66, .14, k > 0 ? -2.3 : -.85, '#2E8A3A'); },
      after: (c2, g2) => { for (const k of [-1, 1]) { c2.save(); panel(c2, k, g2); c2.clip(); c2.lineWidth = .14; c2.strokeStyle = '#F4F2EA'; c2.setLineDash([.03, .025]); c2.lineDashOffset = T * .02; panel(c2, k, g2); c2.stroke(); c2.restore(); } } });   // fur tufts
  });
  // ---- Bulgaria: the red embroidered vest (gold + black ornament), the white shirt with red stitching
  const bgVest = U((c, b, T) => {   // the red elek with gold braid spirals along the edge, black-gold diamonds, the white shirt with red stitching
    vest(c, T, { trim: '#F2C94C', trimDots: '#1A1A22', fold: 'rgba(60,0,0,.4)',
      inShirt: (c2, g2) => { for (let j = 0; j < 8; j++) xStitch(c2, 0, g2.y + .1 + j * .09, .03, '#C8202E'); },
      fill: (c2, k) => { c2.fillStyle = lin(c2, k * .2, .3, k * 1, 1.1, '#F04A50', '#C8161E', '#5E080C'); c2.fillRect(-1.3, -.2, 2.6, 1.6); },
      over: (c2, k, g2) => { c2.strokeStyle = '#F2C94C'; c2.lineWidth = .035;
        for (let i = 0; i < 4; i++) { const y = .64 + i * .15, x = k * (edgeX(g2, y) + .2); c2.beginPath(); for (let a = 0; a < 4.5 * PI; a += .3) { const q = .012 * a; c2.lineTo(x + k * q * Math.cos(a), y + q * Math.sin(a)); } c2.stroke(); }   // braid spirals
        for (let i = 0; i < 3; i++) { const x = k * (.6 + .14 * i), y = .52 + .16 * i; c2.save(); c2.translate(x, y); c2.rotate(PI / 4); c2.beginPath(); c2.rect(-.07, -.07, .14, .14); fs(c2, '#1A1A22', .025); c2.beginPath(); c2.rect(-.035, -.035, .07, .07); c2.fillStyle = '#F2C94C'; c2.fill(); c2.restore(); } } });
  });
  // ---- Moldova: the kushma (a tall black lambskin hat, big soft fur puffs)
  const mdKushma = U((c, b, T) => {
    // a tall black karakul (lambskin) hat: a slightly tapered drum, flat-domed top, dense tight curls all over, light catching the curls on the left
    c.save(); hatTilt(c, b, T, .7); c.translate(0, -.02);
    ell(c, .02, -.72, .66, .13); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
    const body = () => { c.beginPath(); c.moveTo(-.6, -.8); c.bezierCurveTo(-.64, -1.0, -.58, -1.32, -.52, -1.48); c.quadraticCurveTo(0, -1.6, .52, -1.48); c.bezierCurveTo(.58, -1.32, .64, -1.0, .6, -.8); c.quadraticCurveTo(0, -.7, -.6, -.8); c.closePath(); };
    // the curly silhouette: a scalloped outline (small bumps) drawn as a thick stroke of little arcs
    body(); c.lineWidth = .1; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    body(); c.fillStyle = lin(c, -.6, -1.5, .6, -.8, '#4A4A56', '#22222A', '#0B0B10'); c.fill();
    c.save(); body(); c.clip();
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const x = -.62 + i * .155 + (j % 2) * .077, y = -.78 - j * .095, k = rnd(i * 7 + j * 13), w = .045 + .015 * k, a = T * .8 + k * 6;
      const lit = (x < 0 ? .55 : .3) - j * .02; c.strokeStyle = `rgba(170,170,190,${lit})`; c.lineWidth = .022; c.beginPath(); c.arc(x + .01 * Math.sin(a), y, w, Math.PI * (.9 + .3 * k), Math.PI * (2.2 + .3 * k)); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = .018; c.beginPath(); c.arc(x + .02, y + .02, w * .8, Math.PI * .1, Math.PI * .8); c.stroke(); }
    c.fillStyle = lin(c, 0, -1.55, 0, -1.3, 'rgba(255,255,255,.18)', 'rgba(255,255,255,0)'); c.fillRect(-.7, -1.6, 1.4, .3);   // the top catches light
    c.fillStyle = lin(c, -.6, 0, .6, 0, 'rgba(255,255,255,.12)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.35)'); c.fillRect(-.7, -1.6, 1.4, .9);
    c.restore();
    // bumps on the outline = the curls seen from the side
    c.fillStyle = '#1A1A22'; c.strokeStyle = INK; c.lineWidth = .03;
    for (let i = 0; i < 7; i++) { const u = i / 6, y = -.86 - u * .58; for (const s of [-1, 1]) { const x = s * (.6 + .02 * Math.sin(u * 6) - .06 * u); ell(c, x, y, .05, .05); c.fill(); c.stroke(); } }
    for (let i = 0; i < 7; i++) { const x = -.45 + i * .15, y = -1.52 + .04 * Math.abs(x); ell(c, x, y, .055, .045); c.fill(); c.stroke(); }
    c.restore();
  });  // ---- Ukraine: the vyshyvanka (white linen, red-black ornament on the chest and the collar, the red tassel tie)
  const uaShirt = U((c, b, T) => {   // the vyshyvanka: white linen to the shoulders, a slit at the neck, big red-black embroidered chest columns + the shoulder band
    const g = { x: .1, y: .55, bx: .02, sy: -.06 };
    const diamond = (c2, x, y, s, col) => { c2.beginPath(); c2.moveTo(x, y - s); c2.lineTo(x + s, y); c2.lineTo(x, y + s); c2.lineTo(x - s, y); c2.closePath(); c2.fillStyle = col; c2.fill(); };
    vest(c, T, { g, trim: '#C8202E', trimDots: '#1A1A22', collar: false, fold: 'rgba(120,110,90,.35)', shirt: '#F4F2EC',
      fill: (c2, k) => { c2.fillStyle = lin(c2, k * .2, .3, k * 1, 1.1, '#FFFFFF', '#F4F2EC', '#BEBBB2'); c2.fillRect(-1.3, -.2, 2.6, 1.6);
        c2.strokeStyle = 'rgba(150,140,120,.3)'; c2.lineWidth = .012; for (let i = 0; i < 14; i++) { c2.beginPath(); c2.moveTo(k * (.1 + i * .08), .3); c2.lineTo(k * (.1 + i * .08), 1.3); c2.stroke(); } },   // linen weave
      over: (c2, k, g2) => { for (let j = 0; j < 6; j++) { const y = .68 + j * .11, x = k * (edgeX(g2, y) + .2); diamond(c2, x, y, .075, j % 2 ? '#1A1A22' : '#C8202E'); diamond(c2, x, y, .03, '#FFFFFF');   // the chest columns
          for (const s of [-1, 1]) xStitch(c2, x + s * .13, y, .025, '#C8202E'); }
        for (let i = 0; i < 7; i++) { const u = i / 6, x = k * (.22 + .78 * u), y = g2.y - .05 - .55 * u * u + .06; diamond(c2, x, y + .09, .045, i % 2 ? '#1A1A22' : '#C8202E'); } } });   // the shoulder band
  });
  const uaTie = U((c, b, T) => {
    c.save(); c.translate(0, .63); const sw1 = .1 * sw(T, .8) - (b.rot || 0) * .5;
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k * .05, .12, k * .04 + sw1 * .5, .24); c.lineWidth = .05; c.strokeStyle = INK; c.stroke(); c.lineWidth = .03; c.strokeStyle = '#D21E2A'; c.stroke();
      ell(c, k * .04 + sw1 * .5, .27, .035, .05); fs(c, '#D21E2A', .025); }
    ell(c, 0, 0, .045, .035); fs(c, '#D21E2A', .025); c.restore();
  });
  const KITS = {
    DE: { under: [], inside: [], over: [deHat] }, AT: { under: [atTails], inside: [atCoat], over: [atBow] }, SK: { under: [], inside: [], over: [skHat] },
    HU: { under: [], inside: [huVest], over: [] }, HR: { under: [], inside: [hrVest], over: [] }, RS: { under: [], inside: [], over: [rsCap] },
    RO: { under: [], inside: [roShirt], over: [] }, BG: { under: [], inside: [bgVest], over: [] }, MD: { under: [], inside: [], over: [mdKushma] },
    UA: { under: [], inside: [uaShirt], over: [uaTie] } };
  const kit = id => { const k = KITS[id] || { under: [], inside: [], over: [] }; return { under: k.under.slice(), inside: k.inside.slice(), over: k.over.slice() }; };
  const lib = { deHat, atTails, atCoat, atBow, skHat, skHatAt, huVest, hrVest, rsCap, roShirt, bgVest, mdKushma, uaShirt, uaTie };
  // the old distances_2 dressing hooks into LIFE only where LIFE is loaded (danube_1 21.12: the library is also loaded by FUF/FSPR pages)
  if (window.LIFE && LIFE.ball) { const orig = LIFE.ball; LIFE.ball = (c, b) => orig(c, dress(b)); }
  return { dress, joey, kit, lib };
})();
