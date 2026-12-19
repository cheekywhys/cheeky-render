// tools/arena/battle_w_katana.js — WEAPON MODULE «Катана» (Japan). Attack: a fast slash. ULT «Blade Storm»: up to DASH_N lightning dashes, each to the nearest
// enemy within DASH_RANGE not yet struck, DASH_DMG each (constant).
(() => {
  const { INK, TAU, lin, rad, ink, glow, STEEL, swing, trail } = BART, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const DASH_N = 3, DASH_RANGE = 360, DASH_DMG = 120, DASH_T = .26;
  function blade(c, r) {   // along +x: black-and-red wrapped grip, a round gold guard, a long curved blade with a bright edge
    c.fillStyle = '#1A1428'; c.beginPath(); c.roundRect(-.42 * r, -.075 * r, .5 * r, .15 * r, .05 * r); c.fill(); ink(c, .03 * r);
    c.strokeStyle = '#C8102E'; c.lineWidth = .035 * r; for (let x = -.38; x < .05; x += .1) { c.beginPath(); c.moveTo(x * r, -.07 * r); c.lineTo((x + .06) * r, .07 * r); c.stroke(); }
    c.beginPath(); c.ellipse(.1 * r, 0, .06 * r, .2 * r, 0, 0, TAU); c.fillStyle = lin(c, 0, -.2 * r, 0, .2 * r, BART.GOLD); c.fill(); ink(c, .03 * r);
    const P = new Path2D(); P.moveTo(.15 * r, -.06 * r); P.quadraticCurveTo(1.0 * r, -.16 * r, 1.78 * r, -.28 * r); P.lineTo(1.6 * r, -.1 * r); P.quadraticCurveTo(.95 * r, .05 * r, .15 * r, .06 * r); P.closePath();
    c.fillStyle = lin(c, 0, -.2 * r, 0, .06 * r, STEEL); c.fill(P); ink(c, .035 * r, P);
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = .025 * r; c.beginPath(); c.moveTo(.2 * r, -.04 * r); c.quadraticCurveTo(1.0 * r, -.13 * r, 1.7 * r, -.25 * r); c.stroke(); }
  BCORE.weapon('katana', {
    name: 'Katana', rar: 'red', kind: 'melee', range: 74, pref: 66, cd: 1.0, wind: .22, dur: .52, dmg: 22, knock: 130,
    ult: { name: 'Blade Storm', charge: 12, cd: 45, dmg: DASH_DMG, n: DASH_N,
      cast(S, f, s) { const I = { kind: 'ult', mod: 'katana', who: f.id, k: 0, hit: [], seg: null, path: [{ x: f.x, y: f.y }] };
        const next = () => { const c = S.ids.map(id => S.F[id]).filter(g => g.alive && g !== f && !g.invis && !I.hit.includes(g.id) && hyp(g.x - f.x, g.y - f.y) <= DASH_RANGE).sort((a, b) => hyp(a.x - f.x, a.y - f.y) - hyp(b.x - f.x, b.y - f.y))[0];
          return c || null; };
        I.step = (S, I, t) => { if (!I.seg) { const g = I.k < DASH_N ? next() : null; if (!g) { f.ctl = null; f.invis = null; return t - (I.tEnd || (I.tEnd = t)) < .6; }
            I.seg = { g: g.id, t0: t, sx: f.x, sy: f.y, tx: g.x, ty: g.y }; }
          const sg = I.seg, u = (t - sg.t0) / DASH_T; f.act = null;
          if (u < 1) { f.ctl = { vx: (sg.tx - sg.sx) / DASH_T, vy: (sg.ty - sg.sy) / DASH_T }; return true; }
          const g = S.F[sg.g]; I.hit.push(sg.g); I.path.push({ x: f.x, y: f.y }); if (g.alive && hyp(g.x - f.x, g.y - f.y) <= 80) S.damage(f, g, DASH_DMG, { mod: 'katana', kind: 'ult', knock: 200 }); else S.say('miss', { src: f.id, dst: sg.g, mod: 'katana' });
          I.k++; I.seg = null; return true; };
        I.snap = (I, t) => ({ mod: 'katana', who: I.who, path: I.path.slice(-4), u: t - I.t0 });
        S.add(I); } },
    hold(c, r, st) { const [a, fl] = swing(st.p, st.w, -.95 + .05 * sin(st.t * 2.4), -2.3, .9); const hx = 1.0 * r, hy = .2 * r;
      if (fl > 0) { c.save(); c.translate(hx, hy); trail(c, 1.55 * r, -2.3, a, 'rgba(255,90,110,.7)', .3 * r, fl); c.restore(); }
      c.save(); c.translate(hx, hy); c.rotate(a); blade(c, r); c.restore(); BART.hand(c, r, hx, hy, a + Math.PI / 2, 'grip', { sleeve: '#23202E' }); },
    icon(c, s, t) { c.save(); c.rotate(-.8); c.translate(-.8 * s * .35, .05 * s); blade(c, s * .36); c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,120,140,.9)'; c.lineWidth = s * .04; c.beginPath(); c.arc(-s * .05, s * .05, s * .36, -2.6, -1.1); c.stroke(); c.restore(); },
    fx(c, I, t, V) { const a = Math.max(0, 1 - Math.max(0, I.u - .9) / .5); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (let k = 1; k < I.path.length; k++) { const p = V.p(I.path[k - 1].x, I.path[k - 1].y, 24), q = V.p(I.path[k].x, I.path[k].y, 24); c.strokeStyle = `rgba(255,80,110,${.6 * a})`; c.lineWidth = 18; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke();
        c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 5; c.stroke(); } c.restore(); } });
})();
