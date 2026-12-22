// tools/arena/lib/set8.js — the 4 countries added for danube_1 (21.12): HU RS BG MD (HR, AT — set5; DE, SK, RO, UA — sets 1–3).
// BASE only (flag by the official proportions and colours, name, code, idle face). o.ball = the flag drawn on a ball: an emblem that would sit
// under the face is moved / scaled so it stays readable (as set5). Load after clib.js (CLIB.add registers FUA.FLAG / ASP / BALLW).
(() => {
  const { INK } = ART, { TAU } = FRA, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const { H3, V3 } = CLIB.U;
  // Hungary 1:2 — red / white / green
  const HU = H3(['#CD2A3E', '#FFFFFF', '#436F4D']);
  // Bulgaria 3:5 — white / green / red
  const BG = H3(['#FFFFFF', '#00966E', '#D62612']);
  // Serbia (state flag) 2:3 — red / blue / white, the lesser arms (red shield, white double-headed eagle, gold crown) toward the hoist
  function rsArms(c, cx, cy, s) {   // s = shield height
    c.save(); c.translate(cx, cy); c.lineJoin = 'round';
    // crown
    c.fillStyle = '#E8B33A'; c.strokeStyle = '#7A5200'; c.lineWidth = s * .03;
    c.beginPath(); c.moveTo(-s * .26, -s * .56); c.lineTo(-s * .3, -s * .78); c.lineTo(-s * .14, -s * .68); c.lineTo(0, -s * .86); c.lineTo(s * .14, -s * .68); c.lineTo(s * .3, -s * .78); c.lineTo(s * .26, -s * .56); c.closePath(); c.fill(); c.stroke();
    // shield
    c.fillStyle = '#C6363C'; c.beginPath(); c.moveTo(-s * .38, -s * .54); c.lineTo(s * .38, -s * .54); c.lineTo(s * .38, s * .1); c.quadraticCurveTo(s * .36, s * .42, 0, s * .52); c.quadraticCurveTo(-s * .36, s * .42, -s * .38, s * .1); c.closePath(); c.fill();
    c.strokeStyle = '#E8B33A'; c.lineWidth = s * .05; c.stroke();
    // white double-headed eagle: two heads, spread wings, the small shield with the cross on the breast
    c.fillStyle = '#FFFFFF';
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, -s * .12); c.quadraticCurveTo(k * s * .16, -s * .44, k * s * .33, -s * .36); c.lineTo(k * s * .3, -s * .24); c.lineTo(k * s * .34, -s * .18); c.lineTo(k * s * .28, -s * .08); c.lineTo(k * s * .3, s * .02); c.quadraticCurveTo(k * s * .14, s * .02, 0, s * .2); c.closePath(); c.fill();
      c.beginPath(); c.arc(k * s * .1, -s * .38, s * .06, 0, TAU); c.fill(); c.beginPath(); c.moveTo(k * s * .15, -s * .4); c.lineTo(k * s * .22, -s * .38); c.lineTo(k * s * .15, -s * .35); c.fill(); }
    c.beginPath(); c.moveTo(-s * .06, s * .16); c.lineTo(0, s * .38); c.lineTo(s * .06, s * .16); c.closePath(); c.fill();
    c.fillStyle = '#C6363C'; c.fillRect(-s * .07, -s * .14, s * .14, s * .2); c.fillStyle = '#FFFFFF'; c.fillRect(-s * .015, -s * .13, s * .03, s * .18); c.fillRect(-s * .06, -s * .055, s * .12, s * .03);
    c.restore();
  }
  const RS = (c, x, y, w, h, o = {}) => { H3(['#C6363C', '#0C4076', '#FFFFFF'])(c, x, y, w, h);
    if (o.ball) rsArms(c, x + w * .3, y + h * .3, h * .3); else rsArms(c, x + w * (.5 - 1 / 7), y + h * .5, h * .58); };
  // Moldova 1:2 — blue / yellow / red (vertical), the arms in the centre: the golden-brown eagle with a cross in the beak, the shield red over blue
  // with the aurochs head (on a ball: smaller, high on the yellow band, above the eyes)
  function mdArms(c, cx, cy, s) {   // s = the eagle's height
    c.save(); c.translate(cx, cy); c.lineJoin = 'round'; c.strokeStyle = '#5A3A10'; c.lineWidth = s * .025;
    c.fillStyle = '#B07A2A';
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, -s * .1); c.quadraticCurveTo(k * s * .2, -s * .42, k * s * .42, -s * .3); c.lineTo(k * s * .38, -s * .16); c.lineTo(k * s * .44, -s * .08); c.lineTo(k * s * .34, s * .02); c.lineTo(k * s * .38, s * .12); c.quadraticCurveTo(k * s * .18, s * .12, 0, s * .3); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(0, -s * .32, s * .07, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#E8C04A'; c.lineWidth = s * .03; c.beginPath(); c.moveTo(s * .05, -s * .48); c.lineTo(s * .05, -s * .3); c.moveTo(s * -.01, -s * .43); c.lineTo(s * .11, -s * .43); c.stroke();   // cross in the beak
    // shield: red over blue, the aurochs head
    c.beginPath(); c.moveTo(-s * .17, -s * .14); c.lineTo(s * .17, -s * .14); c.lineTo(s * .17, s * .1); c.quadraticCurveTo(s * .15, s * .28, 0, s * .32); c.quadraticCurveTo(-s * .15, s * .28, -s * .17, s * .1); c.closePath();
    c.save(); c.clip(); c.fillStyle = '#CC092F'; c.fillRect(-s * .2, -s * .16, s * .4, s * .26); c.fillStyle = '#0046AE'; c.fillRect(-s * .2, s * .09, s * .4, s * .26); c.restore();
    c.strokeStyle = '#5A3A10'; c.lineWidth = s * .025; c.stroke();
    c.fillStyle = '#E8C04A'; c.beginPath(); c.ellipse(0, -s * .02, s * .07, s * .09, 0, 0, TAU); c.fill();
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * s * .05, -s * .09); c.quadraticCurveTo(k * s * .13, -s * .13, k * s * .12, -s * .04); c.lineWidth = s * .02; c.strokeStyle = '#E8C04A'; c.stroke(); }
    c.restore();
  }
  const MD = (c, x, y, w, h, o = {}) => { V3(['#0046AE', '#FFD200', '#CC092F'])(c, x, y, w, h);
    if (o.ball) mdArms(c, x + w / 2, y + h * .8, h * .26); else mdArms(c, x + w / 2, y + h * .5, h * .5); };
  const NEW = { HU, RS, BG, MD };
  // id: [aspect, flag width on the ball (× 2r), NAME, code, idle mouth, brows]
  const B = { HU: [2, 1.25, 'HUNGARY', 'HUN', 'smileT', 'up'], RS: [1.5, 1.1, 'SERBIA', 'SRB', 'tightT', 'flat'], BG: [5 / 3, 1.15, 'BULGARIA', 'BUL', 'smileT', 'up'],
    MD: [2, 1.0, 'MOLDOVA', 'MDA', 'hmP', 'up'] };
  for (const [id, [asp, ballw, name, code, mouth, brow]] of Object.entries(B)) CLIB.add(id, { name, code, mouth, brow, set: 8, flag: NEW[id], asp, ballw });
  Object.assign(CLIB.U, { rsArms, mdArms });
})();
