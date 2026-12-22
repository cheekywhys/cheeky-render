// tools/arena/battle_w_staff.js — WEAPON MODULE «Посох» (Egypt). Attack: a thrust with a burst of light. ULT «Black Hole» at a point: for HOLE_T s EVERY ball within
// HOLE_R — the caster too, the hole takes anyone (rule) — is rooted and pulled into the centre. No damage by itself.
(() => {
  const { INK, TAU, lin, rad, ink, glow, GOLD, swing } = BART, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const HOLE_R = 175, HOLE_T = 3.0, PULL = 150, SWIRL = 60;
  function staff(c, r, t) {   // along +x: a gold-and-lapis staff, a winged sun disc on top with a glowing blue orb
    const P = new Path2D(); P.roundRect(-.6 * r, -.06 * r, 1.95 * r, .12 * r, .06 * r); c.fillStyle = lin(c, 0, -.06 * r, 0, .06 * r, GOLD); c.fill(P); ink(c, .035 * r, P);
    for (let x = -.4; x < 1.2; x += .3) { c.fillStyle = '#2456C9'; c.fillRect(x * r, -.06 * r, .1 * r, .12 * r); }
    c.save(); c.translate(1.42 * r, 0);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-.05 * r, 0); c.quadraticCurveTo(-.05 * r, s * .35 * r, -.32 * r, s * .55 * r); c.quadraticCurveTo(-.12 * r, s * .3 * r, -.2 * r, s * .08 * r); c.closePath();
      c.fillStyle = lin(c, 0, 0, 0, s * .5 * r, GOLD); c.fill(); ink(c, .03 * r); c.strokeStyle = '#2456C9'; c.lineWidth = .02 * r; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(-.08 * r, s * k * .1 * r); c.lineTo(-.2 * r, s * (k * .1 + .08) * r); c.stroke(); } }
    glow(c, .1 * r, 0, .55 * r, '#4FA8FF', .7 + .2 * sin(t * 5));
    c.beginPath(); c.arc(.1 * r, 0, .17 * r, 0, TAU); c.fillStyle = rad(c, .05 * r, -.05 * r, .01 * r, .2 * r, [[0, '#E6F6FF'], [.5, '#4FA8FF'], [1, '#123E9A']]); c.fill(); ink(c, .035 * r);
    c.restore(); }
  BCORE.weapon('staff', {
    name: 'Staff', rar: 'purple', kind: 'melee', range: 80, pref: 68, cd: 1.2, wind: .32, dur: .7, dmg: 18, knock: 150,
    ult: { name: 'Black Hole', charge: 12, cd: 45, R: HOLE_R, T: HOLE_T,
      cast(S, f, s) { const p = s.at, I = { kind: 'ult', mod: 'staff', who: f.id, x: p.x, y: p.y, caught: new Set() };
        I.step = (S, I, t) => { const u = t - I.t0, on = u < HOLE_T;
          for (const id of S.ids) { const g = S.F[id]; if (!g.alive) { if (g.pull && g.pull.by === I) g.pull = null; continue; }
            const d = hyp(g.x - I.x, g.y - I.y);
            if (on && d <= HOLE_R) { if (!I.caught.has(id)) { I.caught.add(id); S.say('caught', { who: id, by: I.who, mod: 'staff' }); }
              g.rootAt = Math.max(g.rootAt, t + .05); g.act = null; const k = Math.min(1, d / 30), ux = (I.x - g.x) / (d || 1), uy = (I.y - g.y) / (d || 1);
              g.pull = { by: I, vx: (ux * PULL - uy * SWIRL) * k, vy: (uy * PULL + ux * SWIRL) * k }; }
            else if (g.pull && g.pull.by === I) g.pull = null; }
          return u < HOLE_T + .6; };
        I.snap = (I, t) => ({ mod: 'staff', who: I.who, x: I.x, y: I.y, u: (t - I.t0) / HOLE_T });
        S.add(I); } },
    hold(c, r, st) { let [a, fl] = swing(st.p, st.w, -1.35 + .05 * sin(st.t * 2), -1.9, -.35); if (st.cast > 0) { a = -1.57; fl = Math.max(fl, st.cast); }
      const hx = 1.0 * r, hy = .26 * r; c.save(); c.translate(hx, hy); c.rotate(a); staff(c, r, st.t); if (fl > 0) glow(c, 1.52 * r, 0, 1.1 * r, '#8C5CFF', .9 * fl); c.restore();
      BART.hand(c, r, hx, hy, a + Math.PI / 2, 'grip', { sleeve: '#F2E6C8' }); },
    icon(c, s, t) { c.save(); const R = s * .36;
      for (let k = 0; k < 4; k++) { c.save(); c.rotate(t * 1.4 + k * TAU / 4); c.beginPath(); c.ellipse(0, 0, R * (1.05 - k * .12), R * .38, 0, 0, TAU); c.strokeStyle = ['#E6C7FF', '#B07CFF', '#7A3BE0', '#FFD36A'][k]; c.lineWidth = s * .035; c.stroke(); c.restore(); }
      c.beginPath(); c.arc(0, 0, R * .42, 0, TAU); c.fillStyle = '#05010C'; c.fill(); c.lineWidth = s * .03; c.strokeStyle = '#FFD36A'; c.stroke(); c.restore();
      c.save(); c.rotate(-.75); c.translate(-.6 * s * .4, 0); c.scale(.7, .7); staff(c, s * .4, t); c.restore(); },
    fx(c, I, t, V) { const u = I.u, a = u < .1 ? u / .1 : u > 1 ? Math.max(0, 1 - (u - 1) / .2) : 1; if (a <= 0) return;
      const rr = HOLE_R * (u < .1 ? .3 + 7 * u : 1);
      V.floorEllipse(c, I.x, I.y, rr, `rgba(40,10,70,${.35 * a})`, `rgba(190,140,255,${.55 * a})`, 3);
      c.save(); V.floorTf(c, I.x, I.y);
      for (let k = 0; k < 5; k++) { c.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40, an = k * TAU / 5 + t * 3.2 + q * 4.2, d = rr * (1 - q) * .95; i ? c.lineTo(cos(an) * d, sin(an) * d) : c.moveTo(cos(an) * d, sin(an) * d); }
        c.strokeStyle = `rgba(${k % 2 ? '255,210,110' : '170,110,255'},${.75 * a})`; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); }
      for (let i = 0; i < 26; i++) { const ph = (t * .7 + i * .137) % 1, an = i * 2.4 + t * 2.5 + ph * 3, d = rr * (1 - ph); c.fillStyle = `rgba(255,240,220,${a * (1 - ph)})`; c.beginPath(); c.arc(cos(an) * d, sin(an) * d, 3 + 3 * (1 - ph), 0, TAU); c.fill(); }
      const g = rad(c, 0, 0, 0, rr * .38, [[0, 'rgba(0,0,0,1)'], [.6, 'rgba(10,0,25,.95)'], [1, 'rgba(60,20,110,0)']]); c.fillStyle = g; c.globalAlpha = a; c.beginPath(); c.arc(0, 0, rr * .38, 0, TAU); c.fill();
      c.restore();
      const P = V.p(I.x, I.y, 30); c.save(); c.globalAlpha = a; c.beginPath(); c.arc(P.x, P.y, 34, 0, TAU); c.fillStyle = rad(c, P.x, P.y, 4, 34, [[0, '#000000'], [.8, '#0B0218'], [1, '#2A0F55']]); c.fill();
      c.lineWidth = 5; c.strokeStyle = '#FFD36A'; c.beginPath(); c.ellipse(P.x, P.y, 52, 15, -.15 + .05 * sin(t * 3), 0, TAU); c.stroke(); c.lineWidth = 2; c.strokeStyle = '#FFFFFF'; c.stroke(); c.restore(); } });
})();
