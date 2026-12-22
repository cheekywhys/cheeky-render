// tools/arena/battle_w_axe.js — WEAPON MODULE «Щит и топор» (Australia). Attack: a shield RAM (big knock-back). ULT «Final Chop» on one enemy within CHOP_RANGE:
// health ≤ CULL_HP → knocked out at once; otherwise CHOP_DMG (the threshold is a constant — same for anyone).
(() => {
  const { INK, TAU, lin, rad, ink, glow, STEEL, WOOD, GOLD, swing, trail } = BART, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const CHOP_RANGE = 110, CULL_HP = 300, CHOP_DMG = 180;
  function axe(c, r) { const P = new Path2D(); P.roundRect(-.3 * r, -.06 * r, 1.25 * r, .12 * r, .06 * r); c.fillStyle = lin(c, 0, -.06 * r, 0, .06 * r, WOOD); c.fill(P); ink(c, .035 * r, P);
    const B = new Path2D(); B.moveTo(.75 * r, -.08 * r); B.quadraticCurveTo(1.0 * r, -.5 * r, 1.28 * r, -.5 * r); B.quadraticCurveTo(1.15 * r, 0, 1.28 * r, .42 * r); B.quadraticCurveTo(1.0 * r, .42 * r, .75 * r, .08 * r); B.closePath();
    c.fillStyle = lin(c, .75 * r, 0, 1.28 * r, 0, STEEL); c.fill(B); ink(c, .04 * r, B); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = .03 * r; c.beginPath(); c.moveTo(1.24 * r, -.44 * r); c.quadraticCurveTo(1.13 * r, 0, 1.24 * r, .37 * r); c.stroke(); }
  function shield(c, r, t) { const R = .62 * r; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = rad(c, -.2 * R, -.25 * R, .1 * R, R, [[0, '#D99A5C'], [.7, '#9A5B2A'], [1, '#6A3A16']]); c.fill(); ink(c, .05 * r);
    c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.strokeStyle = 'rgba(70,35,10,.5)'; c.lineWidth = .02 * r; for (let x = -.6; x < .6; x += .2) { c.beginPath(); c.moveTo(x * r, -R); c.lineTo(x * r, R); c.stroke(); } c.restore();   /* fix2: planks clipped to the shield */
    c.beginPath(); c.arc(0, 0, R, 0, TAU); c.lineWidth = .1 * r; c.strokeStyle = lin(c, -R, -R, R, R, STEEL); c.stroke(); c.lineWidth = .03 * r; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, R - .06 * r, 0, TAU); c.stroke();
    c.beginPath(); c.arc(0, 0, .16 * r, 0, TAU); c.fillStyle = lin(c, -.1 * r, -.1 * r, .1 * r, .1 * r, GOLD); c.fill(); ink(c, .03 * r);
    for (let i = 0; i < 5; i++) { const an = i * TAU / 5 - Math.PI / 2 + .2; BART.sparkle(c, cos(an) * .4 * r, sin(an) * .4 * r, .07 * r, .9); } }
  BCORE.weapon('axe', {
    name: 'Shield & Axe', rar: 'gold', kind: 'melee', range: 76, pref: 66, cd: 1.3, wind: .3, dur: .66, dmg: 20, knock: 280,
    ult: { name: 'Final Chop', charge: 13, cd: 40, cull: CULL_HP, dmg: CHOP_DMG,
      cast(S, f, s) { const g = typeof s.tgt === 'string' ? S.F[s.tgt] : null, I = { kind: 'ult', mod: 'axe', who: f.id, x: f.x, y: f.y, tgt: g ? g.id : null, res: 'miss' };
        if (g && g.alive && hyp(g.x - f.x, g.y - f.y) <= CHOP_RANGE) { if (g.hp <= CULL_HP) { I.res = 'cull'; S.damage(f, g, g.hp, { mod: 'axe', kind: 'ult-cull', knock: 300 }); } else { I.res = 'chop'; S.damage(f, g, CHOP_DMG, { mod: 'axe', kind: 'ult', knock: 300 }); } }
        else S.say('miss', { src: f.id, mod: 'axe' });
        I.step = (S, I, t) => t - I.t0 < .9; I.snap = (I, t) => ({ mod: 'axe', who: I.who, x: S.F[I.tgt] ? S.F[I.tgt].x : I.x, y: S.F[I.tgt] ? S.F[I.tgt].y : I.y, res: I.res, u: t - I.t0 });
        S.add(I); } },
    // the shield on the back arm pushed forward on a ram; the axe raised in the front hand
    hold(c, r, st) { const p = st.p, w = st.w; let ram = 0; if (p >= 0) { if (p < w) ram = -.2 * p / w; else { const q = (p - w) / (1 - w); ram = q < .25 ? -.2 + 1.2 * q / .25 : 1 - (q - .25) / .75; } }
      const [a] = swing(st.cast > 0 ? .3 : -1, .3, -1.3 + .05 * sin(st.t * 2), -2.4, .6);
      const hx = .95 * r, hy = .1 * r; c.save(); c.translate(hx, hy); c.rotate(st.cast > 0 ? -2.3 + 2.9 * Math.min(1, st.cast * 3) : a); axe(c, r); c.restore(); BART.hand(c, r, hx, hy, a + Math.PI / 2, 'grip', { sleeve: '#C9A46A' });
      const sx = .72 * r + ram * .5 * r, sy = .42 * r; c.save(); c.translate(sx, sy); c.scale(.55 + .15 * Math.max(0, ram), 1); shield(c, r, st.t); c.restore();
      /* fix2: the three ram speed lines lay across AU's face — removed */ },
    icon(c, s, t) { c.save(); c.translate(-s * .1, s * .08); shield(c, s * .5, t); c.restore(); c.save(); c.translate(-s * .25, s * .2); c.rotate(-.85); axe(c, s * .42); c.restore(); },
    fx(c, I, t, V) { if (I.res === 'miss') return; const P = V.p(I.x, I.y, 30), a = Math.max(0, 1 - I.u / .9); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,230,150,${a})`; c.lineWidth = 16 * a + 2;
      c.beginPath(); c.moveTo(P.x - 70, P.y - 70); c.lineTo(P.x + 70, P.y + 70); c.stroke(); glow(c, P.x, P.y, 110, '#FFD36A', a); c.restore(); } });
})();
