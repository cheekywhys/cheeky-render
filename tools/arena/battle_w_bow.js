// tools/arena/battle_w_bow.js — WEAPON MODULE «Лук» (Korea). Attack: an arrow (hits the first ball on its path). ULT «Long Shot»: one glowing arrow across the arena,
// the first ball it meets takes SHOT_DMG and is stunned for stunOf(distance flown) = STUN_MIN + STUN_ADD·min(1, d / STUN_FULL) s (the farther, the longer; more stars).
(() => {
  const { INK, TAU, lin, rad, ink, glow, STEEL } = BART, sin = Math.sin, cos = Math.cos, hyp = Math.hypot;
  const ARROW_V = 1000, ARROW_MAX = 520, SHOT_V = 1150, SHOT_MAX = 1500, SHOT_DMG = 120, STUN_MIN = .8, STUN_ADD = 2.4, STUN_FULL = 1000;
  const stunOf = d => STUN_MIN + STUN_ADD * Math.min(1, d / STUN_FULL), starsOf = d => 3 + Math.round(3 * Math.min(1, d / STUN_FULL));
  function bow(c, r, draw, t) {   // a sleek recurve bow (vertical), neon cyan string pulled back by `draw` 0..1
    const P = new Path2D(); P.moveTo(0, -.95 * r); P.quadraticCurveTo(.42 * r, -.75 * r, .32 * r, -.2 * r); P.quadraticCurveTo(.26 * r, 0, .32 * r, .2 * r); P.quadraticCurveTo(.42 * r, .75 * r, 0, .95 * r);
    c.lineCap = 'round'; c.lineWidth = .2 * r; c.strokeStyle = INK; c.stroke(P); c.lineWidth = .12 * r; c.strokeStyle = lin(c, 0, -r, 0, r, [[0, '#2B2F45'], [.5, '#5B6488'], [1, '#2B2F45']]); c.stroke(P);
    c.lineWidth = .04 * r; c.strokeStyle = '#2EF2FF'; c.stroke(P);
    for (const s of [-1, 1]) { c.beginPath(); c.arc(0, s * .95 * r, .06 * r, 0, TAU); c.fillStyle = '#CD2E3A'; c.fill(); ink(c, .025 * r); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(46,242,255,.9)'; c.lineWidth = .035 * r; c.beginPath(); c.moveTo(0, -.95 * r); c.lineTo(-draw * .55 * r, 0); c.lineTo(0, .95 * r); c.stroke(); c.restore(); }
  function arrow(c, L, s, glowCol) { c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = s * .2; c.beginPath(); c.moveTo(-L, 0); c.lineTo(0, 0); c.stroke(); c.strokeStyle = '#E8E2D0'; c.lineWidth = s * .1; c.stroke();
    c.beginPath(); c.moveTo(s * .45, 0); c.lineTo(-s * .05, -s * .2); c.lineTo(-s * .05, s * .2); c.closePath(); c.fillStyle = glowCol || '#C7CFDB'; c.fill(); ink(c, s * .05);
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(-L, 0); c.lineTo(-L - s * .25, k * s * .22); c.lineTo(-L + s * .3, 0); c.closePath(); c.fillStyle = k > 0 ? '#CD2E3A' : '#0047A0'; c.fill(); ink(c, s * .04); } }
  BCORE.weapon('bow', {
    name: 'Bow', rar: 'blue', kind: 'ranged', range: 430, pref: 300, cd: 1.25, wind: .32, dur: .6, dmg: 16, knock: 110,
    strike(S, f, tg) { S.fireProj(f, tg.x, tg.y, { mod: 'bow', speed: ARROW_V, maxD: ARROW_MAX, on: (S, f, g) => S.damage(f, g, 16, { mod: 'bow', kind: 'attack' }) }); S.say('shot', { who: f.id, mod: 'bow' }); },
    ult: { name: 'Long Shot', charge: 14, cd: 40, leadV: SHOT_V, dmg: SHOT_DMG, stunOf, starsOf,
      cast(S, f, s) { const g = s.at, x0 = f.x, y0 = f.y;
        const P = S.fireProj(f, g.x, g.y, { mod: 'bow', speed: SHOT_V, maxD: SHOT_MAX, hitR: BCORE.R + 8, on: (S, f, h, I) => { const d = hyp(h.x - x0, h.y - y0);
          S.damage(f, h, SHOT_DMG, { mod: 'bow', kind: 'ult', knock: 260, dist: d }); S.stun(f, h, stunOf(d), { mod: 'bow', stars: starsOf(d), dist: d }); } });
        P.big = true; f.ctl = { vx: 0, vy: 0 }; const I = { kind: 'ult', mod: 'bow', who: f.id, x0, y0 }; I.step = (S, I, t) => { if (t - I.t0 > .3) f.ctl = null; return t - I.t0 < .35; }; I.snap = () => null; S.add(I); } },
    hold(c, r, st) { const p = st.p, draw = st.cast > 0 ? 1 : p >= 0 && p < st.w ? p / st.w : 0; const hx = 1.05 * r, hy = .12 * r;
      c.save(); c.translate(hx, hy); c.rotate(-.12); bow(c, r * .95, draw, st.t);
      if (draw > .05) { c.save(); c.translate(.45 * r - draw * .55 * r, 0); arrow(c, .75 * r, .5 * r, st.cast > 0 ? '#2EF2FF' : null); if (st.cast > 0) glow(c, .3 * r, 0, .9 * r, '#2EF2FF', .9); c.restore(); } c.restore();
      BART.hand(c, r, hx, hy, Math.PI / 2, 'grip', { sleeve: '#2B2F45' });
      if (draw > .05) BART.hand(c, r, hx - draw * .5 * r, hy, 0, 'pinch', { sleeve: '#2B2F45', ax: .6 * r, ay: .2 * r, s: .36 }); },
    icon(c, s, t) { c.save(); c.translate(-s * .08, 0); c.rotate(.6); bow(c, s * .4, .8, t); c.translate(.2 * s, 0); arrow(c, s * .45, s * .22, '#2EF2FF'); c.restore(); },
    proj(c, P, V, t) { const a = V.p(P.x, P.y, 24), an = Math.atan2(P.uy * .62, P.ux); c.save(); c.translate(a.x, a.y); c.rotate(an);
      if (P.big) { c.globalCompositeOperation = 'lighter'; const g = lin(c, -260, 0, 0, 0, [[0, 'rgba(46,242,255,0)'], [1, 'rgba(46,242,255,.85)']]); c.fillStyle = g; c.fillRect(-260, -9, 260, 18); glow(c, 0, 0, 60, '#2EF2FF', .9); c.globalCompositeOperation = 'source-over'; arrow(c, 60, 26, '#BFFBFF'); }
      else arrow(c, 40, 16); c.restore(); } });
})();
