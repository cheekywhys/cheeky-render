// tools/arena/jungle1_combat.js — J1COMBAT: the FIGHT layer of long_jungle_1 (LONG_RULES §2б «БОЙ», STORYBOARD_long_jungle_1 «СПОСОБНОСТИ»), applied by scene_jungle1.js
// build() right after J1PLAN. Every attack has an OUTCOME (hit / crit / dodge / shield / parry / stun = the counter-stun / counter = ID's silat reflect), a 0.3–0.5 s wind-up
// (the attacker pulls back and glows, the ability icon pops over the head), a visible damage (the bar chunk flies off, a 0.1 s hit-stop, a shake).
// Heroes: passive (proc effect) + A1 from the start; a knock-out = a level (flash + the number by the bar); A2 at level 2 (or the find); the ULTIMATES
// unlock for everyone alive at the gas start (Earth's line) and each is used once: glow + camera push + a 0.5 s slow, then the effect.
// Times in the lists below are BASE plan seconds (P.W adds the breathing inserts). Damage keeps the scripted outs: nobody reaches 0 before his out,
// the gas outs (PE, DE, VN) get no new damage, GB's tea heals him in the final gas (tools/arena/jungle1_fight_check.mjs checks all of it).
window.J1COMBAT = (P, api) => {
  const { TAU, PI, sin, cos, abs, hyp, cl, lerp, seg, sm, eoc, eio, R, IDS, INK, pos, chip } = api;
  const w = P.W, gAt = P.GAT, jg = P.JG, A = window.J1A;
  const CB = P.CB = { ATK: [], ULT: [], PAS: [], CAST: [], LV: {}, HS: [], BOSS: [], CAMP: [], CHUNK: [] };
  const act = (id, s0, s1, kind, o = {}) => P.ACT.push([id, s0, s1, kind, o]);
  const fx = (a, b, y, draw, o = {}) => P.FX.push(Object.assign({ a, b, y, draw }, o));
  const sfx = (s, n, db = 0) => P.SFX.push([s, n, db]);
  const SLOT = { P: '#5A86FF', A1: '#FF8A3A', A2: '#B060FF', U: '#FFC83A', item: '#30C8A0' };
  // ---------------- the ability table (STORYBOARD «СПОСОБНОСТИ»): [passive, A1, A2 = [glyph, 'lvl'] | [find key, 'item', base s], ult]
  const AB = { KR: ['target', 'star', ['zap', 'lvl'], 'target'], RU: ['shield', 'star', ['hand', 'lvl'], 'wave'], GB: ['cup', 'umbrella', ['blade', 'lvl'], 'cloud'],
    DE: ['gear', 'gear', ['gear', 'lvl'], 'zap'], PL: ['wing', 'fist', null, 'wing'], ES: ['swirl', 'cape', ['blade', 'lvl'], 'bull'], GR: ['shield', 'fist', null, 'zap'],
    NL: ['wheel', 'wheel', null, null], PT: ['wave', 'eye', null, null], CH: ['blade', 'blade', null, null], IE: ['leaf', 'fist', null, 'sun'],
    CN: ['swirl', 'fist', ['boomerang', 'item', 80.8], 'dragon'], ID: ['counter', 'blade', ['coconuts', 'item', 157.8], 'peak'], PH: ['hand', 'fist', ['springs', 'item', 117.6], 'swirl'],
    VN: ['leaf', 'hook', ['pit', 'lvl'], 'pit'], TR: ['hand', 'hand', ['drop', 'lvl'], 'drop'], MN: ['arrow', 'arrow', null, null], SA: ['coin', 'coin', null, null],
    MA: ['sun', 'fist', null, null], KE: ['zap', 'zap', ['medkit', 'item', 278.4], 'swirl'], ZA: ['ball', 'fist', null, null], CO: ['eye', 'blade', ['energy', 'item', 112.2], null],
    PE: ['peak', 'drop', null, null], CU: ['bat', 'bat', null, null] };
  const CD = { A1: 7, A2: 9 };
  CB.UNLOCK = P.GAS_T0;   // the ultimates open with the gas (Earth: «The gas is moving... and your ULTIMATES are ready!»)
  // ---------------- glyphs (unit box ±10, white on the slot colour)
  const GL = {
    fist: g => { g.beginPath(); g.roundRect(-8, -6, 16, 13, 4); g.fill(); g.stroke(); g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(-4 + i * 4, -6); g.lineTo(-4 + i * 4, -1); } g.stroke(); },
    blade: g => { g.beginPath(); g.moveTo(-8, 8); g.lineTo(6, -8); g.lineTo(8, -6); g.lineTo(-6, 8); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-9, 3); g.lineTo(-3, 9); g.stroke(); },
    star: g => { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9, a = -PI / 2 + i * PI / 5; g.lineTo(r * cos(a), r * sin(a)); } g.closePath(); g.fill(); g.stroke(); },
    shield: g => { g.beginPath(); g.moveTo(0, -9); g.lineTo(8, -5); g.quadraticCurveTo(7, 5, 0, 9); g.quadraticCurveTo(-7, 5, -8, -5); g.closePath(); g.fill(); g.stroke(); },
    cup: g => { g.beginPath(); g.roundRect(-7, -4, 11, 11, 3); g.fill(); g.stroke(); g.beginPath(); g.arc(5, 1, 3.5, -PI / 2, PI / 2); g.stroke(); g.beginPath(); g.moveTo(-3, -6); g.quadraticCurveTo(-1, -9, -3, -11); g.stroke(); },
    umbrella: g => { g.beginPath(); g.arc(0, -1, 9, PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -1); g.lineTo(0, 7); g.quadraticCurveTo(0, 10, -3, 9); g.stroke(); },
    cloud: g => { g.beginPath(); g.arc(-4, 0, 5, PI / 2, PI * 1.5); g.arc(1, -3, 6, PI, 0); g.arc(6, 1, 4, -PI / 2, PI / 2); g.closePath(); g.fill(); g.stroke(); g.beginPath(); for (const x of [-4, 0, 4]) { g.moveTo(x, 7); g.lineTo(x - 2, 11); } g.stroke(); },
    gear: g => { g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 6 : 9, a = i * PI / 8; g.lineTo(r * cos(a), r * sin(a)); } g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 2.5, 0, TAU); g.stroke(); },
    wing: g => { g.beginPath(); g.moveTo(-8, 8); g.quadraticCurveTo(-6, -8, 8, -9); g.quadraticCurveTo(2, -3, 4, 0); g.quadraticCurveTo(-1, 2, 0, 5); g.closePath(); g.fill(); g.stroke(); },
    swirl: g => { g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i * .5, r = 1 + i * .3; g.lineTo(r * cos(a), r * sin(a)); } g.lineWidth *= 1.6; g.stroke(); },
    cape: g => { g.beginPath(); g.moveTo(-6, -8); g.lineTo(6, -8); g.quadraticCurveTo(10, 4, 8, 9); g.lineTo(-8, 9); g.quadraticCurveTo(-9, 0, -6, -8); g.closePath(); g.fill(); g.stroke(); },
    bull: g => { g.beginPath(); g.ellipse(0, 2, 6, 6, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-5, -2); g.quadraticCurveTo(-10, -4, -9, -10); g.moveTo(5, -2); g.quadraticCurveTo(10, -4, 9, -10); g.stroke(); },
    zap: g => { g.beginPath(); g.moveTo(2, -10); g.lineTo(-6, 1); g.lineTo(-1, 1); g.lineTo(-3, 10); g.lineTo(6, -2); g.lineTo(1, -2); g.closePath(); g.fill(); g.stroke(); },
    wheel: g => { g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.stroke(); g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * PI / 4; g.moveTo(8 * cos(a), 8 * sin(a)); g.lineTo(-8 * cos(a), -8 * sin(a)); } g.stroke(); },
    wave: g => { g.beginPath(); for (let i = 0; i <= 20; i++) { const x = -9 + i * .9; g.lineTo(x, -3 + 3 * sin(i * .9)); } g.stroke(); g.beginPath(); for (let i = 0; i <= 20; i++) { const x = -9 + i * .9; g.lineTo(x, 4 + 3 * sin(i * .9 + 1)); } g.stroke(); },
    eye: g => { g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, -9, 9, 0); g.quadraticCurveTo(0, 9, -9, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill(); },
    leaf: g => { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * PI / 2 + PI / 4); g.beginPath(); g.ellipse(0, -4.5, 3.6, 4.5, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } },
    sun: g => { g.beginPath(); g.arc(0, 0, 4.5, 0, TAU); g.fill(); g.stroke(); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4; g.moveTo(6.5 * cos(a), 6.5 * sin(a)); g.lineTo(9.5 * cos(a), 9.5 * sin(a)); } g.stroke(); },
    dragon: g => { g.beginPath(); for (let i = 0; i <= 20; i++) { const x = -9 + i * .9; g.lineTo(x, 5 * sin(i * .45)); } g.lineWidth *= 2.2; g.stroke(); g.beginPath(); g.arc(9, 0, 3, 0, TAU); g.fill(); },
    counter: g => { g.beginPath(); g.moveTo(-8, -3); g.lineTo(5, -3); g.lineTo(2, -7); g.moveTo(8, 4); g.lineTo(-5, 4); g.lineTo(-2, 8); g.lineWidth *= 1.4; g.stroke(); },
    peak: g => { g.beginPath(); g.moveTo(-9, 8); g.lineTo(-2, -6); g.lineTo(2, -6); g.lineTo(9, 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FF6A2A'; g.beginPath(); g.arc(0, -8, 3, 0, TAU); g.fill(); },
    hook: g => { g.beginPath(); g.moveTo(-6, -9); g.quadraticCurveTo(6, -6, 2, 2); g.quadraticCurveTo(-2, 8, 5, 8); g.lineWidth *= 1.5; g.stroke(); },
    pit: g => { g.beginPath(); g.ellipse(0, 3, 9, 5, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); for (const x of [-4, 0, 4]) { g.moveTo(x - 2, 3); g.lineTo(x, -6); g.lineTo(x + 2, 3); } g.stroke(); },
    drop: g => { g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(8, 2, 0, 8); g.quadraticCurveTo(-8, 2, 0, -9); g.closePath(); g.fill(); g.stroke(); },
    arrow: g => { g.beginPath(); g.moveTo(-9, 9); g.lineTo(7, -7); g.stroke(); g.beginPath(); g.moveTo(9, -9); g.lineTo(2, -7); g.lineTo(7, -2); g.closePath(); g.fill(); g.stroke(); },
    coin: g => { g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 4.5, 0, TAU); g.stroke(); },
    ball: g => { g.beginPath(); g.ellipse(0, 0, 9, 5.5, -.5, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-3, 2); g.lineTo(3, -2); g.stroke(); },
    bat: g => { g.beginPath(); g.moveTo(-8, 8); g.lineTo(3, -5); g.quadraticCurveTo(8, -10, 9, -7); g.quadraticCurveTo(8, -3, 5, -3); g.lineTo(-6, 9); g.closePath(); g.fill(); g.stroke(); },
    target: g => { g.beginPath(); g.arc(0, 0, 7.5, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, 2.5, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-10, 0); g.lineTo(-4, 0); g.moveTo(10, 0); g.lineTo(4, 0); g.moveTo(0, -10); g.lineTo(0, -4); g.moveTo(0, 10); g.lineTo(0, 4); g.stroke(); },
    hand: g => { g.beginPath(); g.roundRect(-6, -2, 12, 10, 3); g.fill(); g.stroke(); g.beginPath(); for (let i = 0; i < 4; i++) g.roundRect(-6 + i * 3.2, -9, 2.6, 8, 1.3); g.fill(); g.stroke(); } };
  // an ability icon: a disc in the slot colour, the glyph; state: 1 ready, 0 locked, (0,1) cooling (the dark sector), 2 = the ult just glowing
  function icon(g, x, y, r, slot, key, st = 1, T = 0) { g.save(); g.translate(x, y);
    if (slot === 'U' && st === 1) { g.fillStyle = `rgba(255,210,60,${.35 + .25 * sin(T * 6)})`; g.beginPath(); g.arc(0, 0, r * 1.35, 0, TAU); g.fill(); }
    g.fillStyle = st === 0 ? '#5A5868' : SLOT[slot]; g.strokeStyle = INK; g.lineWidth = r * .16; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke();
    g.save(); const k = r / 12; g.scale(k, k); g.fillStyle = st === 0 ? '#8A8898' : '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 1.6; g.lineJoin = 'round'; g.lineCap = 'round';
    if (GL[key]) GL[key](g); else if (A.glyph) { g.scale(.13, .13); try { A.glyph(key)(g); } catch (e) { } } g.restore();
    if (st > 0 && st < 1) { g.fillStyle = 'rgba(14,10,28,.62)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -PI / 2, -PI / 2 + TAU * (1 - st)); g.closePath(); g.fill(); }
    if (st === 0) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = r * .12; g.setLineDash([r * .3, r * .25]); g.beginPath(); g.arc(0, 0, r * .78, 0, TAU); g.stroke(); }
    g.restore(); }
  CB.icon = icon;
  // ---------------- positions
  const PX = (t, s) => { if (t === 'BOSS') { const q = gAt(s); return { x: q.x, y: q.y, hy: q.y - 330 }; } if (t === 'JAG') { const q = jg(s); return { x: q.x, y: q.y, hy: q.y - 90 }; }
    const p = pos(t, s); return { x: p.x, y: p.y, hy: p.y - (p.air || 0) - R - 10 }; };
  // ---------------- casts (cool-downs), levels
  const cast = (id, slot, s) => CB.CAST.push([id, slot, s]);
  const KILL = { CH: 'ZA', CU: 'TR', MA: 'RU', MN: 'VN', PT: 'ZA', ZA: 'ES', PH: 'CN', CO: 'CN', TR: 'RU', VN: 'ES', KR: 'RU', ES: 'GB', PL: 'ID', CN: 'RU', KE: 'GB', RU: 'ID', GB: 'ID' };
  CB.KILL = KILL;
  for (const id of IDS) CB.LV[id] = [];
  for (const [v, k] of Object.entries(KILL)) { const o = P.OUT[v]; const t = v === 'VN' ? w(358.3) : o.s; CB.LV[k].push(t + .25); }
  const BOSS_DOWN = w(302.5); for (const k of ['RU', 'KR', 'TR']) CB.LV[k].push(BOSS_DOWN + .4);   // the Guardian: an assist level for the three who finished it
  for (const id of IDS) CB.LV[id].sort((a, b) => a - b);
  const level = (id, s) => 1 + CB.LV[id].filter(t => s >= t).length;
  CB.level = level;
  // ---------------- the outcome machinery
  const HSD = .1;
  function outcome(a, t, s, res, dmg, o) { const tg = Array.isArray(t) ? t : [t];
    for (const id of tg) { const hero = IDS.includes(id), q0 = () => PX(a, s), q1 = () => PX(id, s);
      if (res === 'hit' || res === 'crit' || res === 'shield') { const d = res === 'shield' ? Math.round(dmg * (o.pass ?? .3)) : dmg;
        if (hero && d && !o.ko) { P.HIT.push([id, s, d]); CB.CHUNK.push([id, s, d]); } if (id === 'BOSS' && d) CB.BOSS.push([s, d]);
        if (res !== 'shield') { CB.HS.push([id, s]); if (IDS.includes(a)) CB.HS.push([a, s]); P.SHAKE.push([s, (res === 'crit' ? .9 : .5) * (o.sub ? .4 : o.heavy ? 1.6 : 1)]); }
        if (hero && !o.ko) { const p0 = q0(), p1 = q1(), dx = Math.sign(p1.x - p0.x) || 1; const kb = o.heavy ? 90 : o.sub ? 14 : 34, kd = o.heavy ? .55 : o.sub ? .2 : .35; act(id, s, s + kd, 'fn', { fn: (ss, u, tt, c) => ({ x: c.x + dx * kb * (o.heavy ? eoc(cl(u / .3)) * (1 - seg(u, .6, 1)) : sin(PI * u)), f: { brow: 'worried', squint: .5 } }) }); }
        if (o.sideStar) fx(s, s + .4, 1e9, (g, ss, u) => { const p = PX(id, ss), pa = PX(a, ss), dx = Math.sign(pa.x - p.x) || 1; sideStar(g, p.x + dx * (R + 20), p.hy + 52, u, dx); }, { only: o.only });   /* 19.12: the hit star at the ball's side (the face stays visible) */
        if (!o.noBurst) fx(s, s + .45, 1e9, (g, ss, u) => { const p = PX(id, ss); burst(g, p.x - (p.x - PX(a, ss).x) * .25, p.hy + 40, u, res === 'crit' ? '#FF3030' : res === 'shield' ? '#FFE070' : '#FFFFFF', (res === 'crit' ? 1.6 : 1) * (o.sub ? .55 : o.heavy ? 1.35 : 1)); if (res === 'shield') shieldArc(g, p, PX(a, ss), u); }, { only: o.only });
        if (res === 'crit') fx(s, s + .35, 1e9, (g, ss, u) => { const p = PX(id, ss); g.save(); g.globalAlpha = .55 * (1 - u); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#FF2020'; g.beginPath(); g.arc(p.x, p.hy + 50, R * (1.4 + u), 0, TAU); g.fill(); g.restore(); }, { only: o.only }); }
      else if (res === 'dodge') { const p0 = q0(), p1 = q1(); let ux = p1.x - p0.x, uy = p1.y - p0.y; const L = hyp(ux, uy) || 1; ux /= L; uy /= L; const sx = -uy || 0, sy = ux, k = o.side || 1;
        if (hero && !o.keep) act(id, s - .15, s + .45, 'fn', { fn: (ss, u, tt, c) => { const l = sin(PI * u); return { x: c.x + (ux * 40 + sx * 70 * k) * l, y: c.y + (uy * 20 + sy * 40 * k) * l, air: (c.air || 0) + 30 * l }; } });
        if (hero) fx(s - .15, s + .5, 1e9, (g, ss, u) => { for (let j = 1; j <= 3; j++) { const pp = pos(id, ss - j * .06); g.save(); g.globalAlpha = .28 * (1 - u) * (1 - j / 4); chip(g, id, pp.x, pp.y - (pp.air || 0) - R + 4, R * .95, 0, false); g.restore(); } }, { only: o.only });
        fx(s - .05, s + .3, 1e9, (g, ss, u) => { const p = PX(id, ss); g.save(); g.globalAlpha = 1 - u; g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(p.x - sx * 30 * k, p.hy + 50, R * 1.2, -1 + u, .6 + u); g.stroke(); g.restore(); }, { only: o.only }); }
      else if (res === 'parry') { fx(s, s + .45, 1e9, (g, ss, u) => { const p = PX(id, ss), pa = PX(a, ss); clash(g, lerp(p.x, pa.x, .45), lerp(p.hy, pa.hy, .45) + 40, u); }, { only: o.only });
        if (IDS.includes(a)) { const p0 = q0(), p1 = q1(), dx = Math.sign(p0.x - p1.x) || 1; act(a, s, s + .45, 'fn', { fn: (ss, u, tt, c) => ({ x: c.x + dx * 60 * sin(PI * u), rot: (c.rot || 0) + dx * .25 * sin(PI * u), f: { brow: 'worried', wide: 1 } }) }); } }
      else if (res === 'stun' || res === 'counter') { const back = o.back || 0; if (IDS.includes(a) && back) { P.HIT.push([a, s + .1, back]); CB.CHUNK.push([a, s + .1, back]); } if (id === 'BOSS' && dmg) CB.BOSS.push([s, dmg]);
        fx(s, s + .5, 1e9, (g, ss, u) => { const p = PX(id, ss); burst(g, p.x, p.hy + 40, u, '#9AE8FF', 1.1); if (res === 'counter') counterFx(g, p, PX(a, ss), u); }, { only: o.only });
        if (IDS.includes(a)) { const p0 = q0(), p1 = q1(), dx = Math.sign(p0.x - p1.x) || 1; act(a, s, s + 1.4, 'fn', { fn: (ss, u, tt, c) => ({ x: c.x + dx * 50 * eoc(cl(tt / .3)) * (1 - seg(tt, 1, 1.4)) + 3 * sin(tt * 40), f: { brow: 'worried', squint: .6 } }) });
          fx(s + .1, s + 1.5, 1e9, (g, ss, u) => { const p = PX(a, ss); stars(g, p.x, p.hy - 10, ss); }, { only: o.only }); CB.HS.push([a, s]); }
        P.SHAKE.push([s, .5]); } } }
  // a strike: [attacker, target(s), base s (impact), slot 'A1'|'A2'|'U'|'B' (basic)|'item', outcome, damage, o]
  // THE FIGHT MANNER (owner 18.12, on the whole video): HEAVY — a long wind-up (~.45 s), a big chunk, the knock-back and a bigger shake; FAST — a series
  //   of 3–4 short jabs (the same total damage in small chunks), each one bouncing back; MEDIUM — as before. KO moments and damage totals are unchanged.
  const MANNER = {}; for (const id of 'RU TR CU GR ZA DE'.split(' ')) MANNER[id] = 'heavy'; for (const id of 'KE CN ES IE PH VN PE PT'.split(' ')) MANNER[id] = 'fast';
  CB.MANNER = MANNER;
  function atk(a, t, sb, slot, res, dmg = 0, o = {}) {
    if (MANNER[a] === 'fast' && !o.sub && !o.ranged && !o.ko && !o.still && (res === 'hit' || res === 'crit') && slot !== 'U' && slot !== 'item' && !Array.isArray(t)) {
      const n = dmg >= 20 ? 4 : 3, dt = .13; let left = dmg;
      for (let i = 0; i < n; i++) { const d = i < n - 1 ? Math.floor(dmg / n) : left; left -= d; atk(a, t, sb - (n - 1 - i) * dt, slot, i < n - 1 ? 'hit' : res, d, { ...o, sub: i + 1, wu: .16, noWind: o.noWind || i > 0, noCast: i > 0, sfx: i ? false : o.sfx }); }
      return; }
    if (MANNER[a] === 'heavy' && !o.sub && (res === 'hit' || res === 'crit') && !o.ranged) o = { heavy: 1, ...o, wu: o.wu ?? .45 };
    const s = w(sb), wu = o.wu ?? .4, hero = IDS.includes(a);
    CB.ATK.push({ a, t, s, slot, res, dmg, ab: hero && AB[a] ? (slot === 'A1' ? AB[a][1] : slot === 'A2' ? (AB[a][2] || [])[0] : slot === 'U' ? AB[a][3] : null) : null, ranged: !!o.ranged, o });
    if (hero && !o.noCast && (slot === 'A1' || slot === 'A2')) cast(a, slot, s);
    if (hero && !o.still) { const tg = Array.isArray(t) ? t[0] : t; const p0 = PX(a, s - wu), p1 = PX(tg, s); let dx = p1.x - p0.x, dy = p1.y - p0.y; const L = hyp(dx, dy) || 1; dx /= L; dy /= L;
      const reach = o.ranged ? 0 : cl(L - R * 1.7, 30, 170) * (o.sub ? .6 : 1), back = o.sub ? .12 : .3, pull = o.heavy ? -40 : o.sub ? -10 : -22;
      act(a, s - wu, s + back, 'fn', { fn: (ss, u, tt, c) => { const k = ss < s - .1 ? pull * eoc(seg(ss, s - wu, s - .12)) : ss < s ? lerp(pull, reach, eio(seg(ss, s - .1, s))) : reach * (1 - eio(seg(ss, s, s + back)));
        return { x: c.x + dx * k, y: c.y + dy * k * .6, dir: Math.sign(dx) || c.dir, rot: (c.rot || 0) + (ss < s - .1 ? -.12 : .1) * Math.sign(dx || 1), f: { brow: 'angry' } }; } }); }
    if (hero && !o.noWind) fx(s - wu, s + .15, 1e9, (g, ss, u) => windFx(g, a, ss, seg(ss, s - wu, s), slot, o), { only: o.only });
    if (o.ranged && !o.noProj) { const tg = Array.isArray(t) ? t : [t]; for (const id of tg) fx(s - .3, s, 1e9, (g, ss, u) => { const p0 = PX(a, ss), p1 = PX(id, ss); proj(g, lerp(p0.x, p1.x, u), lerp(p0.hy + 30, p1.hy + 40, u) - 60 * sin(PI * u), Math.atan2(p1.hy - p0.hy, p1.x - p0.x), o.proj || 'arrow', ss); }, { only: o.only }); }
    /* the sound of the strike is set by the fight-sound block at the end (weapon + outcome) */
    outcome(a, t, s, res, dmg, o); }
  function sideStar(g, x, y, u, dx) { g.save(); g.globalAlpha = 1 - u * u; g.translate(x, y); g.rotate(.3 * u); g.fillStyle = '#FFE040'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath();
    for (let i = 0; i < 16; i++) { const rr = (i % 2 ? 12 : 30) * (.7 + .5 * eoc(u)), a = i * PI / 8; g.lineTo(rr * cos(a), rr * sin(a)); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 7 * (1 - u), 0, TAU); g.fill(); g.rotate(-.3 * u);
    g.strokeStyle = '#FFF2A0'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = (dx > 0 ? 0 : PI) + (i - 3) * .45, r0 = 34 + 44 * eoc(u), r1 = r0 + 22 * (1 - u); g.beginPath(); g.moveTo(r0 * cos(a), r0 * sin(a)); g.lineTo(r1 * cos(a), r1 * sin(a)); g.stroke(); } g.restore(); }
  // ---------------- the drawings
  function burst(g, x, y, u, col, k = 1) { g.save(); g.globalAlpha = 1 - u; g.translate(x, y); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath();
    for (let i = 0; i < 16; i++) { const r = (i % 2 ? 22 : 58) * k * (.6 + .6 * eoc(u)), a = i * PI / 8 + .2; g.lineTo(r * cos(a), r * sin(a)); } g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = col; g.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .4, r0 = 60 * k * eoc(u), r1 = r0 + 40 * k; g.beginPath(); g.moveTo(r0 * cos(a), r0 * sin(a)); g.lineTo(r1 * cos(a), r1 * sin(a)); g.stroke(); } g.restore(); }
  function shieldArc(g, p, pa, u) { const a = Math.atan2(pa.hy - p.hy, pa.x - p.x); g.save(); g.globalAlpha = .9 * (1 - u); g.strokeStyle = '#9AD8FF'; g.lineWidth = 12; g.beginPath(); g.arc(p.x, p.hy + 50, R * 1.25, a - .9, a + .9); g.stroke();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.stroke(); for (let i = 0; i < 9; i++) { const b = a + (i - 4) * .22, r0 = R * 1.3, r1 = r0 + 30 + 40 * eoc(u) * ((i * 7) % 3 + 1) / 3; g.strokeStyle = i % 2 ? '#FFE060' : '#FFFFFF'; g.lineWidth = 4; g.beginPath(); g.moveTo(p.x + r0 * cos(b), p.hy + 50 + r0 * sin(b)); g.lineTo(p.x + r1 * cos(b), p.hy + 50 + r1 * sin(b)); g.stroke(); } g.restore(); }
  function clash(g, x, y, u) { g.save(); g.translate(x, y); g.globalAlpha = 1 - u * .8; g.lineCap = 'round'; for (const [col, lw] of [[INK, 16], ['#E8ECF4', 9]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(-40, -40); g.lineTo(40, 40); g.moveTo(40, -40); g.lineTo(-40, 40); g.stroke(); }
    burst(g, 0, 0, u, '#FFF080', .7); g.restore(); }
  function counterFx(g, p, pa, u) { const a = Math.atan2(pa.hy - p.hy, pa.x - p.x); g.save(); g.translate(p.x, p.hy + 40); g.rotate(a); g.globalAlpha = 1 - u; g.strokeStyle = '#FFD040'; g.lineWidth = 10; g.lineCap = 'round';
    for (const d of [-26, 0, 26]) { const r = 60 + 140 * eoc(u); g.beginPath(); g.moveTo(r - 50, d); g.lineTo(r, d); g.lineTo(r - 16, d - 14); g.moveTo(r, d); g.lineTo(r - 16, d + 14); g.stroke(); } g.restore(); }
  function stars(g, x, y, s) { for (let i = 0; i < 4; i++) { const a = s * 5 + i * TAU / 4; g.save(); g.translate(x + 48 * cos(a), y + 14 * sin(a)); g.scale(1.6, 1.6); g.fillStyle = '#FFE040'; g.strokeStyle = INK; g.lineWidth = 1.6; GL.star(g); g.restore(); } }
  function proj(g, x, y, a, kind, s) { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = INK; g.fillStyle = '#E8D8B0'; g.lineWidth = 4;
    if (kind === 'arrow') { g.beginPath(); g.moveTo(-60, 0); g.lineTo(30, 0); g.stroke(); g.beginPath(); g.moveTo(42, 0); g.lineTo(26, -9); g.lineTo(26, 9); g.closePath(); g.fill(); g.stroke(); }
    else if (kind === 'coin') { g.fillStyle = '#FFD040'; g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fill(); g.stroke(); }
    else if (kind === 'spit') { g.fillStyle = '#E8F0FF'; g.beginPath(); g.ellipse(0, 0, 20, 11, 0, 0, TAU); g.fill(); g.stroke(); }
    else if (kind === 'medal') { g.rotate(s * 20); g.fillStyle = '#FFD040'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 20, b = i * PI / 5; g.lineTo(r * cos(b), r * sin(b)); } g.closePath(); g.fill(); g.stroke(); }
    else { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.stroke(); } g.restore(); }
  function windFx(g, a, s, u, slot, o) { const p = PX(a, s); const col = slot === 'U' ? '#FFC83A' : slot === 'A2' ? '#C080FF' : slot === 'A1' ? '#FF9A40' : '#FFFFFF';
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 * sm(u) * (1 - seg(u, 1, 1.3)); const gr = g.createRadialGradient(p.x, p.hy + 55, R * .5, p.x, p.hy + 55, R * 2); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.hy + 55, R * 2, 0, TAU); g.fill(); g.restore();
    if (slot !== 'B') { const ab = AB[a]; const key = slot === 'A1' ? ab[1] : slot === 'A2' ? ab[2][0] : slot === 'U' ? ab[3] : slot === 'P' ? ab[0] : o.item; icon(g, p.x, p.hy - 40 - 20 * eoc(u), 26 * (.6 + .4 * eoc(cl(u * 2))), slot === 'item' ? 'item' : slot, key, 1, s); } }
  // ---------------- the bar under a hero: HP + the level badge + the ability icons (drawn by the engine's hero())
  // when a hero's ability icons are shown (owner 17.12): during the hero's current fight (its attacks given/taken, chained with gaps ≤ 8 s: from 1 s before
  // the first to 2 s after the last), 2 s after any use (cast, ult, passive proc), and for everyone alive 2.5 s at the ult unlock. Otherwise only the HP bar.
  let HUDW = null; function hudOn(id, s) { if (!HUDW) { HUDW = {}; const T = {}; const add = (k, t) => (T[k] = T[k] || []).push(t);
      for (const a of CB.ATK) { add(a.a, a.s); if (a.t !== 'BOSS') add(a.t, a.s); } for (const U of CB.ULT) add(U.a, U.s);
      for (const k in T) { const L = T[k].sort((a, b) => a - b), W = []; for (const t of L) { const l = W[W.length - 1]; if (l && t - l[1] <= 8) l[1] = t; else W.push([t, t]); } HUDW[k] = W.map(([a, b]) => [a - 1, b + 2]); }
      for (const [k, , t] of CB.CAST) (HUDW[k] = HUDW[k] || []).push([t, t + 2]); for (const q of CB.PAS) (HUDW[q.id] = HUDW[q.id] || []).push([q.s, q.s + q.d + 2]); }
    return (s >= CB.UNLOCK && s < CB.UNLOCK + 2.5) || (HUDW[id] || []).some(([a, b]) => s >= a && s < b); }  CB.bar = (g, id, x, y, h, s, gassed, T, hpBar) => { if (s < P.GO) return; hpBar(g, x, y, h, gassed, s);
    const lv = level(id, s), up = CB.LV[id].find(t => s >= t && s < t + 1.2); const nt = g.__noTL; g.__noTL = 1;   // the level number is part of the hero's HUD (like the chips), not a caption
    if (lv >= 2) { g.save(); g.translate(x - 72, y + 7); const k = up != null ? 1 + .6 * sin(PI * seg(s, up, up + .6)) : 1; g.scale(k, k); g.fillStyle = up != null ? '#FFE060' : '#2A2440'; g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fill(); g.stroke();
    g.font = '900 17px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = up != null ? INK : '#FFFFFF'; g.fillText(String(lv), 0, 1); g.restore(); } g.__noTL = nt;   // 17.12 owner: the digit only from level 2
    if (up != null) { const u = seg(s, up, up + 1.2); g.save(); g.globalAlpha = 1 - u; g.strokeStyle = '#FFE060'; g.lineWidth = 8; g.beginPath(); g.arc(x, y - R - 10, R * (1.1 + 1.2 * eoc(u)), 0, TAU); g.stroke();
      g.fillStyle = '#FFE060'; g.strokeStyle = INK; g.lineWidth = 3; for (const dx of [-40, 40]) { const yy = y - 60 - 120 * eoc(u); g.beginPath(); g.moveTo(x + dx - 14, yy + 10); g.lineTo(x + dx, yy - 8); g.lineTo(x + dx + 14, yy + 10); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
    const ab = AB[id]; if (!ab || !hudOn(id, s)) return; const L = [['P', ab[0], 1]];   // 17.12 owner: the icons only in the hero's current fight and 2 s after a use
    const cdSt = (slot, cd) => { const c = CB.CAST.filter(q => q[0] === id && q[1] === slot && q[2] <= s).pop(); return c && s < c[2] + cd ? cl((s - c[2]) / cd, .02, .98) : 1; };
    L.push(['A1', ab[1], cdSt('A1', CD.A1)]);
    if (ab[2]) { if (ab[2][1] === 'lvl') L.push(['A2', ab[2][0], lv >= 2 ? cdSt('A2', CD.A2) : 0]); else L.push(['item', ab[2][0], s >= w(ab[2][2]) ? 1 : 0]); }
    if (ab[3]) { const used = CB.ULT.find(q => q.a === id && s >= q.s); L.push(['U', ab[3], s < CB.UNLOCK ? 0 : used ? cl((s - used.s) / 40, .02, .98) : 1]); }
    const pr = CB.PAS.find(q => q.id === id && s >= q.s && s < q.s + q.d);
    L.forEach(([slot, key, st], i) => { const xx = x + (i - (L.length - 1) / 2) * 26, yy = y + 31; icon(g, xx, yy, 11, slot, key, st, s);
      if (slot === 'P' && pr) { const u = seg(s, pr.s, pr.s + pr.d); g.save(); g.globalAlpha = 1 - u; g.strokeStyle = '#9AB8FF'; g.lineWidth = 5; g.beginPath(); g.arc(xx, yy, 11 + 20 * eoc(u), 0, TAU); g.stroke(); g.restore(); }
      if (slot === 'U' && s >= CB.UNLOCK && s < CB.UNLOCK + 2.5) { const u = seg(s, CB.UNLOCK, CB.UNLOCK + 2.5); g.save(); g.globalAlpha = 1 - u; g.strokeStyle = '#FFD040'; g.lineWidth = 6; g.beginPath(); g.arc(xx, yy, 11 + 40 * eoc(u), 0, TAU); g.stroke(); g.restore(); } }); };
  // the bar chunk: a piece of the bar (its damage) flies off with a flash
  fxChunks();
  function fxChunks() { /* filled after the lists (CB.CHUNK) */ }
  // ---------------- passives: [id, base s, kind, dur]
  function pas(id, sb, kind, d = 1.4) { const s = w(sb); CB.PAS.push({ id, s, d, kind });
    fx(s, s + d, 1e9, (g, ss, u) => { const p = PX(id, ss); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7 * (1 - u); g.strokeStyle = '#7AA0FF'; g.lineWidth = 12; g.beginPath(); g.arc(p.x, p.hy + 55, R * (1.15 + .5 * eoc(u)), 0, TAU); g.stroke(); g.restore();
      icon(g, p.x + 78, p.hy - 10 - 30 * eoc(cl(u * 3)), 30, 'P', AB[id][0], 1, ss); PASFX[kind] && PASFX[kind](g, p, ss, u, id); }); }
  const PASFX = {
    speed: (g, p, s, u) => { g.save(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const yy = p.hy + 20 + i * 18, x0 = p.x - R * 1.3 - ((s * 900 + i * 37) % 80); g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 - 70, yy); g.stroke(); } g.restore(); },
    heal: (g, p, s, u) => { g.save(); for (let i = 0; i < 6; i++) { const q = (u * 1.6 + i / 6) % 1, xx = p.x + (i - 2.5) * 22, yy = p.hy + 40 - 120 * q; g.globalAlpha = 1 - q; g.fillStyle = '#50E070'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.rect(xx - 5, yy - 14, 10, 28); g.rect(xx - 14, yy - 5, 28, 10); g.fill(); g.stroke(); } g.restore(); },
    gear: (g, p, s, u) => { for (let i = 0; i < 3; i++) { const a = s * 2 + i * TAU / 3; g.save(); g.translate(p.x + 80 * cos(a), p.hy + 50 + 50 * sin(a)); g.rotate(s * 6 * (i % 2 ? 1 : -1)); g.scale(1.8, 1.8); g.fillStyle = '#C8CCD8'; g.strokeStyle = INK; g.lineWidth = 1.5; GL.gear(g); g.restore(); } },
    wing: (g, p, s, u) => { for (const sd of [-1, 1]) { g.save(); g.translate(p.x - 50, p.hy + 30); g.scale(sd * -3.2, 3.2); g.globalAlpha = .9 * (1 - u * .5); g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = .9; GL.wing(g); g.restore(); } PASFX.speed(g, p, s, u); },
    ghost: (g, p, s, u, id) => { const k = eoc(cl(u * 3)); for (let j = 3; j >= 1; j--) { g.save(); g.globalAlpha = (.55 - j * .1) * (1 - seg(u, .6, 1)); chip(g, id, p.x - j * 70 * k, p.hy + 55 - j * 6, R * (1 - j * .05), 0, false); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(120,170,255,.35)'; g.beginPath(); g.arc(p.x - j * 70 * k, p.hy + 55 - j * 6, R * 1.05, 0, TAU); g.fill(); g.restore(); }   // 17.12: bigger, 70 px steps, blue-tinted (readable at 540p)
      g.save(); g.globalAlpha = .85 * (1 - u); g.strokeStyle = '#BFD8FF'; g.lineWidth = 8; g.lineCap = 'round'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(p.x - R * 1.2, p.hy + 55 + i * 34); g.lineTo(p.x - R * 1.2 - 210 * k, p.hy + 55 + i * 34 - 10); g.stroke(); } g.restore(); },
    shield: (g, p, s, u) => { g.save(); g.globalAlpha = .8 * (1 - u); g.translate(p.x + 70, p.hy + 55); g.scale(4, 4); g.fillStyle = 'rgba(150,200,255,.5)'; g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.2; GL.shield(g); g.restore(); },
    swim: (g, p, s, u) => { g.save(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; for (let i = 0; i < 3; i++) { const q = (s * 1.5 + i / 3) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.moveTo(p.x - 40, p.hy + 110); g.quadraticCurveTo(p.x - 120 - 80 * q, p.hy + 100 - 40 * q, p.x - 200 - 120 * q, p.hy + 120 - 50 * q); g.stroke(); } g.restore(); PASFX.speed(g, p, s, u); },
    knife: (g, p, s, u) => { const n = 5; for (let i = 0; i < n; i++) { const a = -PI / 2 + (i - 2) * .38 * eoc(cl(u * 2)), on = Math.floor(s * 5) % n === i; g.save(); g.translate(p.x, p.hy + 20); g.rotate(a); g.fillStyle = on ? '#FFFFFF' : '#C8CCD8'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(-5, -80, 10, 50, 3); g.fill(); g.stroke(); g.restore(); } },
    luck: (g, p, s, u) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4 * (1 - u); g.fillStyle = '#60FF90'; g.beginPath(); g.arc(p.x, p.hy + 55, R * 1.7, 0, TAU); g.fill(); g.restore();   // 17.12: big four-leaf clovers + gold sparkles
      for (let i = 0; i < 4; i++) { const a = s * 2.6 + i * TAU / 4; g.save(); g.translate(p.x + 120 * cos(a), p.hy + 50 + 80 * sin(a)); g.rotate(s * 3); for (let l = 0; l < 4; l++) { g.save(); g.rotate(l * PI / 2); g.translate(0, -14); g.scale(2.4, 2.4); g.fillStyle = '#30B050'; g.strokeStyle = INK; g.lineWidth = 1.2; GL.leaf(g); g.restore(); } g.restore(); }
      g.fillStyle = '#FFE060'; for (let i = 0; i < 8; i++) { const q = (s * 1.3 + i / 8) % 1, a = i * 2.3; g.save(); g.globalAlpha = 1 - q; g.translate(p.x + (60 + 90 * q) * cos(a), p.hy + 40 + (60 + 90 * q) * sin(a) * .7); g.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 4 : 16; g.lineTo(r * cos(j * PI / 4), r * sin(j * PI / 4)); } g.closePath(); g.fill(); g.restore(); } },
    climb: (g, p, s, u) => { g.save(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const yy = p.hy + 80 - ((s * 160 + i * 40) % 120); g.globalAlpha = .8; g.beginPath(); g.moveTo(p.x - 90, yy + 14); g.lineTo(p.x - 76, yy); g.lineTo(p.x - 62, yy + 14); g.stroke(); } g.restore(); },
    camo: (g, p, s, u) => { for (let i = 0; i < 7; i++) { const a = s * 2.4 + i * TAU / 7, r = 80 - 20 * u; g.save(); g.translate(p.x + r * cos(a), p.hy + 55 + r * .6 * sin(a)); g.rotate(a); g.fillStyle = '#5AA040'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 14, 7, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } },
    grip: (g, p, s, u) => { g.save(); g.translate(p.x + 66, p.hy + 40); g.scale(3.4, 3.4); g.fillStyle = '#F0C898'; g.strokeStyle = INK; g.lineWidth = 1; GL.hand(g); g.restore(); },
    gold: (g, p, s, u) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .45 * (1 - u); g.fillStyle = '#FFC830'; g.beginPath(); g.arc(p.x, p.hy + 55, R * 1.6, 0, TAU); g.fill(); g.restore(); for (let i = 0; i < 4; i++) { const q = (u * 1.4 + i / 4) % 1; proj(g, p.x + (i - 1.5) * 30, p.hy + 30 - 100 * q, 0, 'coin', s); } },
    tire: (g, p, s, u) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 * (1 - u); g.fillStyle = '#60FFA0'; g.beginPath(); g.arc(p.x, p.hy + 55, R * 1.6, 0, TAU); g.fill(); g.restore();   // 17.12: tireless = big rising green rings + up arrows
      g.save(); g.strokeStyle = '#50F090'; g.lineWidth = 12; for (let i = 0; i < 3; i++) { const q = (s * .9 + i / 3) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(p.x, p.hy + 120 - 160 * q, R * (1.3 + .6 * q), R * .45 * (1.3 + .6 * q), 0, 0, TAU); g.stroke(); }
      g.globalAlpha = 1 - u * .6; g.fillStyle = '#50F090'; g.strokeStyle = INK; g.lineWidth = 4; for (const sd of [-1, 1]) { const ax = p.x + sd * (R * 1.5), ay = p.hy + 60 - 40 * ((s * 1.5) % 1); g.beginPath(); g.moveTo(ax, ay - 40); g.lineTo(ax + 26, ay - 8); g.lineTo(ax + 10, ay - 8); g.lineTo(ax + 10, ay + 30); g.lineTo(ax - 10, ay + 30); g.lineTo(ax - 10, ay - 8); g.lineTo(ax - 26, ay - 8); g.closePath(); g.fill(); g.stroke(); } g.restore(); },
    rugby: (g, p, s, u) => { g.save(); g.translate(p.x + 62, p.hy + 70); g.rotate(-.5); g.fillStyle = '#8A4A20'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 30, 18, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#FFFFFF'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.stroke(); g.restore(); PASFX.speed(g, p, s, u); },
    sense: (g, p, s, u) => { g.save(); g.strokeStyle = '#FF4040'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = -2; i <= 2; i++) { const a = -PI / 2 + i * .35, r0 = R * 1.1, r1 = r0 + 30 + 20 * sin(s * 20 + i); g.beginPath(); g.moveTo(p.x + r0 * cos(a), p.hy + 50 + r0 * sin(a)); g.lineTo(p.x + r1 * cos(a), p.hy + 50 + r1 * sin(a)); g.stroke(); } g.restore(); },
    bat: (g, p, s, u) => { g.save(); g.globalAlpha = 1 - u; g.strokeStyle = '#FFFFFF'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(p.x + 20, p.hy + 50, R * 1.6, -2.4 + 2 * eoc(u), -.6 + 2 * eoc(u)); g.stroke(); g.restore(); },
    archer: (g, p, s, u) => { g.save(); g.fillStyle = 'rgba(200,170,120,.7)'; for (let i = 0; i < 5; i++) { const q = (s * 2 + i / 5) % 1; g.globalAlpha = .7 * (1 - q); g.beginPath(); g.arc(p.x - 40 - 90 * q, p.hy + 110 - 20 * q, 10 + 18 * q, 0, TAU); g.fill(); } g.restore();
      g.save(); g.translate(p.x - 10, p.hy + 120); g.fillStyle = '#8A5A30'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 60, 16, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(50, -6); g.lineTo(76, -36); g.lineTo(84, -22); g.closePath(); g.fill(); g.stroke(); g.restore(); },
    climber: (g, p, s, u) => PASFX.climb(g, p, s, u), crit: (g, p, s, u) => { g.save(); g.globalAlpha = 1 - u; g.translate(p.x, p.hy + 55); g.scale(5, 5); g.strokeStyle = '#FF3030'; g.fillStyle = '#FF3030'; g.lineWidth = 1.4; GL.target(g); g.restore(); },
    armor: (g, p, s, u) => PASFX.shield(g, p, s, u), counter: (g, p, s, u) => { g.save(); g.translate(p.x, p.hy - 20); g.scale(3, 3); g.strokeStyle = '#FFD040'; g.lineWidth = 1.6; GL.counter(g); g.restore(); } };
  // ---------------- ultimates: [caster, base s (the effect starts), kind, the hits [[target, outcome, damage, o]], o]
  function ult(a, sb, kind, hits = [], o = {}) { const s = w(sb), d = o.d || 1.6; const U = { a, s, kind, hits, d, o }; CB.ULT.push(U);
    P.SLOW.push({ s: s - .3, d: .22, k: .55, ult: 1 }); CB.CAMP.push([s - .8, s + Math.min(d, 1.6) + .2, a, o.camAt, hits.map(h => h[0]), o.box]);
    fx(s - .7, s + .1, 1e9, (g, ss, u) => { const p = PX(a, ss); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + ss * 2, r0 = R * 1.1, r1 = r0 + 60 + 50 * sm(u) + 15 * sin(ss * 20 + i); g.globalAlpha = .6 * sm(u);
        g.strokeStyle = '#FFD040'; g.lineWidth = 8; g.beginPath(); g.moveTo(p.x + r0 * cos(an), p.hy + 55 + r0 * sin(an)); g.lineTo(p.x + r1 * cos(an), p.hy + 55 + r1 * sin(an)); g.stroke(); }
      const gr = g.createRadialGradient(p.x, p.hy + 55, R, p.x, p.hy + 55, R * 2.6); gr.addColorStop(0, `rgba(255,210,60,${.6 * sm(u)})`); gr.addColorStop(1, 'rgba(255,210,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.hy + 55, R * 2.6, 0, TAU); g.fill(); g.restore();
      icon(g, p.x, p.hy - 50 - 20 * eoc(u), 30, 'U', AB[a][3], 1, ss); }, { only: o.only });
    fx(s - .1, s + d, o.y ?? 1e9, (g, ss, u) => ULTFX[kind](g, ss, u, U), { only: o.only });
    /* the ult sound: the fight-sound block (US table) */
    for (const [t, res, dmg, oo = {}] of hits) { const st = s + (oo.at ?? .4); CB.ATK.push({ a, t, s: st, slot: 'U', res, dmg, ab: AB[a][3], ult: kind, o: oo }); outcome(a, t, st, res, dmg, Object.assign({ only: o.only }, oo)); }
    return U; }
  const tgP = (U, i, s) => PX(U.hits[i][0], s);
  const ULTFX = {
    pot: (g, s, u, U) => { const p = PX(U.a, s), b = tgP(U, 0, s), k = sm(cl(u * 2.5)); g.save(); g.translate(p.x + 70, p.y - 20); g.fillStyle = '#2A2A30'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 40, 30, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#FFD040'; g.beginPath(); g.ellipse(0, -20, 34, 12, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
      const C = ['#FF3A3A', '#FF9A2A', '#FFE040', '#40D060', '#3A8AFF', '#8A4AE0']; g.save(); g.lineCap = 'round'; g.globalAlpha = 1 - seg(u, .7, 1); C.forEach((col, i) => { g.strokeStyle = col; g.lineWidth = 16; g.beginPath(); const x0 = p.x + 70, y0 = p.y - 40, x1 = lerp(x0, b.x, k), y1 = lerp(y0, b.hy + 40, k); g.moveTo(x0, y0 + i * 14); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 380 + i * 14, x1, y1 + i * 14); g.stroke(); }); g.restore();
      if (u > .3) { g.save(); g.globalAlpha = .8 * (1 - seg(u, .3, .6)); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(b.x, b.hy + 40, 200 * eoc(seg(u, .3, .6)), 0, TAU); g.fill(); g.restore(); stars(g, b.x, b.hy - 20, s); } },
    zeus: (g, s, u, U) => { const b = tgP(U, 0, s); g.save(); g.fillStyle = '#4A4A60'; g.strokeStyle = INK; g.lineWidth = 6; g.globalAlpha = sm(cl(u * 4)) * (1 - seg(u, .8, 1)); for (const [dx, r] of [[-90, 70], [0, 95], [100, 75]]) { g.beginPath(); g.arc(b.x + dx, b.hy - 330, r, 0, TAU); g.fill(); g.stroke(); } g.restore();
      if (u > .22 && u < .62) { const L = [[b.x, b.hy - 300]]; for (let i = 1; i <= 6; i++) L.push([b.x + (i % 2 ? 50 : -50) * (1 + sin(s * 50 + i)), b.hy - 300 + i * 60]); g.save(); g.lineJoin = 'round'; for (const [col, lw] of [['rgba(150,210,255,.5)', 46], ['#FFFFFF', 16], ['#FFF8A0', 7]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } g.restore();
        g.save(); g.globalAlpha = .5; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(b.x, b.hy + 60, 180, 0, TAU); g.fill(); g.restore(); } },
    turbo: (g, s, u, U) => { const p = PX(U.a, s); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const pp = PX(U.a, s - i * .04); g.globalAlpha = .6 * (1 - i / 8) * (1 - seg(u, .7, 1)); g.fillStyle = i % 2 ? '#FF8A20' : '#FFE060'; g.beginPath(); g.arc(pp.x - 40, pp.hy + 80, 40 - i * 3, 0, TAU); g.fill(); } g.restore(); },
    // 18.12 (owner): KE = speed, not flat circles — afterimages + white streaks behind the runner, light dust puffs behind him on the ground, never on the heroes
    dust: (g, s, u, U) => { const p = PX(U.a, s), q = tgP(U, 0, s), vx = q.x - p.x, vy = q.y - p.y, vl = hyp(vx, vy) || 1, bx = -vx / vl, by = -vy / vl,   /* KE dashes at PL: the trail points away from PL, never over him */ al = 1 - seg(u, .8, 1), k = eoc(cl(u * 4));
      g.save(); g.globalAlpha = al; for (let i = 0; i < 9; i++) { const t = (s * 2.2 + i / 9) % 1, d = R * 1.4 + 260 * t, sx = p.x + bx * d + (i % 3 - 1) * 26 * -by, sy = p.y + 40 + by * d * .6 + (i % 3 - 1) * 10;
        const r = (16 + 34 * t) * k; const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, `rgba(222,196,150,${.55 * (1 - t)})`); gr.addColorStop(1, 'rgba(222,196,150,0)'); g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill(); }
      for (let j = 3; j >= 1; j--) { g.save(); g.globalAlpha = al * (.42 - j * .1); chip(g, U.a, p.x + bx * j * 62, p.hy + 55 + by * j * 40, R * .95, 0, false); g.restore(); }
      g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineCap = 'round'; for (let i = -2; i <= 2; i++) { const off = i * 30, len = (130 + 60 * ((i * 7 + 9) % 3)) * k, sh = (s * 900 + i * 53) % 60;
        const x0 = p.x + bx * (R * 1.2 + sh) - by * off, y0 = p.hy + 55 + by * (R * 1.2 + sh) + bx * off; g.lineWidth = i ? 6 : 9; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + bx * len, y0 + by * len); g.stroke(); }
      g.restore(); },
    // 18.12 task long_jungle_sound p.1 (owner): a LIVE gallop — two-joint legs (front pair / back pair alternate), the body bobs and pitches, the tail whips,
    // ES BULL (owner 18.12): the bull bursts out of a dust cloud at ES's feet (ES steps back like a matador), RUNS 0.8 s to the target, a SHARP strike at
    // tt = 1.0 s: the horn tips touch the target's side, a comic star + sparks OUTSIDE the ball (the face stays visible, in pain), the head tosses up.
    // It reads as a BULL: a short broad head, a wide pale muzzle with a nose ring, big lyre horns curving forward, a massive hump with a dark mane, short thick legs.
    // Its lane stays above KE (the horn height is set so its hooves end over KE's head line).
    bull: (g, s, u, U) => { const tt = s - U.s, T1 = 1.0, SC = .75, E0 = PX(U.a, U.s - .6), b = tgP(U, 0, U.s + T1), dir = Math.sign(b.x - E0.x) || 1;
      const TIP = [238, -188];   /* the near horn tip in the RUN pose, bull space (ground y 0, facing +x) */
      const Cx = b.x - dir * 40, Cy = b.y - 55;   /* the contact: the target's side, upper half */
      const xe = Cx - dir * TIP[0] * SC, ye = Cy - TIP[1] * SC, xs = E0.x - dir * 230, ys = E0.y + 70;
      const r = cl((tt - .2) / (T1 - .2)), f = r * (.55 + .45 * r), em = 1 - cl((tt + .1) / .3);
      const run = tt < T1, hitK = run ? 0 : eoc(cl((tt - T1) / .12)) * (1 - .4 * seg(tt, T1 + .3, T1 + .6)), lunge = run ? 0 : 16 * sin(PI * cl((tt - T1) / .22));
      const x = lerp(xs, xe, f) - dir * 34 * em + dir * lunge, y = lerp(ys, ye, f), ph = s * 26, al = sm(cl((tt + .1) / .22)) * (1 - seg(tt, 1.3, 1.6));
      const bob = run ? 7 * sin(2 * ph) : 0, pitch = run ? .035 * sin(ph) : -.05 * hitK;
      g.save();
      // the cloud it bursts out of (at ES's feet)
      for (let i = 0; i < 10; i++) { const k = cl((tt + .1) / .8), a = i * 2.4, rr = (28 + 10 * (i % 3)) * (1 + 1.4 * k); g.globalAlpha = .75 * (1 - k); g.fillStyle = i % 2 ? '#E2D2AE' : '#CDB88E';
        g.beginPath(); g.arc(xs + dir * 40 + 90 * cos(a) * (.4 + k), ys - 30 + 34 * sin(a) * (.4 + k) - 30 * k, rr, 0, TAU); g.fill(); }
      // speed streaks + hoof dust behind
      if (run && tt > .15) { g.globalAlpha = al * .7; g.strokeStyle = '#FFFFFF'; g.lineCap = 'round'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { const yy = y - (40 + i * 34) * SC, x0 = x - dir * (150 + 30 * (i % 2)) * SC, L = (90 + 50 * ((i * 7 + Math.floor(s * 12)) % 3)) * SC;
        g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 - dir * L, yy); g.stroke(); } }
      for (let i = 0; i < 8; i++) { const t = (s * 3.4 + i / 8) % 1, rr = (14 + 36 * t) * SC, hx = (i % 2 ? -80 : 90) * SC; g.globalAlpha = al * .6 * (1 - t) * (run ? 1 : .4); g.fillStyle = i % 3 ? '#D8C49A' : '#C8B080';
        g.beginPath(); g.arc(x + dir * (hx - 130 * t * SC), y - 4 - 26 * t, rr, 0, TAU); g.fill(); }
      if (!run) for (let i = 0; i < 7; i++) { const k = cl((tt - T1) / .5), a = (i - 3) * .35; g.globalAlpha = .7 * (1 - k); g.fillStyle = '#D8C49A'; g.beginPath(); g.arc(x + dir * 100 * SC - dir * 70 * k * cos(a), y - 6 - 40 * k * Math.abs(sin(a)), (18 + 26 * k) * SC * 1.3, 0, TAU); g.fill(); }
      g.globalAlpha = al; g.translate(x, y); g.scale(dir * SC, SC);
      g.fillStyle = 'rgba(20,14,10,.32)'; g.beginPath(); g.ellipse(10, 4, 170, 22, 0, 0, TAU); g.fill();
      g.translate(0, -bob); g.rotate(pitch);
      const leg = (hx, hy, a1, a2, far) => { g.save(); g.translate(hx, hy); g.rotate(a1); const c1 = far ? '#1A120F' : '#30221D';
        g.fillStyle = c1; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-18, -8); g.quadraticCurveTo(-21, 18, -11, 36); g.lineTo(11, 36); g.quadraticCurveTo(21, 16, 18, -8); g.closePath(); g.fill(); g.stroke();
        g.translate(0, 34); g.rotate(a2); g.beginPath(); g.moveTo(-10, 0); g.lineTo(-9, 26); g.lineTo(9, 26); g.lineTo(10, 0); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#14100E'; g.beginPath(); g.moveTo(-12, 24); g.lineTo(12, 24); g.lineTo(14, 38); g.lineTo(-14, 38); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#5A504A'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(1, 26); g.lineTo(1, 38); g.stroke(); g.restore(); };
      const G = (o, A = .6) => sin(ph + o) * A, K = o => Math.max(0, -cos(ph + o)) * .9;
      const LEG = run ? [[-92, -74, G(0), -K(0), 1], [84, -72, G(2.2), K(2.2), 1], [-68, -72, G(.6), -K(.6), 0], [106, -70, G(2.8), K(2.8), 0]]
                      : [[-92, -74, .5, -.3, 1], [84, -72, -.55, .2, 1], [-68, -72, .65, -.4, 0], [106, -70, -.7, .25, 0]];
      for (const l of LEG.filter(l => l[4])) leg(l[0], l[1], l[2], l[3], 1);
      // tail
      const tw = s * 15, tx = -168, ty = -70 + 28 * sin(tw); g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-132, -132); g.bezierCurveTo(-160, -150 + 20 * sin(tw + 1), -180 + 18 * cos(tw), -104, tx, ty); g.stroke(); g.strokeStyle = '#30221D'; g.lineWidth = 4.5; g.stroke();
      g.fillStyle = '#0E0907'; g.save(); g.translate(tx, ty); g.rotate(sin(tw) * .8); g.beginPath(); g.ellipse(0, 9, 10, 19, 0, 0, TAU); g.fill(); g.restore();
      // the body: a small rump, the back rising into a MASSIVE hump over the shoulders, a deep chest
      const bg = g.createLinearGradient(0, -235, 0, -55); bg.addColorStop(0, '#5A4238'); bg.addColorStop(.4, '#33241F'); bg.addColorStop(1, '#1A120F'); g.fillStyle = bg; g.strokeStyle = INK; g.lineWidth = 5;
      g.beginPath(); g.moveTo(-130, -98); g.quadraticCurveTo(-142, -150, -98, -156); g.quadraticCurveTo(-24, -160, 26, -204); g.quadraticCurveTo(70, -240, 110, -204); g.quadraticCurveTo(148, -168, 146, -112);
      g.quadraticCurveTo(140, -58, 96, -52); g.quadraticCurveTo(0, -48, -72, -58); g.quadraticCurveTo(-124, -66, -130, -98); g.closePath(); g.fill(); g.stroke();
      g.save(); g.clip(); g.lineCap = 'round';
        g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 5; g.beginPath();
        g.moveTo(-104, -150); g.bezierCurveTo(-70, -126, -72, -90, -102, -66);     /* the haunch */
        g.moveTo(-56, -146); g.quadraticCurveTo(-44, -116, -58, -92);
        g.moveTo(74, -200); g.bezierCurveTo(46, -160, 52, -112, 84, -76);          /* the shoulder */
        g.moveTo(112, -192); g.quadraticCurveTo(96, -158, 110, -124);
        g.moveTo(-14, -98); g.quadraticCurveTo(18, -88, 48, -100); g.moveTo(-6, -126); g.quadraticCurveTo(14, -118, 32, -128); g.moveTo(0, -150); g.quadraticCurveTo(14, -142, 26, -152); g.stroke();
        g.strokeStyle = 'rgba(255,232,205,.4)'; g.lineWidth = 8; g.beginPath(); g.moveTo(-86, -160); g.quadraticCurveTo(-30, -166, 24, -198); g.moveTo(50, -222); g.quadraticCurveTo(86, -232, 112, -198); g.moveTo(-118, -134); g.lineTo(-114, -104); g.stroke();
        g.lineWidth = 4; g.strokeStyle = 'rgba(255,232,205,.26)'; g.beginPath(); g.moveTo(92, -150); g.quadraticCurveTo(102, -126, 96, -100); g.moveTo(-80, -124); g.quadraticCurveTo(-72, -104, -82, -86); g.stroke(); g.restore();
      // the dark mane on the hump (curly tufts along its crest, thicker at the front)
      g.fillStyle = '#0E0907'; g.strokeStyle = INK; g.lineWidth = 2.5;
      for (let i = 0; i < 11; i++) { const t = i / 10, qx = (1 - t) * (1 - t) * 26 + 2 * (1 - t) * t * 70 + t * t * 110, qy = (1 - t) * (1 - t) * -204 + 2 * (1 - t) * t * -240 + t * t * -204, sz = 10 + 8 * t;
        g.beginPath(); g.moveTo(qx - sz, qy + 10); g.quadraticCurveTo(qx - sz * .6 + 4 * sin(ph + i), qy - 22 - 4 * t, qx + sz * .7, qy - 4 + 3 * sin(ph * 1.3 + i)); g.lineTo(qx + sz, qy + 14); g.closePath(); g.fill(); g.stroke(); }
      for (const l of LEG.filter(l => !l[4])) leg(l[0], l[1], l[2], l[3], 0);
      // the neck folds + dewlap (the head hangs low in front of the hump)
      g.fillStyle = '#2A1D18'; g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.moveTo(112, -150); g.quadraticCurveTo(150, -150, 156, -104); g.quadraticCurveTo(150, -46, 116, -42); g.quadraticCurveTo(104, -60, 112, -150); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(150 - i * 11, -98 + i * 4, 24, 1.9, 3.6); g.stroke(); }
      // the HEAD: short and broad, lowered (run) / tossing the horns up (strike)
      const hr = run ? .2 + .05 * sin(ph) : lerp(.2, -.5, hitK);
      g.save(); g.translate(124, -112); g.rotate(hr);
        const horn = (P0, P1, P2, P3, w, far) => { const L = [], Rr = []; for (let i = 0; i <= 14; i++) { const t = i / 14, mt = 1 - t;
            const px = mt * mt * mt * P0[0] + 3 * mt * mt * t * P1[0] + 3 * mt * t * t * P2[0] + t * t * t * P3[0], py = mt * mt * mt * P0[1] + 3 * mt * mt * t * P1[1] + 3 * mt * t * t * P2[1] + t * t * t * P3[1];
            const dx = 3 * mt * mt * (P1[0] - P0[0]) + 6 * mt * t * (P2[0] - P1[0]) + 3 * t * t * (P3[0] - P2[0]), dy = 3 * mt * mt * (P1[1] - P0[1]) + 6 * mt * t * (P2[1] - P1[1]) + 3 * t * t * (P3[1] - P2[1]), l = hyp(dx, dy) || 1, ww = w * (1 - t * .92);
            L.push([px - dy / l * ww, py + dx / l * ww]); Rr.push([px + dy / l * ww, py - dx / l * ww]); }
          g.fillStyle = far ? '#CFC1A2' : '#F4E8CE'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); L.forEach(([a, c], i) => i ? g.lineTo(a, c) : g.moveTo(a, c)); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); g.fill(); g.stroke();
          const n = L.length; g.fillStyle = '#2A2420'; g.beginPath(); g.moveTo(L[n - 4][0], L[n - 4][1]); for (let i = n - 3; i < n; i++) g.lineTo(L[i][0], L[i][1]); for (let i = n - 1; i >= n - 4; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(120,96,60,.55)'; g.lineWidth = 3; for (const k of [2, 4]) { g.beginPath(); g.moveTo(L[k][0], L[k][1]); g.lineTo(Rr[k][0], Rr[k][1]); g.stroke(); } };
        horn([26, -46], [6, -98], [76, -124], [114, -90], 12, 1);              /* the far horn */
        g.fillStyle = '#2E2019'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(-14, -26, 18, 8, .35, 0, TAU); g.fill(); g.stroke();   /* the ear */
        const hg = g.createLinearGradient(-6, -46, 70, 44); hg.addColorStop(0, '#4E3A31'); hg.addColorStop(1, '#1E1512'); g.fillStyle = hg; g.lineWidth = 5;
        g.beginPath(); g.moveTo(-6, -40); g.quadraticCurveTo(30, -54, 54, -36); g.lineTo(72, 8); g.quadraticCurveTo(78, 36, 58, 42); g.quadraticCurveTo(30, 48, 14, 32); g.quadraticCurveTo(-8, 14, -6, -40); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#100A08'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(12 + i * 8, -44 + (i % 2) * 5, 7, 0, TAU); g.fill(); }   /* the curly forelock */
        g.fillStyle = '#8C6E62'; g.beginPath(); g.ellipse(58, 26, 23, 19, .15, 0, TAU); g.fill(); g.stroke();                                  /* the broad pale muzzle */
        g.fillStyle = INK; for (const [nx2, ny2] of [[66, 22], [52, 28]]) { g.beginPath(); g.ellipse(nx2, ny2, 5, 7, .4, 0, TAU); g.fill(); }
        g.strokeStyle = '#E8B830'; g.lineWidth = 5; g.beginPath(); g.arc(62, 40, 10, .2, PI + .9); g.stroke(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();      /* the nose ring */
        g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(32, -12, 10, 7, .2, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#D02020'; g.beginPath(); g.arc(35, -11, 4.5, 0, TAU); g.fill();
        g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(18, -26); g.lineTo(46, -17); g.stroke();
        g.strokeStyle = 'rgba(255,232,205,.38)'; g.lineWidth = 5; g.beginPath(); g.moveTo(6, -40); g.quadraticCurveTo(32, -46, 50, -30); g.stroke();
        horn([12, -44], [-30, -94], [50, -130], [100, -96], 15, 0);           /* the near horn (tip = TIP in the run pose) */
        for (let i = 0; i < 5; i++) { const t = (s * 2.8 + i / 5) % 1; g.fillStyle = `rgba(255,255,255,${.75 * (1 - t)})`; g.beginPath(); g.arc(82 + 34 * t + i * 2, 30 + 26 * t, 7 + 14 * t, 0, TAU); g.fill(); }   /* steam */
      g.restore(); g.restore();
      // the STRIKE: a comic star + sparks at the horn tip, OUTSIDE the target's ball (its face stays visible)
      if (!run && tt < T1 + .4) { const k = cl((tt - T1) / .4), sx = Cx - dir * 26, sy = Cy - 8; g.save(); g.globalAlpha = 1 - k * k; g.translate(sx, sy); g.rotate(.3 * k);
        g.fillStyle = '#FFE040'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 16; i++) { const rr = (i % 2 ? 13 : 34) * (.7 + .5 * eoc(k)), a = i * PI / 8; g.lineTo(rr * cos(a), rr * sin(a)); } g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 8 * (1 - k), 0, TAU); g.fill(); g.rotate(-.3 * k);
        g.strokeStyle = '#FFF2A0'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = (dir > 0 ? PI : 0) + (i - 3) * .45, r0 = 38 + 50 * eoc(k), r1 = r0 + 26 * (1 - k);
          g.beginPath(); g.moveTo(r0 * cos(a), r0 * sin(a)); g.lineTo(r1 * cos(a), r1 * sin(a)); g.stroke(); } g.restore(); }
      g.restore(); },
    typhoon: (g, s, u, U) => { const b = tgP(U, 0, s); g.save(); g.lineCap = 'round'; g.globalAlpha = (1 - seg(u, .75, 1)); for (let j = 0; j < 4; j++) { g.strokeStyle = j % 2 ? 'rgba(200,230,255,.9)' : 'rgba(120,170,220,.8)'; g.lineWidth = 12; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = s * 9 + j * PI / 2 + i * .22, r = 20 + i * 5.5; g.lineTo(b.x + r * cos(a), b.y - 80 + r * .5 * sin(a) - i * 4); } g.stroke(); } g.restore(); },
    roar: (g, s, u, U) => { const p = PX(U.a, s); g.save(); g.lineWidth = 16; for (let i = 0; i < 4; i++) { const q = cl(u * 1.6 - i * .18); if (q <= 0 || q >= 1) continue; g.globalAlpha = 1 - q; g.strokeStyle = i % 2 ? '#FFFFFF' : '#FFD040'; g.beginPath(); g.ellipse(p.x, p.y - 40, 120 + 520 * q, (120 + 520 * q) * .5, 0, 0, TAU); g.stroke(); } g.restore(); },
    // fix1 19.12 (owner): real pits with bamboo stakes (J1K.punji, each ≤ the ball), leaf-covered edges, AROUND VN; ES steps on the one on its side (it opens, a
    //   ground flash ≤ 0.15 s at the pit, below the face). Drawn on the ground (ult o.y = -1e7: under the balls).
    traps: (g, s, u, U) => { const v = PX(U.a, s), e = tgP(U, 0, s), k = eoc(cl(u * 4)), K1 = window.J1K; g.save(); g.globalAlpha = 1 - seg(u, .88, 1);
      const ang = Math.atan2((e.y - v.y) * 2, e.x - v.x); for (let i = 1; i < 6; i++) { const a = ang + i * TAU / 6; K1.punji(g, v.x + 175 * cos(a), v.y + 88 * sin(a) + 6, 46 * k, { t: s, reveal: 0, seed: i + 2 }); }
      K1.punji(g, e.x, e.y + 6, 48 * k, { t: s, reveal: cl((u - .45) / .08), seed: 1 });
      const fl = seg(u, .5, .5 + .15 / U.d); if (fl > 0 && fl < 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - fl) * .8; g.strokeStyle = '#FFF2C0'; g.lineWidth = 6; g.beginPath(); g.ellipse(e.x, e.y + 6, 60 + 40 * fl, 20 + 12 * fl, 0, 0, TAU); g.stroke(); }
      g.restore(); },
    triple: (g, s, u, U) => { const p = PX(U.a, s); U.hits.forEach(([t], i) => { const b = PX(t, s), q = cl((u - i * .12) / .3); if (q > 0 && q < 1) proj(g, lerp(p.x, b.x, q), lerp(p.hy + 30, b.hy + 50, q) - 80 * sin(PI * q), 0, 'medal', s); if (q >= 1) { g.save(); g.globalAlpha = 1 - seg(u, .55, 1); g.translate(b.x, b.hy + 55); g.scale(5, 5); g.strokeStyle = '#FF3030'; g.fillStyle = '#FF3030'; g.lineWidth = 1.2; GL.target(g); g.restore(); } }); },
    rain: (g, s, u, U) => { const b = tgP(U, 0, s), al = sm(cl(u * 4)) * (1 - seg(u, .85, 1)); g.save(); g.globalAlpha = al; g.fillStyle = '#5A6070'; g.strokeStyle = INK; g.lineWidth = 6; for (const [dx, r] of [[-130, 80], [-30, 110], [90, 95], [180, 70]]) { g.beginPath(); g.arc(b.x + dx, b.hy - 300, r, 0, TAU); g.fill(); g.stroke(); }
      g.strokeStyle = 'rgba(150,200,255,.9)'; g.lineWidth = 5; for (let i = 0; i < 26; i++) { const x = b.x - 200 + ((i * 53) % 420), q = (s * 2.4 + i * .37) % 1, y = b.hy - 230 + q * 420; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 10, y + 40); g.stroke(); }
      g.fillStyle = 'rgba(110,160,230,.35)'; g.beginPath(); g.ellipse(b.x, b.y + 4, 230, 70, 0, 0, TAU); g.fill(); g.restore(); },
    // 17.12 (owner): the oil = a golden glossy pool with moving glints and ripples; the victims slide and spin hard (acts below), TR surfs in the middle
    oil: (g, s, u, U) => { const p = PX(U.hits[0][0], s), q = PX(U.hits[1] ? U.hits[1][0] : U.a, s), t = PX(U.a, s), cx = (p.x + q.x + t.x) / 3, cy = (p.y + q.y + t.y) / 3 + 14, k = eoc(cl(u * 3)), al = 1 - seg(u, .88, 1);
      const rx = (150 + Math.max(abs(p.x - q.x), abs(t.x - cx) * 2) * .5) * k, ry = rx * .42; g.save(); g.globalAlpha = al; g.translate(cx, cy);
      g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, w0 = 1 + .08 * sin(a * 5 + 1) + .05 * sin(a * 9); g.lineTo(rx * w0 * cos(a), ry * w0 * sin(a)); } g.closePath();
      const gr = g.createRadialGradient(-rx * .2, -ry * .3, 10, 0, 0, rx); gr.addColorStop(0, '#FFF2A8'); gr.addColorStop(.35, '#F2C230'); gr.addColorStop(.8, '#B07A10'); gr.addColorStop(1, '#6A4808'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#5A3A08'; g.lineWidth = 5; g.stroke();
      g.clip(); g.strokeStyle = 'rgba(255,250,210,.55)'; g.lineWidth = 4; for (let i = 0; i < 3; i++) { const r = ((s * .8 + i / 3) % 1); g.globalAlpha = al * (1 - r); g.beginPath(); g.ellipse(0, 0, rx * r, ry * r, 0, 0, TAU); g.stroke(); }
      g.globalAlpha = al; for (let i = 0; i < 9; i++) { const a = i * 2.4 + s * .6, rr = (.2 + .7 * ((i * 37) % 10) / 10), x = rx * rr * cos(a), y = ry * rr * sin(a), tw = .5 + .5 * sin(s * 7 + i * 2);
        g.fillStyle = `rgba(255,255,240,${.5 + .5 * tw})`; g.beginPath(); g.ellipse(x, y, 26 * tw + 8, 6 * tw + 2, -.25, 0, TAU); g.fill(); g.save(); g.translate(x + 20, y - 4); g.rotate(s); g.fillStyle = '#FFFFFF'; g.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 2 : 10 * tw; g.lineTo(r * cos(j * PI / 4), r * sin(j * PI / 4)); } g.closePath(); g.fill(); g.restore(); }
      g.restore();
      for (const id of U.hits.map(h => h[0])) { const h = PX(id, s); g.save(); g.globalAlpha = al * .9; g.strokeStyle = '#FFF0A0'; g.lineWidth = 6; g.lineCap = 'round'; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(h.x, h.y - 10, R * (1.2 + j * .25), s * 6 + j, s * 6 + j + 1.4); g.stroke(); } g.restore(); } },
    // the hussars: five solid winged riders in a wedge (one point, two flanks), lances down; at the counter they rebound and burst into feathers
    hussars: (g, s, u, U) => { const p = PX(U.a, s), b = tgP(U, 0, s), dx = b.x - p.x, dy = b.y - p.y, L = hyp(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, dir = Math.sign(dx) || 1;
      const ride = cl(u / .42), back = u > .42 ? eoc(cl((u - .42) / .3)) : 0, al = 1 - seg(u, .75, .95);
      const W = [[0, 0], [-1, -1], [-1, 1], [-2, -2], [-2, 2]];
      W.slice().sort((a, c) => (a[1] * ny) - (c[1] * ny)).forEach(([row, side], j) => { const d = lerp(-420, L - 120, eio(ride)) + row * 130 - back * 260, x = p.x + ux * d + nx * side * 95, y = p.y + uy * d + ny * side * 60, gal = Math.floor(s * 10 + j) % 2;
        g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(dir, 1);
        g.fillStyle = 'rgba(30,20,20,.25)'; g.beginPath(); g.ellipse(0, 6, 120, 22, 0, 0, TAU); g.fill();   // 18.12 (owner): a real horse — head with mane, bridle, legs with hooves, tail, a caparison
        const hleg = (lx, a, far) => { g.save(); g.translate(lx, -52); g.rotate(a); g.fillStyle = far ? '#5A3418' : '#7A4A28'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-11, 24, -6, 40); g.lineTo(-7, 50); g.lineTo(7, 50); g.lineTo(6, 40); g.quadraticCurveTo(11, 24, 9, 0); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#F2EEE6'; g.fillRect(-7, 40, 14, 6); g.fillStyle = '#2A1A10'; g.beginPath(); g.moveTo(-8, 48); g.lineTo(8, 48); g.lineTo(10, 58); g.lineTo(-10, 58); g.closePath(); g.fill(); g.stroke(); g.restore(); };
        hleg(-58, gal ? .5 : -.4, 1); hleg(52, gal ? -.45 : .5, 1);
        g.save(); g.translate(-88, -92); g.rotate(.5 + .15 * sin(s * 14 + j)); g.fillStyle = '#2A1A10'; g.strokeStyle = INK; g.lineWidth = 3; for (let t = 0; t < 4; t++) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-24 - t * 6, 20 + t * 8, -18 - t * 10 + 6 * sin(s * 12 + t), 62 + t * 6); g.quadraticCurveTo(-8, 30, 6, 4); g.closePath(); g.fill(); g.stroke(); } g.restore();
        const hg = g.createLinearGradient(0, -120, 0, -40); hg.addColorStop(0, '#9A6238'); hg.addColorStop(1, '#6A3E20'); g.fillStyle = hg; g.strokeStyle = INK; g.lineWidth = 5;
        g.beginPath(); g.moveTo(-92, -86); g.quadraticCurveTo(-96, -118, -60, -120); g.quadraticCurveTo(10, -126, 58, -112); g.quadraticCurveTo(92, -100, 90, -72); g.quadraticCurveTo(84, -44, 50, -42); g.quadraticCurveTo(0, -38, -60, -44); g.quadraticCurveTo(-94, -50, -92, -86); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-60, -110); g.quadraticCurveTo(-46, -80, -62, -50); g.moveTo(54, -106); g.quadraticCurveTo(40, -76, 58, -46); g.stroke(); g.strokeStyle = 'rgba(255,240,210,.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-40, -116); g.quadraticCurveTo(10, -120, 50, -110); g.stroke();
        g.save(); g.translate(74, -108); g.rotate(-.55); g.fillStyle = hg; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(-22, 10); g.quadraticCurveTo(-26, -40, -8, -66); g.lineTo(20, -64); g.quadraticCurveTo(30, -24, 24, 14); g.closePath(); g.fill(); g.stroke();
          g.beginPath(); g.moveTo(-12, -60); g.quadraticCurveTo(0, -84, 24, -86); g.quadraticCurveTo(66, -82, 74, -62); g.quadraticCurveTo(76, -48, 60, -46); g.quadraticCurveTo(30, -44, 16, -40); g.quadraticCurveTo(-4, -40, -12, -60); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#4A2A14'; g.beginPath(); g.ellipse(64, -56, 14, 10, 0, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(70, -58, 3, 2.5, 0, 0, TAU); g.fill();
          g.fillStyle = '#7A4A28'; g.beginPath(); g.moveTo(4, -80); g.lineTo(2, -104); g.lineTo(16, -84); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(26, -70, 7, 6, 0, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(28, -70, 3.5, 0, TAU); g.fill();
          g.strokeStyle = '#3A2010'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, -82); g.lineTo(46, -46); g.moveTo(30, -60); g.lineTo(72, -48); g.stroke(); g.strokeStyle = '#E0C060'; g.lineWidth = 3; g.beginPath(); g.arc(46, -50, 5, 0, TAU); g.stroke(); g.strokeStyle = '#3A2010'; g.lineWidth = 3; g.beginPath(); g.moveTo(46, -50); g.quadraticCurveTo(10, -10, -50, 10); g.stroke();
          g.fillStyle = '#2A1A10'; g.strokeStyle = INK; g.lineWidth = 2.5; for (let t = 0; t < 6; t++) { const yy = -78 + t * 15; g.beginPath(); g.moveTo(-14 + t * 1.5, yy); g.quadraticCurveTo(-40 - 6 * sin(s * 14 + t + j), yy + 6, -34 - 4 * sin(s * 12 + t), yy + 20); g.lineTo(-10 + t * 1.5, yy + 12); g.closePath(); g.fill(); g.stroke(); } g.restore();
        hleg(-36, gal ? -.45 : .5, 0); hleg(70, gal ? .5 : -.4, 0);
        g.fillStyle = '#C8202A'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-46, -118); g.quadraticCurveTo(-12, -124, 22, -118); g.lineTo(28, -84); g.quadraticCurveTo(-10, -78, -50, -84); g.closePath(); g.fill(); g.stroke();   /* a saddle cloth, the horse's body shows around it */
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(-50, -84); g.quadraticCurveTo(-10, -78, 28, -84); g.lineTo(28, -90); g.quadraticCurveTo(-10, -84, -50, -90); g.closePath(); g.fill(); g.fillStyle = '#E0C060'; for (let t = 0; t < 6; t++) { g.beginPath(); g.moveTo(-46 + t * 12, -82); g.lineTo(-40 + t * 12, -72); g.lineTo(-34 + t * 12, -82); g.closePath(); g.fill(); g.stroke(); }
        g.strokeStyle = '#E0C060'; g.lineWidth = 3; g.beginPath(); g.moveTo(-42, -110); g.quadraticCurveTo(-10, -115, 20, -110); g.stroke(); g.fillStyle = '#5A2A10'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-40, -132, 54, 20, 8); g.fill(); g.stroke();
        for (let f = 0; f < 7; f++) { g.save(); g.translate(-38, -150); g.rotate(-1.9 + f * .19 + .06 * sin(s * 12 + f)); g.fillStyle = f % 2 ? '#FFFFFF' : '#EDEAE0'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -70, 13, 64, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
        g.save(); g.translate(-38, -150); g.strokeStyle = '#6A4A20'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 120, -2.1, -.95); g.stroke(); g.restore();
        g.scale(dir, 1); chip(g, U.a, -12 * dir, -158, 40, 0, false); g.scale(dir, 1);
        g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-10, -150); g.lineTo(190, -120); g.stroke(); g.strokeStyle = '#E8D8B0'; g.lineWidth = 5; g.stroke();
        g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(140, -128); g.lineTo(176, -136); g.lineTo(150, -112); g.closePath(); g.fill(); g.stroke(); g.restore();
        if (u > .42) for (let f = 0; f < 6; f++) { const q = cl((u - .42) / .5), fx0 = x + 60 * dir + f * 22 * dir * q, fy0 = y - 150 - 160 * q + f * 14 + 30 * sin(s * 5 + f); g.save(); g.globalAlpha = al * (1 - q); g.translate(fx0, fy0); g.rotate(s * 4 + f); g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 7, 24, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } });
      if (u > .38 && u < .62) { g.save(); g.globalAlpha = 1 - seg(u, .38, .62); burst(g, b.x - ux * 80, b.y - 90, seg(u, .38, .62), '#FFE060', 2); g.restore(); } },
    // the Chinese dragon: a ribbon body (red, gold belly), scales, a golden mane / dorsal fins, four clawed legs, a long head with horns, whiskers, open jaws, a flame-tuft tail
    dragon: (g, s, u, U) => { const p = PX(U.a, s), b = tgP(U, 0, s), dx = b.x - p.x, dy = b.y - p.y, L = hyp(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, al = 1 - seg(u, .9, 1);
      const head = lerp(-250, L + 650, eio(u)), N = 46, SP = 24, wav = d => 70 * sin(d * .013 + s * 7);
      const pt = d => ({ x: p.x + ux * d + nx * wav(d), y: p.y - 170 + uy * d + ny * wav(d) * .6 });
      const P2 = []; for (let i = 0; i <= N; i++) { const d = head - i * SP, a = pt(d), c = pt(d + 3), tx = c.x - a.x, ty = c.y - a.y, tl = hyp(tx, ty) || 1; P2.push({ x: a.x, y: a.y, tx: tx / tl, ty: ty / tl, w: (i < 3 ? 30 : 44) * (1 - Math.pow(i / N, 1.6) * .85) }); }
      g.save(); g.globalAlpha = al; g.lineJoin = 'round';
      const legAt = [9, 15, 29, 35]; for (const i of legAt) { const q = P2[i], ph = sin(s * 14 + i); for (const sd of [1]) { const lx = q.x - q.ty * q.w * .8 * sd, ly = q.y + q.tx * q.w * .8 * sd, fx1 = lx - q.ty * 40 + q.tx * 30 * ph, fy1 = ly + q.tx * 40 + q.ty * 30 * ph + 30;
          g.strokeStyle = INK; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(lx, ly); g.lineTo(fx1, fy1); g.stroke(); g.strokeStyle = '#D02424'; g.lineWidth = 13; g.stroke();
          g.strokeStyle = '#F4E8C0'; g.lineWidth = 4; for (let c = -1; c <= 1; c++) { g.beginPath(); g.moveTo(fx1, fy1); g.lineTo(fx1 + q.tx * 16 + c * 8, fy1 + 14); g.stroke(); } } }
      const side = (k, sgn) => P2.map(q => [q.x - q.ty * q.w * sgn * k, q.y + q.tx * q.w * sgn * k]);
      const A1 = side(1, 1), A2 = side(1, -1); g.beginPath(); A1.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = A2.length - 1; i >= 0; i--) g.lineTo(A2[i][0], A2[i][1]); g.closePath();
      g.fillStyle = '#D42222'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
      const B1 = side(.45, -1), B2 = side(1, -1); g.beginPath(); B1.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = B2.length - 1; i >= 0; i--) g.lineTo(B2[i][0], B2[i][1]); g.closePath(); g.fillStyle = '#F2C23A'; g.fill();
      g.strokeStyle = 'rgba(120,10,10,.55)'; g.lineWidth = 3; for (let i = 3; i < N - 2; i++) { const q = P2[i]; for (const o of [-.1, .5]) { const cx = q.x - q.ty * q.w * o, cy = q.y + q.tx * q.w * o; g.beginPath(); g.arc(cx, cy, q.w * .32, Math.atan2(q.ty, q.tx) - 1.6, Math.atan2(q.ty, q.tx) + 1.6); g.stroke(); } }
      g.strokeStyle = 'rgba(150,90,10,.6)'; g.lineWidth = 3; for (let i = 3; i < N - 2; i += 2) { const q = P2[i]; g.beginPath(); g.moveTo(q.x + q.ty * q.w * .45, q.y - q.tx * q.w * .45); g.lineTo(q.x + q.ty * q.w, q.y - q.tx * q.w); g.stroke(); }
      for (let i = 4; i < N - 3; i += 2) { const q = P2[i], bx = q.x - q.ty * q.w, by = q.y + q.tx * q.w, h = 26 + 10 * sin(i + s * 9); g.fillStyle = i % 4 ? '#FFB020' : '#FFD860'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - q.tx * 14, by - q.ty * 14); g.lineTo(bx - q.ty * h, by + q.tx * h); g.lineTo(bx + q.tx * 14, by + q.ty * 14); g.closePath(); g.fill(); g.stroke(); }
      { const q = P2[N], tx = -q.tx, ty = -q.ty; for (let f = -2; f <= 2; f++) { g.fillStyle = f % 2 ? '#FFD040' : '#FF7A20'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(q.x, q.y); g.quadraticCurveTo(q.x + tx * 50 - ty * f * 22, q.y + ty * 50 + tx * f * 22, q.x + tx * 80 - ty * f * 34 + 10 * sin(s * 12 + f), q.y + ty * 80 + tx * f * 34); g.lineTo(q.x - ty * f * 6, q.y + tx * f * 6); g.closePath(); g.fill(); g.stroke(); } }
      { const q = P2[0], a = Math.atan2(q.ty, q.tx); g.save(); g.translate(q.x, q.y); g.rotate(a); const jaw = .25 + .15 * sin(s * 10);
        for (let f = 0; f < 9; f++) { g.fillStyle = f % 2 ? '#FFB020' : '#FFE070'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, -10); g.quadraticCurveTo(-70 - f * 6, -40 - f * 4 + 10 * sin(s * 9 + f), -110 - f * 8, -10 - f * 6 + 14 * sin(s * 8 + f)); g.lineTo(-40, 8); g.closePath(); g.fill(); g.stroke(); }
        g.strokeStyle = INK; g.lineWidth = 4; g.fillStyle = '#E8D8A0'; for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(0, -30 * (sy < 0 ? 1 : .6)); g.quadraticCurveTo(-40, -70, -80, -60 - sy * 6); g.quadraticCurveTo(-46, -58, -10, -20); g.closePath(); g.fill(); g.stroke(); }
        g.fillStyle = '#C81A1A'; g.save(); g.rotate(jaw); g.beginPath(); g.moveTo(-10, 6); g.lineTo(90, 18); g.quadraticCurveTo(96, 30, 80, 32); g.lineTo(-10, 26); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; for (let t = 0; t < 4; t++) { g.beginPath(); g.moveTo(20 + t * 18, 20); g.lineTo(26 + t * 18, 10); g.lineTo(32 + t * 18, 20); g.closePath(); g.fill(); } g.restore();
        g.fillStyle = '#D42222'; g.beginPath(); g.moveTo(-34, -34); g.quadraticCurveTo(20, -46, 96, -14); g.quadraticCurveTo(104, 2, 92, 10); g.lineTo(-10, 8); g.quadraticCurveTo(-40, 0, -34, -34); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#F2C23A'; g.beginPath(); g.ellipse(84, -6, 14, 10, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(26, -22, 15, 11, -.2, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(30, -22, 6, 0, TAU); g.fill();
        g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(8, -36); g.lineTo(44, -28); g.stroke();
        g.lineCap = 'round'; for (const [sy, ph] of [[-1, 0], [1, 1.5]]) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(80, 0); for (let k = 1; k <= 12; k++) g.lineTo(80 - k * 14, sy * (8 + k * 5) + 18 * sin(s * 8 + k * .6 + ph)); g.stroke(); g.strokeStyle = '#FFE070'; g.lineWidth = 3.5; g.stroke(); }
        g.restore(); }
      g.restore(); },
    // the volcano: a ridged cone (lit left, shade right), a glowing crater, lava runs down, smoke rises, bombs arc onto GB with fiery trails
    volcano: (g, s, u, U) => { const p = PX(U.a, s), b = tgP(U, 0, s), vx = p.x - Math.sign(b.x - p.x || 1) * 230, vy = p.y + 10, k = eoc(cl(u * 3)), H = 300 * k, Wb = 230, al = 1 - seg(u, .88, 1); if (window.JUNGLE_V2 && window.JST) JST.volcano(g, vx, vy, H, Wb, s, u, k, al); else { g.save(); g.globalAlpha = al;
      for (let i = 0; i < 8; i++) { const q = (s * .35 + i / 8) % 1, sx = vx + 30 * sin(i * 2 + s) + q * 70 * sin(i), sy = vy - H - 30 - q * 260; g.fillStyle = `rgba(${90 + 40 * (1 - q)},${80 + 30 * (1 - q)},${80 + 30 * (1 - q)},${.75 * (1 - q) * k})`; g.beginPath(); g.arc(sx, sy, 34 + 60 * q, 0, TAU); g.fill(); }
      /* 18.12 (owner): a basalt cone — rocky jagged edge, dark stone, cracks glowing, boulders; no plank lines */ g.beginPath(); g.moveTo(vx - Wb, vy); for (let i = 1; i <= 8; i++) { const t = i / 8, ex = lerp(vx - Wb, vx - 60, t), ey = lerp(vy, vy - H, Math.pow(t, .8)); g.lineTo(ex + (i % 2 ? -10 : 8), ey + (i % 2 ? 6 : -8)); } g.lineTo(vx - 40, vy - H - 8); g.lineTo(vx - 14, vy - H + 4); g.lineTo(vx + 20, vy - H - 6); g.lineTo(vx + 60, vy - H);
      for (let i = 7; i >= 0; i--) { const t = i / 8, ex = lerp(vx + Wb, vx + 60, t), ey = lerp(vy, vy - H, Math.pow(t, .8)); g.lineTo(ex + (i % 2 ? 10 : -6), ey + (i % 2 ? 6 : -8)); } g.closePath();
      const gr = g.createLinearGradient(vx - Wb, 0, vx + Wb, 0); gr.addColorStop(0, '#6A6470'); gr.addColorStop(.4, '#45404A'); gr.addColorStop(1, '#221E26'); g.fillStyle = gr; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
      g.save(); g.clip(); g.fillStyle = 'rgba(120,116,130,.55)'; g.strokeStyle = 'rgba(15,12,18,.7)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const t = ((i * 37) % 14) / 14, yy = vy - 20 - t * (H - 40), half = lerp(Wb, 60, t) * .8, xx = vx + ((i * 53) % 100 / 50 - 1) * half, rr = 14 + (i % 3) * 8; g.beginPath(); for (let k2 = 0; k2 < 6; k2++) { const a = k2 * TAU / 6 + i; g.lineTo(xx + rr * cos(a) * (1 + .3 * ((k2 + i) % 2)), yy + rr * .7 * sin(a)); } g.closePath(); g.fill(); g.stroke(); }
        g.strokeStyle = '#140F16'; g.lineWidth = 5; g.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[-.55, .15, -.3, .5], [.4, .2, .25, .55], [-.15, .55, -.05, .8], [.6, .05, .5, .3]]) { g.beginPath(); g.moveTo(vx + x0 * Wb, vy - y0 * H); g.lineTo(vx + (x0 + x1) / 2 * Wb + 12, vy - (y0 + y1) / 2 * H); g.lineTo(vx + x1 * Wb, vy - y1 * H); g.stroke(); }
        g.strokeStyle = 'rgba(255,110,30,.85)'; g.lineWidth = 2; for (const [x0, y0, x1, y1] of [[-.55, .15, -.3, .5], [.4, .2, .25, .55]]) { g.beginPath(); g.moveTo(vx + x0 * Wb, vy - y0 * H); g.lineTo(vx + (x0 + x1) / 2 * Wb + 12, vy - (y0 + y1) / 2 * H); g.lineTo(vx + x1 * Wb, vy - y1 * H); g.stroke(); }
        for (let i = 0; i < 4; i++) { const sx0 = vx - 40 + i * 26, len = H * cl((u - .1 - i * .05) * 3); g.strokeStyle = '#FF6A10'; g.lineWidth = 16 - i * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx0, vy - H + 8); for (let j = 1; j <= 10; j++) { const yy = vy - H + 8 + len * j / 10; g.lineTo(sx0 + (i - 1.5) * 24 * j / 10 + 8 * sin(j * 1.3 + i), yy); } g.stroke(); g.strokeStyle = '#FFD040'; g.lineWidth = 5; g.stroke(); }
        g.restore();
      g.fillStyle = '#3A1A10'; g.beginPath(); g.ellipse(vx, vy - H, 62, 18, 0, 0, TAU); g.fill(); g.stroke(); const glow = .7 + .3 * sin(s * 12); g.fillStyle = `rgba(255,${120 + 80 * glow},30,1)`; g.beginPath(); g.ellipse(vx, vy - H + 2, 50, 12, 0, 0, TAU); g.fill();
      g.globalCompositeOperation = 'lighter'; const gg = g.createRadialGradient(vx, vy - H, 10, vx, vy - H, 160); gg.addColorStop(0, `rgba(255,150,40,${.6 * k})`); gg.addColorStop(1, 'rgba(255,100,20,0)'); g.fillStyle = gg; g.beginPath(); g.arc(vx, vy - H, 160, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; g.restore(); }
      for (let i = 0; i < 6; i++) { const q = cl((u - .14 - i * .07) / .3); if (q <= 0) continue; const tx = b.x + (i - 2.5) * 60, ty = b.y - 6 + (i % 2) * 26;
        if (q < 1) { const x = lerp(vx, tx, q), y = lerp(vy - H, ty, q) - 460 * sin(PI * q); g.save(); g.globalAlpha = al; for (let j = 1; j <= 5; j++) { const qq = Math.max(0, q - j * .03), xx = lerp(vx, tx, qq), yy = lerp(vy - H, ty, qq) - 460 * sin(PI * qq); g.fillStyle = `rgba(255,${160 - j * 20},40,${.5 - j * .08})`; g.beginPath(); g.arc(xx, yy, 22 - j * 3, 0, TAU); g.fill(); }
          g.fillStyle = '#3A2A20'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 24, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#FF7A20'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 12, y - 4); g.lineTo(x + 2, y + 6); g.lineTo(x + 12, y - 8); g.stroke(); g.restore(); }
        else { const v = cl((u - .14 - i * .07 - .3) / .25); if (v < 1) A.boom(g, tx, ty, v, .6, '#FF8A30'); } } } };
  // ======================= THE FIGHTS (base s) =======================
  // 0:30 right after the landings (drop №2, 18.12) — every group fights at once; the same targets and damage as before (the gas outs read the HP);
  //   the outs: ZA → CH (the rugby ram while CH picks a blade), TR catches CU's bat → throw, RU's slam (stun) → heavy → MA
  pas('KE', 29.95, 'speed'); pas('CH', 30.5, 'knife', 3.7); pas('ZA', 33.0, 'rugby', 1);
  atk('ZA', 'CH', 34.3, 'A1', 'hit', 0, { ko: 1, sfx: false, still: 1 });   /* the run-up is in the track (33.7–34.3) */
  atk('KE', 'PT', 31.9, 'A1', 'hit', 20);                                                       // BEACH: KE's jabs (a series: the fast manner)
  atk('PH', 'ID', 31.7, 'A1', 'counter', 0, { back: 20 }); pas('ID', 31.7, 'counter', 1);       // RIVER MOUTH: PH jumps ID — the silat counter
  atk('CN', 'ES', 33.0, 'A1', 'dodge'); pas('ES', 33.0, 'ghost', .9);                           // CAVES
  atk('NL', 'PL', 33.2, 'A1', 'hit', 20);                                                       // BRIDGE: NL's wheel, then NL races off
  atk('MA', 'KR', 34.5, 'A1', 'hit', 15);                                                       // TEMPLE
  atk('KR', 'RU', 35.2, 'A1', 'shield', 18, { ranged: 1, proj: 'medal', pass: .7 }); pas('RU', 35.2, 'armor', 1); pas('KR', 35.2, 'crit', 1); pas('IE', 32.6, 'luck', 1.2);
  atk('SA', 'TR', 35.7, 'A1', 'hit', 15, { ranged: 1, proj: 'coin' });                          // BAMBOO: SA's coins, TR's swat, SA runs
  atk('TR', 'SA', 37.0, 'A1', 'hit', 15);
  atk('TR', 'CU', 38.4, 'B', 'crit', 40);
  pas('CU', 41.7, 'bat', .8); atk('CU', 'TR', 42.1, 'A1', 'parry', 0, { sfx: 'battle/hit' }); pas('TR', 42.1, 'grip', 1.2);
  atk('TR', 'CU', 43.7, 'A1', 'hit', 0, { ko: 1, sfx: false, wu: .35 });
  atk('DE', 'PE', 46.8, 'A1', 'dodge');                                                         // WATERFALL: DE catches PE up on the rocks
  atk('RU', 'MA', 47.6, 'A1', 'dodge'); atk('RU', 'MA', 53.6, 'A1', 'dodge');                   // TEMPLE: the slow RU misses the dancing MA
  pas('PL', 49.8, 'wing', 1.4); atk('PL', 'GR', 50.9, 'A1', 'shield', 20, { sfx: false, wu: .5 }); pas('GR', 50.9, 'shield', 1);
  pas('MA', 57.2, 'tire', 1.6);
  atk('RU', 'MA', 59.1, 'A1', 'stun', 0, { still: 1, sfx: 'battle/stun', noWind: 0 });   // the ground slam: the crack + stars on MA…
  fx(w(59.1), w(60.2), 1e9, (g, s, u) => { const p = PX('RU', s); g.save(); g.strokeStyle = INK; g.lineWidth = 8; g.globalAlpha = 1 - seg(u, .7, 1); g.beginPath(); g.moveTo(p.x, p.y + 6); for (let i = 1; i < 7; i++) g.lineTo(p.x - i * 40 * eoc(cl(u * 3)), p.y + 6 + (i % 2 ? 16 : -10)); g.stroke(); g.restore(); });
  fx(w(59.2), w(60.0), 1e9, (g, s) => { const p = PX('MA', s); stars(g, p.x, p.hy - 10, s); });
  atk('RU', 'MA', 59.8, 'B', 'crit', 0, { ko: 1, sfx: false, wu: .3 });   // …then the heavy blow (a combo)
  pas('SA', 75.6, 'gold', 1.6);
  // 1:20 the swamp — MN's powershot misses VN in the grass (camo), VN's liana pulls MN into the snare (a combo)
  pas('MN', 88.6, 'archer', 1.6); atk('MN', 'VN', 89.6, 'A1', 'dodge', 0, { ranged: 1, proj: 'arrow', still: 1, keep: 1 }); pas('VN', 89.6, 'camo', 1.4);
  atk('VN', 'MN', 91.6, 'A1', 'hit', 0, { ko: 1, ranged: 1, noProj: 1, still: 1, sfx: false });
  fx(w(91.0), w(91.8), 1e9, (g, s, u) => { const a = PX('VN', s), b = PX('MN', s); g.save(); g.strokeStyle = '#3A7A28'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(a.x, a.hy + 50); g.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.hy, b.hy) - 60, b.x, b.hy + 50); g.stroke(); g.restore(); });
  act('MN', w(91.0), w(91.8), 'fn', { fn: (s, u, t, c) => ({ x: lerp(c.x, P.SNARE.x, eio(u)), y: lerp(c.y, P.SNARE.y, eio(u)), f: { brow: 'worried', wide: 1 } }) });
  pas('VN', 95.8, 'camo', 1.4);
  // the jaguar: the leap misses CO (danger sense), the swipe hits, CO's machete answers twice, the jaguar flees
  pas('CO', 106.0, 'sense', .9); atk('JAG', 'CO', 106.6, 'B', 'dodge', 0, { keep: 1 });
  atk('JAG', 'CO', 108.2, 'B', 'hit', 20, { sfx: false }); P.HIT = P.HIT.filter(q => !(q[0] === 'CO' && abs(q[1] - w(108.2)) < .01 && q !== P.HIT[P.HIT.length - 1]));
  atk('CO', 'JAG', 109.4, 'A1', 'hit', 0, { sfx: false }); atk('JAG', 'CO', 110.9, 'B', 'parry', 0, { sfx: 'battle/hit' }); atk('CO', 'JAG', 111.3, 'B', 'hit', 0);
  pas('PH', 116.8, 'climb', 1.6); pas('PT', 130.4, 'swim', 1.4);
  // 2:10 the beach — ZA tackles PT; the cape: ZA charges ES, hits the air (ES's A1), runs into the palm
  atk('ZA', 'PT', 134.1, 'A1', 'hit', 0, { ko: 1, sfx: false });
  atk('ZA', 'ES', 139.0, 'B', 'dodge', 0, { keep: 1 }); pas('ES', 139.0, 'ghost', 1); cast('ES', 'A1', w(138.4));
  pas('GB', 147.8, 'heal', 1.4);
  atk('GB', 'ES', 152.6, 'item', 'dodge', 0, { ranged: 1, noProj: 1, still: 1, item: 'rocket', sfx: false });   // the volley (3 + reload): ES ducks
  // 2:45 the gas: the ultimates open (every hero alive: the U icon lights up), NL's bike speed
  pas('NL', 178.4, 'speed', 1.6);
  // 3:40 the Guardian (boss bar): IE's pot of gold stuns it — the punch takes IE; GR: Zeus's bolt, his shield breaks; PE spits, is swatted; DE's turbo ram, grazed
  ult('IE', 224.2, 'pot', [['BOSS', 'stun', 8, { at: .5 }]], { d: 1.8 });
  atk('BOSS', 'IE', 226.9, 'B', 'hit', 0, { ko: 1, sfx: false });
  atk('GR', 'BOSS', 233.8, 'A1', 'hit', 6);
  ult('GR', 235.4, 'zeus', [['BOSS', 'hit', 20, { at: .45 }]], { d: 1.4 });
  atk('BOSS', 'GR', 237.9, 'B', 'shield', 0, { ko: 1, sfx: false });
  atk('PE', 'BOSS', 239.9, 'A1', 'hit', 3, { ranged: 1, proj: 'spit' });
  atk('BOSS', 'PE', 241.0, 'B', 'hit', 45, { sfx: false }); P.HIT = P.HIT.filter((q, i, L) => !(q[0] === 'PE' && abs(q[1] - w(241.0)) < .01 && L.findIndex(z => z[0] === 'PE' && abs(z[1] - w(241.0)) < .01) === i));
  pas('DE', 249.8, 'gear', 1.0);
  ult('DE', 250.9, 'turbo', [['BOSS', 'hit', 12, { at: .3 }]], { d: .9 });
  act('DE', w(250.5), w(251.7), 'fn', { fn: (s, u, t, c) => { const b = gAt(s), k = sin(PI * u); return { x: lerp(c.x, b.x - 80, .8 * k), y: lerp(c.y, b.y + 10, .8 * k), air: (c.air || 0) + 90 * k }; } });
  atk('BOSS', 'DE', 252.0, 'B', 'hit', 40, { sfx: false }); P.HIT = P.HIT.filter((q, i, L) => !(q[0] === 'DE' && abs(q[1] - w(252.0)) < .01 && L.findIndex(z => z[0] === 'DE' && abs(z[1] - w(252.0)) < .01) === i));
  // 4:20 split 2 — KE dodges PL's ram (A1 dash) and spins the dust storm (ult); PH vs CO: CO's machete, PH's typhoon; CN's tornado takes both
  atk('PL', 'KE', 264.6, 'A1', 'dodge', 0, { only: ['PL', 'KE'] });
  ult('KE', 265.2, 'dust', [['PL', 'hit', 35, { at: .5 }]], { d: 1.4, only: ['PL', 'KE'] });
  act('KE', w(264.4), w(266.9), 'fn', { fn: (s, u, t, c) => ({ x: c.x - 130 * sin(PI * u), y: c.y - 40 * sin(PI * u) }) });   /* 17.12: KE runs his dust circle beside PL, not hidden behind PL's wings */
  atk('CO', 'PH', 267.4, 'A1', 'hit', 20);
  ult('PH', 268.6, 'typhoon', [['CO', 'hit', 40, { at: .4 }]], { d: 1.4 });
  atk('CN', ['PH', 'CO'], 271.3, 'item', 'hit', 0, { ko: 1, ranged: 1, noProj: 1, still: 1, item: 'boomerang', sfx: false });
  // 4:45 the alliance vs the Guardian: RU's hug (A2, first use), TR's oil puddle (A2, first use), the punch: KR dodges, RU's thick skin; RU's ROAR stuns all around; KR's bees finish it
  atk('BOSS', 'KR', 288.9, 'B', 'dodge', 0, { sfx: false });
  atk('RU', 'BOSS', 290.2, 'A2', 'hit', 8);
  atk('TR', 'BOSS', 291.2, 'A2', 'hit', 5, { ranged: 1, proj: 'spit' });
  atk('BOSS', 'RU', 292.7, 'B', 'shield', 14, { pass: .7, sfx: false }); pas('RU', 292.7, 'armor', 1);
  ult('RU', 294.6, 'roar', [['BOSS', 'stun', 15, { at: .3 }], ['TR', 'stun', 0, { at: .35 }]], { d: 1.3, sfx: 'jungle/boss_roar' });
  atk('KR', 'BOSS', 296.2, 'item', 'hit', 0, { ranged: 1, noProj: 1, still: 1, item: 'hive', sfx: false });
  { const rest = 100 - CB.BOSS.reduce((m, [t, d]) => m + d, 0); for (let k = 0; k < 6; k++) CB.BOSS.push([w(296.6 + k), rest / 6]); }   // the bees sting the rest over 6 s → 0 at the crumble
  // 5:05 TR betrays: the OIL WRESTLING ult (RU, KR slip) → RU's bolt; KR's dash (A2, first use) dodges
  ult('TR', 306.2, 'oil', [['RU', 'hit', 15, { at: .45 }], ['KR', 'hit', 25, { at: .5 }]], { d: 2.2, y: -1e9 });   // the pool lies under the heroes
  [['RU', 1], ['KR', -1]].forEach(([id, sd]) => act(id, w(306.6), w(308.5), 'fn', { fn: (s, u, t, c) => { const k = sin(PI * u); return { rot: (c.rot || 0) + sd * 9 * eio(u), x: c.x + sd * 150 * sin(PI * u * 1.5) * k, y: c.y + 30 * sin(t * 5) * k, air: (c.air || 0) + 26 * abs(sin(t * 8)) * k, f: { brow: 'worried', wide: 1 } }; } }));
  act('TR', w(306.0), w(308.5), 'fn', { fn: (s, u, t, c) => ({ x: c.x + 80 * sin(PI * u), rot: (c.rot || 0) - .35 * sin(PI * u), f: { brow: 'sly', happy: 1 } }) });   /* TR surfs his own oil */  atk('RU', 'TR', 308.9, 'item', 'hit', 0, { ko: 1, ranged: 1, noProj: 1, still: 1, item: 'staff', sfx: false, noBurst: 1, sideStar: 1 }); act('TR', w(308.85), w(309.6), 'fn', { fn: (s, u, t) => ({ f: { brow: 'worried', wide: 1, mouth: t < .42 ? 'gaspP' : 'wavyP' } }) });   /* 19.12: the star at TR's side, TR's face in shock */
  cast('KR', 'A2', w(309.0));
  pas('PE', 316.2, 'climber', 1.4);
  // 5:40 CN dodges ES's rapier (A2, first use); crate 2: VN's pit (A2) misses ES, the TRAP FIELD (ult) catches him; ES freezes VN
  atk('ES', 'CN', 339.6, 'A2', 'dodge'); pas('CN', 339.6, 'ghost', .9);
  atk('VN', 'ES', 352.4, 'A2', 'dodge', 0, { ranged: 1, noProj: 1, still: 1 });
  ult('VN', 353.8, 'traps', [['ES', 'hit', 30, { at: .5, noBurst: 1 }]], { d: 1.5, y: -1e7 });   // fix1: no star on ES's face — the pit's own ground flash
  atk('ES', 'VN', 358.3, 'item', 'hit', 80, { ranged: 1, noProj: 1, still: 1, item: 'ice', sfx: false }); P.HIT = P.HIT.filter((q, i, L) => !(q[0] === 'VN' && abs(q[1] - w(358.3)) < .01 && L.findIndex(z => z[0] === 'VN' && abs(z[1] - w(358.3)) < .01) === i));
  // 6:05 KR's MULTIKILL (3 throws: RU crit, GB, PL) → RU's bolt; ES's BULL → GB, GB shoots the grenade, the volley; PL's HUSSARS → ID's counter
  ult('KR', 366.4, 'triple', [['RU', 'crit', 22, { at: .45 }], ['GB', 'hit', 15, { at: .57 }], ['PL', 'hit', 20, { at: .69 }]], { d: 1.4 });
  atk('RU', 'KR', 369.3, 'item', 'hit', 0, { ko: 1, ranged: 1, noProj: 1, still: 1, item: 'staff', sfx: false, noBurst: 1, sideStar: 1 }); act('KR', w(369.25), w(369.9), 'fn', { fn: (s, u, t) => ({ f: { brow: 'worried', wide: 1, mouth: t < .42 ? 'gaspP' : 'wavyP' } }) });
  ult('ES', 375.0, 'bull', [['PL', 'hit', 20, { at: 1.0, noBurst: 1 }]], { d: 1.6, box: s => { const e = PX('ES', w(374.4)), b = PX('PL', s); return { x0: b.x - 120, x1: e.x + 420, y0: e.hy - 150, y1: b.y + 130 }; } });   /* the bull: out of the dust at ES, 0.8 s run, strike PL at +1.0 (owner 18.12) */
  act('ES', w(374.7), w(377.2), 'fn', { fn: (ss, u, tt, c) => { const k = eoc(cl(tt / .3)) * (1 - sm(seg(ss, w(376.6), w(377.2)))); return { x: c.x - 40 * k, y: c.y - 120 * k, f: { brow: 'angry' } }; } });   /* the matador steps back, the bull runs below him */
  act('PL', w(375.98), w(376.85), 'fn', { fn: (ss, u, tt, c) => ({ f: { brow: 'worried', pain: 1, mouth: tt < .45 ? 'wheeP' : 'wavyP' } }) });   /* the scream 0.45 s (stop-list p.7: an open mouth without a line ≤ 0.5 s), then a clenched grimace; eyes >< all 0.87 s */   /* PL's pain face at the horns */
  atk('ES', 'GB', 377.0, 'item', 'parry', 0, { ranged: 1, noProj: 1, still: 1, item: 'ice', sfx: false });   // GB shoots the grenade in the air
  atk('GB', 'ES', 379.4, 'item', 'hit', 0, { ko: 1, ranged: 1, noProj: 1, still: 1, item: 'rocket', sfx: false });
  ult('PL', 383.3, 'hussars', [['ID', 'counter', 0, { at: .55 }]], { d: 1.2 });
  atk('PL', 'ID', 385.4, 'B', 'counter', 0, { ko: 1, still: 1, sfx: false, noWind: 1 });
  // CN's kung fu (RU parries with the staff), the DRAGON through RU → RU's bolt; GB's volley takes KE; RU's bolt is REFLECTED by ID (counter)
  atk('CN', 'RU', 393.9, 'A1', 'parry', 0, { wu: .35 });
  ult('CN', 394.8, 'dragon', [['RU', 'hit', 30, { at: .5 }]], { d: 1.3 });
  atk('RU', 'CN', 395.9, 'item', 'hit', 0, { ko: 1, ranged: 1, noProj: 1, still: 1, item: 'staff', sfx: false });
  atk('GB', 'KE', 403.8, 'item', 'hit', 0, { ko: 1, ranged: 1, noProj: 1, still: 1, item: 'rocket', sfx: false });
  atk('RU', 'ID', 411.1, 'item', 'counter', 0, { ko: 1, ranged: 1, noProj: 1, still: 1, item: 'staff', sfx: false }); pas('ID', 411.1, 'counter', 1);
  // 6:50 THE FINAL: GB's umbrella-sword (A2, first use) parried by the kris; volleys dodged; the coconuts — GB's umbrella (A1); GB's RAIN on ID; ID's VOLCANO on GB; GB's tea in the gas
  atk('GB', 'ID', 423.0, 'A2', 'parry');
  atk('GB', 'ID', 425.6, 'item', 'dodge', 0, { ranged: 1, noProj: 1, still: 1, item: 'rocket', sfx: false, keep: 1 });
  atk('ID', 'GB', 427.9, 'item', 'parry', 0, { ranged: 1, noProj: 1, still: 1, item: 'coconuts', sfx: false }); cast('GB', 'A1', w(427.9));
  fx(w(427.6), w(428.6), 1e9, (g, s, u) => { const p = PX('GB', s); g.save(); g.translate(p.x + 40, p.hy + 10); g.rotate(-.4); g.scale(5, 5); g.fillStyle = '#1A1A2A'; g.strokeStyle = INK; g.lineWidth = 1; GL.umbrella(g); g.restore(); });
  atk('GB', 'ID', 430.2, 'item', 'dodge', 0, { ranged: 1, noProj: 1, still: 1, item: 'rocket', sfx: false, keep: 1 });
  ult('GB', 432.0, 'rain', [['ID', 'hit', 35, { at: .5 }]], { d: 1.8 });
  ult('ID', 434.3, 'volcano', [['GB', 'hit', 25, { at: .7 }]], { d: 1.6, box: s => { const p = PX('ID', s), b = PX('GB', s), vx = p.x - (Math.sign(b.x - p.x) || 1) * 230; return { x0: vx - 250, x1: vx + 250, y0: p.y + 10 - 300 - 90, y1: p.y + 50 }; } });   /* the camera takes the whole cone (owner 18.12) */
  for (const t of [438.4, 439.2, 440.0]) { P.HIT.push(['GB', w(t), -15]); } pas('GB', 438.4, 'heal', 2.2);
  atk('GB', 'ID', 442.9, 'item', 'counter', 0, { ko: 1, ranged: 1, noProj: 1, still: 1, item: 'rocket', sfx: false }); pas('ID', 442.9, 'counter', 1);
  // ---------------- the bar chunks + hit-stops (after all the lists)
  for (const [id, s, d] of CB.CHUNK) fx(s, s + .7, 1e9, (g, ss, u) => { const p = pos(id, ss); if (ss >= (P.OUT[id] ? 1e9 : 1e9)) return; const x = p.x, y = p.y + 16, wd = 104 * d / 100; g.save(); g.translate(x + 52 - wd / 2 + 60 * eoc(u), y + 7 - 90 * eoc(u) + 160 * u * u); g.rotate(2.5 * u);
    g.globalAlpha = 1 - seg(u, .6, 1); g.fillStyle = '#FF3A2A'; g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.roundRect(-wd / 2, -7, wd, 14, 5); g.fill(); g.stroke(); g.restore();
    if (u < .14) { g.save(); g.globalAlpha = .45 * (1 - u / .14); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x + 30, y + 7, 34, 0, TAU); g.fill(); g.restore(); } });   /* fix 19.12 (owner, 6:39): the bar-chip flash was a solid white disc ~0.3 s — now half-transparent, < 0.1 s */
  CB.hs = (id, s) => { for (const [h, t] of CB.HS) if (h === id && s >= t && s < t + HSD) return t; return s; };
  // the boss bar (100 − the hits; 0 at the crumble)
  CB.bossHp = s => Math.max(0, 100 - CB.BOSS.reduce((m, [t, d]) => m + (s >= t ? d : 0), 0));
  P.SCREEN.push({ a: w(222.4), b: w(302.7), draw: (g, s, u, T) => { const cm = api.cam(T), q = gAt(s); if (abs(q.x - cm.x) > 1100 / cm.z || abs(q.y - 250 - cm.y) > 700 / cm.z) return; if (P.SPLIT.some(z => s >= z.a && s < z.b)) return;
    const h = CB.bossHp(s), x = 960, y = 34, W = 560, al = sm(seg(s, w(222.4), w(223.2))); g.save(); g.globalAlpha = al; g.fillStyle = 'rgba(14,10,28,.85)'; g.beginPath(); g.roundRect(x - W / 2 - 64, y - 8, W + 76, 44, 16); g.fill();
    g.fillStyle = '#8A8A80'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(x - W / 2 - 54, y - 2, 40, 32, 8); g.fill(); g.stroke(); g.fillStyle = '#7AF0FF'; g.fillRect(x - W / 2 - 46, y + 8, 9, 7); g.fillRect(x - W / 2 - 32, y + 8, 9, 7);
    g.fillStyle = '#3A1A20'; g.beginPath(); g.roundRect(x - W / 2, y, W, 28, 10); g.fill(); g.fillStyle = '#E0303A'; g.beginPath(); g.roundRect(x - W / 2, y, W * h / 100, 28, 10); g.fill();
    const hit = CB.BOSS.find(([t]) => s >= t && s < t + .6); if (hit) { const v = (s - hit[0]) / .6; g.globalAlpha = al * (1 - v); g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(x - W / 2 + W * h / 100, y - 6 * v, W * hit[1] / 100, 28, 8); g.fill(); g.globalAlpha = al; }
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - W / 2, y, W, 28, 10); g.stroke(); g.restore(); } });
  // the ult unlock flash for everyone on screen at the gas start is on the bars (CB.  // the camera on an ultimate (owner 17.12): holds the whole fight — the caster + the targets — the hero ≥ 12 % of the frame height, the fight ≥ 40 %;
  // eases in 0.4 s, holds, eases out 0.35 s. W = the frame width in use (1920, or ~1000 for a half of the split screen).
  const fightBox = (id, tg, s) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const t of [id, ...tg]) { if (t === 'JAG') continue; const p = PX(t, s), bx = t === 'BOSS' ? 190 : R * 1.25, top = t === 'BOSS' ? p.y - 430 : p.hy - 30, bot = p.y + 60;
      x0 = Math.min(x0, p.x - bx); x1 = Math.max(x1, p.x + bx); y0 = Math.min(y0, top); y1 = Math.max(y1, bot); } return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
  const ultCam = (s, c, W, only, side = 0) => { for (const [a, b, id, at, tg = [], bxf] of CB.CAMP) { if (s < a || s >= b) continue; if (only && !only.includes(id)) continue;
      const k = sm(seg(s, a, a + .4)) * (1 - sm(seg(s, b - .35, b))), B0 = at ? { x: at[0], y: at[1], w: 600, h: 400 } : fightBox(id, tg, s), B = bxf ? (q => { const x0 = Math.min(B0.x - B0.w / 2, q.x0), x1 = Math.max(B0.x + B0.w / 2, q.x1), y0 = Math.min(B0.y - B0.h / 2, q.y0), y1 = Math.max(B0.y + B0.h / 2, q.y1); return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; })(bxf(s)) : B0;
      const zt = cl(Math.min(.62 * W / B.w, .62 * 1080 / B.h, .33 * 1080 / (2 * R)), 1.25, 3.4);   /* the hero not over a third of the frame height */ const z = Math.exp(lerp(Math.log(c.z), Math.log(zt), k)); return { x: lerp(c.x, B.x - side * 250 / z, k), y: lerp(c.y, B.y, k), z }; } return c; };   // in a split half: the fight in the middle of the visible half, clear of the cut
  CB.cam = (s, c) => ultCam(s, c, 1920);
  CB.camSplit = (s, c, only, side) => ultCam(s, c, 1000, only, side);
  CB.fightBox = fightBox;
  // ======================= THE FIGHT SOUND (task long_jungle_sound, LONG_RULES §4): every hit by its OWN weapon, every outcome its own sound =======================
  // From the whole sfx_lib (no new sounds). P.SFX entries: [base s, 'folder/name', dB, rate (pitch), maxDur (0 = whole)]; the mixer (sound_jungle1.mjs) plays
  // the rate as a resample and keeps at most 4 sounds at once (the 5th+ ducked). Fists: punch_cartoon_1…5 in turn (never the same twice in a row), pitch ±8 %, ±2 dB.
  // The table SND_TABLE (exported as CB.SOUNDS) is what the report prints: event — hero — sound.
  {
    const rnd = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const vary = (s) => [1 + (rnd(s * 7.3) - .5) * .16, (rnd(s * 3.1) - .5) * 4];   // ±8 % pitch, ±2 dB
    const PUNCH = () => 'PUNCH';   /* a placeholder: the fists are numbered 1…5 in TIME order at the end of this block */
    const put = (s, n, db = 0, o = {}) => { const [r, g] = o.fixed ? [o.rate || 1, 0] : vary(s); P.SFX.push([s, n, db + g, +(r * (o.rate || 1)).toFixed(3), o.dur || 0]); };
    // [A1 hit, A2 hit, launch (ranged A1), extra] — '' = a fist (the punch rotation)
    const W = { KR: { A1: ['weapons/mace_bonk', 'weapons/slingshot'], A2: ['weapons/sword_swing'], U: ['weapons/slingshot'] },
      RU: { A1: ['weapons/hammer_heavy', null, ['magic/earthquake_rumble', -6, 1.0]], A2: ['impacts/kick_thud', null, ['animals/bear_growl', -4, .9]] },
      GB: { A1: ['weapons/shield_block_wood'], A2: ['weapons/dagger_stab_cartoon', null, ['weapons/sword_swing', -4]] },
      DE: { A1: ['heroes/wrench_clank'] }, PL: { A1: [''], B: [''] }, ES: { A1: ['magic/wind_gust'], A2: ['weapons/dagger_stab_cartoon', null, ['weapons/sword_swing', -4]] },
      GR: { A1: ['weapons/shield_block_metal'] }, NL: { A1: ['heroes/bicycle_ram'] }, PT: { A1: ['heroes/spyglass_bonk'] }, CH: { A1: ['weapons/dagger_stab_cartoon'] },
      IE: { A1: ['weapons/club_wood_thud'] }, CN: { A1: ['heroes/kungfu_strike'] }, ID: { A1: ['weapons/spear_thrust'] }, PH: { A1: ['impacts/kick_thud'] },
      VN: { A1: ['weapons/whip_crack'], A2: ['impacts/wood_break', null, ['impacts/body_fall_dirt', -3]] }, TR: { A1: ['heroes/grab_throw'], A2: ['impacts/squash_flat', null, ['impacts/body_fall_water_splash', -8, .8]] },
      MN: { A1: ['weapons/axe_chop', 'weapons/crossbow_shot'] }, SA: { A1: ['heroes/coins_throw', 'weapons/slingshot'] }, MA: { A1: ['weapons/club_wood_thud', null, null, 1.18] },
      KE: { A1: ['weapons/sword_swing'] }, ZA: { A1: ['impacts/kick_thud', null, ['impacts/body_fall_dirt', -4]] }, CO: { A1: ['weapons/axe_chop', null, ['weapons/sword_swing', -4]] },
      PE: { A1: ['impacts/squash_flat', 'heroes/llama_spit'] }, CU: { A1: ['weapons/club_wood_thud', null, null, .82] },
      BOSS: { B: ['weapons/hammer_heavy', null, ['impacts/stone_crumble', -10, .6]] }, JAG: { B: ['', null, ['weapons/sword_swing', -3]] } };
    const ITEM = { staff: 'nature/thunder_crack', rocket: 'weapons/cannon_boom', tornado: 'magic/wind_gust', boomerang: 'PUNCH', coconuts: 'impacts/wood_break', ice: 'magic/ice_shatter', hive: 'jungle/bees' };
    const OUTC = { dodge: ['weapons/sword_swing', -3], shield: ['weapons/shield_block_wood', -2], parry: ['weapons/sword_clash', -1], stun: ['impacts/ko_stars_ring', -4], counter: ['impacts/ko_stars_ring', -4], crit: ['battle/crit', -4] };
    // 1) the plan's generic strike sounds near a recorded attack are replaced by the weapon sound (they were placeholders)
    const near = s => CB.ATK.some(q => abs(q.s - s) < .45);
    P.SFX = P.SFX.filter(([s, n]) => !((n === 'battle/hit' || n === 'battle/crit' || n === 'battle/stun') && near(s)));
    // 2) leftover generic hits (flings, the palm coconut, the medal): fists in turn / a heavy impact
    P.SFX = P.SFX.flatMap(q => q[1] === 'battle/hit' ? [[q[0], PUNCH(), q[2] || 0, 1, 0]] : q[1] === 'battle/crit' ? [[q[0], 'PUNCH', (q[2] || 0), 1, 0], [q[0] + .02, 'battle/crit', (q[2] || 0) - 6, 1, 0]] : [q]);
    const SND_TABLE = [];
    // 3) every attack
    for (const q of CB.ATK) { if (q.slot === 'U') continue; const s = q.s, w0 = (W[q.a] || {})[q.slot] || (W[q.a] || {}).A1 || [''], o = q.o || {};
      let hitS = q.slot === 'item' ? (ITEM[o.item] || ITEM.boomerang) : w0[0], rate = w0[3] || 1;
      if (q.slot === 'B' && q.a !== 'BOSS' && q.a !== 'JAG') hitS = '';
      const launch = q.ranged && q.slot !== 'item' ? w0[1] : null;
      if (launch) put(s - .32, launch, -3);
      if (w0[2] && q.slot !== 'item' && !(o.sub > 1)) put(s - .12, w0[2][0], w0[2][1], { dur: w0[2][2] || 0 });
      const H = hitS === '' ? PUNCH() : hitS;
      if (q.res === 'dodge') put(s, OUTC.dodge[0], OUTC.dodge[1]);
      else if (q.res === 'parry') { put(s, OUTC.parry[0], OUTC.parry[1]); }
      else if (q.res === 'shield') { put(s, q.t === 'GR' ? 'weapons/shield_block_metal' : OUTC.shield[0], OUTC.shield[1]); put(s + .02, H, -8, { rate }); }
      else { put(s, H, q.res === 'crit' ? 0 : o.sub > 1 ? -6 : -1, { rate }); if (OUTC[q.res]) put(s + .05, OUTC[q.res][0], OUTC[q.res][1]); if (q.res === 'counter') put(s, 'weapons/shield_block_metal', -2); }
      SND_TABLE.push([q.a, q.slot === 'item' ? 'находка ' + (o.item || '') : q.slot, q.res, (launch ? launch + ' → ' : '') + (q.res === 'dodge' ? OUTC.dodge[0] + ' (мимо)' : q.res === 'parry' ? OUTC.parry[0] : H + (rate !== 1 ? ` (высота ×${rate})` : '') + (q.res === 'shield' ? ' + ' + (q.t === 'GR' ? 'weapons/shield_block_metal' : OUTC.shield[0]) : q.res !== 'hit' && OUTC[q.res] ? ' + ' + OUTC[q.res][0] : ''))]); }
    // 4) the ultimates: each by its meaning
    const US = { pot: [['weapons/frying_pan_bonk', 0, .4], ['ui/rare_item_sparkle', -5, 0]], zeus: [['nature/thunder_crack', 0, .3]], turbo: [['vehicles/car_engine_rev', -3, -.2, 1.2], ['vehicles/car_crash_cartoon', 0, .4]],
      dust: [['magic/wind_gust', -2, 0], ['weapons/sword_swing', -3, .45]], typhoon: [['nature/sand_storm_loop', -4, 0, 1.8], ['magic/wind_gust', -2, .3]], roar: [['animals/bear_growl', 0, 0], ['magic/earthquake_rumble', -6, .1, 1.2]],
      oil: [['impacts/body_fall_water_splash', -2, .2], ['vehicles/car_skid', -6, .45], ['impacts/squash_flat', -3, .5]], traps: [['weapons/whip_crack', -2, .2], ['impacts/wood_break', -1, .45]],
      triple: [['weapons/slingshot', -3, .1], ['weapons/slingshot', -3, .3], ['weapons/slingshot', -3, .5], ['weapons/mace_bonk', -2, .62]], bull: [['animals/bull_snort', 0, -.05], ['vehicles/horse_gallop', -4, .2, .85], ['impacts/kick_thud', 0, 1.0], ['PUNCH', -2, 1.0]],
      hussars: [['vehicles/horse_gallop', -2, 0, 1.2], ['magic/wind_gust', -6, .1], ['crowd/drum_roll', -10, 0, 1.0]], dragon: [['animals/lion_roar', -3, 0], ['magic/fire_blast', -2, .3]],
      rain: [['nature/rain_loop', -2, 0, 2.2], ['nature/thunder_crack', -6, .3]], volcano: [['nature/volcano_eruption', 0, 0], ['magic/fireball_whoosh', -4, .3], ['impacts/stone_crumble', -4, .7]] };
    for (const U of CB.ULT) { put(U.s - .5, 'magic/power_up_charge', -8, { fixed: 1, dur: .6 }); for (const [n, db, at, dur] of US[U.kind] || []) put(U.s + at, n, db, { dur: dur || 0 });
      const hit0 = U.hits.find(h => h[1] !== 'dodge'); if (hit0) { const st = U.s + ((hit0[3] || {}).at ?? .4); if (hit0[1] === 'counter') { put(st, 'weapons/shield_block_metal', -2); put(st + .05, 'impacts/ko_stars_ring', -4); } else if (U.kind !== 'bull' && U.kind !== 'triple') put(st, 'PUNCH', -4); }
      SND_TABLE.push([U.a, 'ульта ' + U.kind, '', (US[U.kind] || []).map(x => x[0]).join(' + ')]); }
    // 5) levels and the unlock — their own sounds (ui / magic), not the hits'
    for (const id of IDS) for (const t of CB.LV[id]) put(t, 'ui/score_up', -2, { fixed: 1 });
    put(CB.UNLOCK + .2, 'magic/ultimate_ready_ping', 0, { fixed: 1 }); put(CB.UNLOCK + .25, 'ui/rare_item_sparkle', -6, { fixed: 1 });
    // 6) the Guardian crumbles; water / the swimmer
    put(w(302.5), 'impacts/stone_crumble', 0, { fixed: 1 }); for (const q of CB.PAS) if (q.kind === 'swim') put(q.s, 'impacts/body_fall_water_splash', -10, { dur: .9 });
    { let k = 0; for (const q of [...P.SFX].filter(q => q[1] === 'PUNCH').sort((a, b) => a[0] - b[0])) q[1] = `impacts/punch_cartoon_${(k++ % 5) + 1}`; }   // 1,2,3,4,5,1… in time order: never the same twice in a row
    CB.SOUNDS = SND_TABLE; CB.SOUND_W = Object.fromEntries(IDS.map(id => [id, Object.fromEntries(Object.entries(W[id] || {}).map(([k, v]) => [k, v[0] === '' ? 'кулак' : v[0]]))])); }
  // the strikes drawn by the plan (volleys, coconuts, bolts, punches, swipes, the tornado) — each must have an outcome above (jungle1_fight_check.mjs)
  CB.report = V => ({ atk: CB.ATK.map(q => ({ a: q.a, t: q.t, v: +V(q.s).toFixed(2), s: +q.s.toFixed(2), slot: q.slot, res: q.res, dmg: q.dmg, ult: q.ult || null, ko: !!(q.o && q.o.ko) })),
    ult: CB.ULT.map(q => ({ a: q.a, kind: q.kind, v: +V(q.s).toFixed(2), s: q.s })), pas: CB.PAS.map(q => ({ id: q.id, kind: q.kind, v: +V(q.s).toFixed(2), s: q.s })),
    lv: Object.fromEntries(IDS.map(id => [id, CB.LV[id].map(t => +V(t).toFixed(2))])), unlock: +V(CB.UNLOCK).toFixed(2), strikes: (P.STRIKE || []).map(([s, who]) => ({ v: +V(s).toFixed(2), s, who })),
    lunges: P.ACT.filter(q => q[3] === 'lunge').map(q => ({ id: q[0], v: +V(q[1]).toFixed(2), s: q[1] })), boss: [V(w(222)), V(w(302.5))] });
};
