// d2/ggez_scenes.js — gg_ez_india_1 «GG EZ! India's GDP» (STORYBOARD_gg_ez_india_1.md). 9:16, world 1080×1920 at z 1.
// Underdog India climbs the GDP ranking (1997 #16 → 2010 #9 → 2017 #6 → 2022 #5 → 2025 #4, crown) — then «IMF 2026: recalculating…» #4 → #5 → #6,
// the UK and Japan ride back over her, «GG?», she shrinks and drops out of the frame → loop into little India 1997.
// From the reference (notes/refs/gg_ez_uk_ref.mp4) only the devices: diagonal two-country background, lightning on the beat, popping words,
// rank over the ball, era caption on top. Drawing, story, layout are ours. No sound (owner adds «Eu Sento Gabu!» from 0:11 in the app).
// All lightnings / word pops / rank clicks / cuts sit on beats of tasks/gg_ez_india_music/beats.json (B[] below).
// Mouths — every ball its OWN set (stop-list p.10): IN pressP/smileT/hmP + yellT (EZ!, SPEECH) + ohP (≤0.45 s);
// GB smugP/wavyP + laughP (LOL / GG?, SPEECH) + gaspP (≤0.45 s); JP flatP/tightT + wheeP (laugh / GG?, SPEECH) + roarT (HOW?!, SPEECH);
// FR chewT/sideTongueP/puffP.
window.GGE = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU, star } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, exp = Math.exp;
  // beat grid (beats.json beat_grid_s): B[k]
  const B = [0.116, 0.58, 1.045, 1.509, 1.974, 2.438, 2.902, 3.367, 3.808, 4.272, 4.737, 5.201, 5.666, 6.13, 6.571, 7.036, 7.5, 7.964, 8.429, 8.893,
    9.358, 9.822, 10.286, 10.751, 11.215, 11.68, 12.144, 12.608, 13.05, 13.491, 13.955, 14.42, 14.884, 15.348, 15.813, 16.277, 16.742, 17.206, 17.67];
  const END = B[38];
  // shots (cuts on beats): S1 hook 1997 · S2 2010 · S3 2017 FR · S4 2022 GB · S5a 2025 JP digits · S5b crown · S5c royal pose · S6a IMF · S6b GG? + drop
  const SB = [0, B[4], B[8], B[12], B[17], B[22], B[27], B[31], B[35], END];
  const SH = ['S1', 'S2', 'S3', 'S4', 'S5a', 'S5b', 'S5c', 'S6a', 'S6b'];
  const shotAt = T => { for (let i = 0; i < SH.length; i++) if (T < SB[i + 1]) return i; return SH.length - 1; };
  const ERA = ['1997', '2010', '2017', '2022', '2025', '2025', '2025', '2026', '2026'];
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const sm = (T, a, b) => ease.io(seg(T, a, b));
  const pulse = (u, a = .05, d = .15) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.6 + s % .8); return u < .08 ? 1 : 0; };
  const breathe = (T, s = 0) => .02 * sin(T * 2.8 + s);
  const GL = FUF.glove;
  const hand = (sd, hx, hy, a, kind, o = {}) => (c, r) => GL(c, sd * .84 * r, (o.ay ?? .2) * r, hx * r, hy * r, .3 * r * (o.k || 1), a, kind, o);
  const K = (T, keys) => { if (T <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b, e = 'io'] = keys[i], s = seg(T, t0, t1), u = e === 'lin' ? s : ease[e](s);
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); }
    return keys[keys.length - 1][1]; };

  // ================= flags (ball coords: the ball is the circle 0,0 r; draw a rect around it) =================
  const SAF = '#FF9933', IGR = '#138808', NAVY = '#06038D';
  function inFlag(c, r) {
    c.fillStyle = SAF; c.fillRect(-1.6 * r, -r, 3.2 * r, .7 * r);
    c.fillStyle = '#FFFFFF'; c.fillRect(-1.6 * r, -.3 * r, 3.2 * r, .62 * r);
    c.fillStyle = IGR; c.fillRect(-1.6 * r, .32 * r, 3.2 * r, .68 * r);
    // Ashoka Chakra (owner 10.12): big — Ø ≈ the white band — centred in it, BEHIND the eyes (the face draws over the flag), clearly visible between them
    const cx = 0, cy = .01 * r, R = .3 * r; c.strokeStyle = NAVY; c.lineWidth = .045 * r; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    c.lineWidth = .016 * r; for (let i = 0; i < 24; i++) { const a = i * TAU / 24; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + cos(a) * R, cy + sin(a) * R); c.stroke(); }
    c.fillStyle = NAVY; for (let i = 0; i < 24; i++) { const a = (i + .5) * TAU / 24; c.beginPath(); c.arc(cx + cos(a) * R * .93, cy + sin(a) * R * .93, .016 * r, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(cx, cy, .06 * r, 0, TAU); c.fill();
  }
  function gbFlag(c, r) {
    const w = 2.4 * r, h = 1.6 * r, x = -w / 2, y = -h / 2 - .02 * r, S = 2.2 * r;   // oversized jack: the cross centred on the face
    c.fillStyle = '#012169'; c.fillRect(-1.3 * r, -1.3 * r, 2.6 * r, 2.6 * r);
    c.save(); c.lineCap = 'butt';
    for (const [a, b] of [[[-S, -S], [S, S]], [[S, -S], [-S, S]]]) { c.strokeStyle = '#FFFFFF'; c.lineWidth = .36 * r; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
    // red diagonals, offset (counterchanged) like the real flag
    c.strokeStyle = '#C8102E'; c.lineWidth = .12 * r;
    for (const [a, b, ox, oy] of [[[-S, -S], [0, 0], -.06, .06], [[0, 0], [S, S], .06, -.06], [[S, -S], [0, 0], .06, .06], [[0, 0], [-S, S], -.06, -.06]]) {
      c.beginPath(); c.moveTo(a[0] + ox * r, a[1] + oy * r); c.lineTo(b[0] + ox * r, b[1] + oy * r); c.stroke(); }
    c.fillStyle = '#FFFFFF'; c.fillRect(-1.3 * r, -.3 * r, 2.6 * r, .6 * r); c.fillRect(-.3 * r, -1.3 * r, .6 * r, 2.6 * r);
    c.fillStyle = '#C8102E'; c.fillRect(-1.3 * r, -.18 * r, 2.6 * r, .36 * r); c.fillRect(-.18 * r, -1.3 * r, .36 * r, 2.6 * r);
    c.restore();
  }
  function jpFlag(c, r) { c.fillStyle = '#FFFFFF'; c.fillRect(-1.3 * r, -1.3 * r, 2.6 * r, 2.6 * r); c.fillStyle = '#BC002D'; c.beginPath(); c.arc(0, .02 * r, .6 * r, 0, TAU); c.fill(); }
  function frFlag(c, r) { const w = 2.7 * r; c.fillStyle = '#0055A4'; c.fillRect(-w / 2, -r, w / 3, 2 * r); c.fillStyle = '#FFFFFF'; c.fillRect(-w / 6, -r, w / 3, 2 * r); c.fillStyle = '#EF4135'; c.fillRect(w / 6, -r, w / 3, 2 * r); }

  // ================= outfits =================
  const clipBall = (c, r, f) => { c.save(); c.beginPath(); c.arc(0, 0, r * 1.002, 0, TAU); c.clip(); f(); c.restore(); };
  // INDIA: 1997 a plain worn cloth wrap with a patch
  function inWrap(c, r, b) { const t = b.t || 0;
    clipBall(c, r, () => { c.fillStyle = '#E9DFC8'; c.beginPath(); c.moveTo(-r, .7 * r); c.quadraticCurveTo(0, .6 * r + .02 * r * sin(t * 3), r, .72 * r); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(120,100,70,.45)'; c.lineWidth = .014 * r; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-.8 * r + i * .3 * r, .7 * r); c.lineTo(-.7 * r + i * .3 * r, r); c.stroke(); }
      // the patch: a darker square with stitches
      c.save(); c.translate(.42 * r, .82 * r); c.rotate(-.12); c.fillStyle = '#B08A55'; c.fillRect(-.12 * r, -.09 * r, .24 * r, .18 * r); c.strokeStyle = INK; c.lineWidth = .012 * r; c.strokeRect(-.12 * r, -.09 * r, .24 * r, .18 * r);
      c.strokeStyle = '#FFF4D8'; c.lineWidth = .012 * r; for (let i = 0; i < 5; i++) { const x = -.1 * r + i * .05 * r; c.beginPath(); c.moveTo(x, -.11 * r); c.lineTo(x + .02 * r, -.07 * r); c.stroke(); c.beginPath(); c.moveTo(x, .07 * r); c.lineTo(x + .02 * r, .11 * r); c.stroke(); } c.restore(); });
    c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.71 * r, .7 * r); c.quadraticCurveTo(0, .6 * r + .02 * r * sin(t * 3), .69 * r, .72 * r); c.stroke(); }
  // INDIA: 2010 a cream kurta collar with gold embroidery and a button placket
  function inKurta(c, r) {
    clipBall(c, r, () => { c.fillStyle = '#F4E6C4'; c.fillRect(-r, .7 * r, 2 * r, .3 * r);
      c.fillStyle = '#D9A520'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(-.9 * r + i * .14 * r, .74 * r, .022 * r, 0, TAU); c.fill(); } });
    c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.71 * r, .7 * r); c.lineTo(.71 * r, .7 * r); c.stroke();
    c.fillStyle = '#F4E6C4'; c.fillRect(-.06 * r, .7 * r, .12 * r, .26 * r); c.lineWidth = .02 * r; c.strokeRect(-.06 * r, .7 * r, .12 * r, .26 * r);
    c.fillStyle = '#D9A520'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, .76 * r + i * .07 * r, .022 * r, 0, TAU); c.fill(); c.stroke(); } }
  // INDIA: 2017–2022 a Nehru-collar jacket (deep teal brocade) over the kurta
  function inJacket(c, r) {
    clipBall(c, r, () => { c.fillStyle = '#0E5A5A'; c.fillRect(-r, .68 * r, 2 * r, .32 * r);
      c.fillStyle = 'rgba(255,215,120,.35)'; for (let i = 0; i < 18; i++) { const x = -.95 * r + i * .11 * r; c.beginPath(); c.moveTo(x, .78 * r); c.lineTo(x + .03 * r, .74 * r); c.lineTo(x + .06 * r, .78 * r); c.lineTo(x + .03 * r, .82 * r); c.closePath(); c.fill(); } });
    c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.73 * r, .68 * r); c.lineTo(.73 * r, .68 * r); c.stroke();
    c.fillStyle = '#F4E6C4'; c.beginPath(); c.moveTo(-.12 * r, .68 * r); c.lineTo(0, .8 * r); c.lineTo(.12 * r, .68 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#F2C230'; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(0, .86 * r + i * .08 * r, .026 * r, 0, TAU); c.fill(); c.lineWidth = .015 * r; c.stroke(); } }
  // INDIA: 2025 golden sherwani collar with jewels + a pearl mala
  function inRoyal(c, r, b) { const t = b.t || 0;
    clipBall(c, r, () => { const g = c.createLinearGradient(0, .66 * r, 0, r); g.addColorStop(0, '#FFE07A'); g.addColorStop(1, '#C98A12'); c.fillStyle = g; c.fillRect(-r, .66 * r, 2 * r, .34 * r);
      c.fillStyle = '#B3122E'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-.8 * r + i * .2 * r, .8 * r, .03 * r, 0, TAU); c.fill(); } });
    c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.75 * r, .66 * r); c.lineTo(.75 * r, .66 * r); c.stroke();
    // pearl mala swinging a little
    c.fillStyle = '#FFF8EC'; c.lineWidth = .01 * r; for (let i = 0; i < 15; i++) { const u = i / 14, x = lerp(-.55, .55, u) * r, y = (.5 + .14 * sin(PI * u)) * r + .015 * r * sin(t * 3); c.beginPath(); c.arc(x, y, .03 * r, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#2E9B4E'; c.beginPath(); c.arc(0, .66 * r + .015 * r * sin(t * 3), .05 * r, 0, TAU); c.fill(); c.stroke(); }
  // INDIA: saffron pagri (turban) with a jewel brooch and a plume (2017–2022)
  function pagri(c, r, b) { const t = b.t || 0; c.save(); c.translate(0, -.78 * r); c.rotate(b.hatRot || 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .035 * r;
    const g = c.createLinearGradient(-.6 * r, -.4 * r, .6 * r, .1 * r); g.addColorStop(0, '#FFB347'); g.addColorStop(1, '#E8740C'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-.66 * r, .16 * r); c.quadraticCurveTo(-.78 * r, -.36 * r, -.1 * r, -.42 * r); c.quadraticCurveTo(.62 * r, -.44 * r, .68 * r, .14 * r); c.quadraticCurveTo(0, .02 * r, -.66 * r, .16 * r); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(150,60,0,.5)'; c.lineWidth = .02 * r; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-.6 * r, .08 * r - i * .1 * r); c.quadraticCurveTo(0, -.1 * r - i * .1 * r, .62 * r, .05 * r - i * .1 * r); c.stroke(); }
    // plume (sways) + brooch
    c.save(); c.translate(.12 * r, -.34 * r); c.rotate(.25 + .08 * sin(t * 3)); c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.18 * r, -.3 * r, .06 * r, -.5 * r); c.quadraticCurveTo(-.06 * r, -.25 * r, 0, 0); c.fill(); c.stroke(); c.restore();
    c.fillStyle = '#2E9B4E'; c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); c.ellipse(.12 * r, -.28 * r, .07 * r, .09 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(.1 * r, -.31 * r, .02 * r, 0, TAU); c.fill(); c.restore(); }
  // a royal crown (S5+): gold, jewels, little sparkles; drawn at (x, y) world or in ball coords
  function crownShape(c, s, t) { c.save(); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 5;
    const g = c.createLinearGradient(0, -110, 0, 0); g.addColorStop(0, '#FFF2A0'); g.addColorStop(.5, '#FFC72C'); g.addColorStop(1, '#C98A12'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-100, 0); c.lineTo(-110, -80); c.lineTo(-55, -40); c.lineTo(0, -110); c.lineTo(55, -40); c.lineTo(110, -80); c.lineTo(100, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#E8A912'; c.fillRect(-100, -18, 200, 18); c.strokeRect(-100, -18, 200, 18);
    for (const [x, y, col] of [[-110, -80, '#FFFFFF'], [0, -110, '#FFFFFF'], [110, -80, '#FFFFFF'], [-50, -9, '#D7263D'], [0, -9, '#2E9B4E'], [50, -9, '#1F6FEB']]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, y < -20 ? 12 : 9, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-55, -55, 9, 22, .4, 0, TAU); c.fill();
    for (let i = 0; i < 3; i++) { const k = abs(sin(t * 3 + i * 2.1)); if (k < .5) continue; const [x, y] = [[-80, -60], [30, -85], [85, -30]][i]; glint(c, x, y, 18 * k); }
    c.restore(); }
  function glint(c, x, y, R) { if (R <= .1) return; c.save(); c.translate(x, y); c.fillStyle = '#FFFFFF'; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, rr = i % 2 ? R * .22 : R; c.lineTo(cos(a) * rr, sin(a) * rr); } c.closePath(); c.fill(); c.restore(); }
  // UK: tall silk top hat with a red band
  function topHat(c, r, b) { c.save(); c.translate(0, -.8 * r); c.rotate(b.hatRot || 0); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .035 * r;
    const g = c.createLinearGradient(-.4 * r, 0, .4 * r, 0); g.addColorStop(0, '#3A3A48'); g.addColorStop(.35, '#15151C'); g.addColorStop(1, '#050508'); c.fillStyle = g;
    c.beginPath(); c.ellipse(0, .06 * r, .72 * r, .13 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.4 * r, .04 * r); c.lineTo(-.44 * r, -.72 * r); c.quadraticCurveTo(0, -.8 * r, .44 * r, -.72 * r); c.lineTo(.4 * r, .04 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#B3122E'; c.fillRect(-.41 * r, -.16 * r, .82 * r, .14 * r); c.strokeRect(-.41 * r, -.16 * r, .82 * r, .14 * r);
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-.3 * r, -.66 * r, .06 * r, .46 * r); c.restore(); }
  // UK: gold monocle on the right eye (pops out when shocked: b.monoOff 0..1 → flies off on its chain, falls)
  function monocle(c, r, b) { const off = b.monoOff || 0, t = b.t || 0;
    const x0 = .3 * r, y0 = -.12 * r, fx = x0 + off * .5 * r + .12 * r * sin(off * 9), fy = y0 + off * off * 1.3 * r - off * .5 * r;
    c.save(); c.strokeStyle = '#C9A227'; c.lineWidth = .018 * r; c.beginPath(); c.moveTo(fx + .2 * r, fy + .1 * r); c.quadraticCurveTo(.75 * r, .3 * r + off * .3 * r, .88 * r, .55 * r); c.stroke();
    c.translate(fx, fy); c.rotate(off * 5); c.lineWidth = .05 * r; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, .25 * r, 0, TAU); c.stroke(); c.lineWidth = .03 * r; c.strokeStyle = '#E8C23A'; c.stroke();
    c.fillStyle = 'rgba(200,230,255,.18)'; c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-.08 * r, -.1 * r, .05 * r, .02 * r, -.7, 0, TAU); c.fill();
    if (window.TL) { TL.box(c, 'monocle', -.27 * r, -.27 * r, .27 * r, .27 * r); TL.obj(c, 'monocle', 0, 0, .27 * r); }
    c.restore(); }
  function bowTie(c, r) { c.save(); c.translate(0, .86 * r); c.fillStyle = '#B3122E'; c.strokeStyle = INK; c.lineWidth = .025 * r;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(sd * .22 * r, -.1 * r); c.lineTo(sd * .22 * r, .1 * r); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, 0, .05 * r, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  // a porcelain teacup on a saucer, tea inside; tilt 0..1 → spills (stream + drops)
  function teacup(c, s, tilt, t, spill) { c.save(); c.scale(s, s); c.rotate(-tilt * 1.2); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4;
    c.fillStyle = '#F7F4EE'; c.beginPath(); c.ellipse(0, 34, 62, 12, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-46, -20); c.quadraticCurveTo(-44, 30, 0, 32); c.quadraticCurveTo(44, 30, 46, -20); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(52, 2, 14, -1.2, 1.4); c.lineWidth = 7; c.stroke(); c.strokeStyle = '#F7F4EE'; c.lineWidth = 3; c.stroke(); c.strokeStyle = INK; c.lineWidth = 4;
    c.fillStyle = '#2B59C3'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-30 + i * 20, 8, 5, 0, TAU); c.fill(); }
    c.strokeStyle = '#2B59C3'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-44, -10); c.quadraticCurveTo(0, -4, 44, -10); c.stroke(); c.strokeStyle = INK;
    const lv = 1 - .7 * cl(spill); c.fillStyle = '#A0521D'; c.beginPath(); c.ellipse(0, -20 + 14 * (1 - lv), 44 * (.8 + .2 * lv), 8, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-26, 0, 6, 14, .2, 0, TAU); c.fill();
    // steam
    if (spill <= 0) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(-10 + i * 20, -32); c.quadraticCurveTo(-20 + i * 20 + 8 * sin(t * 3 + i), -52, -8 + i * 20, -72); c.stroke(); } }
    if (window.TL) { TL.box(c, 'cup', -62, -40, 66, 46); TL.obj(c, 'cup', 0, 0, 60); }
    c.restore(); }
  // JAPAN: business suit (dark lapels, white shirt, red tie) at the bottom
  function jpSuit(c, r, b) { const t = b.t || 0;
    clipBall(c, r, () => { c.fillStyle = '#1E2433'; c.fillRect(-r, .62 * r, 2 * r, .4 * r);
      c.fillStyle = '#F4F6FA'; c.beginPath(); c.moveTo(-.22 * r, .62 * r); c.lineTo(0, r); c.lineTo(.22 * r, .62 * r); c.closePath(); c.fill(); });
    c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.79 * r, .62 * r); c.lineTo(-.22 * r, .62 * r); c.lineTo(0, .98 * r); c.lineTo(.22 * r, .62 * r); c.lineTo(.79 * r, .62 * r); c.stroke();
    c.save(); c.translate(0, .64 * r); c.rotate((b.tieA || 0) + .04 * sin(t * 2)); c.fillStyle = '#C8102E'; c.beginPath(); c.moveTo(-.05 * r, 0); c.lineTo(.05 * r, 0); c.lineTo(.07 * r, .28 * r); c.lineTo(0, .36 * r); c.lineTo(-.07 * r, .28 * r); c.closePath(); c.fill(); c.lineWidth = .02 * r; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-.05 * r, .08 * r + i * .08 * r); c.lineTo(.05 * r, .04 * r + i * .08 * r); c.stroke(); } c.restore(); }
  // JAPAN: a neat side-parted hair cap (black, glossy)
  function jpHair(c, r) { c.save(); c.beginPath(); c.arc(0, 0, r * 1.004, 0, TAU); c.clip(); c.fillStyle = '#16161C'; c.beginPath(); c.moveTo(-r, -.42 * r); c.quadraticCurveTo(-.4 * r, -.62 * r, .1 * r, -.56 * r); c.quadraticCurveTo(.6 * r, -.5 * r, r, -.36 * r); c.lineTo(r, -r); c.lineTo(-r, -r); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-.3 * r, -.78 * r, .3 * r, .05 * r, -.2, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#F4F6FA'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(-.25 * r, -.97 * r); c.quadraticCurveTo(-.2 * r, -.75 * r, -.12 * r, -.58 * r); c.stroke(); }
  // a calculator in Japan's hand
  function calc(c, s, t, shock) { c.save(); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4; c.fillStyle = '#3B4256'; c.beginPath(); c.roundRect(-38, -56, 76, 112, 10); c.fill(); c.stroke();
    c.fillStyle = shock ? '#FF8A8A' : '#BDE8B0'; c.fillRect(-28, -46, 56, 24); c.strokeRect(-28, -46, 56, 24);
    c.fillStyle = INK; c.font = '900 15px "Arial Black", Arial'; c.textAlign = 'right'; c.fillText(shock ? '4.186' : '4.186', 24, -28);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.fillStyle = (i + j + Math.floor(t * 8)) % 5 === 0 ? '#FFD23F' : '#D9DCE6'; c.fillRect(-26 + j * 19, -12 + i * 20, 14, 14); }
    if (window.TL) { TL.box(c, 'calc', -38, -56, 38, 56); TL.obj(c, 'calc', 0, 0, 56); }
    c.restore(); }
  // FRANCE: blue beret, Breton stripes, red neckerchief
  function beret(c, r, b) { const t = b.t || 0; c.save(); c.translate(-.05 * r, -.84 * r); c.rotate(-.22 + (b.hatRot || 0)); c.strokeStyle = INK; c.lineWidth = .035 * r;
    c.fillStyle = '#1B2E5A'; c.beginPath(); c.ellipse(0, 0, .66 * r, .24 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.ellipse(-.2 * r, -.08 * r, .25 * r, .07 * r, 0, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = .05 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -.22 * r); c.lineTo(.03 * r + .02 * r * sin(t * 4), -.33 * r); c.stroke(); c.restore(); }
  function breton(c, r, b) { const t = b.t || 0;
    clipBall(c, r, () => { c.fillStyle = '#FFFFFF'; c.fillRect(-r, .66 * r, 2 * r, .34 * r); c.fillStyle = '#1B2E5A'; for (let i = 0; i < 4; i++) c.fillRect(-r, .7 * r + i * .085 * r, 2 * r, .04 * r); });
    c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.75 * r, .66 * r); c.lineTo(.75 * r, .66 * r); c.stroke();
    c.fillStyle = '#E63946'; c.beginPath(); c.moveTo(-.25 * r, .66 * r); c.quadraticCurveTo(0, .78 * r, .25 * r, .66 * r); c.lineTo(.36 * r, .86 * r + .02 * r * sin(t * 4)); c.lineTo(.18 * r, .8 * r); c.quadraticCurveTo(0, .86 * r, -.25 * r, .66 * r); c.fill(); c.lineWidth = .02 * r; c.stroke(); }
  // a baguette: crust gradient, scored cuts, flour dust
  function baguette(c, s, bite) { c.save(); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4;
    const g = c.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, '#F2C27A'); g.addColorStop(.5, '#D9923B'); g.addColorStop(1, '#9E5A1C'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-150, 0); c.quadraticCurveTo(-150, -22, -120, -22); c.lineTo(bite ? 118 : 120, -22); c.quadraticCurveTo(150, -22, 150, 0); c.quadraticCurveTo(150, 22, 120, 22); c.lineTo(-120, 22); c.quadraticCurveTo(-150, 22, -150, 0); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#F7DDA6'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = -100 + i * 50; c.beginPath(); c.moveTo(x - 14, 10); c.lineTo(x + 14, -10); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(-130 + hash(i) * 260, -14 + hash(i * 3) * 10, 2, 0, TAU); c.fill(); }
    if (window.TL) { TL.box(c, 'baguette', -150, -22, 150, 22); TL.obj(c, 'baguette', 0, 0, 150); }
    c.restore(); }
  const sweat = (x, y, a) => (c, r) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = '#8FD3FF'; c.strokeStyle = INK; c.lineWidth = .02 * r; const s = .1 * r; c.beginPath(); c.moveTo(x * r, y * r - s); c.quadraticCurveTo(x * r + s * .7, y * r, x * r, y * r + s * .5); c.quadraticCurveTo(x * r - s * .7, y * r, x * r, y * r - s); c.fill(); c.stroke(); c.restore(); };
  const angerTop = k => (c, r) => { if (k <= 0) return; const g = c.createLinearGradient(0, -r, 0, -.2 * r); g.addColorStop(0, `rgba(230,30,40,${.55 * k})`); g.addColorStop(1, 'rgba(230,30,40,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, .8 * r); };
  const shakeLines = (k, t) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.strokeStyle = INK; c.lineWidth = .03 * r; c.lineCap = 'round'; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = sd * (.6 + i * .25), j = .02 * r * sin(t * 40 + i); c.beginPath(); c.arc(0, 0, r * (1.12 + i * .02) + j, -PI / 2 + a - .12, -PI / 2 + a + .12); c.stroke(); } c.restore(); };
  // fire in the eyes (India's determination, hook b3)
  const eyeFire = k => (c, r) => { if (k <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; for (const sd of [-1, 1]) { const g = c.createRadialGradient(sd * .3 * r, -.12 * r, 0, sd * .3 * r, -.12 * r, .34 * r); g.addColorStop(0, `rgba(255,200,60,${.55 * k})`); g.addColorStop(1, 'rgba(255,120,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(sd * .3 * r, -.12 * r, .34 * r, 0, TAU); c.fill(); } c.restore();
    for (const sd of [-1, 1]) glint(c, sd * .3 * r + .06 * r, -.2 * r, .09 * r * k); };

  // ================= background: diagonal split into two country colours =================
  // split line from (X0, -200) to (X1, 2120); side A (left / lower) = col A, side B (right / upper) = col B
  const BGS = [
    { A: ['#FF9933', '#C9600C'], B: ['#16236B', '#050A33'] },   // S1 1997: India vs the UK above
    { A: ['#FF9933', '#C9600C'], B: ['#1BA84A', '#0B5C24'] },   // S2 2010: saffron / green (India climbing)
    { A: ['#FF9933', '#C9600C'], B: ['#1E5FD6', '#0A2A7A'] },   // S3 2017: India vs France blue
    { A: ['#FF9933', '#C9600C'], B: ['#C8102E', '#5C0614'] },   // S4 2022: India vs UK red
    { A: ['#FF9933', '#C9600C'], B: ['#F2F2F6', '#B9BCC8'] },   // S5 2025: India vs Japan white
    { A: ['#FFB347', '#E07A10'], B: ['#2EAE5A', '#0F6A30'] },   // S5b crown: India's own colours
    { A: ['#FFB347', '#E07A10'], B: ['#2EAE5A', '#0F6A30'] },   // S5c royal pose
    { A: ['#2A2F45', '#141726'], B: ['#16236B', '#050A33'] },   // S6a IMF: gloomy grey vs UK navy
    { A: ['#2A2F45', '#141726'], B: ['#E7E8EE', '#9DA1B0'] },   // S6b GG?: grey vs Japan white
  ];
  const X0 = 120, X1 = 980;
  function bg(c, T, si) {
    const P = BGS[si], ys = -400, ye = 2320, xs = X0 - 300, xe = X1 + 300;
    const half = (cols, side) => { c.save(); c.beginPath(); if (side < 0) { c.moveTo(-1500, ys); c.lineTo(xs, ys); c.lineTo(xe, ye); c.lineTo(-1500, ye); } else { c.moveTo(xs, ys); c.lineTo(2600, ys); c.lineTo(2600, ye); c.lineTo(xe, ye); } c.closePath(); c.clip();
      const g = c.createLinearGradient(side < 0 ? 900 : 200, side < 0 ? 300 : 300, side < 0 ? -200 : 1300, 1900); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(-1500, -1500, 4100, 4900);
      // slow light streaks (life)
      c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const u = ((T * .08 + i / 3) % 1), x = lerp(-600, 1700, u); const gg = c.createLinearGradient(x - 160, 0, x + 160, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.5, 'rgba(255,255,255,.07)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.translate(x, 960); c.rotate(.42); c.fillStyle = gg; c.fillRect(-160 - x, -2000, 320 + x * 0, 4000); c.restore(); }
      c.restore(); };
    half(P.A, -1); half(P.B, 1);
    // glossy white seam along the split
    c.save(); c.translate((xs + xe) / 2, (ys + ye) / 2); c.rotate(Math.atan2(ye - ys, xe - xs)); const L = Math.hypot(xe - xs, ye - ys);
    const sg = c.createLinearGradient(0, -90, 0, 90); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.42)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(-L, -90, 2 * L, 180);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-L, -2.5, 2 * L, 5); c.restore();
    // drifting bokeh sparkles + a faint rising GDP chart line (background life)
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 22; i++) { const x = hash(i * 7 + si) * 1180 - 50, y = (hash(i * 13) * 2100 - T * (30 + 40 * hash(i))) % 2100, yy = y < -100 ? y + 2100 : y, R = 8 + 22 * hash(i * 3);
      const g = c.createRadialGradient(x, yy, 0, x, yy, R); g.addColorStop(0, `rgba(255,255,255,${.18 + .12 * sin(T * 2 + i)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - R, yy - R, 2 * R, 2 * R); }
    c.restore();
    c.save(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 3; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(-100, 420 + k * 260); c.lineTo(1180, 420 + k * 260); c.stroke(); }
    c.strokeStyle = si >= 7 ? 'rgba(255,90,90,.28)' : 'rgba(120,255,140,.25)'; c.lineWidth = 10; c.lineJoin = 'round'; c.beginPath();
    for (let i = 0; i <= 24; i++) { const x = -60 + i * 52, v = si >= 7 ? .3 + .5 * (1 - i / 24) : .2 + .6 * i / 24, y = 1750 - v * 1200 - 60 * sin(i * 1.7 + si) - 30 * sin(T * 1.5 + i * .4); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke(); c.restore();
    // translucent GDP bars along the bottom (fill the lower third, sway; red and falling in 2026)
    c.save(); for (let i = 0; i < 9; i++) { const x = 20 + i * 120, h0 = si >= 7 ? 380 - i * 28 : 140 + i * 34 + 40 * si, h = h0 * (1 + .05 * sin(T * 2.2 + i)), col = si >= 7 ? '255,90,90' : '255,255,255';
      const g = c.createLinearGradient(0, 1920 - h, 0, 1920); g.addColorStop(0, `rgba(${col},.26)`); g.addColorStop(1, `rgba(${col},.04)`); c.fillStyle = g; c.beginPath(); c.roundRect(x, 1920 - h, 86, h + 20, 14); c.fill();
      c.strokeStyle = `rgba(${col},.35)`; c.lineWidth = 4; c.stroke(); } c.restore();
  }

  // ================= lightning + flash (effects, on the beat) =================
  function bolt(c, T, t0, seed, x0, y0, x1, y1) {
    const u = T - t0; if (u < 0 || u > .3) return; const a = u < .04 ? 1 : 1 - (u - .04) / .26;
    const pts = []; const n = 11; for (let i = 0; i <= n; i++) { const k = i / n, j = (i === 0 || i === n) ? 0 : (hash(seed * 31 + i + Math.floor(u * 30) * 7) - .5) * 150; pts.push([lerp(x0, x1, k) + j, lerp(y0, y1, k) + j * .3]); }
    c.save(); c.globalAlpha = a; c.lineJoin = 'miter'; c.lineCap = 'round';
    for (const [w, col] of [[46, 'rgba(255,230,80,.25)'], [22, 'rgba(255,236,90,.85)'], [8, '#FFFFFF']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); }
    // a branch
    c.strokeStyle = 'rgba(255,240,120,.9)'; c.lineWidth = 7; c.beginPath(); const m = pts[5]; c.moveTo(...m); c.lineTo(m[0] + 140, m[1] + 60); c.lineTo(m[0] + 120, m[1] + 170); c.stroke();
    c.restore();
  }
  const BOLTS = [B[2], B[7], B[11], B[15], B[20], B[25], B[32], B[34], B[36]];   // India clenches, 2010 #9, passes FR, passes GB, passes JP, crown lands, IMF #5, #6, GG?
  const lastBolt = T => { let t = -9; for (const b of BOLTS) if (b <= T) t = b; return t; };

  // ================= words + rank captions =================
  function pop(c, s, x, y, T, t0, t1, o = {}) {
    if (T < t0 || T > t1) return; const a = t0 <= 0 ? 1 : seg(T, t0, t0 + .22), out = seg(T, t1 - .12, t1), k = ease.back(a) * (1 - .3 * out);
    c.save(); c.globalAlpha = 1 - out; c.translate(x, y + 6 * sin((T - t0) * 9) * (1 - a)); c.rotate((o.rot || 0) + .05 * sin((T - t0) * 6)); c.scale(k, k);
    ART.txt(c, s, 0, 0, { size: o.size || 104, stroke: o.stroke || 20, fill: o.fill || '#FFFFFF' }); c.restore();
  }
  // rank over a ball: the old number breaks into two halves that fly out («РАЗЛОМ ЦИФРЫ»), the new one swells in
  function rank(c, x, y, T, steps, col = '#FFFFFF', size = 76) {
    let cur = steps[0][1], prev = null, tc = -9, quiet = false;
    for (const [t, v, q] of steps) if (T >= t) { prev = cur; cur = v; tc = t; quiet = !!q; }
    const u = T - tc, k = u < .25 && tc > 0 ? ease.back(seg(u, 0, .25)) : 1, sw = 1 + .25 * pulse(u, .05, .15);
    if (prev && prev !== cur && u < .3 && !quiet) { const f = seg(u, 0, .3); for (const sd of [-1, 1]) { c.save(); c.translate(x + sd * 260 * ease.o(f), y + 320 * f * f); c.rotate(sd * 1.2 * f); c.globalAlpha = 1 - f;
      c.beginPath(); sd < 0 ? c.rect(-400, -120, 400 + 8, 240) : c.rect(-8, -120, 400, 240); c.clip(); ART.txt(c, prev, 0, 0, { size, stroke: size * .2, fill: col }); c.restore(); } }
    c.save(); c.translate(x, y); c.scale(k * sw, k * sw); ART.txt(c, cur, 0, 0, { size, stroke: size * .2, fill: col }); c.restore();
  }
  function era(c, T, si) {
    const t0 = SB[si], s = ERA[si], prevS = si ? ERA[si - 1] : null, a = s !== prevS && si > 0 ? seg(T, t0, t0 + .25) : 1, k = ease.back(a);
    c.save(); c.translate(540, 196); c.scale(k, k); ART.txt(c, s, 0, 0, { size: 150, stroke: 26, fill: '#FFFFFF' }); c.restore();
  }

  // ================= the balls =================
  const IN_R = [170, 175, 200, 215, 230, 230, 270, 250, 200];
  function inOutfit(si) { return si === 0 ? [inWrap] : si === 1 ? [inKurta] : si <= 3 ? [inJacket] : [inRoyal]; }
  // India ball (world contact x, y, r) + emotion
  function india(c, T, p) {
    const br = breathe(T), b = Object.assign({ id: 'IN', r: 200, t: T, flagDraw: inFlag, sx: 1 - br, sy: 1 + br, look: [0, -.6], brow: 'flat', mouth: 'pressP', lid: blink(T, 0) }, p);
    b.sx *= (p.sqx || 1); b.sy *= (p.sqy || 1);
    FUF.ball(c, b); return b;
  }

  // ================= camera =================
  function camAt(T) {
    const si = shotAt(T);
    let cx = 540, cy = 960, z = 1;
    if (si === 0) z = 1 + .04 * ease.io(seg(T, 0, SB[1]));                                 // hook: light push-in from frame 0
    if (si === 1) { cy = lerp(1000, 900, sm(T, B[5], B[7])); z = 1.02; }
    if (si === 4) z = 1 + .06 * ease.o(seg(T, B[20], B[20] + .3));                       // step-in on the hair-thin pass
    if (si === 5) { z = 1.28; cx = 380; cy = lerp(1060, 1010, seg(T, SB[5], SB[6])); }    // close on India: crown lands
    if (si === 6) z = 1 + .04 * seg(T, SB[6], SB[7]);                                       // slow proud push
    if (si === 8) { z = 1.04 + .05 * ease.o(seg(T, B[36], B[36] + .3)); }
    // thump on every lightning (effect, 0.2 s), never below z 1
    const u = T - lastBolt(T); if (u >= 0 && u < .22) { const k = exp(-u / .07); z *= 1 + .035 * k; cx += 14 * k * sin(u * 120); cy += 10 * k * cos(u * 100); }
    const hw = 540 / z, hh = 960 / z; cx = cl(cx, hw, 1080 - hw); cy = cl(cy, hh, 1920 - hh);
    return { cx, cy, z };
  }

  // ================= shots =================
  function S1(c, T) {   // 1997 · #16 (owner fix 10.12): motion from frame 0 — the UK + Japan shake with laughter, tea splashes out of the cup;
    // India (higher, out of the YouTube bottom zone, a bit bigger) trembles and clenches her fists from the start, bolt b2, eyes light up b3
    const laugh = T < 1.55, lk = laugh ? .5 + .5 * sin(T * 22) : 0, lk2 = laugh ? .5 + .5 * sin(T * 22 + 1.4) : 0;
    // Japan (behind the UK), pointing down, shaking with laughter
    const jp = { id: 'JP', x: 810 + (laugh ? 9 * sin(T * 31) : 0), y: 1080 + 22 * lk2, r: 280, t: T, flagDraw: jpFlag, sx: 1 + .06 * lk2, sy: 1 - .08 * lk2, rot: .08 + (laugh ? .1 * sin(T * 13 + .5) : .02 * sin(T * 3)),
      look: [-.45, .85], brow: laugh ? 'up' : 'sly', happy: laugh ? 1 : 0, lid: laugh ? 0 : .35, mouth: laugh ? 'wheeP' : 'flatP', mouthK: laugh ? .75 + .4 * lk2 : 1,
      over: [jpSuit, hand(-1, -1.25 + .06 * lk2, .55 + .08 * lk2, 2.3, 'open', { bend: 30 }), hand(1, 1.05, .25 + .15 * lk2, .4, 'fist')], props: [jpHair] };
    FUF.ball(c, jp);
    pop(c, 'EZ!', 790, 440, T, 0, SB[1], { fill: '#3DFF6E', rot: .12, size: 110 });
    // UK: shaking with laughter, the teacup jolts and tea splashes out
    const gb = { id: 'GB', x: 290 + (laugh ? 10 * sin(T * 27) : 0), y: 1200 + 24 * lk, r: 290, t: T, flagDraw: gbFlag, sx: 1 + .07 * lk, sy: 1 - .09 * lk, rot: -.06 + (laugh ? -.11 * sin(T * 12) : .02 * sin(T * 3)),
      look: [.4, .85], brow: laugh ? 'up' : 'sly', happy: laugh ? 1 : 0, lid: laugh ? 0 : .3, mouth: laugh ? 'laughP' : 'smugP', mouthK: laugh ? .8 + .4 * lk : 1,
      props: [monocle], over: [bowTie, topHat, hand(-1, -1.1, .25 - .25 * lk, -.3, 'fist'), hand(1, 1.0, .15 - .12 * lk, .3, 'grip', { bend: 20 }),
        (c2, r) => { c2.save(); c2.translate(1.08 * r, .05 * r - .12 * r * lk); teacup(c2, .0042 * r, .25 * lk - .05, T, 0); c2.restore(); if (laugh) teaSplash(c2, r, T); }] };
    FUF.ball(c, gb);
    pop(c, 'LOL', 240, 380, T, 0, SB[1], { fill: '#FFE14D', rot: -.1, size: 110 });
    // India: higher + bigger; trembles from frame 0, fists rise and clench over 0.1–1.05 (b2), fire in the eyes (b3)
    const land = pulse(T, .0001, .16), fist = sm(T, .1, B[2] + .05), fire = sm(T, B[3] - .05, B[3] + .15);
    const shake = sin(T * 85) * (3 + 3 * fist) * (1 - fire * .5), jy = cos(T * 70) * 2 * fist;
    const b = india(c, T, { x: 560 + shake, y: 1460 + jy, r: IN_R[0], sqx: 1 + .14 * land - .03 * fist, sqy: 1 - .16 * land + .04 * fist, look: T < .6 ? [-.35, -.85] : T < B[2] ? [.35, -.9] : [-.1, -.85],
      brow: T < .5 ? 'worried' : 'angry', lid: T < B[2] ? blink(T, 1) : .3, wide: T < .5 ? .35 : 0,
      mouth: T < .55 ? 'hmP' : 'pressP', inside: [angerTop(fist * .75)], over: [inWrap, hand(-1, lerp(-1.05, -.72, fist), lerp(.42, -.08, fist), -.4, fist > .35 ? 'fist' : 'open'),
        hand(1, lerp(1.05, .72, fist), lerp(.42, -.08, fist), .4, fist > .35 ? 'fist' : 'open'), eyeFire(fire), shakeLines(.4 + .6 * fist * (1 - fire), T), sweat(.62, -.42, 1 - fire)] });
    rank(c, 745, 1185, T, [[0, 'GDP: #16']], '#FFFFFF', 54);
    return [b, gb, jp];
  }
  // tea splashing out of the UK's jolting cup (ball coords; the cup sits at 1.08r, ~0)
  function teaSplash(c, r, T) {
    c.save(); c.fillStyle = '#A0521D'; c.strokeStyle = INK; c.lineWidth = .008 * r;
    for (let i = 0; i < 7; i++) { const k = ((T * 2.6 + i / 7) % 1), sd = i % 2 ? 1 : -.4, x = 1.08 * r + sd * (.05 + .28 * k) * r + .03 * r * sin(i * 5), y = -.2 * r - .5 * r * sin(PI * k) + .55 * r * k * k;
      c.globalAlpha = 1 - seg(k, .7, 1); c.beginPath(); c.ellipse(x, y, .028 * r, .04 * r, sd * .6, 0, TAU); c.fill(); c.stroke(); }
    c.restore(); }
  const LAD = Array.from({ length: 8 }, (_, i) => ({ n: 16 - i, y: 1480 - i * 125 }));
  function S2(c, T) {   // 2010 · #9: India (kurta) leaps up the rank ladder 2.05–3.37 (1.3 s), plates light up as she passes; bolt + #9 click on b7
    const u = sm(T, SB[1] + .08, B[7]), y = lerp(1760, 1000, u) - 90 * sin(PI * u), x = lerp(320, 330, u);
    // the ladder (right): rank plates
    for (const p of LAD) { const passed = y < p.y - 20, lit = passed ? 1 : 0, hot = p.n === 9 && T >= B[7] ? 1 : 0;
      c.save(); c.translate(770, p.y - 40); c.rotate(-.03); c.fillStyle = hot ? '#FFE14D' : lit ? 'rgba(255,255,255,.95)' : 'rgba(20,30,60,.55)'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(-150, -46, 300, 92, 22); c.fill(); c.stroke();
      ART.txt(c, '#' + p.n, 0, 0, { size: 60, stroke: 12, fill: lit || hot ? (hot ? '#1A1428' : '#138808') : '#FFFFFF', shadow: false });
      c.restore(); }
    c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 10; for (const sx of [600, 940]) { c.beginPath(); c.moveTo(sx, 1500); c.lineTo(sx, 520); c.stroke(); } c.restore();
    const st = u > 0 && u < 1 ? 1 : 0, sq = pulse(T - B[7], .03, .12);
    const b = india(c, T, { x, y, r: IN_R[1], sqx: (1 - .05 * st) * (1 + .1 * sq), sqy: (1 + .07 * st) * (1 - .12 * sq), rot: -.12 * st, look: [.5, -.8], brow: u < 1 ? 'angry' : 'up', happy: T > B[7] + .1 ? 1 : 0,
      mouth: T > B[7] + .1 ? 'smileT' : 'pressP', lid: blink(T, 2),
      over: [inKurta, hand(-1, -1.15, lerp(.3, -.6, st), -.9, 'fist', { bend: -20 }), hand(1, 1.15, lerp(.3, -.9, st), .9, 'open', { bend: 20 })] });
    const steps = [[0, 'GDP: #16']]; [15, 14, 13, 12, 11, 10].forEach((n, i) => steps.push([lerp(SB[1] + .2, B[7] - .12, i / 5), 'GDP: #' + n, true])); steps.push([B[7], 'GDP: #9']);
    rank(c, x, y - 2 * IN_R[1] * (1 + .07 * st) - 70, T, steps, '#FFFFFF', 66);
    return [b];
  }
  function S3(c, T) {   // 2017: France with a baguette — «GG?» (b9); India rises past 4.0–5.2 (1.2 s); bolt + «EZ!» + #6 on b11; France drops the baguette
    const u = sm(T, 4.0, B[11]), drop = seg(T, B[11] + .05, SB[3]);
    const fx = 760, fy = lerp(1080, 1380, sm(T, 4.4, B[11] + .2)), shock = T > B[11];
    const fr = { id: 'FR', x: fx + (shock ? sin(T * 80) * 5 * exp(-(T - B[11]) / .3) : 0), y: fy, r: 235, t: T, flagDraw: frFlag, sx: 1 - breathe(T, 2), sy: 1 + breathe(T, 2), rot: shock ? .1 : -.05 + .04 * sin(T * 2),
      look: T < 4.2 ? [-.6, .6] : [-.7, -.3 - .5 * u], brow: shock ? 'worried' : 'sly', lid: shock ? 0 : .35, wide: shock ? .6 : 0, mouth: T < B[9] - .05 ? 'chewT' : shock ? 'puffP' : 'sideTongueP',
      props: [], over: [breton, beret, sweat(.62, -.4, shock ? 1 : 0), hand(1, 1.0, .35, .4, 'open'), drop > 0 ? hand(-1, -1.05, .2, -.6, 'open') : hand(-1, -1.08, .05, -.6, 'grip', { bend: -20 }),
        (c2, r) => { if (drop > 0) return; c2.save(); c2.translate(-1.08 * r, .05 * r); c2.rotate(1.15 - .25 * sin(T * 3) * (T > B[9] ? 1 : .3)); baguette(c2, .0044 * r, false); c2.restore(); }] };
    const iy = lerp(1720, 1020, u) - 60 * sin(PI * u), ix = lerp(320, 330, u), st = u > 0 && u < 1 ? 1 : 0, ez = T >= B[11];
    const b = india(c, T, { x: ix, y: iy, r: IN_R[2], sqx: 1 - .05 * st + .1 * pulse(T - B[11], .03, .12), sqy: 1 + .07 * st - .12 * pulse(T - B[11], .03, .12), rot: -.1 * st + (ez ? .06 : 0),
      look: ez ? [.7, .5] : [.6, -.6], brow: ez ? 'sly' : 'angry', lid: ez ? .3 : blink(T, 3), mouth: ez && T < B[11] + .45 ? 'yellT' : ez ? 'smileT' : 'pressP', mouthK: ez && T < B[11] + .45 ? 1 : 1,
      over: [inJacket, pagri, hand(-1, -1.1, .3, -.5, 'fist'), ez ? hand(1, 1.15, -.35, .9, 'thumb') : hand(1, 1.1, .2, .5, 'fist')] });
    // France after India: the baguette stays in front while she rises past
    FUF.ball(c, fr);
    if (drop > 0) { c.save(); c.translate(fx - 1.08 * 235 - 60 * drop, fy - 235 + .05 * 235 + 900 * drop * drop); c.rotate(1.15 - 4 * drop); baguette(c, .0044 * 235, false); c.restore(); }
    pop(c, 'GG?', 800, 440 + 300 * sm(T, 4.4, B[11] + .2), T, B[9], B[11] + .1, { fill: '#FF9F1C', rot: .12 });
    pop(c, 'EZ!', 640, iy - 2 * IN_R[2] - 40, T, B[11], SB[3], { fill: '#3DFF6E', rot: -.1, size: 120 });
    rank(c, ix, iy - 2.75 * IN_R[2] - 50, T, [[0, 'GDP: #7'], [B[11], 'GDP: #6']], ez ? '#3DFF6E' : '#FFFFFF', 68);
    rank(c, fx, fy + 70, T, [[0, '#6'], [B[11], '#7']], '#FF5A5A', 60);
    return [b, fr];
  }
  function S4(c, T) {   // 2022: the UK with tea — «You? Never.»; India rises past 5.85–7.04 (1.2 s); bolt b15 → #5, the monocle pops, tea spills (b16 on)
    const u = sm(T, 5.85, B[15]), hit = T >= B[15], hk = hit ? T - B[15] : 0;
    const gy = lerp(1060, 1400, sm(T, 6.3, B[15] + .25)), spill = hit ? seg(T, B[15] + .05, SB[4] - .05) : 0, tilt = hit ? ease.o(seg(hk, 0, .3)) : 0;
    const gb = { id: 'GB', x: 780 + (hit ? sin(T * 85) * 6 * exp(-hk / .3) : 0), y: gy, r: 260, t: T, flagDraw: gbFlag, sx: 1 - breathe(T, 1), sy: 1 + breathe(T, 1), rot: hit ? -.12 * ease.o(seg(hk, 0, .2)) : .05 * sin(T * 1.8),
      look: hit ? [-.7, -.6] : [-.6, .5], brow: hit ? 'worried' : 'sly', lid: hit ? 0 : .4, wide: hit ? .8 * exp(-hk / .5) : 0,
      mouth: hit ? (hk < .45 ? 'gaspP' : 'wavyP') : 'smugP', monoOff: hit ? ease.o(seg(hk, 0, .6)) : 0, hatRot: hit ? .25 * ease.back(seg(hk, 0, .3)) : 0,
      props: [monocle], over: [bowTie, topHat, sweat(.62, -.45, hit ? 1 : 0), hand(-1, -1.02, .1, -.4, 'grip', { bend: -15 }),
        (c2, r) => { c2.save(); c2.translate(-1.08 * r, 0); teacup(c2, .0044 * r, tilt, T, spill); c2.restore(); if (spill > 0) teaStream(c2, r, T, spill); }, hand(1, 1.05, .35, .5, hit ? 'open' : 'fist')] };
    const iy = lerp(1720, 1000, u) - 60 * sin(PI * u), st = u > 0 && u < 1 ? 1 : 0;
    const b = india(c, T, { x: 300, y: iy, r: IN_R[3], sqx: 1 - .05 * st + .1 * pulse(hk || -1, .03, .12), sqy: 1 + .07 * st - .12 * pulse(hk || -1, .03, .12), rot: -.08 * st,
      look: hit ? [.8, .6] : [.6, -.5], brow: hit ? 'sly' : 'angry', lid: hit ? .35 : blink(T, 4), mouth: hit ? 'smileT' : 'pressP', happy: 0,
      over: [inJacket, pagri, hand(-1, -1.1, .3, -.5, 'fist'), hit ? hand(1, 1.1, -.5, 1.0, 'open', { bend: 15 }) : hand(1, 1.1, .25, .5, 'fist')] });
    FUF.ball(c, gb);   // the UK after India: its teacup stays in front while she rises past
    pop(c, 'You? Never.', 620, 400 + 300 * sm(T, 6.3, B[15] + .25), T, B[12] + .08, 6.75, { fill: '#8FD3FF', rot: .06, size: 92, stroke: 18 });
    rank(c, 300, iy - 2.75 * IN_R[3] - 50, T, [[0, 'GDP: #6'], [B[15], 'GDP: #5']], hit ? '#3DFF6E' : '#FFFFFF', 68);
    rank(c, 780, gy + 70, T, [[0, '#5'], [B[15], '#6']], '#FF5A5A', 60);
    return [b, gb];
  }
  function teaStream(c, r, T, s) { // tea pours out of the tilted cup (ball coords: cup at -1.08r, 0)
    c.save(); c.translate(-1.08 * r - .2 * r, -.05 * r); c.strokeStyle = '#A0521D'; c.lineWidth = .06 * r; c.lineCap = 'round'; c.globalAlpha = 1 - seg(s, .8, 1);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-.15 * r, .4 * r, -.1 * r, .9 * r + s * .6 * r); c.stroke();
    c.fillStyle = '#A0521D'; for (let i = 0; i < 6; i++) { const k = ((T * 2.2 + i / 6) % 1); c.beginPath(); c.arc(-.1 * r + .1 * r * sin(i * 3), .3 * r + k * 1.2 * r, .03 * r, 0, TAU); c.fill(); } c.restore(); }
  function S5a(c, T) {   // 2025: India vs Japan side by side; big «4.187T» vs «4.186T», the last digit glows; India creeps up a hair 8.1–9.36; bolt b20 → «#4 — EZ!»
    const u = sm(T, 8.1, B[20]), hit = T >= B[20], hk = hit ? T - B[20] : 0;
    const jy = 1420 + 30 * sm(T, B[20], B[20] + .4), tap = abs(sin(T * 7)) * (hit ? 0 : 1);
    const jp = { id: 'JP', x: 790 + (hit ? sin(T * 80) * 6 * exp(-hk / .35) : 0), y: jy, r: 250, t: T, flagDraw: jpFlag, sx: 1 - breathe(T, 3), sy: 1 + breathe(T, 3), rot: .03 * sin(T * 1.5),
      look: hit ? [-.8, -.3] : [.1, .7], brow: hit ? 'worried' : 'flat', lid: hit ? 0 : .3 + blink(T, 5) * .7, wide: hit ? .7 : 0, mouth: hit ? 'tightT' : 'flatP',
      props: [jpHair], over: [jpSuit, sweat(-.62, -.42, hit ? 1 : .0), hand(-1, -1.0, .15 - .05 * tap, -.3, 'pinch'), (c2, r) => { c2.save(); c2.translate(-.95 * r, .55 * r); c2.rotate(.15); calc(c2, .0042 * r, T, hit); c2.restore(); }, hand(1, 1.02, .4, .4, 'open')] };
    FUF.ball(c, jp);
    const iy = 1420 - 36 * u, b = india(c, T, { x: 300, y: iy, r: IN_R[4], sqx: 1 + .1 * pulse(hk || -1, .03, .12), sqy: 1 - .12 * pulse(hk || -1, .03, .12), rot: -.05 * u + (hit ? .05 : 0),
      look: hit ? [.8, .4] : [.7, -.4], brow: hit ? 'up' : 'angry', lid: hit ? 0 : blink(T, 6), happy: hit && hk > .45 ? 1 : 0, mouth: hit && hk < .45 ? 'yellT' : hit ? 'smileT' : 'pressP',
      over: [inRoyal, pagri, hand(-1, -1.1, .3 - .3 * u, -.6, 'fist', { bend: -15 }), hit ? hand(1, 1.2, -.6, 1.1, 'fist', { bend: 20 }) : hand(1, 1.08, .3, .4, 'fist')] });
    // the two numbers (key): plates above the balls, last digit highlighted
    if (window.TL) TL.box(c, 'digits', 105, 495, 920, 625);
    digits(c, 290, 560, '4.18', '7', T, hit, '#3DFF6E'); digits(c, 735, 560, '4.18', '6', T, false, '#FFFFFF');
    pop(c, 'EZ!', 560, 930, T, B[20], SB[5], { fill: '#3DFF6E', rot: -.12, size: 130 });
    rank(c, 300, iy - 2.75 * IN_R[4] - 40, T, [[0, 'GDP: #5'], [B[20], 'GDP: #4']], hit ? '#3DFF6E' : '#FFFFFF', 68);
    rank(c, 790, jy - 2 * 250 - 90, T, [[0, '#4'], [B[20], '#5']], '#FF5A5A', 60);
    return [b, jp];
  }
  function digits(c, x, y, head, last, T, hot, col) {
    c.save(); c.translate(x, y); c.scale(.9, .9); c.fillStyle = 'rgba(15,20,45,.72)'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.beginPath(); c.roundRect(-205, -72, 410, 144, 30); c.fill(); c.stroke();
    ART.txt(c, '$' + head, -36, 0, { size: 84, stroke: 15, fill: '#FFFFFF', shadow: false });
    const glow = .6 + .4 * abs(sin(T * 6)); c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(118, 0, 0, 118, 0, 70); g.addColorStop(0, `rgba(255,230,80,${.6 * glow})`); g.addColorStop(1, 'rgba(255,230,80,0)'); c.fillStyle = g; c.fillRect(48, -70, 140, 140); c.restore();
    const k = hot ? 1 + .25 * pulse(T - B[20], .04, .2) : 1; c.save(); c.translate(118, 0); c.scale(k, k); ART.txt(c, last, 0, 0, { size: 96, stroke: 16, fill: hot ? col : '#FFE14D', shadow: false }); c.restore();
    ART.txt(c, 'T', 176, 0, { size: 60, stroke: 12, fill: '#FFFFFF', shadow: false }); c.restore();
  }
  // confetti + fireworks (S5b/c; effects)
  function confetti(c, T, t0) { if (T < t0) return; const u = T - t0; const cols = ['#FF9933', '#FFFFFF', '#138808', '#FFD23F', '#FF4FD8'];
    for (let i = 0; i < 70; i++) { const x = hash(i * 3) * 1080 + 60 * sin(u * 2 + i), y = -80 + u * (260 + 200 * hash(i * 5)) + 40 * hash(i * 9) - 200 * hash(i); if (y > 2000) continue;
      c.save(); c.translate(x, y); c.rotate(u * (3 + 4 * hash(i)) + i); c.scale(1, abs(sin(u * 6 + i))); c.fillStyle = cols[i % 5]; c.fillRect(-10, -6, 20, 12); c.restore(); } }
  function firework(c, T, t0, x, y, col) { const u = T - t0; if (u < 0 || u > 1.1) return; const R = 260 * ease.o(seg(u, 0, .6)), a = 1 - seg(u, .5, 1.1);
    c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const ang = i * TAU / 16; c.beginPath(); c.moveTo(x + cos(ang) * R * .6, y + sin(ang) * R * .6 + 40 * u * u); c.lineTo(x + cos(ang) * R, y + sin(ang) * R + 60 * u * u); c.stroke(); }
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, 30 * (1 - seg(u, 0, .25)), 0, TAU); c.fill(); c.restore(); }
  const CROWN_LAND = B[25];
  function S5b(c, T) {   // close-up: the crown descends 10.3–11.68 (1.4 s) and lands on b25; Japan at the edge: «HOW?!» (b23)
    firework(c, T, B[22], 220, 520, '#FFD23F'); firework(c, T, B[24], 760, 420, '#FF4FD8'); firework(c, T, CROWN_LAND, 480, 330, '#3DFF6E');
    const jk = T - B[23];
    const jp = { id: 'JP', x: 860, y: 1480, r: 230, t: T, flagDraw: jpFlag, sx: 1 - breathe(T, 3) + (jk > 0 ? .05 * pulse(jk, .03, .15) : 0), sy: 1 + breathe(T, 3), rot: -.1,
      look: [-.9, -.6], brow: 'worried', wide: jk > 0 ? .9 : .4, jit: jk > 0 ? [3 * sin(T * 70), 2 * cos(T * 60)] : [0, 0], mouth: jk > 0 && jk < .55 ? 'roarT' : 'tightT', mouthK: 1.1,
      props: [jpHair], over: [jpSuit, sweat(-.6, -.42, 1), shakeLines(jk > 0 ? 1 : 0, T), hand(-1, -1.2, -.5, -1.2, 'open', { bend: -25 }), hand(1, 1.2, -.5, 1.2, 'open', { bend: 25 })] };
    FUF.ball(c, jp);
    pop(c, 'HOW?!', 515, 640, T, B[23], SB[6], { fill: '#FF4FD8', rot: .14, size: 100 });
    const land = pulse(T - CROWN_LAND, .03, .12), cr = sm(T, SB[5] + .02, CROWN_LAND);
    const b = india(c, T, { x: 380, y: 1420, r: IN_R[5], sqx: 1 + .1 * land, sqy: 1 - .12 * land, look: T < CROWN_LAND ? [0, -1] : [.4, -.2], brow: 'up', happy: T > CROWN_LAND + .1 ? 1 : 0,
      lid: 0, wide: T < CROWN_LAND ? .4 : 0, mouth: T < CROWN_LAND ? 'hmP' : 'smileT', over: [inRoyal, hand(-1, -1.2, -.2, -1.0, 'open', { bend: -20 }), hand(1, 1.2, -.2, 1.0, 'open', { bend: 20 })] });
    const top = 1420 - 2 * IN_R[5] * (1 - .12 * land);
    c.save(); c.translate(380, lerp(560, top + 30, cr)); c.rotate(.15 * (1 - cr) * sin(T * 6)); crownShape(c, 1.0, T); if (window.TL) { TL.box(c, 'crown', -110, -110, 110, 0); TL.obj(c, 'crown', 0, -50, 100); } c.restore();
    if (T < CROWN_LAND) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(380, lerp(560, top, cr) - 50, 0, 380, lerp(560, top, cr) - 50, 260); g.addColorStop(0, 'rgba(255,230,120,.5)'); g.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = g; c.fillRect(0, 200, 1080, 1200); c.restore(); }
    confetti(c, T, CROWN_LAND);
    rank(c, 380, top - 205, T, [[0, 'GDP: #4']], '#3DFF6E', 70);
    return [b, jp];
  }
  function cape(c, r, b) { const t = b.t || 0; c.save(); c.fillStyle = '#B3122E'; c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.8 * r, -.3 * r);
    c.quadraticCurveTo(-1.5 * r, .6 * r + .05 * r * sin(t * 2), -1.35 * r, 1.05 * r); c.lineTo(1.35 * r, 1.05 * r); c.quadraticCurveTo(1.5 * r, .6 * r + .05 * r * sin(t * 2 + 1), .8 * r, -.3 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 12; i++) { const x = -1.3 * r + i * .236 * r; c.beginPath(); c.arc(x, 1.02 * r, .05 * r, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x, 1.02 * r, .015 * r, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; } c.restore(); }
  function S5c(c, T) {   // royal pose on a podium «#4», slow proud push-in; UK sips angrily (left), Japan trembles (right); fireworks b28
    firework(c, T, B[27], 250, 460, '#FFD23F'); firework(c, T, B[28], 820, 380, '#3DFF6E'); firework(c, T, B[29], 520, 300, '#FF9933');
    // podium
    c.save(); c.fillStyle = '#FFC72C'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(300, 1350, 480, 440, 24); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(320, 1365, 440, 30);
    ART.txt(c, '#4', 540, 1412, { size: 96, stroke: 18, fill: '#FFFFFF' }); c.restore();
    const gb = { id: 'GB', x: 150, y: 1880, r: 175, t: T, flagDraw: gbFlag, sx: 1 - breathe(T, 1), sy: 1 + breathe(T, 1), rot: .12, look: [.8, -.6], brow: 'angry', lid: .45, mouth: 'wavyP', inside: [angerTop(.7)],
      props: [monocle], over: [bowTie, topHat, hand(1, .9, -.05 - .2 * abs(sin(T * 2)), .5, 'grip', { bend: 25 }), (c2, r) => { c2.save(); c2.translate(.82 * r, -.15 * r - .2 * r * abs(sin(T * 2))); teacup(c2, .0042 * r, .2, T, 0); c2.restore(); }] };
    FUF.ball(c, gb);
    const jp = { id: 'JP', x: 950, y: 1880, r: 175, t: T, flagDraw: jpFlag, sx: 1 - breathe(T, 3), sy: 1 + breathe(T, 3), rot: -.12, jit: [3 * sin(T * 60), 2 * cos(T * 70)], look: [-.8, -.6], brow: 'worried', wide: .5, mouth: 'tightT',
      props: [jpHair], over: [jpSuit, sweat(-.6, -.4, 1), sweat(.62, -.3, abs(sin(T * 3))), hand(-1, -.95, .1, -.6, 'pinch', { bend: -10 }), (c2, r) => { c2.save(); c2.translate(-.95 * r, .45 * r); c2.rotate(.25); calc(c2, .0042 * r, T, true); c2.restore(); }] };
    FUF.ball(c, jp);
    const r = IN_R[6], bob = .5 + .5 * sin(T * 2.4);
    const b = india(c, T, { x: 540, y: 1355, r, look: [.0, -.3 + .2 * sin(T * 1.3)], brow: 'sly', lid: .35, happy: T < B[28] ? 1 : 0, mouth: 'smileT', rot: .05 * sin(T * 1.2), sqx: 1 - .015 * bob, sqy: 1 + .015 * bob,
      under: [cape], over: [inRoyal, hand(-1, -1.15, .45, -.4, 'fist', { bend: -10 }), hand(1, 1.2, -.75, 1.3, 'open', { bend: 25 }), (c2, rr) => { c2.save(); c2.translate(0, -.86 * rr); c2.rotate(.04 * sin(T * 2)); crownShape(c2, rr / 230, T); if (window.TL) { TL.box(c2, 'crown', -110, -110, 110, 0); TL.obj(c2, 'crown', 0, -50, 100); } c2.restore(); }] });
    confetti(c, T, CROWN_LAND);
    return [b, gb, jp];
  }
  function S6a(c, T) {   // «IMF 2026: recalculating…» + loading bar; #4 → #5 (b32) → #6 (b34); UK and Japan ride back over India 14.55–15.8
    const lb = seg(T, SB[7] + .05, B[34]);
    c.save(); c.translate(540, 360); if (window.TL) TL.box(c, 'loadbar', -430, -70, 430, 100); c.fillStyle = 'rgba(10,12,30,.78)'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.beginPath(); c.roundRect(-430, -70, 860, 170, 28); c.fill(); c.stroke();
    ART.txt(c, 'IMF 2026: recalculating' + '...'.slice(0, 1 + Math.floor(T * 4) % 3), -400, -10, { size: 50, stroke: 10, fill: '#FFFFFF', align: 'left', shadow: false });
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-380, 38, 760, 34); c.fillStyle = '#FF5A5A'; c.fillRect(-380, 38, 760 * lb, 34); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-380, 38, 760, 34);
    c.restore();
    const ride = sm(T, SB[7] + .1, B[34] - .02), hk5 = T - B[32], hk6 = T - B[34];
    // the UK from the left, Japan from the right: rise from below the frame over India
    const gb = { id: 'GB', x: lerp(-200, 270, ride * ride), y: lerp(2200, 1080, ride), r: 240, t: T, flagDraw: gbFlag, sx: 1 - breathe(T, 1), sy: 1 + breathe(T, 1), rot: lerp(.5, -.05, ride),
      look: [.6, .8], brow: 'sly', lid: .35, mouth: 'smugP', props: [monocle], over: [bowTie, topHat, hand(-1, -1.0, .3, -.4, 'open'), hand(1, 1.0, .2, .4, 'grip'), (c2, r) => { c2.save(); c2.translate(1.08 * r, .05 * r); teacup(c2, .0044 * r, 0, T, 0); c2.restore(); }] };
    const jp = { id: 'JP', x: lerp(1280, 810, ride * ride), y: lerp(2200, 1040, ride), r: 240, t: T, flagDraw: jpFlag, sx: 1 - breathe(T, 3), sy: 1 + breathe(T, 3), rot: lerp(-.5, .05, ride),
      look: [-.6, .8], brow: 'up', lid: .2, mouth: 'flatP', props: [jpHair], over: [jpSuit, hand(-1, -1.0, .2, -.4, 'open'), hand(1, 1.05, .3, .4, 'fist')] };
    const shrink = lerp(1, .82, sm(T, B[32], B[34] + .3)), r = IN_R[7] * shrink, hit = Math.max(pulse(hk5, .03, .15), pulse(hk6, .03, .15));
    const b = india(c, T, { x: 540 + sin(T * 70) * 5 * hit, y: 1700, r, sqx: 1 + .08 * hit, sqy: 1 - .1 * hit, look: T < B[32] ? [0, -.9] : [sin(T * 3) * .4, -.7], brow: T < B[32] ? 'up' : 'worried',
      wide: T < B[32] ? 0 : .8, lid: 0, happy: T < B[32] - .2 ? 1 : 0, mouth: T < B[32] ? 'smileT' : hk5 >= 0 && hk5 < .42 ? 'ohP' : 'hmP',
      over: [inRoyal, sweat(.6, -.45, T > B[32] ? 1 : 0), shakeLines(hit, T), hand(-1, -1.1, .2, -.5, 'open'), hand(1, 1.1, .2, .5, 'open'),
        (c2, rr) => { c2.save(); c2.translate(.06 * rr, -.86 * rr); c2.rotate(.12 * sm(T, B[34], B[35])); crownShape(c2, rr / 230, T); if (window.TL) { TL.box(c2, 'crown', -110, -110, 110, 0); TL.obj(c2, 'crown', 0, -50, 100); } c2.restore(); }] });
    FUF.ball(c, gb); FUF.ball(c, jp);
    rank(c, 540, 1700 - 2.4 * r - 60, T, [[0, 'GDP: #4'], [B[32], 'GDP: #5'], [B[34], 'GDP: #6']], T < B[32] ? '#3DFF6E' : '#FF5A5A', 72);
    return [b, gb, jp];
  }
  function S6b(c, T) {   // UK + Japan together «GG?» (b36); the crown slides off sideways; India shrinks and drops out of the frame 17.2–17.67 → loop
    const gk = T - B[36], gg = gk >= 0 && gk < .5;
    const gb = { id: 'GB', x: 270, y: 1080, r: 240, t: T, flagDraw: gbFlag, sx: 1 - breathe(T, 1) + (gg ? .04 * abs(sin(gk * 14)) : 0), sy: 1 + breathe(T, 1), rot: -.08 + (gg ? .06 * sin(gk * 14) : 0),
      look: [.5, .9], brow: 'sly', lid: gg ? 0 : .35, happy: gg ? 1 : 0, mouth: gg ? 'laughP' : 'smugP', props: [monocle], over: [bowTie, topHat, hand(-1, -1.0, .3, -.4, 'open'), hand(1, 1.0, .2, .4, 'grip'), (c2, r) => { c2.save(); c2.translate(1.08 * r, .05 * r); teacup(c2, .0044 * r, 0, T, 0); c2.restore(); }] };
    const jp = { id: 'JP', x: 810, y: 1040, r: 240, t: T, flagDraw: jpFlag, sx: 1 - breathe(T, 3) + (gg ? .04 * abs(sin(gk * 14 + 1)) : 0), sy: 1 + breathe(T, 3), rot: .08 + (gg ? .06 * sin(gk * 14 + 1) : 0),
      look: [-.5, .9], brow: 'up', lid: gg ? 0 : .3, happy: gg ? 1 : 0, mouth: gg ? 'wheeP' : 'flatP', props: [jpHair], over: [jpSuit, hand(-1, -1.15, .5, 2.2, 'open', { bend: 30 }), hand(1, 1.05, .3, .4, 'fist')] };
    FUF.ball(c, gb); FUF.ball(c, jp);
    pop(c, 'GG?', 540, 560, T, B[36], END + .5, { fill: '#FF9F1C', rot: -.06, size: 140, stroke: 24 });
    const fall = seg(T, B[37], END), shrink = lerp(.82, .62, sm(T, SB[8], B[37])) * lerp(1, .75, fall), r = IN_R[7] * shrink;
    const y = 1700 + 620 * fall * fall, slide = sm(T, SB[8] + .05, B[37]);
    const b = india(c, T, { x: 540 + 20 * fall, y, r, sqx: 1 - .06 * fall, sqy: 1 + .1 * fall, rot: -.15 * slide - .4 * fall, look: [-.4 * slide, -.6], brow: 'worried', wide: .5, lid: 0, mouth: 'hmP',
      over: [inRoyal, sweat(.6, -.45, 1), sweat(-.62, -.3, slide), hand(-1, -1.1, -.2 - .5 * fall, -.9, 'open', { bend: -20 }), hand(1, 1.1, -.2 - .5 * fall, .9, 'open', { bend: 20 }),
        (c2, rr) => { c2.save(); c2.globalAlpha *= 1 - seg(fall, .3, .8); c2.translate(.06 * rr + .9 * rr * slide, -.86 * rr + .6 * rr * slide + 1.2 * rr * fall); c2.rotate(.12 + .9 * slide + 2 * fall); crownShape(c2, rr / 230, T); if (window.TL) { TL.box(c2, 'crown', -110, -110, 110, 0); TL.obj(c2, 'crown', 0, -50, 100); } c2.restore(); }] });
    c.save(); c.globalAlpha = 1 - seg(fall, 0, .45); rank(c, 540 + 20 * fall, y - 2.4 * r - 50, T, [[0, 'GDP: #6']], '#FF5A5A', 66); c.restore();
    return [b, gb, jp];
  }
  const SHOTS = [S1, S2, S3, S4, S5a, S5b, S5c, S6a, S6b];

  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6));
    const si = shotAt(T), cam = camAt(T);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    if (window.TL) TL.cam(cam.z);
    c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.translate(540, 960); c.scale(cam.z, cam.z); c.translate(-cam.cx, -cam.cy);
    bg(c, T, si);
    // lightning along the diagonal seam on the beat
    const lb = lastBolt(T); bolt(c, T, lb, BOLTS.indexOf(lb) + 1, X0 + 60, -120, X1 - 40, 2040);
    SHOTS[si](c, T);
    c.restore();
    // white flash on a bolt (effect)
    const u = T - lb; if (u >= 0 && u < .12) { c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); c.fillStyle = `rgba(255,255,230,${.4 * (1 - u / .12)})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
    // era caption (screen space, always on top)
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0); era(c, T, si);
    // soft vignette
    const g = c.createRadialGradient(540, 960, 700, 540, 960, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(5,0,20,.35)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore();
  }

  const SPEECH = [{ who: 'GB', start: 0, end: 1.5 }, { who: 'JP', start: 0, end: 1.5 }, { who: 'IN', start: B[11], end: B[11] + .45 }, { who: 'GB', start: B[15], end: B[15] + .45 },
    { who: 'IN', start: B[20], end: B[20] + .45 }, { who: 'JP', start: B[23], end: B[23] + .55 }, { who: 'IN', start: B[32], end: B[32] + .42 }, { who: 'GB', start: B[36], end: B[36] + .5 }, { who: 'JP', start: B[36], end: B[36] + .5 }];
  const tlMeta = () => ({ end: END, cuts: SB.slice(1, -1), firstEvent: B[0], title: { present: true, required: true }, speech: SPEECH,
    actions: [{ start: 0, end: 1.5, name: 'giants_laugh' }, { start: B[2] - .1, end: SB[1], name: 'fists_fire' }, { start: SB[1] + .08, end: B[7], name: 'ladder_leap' },
      { start: 4.0, end: SB[3], name: 'pass_france_baguette_drop' }, { start: 5.85, end: B[15], name: 'pass_uk' }, { start: B[15], end: SB[4], name: 'monocle_tea' },
      { start: 8.1, end: B[20], name: 'hair_pass_japan' }, { start: SB[5] + .02, end: CROWN_LAND, name: 'crown_descends' }, { start: SB[6], end: SB[7], name: 'royal_pose' },
      { start: SB[7] + .1, end: B[34], name: 'ride_back_recalc' }, { start: SB[8], end: END, name: 'crown_slides_shrink_drop' }],
    effects: BOLTS.map(b => ({ start: b, end: b + .3, name: 'bolt' })),
    mustSee: [{ id: 'baguette', from: SB[2], to: B[11] + .2, key: true }, { id: 'monocle', from: SB[3], to: B[15], key: true }, { id: 'cup', from: SB[3], to: SB[4], key: true }, { id: 'digits', from: SB[4], to: SB[5], key: true, maxOcc: null }, { id: 'crown', from: CROWN_LAND, to: SB[7], key: true }, { id: 'loadbar', from: SB[7], to: SB[8], maxOcc: null }] });
  return { draw, END, SB, B, tlMeta, camAt };
})();
