// d2/ggez_scenes.js — gg_ez_india_1 v2 «GG EZ! India's GDP» (tasks/gg_ez_india_1_v2.txt, STORYBOARD_gg_ez_india_1.md). 9:16, world 1080×1920 at z 1.
// v2 = FIGHTS: every ~2 s an attack → a lightning bolt runs down the diagonal seam on the beat → the loser's half greys, it flies off → «EZ!».
// 1947 UK knocked off · 1991 India's own money sack bursts · B/W rank crash #10 → #500 → #999 · today's India + her beaten self «HEY!» → MERGE (white silhouette)
// → shades + crown-hoop, Taj Mahal · parade Brazil #10 → Italy #8 → France #7 · IMF 2026 stage: UK + Japan double hit, #4 → #5 → #6, «GG?», drop → loop.
// From the references (notes/refs/gg_ez_usa_ref.mp4, gg_ez_uk_ref.mp4) only the devices (seam, bolt, grey half, words, merge); drawing is ours. No sound.
// All bolts / word pops / rank clicks / cuts sit on beats of tasks/gg_ez_india_music/beats.json (B[] below). v1 (climb story) → d2/ggez_scenes_v1.js.
// Mouths — own sets: IN pressP/smileT/hmP/dizzyP/ohP + yellT (speech); GB smugP/wavyP/gaspP + laughP (speech); JP flatP/tightT + wheeP (speech);
// BR tongueP/ohP/clenchP + grinT (speech); IT lickP/gaspP/wavyP + smirkT (speech); FR chewT/sideTongueP/puffP.
window.GGE = (() => {
  const { ease, cl, seg, lerp, INK } = ART, { hash, TAU, star } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs, exp = Math.exp;
  // beat grid (beats.json beat_grid_s): B[k]
  const B = [0.116, 0.58, 1.045, 1.509, 1.974, 2.438, 2.902, 3.367, 3.808, 4.272, 4.737, 5.201, 5.666, 6.13, 6.571, 7.036, 7.5, 7.964, 8.429, 8.893,
    9.358, 9.822, 10.286, 10.751, 11.215, 11.68, 12.144, 12.608, 13.05, 13.491, 13.955, 14.42, 14.884, 15.348, 15.813, 16.277, 16.742, 17.206, 17.67];
  const END = B[38];
  const ob = (c, id, x, y, r) => { if (window.TL) TL.obj(c, id, x, y, r); };
  const bx = (c, id, x0, y0, x1, y1) => { if (window.TL) TL.box(c, id, x0, y0, x1, y1); };
  const sm = (T, a, b) => ease.io(seg(T, a, b));
  const pulse = (u, a = .05, d = .15) => u < 0 ? 0 : u < a ? u / a : exp(-(u - a) / d);
  const blink = (t, s) => { const u = (t + s * 1.7) % (2.6 + s % .8); return u < .08 ? 1 : 0; };
  const breathe = (T, s = 0) => .02 * sin(T * 2.8 + s);
  const GL = FUF.glove;
  const hand = () => () => {};   // owner 10.12 (2): no hands anywhere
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

  // ================= v2 extras: flags, outfits, props =================
  function brFlag(c, r) {
    c.fillStyle = '#009C3B'; c.fillRect(-1.3 * r, -1.3 * r, 2.6 * r, 2.6 * r);
    c.fillStyle = '#FFDF00'; c.beginPath(); c.moveTo(-.94 * r, 0); c.lineTo(0, -.68 * r); c.lineTo(.94 * r, 0); c.lineTo(0, .68 * r); c.closePath(); c.fill();
    c.save(); c.fillStyle = '#002776'; c.beginPath(); c.arc(0, 0, .4 * r, 0, TAU); c.fill(); c.clip();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = .075 * r; c.beginPath(); c.arc(-.1 * r, 1.05 * r, 1.12 * r, -2.2, -.9); c.stroke();
    c.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc((-.25 + hash(i * 5) * .5) * r, (.08 + hash(i * 7) * .22) * r, (.014 + .01 * hash(i)) * r, 0, TAU); c.fill(); }
    c.restore();
  }
  function itFlag(c, r) { const w = 2.7 * r; c.fillStyle = '#009246'; c.fillRect(-w / 2, -1.3 * r, w / 3, 2.6 * r); c.fillStyle = '#FFFFFF'; c.fillRect(-w / 6, -1.3 * r, w / 3, 2.6 * r); c.fillStyle = '#CE2B37'; c.fillRect(w / 6, -1.3 * r, w / 3, 2.6 * r); }
  // BRAZIL: yellow football jersey collar with green trim + a little number
  function brJersey(c, r) {
    clipBall(c, r, () => { c.fillStyle = '#FFDF00'; c.fillRect(-r, .68 * r, 2 * r, .32 * r); c.fillStyle = '#009C3B'; c.fillRect(-r, .68 * r, 2 * r, .05 * r); });
    c.strokeStyle = INK; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(-.73 * r, .68 * r); c.lineTo(.73 * r, .68 * r); c.stroke();
    c.fillStyle = '#009C3B'; c.beginPath(); c.moveTo(-.16 * r, .68 * r); c.lineTo(0, .84 * r); c.lineTo(.16 * r, .68 * r); c.closePath(); c.fill(); c.lineWidth = .02 * r; c.stroke(); }
  // BRAZIL: a green-yellow headband (sweatband)
  function brBand(c, r) { c.save(); c.beginPath(); c.arc(0, 0, r * 1.004, 0, TAU); c.clip(); c.fillStyle = '#FFDF00'; c.beginPath(); c.moveTo(-r, -.56 * r); c.quadraticCurveTo(0, -.72 * r, r, -.56 * r); c.lineTo(r, -.4 * r); c.quadraticCurveTo(0, -.56 * r, -r, -.4 * r); c.closePath(); c.fill();
    c.fillStyle = '#009C3B'; c.beginPath(); c.moveTo(-r, -.5 * r); c.quadraticCurveTo(0, -.66 * r, r, -.5 * r); c.lineTo(r, -.46 * r); c.quadraticCurveTo(0, -.62 * r, -r, -.46 * r); c.closePath(); c.fill(); c.restore(); }
  // a football (world/ball coords at x, y, radius R)
  function football(c, x, y, R, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.save(); c.clip();
    const pent = (px, py, s, a) => { c.beginPath(); for (let i = 0; i < 5; i++) { const t = a + i * TAU / 5; c.lineTo(px + cos(t) * s, py + sin(t) * s); } c.closePath(); c.fill(); };
    c.fillStyle = '#16161C'; pent(0, 0, .38 * R, -PI / 2); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5 + PI / 5; pent(cos(a) * 1.0 * R, sin(a) * 1.0 * R, .34 * R, a); }
    c.strokeStyle = '#16161C'; c.lineWidth = .05 * R; for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; c.beginPath(); c.moveTo(cos(a) * .38 * R, sin(a) * .38 * R); c.lineTo(cos(a) * .72 * R, sin(a) * .72 * R); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.arc(.25 * R, .25 * R, R, 0, TAU); c.arc(.1 * R, .1 * R, R, 0, TAU, true); c.fill('evenodd');
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-.4 * R, -.45 * R, .18 * R, .1 * R, -.6, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = INK; c.lineWidth = .08 * R; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
    if (window.TL) { TL.box(c, 'football', -R, -R, R, R); TL.obj(c, 'football', 0, 0, R); }
    c.restore(); }
  // INDIA (modern): dark sunglasses — black lenses with a white glint; `tilt` knocks them crooked
  const shades = (tilt = 0, drop = 0) => (c, r) => { c.save(); c.translate(0, drop * r); c.rotate(tilt);
    for (const s of [-1, 1]) { const ex = s * .31 * r, ey = -.13 * r; c.fillStyle = '#0E0E14'; c.strokeStyle = INK; c.lineWidth = .04 * r; c.beginPath(); c.roundRect(ex - .22 * r, ey - .14 * r, .44 * r, .28 * r, [.04 * r, .04 * r, .14 * r, .14 * r]); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(ex - .12 * r, ey - .1 * r); c.lineTo(ex - .03 * r, ey - .1 * r); c.lineTo(ex - .14 * r, ey + .08 * r); c.lineTo(ex - .2 * r, ey + .08 * r); c.closePath(); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = .05 * r; c.beginPath(); c.moveTo(-.1 * r, -.2 * r); c.quadraticCurveTo(0, -.25 * r, .1 * r, -.2 * r); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * .52 * r, -.2 * r); c.lineTo(s * .9 * r, -.26 * r); c.stroke(); }
    c.restore(); };
  // INDIA (after the morph): a golden crown-hoop (circlet) with three points and an emerald; b.hoopOff → flies off (handled by the caller)
  function hoop(c, r, t) { c.save(); c.translate(0, -.74 * r); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .03 * r;
    const g = c.createLinearGradient(0, -.3 * r, 0, .1 * r); g.addColorStop(0, '#FFF2A0'); g.addColorStop(.5, '#FFC72C'); g.addColorStop(1, '#C98A12'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-.62 * r, .1 * r); c.quadraticCurveTo(0, -.06 * r, .62 * r, .1 * r); c.lineTo(.6 * r, -.06 * r);
    for (const [x, y] of [[.34, -.12], [.22, -.2], [.1, -.14], [0, -.34], [-.1, -.14], [-.22, -.2], [-.34, -.12]]) c.lineTo(x * r, y * r);
    c.lineTo(-.6 * r, -.06 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2E9B4E'; c.beginPath(); c.ellipse(0, -.05 * r, .07 * r, .085 * r, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#D7263D'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * .36 * r, .0, .04 * r, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(-.02 * r, -.09 * r, .022 * r, 0, TAU); c.fill();
    const k = abs(sin(t * 3)); if (k > .5) glint(c, .22 * r, -.2 * r, .09 * r * k);
    if (window.TL) { TL.box(c, 'hoop', -.62 * r, -.34 * r, .62 * r, .1 * r); TL.obj(c, 'hoop', 0, -.1 * r, .62 * r); }
    c.restore(); }
  // X eyes (knocked out): hides the normal eyes (b.hideL/R) and draws white eyes with a cross
  const xEyes = k => (c, r) => { if (k <= 0) return; c.save(); c.lineCap = 'round';
    for (const s of [-1, 1]) { const ex = s * .3 * r, ey = -.12 * r; c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = .035 * r; c.beginPath(); c.ellipse(ex, ey, .16 * r, .19 * r, 0, 0, TAU); c.fill(); c.stroke();
      c.lineWidth = .055 * r; const d = .09 * r * k; c.beginPath(); c.moveTo(ex - d, ey - d); c.lineTo(ex + d, ey + d); c.moveTo(ex + d, ey - d); c.lineTo(ex - d, ey + d); c.stroke(); }
    c.restore(); };
  // tears: streams down both cheeks + falling drops
  const tears = (k, t) => (c, r) => { if (k <= 0) return; c.save(); c.globalAlpha *= k; c.lineCap = 'round';
    for (const s of [-1, 1]) { const x0 = s * .32 * r, y0 = .05 * r; c.strokeStyle = 'rgba(120,200,255,.95)'; c.lineWidth = .07 * r; c.beginPath(); c.moveTo(x0, y0);
      for (let i = 1; i <= 6; i++) { const u = i / 6; c.lineTo(x0 + s * (.05 + .1 * u) * r + .015 * r * sin(t * 12 + i), y0 + u * .6 * r); } c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .02 * r; c.stroke();
      for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i / 3 + (s > 0 ? .5 : 0)) % 1; c.fillStyle = 'rgba(120,200,255,.95)'; c.beginPath(); c.arc(x0 + s * .16 * r, y0 + .62 * r + u * .5 * r, .04 * r * (1 - u * .4), 0, TAU); c.fill(); } }
    c.restore(); };
  // cracks (damage piles up until the morph): jagged ink lines from the upper right
  const cracks = k => (c, r) => { if (k <= 0) return; c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'miter';
    const P = [[.95, -.35], [.7, -.3], [.62, -.12], [.48, -.08], [.4, .1]], Q = [[.7, -.3], [.66, -.55], [.5, -.68]], R2 = [[-.6, -.8], [-.5, -.6], [-.62, -.48], [-.5, -.36]];
    for (const L of [P, Q, R2]) { const n = Math.max(2, Math.ceil(L.length * k)); c.lineWidth = .035 * r; c.beginPath(); L.slice(0, n).forEach(([x, y], i) => i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .012 * r; c.stroke(); c.strokeStyle = INK; }
    c.restore(); };
  // a crossed sticking plaster (band-aid) on the forehead
  const plaster = (x = -.42, y = -.6) => (c, r) => { c.save(); c.translate(x * r, y * r); for (const a of [.6, -.6]) { c.save(); c.rotate(a); c.fillStyle = '#F2C9A0'; c.strokeStyle = INK; c.lineWidth = .02 * r; c.beginPath(); c.roundRect(-.22 * r, -.065 * r, .44 * r, .13 * r, .06 * r); c.fill(); c.stroke();
    c.fillStyle = '#E0AE80'; c.fillRect(-.07 * r, -.05 * r, .14 * r, .1 * r); c.fillStyle = 'rgba(120,70,30,.5)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-.04 * r + (i % 2) * .08 * r, -.025 * r + (i > 1 ? .05 * r : 0), .008 * r, 0, TAU); c.fill(); } c.restore(); } c.restore(); };
  // the rupee sign drawn with strokes (no font glyph needed)
  function rupee(c, s) { c.save(); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#7A4A00'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(-26, -34); c.lineTo(26, -34); c.moveTo(-26, -14); c.lineTo(26, -14); c.moveTo(-22, -34); c.quadraticCurveTo(22, -34, 18, -14); c.quadraticCurveTo(12, 4, -22, 4); c.lineTo(18, 40); c.stroke(); c.restore(); }
  // India's money sack (1991 pride) — bursts on the bolt: torn sack + coins and notes fly out
  function sack(c, x, y, s, T, burst) { c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6;
    if (burst <= 0) {
      const g = c.createLinearGradient(-120, -100, 120, 140); g.addColorStop(0, '#D8B27A'); g.addColorStop(1, '#8A6232'); c.fillStyle = g;
      c.beginPath(); c.moveTo(-40, -110); c.quadraticCurveTo(-150, -40, -130, 60); c.quadraticCurveTo(-110, 150, 0, 150); c.quadraticCurveTo(110, 150, 130, 60); c.quadraticCurveTo(150, -40, 40, -110); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#C79A5A'; c.beginPath(); c.moveTo(-40, -110); c.lineTo(-60, -160); c.quadraticCurveTo(0, -140, 60, -160); c.lineTo(40, -110); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#B3122E'; c.lineWidth = 12; c.beginPath(); c.moveTo(-46, -112); c.quadraticCurveTo(0, -98, 46, -112); c.stroke(); c.strokeStyle = INK; c.lineWidth = 6;
      c.fillStyle = '#FFD23F'; c.beginPath(); c.arc(0, 30, 62, 0, TAU); c.fill(); c.stroke(); c.save(); c.translate(0, 30); rupee(c, 1.1); c.restore();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-70, -10, 16, 44, .3, 0, TAU); c.fill();
      // coins peeking over the rim
      c.fillStyle = '#FFC72C'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(-30 + i * 30, -158 - 6 * sin(T * 6 + i), 20, 9, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); }
      if (window.TL) { TL.box(c, 'sack', -150, -170, 150, 150); TL.obj(c, 'sack', 0, 0, 150); }
    } else {
      // torn rags flying apart
      const u = ease.o(cl(burst * 2));
      c.fillStyle = '#B48B52';
      for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * .7, d = 60 + 260 * u; c.save(); c.translate(cos(a) * d, sin(a) * d + 500 * burst * burst); c.rotate(a + 4 * burst); c.beginPath(); c.moveTo(-50, -30); c.lineTo(40, -40); c.lineTo(55, 20); c.lineTo(10, 45); c.lineTo(-45, 25); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    }
    c.restore(); }
  function coins(c, x, y, u, n = 18) { if (u <= 0 || u > 1.4) return; c.save(); c.lineWidth = 4; c.strokeStyle = INK;
    for (let i = 0; i < n; i++) { const a = -PI / 2 + (hash(i * 3) - .5) * 2.6, v = 600 + 700 * hash(i * 7), px = x + cos(a) * v * u, py = y + sin(a) * v * u + 1300 * u * u;
      c.save(); c.translate(px, py); c.rotate(u * 10 + i); c.scale(1, .35 + .65 * abs(sin(u * 12 + i))); c.fillStyle = i % 4 === 0 ? '#9BE38A' : '#FFC72C';
      if (i % 4 === 0) { c.beginPath(); c.rect(-34, -18, 68, 36); c.fill(); c.stroke(); } else { c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
    c.restore(); }
  // the Taj Mahal silhouette (pale, glowing) — symbol behind the morphed hero
  function taj(c, x, y, s, a) { if (a <= 0) return; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= a;
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -260, 20, 0, -260, 620); g.addColorStop(0, 'rgba(255,240,210,.55)'); g.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = g; c.fillRect(-700, -900, 1400, 1300); c.restore();
    const P = new Path2D();
    P.rect(-520, 0, 1040, 60);                                    // plinth
    P.rect(-300, -300, 600, 300);                                  // main hall
    P.moveTo(-200, -300); P.bezierCurveTo(-260, -480, -120, -560, 0, -640); P.bezierCurveTo(120, -560, 260, -480, 200, -300); P.closePath();   // onion dome
    P.rect(-6, -720, 12, 90); P.moveTo(0, -735); P.arc(0, -735, 14, 0, TAU);                                                               // finial
    for (const sx of [-1, 1]) { P.moveTo(sx * 250 - 60, -300); P.bezierCurveTo(sx * 250 - 70, -360, sx * 250 - 20, -400, sx * 250, -420); P.bezierCurveTo(sx * 250 + 20, -400, sx * 250 + 70, -360, sx * 250 + 60, -300); P.closePath();  // chhatris
      P.rect(sx * 460 - 22, -460, 44, 460); P.moveTo(sx * 460 - 34, -460); P.bezierCurveTo(sx * 460 - 30, -510, sx * 460, -530, sx * 460, -545); P.bezierCurveTo(sx * 460, -530, sx * 460 + 30, -510, sx * 460 + 34, -460); P.closePath(); }   // minarets
    c.fillStyle = 'rgba(255,250,240,.42)'; c.fill(P);
    c.fillStyle = 'rgba(120,60,20,.18)'; c.beginPath(); c.moveTo(-70, 0); c.lineTo(-70, -170); c.quadraticCurveTo(0, -260, 70, -170); c.lineTo(70, 0); c.closePath(); c.fill();  // the iwan arch
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 190 - 40, 0); c.lineTo(sx * 190 - 40, -110); c.quadraticCurveTo(sx * 190, -160, sx * 190 + 40, -110); c.lineTo(sx * 190 + 40, 0); c.closePath(); c.fill(); }
    c.restore(); }

  // ================= colours =================
  const hx = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const mixC = (a, b, u) => { const A = hx(a), Bc = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, Bc[i], u)).toString(16).padStart(2, '0')).join(''); };
  const COL = { IN: ['#FFB04A', '#E0700E'], GB: ['#3157D8', '#0B1660'], INg: ['#2FD06A', '#0B6A2A'], BR: ['#FFE03A', '#13A048'], IT: ['#2EBD5B', '#D4213D'], FR: ['#2E6BFF', '#E63946'],
    SOLO: ['#FFA53A', '#D9480F'], JP: ['#FFFFFF', '#D7263D'] };

  // ================= shots (cuts on beats) =================
  // S1 1947 UK · S2 1991 sack · S3 crash B/W · S4 «HEY!» · S5 merge · S6 morph + Brazil · S7 Italy · S8 France · S9 IMF ride-in + hit · S10 «GG?» + drop
  const SB = [0, B[4], B[8], B[11], B[15], B[18], B[22], B[26], B[30], B[35], END];
  const SH = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10'];
  const shotAt = T => { for (let i = 0; i < SH.length; i++) if (T < SB[i + 1]) return i; return SH.length - 1; };
  const ERA = ['1947', '1991', '1991', '2025', '2025', '2025', '2025', '2025', '2026', '2026'];
  // hits: bolt along the seam (or the final impact), power grows fight to fight
  const HITS = [{ t: B[2], p: 1 }, { t: B[6], p: 1 }, { t: B[20], p: 1.1 }, { t: B[24], p: 1.25 }, { t: B[28], p: 1.45 }, { t: B[31], p: 1.7, impact: true }];
  const lastHit = T => { let h = null; for (const x of HITS) if (x.t <= T) h = x; return h; };
  // parade rivals: [sweep start, hit]
  const PAR = [{ id: 'BR', t0: B[18], hit: B[20], end: SB[6] }, { id: 'IT', t0: B[22], hit: B[24], end: SB[7] }, { id: 'FR', t0: B[26], hit: B[28], end: SB[8] }];

  // ================= background: diagonal split — a LIVE seam =================
  // owner 10.12 (2): the seam runs through the screen centre and comes back there at rest; between hits it breathes a little; on a hit it bends towards the one
  // knocked away, vibrates ~0.4 s (decaying) while the bolt + sparks run along it, then settles. Rest line: x = seamX(y, h); h = H0 → through (540, 960).
  const SLOPE = 1480 / 1400;
  const seamX = (y, h) => -200 + h + (y - 300) * SLOPE;
  const H0 = 540 + 200 - 660 * SLOPE;
  const DL = Math.hypot(1400, 1480), DX = 1400 / DL, DY = 1480 / DL, NX = 1480 / DL, NY = -1400 / DL;   // along the seam (down-right) / its normal into the rival half (up-right)
  const SEAM = { T: 0, hit: null };
  function seamOff(s) { const T = SEAM.T; let o = 6 * sin(T * 2.3 + s * .004) + 4 * sin(T * 3.9 - s * .006);
    const H = SEAM.hit; if (H) { const u = T - H.t; if (u >= 0 && u < .45) o += H.sign * 105 * H.p * exp(-u / .1) * cos(u * TAU * 7.5) * exp(-(((s - H.s) / 560) ** 2)); }
    return o; }
  const seamP = (s, h) => { const o = seamOff(s), x0 = seamX(960, h); return [x0 + DX * s + NX * o, 960 + DY * s + NY * o]; };
  const P0 = s => [540 + DX * s, 960 + DY * s];   // the seam point at s, at rest
  function halfPath(c, h, side) { const pts = []; for (let s = -2700; s <= 2700; s += 60) pts.push(seamP(s, h)); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    const k = side > 0 ? 6000 : -6000, a = pts[pts.length - 1], b = pts[0]; c.lineTo(a[0] + NX * k, a[1] + NY * k); c.lineTo(b[0] + NX * k, b[1] + NY * k); c.closePath(); }
  function fillHalf(c, T, cols, h, side, grey) {
    c.save(); if (h > -5000) { halfPath(c, h, side); c.clip(); }
    const g = c.createLinearGradient(side > 0 ? 1080 : 0, side > 0 ? 0 : 1920, side > 0 ? 300 : 800, side > 0 ? 1200 : 700); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(-1500, -1500, 4100, 4900);
    // slow light streaks (life)
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const u = ((T * .08 + i / 3 + (side > 0 ? .17 : 0)) % 1), x = lerp(-600, 1700, u); const gg = c.createLinearGradient(-160, 0, 160, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.5, 'rgba(255,255,255,.08)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.translate(x, 960); c.rotate(.75); c.fillStyle = gg; c.fillRect(-160, -2400, 320, 4800); c.restore(); }
    // the loser's half goes grey (saturation ~0.7 → ~0.3) and darker
    if (grey > 0) { c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${.72 * grey})`; c.fillRect(-1500, -1500, 4100, 4900); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(10,10,20,${.3 * grey})`; c.fillRect(-1500, -1500, 4100, 4900); }
    c.restore(); }
  function seamGlow(c, h, a = 1) { const pts = []; for (let s = -1500; s <= 1500; s += 40) pts.push(seamP(s, h)); c.save(); c.globalAlpha *= a; c.lineJoin = 'round'; c.lineCap = 'round';
    const line = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
    for (const [w, col] of [[150, 'rgba(255,255,255,.07)'], [70, 'rgba(255,255,255,.12)'], [24, 'rgba(255,255,255,.2)'], [5, 'rgba(255,255,255,.85)']]) { c.strokeStyle = col; c.lineWidth = w; line(); } c.restore(); }
  function sparkles(c, T, seed) { c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 22; i++) { const x = hash(i * 7 + seed) * 1180 - 50, y = (hash(i * 13) * 2100 - T * (30 + 40 * hash(i))) % 2100, yy = y < -100 ? y + 2100 : y, R = 8 + 22 * hash(i * 3);
      const g = c.createRadialGradient(x, yy, 0, x, yy, R); g.addColorStop(0, `rgba(255,255,255,${.16 + .12 * sin(T * 2 + i)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - R, yy - R, 2 * R, 2 * R); }
    c.restore(); }
  // background state per shot: hero half colours A, rival layers [{cols, h, grey}], morph location, dark stage k
  function bgState(T, si) {
    const sw = (t0) => 2000 * (1 - ease.o(seg(T, t0, t0 + .3)));   // a rival half sweeps in over 0.3 s
    if (si === 0) return { A: COL.IN, gA: .55 * sm(T, B[2], B[2] + .25), L: [{ cols: COL.GB, h: H0, grey: 0 }] };
    if (si === 1) return { A: COL.IN, gA: sm(T, B[6], B[6] + .25), L: [{ cols: COL.JP, h: H0 + sw(SB[1]), grey: 0 }] };
    if (si === 2) return { A: COL.IN, gA: 1, L: [{ cols: COL.JP, h: H0, grey: 0 }] };
    if (si === 3) return { A: COL.IN, gA: .85, L: [{ cols: COL.INg, h: H0, grey: 0 }] };
    if (si === 4) return { morph: 1 };
    if (si >= 5 && si <= 7) {
      const P = PAR[si - 5], L = [];
      if (si > 5) L.push({ cols: COL[PAR[si - 6].id], h: H0, grey: 1 });
      L.push({ cols: COL[P.id], h: H0 + sw(P.t0), grey: sm(T, P.hit, P.hit + .25) });
      return { A: COL.IN, L };
    }
    return { A: COL.IN, L: [{ cols: COL.FR, h: H0, grey: 1 }], dark: si === 8 ? sm(T, SB[8], SB[8] + .25) : 1 };
  }
  function bg(c, T, si) {
    const S = bgState(T, si);
    if (S.morph) { morphBg(c, T); return; }
    if ((S.dark || 0) < 1) {
      fillHalf(c, T, S.A, -9999, 1, S.gA || 0);   // h −9999 → the whole frame is the hero half
      for (const Ly of S.L) { fillHalf(c, T, Ly.cols, Ly.h, 1, Ly.grey); }
      const top = S.L[S.L.length - 1]; if (top.h < 1500) seamGlow(c, top.h);
      sparkles(c, T, si);
    }
    if (S.dark > 0) { c.save(); c.globalAlpha = S.dark; stage(c, T); c.restore(); }
  }
  // the MORPH location (full screen, no seam): a dark violet stage, the glowing Taj Mahal, rotating light rays
  function morphBg(c, T) { const k = seg(T, SB[4], SB[5]), bl = T >= B[17] ? exp(-(T - B[17]) / .45) : 0;
    const g = c.createRadialGradient(540, 1000, 60, 540, 1000, 1300); g.addColorStop(0, mixC('#2A1458', '#5A3496', bl)); g.addColorStop(.55, '#120828'); g.addColorStop(1, '#05020C'); c.fillStyle = g; c.fillRect(-500, -500, 2100, 2900);
    const ra = .35 + .4 * k + .5 * bl;
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(540, 1050); c.rotate(T * .35);
    for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); const gg = c.createLinearGradient(0, 0, 0, -1500); gg.addColorStop(0, `rgba(255,214,140,${.22 * ra})`); gg.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = gg; c.beginPath(); c.moveTo(0, 0); c.lineTo(-80, -1500); c.lineTo(80, -1500); c.closePath(); c.fill(); }
    c.restore();
    taj(c, 540, 1600, 1.05, .55 + .45 * k);
    sparkles(c, T, 4);
  }
  // the final: a dark red stage with a pool of light on the floor (frame ~40 % darker), embers rise
  function stage(c, T) {
    const g = c.createRadialGradient(540, 1150, 80, 540, 1150, 1300); g.addColorStop(0, '#8A1424'); g.addColorStop(.6, '#4A0812'); g.addColorStop(1, '#1A0206'); c.fillStyle = g; c.fillRect(-500, -500, 2100, 2900);
    // curtain folds at the sides
    c.save(); for (let i = 0; i < 8; i++) { const x = i < 4 ? -40 + i * 55 : 1120 - (i - 3) * 55, w = 40 + 6 * sin(T * 1.2 + i); const gg = c.createLinearGradient(x - w, 0, x + w, 0); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(.5, 'rgba(0,0,0,.28)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - w, -200, 2 * w, 2400); } c.restore();
    // light cone + floor pool
    c.save(); c.globalCompositeOperation = 'lighter'; const cg = c.createLinearGradient(0, 0, 0, 1800); cg.addColorStop(0, 'rgba(255,200,160,.16)'); cg.addColorStop(1, 'rgba(255,200,160,.03)'); c.fillStyle = cg;
    c.beginPath(); c.moveTo(440, -100); c.lineTo(640, -100); c.lineTo(1000, 1640); c.lineTo(80, 1640); c.closePath(); c.fill();
    const fg = c.createRadialGradient(540, 1600, 20, 540, 1600, 520); fg.addColorStop(0, 'rgba(255,190,150,.45)'); fg.addColorStop(1, 'rgba(255,190,150,0)'); c.fillStyle = fg; c.save(); c.translate(540, 1600); c.scale(1, .28); c.translate(-540, -1600); c.fillRect(0, 1000, 1080, 1200); c.restore(); c.restore();
    // floor line
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-200, 1640, 1500, 500);
  }
  function embers(c, T, t0, n) { c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const sp = 160 + 220 * hash(i * 5), x = hash(i * 11) * 1100 - 10 + 40 * sin(T * 1.7 + i), y = 1980 - ((T - t0) * sp + hash(i * 3) * 2000) % 2100, R = 5 + 9 * hash(i * 2);
      const a = .5 + .5 * sin(T * 9 + i * 2); const g = c.createRadialGradient(x, y, 0, x, y, R * 3); g.addColorStop(0, `rgba(255,${170 + 60 * hash(i)},60,${.9 * a})`); g.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = g; c.fillRect(x - R * 3, y - R * 3, R * 6, R * 6); }
    c.restore(); }

  // ================= lightning along the (bending) seam: full on the contact frame, branches, glow + sparks from the contact point and along the seam =================
  function bolt(c, T, H, h, seed, sp) {
    const u = T - H.t; if (u < 0 || u > .34) return; const a = u < .1 ? 1 : 1 - (u - .1) / .24, P = H.p;
    const n = 18, pts = []; for (let i = 0; i <= n; i++) { const q = seamP(lerp(-1500, 1500, i / n), h), j = (i === 0 || i === n) ? 0 : (hash(seed * 31 + i + Math.floor(u * 30) * 7) - .5) * 110; pts.push([q[0] + NX * j, q[1] + NY * j]); }
    c.save(); c.globalAlpha = a; c.lineJoin = 'miter'; c.lineCap = 'round';
    const line = sub => { c.beginPath(); sub.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
    c.save(); c.globalCompositeOperation = 'lighter'; for (const [w, col] of [[110 * P, 'rgba(255,220,60,.16)'], [52 * P, 'rgba(255,230,80,.32)']]) { c.strokeStyle = col; c.lineWidth = w; line(pts); } c.restore();
    for (const [w, col] of [[22 * P, 'rgba(255,232,70,.95)'], [8 * P, '#FFFFFF']]) { c.strokeStyle = col; c.lineWidth = w; line(pts); }
    for (let k = 0; k < 4; k++) { const i0 = 3 + Math.floor(hash(seed * 7 + k) * (n - 6)); const [x0, y0] = pts[i0], sd = k % 2 ? 1 : -1;
      const br = [[x0, y0], [x0 + sd * 90, y0 + 50], [x0 + sd * 70, y0 + 130], [x0 + sd * 150, y0 + 190]]; c.strokeStyle = 'rgba(255,240,120,.9)'; c.lineWidth = 9 * P; line(br); c.strokeStyle = '#FFFFFF'; c.lineWidth = 3 * P; line(br); }
    if (sp) { c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.globalAlpha = 1;
      const f = 1 - u / .34;
      for (let i = 0; i < 26; i++) { const an = hash(seed * 13 + i) * TAU, v = 500 + 900 * hash(seed * 7 + i * 3), d = 30 + v * u, x = sp.x + cos(an) * d, y = sp.y + sin(an) * d + 900 * u * u, L = 26 + 40 * hash(i);
        c.strokeStyle = `rgba(255,${200 + Math.floor(55 * hash(i * 5))},120,${f})`; c.lineWidth = 7 * P; c.beginPath(); c.moveTo(x, y); c.lineTo(x - cos(an) * L, y - sin(an) * L); c.stroke(); }
      // sparks running along the seam both ways from the contact
      if (sp.s !== undefined) for (let i = 0; i < 12; i++) { const sd = i % 2 ? 1 : -1, s = sp.s + sd * (120 + 2600 * u * (.5 + .5 * hash(seed + i))), q = seamP(s, h), R = (10 + 10 * hash(i * 9)) * P;
        const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], R * 3); g.addColorStop(0, `rgba(255,250,200,${f})`); g.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = g; c.fillRect(q[0] - R * 3, q[1] - R * 3, R * 6, R * 6); }
      c.restore(); }
    c.restore();
  }

  // ================= words + labels =================
  function pop(c, s, x, y, T, t0, t1, o = {}) {
    if (T < t0 || T > t1) return; const a = t0 <= 0 ? 1 : seg(T, t0, t0 + .2), out = seg(T, t1 - .1, t1);
    const k = a < .7 ? ease.o(a / .7) * 1.12 : lerp(1.12, 1, ease.io((a - .7) / .3));    // 0 → 112 % → 100 %
    c.save(); c.globalAlpha = 1 - out; c.translate(x, y); c.rotate((o.rot || 0) * (1.6 - .6 * a) + .03 * sin((T - t0) * 6)); c.scale(k * (1 - .25 * out), k * (1 - .25 * out));
    ART.txt(c, s, 0, 0, { size: o.size || 110, stroke: o.stroke || 22, fill: o.fill || '#FFFFFF' }); c.restore();
  }
  // rank text with «РАЗЛОМ ЦИФРЫ» on change, jerk on a hit, optional green flash
  function rank(c, x, y, T, steps, col = '#FFFFFF', size = 70, o = {}) {
    let cur = steps[0][1], prev = null, tc = -9;
    for (const [t, v] of steps) if (T >= t) { prev = cur; cur = v; tc = t; }
    const u = T - tc, k = u < .25 && tc > 0 ? ease.back(seg(u, 0, .25)) : 1, sw = 1 + .25 * pulse(u, .05, .15);
    if (prev && prev !== cur && u < .3) { const f = seg(u, 0, .3); for (const sd of [-1, 1]) { c.save(); c.translate(x + sd * 150 * ease.o(f), y - 150 * ease.o(f)); c.rotate(sd * .9 * f); c.globalAlpha = 1 - f;
      c.beginPath(); sd < 0 ? c.rect(-400, -120, 400 + 8, 240) : c.rect(-8, -120, 400, 240); c.clip(); ART.txt(c, prev, 0, 0, { size, stroke: size * .2, fill: o.prevCol || col }); c.restore(); } }
    const jt = o.jerk ? o.jerk : 0;
    c.save(); c.translate(x + jt * 14 * sin(T * 90), y - jt * 10); c.rotate(jt * .12 * sin(T * 70)); c.scale(k * sw, k * sw); ART.txt(c, cur, 0, 0, { size, stroke: size * .2, fill: col }); c.restore();
  }
  const jerkAt = (T, t) => T >= t ? exp(-(T - t) / .12) * (T - t < .45 ? 1 : 0) : 0;
  // a red rival rank with its item next to it
  function rivalTag(c, x, y, T, txt, icon, hitT, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; const j = jerkAt(T, hitT);
    c.translate(j * 16 * sin(T * 95), -j * 14); c.rotate(j * .15 * sin(T * 60));
    ART.txt(c, txt, x + 40, y, { size: 70, stroke: 14, fill: '#FF4A4A' });
    c.save(); c.translate(x - 95, y); c.rotate(-.25 + .08 * sin(T * 3)); icon(c); c.restore(); c.restore(); }
  const icBall = c => football(c, 0, 0, 34, 0);
  const icPizza = c => { c.save(); c.scale(.42, .42); FUA.pizza(c, 0, 0, 90, { t: 0 }); c.restore(); };
  const icBag = c => { c.save(); c.rotate(.9); c.scale(.32, .32); baguette(c, 1, false); c.restore(); };
  function era(c, T, si) {
    const t0 = SB[si], s = ERA[si], prevS = si ? ERA[si - 1] : null, a = s !== prevS && si > 0 ? seg(T, t0, t0 + .25) : 1, k = ease.back(a);
    c.save(); c.translate(540, 196); c.scale(k, k); ART.txt(c, s, 0, 0, { size: 140, stroke: 26, fill: '#FFFFFF' }); c.restore();
  }

  // ================= balls =================
  function ballOf(c, T, base, p) { const br = breathe(T, p.s || base.s || 0); const b = Object.assign({ t: T, sx: 1 - br, sy: 1 + br, look: [0, 0], brow: 'flat', lid: blink(T, p.s || 0) }, base, p);
    b.sx *= (p.sqx || 1); b.sy *= (p.sqy || 1); if (p.xe > 0) { b.hideL = b.hideR = true; } FUF.ball(c, b); return b; }
  const IN = (c, T, p) => ballOf(c, T, { id: 'IN', flagDraw: inFlag, mouth: 'pressP' }, p);
  const GBB = (c, T, p) => ballOf(c, T, { id: 'GB', flagDraw: gbFlag, mouth: 'smugP', s: 1 }, p);
  const JPB = (c, T, p) => ballOf(c, T, { id: 'JP', flagDraw: jpFlag, mouth: 'flatP', s: 3 }, p);
  const BRB = (c, T, p) => ballOf(c, T, { id: 'BR', flagDraw: brFlag, mouth: 'tongueP', s: 5 }, p);
  const ITB = (c, T, p) => ballOf(c, T, { id: 'IT', flagDraw: itFlag, mouth: 'lickP', s: 6 }, p);
  const FRB = (c, T, p) => ballOf(c, T, { id: 'FR', flagDraw: frFlag, mouth: 'chewT', s: 2 }, p);
  // the winner's colour washes over the loser for 0.25 s after a hit, half-transparent, like a negative
  function tint(c, b, col, k, wa = .42, sa = .12) { if (k <= 0) return; const R = b.r * Math.max(b.sx || 1, b.sy || 1) * 1.04, cx = b.x, cy = b.y - (b.air || 0) - b.r * (b.sy || 1);
    // owner 10.12: a TRANSLUCENT wash (~40 %) — face, flag and lines stay visible. (Was: white 'difference' at 50 % = every pixel → mid grey = a flat disc.)
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); c.globalCompositeOperation = 'color'; c.globalAlpha = wa * k; c.fillStyle = col; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    if (sa > 0) { c.globalCompositeOperation = 'screen'; c.globalAlpha = sa * k; } else { c.restore(); return; } c.fillStyle = col; c.fillRect(cx - R, cy - R, 2 * R, 2 * R); c.restore(); }
  const tintK = (T, t) => { const u = T - t; return u < 0 ? 0 : u < .2 ? 1 : 1 - seg(u, .2, .3); };
  // grey out a whole ball (the beaten self in S4)
  function greyBall(c, b, k) { const R = b.r * Math.max(b.sx || 1, b.sy || 1) * 1.06, cx = b.x, cy = b.y - b.r * (b.sy || 1);
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${k})`; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(20,20,30,${.18 * k})`; c.fillRect(cx - R, cy - R, 2 * R, 2 * R); c.restore(); }

  // ================= camera =================
  function camAt(T) {
    const si = shotAt(T); let cx = 540, cy = 960, z = 1;
    if (si === 0) z = 1 + .035 * ease.io(seg(T, 0, B[2]));
    if (si === 1) z = 1 + .03 * seg(T, SB[1], SB[2]);
    if (si === 2) { z = 1.1 + .05 * seg(T, SB[2], SB[3]); cx = 470; cy = 1380; }                      // the crash gag: closer, slow push
    if (si === 4) { z = 1 + .06 * seg(T, SB[4], B[17]) + (T >= B[17] ? .05 * exp(-(T - B[17]) / .2) : 0); cy = 1000; }   // morph: slow push + kick on the blast
    if (si === 5) { z = T < B[18] ? 1.05 - .05 * ease.io(seg(T, B[17], B[18])) : 1; }
    if (si === 8) { z = 1.06 + .04 * seg(T, B[31], SB[9]); cy = 1300; }
    if (si === 9) { z = 1.06 + .03 * seg(T, SB[9], END); cy = 1350; }
    // thump + shake on every hit (effect), stronger fight to fight
    const H = lastHit(T); if (H) { const u = T - H.t; if (u >= 0 && u < .25) { const k = exp(-u / .07); z *= 1 + .035 * H.p * k; if (u < .13) { cx += 16 * H.p * sin(u * 150); cy += 12 * H.p * cos(u * 130); } }
      if (H.impact && u >= 0 && u < .067) z *= 1.05; }
    const hw = 540 / z, hh = 960 / z; cx = cl(cx, hw, 1080 - hw); cy = cl(cy, hh, 1920 - hh);
    return { cx, cy, z };
  }

  // ================= the shots =================
  // owner 10.12 (2): NO hands and no hand-held items anywhere (hats / glasses / clothes stay). A hit = ball into ball: wind-up back one beat → rush through the seam →
  // contact ON the beat: both squash ~15 %, bolt + sparks along the bending seam, flash, 4-frame shake — all in that same frame; the loser is knocked away
  // (cracks / X eyes) and stretches as it bounces. India stands on the seam poking a little over it; the rival rests in the middle of its half.
  const SI = 200, HR = 335, RC = [720, 680];   // owner 10.12 (3): balls ~+30 %, the fight centred in height
  const IC = r => { const p = P0(SI); return [p[0] - NX * .62 * r, p[1] - NY * .62 * r]; };
  const sqK = u => u < 0 ? 0 : u < .067 ? .15 : 0;
  const stK = u => u < .067 || u > .3 ? 0 : -.13 * sin(PI * (u - .067) / .233);
  // draw a ball squashed (k > 0) / stretched (k < 0) along the collision axis
  function along(c, cx, cy, ax, ay, k, fn) { if (!k) return fn(); const a = Math.atan2(ay, ax); c.save(); c.translate(cx, cy); c.rotate(a); c.scale(1 - k, 1 + .55 * k); c.rotate(-a); c.translate(-cx, -cy); const r = fn(); c.restore(); return r; }
  // one collision: centres of the rival (r) and India (i); axis = from India's rest to the rival's rest
  function fight(T, F) {
    const L = Math.hypot(F.rRest[0] - F.iC[0], F.rRest[1] - F.iC[1]), ax = (F.rRest[0] - F.iC[0]) / L, ay = (F.rRest[1] - F.iC[1]) / L, H = F.H, u = T - H, hit = u >= 0, IL = F.iLunge || 0;
    const w = sm(T, H - .4644, H - .2), rush = hit ? 1 : ease.i(seg(T, H - .2, H)), lun = IL * (hit ? 1 : ease.i(seg(T, H - .12, H)));
    const iCon = [F.iC[0] + ax * IL, F.iC[1] + ay * IL], dC = (F.rI + F.rR) * .86, rCon = [iCon[0] + ax * dC, iCon[1] + ay * dC];
    const cp = [iCon[0] + ax * F.rI * .9, iCon[1] + ay * F.rI * .9], cs = (cp[0] - 540) * DX + (cp[1] - 960) * DY;
    let r, i;
    if (!hit) { const a = [F.rRest[0] + ax * 40 * w, F.rRest[1] + ay * 40 * w]; r = [lerp(a[0], rCon[0], rush), lerp(a[1], rCon[1], rush)]; i = [F.iC[0] + ax * lun, F.iC[1] + ay * lun]; }
    else if (F.loser === 'IN') { const kb = F.kb * ease.o(seg(u, .034, .22)) * (F.back ? 1 - sm(u, .4, .9) : 1), bk = ease.o(seg(u, .034, .4)); i = [iCon[0] - ax * kb, iCon[1] - ay * kb]; r = [lerp(rCon[0], F.rRest[0], bk), lerp(rCon[1], F.rRest[1], bk)]; }
    else { const kb = F.kb * ease.o(seg(u, .034, .25)), bk = sm(u, .05, .4); r = [rCon[0] + ax * kb, rCon[1] + ay * kb]; i = [lerp(iCon[0], F.iC[0], bk), lerp(iCon[1], F.iC[1], bk)]; }
    return { r, i, ax, ay, u, hit, w: hit ? 0 : w, rush: hit ? 0 : rush, sq: sqK(u), st: stK(u), cp, cs };
  }
  const F1 = { H: B[2], rI: 325, rR: 290, iC: IC(325), rRest: RC, kb: 120, back: true, loser: 'IN' };
  const F2 = { H: B[6], rI: 325, rR: 280, iC: IC(325), rRest: RC, kb: 180, back: false, loser: 'IN' };
  const FP = PAR.map(P => ({ H: P.hit, rI: HR, rR: P.id === 'IT' ? 245 : 280, iC: IC(HR), rRest: RC, iLunge: 70, kb: 100, loser: 'R' }));
  const I3 = fight(F2.H + 5, F2).i;   // where 1991 left India (the crash + «HEY!» start there)
  function seamHit(si) { const F = si === 0 ? F1 : si === 1 ? F2 : si >= 5 && si <= 7 ? FP[si - 5] : null; if (!F) return null;
    return { t: F.H, s: fight(F.H, F).cs, sign: F.loser === 'IN' ? -1 : 1, p: HITS.find(h => h.t === F.H).p }; }
  const spark = f => ({ x: f.cp[0], y: f.cp[1], s: f.cs });

  function S1(c, T) {   // 1947: the UK laughs «GG?», winds up (b1), RAMS India on b2 → India cracks, bounces back stretched and returns to the seam; the UK «EZ!»
    const f = fight(T, F1), hit = f.hit, u = f.u, laugh = (!hit && T < .9) || (hit && u < .45), bob = hit ? 0 : 6 * sin(T * 9) * (1 - f.w);
    along(c, f.r[0], f.r[1], f.ax, f.ay, f.sq, () => GBB(c, T, { x: f.r[0], y: f.r[1] + F1.rR + bob, r: F1.rR, rot: hit ? .1 * exp(-u / .2) : .18 * f.w - .25 * f.rush - .05 * sin(T * 6) * (1 - f.w),
      look: [-.6, .8], brow: hit ? 'sly' : f.w > .2 ? 'angry' : 'sly', lid: .25, happy: laugh ? 1 : 0, mouth: laugh ? 'laughP' : 'smugP', props: [monocle], over: [bowTie, topHat] }));
    const pain = hit && u < .9, brace = sm(T, 0, F1.H - .1);
    along(c, f.i[0], f.i[1], f.ax, f.ay, f.sq + f.st, () => { const b = IN(c, T, { x: f.i[0] + (hit ? 0 : 3 * sin(T * 60) * brace), y: f.i[1] + F1.rI, r: F1.rI, rot: hit ? -.14 * sin(PI * seg(u, 0, .9)) : -.04 * brace,
      look: hit ? [.5, -.5] : [.6, -.8], brow: hit ? 'worried' : T < .45 ? 'worried' : 'angry', wide: T < .45 ? .4 : 0, lid: pain ? .65 : blink(T, 1), mouth: hit ? (u < .4 ? 'gaspP' : 'hmP') : 'pressP',
      inside: [angerTop(hit ? 0 : brace * .7)], over: [inWrap, cracks(hit ? .45 : 0), sweat(.6, -.45, 1), tears(hit && u > .15 ? .7 : 0, T), shakeLines(hit ? exp(-u / .5) : .6, T)] });
      tint(c, b, COL.GB[0], tintK(T, F1.H), .2, 0); return b; });
    pop(c, 'GG?', 250, 560, T, 0, F1.H, { fill: '#FF9F1C', rot: -.12, size: 130 });
    pop(c, 'EZ!', 250, 560, T, F1.H, SB[1], { fill: '#3DFF6E', rot: .1, size: 140 });
    return { bolts: [[F1.H, H0, spark(f)]] };
  }
  function S2(c, T) {   // 1991: Japan rides in with its half, «GG?», winds up (b5), RAMS India on b6 → more cracks, X eyes, India is carried off the seam and stays off; «EZ!» → B/W crash
    const f = fight(T, F2), hit = f.hit, u = f.u, inK = ease.o(seg(T, SB[1], SB[1] + .32)), off = 900 * (1 - inK), jx = f.r[0] + NX * off, jy = f.r[1] + NY * off;
    const glee = (T >= SB[1] + .05 && T < SB[1] + .55) || (hit && u < .45);
    along(c, jx, jy, f.ax, f.ay, f.sq, () => JPB(c, T, { x: jx, y: jy + F2.rR, r: F2.rR, rot: hit ? .1 * exp(-u / .2) : .18 * f.w - .25 * f.rush, look: [-.6, .8], brow: f.w > .2 && !hit ? 'angry' : 'up', lid: .25,
      happy: glee ? 1 : 0, mouth: glee ? 'wheeP' : f.w > .2 && !hit ? 'tightT' : 'flatP', props: [jpHair], over: [jpSuit] }));
    along(c, f.i[0], f.i[1], f.ax, f.ay, f.sq + f.st, () => { const b = IN(c, T, { x: f.i[0] + (hit ? 6 * sin(T * 70) * exp(-u / .4) : 3 * sin(T * 50)), y: f.i[1] + F2.rI, r: F2.rI,
      rot: hit ? -.18 * ease.o(seg(u, 0, .35)) : 0, look: hit ? [0, 0] : [.6, -.7], brow: 'worried', wide: hit ? 0 : .45, lid: 0, xe: hit ? 1 : 0, mouth: hit ? (u < .4 ? 'ohP' : 'hmP') : 'pressP',
      over: [inKurta, cracks(hit ? 1 : .45), xEyes(hit ? ease.back(seg(u, 0, .15)) : 0), sweat(-.6, -.4, 1), sweat(.6, -.45, hit ? 0 : 1), shakeLines(hit ? exp(-u / .5) : .5, T)] });
      tint(c, b, '#D7263D', tintK(T, F2.H), .2, 0); return b; });
    pop(c, 'GG?', 250, 560, T, SB[1] + .05, F2.H, { fill: '#FF9F1C', rot: -.12, size: 130 });
    pop(c, 'EZ!', 250, 560, T, F2.H, SB[2] - .02, { fill: '#3DFF6E', rot: .1, size: 140 });
    return { bolts: [[F2.H, H0, spark(f)]] };
  }
  function S3(c, T) {   // crash gag, the whole frame black-and-white and slowly darker: «GDP: #10» → «#500» → «#999» (on beats, the label cracks), India where 1991 left her
    const sad = T >= B[9], ch9 = T - B[9], ch10 = T - B[10];
    const o = (ch10 >= 0 && ch10 < .4) || (ch9 >= 0 && ch9 < .4);
    IN(c, T, { x: I3[0] + 4 * pulse(ch9, .02, .1) * sin(T * 80) + 4 * pulse(ch10, .02, .1) * sin(T * 80), y: I3[1] + 325 + 10, r: 325, sqx: 1.04 + .06 * pulse(ch10, .03, .12), sqy: .9 - .06 * pulse(ch10, .03, .12), rot: -.18 + .03 * sin(T * 2),
      look: sad ? [.2, -.9] : [0, .2], brow: 'worried', lid: sad ? .45 : 0, wide: o ? .5 : 0, xe: sad ? 0 : 1,
      mouth: o ? 'ohP' : 'hmP', over: [inKurta, xEyes(sad ? 0 : 1), cracks(1), plaster(), tears(sad ? 1 : 0, T)] });
    const LY = I3[1] - 325 - 110, dy = LY - 1205;
    rank(c, 440, LY, T, [[0, 'GDP: #10'], [B[9], 'GDP: #500'], [B[10], 'GDP: #999']], '#FFFFFF', 82, { jerk: Math.max(jerkAt(T, B[9]), jerkAt(T, B[10])) });
    const cr = (T >= B[9] ? 1 : 0) + (T >= B[10] ? 1 : 0); if (cr) { c.save(); c.translate(0, dy); c.strokeStyle = '#1A1A22'; c.lineWidth = 7; c.lineJoin = 'miter';
      c.beginPath(); c.moveTo(250, 1160); c.lineTo(290, 1200); c.lineTo(275, 1225); c.lineTo(310, 1252); if (cr > 1) { c.moveTo(430, 1158); c.lineTo(410, 1190); c.lineTo(440, 1215); c.lineTo(420, 1250); c.moveTo(330, 1160); c.lineTo(345, 1195); } c.stroke(); c.restore(); }
    return {};
  }
  function S4(c, T) {   // her beaten self (grey, lower half) and today's India (colour, shades, upper half): «HEY!» – «DON'T SAY THAT!» – «REALLY?»; from b14 they drift together
    const drift = sm(T, B[14], B[15]), hey = T - B[11], dont = T - B[12], rly = T - B[13] - .2;
    const oc = [I3[0] + 30 * drift, I3[1] - 20 * drift];
    const old = IN(c, T, { id: 'IN0', x: oc[0], y: oc[1] + 325, r: 325, sqx: 1 + .03 * sin(T * 5), sqy: .95, rot: -.1 + .12 * drift,
      look: T < B[12] ? [.5, -.6] : T < B[14] ? [.3, -.5] : [.7, -.7], brow: T < B[14] ? 'worried' : 'up', lid: T < B[14] ? .4 : 0, wide: rly >= 0 ? .6 : 0,
      mouth: dont >= 0 && dont < .45 ? 'yellT' : rly >= 0 && rly < .45 ? 'gaspP' : 'hmP', over: [inKurta, cracks(1), plaster(), tears(T < B[14] ? 1 : 1 - seg(rly, 0, .3), T)] });
    greyBall(c, old, .85);
    const wave = T < B[12] ? sin((T - B[11]) * 14) : 0, nc = [RC[0] - 50 * drift, RC[1] + 60 * drift];
    IN(c, T, { x: nc[0], y: nc[1] + 300, r: 300, rot: .08 * wave - .1 * drift, sqx: 1 + .08 * pulse(hey, .03, .12), sqy: 1 - .1 * pulse(hey, .03, .12),
      look: [-.6, .7], brow: T < B[13] ? 'up' : 'sly', lid: .1, happy: T > B[13] && T < B[14] ? 1 : 0, mouth: hey >= 0 && hey < .45 ? 'yellT' : T < B[13] ? 'smileT' : 'pressP', over: [inJacket, shades()] });
    pop(c, 'HEY!', 260, 560, T, B[11], B[12] + .35, { fill: '#FFE14D', rot: -.12, size: 130 });
    pop(c, "DON'T SAY THAT!", 470, 1030, T, B[12], B[13] + .35, { fill: '#FF7AA8', rot: .05, size: 64, stroke: 15 });
    pop(c, 'REALLY?', 720, 1130, T, B[13] + .2, B[15] - .02, { fill: '#B98CFF', rot: -.08, size: 76 });
    return {};
  }
  function S5(c, T) {   // THE MORPH — own full-screen location: the two Indias slide in from the sides and melt into one white glowing ball (b16), energy streaks pour in;
    // b17 white blast (flash, shockwave ring, debris) → the new India (shades, crown-hoop, golden collar) pops out, «GDP: #4»; b18 cut back to the split screen
    const sl = sm(T, SB[4], B[17] - .35), wh = seg(T, B[17] - .32, B[17] - .22), CX = 540, CY = 1500, R = 340, blast = T - B[17];
    if (blast < 0) {
      c.save(); c.globalAlpha = 1 - seg(T, B[17] - .36, B[17] - .22);
      const old = IN(c, T, { id: 'IN0', x: lerp(-80, CX - 30, sl), y: CY, r: lerp(300, R, sl), rot: lerp(.6, 0, sl), sqy: .95, look: [.8, -.5], brow: 'up', lid: 0, wide: .4, mouth: 'hmP', over: [inKurta, cracks(1), plaster()] });
      greyBall(c, old, .85 * (1 - sl));
      IN(c, T, { x: lerp(1160, CX + 30, sl), y: CY, r: lerp(300, R, sl), rot: lerp(-.6, 0, sl), look: [-.6, .3], brow: 'sly', lid: .1, mouth: 'smileT', over: [inJacket, shades()] });
      c.restore();
      // energy streaks pouring into the ball
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (let i = 0; i < 22; i++) { const an = hash(i * 7) * TAU, ph = (T * 1.8 + hash(i * 3)) % 1, d = lerp(950, R + 20, ph), x = CX + cos(an) * d, y = CY - R + sin(an) * d;
        c.strokeStyle = `rgba(255,220,140,${.7 * sin(PI * ph) * (.4 + .6 * sl)})`; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(an) * 110, y + sin(an) * 110); c.stroke(); }
      c.restore();
      if (wh > 0) { const cy = CY - R, pr = 1 + (T > B[17] - .22 ? .06 * sin(T * 45) : 0); c.save(); c.globalAlpha = wh; c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(CX, cy, R * 1.04 * pr, 0, TAU); c.fill();
        c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(CX, cy, R * .8, CX, cy, R * 2.3); g.addColorStop(0, 'rgba(255,250,220,.85)'); g.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = g; c.fillRect(CX - 2.4 * R, cy - 2.4 * R, 4.8 * R, 4.8 * R); c.restore(); }
    } else {
      const k = ease.back(seg(blast, 0, .28)), sc = lerp(.55, 1, k);
      hero(c, T, { x: CX, y: CY, r: R * sc, look: [0, -.15], brow: 'up', lid: 0, mouth: 'smileT', happy: blast > .35 ? 1 : 0 });
      heroRank(c, T, CX, CY - 2 * R * sc - 150);
      if (blast < .6) { const q = blast / .6; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,240,200,${1 - q})`; c.lineWidth = 50 * (1 - q) + 6; c.beginPath(); c.arc(CX, CY - R, 200 + 1300 * ease.o(q), 0, TAU); c.stroke();
        for (let i = 0; i < 30; i++) { const an = i * TAU / 30 + hash(i) * .2, d = 260 + 1100 * ease.o(q) * (.6 + .4 * hash(i * 3)); c.strokeStyle = `rgba(255,230,160,${1 - q})`; c.lineWidth = 10; c.beginPath(); c.moveTo(CX + cos(an) * d, CY - R + sin(an) * d); c.lineTo(CX + cos(an) * (d + 110), CY - R + sin(an) * (d + 110)); c.stroke(); }
        c.restore(); }
      const fl = 1 - seg(blast, 0, .25); if (fl > 0) { c.save(); c.globalAlpha = .95 * fl; c.fillStyle = '#FFFFFF'; c.fillRect(-500, -500, 2100, 2900); c.restore(); }
    }
    return {};
  }
  // the morphed hero (shades + crown-hoop + golden collar)
  function hero(c, T, p, o = {}) {
    return IN(c, T, Object.assign({ r: HR }, p, { over: [inRoyal, shades(o.tilt || 0), (c2, r) => hoop(c2, r, T)] }));
  }
  function heroRank(c, T, x, y, size = 76) {
    const fl = T >= B[17] && T < B[17] + .1;   // green flash for 2–3 frames on the reveal, then white
    const j = Math.max(jerkAt(T, B[20]), jerkAt(T, B[24]), jerkAt(T, B[28]));
    const g = [B[20], B[24], B[28]].some(t => T >= t && T < t + .1);
    if (T < B[17]) return; c.save(); const k = ease.back(seg(T, B[17], B[17] + .22)); c.translate(x, y); c.scale(k, k);
    rank(c, 0, 0, T, [[0, 'GDP: #4']], fl || g ? '#3DFF6E' : '#FFFFFF', size, { jerk: j }); c.restore();
  }
  function parade(c, T, si) {   // the rival rides in with its half, taunts «GG?», winds up and rushes India — India rams it ON the beat: it flies off cracked, X eyes, its half greys; «EZ!»
    const P = PAR[si - 5], F = FP[si - 5], f = fight(T, F), hit = f.hit, u = f.u;
    const inK = ease.o(seg(T, P.t0, P.t0 + .32)), fly = seg(T, P.hit + .3, P.end), off = 900 * (1 - inK);
    let rx = f.r[0] + NX * off, ry = f.r[1] + NY * off; if (hit) { rx += 820 * ease.i(fly); ry += 40 * ease.o(fly); }
    const rrot = hit ? -.2 * exp(-u / .2) + 6 * ease.i(fly) : .15 * f.w - .25 * f.rush;
    const drawR = P.id === 'BR' ? brazil : P.id === 'IT' ? italy : france;
    along(c, rx, ry, f.ax, f.ay, f.sq + f.st, () => { const b = drawR(c, T, P, rx, ry + F.rR, rrot, hit, u, F.rR); tint(c, b, COL.IN[1], tintK(T, P.hit)); return b; });
    const ez = hit && u < .45, watch = !hit, lunge = !hit ? seg(T, P.hit - .12, P.hit) : 0;
    along(c, f.i[0], f.i[1], f.ax, f.ay, f.sq, () => hero(c, T, { x: f.i[0], y: f.i[1] + F.rI, r: F.rI, rot: hit ? .06 * exp(-u / .3) : -.03 + .12 * lunge,
      look: watch ? [.6, -.8] : [.6, -.5], brow: watch ? (T > P.hit - .5 ? 'angry' : 'flat') : 'sly', lid: watch ? blink(T, 7) : .25,
      mouth: ez ? 'yellT' : watch ? (T < P.t0 + .9 ? 'pressP' : 'hmP') : 'smileT', happy: hit && u > .5 ? 1 : 0 }));
    heroRank(c, T, 210, 960, 64);
    pop(c, 'GG?', 250, 560, T, P.t0 + .05, P.hit, { fill: '#FF9F1C', rot: -.12, size: 130 });
    pop(c, 'EZ!', 250, 560, T, P.hit, P.end - .02, { fill: '#3DFF6E', rot: .1, size: 125 + 8 * (si - 5) });
    const icon = P.id === 'BR' ? icBall : P.id === 'IT' ? icPizza : icBag, txt = P.id === 'BR' ? '#10' : P.id === 'IT' ? '#8' : '#7';
    rivalTag(c, 300, 700, T, txt, icon, P.hit, inK * (1 - seg(fly, 0, .22)));
    return { bolts: [[P.hit, H0, spark(f)]] };
  }
  const hurt = (hit, u, T) => [cracks(hit ? 1 : 0), xEyes(hit && u > .1 ? 1 : 0), tears(hit ? seg(u, .2, .4) : 0, T)];
  function brazil(c, T, P, x, y, rot, hit, u, r) {   // bounces with joy, «GG?», headband + jersey
    const bounce = hit ? 0 : abs(sin((T - P.t0) * PI / .4644));
    return BRB(c, T, { xe: hit && u > .1 ? 1 : 0, x, y: y - 30 * bounce, r, rot: rot + (hit ? 0 : .05 * sin(T * 9)), sqx: 1 + .04 * bounce, sqy: 1 - .05 * bounce,
      look: hit ? [-.2, .3] : [-.7, .7], brow: hit ? 'worried' : T > P.hit - .5 ? 'angry' : 'up', lid: hit ? 0 : .1, wide: hit ? .9 : 0, happy: !hit && T < P.t0 + .5 ? 1 : 0,
      mouth: hit ? (u < .4 ? 'ohP' : 'wavyP') : T < P.t0 + .5 ? 'grinT' : 'puffP', props: [brBand], over: [brJersey, ...hurt(hit, u, T)] });
  }
  function italy(c, T, P, x, y, rot, hit, u, r) {   // chef hat + moustache, smug
    return ITB(c, T, { xe: hit && u > .1 ? 1 : 0, x, y, r, rot: rot + (hit ? 0 : .04 * sin(T * 6)),
      look: hit ? [-.2, .3] : [-.7, .7], brow: hit ? 'worried' : T > P.hit - .5 ? 'angry' : 'sly', lid: hit ? 0 : .35, wide: hit ? .9 : 0,
      mouth: hit ? (u < .4 ? 'gaspP' : 'wavyP') : T < P.t0 + .5 ? 'smirkT' : 'smugP', over: [FUA.handlebar(T), FUA.chefHat(T), ...hurt(hit, u, T)] });
  }
  function france(c, T, P, x, y, rot, hit, u, r) {   // beret + breton, chewing, teasing
    return FRB(c, T, { xe: hit && u > .1 ? 1 : 0, x, y, r, rot: rot + (hit ? 0 : .04 * sin(T * 7)),
      look: hit ? [-.2, .3] : [-.7, .7], brow: hit ? 'worried' : T > P.hit - .5 ? 'angry' : 'sly', lid: hit ? 0 : .3, wide: hit ? .9 : 0,
      mouth: hit ? 'puffP' : T < P.t0 + .5 ? 'sideTongueP' : 'chewT', over: [breton, beret, ...hurt(hit, u, T)] });
  }
  // the final: dark red stage, «IMF 2026: recalculating…»; the UK and Japan ride in from both sides, lean back and RAM India together on b31 (bolt through her,
  // impact frame) → hoop flies off, India #4 → #5 (b32) → #6 (b33); labels «UK #5 $4.26T», «JAPAN #4 $4.38T» green, «INDIA #6 $4.15T» red; tears, embers
  const FIR = 230, FGR = 200, FIY = 1590, FRY = 1560, FGX = 240, FJX = 840;
  const HF = 540 + 200 - (FIY - FIR - 300) * SLOPE;   // a seam line through India's centre, for the bolt
  function S9(c, T) {
    const H = B[31], hit = T >= H, u = T - H, ride = ease.o(seg(T, SB[8], SB[8] + .22)), w = sm(T, SB[8] + .12, H - .16), rush = hit ? 1 : ease.i(seg(T, H - .16, H)), sq = sqK(u);
    const dC = (FIR + FGR) * .75, gRest = lerp(-260, FGX, ride) - 45 * w, jRest = lerp(1340, FJX, ride) + 45 * w;
    let gbx = lerp(gRest, 540 - dC, rush), jpx = lerp(jRest, 540 + dC, rush);
    if (hit) { const k = ease.o(seg(u, .034, .35)); gbx = lerp(540 - dC, FGX, k); jpx = lerp(540 + dC, FJX, k); }
    const lb = seg(T, SB[8] + .05, B[33]);
    c.save(); c.translate(540, 600); if (window.TL) TL.box(c, 'loadbar', -400, -70, 400, 100); c.fillStyle = 'rgba(10,6,12,.8)'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.beginPath(); c.roundRect(-400, -70, 800, 170, 28); c.fill(); c.stroke();
    ART.txt(c, 'IMF 2026: recalculating' + '...'.slice(0, 1 + Math.floor(T * 4) % 3), -370, -10, { size: 46, stroke: 9, fill: '#FFFFFF', align: 'left', shadow: false });
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-360, 38, 720, 34); c.fillStyle = '#FF5A5A'; c.fillRect(-360, 38, 720 * lb, 34); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(-360, 38, 720, 34); c.restore();
    const tearsK = hit ? seg(u, .1, .3) : 0, icy = FIY - FIR;
    const ib = along(c, 540, icy, 1, 0, sq, () => finalIndia(c, T, { x: 540, y: FIY, r: FIR, sqx: hit ? lerp(.9, 1, seg(u, .1, .6)) : 1, sqy: hit ? lerp(1.08, 1, seg(u, .1, .6)) : 1, look: hit ? [sin(T * 3) * .5, -.4] : [0, -.2], brow: hit ? 'worried' : 'up', wide: hit ? .6 * exp(-u / .6) : 0, lid: hit ? 0 : .1,
      mouth: hit ? (u < .42 ? 'ohP' : 'hmP') : 'smileT', tearsK, tilt: hit ? -.25 : 0, hoopGone: hit }));
    if (hit) { const k = seg(u, 0, .9); c.save(); c.translate(540 + 260 * k, icy - FIR - 80 - 700 * k + 600 * k * k); c.rotate(5 * k); hoop(c, FIR, T); c.restore(); }
    along(c, gbx, FRY - FGR, 1, 0, sq, () => GBB(c, T, { x: gbx, y: FRY, r: FGR, rot: hit ? -.05 : lerp(lerp(.4, .15, ride), -.15, rush), look: [.8, .3], brow: hit ? 'sly' : 'angry', lid: .3, happy: hit && u > .6 ? 1 : 0,
      mouth: hit ? 'smugP' : 'wavyP', props: [monocle], over: [bowTie, topHat] }));
    along(c, jpx, FRY - FGR, 1, 0, sq, () => JPB(c, T, { x: jpx, y: FRY, r: FGR, rot: hit ? .05 : lerp(lerp(-.4, -.15, ride), .15, rush), look: [-.8, .3], brow: hit ? 'up' : 'angry', lid: .25,
      mouth: hit ? 'tightT' : 'flatP', props: [jpHair], over: [jpSuit] }));
    labels(c, T, ib);
    return { bolts: [[B[31], HF, { x: 540, y: icy }]] };
  }
  function finalIndia(c, T, p) {
    return IN(c, T, Object.assign({ over: [inRoyal, shades(p.tilt, p.tilt ? .06 : 0), tears(p.tearsK, T), sweat(.62, -.42, p.tearsK), ...(p.hoopGone ? [] : [(c2, r) => hoop(c2, r, T)])] }, p));
  }
  function labels(c, T, ib) {
    const a5 = T >= B[32], a6 = T >= B[33];
    rank(c, 540, 1060, T, [[0, 'INDIA #4'], [B[32], 'INDIA #5'], [B[33], 'INDIA #6']], T >= B[32] ? '#FF4A4A' : '#3DFF6E', 60, { prevCol: T >= B[32] && T < B[32] + .3 ? '#3DFF6E' : '#FF4A4A', jerk: Math.max(jerkAt(T, B[31]), jerkAt(T, B[32]), jerkAt(T, B[33])) });
    if (a6) pop(c, '$4.15T', 540, 995, T, B[33], END + 1, { fill: '#FF4A4A', size: 44, stroke: 10, rot: 0 });
    if (a5) { pop(c, 'UK #5', 235, 985, T, B[32], END + 1, { fill: '#3DFF6E', size: 58, stroke: 12, rot: 0 }); pop(c, '$4.26T', 235, 920, T, B[32], END + 1, { fill: '#3DFF6E', size: 44, stroke: 10, rot: 0 }); }
    if (a6) { pop(c, 'JAPAN #4', 760, 985, T, B[33], END + 1, { fill: '#3DFF6E', size: 48, stroke: 10, rot: 0 }); pop(c, '$4.38T', 760, 920, T, B[33], END + 1, { fill: '#3DFF6E', size: 44, stroke: 10, rot: 0 }); }
  }
  function S10(c, T) {   // close: both «GG?» (b35) — India sobs; the last 0.3 s she shrinks and drops out → white flash → loop to 1947
    const gg = T - B[35], laugh = gg >= 0 && gg < .5, fall = seg(T, END - .3, END), sh = lerp(1, .6, ease.i(fall));
    const ib = finalIndia(c, T, { x: 540 + 30 * fall, y: FIY + 800 * fall * fall, r: FIR * sh, sqx: .9 * (1 - .05 * fall), sqy: 1.1, rot: -.6 * fall, look: [sin(T * 3) * .5, -.4], brow: 'worried', wide: fall > 0 ? .8 : .2, lid: 0,
      mouth: fall > 0 ? 'ohP' : 'hmP', tearsK: 1, tilt: -.25, hoopGone: true });
    GBB(c, T, { x: FGX + (laugh ? 6 * sin(gg * 40) : 0), y: FRY, r: FGR, rot: -.05 + (laugh ? .08 * sin(gg * 14) : 0), look: [.7, .4], brow: 'sly', lid: laugh ? 0 : .35, happy: laugh ? 1 : 0,
      mouth: laugh ? 'laughP' : 'smugP', props: [monocle], over: [bowTie, topHat] });
    JPB(c, T, { x: FJX + (laugh ? 6 * sin(gg * 40 + 1) : 0), y: FRY, r: FGR, rot: .05 + (laugh ? .08 * sin(gg * 14 + 1) : 0), look: [-.7, .4], brow: 'up', lid: laugh ? 0 : .3, happy: laugh ? 1 : 0,
      mouth: laugh ? 'wheeP' : 'tightT', props: [jpHair], over: [jpSuit] });
    labels(c, T, ib);
    pop(c, 'GG?', 540, 720, T, B[35], END + 1, { fill: '#FF9F1C', rot: -.08, size: 170, stroke: 28 });
    return {};
  }
  const SHOTS = [S1, S2, S3, S4, S5, (c, T) => parade(c, T, 5), (c, T) => parade(c, T, 6), (c, T) => parade(c, T, 7), S9, S10];

  function draw(c, T, ks = 1) {
    T = Math.max(0, Math.min(T, END - 1e-6));
    const si = shotAt(T), cam = camAt(T);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    if (window.TL) TL.cam(cam.z);
    c.setTransform(ks, 0, 0, ks, 0, 0); c.save(); c.translate(540, 960); c.scale(cam.z, cam.z); c.translate(-cam.cx, -cam.cy);
    SEAM.T = T; SEAM.hit = seamHit(si);
    bg(c, T, si);
    const r = SHOTS[si](c, T) || {};
    // lightning along the seam, on the beat, over everything in the world
    for (const [t, h, sp] of (r.bolts || [])) bolt(c, T, HITS.find(x => x.t === t), h, HITS.findIndex(x => x.t === t) + 1, sp);
    if (si >= 8) embers(c, T, 0, 26);
    c.restore();
    c.save(); c.setTransform(ks, 0, 0, ks, 0, 0);
    // the crash gag: the whole frame black-and-white, slowly darker
    if (si === 2) { c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(128,128,128,.92)'; c.fillRect(0, 0, 1080, 1920); c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(0,0,0,${.45 * seg(T, SB[2], SB[3])})`; c.fillRect(0, 0, 1080, 1920); }
    // flash on a hit (+15 % brightness), the impact frame, colour coming back after the gag, loop flash at the very end
    const H = lastHit(T); if (H) { const u = T - H.t; if (u >= 0 && u < .2) { c.fillStyle = `rgba(255,255,235,${(H.impact ? .3 : .17) * (u < .067 ? 1 : 1 - (u - .067) / .133)})`; c.fillRect(0, 0, 1080, 1920); }
      if (H.impact && u >= 0 && u < .067) speedLines(c, T); }
    const back = T - SB[3]; if (back >= 0 && back < .2) { c.fillStyle = `rgba(255,255,255,${.6 * (1 - back / .2)})`; c.fillRect(0, 0, 1080, 1920); }
    const lf = seg(T, END - .12, END); if (lf > 0) { c.fillStyle = `rgba(255,255,255,${.7 * lf})`; c.fillRect(0, 0, 1080, 1920); }
    era(c, T, si);
    const g = c.createRadialGradient(540, 960, 700, 540, 960, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(5,0,20,.35)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.restore();
  }
  function speedLines(c, T) { c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineCap = 'round'; for (let i = 0; i < 40; i++) { const a = i * TAU / 40 + hash(i) * .1, r0 = 520 + 200 * hash(i * 3); c.lineWidth = 6 + 10 * hash(i * 5);
    c.beginPath(); c.moveTo(540 + cos(a) * r0, 1150 + sin(a) * r0); c.lineTo(540 + cos(a) * 1500, 1150 + sin(a) * 1500); c.stroke(); } c.restore(); }

  const SPEECH = [{ who: 'GB', start: 0, end: .9 }, { who: 'GB', start: B[2], end: B[2] + .45 }, { who: 'JP', start: SB[1] + .05, end: SB[1] + .55 }, { who: 'JP', start: B[6], end: B[6] + .45 },
    { who: 'IN', start: B[11], end: B[11] + .45 }, { who: 'IN0', start: B[12], end: B[12] + .45 }, { who: 'IN0', start: B[13] + .2, end: B[13] + .65 },
    { who: 'BR', start: B[18], end: B[18] + .5 }, { who: 'IN', start: B[20], end: B[20] + .45 }, { who: 'IT', start: B[22], end: B[22] + .5 }, { who: 'IN', start: B[24], end: B[24] + .45 },
    { who: 'FR', start: B[26], end: B[26] + .5 }, { who: 'IN', start: B[28], end: B[28] + .45 }, { who: 'GB', start: B[35], end: B[35] + .5 }, { who: 'JP', start: B[35], end: B[35] + .5 }];
  const tlMeta = () => ({ end: END, cuts: SB.slice(1, -1), firstEvent: B[0], title: { present: true, required: true }, speech: SPEECH,
    actions: [{ start: 0, end: B[2], name: 'uk_winds_up_rams' }, { start: B[2], end: SB[1], name: 'india_cracks_bounces_back' }, { start: SB[1], end: B[6], name: 'jp_rides_in_rams' },
      { start: B[6], end: SB[2], name: 'india_carried_off' }, { start: SB[2], end: SB[3], name: 'rank_crash_bw' }, { start: SB[3], end: SB[4], name: 'hey_dont_say_drift' },
      { start: SB[4], end: SB[5], name: 'morph_merge_blast' },
      { start: B[18], end: B[20], name: 'br_rides_in_rushes' }, { start: B[20], end: SB[6], name: 'br_rammed_off' }, { start: B[22], end: B[24], name: 'it_rides_in_rushes' }, { start: B[24], end: SB[7], name: 'it_rammed_off' },
      { start: B[26], end: B[28], name: 'fr_rides_in_rushes' }, { start: B[28], end: SB[8], name: 'fr_rammed_off' }, { start: SB[8], end: B[32], name: 'ride_in_double_ram' }, { start: B[31], end: B[34], name: 'rank_drop_4_5_6' },
      { start: SB[9], end: END, name: 'gg_sob_drop' }],
    effects: [...HITS.map(h => ({ start: h.t, end: h.t + .4, name: h.impact ? 'impact' : 'bolt_seam_wobble' })), ...PAR.map(p => ({ start: p.t0, end: p.t0 + .32, name: 'sweep' })),
      { start: B[17] - .32, end: B[17] + .25, name: 'white_morph_blast' }, { start: SB[3], end: SB[3] + .2, name: 'colour_back' }, { start: END - .3, end: END, name: 'drop_flash' }],
    mustSee: [{ id: 'monocle', from: 0, to: B[2], key: true }, { id: 'hoop', from: B[17] + .15, to: B[18], key: true }, { id: 'loadbar', from: SB[8] + .2, to: SB[9], maxOcc: null }] });
  return { draw, END, SB, B, tlMeta, camAt };
})();
