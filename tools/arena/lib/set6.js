// tools/arena/lib/set6.js — countries added for greenland_africa_1 (14.12): GL Greenland, DZ Algeria, CD DR Congo (exact flags, names, idle faces).
// Additive only: nothing else in the library changes. Load after clib.js (+ d2/art.js, fr_art.js, fu_art.js, fu_face.js).
(() => {
  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const starN = (c, x, y, R, n, inner, rot) => { c.beginPath(); for (let i = 0; i < 2 * n; i++) { const a = rot + i * PI / n, rr = i % 2 ? R * inner : R; c[i ? 'lineTo' : 'moveTo'](x + cos(a) * rr, y + sin(a) * rr); } c.closePath(); };
  // Greenland 2:3 (Erfalasorput): white over red; a circle (r = h/3) centred 7/18 of the width from the hoist, its upper half red, lower half white
  function GL(c, x, y, w, h) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#FFFFFF'; c.fillRect(x, y, w, h / 2 + 1); c.fillStyle = '#C8102E'; c.fillRect(x, y + h / 2, w, h / 2);
    const cx = x + w * 7 / 18, cy = y + h / 2, R = h / 3;
    c.fillStyle = '#C8102E'; c.beginPath(); c.arc(cx, cy, R, PI, 2 * PI); c.closePath(); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(cx, cy, R, 0, PI); c.closePath(); c.fill();
    c.restore(); }
  // Algeria 2:3: green | white halves, a red crescent and a red five-point star in the centre (on a ball: smaller, under the mouth)
  function DZ(c, x, y, w, h, o = {}) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#006233'; c.fillRect(x, y, w / 2 + 1, h); c.fillStyle = '#FFFFFF'; c.fillRect(x + w / 2, y, w / 2, h);
    const s = o.ball ? .5 : 1, cx = x + w / 2, cy = o.ball ? y + h * .83 : y + h / 2, R = h / 4 * s;
    c.fillStyle = '#D21034'; c.beginPath(); c.arc(cx, cy, R, 0, 2 * PI); c.arc(cx + R * .25, cy, R * .8, 0, 2 * PI, true); c.fill('evenodd');
    starN(c, cx + R * .42, cy, R * .5, 5, .38, PI); c.fill();
    c.restore(); }
  // DR Congo 3:4: sky blue, a red diagonal (lower hoist → upper fly) with yellow edges, a yellow star in the upper hoist
  function CD(c, x, y, w, h) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#007FFF'; c.fillRect(x, y, w, h);
    const band = (wd, col) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(x - w * .1, y + h * 1.1); c.lineTo(x + w * 1.1, y - h * .1); c.stroke(); };
    band(h * .36, '#F7D618'); band(h * .26, '#CE1021');
    c.fillStyle = '#F7D618'; starN(c, x + w * .19, y + h * .24, h * .17, 5, .4, -PI / 2); c.fill();
    c.restore(); }
  const B = { GL: [GL, 1.5, 1.3, 'GREENLAND', 'GRL', 'smugP', 'up'], DZ: [DZ, 1.5, 1.0, 'ALGERIA', 'ALG', 'smirkT', 'sly'], CD: [CD, 4 / 3, 1.15, 'DR CONGO', 'COD', 'grinT', 'up'] };
  for (const [id, [flag, asp, ballw, name, code, mouth, brow]] of Object.entries(B)) CLIB.add(id, { flag, asp, ballw, name, code, mouth, brow, set: 6 });
})();
