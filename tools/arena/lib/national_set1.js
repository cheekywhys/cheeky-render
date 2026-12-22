// tools/arena/lib/national_set1.js — WARDROBE, theme 'national': outfits of the 16 countries of arena_test_1 (moved from arena_art.js 08.12).
(() => {
  const { ease, cl, lerp, INK } = ART, { hash, TAU, star, maple } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI, abs = Math.abs;
  const { grad, rgrad, hexA, mixHex, V3, H3, starN, stroke } = CLIB.U;
  // Brazil: carnival headdress — a sequin band low on the crown + a fan of plumes (green / yellow / blue), they sway
  const carnival = t => (c, r) => { c.save(); c.translate(0, -.84 * r);
    const cols = ['#18B04A', '#FFD21A', '#1E6FE0', '#FFD21A', '#18B04A', '#FF5FA8', '#18B04A', '#FFD21A', '#1E6FE0'];
    cols.forEach((col, i) => { const a = -PI / 2 + (i - 4) * .2 + .05 * sin(t * 3 + i), L = r * (.95 - .08 * abs(i - 4) * .5);
      c.save(); c.rotate(a + PI / 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-.2 * r, -L * .55, 0, -L); c.quadraticCurveTo(.2 * r, -L * .55, 0, 0); c.closePath();
      c.fillStyle = col; c.fill(); stroke(c, .03 * r); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(0, -.05 * r); c.lineTo(0, -L * .9); c.stroke(); c.restore(); });
    c.beginPath(); c.ellipse(0, .05 * r, .62 * r, .16 * r, 0, PI, TAU); c.lineTo(.62 * r, .14 * r); c.ellipse(0, .14 * r, .62 * r, .14 * r, 0, 0, PI, true); c.closePath();
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#FFE680'], [.5, '#E0A800'], [1, '#FFF0A0']]); c.fill(); stroke(c, .03 * r);
    for (let i = -4; i <= 4; i++) { c.fillStyle = ['#FF3C7A', '#22D3F0', '#FFFFFF'][(i + 9) % 3]; c.beginPath(); c.arc(i * .13 * r, .1 * r, .04 * r, 0, TAU); c.fill(); }
    c.restore(); };
  // Argentina: black gaucho boina (beret) tilted + a red pañuelo knot low at the bottom
  const boina = t => (c, r) => { c.save(); c.translate(-.08 * r, -.88 * r); c.rotate(.16);
    c.fillStyle = rgrad(c, -.2 * r, -.12 * r, .05 * r, .8 * r, [[0, '#45454F'], [1, '#101014']]); c.beginPath(); c.ellipse(0, 0, .74 * r, .27 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    c.beginPath(); c.moveTo(0, -.26 * r); c.quadraticCurveTo(.04 * r, -.38 * r, .1 * r + .02 * r * sin(t * 5), -.4 * r); c.lineWidth = .05 * r; c.strokeStyle = '#101014'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(-.28 * r, -.1 * r, .24 * r, .06 * r, -.15, 0, TAU); c.fill(); c.restore(); };
  const panuelo = t => (c, r) => { c.save(); c.translate(.12 * r, .86 * r); c.fillStyle = '#D4202C'; c.strokeStyle = INK; c.lineWidth = .03 * r;
    c.beginPath(); c.moveTo(-.1 * r, 0); c.lineTo(.04 * r + .02 * r * sin(t * 5), .2 * r); c.lineTo(.11 * r, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 0, .07 * r, .05 * r, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  // Japan: hachimaki — a white headband with the red sun, knot + tails fluttering on the right
  const hachimaki = t => (c, r) => { c.save();
    c.beginPath(); c.arc(0, 0, r * 1.01, PI * 1.13, PI * 1.87); c.arc(0, 0, r * .86, PI * 1.85, PI * 1.15, true); c.closePath();
    c.fillStyle = '#FAFAF5'; c.fill(); stroke(c, .035 * r);
    c.fillStyle = '#BC002D'; c.beginPath(); c.arc(0, -.9 * r, .075 * r, 0, TAU); c.fill();
    c.translate(.8 * r, -.55 * r); for (let i = 0; i < 2; i++) { const f = sin(t * 9 + i * 1.3); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.25 * r, (-.05 + i * .12) * r + f * .05 * r, .48 * r, (.0 + i * .18) * r + f * .1 * r); c.lineTo(.46 * r, (.1 + i * .18) * r + f * .1 * r); c.quadraticCurveTo(.24 * r, (.06 + i * .12) * r + f * .05 * r, 0, .08 * r); c.closePath(); c.fillStyle = '#FAFAF5'; c.fill(); stroke(c, .03 * r); }
    c.beginPath(); c.arc(0, .03 * r, .08 * r, 0, TAU); c.fillStyle = '#FAFAF5'; c.fill(); stroke(c, .03 * r); c.restore(); };
  // Mexico: sombrero (zigzag embroidery, pompoms) — k scales it, tilt tips it forward (the biting pose)
  const sombrero = (t, k = .82, o = {}) => (c, r) => { c.save(); c.translate((o.dx || 0) * r, (o.dy ?? -.74) * r); c.rotate(o.rot || 0); c.scale(k, k * (o.sy || 1)); c.lineJoin = 'round';
    const brim = new Path2D(); brim.ellipse(0, 0, 1.75 * r, .36 * r, 0, 0, TAU);
    c.fillStyle = rgrad(c, -.3 * r, -.1 * r, .2 * r, 1.8 * r, [[0, '#F4D27A'], [1, '#C8902E']]); c.fill(brim); c.strokeStyle = INK; c.lineWidth = .05 * r; c.stroke(brim);
    c.save(); c.clip(brim); c.lineWidth = .07 * r; c.strokeStyle = '#D0202E'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, rr = 1.42 + (i % 2 ? .1 : -.02); c.lineTo(cos(a) * rr * r, sin(a) * rr * .2 * r); } c.stroke();
    c.strokeStyle = '#0E7A3A'; c.lineWidth = .05 * r; c.beginPath(); c.ellipse(0, 0, 1.6 * r, .32 * r, 0, 0, TAU); c.stroke(); c.restore();
    if (o.bite) { c.fillStyle = '#1A0E30'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((-.12 + i * .12) * r, .36 * r, .07 * r, PI, TAU); c.fill(); } }
    for (let i = 0; i < 11; i++) { const a = PI * (.08 + i * .084), px = cos(a) * 1.72 * r, py = sin(a) * .35 * r + .05 * r, sw = .04 * r * sin(t * 4 + i); if (abs(px) < 1.15 * r) continue;
      c.strokeStyle = '#7A4A10'; c.lineWidth = .02 * r; c.beginPath(); c.moveTo(px, py); c.lineTo(px + sw, py + .1 * r); c.stroke(); c.fillStyle = ['#E02A5A', '#1FA0E0', '#F2C21A'][i % 3]; c.beginPath(); c.arc(px + sw, py + .14 * r, .06 * r, 0, TAU); c.fill(); stroke(c, .025 * r); }
    const crown = new Path2D(); crown.moveTo(-.55 * r, -.05 * r); crown.bezierCurveTo(-.6 * r, -.9 * r, -.2 * r, -1.0 * r, 0, -.95 * r); crown.bezierCurveTo(.2 * r, -1.0 * r, .6 * r, -.9 * r, .55 * r, -.05 * r); crown.quadraticCurveTo(0, .1 * r, -.55 * r, -.05 * r);
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#F6DB8A'], [1, '#B67C22']]); c.fill(crown); c.strokeStyle = INK; c.lineWidth = .05 * r; c.stroke(crown);
    c.save(); c.clip(crown); c.fillStyle = '#D0202E'; c.fillRect(-.7 * r, -.3 * r, 1.4 * r, .14 * r); c.fillStyle = '#0E7A3A'; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * .1 * r, -.16 * r); c.lineTo(i * .1 * r + .05 * r, -.26 * r); c.lineTo(i * .1 * r + .1 * r, -.16 * r); c.fill(); } c.restore();
    c.restore(); };
  // India: saffron pagri (turban) — layered wraps, a jewel brooch with a white plume
  const turban = t => (c, r) => { c.save(); c.translate(0, -.7 * r);
    const P = new Path2D(); P.moveTo(-.86 * r, .1 * r); P.bezierCurveTo(-1.0 * r, -.5 * r, -.5 * r, -.78 * r, 0, -.76 * r); P.bezierCurveTo(.55 * r, -.8 * r, 1.0 * r, -.45 * r, .86 * r, .1 * r); P.quadraticCurveTo(0, -.12 * r, -.86 * r, .1 * r);
    c.fillStyle = grad(c, -r, -.7 * r, r, .1 * r, [[0, '#FFB347'], [.55, '#F08A00'], [1, '#B85C00']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(P);
    c.save(); c.clip(P); c.strokeStyle = 'rgba(120,50,0,.55)'; c.lineWidth = .04 * r; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-r, (-.05 - i * .15) * r); c.quadraticCurveTo(0, (-.32 - i * .14) * r + (i % 2 ? .1 : -.05) * r, r, (.02 - i * .17) * r); c.stroke(); }
    c.strokeStyle = 'rgba(255,230,170,.5)'; c.lineWidth = .02 * r; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-r, (-.11 - i * .15) * r); c.quadraticCurveTo(0, (-.38 - i * .14) * r, r, (-.05 - i * .17) * r); c.stroke(); } c.restore();
    c.save(); c.translate(.05 * r, -.42 * r); c.rotate(.08 * sin(t * 2.5));
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(.12 * r, -.25 * r, .05 * r, -.45 * r, .2 * r, -.62 * r); c.bezierCurveTo(-.02 * r, -.5 * r, -.08 * r, -.25 * r, 0, 0); c.fillStyle = '#FFFFFF'; c.fill(); stroke(c, .025 * r); c.restore();
    c.fillStyle = '#2ECC71'; c.beginPath(); c.ellipse(.05 * r, -.4 * r, .09 * r, .11 * r, 0, 0, TAU); c.fill(); stroke(c, .03 * r);
    c.fillStyle = '#FFD700'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.arc(.05 * r + cos(a) * .13 * r, -.4 * r + sin(a) * .15 * r, .028 * r, 0, TAU); c.fill(); }
    c.restore(); };
  // Egypt: nemes (striped cap + lappets behind the sides) with the cobra
  const nemesBack = t => (c, r) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1);
    const P = new Path2D(); P.moveTo(.7 * r, -.55 * r); P.lineTo(1.12 * r, .1 * r); P.lineTo(1.0 * r, .62 * r + .02 * r * sin(t * 3)); P.lineTo(.8 * r, .62 * r); P.lineTo(.78 * r, -.1 * r); P.closePath();
    c.fillStyle = '#E8B830'; c.fill(P); c.save(); c.clip(P); c.fillStyle = '#1F4FB0'; for (let i = 0; i < 9; i++) c.fillRect(.6 * r, -.6 * r + i * .14 * r, .7 * r, .07 * r); c.restore();
    c.strokeStyle = INK; c.lineWidth = .035 * r; c.stroke(P); c.restore(); } };
  const nemesCap = () => (c, r) => {
    const P = new Path2D(); P.moveTo(-1.04 * r, -.36 * r); P.quadraticCurveTo(-1.0 * r, -1.22 * r, 0, -1.2 * r); P.quadraticCurveTo(1.0 * r, -1.22 * r, 1.04 * r, -.36 * r); P.quadraticCurveTo(.7 * r, -.5 * r, .66 * r, -.44 * r); P.quadraticCurveTo(0, -.66 * r, -.66 * r, -.44 * r); P.quadraticCurveTo(-.7 * r, -.5 * r, -1.04 * r, -.36 * r); P.closePath();
    c.save(); c.fillStyle = '#F0C23A'; c.fill(P); c.clip(P);
    for (let i = -8; i <= 8; i++) { c.save(); c.translate(i * .13 * r, -.3 * r); c.rotate(i * .07); c.fillStyle = '#1F4FB0'; c.fillRect(-.032 * r, -1.0 * r, .064 * r, 1.0 * r); c.restore(); }
    c.fillStyle = grad(c, -r, -1.2 * r, r, -.4 * r, [[0, 'rgba(255,255,255,.35)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(20,0,40,.35)']]); c.fill(P); c.restore();
    c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(P);
    c.fillStyle = '#F7D35A'; c.beginPath(); c.moveTo(-.66 * r, -.44 * r); c.quadraticCurveTo(0, -.66 * r, .66 * r, -.44 * r); c.lineTo(.66 * r, -.52 * r); c.quadraticCurveTo(0, -.74 * r, -.66 * r, -.52 * r); c.closePath(); c.fill(); c.stroke();
    c.save(); c.translate(0, -.66 * r); c.fillStyle = '#D89A1C'; c.beginPath(); c.moveTo(-.06 * r, .04 * r); c.quadraticCurveTo(-.1 * r, -.12 * r, 0, -.2 * r); c.quadraticCurveTo(.1 * r, -.12 * r, .06 * r, .04 * r); c.closePath(); c.fill(); c.stroke(); c.restore();
  };
  // Canada: ushanka (fur, flaps tied up) with a red maple-leaf badge
  const ushankaCA = t => (c, r) => { FUA.ushanka(t, false)(c, r); c.save(); c.translate(0, -.95 * r); maple(c, 0, 0, .17 * r, '#D52B1E'); c.strokeStyle = '#FFFFFF'; c.lineWidth = .02 * r; c.stroke(); c.restore(); };
  // Australia: bush hat with dangling corks
  const corkHat = t => (c, r) => { c.save(); c.translate(0, -.8 * r);
    const brim = new Path2D(); brim.ellipse(0, .05 * r, 1.22 * r, .24 * r, 0, 0, TAU); c.fillStyle = grad(c, -r, 0, r, 0, [[0, '#C49A5C'], [1, '#7A5428']]); c.fill(brim); c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(brim);
    for (let i = 0; i < 9; i++) { const a = PI * (.06 + i * .11), px = cos(a) * 1.15 * r, py = sin(a) * .22 * r + .08 * r, sw = .05 * r * sin(t * 5 + i * 1.7), L = (.28 + .06 * (i % 3)) * r; if (abs(px) < .75 * r && py > .15 * r) continue;
      c.strokeStyle = '#3A2A18'; c.lineWidth = .015 * r; c.beginPath(); c.moveTo(px, py); c.lineTo(px + sw, py + L); c.stroke();
      c.save(); c.translate(px + sw, py + L); c.rotate(sw / r * 2); c.fillStyle = '#D9A866'; c.fillRect(-.045 * r, 0, .09 * r, .14 * r); c.strokeStyle = INK; c.lineWidth = .02 * r; c.strokeRect(-.045 * r, 0, .09 * r, .14 * r); c.restore(); }
    const crown = new Path2D(); crown.moveTo(-.58 * r, .05 * r); crown.bezierCurveTo(-.6 * r, -.6 * r, .6 * r, -.6 * r, .58 * r, .05 * r); crown.quadraticCurveTo(0, .14 * r, -.58 * r, .05 * r);
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#B88A4C'], [1, '#6E4A22']]); c.fill(crown); c.stroke(crown);
    c.fillStyle = '#3A2614'; c.fillRect(-.58 * r, -.08 * r, 1.16 * r, .1 * r); c.restore(); };
  // Nigeria: a fila cap (soft, folded to one side) in green with white embroidery
  const fila = t => (c, r) => { c.save(); c.translate(0, -.82 * r); c.rotate(-.08 + .02 * sin(t * 2));
    const P = new Path2D(); P.moveTo(-.66 * r, .12 * r); P.bezierCurveTo(-.7 * r, -.4 * r, -.1 * r, -.62 * r, .5 * r, -.55 * r); P.quadraticCurveTo(.85 * r, -.45 * r, .62 * r, -.2 * r); P.quadraticCurveTo(.66 * r, 0, .68 * r, .12 * r); P.quadraticCurveTo(0, -.02 * r, -.66 * r, .12 * r);
    c.fillStyle = grad(c, -.6 * r, -.5 * r, .6 * r, .1 * r, [[0, '#1BB36A'], [1, '#006B3C']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(P);
    c.save(); c.clip(P); c.strokeStyle = '#FFFFFF'; c.lineWidth = .025 * r; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-.4 * r + i * .2 * r, -.05 * r, .07 * r, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-.66 * r, .02 * r); c.quadraticCurveTo(0, -.1 * r, .68 * r, .02 * r); c.stroke(); c.restore(); c.restore(); };
  // South Korea: gat — black translucent wide-brim hat, tall crown, bead strap behind
  const gat = t => (c, r) => { c.save(); c.translate(0, -.86 * r);
    c.fillStyle = 'rgba(20,20,28,.55)'; c.beginPath(); c.ellipse(0, 0, 1.25 * r, .2 * r, 0, 0, TAU); c.fill(); stroke(c, .035 * r);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = .015 * r; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(cos(a) * .35 * r, sin(a) * .06 * r); c.lineTo(cos(a) * 1.2 * r, sin(a) * .19 * r); c.stroke(); }
    c.fillStyle = 'rgba(15,15,22,.9)'; c.beginPath(); c.moveTo(-.38 * r, 0); c.lineTo(-.33 * r, -.62 * r); c.quadraticCurveTo(0, -.7 * r, .33 * r, -.62 * r); c.lineTo(.38 * r, 0); c.closePath(); c.fill(); stroke(c, .035 * r);
    c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(-.25 * r, -.58 * r, .06 * r, .5 * r); c.restore(); };
  const gatBeads = t => (c, r) => { c.save(); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const y = -.75 * r + i * .2 * r; c.fillStyle = i % 2 ? '#2A1A40' : '#D9B26A'; c.beginPath(); c.arc(s * (1.02 + .02 * sin(t * 3 + i)) * r, y, .055 * r, 0, TAU); c.fill(); stroke(c, .015 * r); } c.restore(); };
  // Netherlands: an orange king's crown with a red tulip stuck in it
  const oranjeCrown = t => (c, r) => { c.save(); c.translate(0, -.86 * r);
    const P = new Path2D(); P.moveTo(-.55 * r, .12 * r); P.lineTo(-.6 * r, -.36 * r); P.lineTo(-.32 * r, -.12 * r); P.lineTo(-.15 * r, -.46 * r); P.lineTo(0, -.16 * r); P.lineTo(.15 * r, -.46 * r); P.lineTo(.32 * r, -.12 * r); P.lineTo(.6 * r, -.36 * r); P.lineTo(.55 * r, .12 * r); P.quadraticCurveTo(0, .02 * r, -.55 * r, .12 * r);
    c.fillStyle = grad(c, 0, -.46 * r, 0, .12 * r, [[0, '#FFB24A'], [1, '#FF6A00']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = .04 * r; c.lineJoin = 'round'; c.stroke(P);
    c.fillStyle = '#FFFFFF'; for (const [x, y] of [[-.6, -.36], [-.15, -.46], [.15, -.46], [.6, -.36]]) { c.beginPath(); c.arc(x * r, y * r, .055 * r, 0, TAU); c.fill(); stroke(c, .02 * r); }
    c.save(); c.translate(.38 * r, -.15 * r); c.rotate(.35 + .06 * sin(t * 2.2));
    c.strokeStyle = '#1F8A3A'; c.lineWidth = .05 * r; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -.45 * r); c.stroke();
    c.fillStyle = '#2BAA4A'; c.beginPath(); c.ellipse(-.1 * r, -.18 * r, .05 * r, .16 * r, -.5, 0, TAU); c.fill(); stroke(c, .02 * r);
    const T = new Path2D(); T.moveTo(-.13 * r, -.45 * r); T.quadraticCurveTo(-.15 * r, -.7 * r, -.09 * r, -.74 * r); T.lineTo(-.04 * r, -.62 * r); T.lineTo(0, -.76 * r); T.lineTo(.04 * r, -.62 * r); T.lineTo(.09 * r, -.74 * r); T.quadraticCurveTo(.15 * r, -.7 * r, .13 * r, -.45 * r); T.quadraticCurveTo(0, -.38 * r, -.13 * r, -.45 * r);
    c.fillStyle = grad(c, 0, -.76 * r, 0, -.4 * r, [[0, '#FF3B4A'], [1, '#B0101E']]); c.fill(T); stroke(c, .025 * r); c.restore(); c.restore(); };
  // Switzerland: green Alpine felt hat with a cord, an edelweiss and a feather
  const alpineHat = t => (c, r) => { c.save(); c.translate(.04 * r, -.84 * r); c.rotate(-.1);
    c.fillStyle = '#1F5A2E'; c.beginPath(); c.ellipse(0, .06 * r, .9 * r, .18 * r, 0, 0, TAU); c.fill(); stroke(c, .04 * r);
    const P = new Path2D(); P.moveTo(-.5 * r, .06 * r); P.bezierCurveTo(-.55 * r, -.45 * r, -.1 * r, -.62 * r, .05 * r, -.48 * r); P.bezierCurveTo(.25 * r, -.6 * r, .55 * r, -.4 * r, .5 * r, .06 * r); P.quadraticCurveTo(0, .14 * r, -.5 * r, .06 * r);
    c.fillStyle = grad(c, -.5 * r, 0, .5 * r, 0, [[0, '#3C8A4E'], [1, '#1A4A26']]); c.fill(P); stroke(c, .04 * r);
    c.fillStyle = '#C0272D'; c.fillRect(-.5 * r, -.06 * r, r, .08 * r);
    c.save(); c.translate(.3 * r, -.12 * r); c.rotate(-.9 + .1 * sin(t * 3)); c.fillStyle = '#5A3A22'; c.beginPath(); c.ellipse(0, -.3 * r, .06 * r, .32 * r, 0, 0, TAU); c.fill(); stroke(c, .02 * r);
    c.strokeStyle = '#E8D8B0'; c.lineWidth = .012 * r; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, -.1 * r - i * .07 * r); c.lineTo(.05 * r, -.14 * r - i * .07 * r); c.stroke(); } c.restore();
    c.save(); c.translate(-.28 * r, -.04 * r); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; c.beginPath(); c.ellipse(cos(a) * .07 * r, sin(a) * .07 * r, .06 * r, .025 * r, a, 0, TAU); c.fill(); stroke(c, .012 * r); } c.fillStyle = '#F2C21A'; c.beginPath(); c.arc(0, 0, .035 * r, 0, TAU); c.fill(); c.restore();
    c.restore(); };
  // Vatican: a white-and-gold mitre with a cross, lappets behind
  const mitreBack = t => (c, r) => { for (const s of [-1, 1]) { c.save(); c.translate(s * .45 * r, -.55 * r); c.rotate(s * .2 + .04 * sin(t * 2.4 + s)); c.fillStyle = '#F4F0E4'; c.fillRect(-.07 * r, 0, .14 * r, .6 * r); c.strokeStyle = INK; c.lineWidth = .03 * r; c.strokeRect(-.07 * r, 0, .14 * r, .6 * r); c.fillStyle = '#D9A520'; c.fillRect(-.07 * r, .5 * r, .14 * r, .06 * r); c.restore(); } };
  const mitre = t => (c, r) => { c.save(); c.translate(0, -.78 * r);
    const P = new Path2D(); P.moveTo(-.55 * r, .1 * r); P.quadraticCurveTo(-.62 * r, -.55 * r, 0, -1.05 * r); P.quadraticCurveTo(.62 * r, -.55 * r, .55 * r, .1 * r); P.quadraticCurveTo(0, 0, -.55 * r, .1 * r);
    c.fillStyle = grad(c, -.6 * r, 0, .6 * r, 0, [[0, '#FFFFFF'], [1, '#D8D2C0']]); c.fill(P); c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(P);
    c.save(); c.clip(P); c.fillStyle = '#E2B12A'; c.fillRect(-.09 * r, -1.1 * r, .18 * r, 1.3 * r); c.fillRect(-.7 * r, -.06 * r, 1.4 * r, .14 * r); c.restore(); c.stroke(P);
    c.fillStyle = '#C8102E'; c.fillRect(-.04 * r, -.72 * r, .08 * r, .3 * r); c.fillRect(-.12 * r, -.64 * r, .24 * r, .08 * r);
    c.restore(); };
  // Greece: a golden olive wreath around the top
  const wreath = t => (c, r) => { c.save();
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = -PI / 2 + s * (.25 + i * .14), x = cos(a) * .98 * r, y = sin(a) * .98 * r;
      c.save(); c.translate(x, y); c.rotate(a + s * 1.0 + .05 * sin(t * 3 + i)); c.fillStyle = i % 2 ? '#C9A227' : '#E8C547'; c.beginPath(); c.ellipse(0, 0, .14 * r, .05 * r, 0, 0, TAU); c.fill(); stroke(c, .015 * r); c.restore(); }
    c.strokeStyle = '#A07C10'; c.lineWidth = .03 * r; c.beginPath(); c.arc(0, 0, .97 * r, -PI / 2 - 1.15, -PI / 2 + 1.15); c.stroke(); c.restore(); };
  // Jamaica: rasta tam (red / gold / green knit) with dreadlocks hanging behind
  const dreads = t => (c, r) => { c.save(); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x0 = s * (.55 + i * .1) * r, y0 = -.65 * r + i * .07 * r, L = (.7 + .08 * (i % 2)) * r, sw = .05 * r * sin(t * 3 + i + s);
      c.strokeStyle = INK; c.lineWidth = .13 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + s * .25 * r, y0 + L * .5, x0 + s * .3 * r + sw, y0 + L); c.stroke();
      c.strokeStyle = '#4A2E18'; c.lineWidth = .09 * r; c.stroke(); c.strokeStyle = 'rgba(255,220,170,.25)'; c.lineWidth = .02 * r; c.stroke(); } c.restore(); };
  const rastaTam = t => (c, r) => { c.save(); c.translate(.05 * r, -.86 * r); c.rotate(.06 * sin(t * 1.6));
    const P = new Path2D(); P.moveTo(-.68 * r, .1 * r); P.bezierCurveTo(-.95 * r, -.55 * r, .3 * r, -.85 * r, .82 * r, -.25 * r); P.quadraticCurveTo(.85 * r, .02 * r, .66 * r, .12 * r); P.quadraticCurveTo(0, 0, -.68 * r, .1 * r);
    c.save(); c.clip(P); [['#D4202C', -.7], ['#FED100', -.45], ['#009B3A', -.2], ['#D4202C', .05]].forEach(([col, y]) => { c.fillStyle = col; c.fillRect(-r, y * r, 2 * r, .26 * r); });
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .02 * r; for (let i = -8; i < 9; i++) { c.beginPath(); c.moveTo(i * .1 * r, -.8 * r); c.lineTo(i * .1 * r + .05 * r, .2 * r); c.stroke(); } c.restore();
    c.strokeStyle = INK; c.lineWidth = .045 * r; c.stroke(P); c.restore(); };
  const W = {
    BR: t => ({ over: [carnival(t)] }), AR: t => ({ over: [boina(t), panuelo(t)] }), JP: t => ({ over: [hachimaki(t)] }), MX: t => ({ over: [sombrero(t)] }),
    IN: t => ({ over: [turban(t)] }), EG: t => ({ under: [nemesBack(t)], over: [nemesCap(t)] }), IT: t => ({ props: [FUA.handlebar(t)] }), CA: t => ({ over: [ushankaCA(t)] }),
    AU: t => ({ over: [corkHat(t)] }), NG: t => ({ over: [fila(t)] }), KR: t => ({ under: [gatBeads(t)], over: [gat(t)] }), NL: t => ({ over: [oranjeCrown(t)] }),
    CH: t => ({ over: [alpineHat(t)] }), VA: t => ({ under: [mitreBack(t)], over: [mitre(t)] }), GR: t => ({ over: [wreath(t)] }), JM: t => ({ under: [dreads(t)], over: [rastaTam(t)] }) };
  for (const [id, fn] of Object.entries(W)) CLIB.wear(id, 'national', fn);
  Object.assign(CLIB.U, { sombrero, boina, panuelo });
})();
