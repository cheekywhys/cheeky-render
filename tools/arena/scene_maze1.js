// tools/arena/scene_maze1.js — long_maze_1 «ЛАБИРИНТ → АРЕНА», the maze 0:00–4:00: MAZE1.draw(c, t, k) (k = canvas width / 1920).
// World: maze1_model.js (MZM, frozen data/maze1_sim.js); art: maze_art.js (MZA, the probe's, unchanged); outfits: lib/heroes_wear*.js (theme 'heroes').
// The probe's scene (scene_maze.js) is not touched: this one adds the camera director for 4 minutes (shots from the simulation's events), the traits,
// the four traps, the artifacts (icon + push-in, then seen on the ball), Sweden's junk and raft, the talking mouths (window.MAZE_SPEECH).
window.MAZE1 = (() => {
  const M = MZM, A = MZA, INK = ART.INK, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot, PI = Math.PI;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => cl((t - a) / (b - a)), eio = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
  const R = M.R, IX = Object.fromEntries(M.IDS.map((id, i) => [id, i])), EV = M.SIM.EV;
  const evT = (type, who, extra = () => true) => (EV.find(e => e.type === type && (!who || e.who === who) && extra(e)) || {}).t;
  const E = { ruPick: evT('pick', 'RU'), usHit: evT('hit', 'US'), brPick: evT('pick', 'BR'), arBolas: evT('bolas', 'AR'), arPick: evT('pick', 'AR'), egPick: evT('pick', 'EG'), egDoor: evT('door', 'EG'), egExit: evT('exit', 'EG'),
    ngDeath: evT('death', 'NG'), krPick: evT('pick', 'KR'), krDoor: evT('door', 'KR'), krExit: evT('exit', 'KR'), brHit: evT('hit', 'BR'), arBolas2: evT('bolas', 'AR', e => e.t > 60), usPick: evT('pick', 'US'), usDoor: evT('door', 'US'), usExit: evT('exit', 'US'),
    jpCloak: evT('artifact', 'JP'), ruRed: evT('pick', 'RU', e => e.key === 'red'), ruGreen: evT('pick', 'RU', e => e.key === 'green'), ruPurple: evT('pick', 'RU', e => e.key === 'purple'), stab: evT('stab', 'FR'), mxHit: evT('hit', 'MX'),
    junk: evT('junk', 'SE'), itHit: evT('hit', 'IT'), snatch: evT('snatch', 'MX'), mxExit: evT('exit', 'MX'), block: evT('block', 'IT'), auArm: evT('trap armed', null, e => e.trap === 'volley'), auEgg: evT('artifact', 'AU'),
    inArm: evT('trap armed', null, e => e.trap === 'rock'), inDeath: evT('death', 'IN'), frSheep: evT('artifact', 'FR'), caDoor: evT('door', 'CA'), caYield: evT('yield', 'CA'), frExit: evT('exit', 'FR'), jpDoor: evT('door', 'JP'), jpExit: evT('exit', 'JP'),
    auDoor: evT('door', 'AU'), auExit: evT('exit', 'AU'), build: evT('build', 'SE'), raft: evT('raft', 'SE'), uaBlue: evT('pick', 'UA', e => e.key === 'blue'), ruHitUA: evT('hit', 'RU'), toss: evT('toss', 'CA'), uaDoor: evT('door', 'UA', e => e.door === 'blue'), uaExit: evT('exit', 'UA') };
  const END = 240;
  // ---------------- camera
  const smooth = (id, t, w = .35) => { let x = 0, y = 0, n = 0; for (let u = -w; u <= w + 1e-6; u += w / 4) { const b = M.ball(id, cl(t + u, M.T0, M.TEND)); x += b.x; y += b.y; n++; } return { x: x / n, y: y / n }; };
  const ZC = 4.3, ZW = 1.0, ZM = 2.3;
  const look = (id, t, k = .16, w = .3) => { const p = smooth(id, t, w), b = M.ball(id, t); return { x: p.x + cl(b.vx * k, -110, 110), y: p.y + cl(b.vy * k * .7, -50, 50) }; };
  const F = (id, z = ZC, dy = -26) => t => { const p = look(id, t); return { x: p.x, y: p.y + dy, z }; };
  const FT = (id, tMax, z = ZC) => t => { const p = look(id, Math.min(t, tMax)); return { x: p.x, y: p.y - 26, z }; };
  const P2 = (a, b, z = ZC) => t => { const p = smooth(a, t), q = smooth(b, t); return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 - 26, z }; };
  const AT = (x, y, z = ZC) => () => ({ x, y, z });
  const C = (i, j, dx = 0, dy = 0, z = ZC) => AT(M.cx(i) + dx, M.cy(j) + dy, z);
  const KEYF = (col, z = ZC) => t => { const q = M.key(col, t); return { x: q.x, y: q.y - 26, z }; };
  const MIX = (f, g, a, b) => t => { const u = eio(seg(t, a, b)), p = f(t), q = g(t); return { x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u), z: Math.exp(lerp(Math.log(p.z), Math.log(q.z), u)) }; };
  const SH = [];
  const shot = (t0, t1, f, tag = '') => SH.push({ t0, t1, f, tag });
  // the hook: Russia → the push → the rolling key → Brazil
  shot(-1, 6.4, MIX(MIX(F('RU', 4.2), KEYF('yellow'), E.usHit - .2, E.usHit + .5), F('BR'), E.brPick - .1, E.brPick + .7), 'hook');
  shot(6.4, 9.0, AT(0, -6, ZW), 'wide');
  shot(9.0, 12.2, t => { const p = smooth('SE', t), q = smooth('CA', t); return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 - 20, z: ZM }; }, 'crowd');
  shot(12.2, 14.6, MIX(C(0, 1, 120, 60, 2.6), F('EG'), 12.5, 13.15), 'water');   // the water, then Egypt takes the orange key (≥ 12 %)
  shot(14.6, 20.6, P2('AR', 'BR'), 'bolas');
  shot(20.6, 25.4, F('EG'), 'eg walk');
  shot(25.4, 29.0, F('NG', 3.6), 'ng run');
  shot(29.0, 33.0, P2('SE', 'CA'), 'which way');
  shot(33.0, E.egExit + 1.6, FT('EG', E.egExit - .3), 'eg door');
  shot(E.egExit + 1.6, 44.8, F('RU'), 'ru red');
  shot(44.8, E.ngDeath + 2.6, FT('NG', E.ngDeath + .05), 'ng spikes');
  shot(E.ngDeath + 2.6, 54.6, F('IT'), 'it mess');
  shot(54.6, 57.6, F('IN'), 'in breathe');
  shot(57.6, 62.4, F('KR'), 'kr path');
  shot(62.4, 68.2, P2('MX', 'IT'), 'mx it');
  shot(68.2, 72.0, F('AR'), 'ar chased');
  shot(72.0, 80.4, MIX(P2('AR', 'BR'), F('US'), E.usPick - .6, E.usPick + .6), 'yellow fight');
  shot(80.4, 85.6, F('JP'), 'jp cloak');
  shot(85.6, 89.6, P2('AU', 'CA'), 'au ca');
  shot(89.6, E.krExit + 1.4, FT('KR', E.krExit - .3), 'kr door');
  shot(E.krExit + 1.4, 97.2, F('RU'), 'ru purple');
  shot(97.2, 99.8, C(7, 3, 0, 30, ZM), 'plaza');
  shot(99.8, 108.6, MIX(F('RU'), C(6, 4, 30, -10, 4.1), E.mxHit - .1, E.mxHit + .6), 'scatter');
  shot(108.6, 114.0, F('SE'), 'junk');
  shot(114.0, 124.6, MIX(F('UA'), C(1, 1, 20, 10), E.itHit - .6, E.itHit + .2), 'red door');
  shot(124.6, 127.2, AT(0, -6, ZW), 'wide');
  shot(127.2, 132.0, F('FR'), 'fr wander');
  shot(132.0, 136.6, F('RU'), 'ru sad');
  shot(136.6, 140.6, F('AU'), 'au go');
  shot(140.6, 148.4, MIX(F('AU'), C(3, 5, -10, -20), E.auArm - .2, E.auArm + .3), 'volley');
  shot(148.4, 150.8, AT(0, -6, ZW), 'wide');
  shot(150.8, 153.4, F('IN'), 'in go');
  shot(153.4, 159.0, MIX(F('IN'), C(3, 2, -6, -22), E.inArm - .3, E.inArm + .2), 'rock');
  shot(159.0, 163.6, F('FR'), 'sheep');
  shot(163.6, 176.6, MIX(F('CA'), C(12, 1, -6, -40), E.caDoor - .4, E.caDoor + .3), 'green door');
  shot(176.6, 180.6, P2('IT', 'SE'), 'hug shelf');
  shot(180.6, 186.4, t => { const d = M.doorOf('purple'); return { x: d.front[0], y: d.front[1] - 70, z: ZC }; }, 'jp door');
  shot(186.4, 193.0, FT('AU', E.auExit - .3), 'au door');
  shot(193.0, 196.0, AT(0, -6, ZW), 'wide');
  shot(196.0, 201.6, P2('RU', 'BR'), 'had keys');
  shot(201.6, 203.3, C(9, 5, 40, 30, ZM), 'rising');
  shot(203.3, 214.4, F('SE'), 'raft');
  shot(214.4, 219.6, F('UA'), 'ua go');
  shot(219.6, 231.6, MIX(F('UA'), C(12, 6, -20, -30), E.uaBlue - 1, E.uaBlue + .2), 'blue');
  shot(231.6, 241.0, t => { const d = M.doorOf('blue'); return { x: d.front[0] - 30, y: d.front[1] - 60, z: ZC }; }, 'last door');
  const clampCam = o => { const hw = 960 / o.z, hh = 540 / o.z, mx = 120, my = 110;
    o.x = cl(o.x, Math.min(0, M.X0 - mx + hw), Math.max(0, M.X1 + mx - hw)); o.y = cl(o.y, Math.min(0, M.Y0 - my + hh), Math.max(0, M.Y1 + my - hh)); return o; };
  // artifacts: a push-in for 1.8 s after the find
  const ARTEV = EV.filter(e => e.type === 'artifact');
  function camAt(t) {
    if (window.CAM_FIX) return window.CAM_FIX;
    const i = Math.max(0, SH.findIndex(s => t >= s.t0 && t < s.t1)), S = SH[i]; let cur = clampCam(S.f(t));
    const d = .4; if (i > 0 && t < S.t0 + d) { const Pv = clampCam(SH[i - 1].f(S.t0)), u = eio(seg(t, S.t0, S.t0 + d)); cur = { x: lerp(Pv.x, cur.x, u), y: lerp(Pv.y, cur.y, u), z: Math.exp(lerp(Math.log(Pv.z), Math.log(cur.z), u)) }; }
    for (const e of ARTEV) { const u = t - e.t; if (u < -.1 || u > 2.2) continue; const k = u < .4 ? eio(seg(u, -.1, .4)) : u < 1.8 ? 1 : 1 - eio(seg(u, 1.8, 2.2)), b = M.ball(e.who, Math.min(t, e.t + .5));
      cur = { x: lerp(cur.x, b.x, .5 * k), y: lerp(cur.y, b.y - 40, .5 * k), z: cur.z * (1 + .28 * k) }; }
    return clampCam(cur); }
  // ---------------- speech (window.MAZE_SPEECH: [{ who, start, end, text }]); the mouth moves while the take plays
  const speech = () => window.MAZE_SPEECH || [];
  const speakingNow = (id, t) => speech().find(L => L.who === id && t >= L.start - .03 && t <= L.end + .03);
  const OPEN = ['ohP', 'gaspP', 'yellT', 'wheeP', 'laughP', 'biteT'];
  // ---------------- moods
  const POOL = { go: ['pressP', 'tightT', 'flatP', 'hmP'], happy: ['smugP', 'smileT', 'chewT', 'puffP'], calm: ['flatP', 'hmP', 'wavyP', 'pressP'], fear: ['wavyP', 'pressP', 'flatP', 'hmP'] };
  const blink = (i, t) => { const p = (t + i * .73) % (3.1 + (i % 4) * .45); return p < .12 ? sin(p / .12 * PI) : 0; };
  const edgeVec = (x, y) => { const d = [x - M.X0, M.X1 - x, y - M.Y0, M.Y1 - y], m = Math.min(...d); return m === d[0] ? [-1, 0] : m === d[1] ? [1, 0] : m === d[2] ? [0, -1] : [0, 1]; };
  function mood(id, t, b) {
    const i = IX[id], sp = hyp(b.vx, b.vy), o = { look: sp > 20 ? [b.vx / sp * .9, b.vy / sp * .6] : [sin(t * .7 + i) * .5, .2 * sin(t * .5 + i * 2)], lid: 0, brow: 'sly', pool: POOL.go, wide: 0, happy: 0, dizzy: 0, sweat: 0, squint: 0 };
    const a = b.act, carry = b.keys.length > 0;
    if (a === 'calm' || a === 'float') { o.brow = 'sly'; o.lid = .38; o.pool = ['smugP', 'flatP', 'hmP'];
      if (a === 'float') { const P3 = o.pool, k0 = Math.floor(t / 3.5) + i; o.pool = P3.map((_, j) => P3[(k0 + j) % P3.length]); } }   // fix1 16.12: a floater's silent mouth changes every 3.5 s (stop-list p.7: BR smugP 8.5 s before the flood)
    else if (a === 'sprint') { o.brow = 'up'; o.pool = ['smileT', 'smugP']; o.happy = .5; }
    else if (a === 'celebrate' || a === 'smug' || a === 'proud' || a === 'cheer' || (carry && !['panic', 'knock', 'dizzy', 'sneak', 'sad'].includes(a))) { o.brow = a === 'smug' ? 'sly' : 'up'; o.pool = POOL.happy; o.happy = a === 'celebrate' ? 1 : .6; if (a === 'celebrate') o.look = [o.look[0] * .3, -.9]; }
    else if (a === 'ambush' || a === 'sneak') { o.brow = 'angry'; o.squint = .45; o.pool = ['smugP', 'pressP']; }
    else if (a === 'chase' || a === 'grab' || a === 'leap') { o.brow = 'angry'; o.pool = ['tightT', 'pressP']; }
    else if (a === 'panic' || a === 'flee' || a === 'scared') { o.brow = 'worried'; o.wide = .9; o.pool = POOL.fear; o.sweat = 1; }
    else if (a === 'knock') { o.brow = 'worried'; o.wide = 1; o.pool = ['wavyP', 'pressP', 'flatP', 'hmP']; o.look = [-o.look[0], -o.look[1]]; }
    else if (a === 'dizzy') { o.dizzy = 1; o.brow = 'worried'; o.pool = ['wavyP', 'hmP', 'pressP', 'flatP']; }
    else if (a === 'angry' || a === 'block') { o.brow = 'angry'; o.pool = ['tightT', 'hmP']; }
    else if (a === 'sad') { o.brow = 'worried'; o.pool = ['wavyP', 'flatP', 'hmP']; o.look = [o.look[0] * .4, .6]; }
    else if (a === 'polite') { o.brow = 'up'; o.pool = ['smileT', 'smugP', 'puffP']; o.happy = .5; }
    else if (a === 'sense') { o.brow = 'worried'; o.wide = 1; o.pool = ['pressP', 'wavyP']; }
    else if (a === 'build' || a === 'raft') { o.brow = 'up'; o.pool = ['smileT', 'chewT', 'smugP']; o.happy = .6; }
    else if (a === 'skate') { o.brow = 'up'; o.pool = ['smileT', 'smugP']; o.happy = .5; }
    else if (a === 'idle' || a === 'wait' || a === 'talk') { o.brow = 'flat'; o.pool = POOL.calm; o.look = [sin(t * .9 + i) * .8, .3]; }
    else if (a === 'door') { o.brow = 'up'; o.pool = POOL.happy; o.happy = .8; }
    if ((a === 'idle' || a === 'wait' || a === 'run') && M.waterDist(b.x, b.y, t) < R + 40 && !carry) { o.brow = 'worried'; o.wide = .6; o.pool = POOL.fear; const e = edgeVec(b.x, b.y); o.look = [e[0], e[1] * .7]; }
    if (o.pool === POOL.go) o.pool = POOL.go.map((_, j) => POOL.go[(i + j) % POOL.go.length]);
    if (['raft', 'build', 'skate'].includes(a)) { const P3 = o.pool, k0 = Math.floor(t / 3.5) + i; o.pool = P3.map((_, j) => P3[(k0 + j) % P3.length]); }   // fix1 16.12: long acts — the silent mouth changes every 3.5 s (p.7: BR smugP 8.5 s on the raft)   // fix1 16.12: heroes on the move start from different mouths (p.7: IN+FR pressP 33 % at 1:40.6)
    if (id === 'NG' && E.ngDeath && t > E.ngDeath - .55 && t < E.ngDeath) { o.brow = 'worried'; o.wide = 1; o.pool = ['wavyP']; o.happy = 0; }
    // whoever is spoken to looks at the speaker; the speaker looks at the one it talks to
    const L = speech().find(q => t >= q.start - .2 && t <= q.end + .3 && q.who !== id && q.who !== 'E' && hyp(M.ball(q.who, t).x - b.x, M.ball(q.who, t).y - b.y) < 220);
    if (L && !['knock', 'dizzy', 'panic'].includes(a)) { const s = M.ball(L.who, t), dx = s.x - b.x, dy = s.y - b.y, d = hyp(dx, dy) || 1; o.look = [dx / d * .9, dy / d * .5]; }
    if (o.pool.length > 1) { const q = Math.floor((t + i * 1.7) / 5) % o.pool.length; o.pool = [...o.pool.slice(q), ...o.pool.slice(0, q)]; }
    o.lid = Math.max(o.lid, blink(i, t)); return o; }
  // ---------------- one ball
  const SLV = { RU: '#D9262C', US: '#2C4A8C', EG: '#F2C230', NG: '#FF8A00', BR: '#FFDF00', AR: '#74ACDF', IT: '#C8102E', CA: '#D52B1E', SE: '#006AA7', IN: '#FF8F1C', JP: '#2A2A34', MX: '#006847', FR: '#0055A4', AU: '#00843D', KR: '#E8E8F0', UA: '#0057B7' };
  const jpAlpha = t => { if (E.jpCloak && t >= E.jpCloak && t < E.jpDoor - .8) return .13 + .05 * sin(t * 5); if (E.jpCloak && t >= E.jpDoor - .8 && t < E.jpDoor) return lerp(.13, 1, eio(seg(t, E.jpDoor - .8, E.jpDoor))); const b = M.ball('JP', t); return b.act === 'sneak' ? .5 + .08 * sin(t * 3) : 1; };
  function ball(c, id, t, k, z) {
    const b = M.ball(id, t); if (b.mode === 'out') return;
    if (b.mode === 'dead') return deathFx(c, id, t, b, z);
    const i = IX[id], sp = hyp(b.vx, b.vy), m = mood(id, t, b), fit = CLIB.outfit(id, t, 'heroes');
    let air = 0, rot = cl(b.vx / 700, -.16, .16), sx = 1, sy = 1;
    const br = sin(t * 2.4 + i * 1.3); sx *= 1 + .025 * br; sy *= 1 - .025 * br;
    const hop = Math.min(1, sp / 130); air += hop * 4.5 * abs(sin(t * (6 + sp / 40) + i)); if (hop > .2) { const q = abs(cos(t * (6 + sp / 40) + i)); sx *= 1 + .06 * hop * (1 - q); sy *= 1 - .06 * hop * (1 - q); }
    if (b.act === 'celebrate' || b.act === 'cheer') { const u = (t - M.actSince(id, t)); air += 14 * abs(sin(u * 7)); sy *= 1 + .05 * sin(u * 14); }
    if (b.mode === 'knock') { const u = t - M.actSince(id, t); rot = b.spin / 1.6 * (1 - Math.exp(-1.6 * u)); air = 26 * sin(PI * cl(u / (id === 'UA' ? .55 : 1.0))); sx = 1 + .1 * sin(u * 20) * Math.exp(-2 * u); }
    if (b.mode === 'dizzy') rot = .12 * sin(t * 6);
    if (b.mode === 'leap') { const u = t - M.actSince(id, t); air = 46 * sin(PI * cl(u / .45)); rot = .5 * sin(PI * cl(u / .45)); }
    if (id === 'IN') air += 7 + 3 * sin(t * 2.2);                       // the yogi floats (higher over the spikes)
    if (id === 'IN' && b.act === 'float') air += 6;
    if (b.act === 'build') { const u = t - M.actSince(id, t); air += 5 * abs(sin(u * 11)); rot = .08 * sin(u * 11); }
    const X = b.x, Y = b.y + 5, alpha = id === 'JP' ? jpAlpha(t) : 1, wet = M.waterDist(b.x, b.y, t) < R;
    c.save(); c.globalAlpha = alpha;
    { const sx0 = X + 3 + air * .35, sy0 = b.y + 3 + air * .12, rx = R * 1.05 * (1 - air * .005), g = c.createRadialGradient(sx0, sy0, 1, sx0, sy0, rx); g.addColorStop(0, `rgba(30,28,10,${.42 - air * .005})`); g.addColorStop(.7, `rgba(30,28,10,${.25 - air * .003})`); g.addColorStop(1, 'rgba(30,28,10,0)');
      if (!wet) { c.save(); c.translate(sx0, sy0); c.scale(1, .42); c.translate(-sx0, -sy0); c.fillStyle = g; c.beginPath(); c.arc(sx0, sy0, rx, 0, TAU); c.fill(); c.restore(); } }
    if (wet && air < 9 && !(id === 'IN')) { c.save(); for (let q = 0; q < 2; q++) { const u = (t * 1.6 + q / 2) % 1; c.strokeStyle = `rgba(255,255,255,${.75 * (1 - u)})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(X, b.y + 3, R * (1 + .9 * u), R * (.36 + .3 * u), 0, 0, TAU); c.stroke(); }
      if (b.act === 'skate' || (id === 'CA' && sp > 60)) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; for (let q = 1; q <= 3; q++) { const p = M.ball(id, t - q * .07); c.beginPath(); c.moveTo(p.x - 8, p.y + 6); c.lineTo(p.x + 8, p.y + 6); c.stroke(); } }
      c.fillStyle = 'rgba(220,242,255,.9)'; for (let q = 0; q < 4; q++) { const u = (t * 2.3 + q / 4) % 1, a = q * 1.7 + 1; c.beginPath(); c.arc(X + cos(a) * R * (.7 + .6 * u), b.y - 4 - 22 * u * (1 - u) * 4, 2.4 * (1 - u), 0, TAU); c.fill(); } c.restore(); }
    const props = [...(fit.props || [])], under = [...(fit.under || [])];
    if (m.sweat) props.push((c3, r) => { for (let q = 0; q < 2; q++) { const u = (t * 1.7 + q / 2 + i * .3) % 1; drop(c3, (q ? 1 : -1) * (.62 + .4 * u) * r, (-.85 + .9 * u * u) * r, .12 * r, (1 - u * .6) * m.sweat); } });
    if (id === 'AU' && E.auEgg && t >= E.auEgg) props.push((c3, r) => eggOn(c3, r, t));
    if (id === 'FR' && E.frSheep && t >= E.frSheep) under.push((c3, r) => sheepOn(c3, r, t));
    if (id === 'SE' && E.junk && t >= E.junk && !(E.raft && t >= E.build)) under.push((c3, r) => bundleOn(c3, r, t));
    if (id === 'FR' && E.stab && t > E.stab - .35 && t < E.stab + .3) props.push((c3, r) => rapier(c3, r, t - E.stab, M.ball('RU', E.stab).x < b.x ? -1 : 1));
    if (id === 'IT' && E.block && t > E.block - .1 && t < E.block + 1.1) props.push((c3, r) => shieldUp(c3, r, t - E.block));
    const L = speakingNow(id, t); let mouth = m.pool[0], mouthK = 1, pool = m.pool;
    if (L) { mouth = OPEN[i % OPEN.length]; mouthK = .55 + .45 * abs(sin((t - L.start) * 16 + i)); pool = null; m.lid = Math.min(m.lid, .35); }
    FUF.ball(c, { id, x: X, y: Y, r: R, t, shadow: 0, air, look: m.look, lid: m.lid, brow: m.brow, wide: m.wide, happy: m.happy, squint: m.squint, dizzy: m.dizzy, pool: pool || undefined, mouth, mouthK,
      sx, sy, rot, mouthY: 0, under, inside: [...(fit.inside || [])], props, over: [...(fit.over || [])], flagO: id === 'JP' ? { disc: .25 } : undefined, measure: !!window.FU_KEY });
    c.restore();
    if (window.MZ_FACES) { const Tm = c.getTransform(); window.MZ_FACES.push({ alpha, id, x: Tm.a * X + Tm.e, y: Tm.d * (Y - air - R) + Tm.f, r: R * Tm.a, mouth: L ? mouth : m.pool[0], act: b.act, talk: !!L }); }
    if (b.mode === 'dizzy') stars(c, X, Y - air - 2 * R - 6, t, 1);
    // Australia senses the trap: a flash and «!» a moment before it fires
    if (id === 'AU' && E.auArm && t >= E.auArm - .05 && t < E.auArm + .9) { const u = t - E.auArm, q = seg(u, 0, .5); c.save(); c.globalAlpha = 1 - seg(u, .6, .9); c.strokeStyle = '#FFE14A'; c.lineWidth = 4;
      for (let p = 0; p < 2; p++) { const rr = 18 + 40 * ((q + p * .5) % 1); c.beginPath(); c.arc(X, Y - air - R, rr, 0, TAU); c.stroke(); }
      c.font = '900 30px "Arial Black"'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = INK; c.strokeText('!', X + 2, Y - air - 2 * R - 14); c.fillStyle = '#FFE14A'; c.fillText('!', X + 2, Y - air - 2 * R - 14); c.restore(); }
    // held keys over the head (Russia: up to 3, fanned); the invisible Japan's key floats by itself
    const n = b.keys.length; if (n && b.mode !== 'door') b.keys.forEach((col, q) => { const lift = b.act === 'celebrate' ? 12 + 6 * sin(t * 9) : 3 * sin(t * 4 + i), kx = X + 24 + (q - (n - 1) / 2) * 20, ky = Y - air - 2 * R - 8 - lift;
      if (alpha > .5) FUF.glove(c, X + .96 * R, Y - air - .85 * R, kx - 11, ky + 1, 9, -.2, 'fist', { sleeve: SLV[id] || '#E8E2D2' });
      A.key(c, kx, ky + (alpha < .5 ? 4 * sin(t * 3) : 0), M.COLORS[col], { s: 17, k, t, lift: 0, shadow: false, beam: 0, roll: -.25 + .08 * sin(t * 3 + q), lwK: 1, sparkle: true }); });
    if (b.mode === 'door') { const dr = M.DOORS.find(d => hyp(d.front[0] - b.x, d.front[1] - b.y) < 140) || M.DOORS[0], u = t - M.actSince(id, t);
      const lockX = dr.gate[0], lockY = dr.side === 'N' ? M.Y0 + M.WT - 36 : dr.side === 'S' ? M.Y1 - 36 : M.cy(dr.j) + M.CW / 2 + 2 - 36;
      const inserter = EV.find(e => e.type === 'key used' && e.key === dr.col);
      if (inserter && inserter.who === id && u < .95) { const q = eio(seg(u, .2, .9)), kx = lerp(X + 4, lockX, q), ky = lerp(Y - 2 * R - 12, lockY, q); A.key(c, kx, ky, dr.hex, { s: 17, k, t, lift: 0, shadow: false, roll: lerp(-.25, dr.side === 'W' ? PI : 0, q) }); }
      if (inserter && inserter.who === id && u > .85 && u < 1.35) { const q = seg(u, .85, 1.35); c.save(); c.globalAlpha = 1 - q; const g = c.createRadialGradient(lockX, lockY, 2, lockX, lockY, 30 + 60 * q); g.addColorStop(0, '#FFFFFF'); g.addColorStop(.4, CLIB.U.hexA(dr.hex, .8)); g.addColorStop(1, CLIB.U.hexA(dr.hex, 0)); c.fillStyle = g; c.fillRect(lockX - 100, lockY - 100, 200, 200); c.restore(); } }
  }
  function drop(c, x, y, s, a = 1) { c.save(); c.globalAlpha *= a; c.fillStyle = '#A9E4FF'; c.strokeStyle = INK; c.lineWidth = .16 * s; c.beginPath(); c.moveTo(x, y - 1.4 * s); c.quadraticCurveTo(x + .9 * s, y, x, y + .55 * s); c.quadraticCurveTo(x - .9 * s, y, x, y - 1.4 * s); c.fill(); c.stroke(); c.restore(); }
  function stars(c, x, y, t, a) { for (let q = 0; q < 3; q++) { const an = t * 5 + q * TAU / 3, px = x + cos(an) * 16, py = y + sin(an) * 5; c.save(); c.globalAlpha = a; c.fillStyle = '#FFE14A'; c.strokeStyle = INK; c.lineWidth = 1.2;
      CLIB.U.starN(c, px, py, 5.5, 5, .45, t * 3 + q); c.fill(); c.stroke(); c.restore(); } }
  // ---------------- artifacts: on the floor, the big glowing icon over the finder's head (1.5–2 s), then on the ball
  function eggShape(c, x, y, s, t) { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, -1.25 * s); c.bezierCurveTo(.95 * s, -1.2 * s, 1 * s, .9 * s, 0, .95 * s); c.bezierCurveTo(-1 * s, .9 * s, -.95 * s, -1.2 * s, 0, -1.25 * s); c.closePath();
    const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#FFF6C8'); g.addColorStop(.5, '#F5C542'); g.addColorStop(1, '#B07A10'); c.fillStyle = g; c.fill(); c.lineWidth = .14 * s; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#E2252B'; c.beginPath(); const h = .32 * s; c.moveTo(0, .1 * s + h); c.bezierCurveTo(-1.6 * h, -.5 * h, -.6 * h, -1.5 * h, 0, -.5 * h); c.bezierCurveTo(.6 * h, -1.5 * h, 1.6 * h, -.5 * h, 0, .1 * s + h); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-.35 * s, -.55 * s, .18 * s, .3 * s, -.4, 0, TAU); c.fill(); c.restore(); }
  function sheepShape(c, x, y, s, t) { c.save(); c.translate(x, y); c.fillStyle = '#2A2A34'; for (const lx of [-.45, -.15, .2, .5]) c.fillRect(lx * s - .07 * s, .35 * s, .14 * s, .45 * s);
    c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = .1 * s; c.beginPath(); for (let q = 0; q < 9; q++) { const a = q / 9 * TAU, rr = .62 * s + .1 * s * (q % 2); c.arc(cos(a) * .55 * s, sin(a) * .32 * s, rr * .45, 0, TAU); } c.fill();
    for (let q = 0; q < 9; q++) { const a = q / 9 * TAU; c.beginPath(); c.arc(cos(a) * .55 * s, sin(a) * .32 * s, .3 * s, 0, TAU); c.stroke(); } c.beginPath(); c.ellipse(0, 0, .75 * s, .45 * s, 0, 0, TAU); c.fill();
    c.fillStyle = '#3A3440'; c.beginPath(); c.ellipse(.85 * s, -.2 * s, .3 * s, .24 * s, .3, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(.92 * s, -.26 * s, .07 * s, 0, TAU); c.fill();
    c.fillStyle = '#3A3440'; c.beginPath(); c.ellipse(.7 * s, -.42 * s, .14 * s, .07 * s, -.6 + .2 * sin(t * 4), 0, TAU); c.fill(); c.restore(); }
  function cloakShape(c, x, y, s, t) { c.save(); c.translate(x, y); const w = .1 * sin(t * 4); c.beginPath(); c.moveTo(-.4 * s, -.9 * s); c.quadraticCurveTo(0, -1.05 * s, .4 * s, -.9 * s);
    c.quadraticCurveTo(.95 * s + w * s, .2 * s, .8 * s, 1 * s); c.quadraticCurveTo(0, .8 * s + w * s, -.8 * s, 1 * s); c.quadraticCurveTo(-.95 * s - w * s, .2 * s, -.4 * s, -.9 * s); c.closePath();
    const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#9C86FF'); g.addColorStop(.5, '#5A3FC0'); g.addColorStop(1, '#2A1A6A'); c.fillStyle = g; c.fill(); c.lineWidth = .1 * s; c.strokeStyle = INK; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let q = 0; q < 5; q++) { CLIB.U.starN(c, (-.4 + q * .2) * s, (.1 + .3 * sin(q * 2.3)) * s, .09 * s, 4, .4, t * 2 + q); c.fill(); }
    c.fillStyle = '#FFD21E'; c.beginPath(); c.arc(0, -.85 * s, .12 * s, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  const ARTDRAW = { egg: eggShape, sheep: sheepShape, cloak: cloakShape };
  function artifactsFloor(c, t) { for (const [name, A2] of Object.entries(M.ARTS)) { const h = M.SIM.arts[name]; if (h.holder && t >= h.t) continue;
      const pu = .5 + .5 * sin(t * 3 + A2.x), g = c.createRadialGradient(A2.x, A2.y, 2, A2.x, A2.y, 34); g.addColorStop(0, `rgba(255,240,170,${.55 + .3 * pu})`); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(A2.x - 40, A2.y - 40, 80, 80);
      ARTDRAW[name](c, A2.x, A2.y - 4 - 2 * sin(t * 2.5), 13, t); } }
  function artifactIcons(c, t) { for (const e of ARTEV) { const u = t - e.t; if (u < 0 || u > 2.0) continue; const b = M.ball(e.who, t), pop = u < .3 ? eio(u / .3) * 1.15 : u < .45 ? lerp(1.15, 1, (u - .3) / .15) : 1, a = 1 - seg(u, 1.7, 2.0);
      const x = b.x, y = b.y - 2 * R - 46 - 6 * sin(u * 4); c.save(); c.globalAlpha = a;
      const g = c.createRadialGradient(x, y, 4, x, y, 58 * pop); g.addColorStop(0, 'rgba(255,250,200,.95)'); g.addColorStop(.5, 'rgba(255,220,90,.5)'); g.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 60 * pop, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,240,160,.9)'; c.lineWidth = 3; for (let q = 0; q < 12; q++) { const an = q * TAU / 12 + u * 1.5, r0 = 34 * pop, r1 = r0 + 10 + 6 * sin(u * 8 + q); c.beginPath(); c.moveTo(x + cos(an) * r0, y + sin(an) * r0); c.lineTo(x + cos(an) * r1, y + sin(an) * r1); c.stroke(); }
      ARTDRAW[e.art](c, x, y, 22 * pop, t); c.restore(); } }
  const eggOn = (c, r, t) => { eggShape(c, -1.02 * r, .55 * r, .28 * r, t); };
  const sheepOn = (c, r, t) => { sheepShape(c, .9 * r, -.55 * r, .36 * r, t); };
  const bundleOn = (c, r, t) => { c.save(); c.rotate(-.3); for (let q = 0; q < 3; q++) { c.fillStyle = ['#C98A4B', '#A86E3A', '#D9A066'][q]; c.fillRect(-1.25 * r, (-.5 + q * .22) * r, .9 * r, .18 * r); c.lineWidth = .05 * r; c.strokeStyle = INK; c.strokeRect(-1.25 * r, (-.5 + q * .22) * r, .9 * r, .18 * r); } c.restore(); };
  const rapier = (c, r, u, dir) => { const ext = u < 0 ? eio(seg(u, -.35, 0)) : 1 - seg(u, .1, .3); c.save(); c.scale(dir, 1); c.strokeStyle = '#E8ECF2'; c.lineWidth = .1 * r; c.beginPath(); c.moveTo(.9 * r, .1 * r); c.lineTo((.9 + 1.6 * ext) * r, .05 * r); c.stroke();
    c.strokeStyle = INK; c.lineWidth = .04 * r; c.stroke(); c.fillStyle = '#F5C542'; c.beginPath(); c.arc(.9 * r, .1 * r, .14 * r, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  const shieldUp = (c, r, u) => { const q = u < .15 ? u / .15 : 1; c.save(); c.translate(-.3 * r, -.1 * r); c.scale(1.2 * q, 1.2 * q); c.restore(); };
  // ---------------- death: a puff, then the ghost floats up (spikes: pop up in fear; the rock: squashed flat first)
  function deathFx(c, id, t, b, z) {
    const u = t - (M.SIM.deadT[id] ?? t); if (u > 2.6) return; const ev = EV.find(e => e.type === 'death' && e.who === id), rock = ev && ev.by === 'rock';
    if (u < .42 && !rock) { const air = 34 * sin(PI * u / .42 * .5), fit = CLIB.outfit(id, t, 'heroes');
      FUF.ball(c, { id, x: b.x, y: b.y + 5, r: R, t, shadow: 0, air, look: [0, -.8], lid: 0, brow: 'worried', wide: 1, pool: ['wavyP'], mouth: 'wavyP', sx: 1 - .1 * u, sy: 1 + .15 * u, rot: .3 * sin(u * 30), under: fit.under || [], over: fit.over || [], props: fit.props || [] }); }
    if (u > .3 && u < 1.3) { const q = seg(u, .3, 1.3); c.save(); c.globalAlpha = 1 - q; for (let p = 0; p < 9; p++) { const an = p * TAU / 9 + .3, rr = 10 + 30 * q, px = b.x + cos(an) * rr, py = b.y - 18 + sin(an) * rr * .6 - 14 * q;
        c.fillStyle = p % 2 ? '#E6E1EA' : '#C9C2D0'; c.beginPath(); c.arc(px, py, 9 + 6 * q, 0, TAU); c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(26,20,40,.5)'; c.stroke(); } c.restore(); stars(c, b.x, b.y - 40 - 10 * q, t, 1 - q); }
    if (u > .45) ghost(c, id, b.x, b.y - 10 - 150 * eio(seg(u, .45, 2.6)), t, .72 * (u < 2.2 ? 1 : 1 - (u - 2.2) / .4), 0); }
  function ghost(c, id, x, y, t, a, wave) { c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(240,248,255,.9)'; c.beginPath(); c.moveTo(x - R, y - R); for (let s = 0; s <= 6; s++) { const xx = x - R + s * R / 3; c.lineTo(xx, y + R * .2 + (s % 2 ? 9 : 0) + 3 * sin(t * 8 + s)); } c.lineTo(x + R, y - R); c.closePath(); c.fill();
    FUF.ball(c, { id, x, y: y + R * .3, r: R, t, shadow: 0, look: [0, -.2], lid: .5, brow: 'flat', mouth: wave ? 'smileT' : 'flatP', pale: .75, sx: 1 + .03 * sin(t * 3), sy: 1 - .03 * sin(t * 3), rot: .08 * sin(t * 2) });
    if (wave) FUF.glove(c, x + .9 * R, y, x + 1.7 * R, y - 1.1 * R + 3 * sin(t * 9), 9, -.3 + .5 * sin(t * 9), 'open', { sleeve: '#F0F6FF' });
    c.strokeStyle = '#FFE14A'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y - 2 * R - 2, 11, 3.5, 0, 0, TAU); c.stroke(); c.restore(); }
  // ---------------- the traps
  const L0 = k => A.lw(k);
  function spikesZone(c, z, d, k, h = 1) { c.save(); c.fillStyle = '#4A4552'; c.fillRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0);
    const cols = Math.max(2, Math.round((z.x1 - z.x0) / 15)), rows = Math.max(2, Math.round((z.y1 - z.y0) / 13));
    if (h > .02) for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const x = z.x0 + (q + .5 + (r % 2) * .3) * (z.x1 - z.x0) / cols, y = z.y0 + (r + .8) * (z.y1 - z.y0) / rows, hh = 15 * h;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + 2, y, 5.5, 2.2, 0, 0, TAU); c.fill();
      const g = c.createLinearGradient(x - 5, 0, x + 5, 0); g.addColorStop(0, '#F4F6FA'); g.addColorStop(.5, '#B8BECB'); g.addColorStop(1, '#6E7484'); c.fillStyle = g;
      c.beginPath(); c.moveTo(x - 5.5, y); c.lineTo(x, y - hh); c.lineTo(x + 5.5, y); c.closePath(); c.fill(); c.lineWidth = L0(k) * .8; c.strokeStyle = INK; c.stroke(); }
    else for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const x = z.x0 + (q + .5 + (r % 2) * .3) * (z.x1 - z.x0) / cols, y = z.y0 + (r + .8) * (z.y1 - z.y0) / rows; c.fillStyle = '#1E1A26'; c.beginPath(); c.ellipse(x, y - 2, 4, 2, 0, 0, TAU); c.fill(); }
    // hazard stripes on both entry edges
    const stripe = (x0, y0, w, hh) => { c.save(); c.beginPath(); c.rect(x0, y0, w, hh); c.clip(); c.fillStyle = '#FFD21E'; c.fillRect(x0, y0, w, hh); c.fillStyle = '#1A1428'; for (let s = -100; s < 200; s += 12) { c.beginPath(); c.moveTo(x0 + s, y0 - 10); c.lineTo(x0 + s + 6, y0 - 10); c.lineTo(x0 + s + 106, y0 + 100); c.lineTo(x0 + s + 100, y0 + 100); c.closePath(); c.fill(); } c.restore(); };
    if (d[0]) { stripe(z.x0 - 5, z.y0, 6, z.y1 - z.y0); stripe(z.x1 - 1, z.y0, 6, z.y1 - z.y0); } else { stripe(z.x0, z.y0 - 5, z.x1 - z.x0, 6); stripe(z.x0, z.y1 - 1, z.x1 - z.x0, 6); }
    c.restore(); }
  function traps(c, t, k) {
    A.spikes(c, k, t);                                                    // Nigeria's dead end (static)
    const PI2 = M.trapOf('pistons'); spikesZone(c, PI2.zone, PI2.dir, k, M.pistonH(PI2, t));
    const RK = M.trapOf('rock'), rs = M.trapState('rock', t); spikesZone(c, RK.zone, RK.dir, k, 1);
    const VO = M.trapOf('volley'), vs = M.trapState('volley', t), z = VO.zone;
    c.save(); c.fillStyle = '#6A5E50'; c.fillRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0); c.strokeStyle = 'rgba(30,20,10,.5)'; c.lineWidth = 1.5;
    for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(z.x0 + q * (z.x1 - z.x0) / 4, z.y0); c.lineTo(z.x0 + q * (z.x1 - z.x0) / 4, z.y1); c.stroke(); }
    const pressed = vs.trig != null; c.fillStyle = pressed ? '#8E2A1E' : '#B8A27A'; c.beginPath(); c.roundRect(z.x0 + 10, z.y0 + 18, z.x1 - z.x0 - 20, z.y1 - z.y0 - 36, 6); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.restore(); }
  function trapsOver(c, t, k) {
    // the rock: a shadow grows from the arming, it falls (0.25 s), dust; then it lies cracked over the spikes
    const RK = M.trapOf('rock'), rs = M.trapState('rock', t), z = RK.zone, cx = (z.x0 + z.x1) / 2, cy = (z.y0 + z.y1) / 2;
    if (rs.trig != null) { const fall = rs.fire != null ? seg(t, rs.fire - .25, rs.fire) : 0, pre = seg(t, rs.trig, rs.trig + RK.delay - .25);
      if (fall < 1 && t < rs.trig + RK.delay) { c.save(); c.fillStyle = `rgba(0,0,0,${.15 + .35 * pre})`; c.beginPath(); c.ellipse(cx, cy + 6, 20 + 22 * pre, 9 + 9 * pre, 0, 0, TAU); c.fill();
        const y = cy - 260 * (1 - eio(cl((t - (rs.trig + RK.delay - .45)) / .45))); if (t > rs.trig + RK.delay - .45) rockShape(c, cx, y, 42, t, 0); c.restore(); }
      if (rs.fire != null) { rockShape(c, cx, cy, 42, t, 1); const u = t - rs.fire; if (u < 1.2) { c.save(); c.globalAlpha = 1 - u / 1.2; for (let p = 0; p < 10; p++) { const an = p * TAU / 10, rr = 30 + 60 * u; c.fillStyle = p % 2 ? '#D9C9A6' : '#BFAE8A'; c.beginPath(); c.arc(cx + cos(an) * rr, cy + sin(an) * rr * .5, 10 + 10 * u, 0, TAU); c.fill(); } c.restore(); } } }
    // the volley: darts across the corridor for dur
    const VO = M.trapOf('volley'), vs = M.trapState('volley', t); if (vs.fire != null && t < vs.fire + VO.dur + .2) { const zz = VO.zone, u = t - vs.fire; c.save(); c.strokeStyle = '#2A2A34'; c.lineWidth = 3;
      for (let q = 0; q < 7; q++) { const y = zz.y0 + 8 + q * (zz.y1 - zz.y0 - 16) / 6, s = ((u * 6 + q * .37) % 1), x = q % 2 ? lerp(zz.x0 - 20, zz.x1 + 20, s) : lerp(zz.x1 + 20, zz.x0 - 20, s);
        c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.stroke(); c.fillStyle = '#E8ECF2'; c.beginPath(); c.moveTo(x + (q % 2 ? 9 : -9), y); c.lineTo(x + (q % 2 ? 3 : -3), y - 3); c.lineTo(x + (q % 2 ? 3 : -3), y + 3); c.fill(); } c.restore(); } }
  function rockShape(c, x, y, s, t, landed) { c.save(); c.translate(x, y); c.beginPath(); const P = [[-1, -.2], [-.7, -.75], [.1, -.9], [.8, -.55], [1, .1], [.6, .62], [-.3, .7], [-.9, .4]]; P.forEach(([a, b], q) => q ? c.lineTo(a * s, b * s * (landed ? .7 : 1)) : c.moveTo(a * s, b * s * (landed ? .7 : 1))); c.closePath();
    const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#B8B2A6'); g.addColorStop(.6, '#7E776C'); g.addColorStop(1, '#4E4840'); c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    if (landed) { c.lineWidth = 2; c.beginPath(); c.moveTo(-.2 * s, -.6 * s); c.lineTo(0, -.1 * s); c.lineTo(-.3 * s, .3 * s); c.moveTo(0, -.1 * s); c.lineTo(.4 * s, .1 * s); c.stroke(); } c.restore(); }
  // ---------------- junk + raft (Sweden)
  function junkAndRaft(c, t) { M.JUNK.forEach((J, q) => { const tk = M.SIM.junk[q]; if (tk != null && t >= tk) return; c.save(); c.translate(J.x, J.y); c.lineWidth = 2; c.strokeStyle = INK;
      if (J.kind === 'board') { c.rotate(.4); c.fillStyle = '#C98A4B'; c.fillRect(-18, -5, 36, 10); c.strokeRect(-18, -5, 36, 10); } else if (J.kind === 'box') { c.fillStyle = '#D9B27A'; c.fillRect(-11, -9, 22, 18); c.strokeRect(-11, -9, 22, 18); c.beginPath(); c.moveTo(-11, -2); c.lineTo(11, -2); c.stroke(); }
      else { c.fillStyle = '#A86E3A'; c.beginPath(); c.ellipse(0, 0, 10, 13, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-10, -4); c.lineTo(10, -4); c.moveTo(-10, 4); c.lineTo(10, 4); c.stroke(); } c.restore(); });
    if (E.build && t >= E.build) { const rf = M.SIM.raft, x = rf.t ? rf.x : M.ball('SE', E.build).x, y = rf.t ? rf.y : M.ball('SE', E.build).y, u = seg(t, E.build, E.raft || E.build + 1.6), bob = 2 * sin(t * 2.2);
      c.save(); c.translate(x - 6, y + 8 + bob); for (let q = 0; q < 5; q++) { const appear = seg(u, q * .18, q * .18 + .2); if (appear <= 0) continue; c.save(); c.globalAlpha = appear; c.translate(0, (1 - appear) * -30);
        c.fillStyle = ['#C98A4B', '#B57A40', '#D9A066', '#A86E3A', '#C98A4B'][q]; c.fillRect(-56, -16 + q * 7, 112, 7); c.lineWidth = 1.5; c.strokeStyle = INK; c.strokeRect(-56, -16 + q * 7, 112, 7); c.restore(); }
      if (u >= 1) { c.strokeStyle = '#6E4A22'; c.lineWidth = 3; c.beginPath(); c.moveTo(-40, -18); c.lineTo(-40, 20); c.moveTo(40, -18); c.lineTo(40, 20); c.stroke(); c.fillStyle = '#E8D9AE'; c.beginPath(); c.moveTo(48, -70); c.lineTo(48, -18); c.lineTo(80, -30); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(48, -72); c.lineTo(48, -10); c.stroke(); }
      c.restore(); } }
  // ---------------- effects: hits (USA bigger), blocks (Italy), stabs, bolas in flight, the jump-grab, picks (Brazil's catch), tosses
  function fx(c, t) {
    for (const e of EV) { const u = t - e.t; if (u < -.4 || u > 1.2) continue;
      if (e.type === 'hit' && u >= 0) { const big = e.power > 400, q = seg(u, 0, big ? .55 : .4); if (q >= 1 && u > .7) continue; c.save(); c.globalAlpha = 1 - q;
        c.strokeStyle = big ? '#FFB020' : '#FFFFFF'; c.lineWidth = big ? 6 : 4; c.beginPath(); c.ellipse(e.x, e.y - 14, (14 + (big ? 70 : 45) * q), (6 + (big ? 30 : 20) * q), 0, 0, TAU); c.stroke();
        c.fillStyle = big ? '#FFE14A' : '#FFFFFF'; CLIB.U.starN(c, e.x - e.ux * 8, e.y - 18, (big ? 26 : 18) * (1 - q * .5), 8, .45, u * 4); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
        if (big) { c.strokeStyle = '#FF7A00'; c.lineWidth = 3; for (let p = 0; p < 7; p++) { const an = Math.atan2(e.uy, e.ux) + (p - 3) * .28, r0 = 20 + 40 * q, r1 = r0 + 26; c.beginPath(); c.moveTo(e.x + cos(an) * r0, e.y - 14 + sin(an) * r0 * .6); c.lineTo(e.x + cos(an) * r1, e.y - 14 + sin(an) * r1 * .6); c.stroke(); } }
        c.restore(); }
      if (e.type === 'block' && u >= 0 && u < .8) { const q = seg(u, 0, .6), b = M.ball(e.who, e.t); c.save(); c.globalAlpha = 1 - q; c.fillStyle = '#FFFFFF'; CLIB.U.starN(c, b.x - e.ux * 18, b.y - 20, 22 + 20 * q, 10, .4, u * 3); c.fill(); c.strokeStyle = '#F5C542'; c.lineWidth = 3; c.stroke();
        c.strokeStyle = '#FFE14A'; c.lineWidth = 3; for (let p = 0; p < 8; p++) { const an = p * TAU / 8, r0 = 26 + 30 * q; c.beginPath(); c.moveTo(b.x - e.ux * 18 + cos(an) * r0, b.y - 20 + sin(an) * r0); c.lineTo(b.x - e.ux * 18 + cos(an) * (r0 + 12), b.y - 20 + sin(an) * (r0 + 12)); c.stroke(); } c.restore(); }
      if (e.type === 'stab' && u >= 0 && u < .5) { const q = seg(u, 0, .4); c.save(); c.globalAlpha = 1 - q; c.strokeStyle = '#E8F4FF'; c.lineWidth = 3; for (let p = -1; p <= 1; p++) { c.beginPath(); c.moveTo(e.x - e.ux * 30, e.y - 18 + p * 6); c.lineTo(e.x + e.ux * (10 + 40 * q), e.y - 18 + p * 6 + e.uy * 20); c.stroke(); }
        c.fillStyle = '#FFFFFF'; CLIB.U.starN(c, e.x, e.y - 18, 12 * (1 - q * .4), 6, .4, u * 5); c.fill(); c.restore(); }
      if (e.type === 'bolas' && u >= 0 && u < .36) { const s = M.ball(e.who, e.t), v = M.ball(e.on, e.t + .35), q = u / .35, x = lerp(s.x, v.x, q), y = lerp(s.y, v.y, q) - 30 - 40 * sin(PI * q);
        c.save(); for (let p = 0; p < 3; p++) { const an = u * 26 + p * TAU / 3, px = x + cos(an) * 16, py = y + sin(an) * 7; c.strokeStyle = '#C8A46A'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(px, py); c.stroke(); c.fillStyle = '#8A5A2E'; c.beginPath(); c.arc(px, py, 5, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); }
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(lerp(s.x, v.x, Math.max(0, q - .3)), lerp(s.y, v.y, Math.max(0, q - .3)) - 30 - 40 * sin(PI * Math.max(0, q - .3))); c.lineTo(x, y); c.stroke(); c.restore(); }
      if (e.type === 'pick' && u >= 0 && u < .8) { const kk = M.ball(e.who, e.t), q = seg(u, 0, .8), hex = M.COLORS[e.key]; c.save(); c.globalAlpha = (1 - q) * (e.who === 'JP' && E.jpCloak && e.t > E.jpCloak ? .35 : 1);
        for (let p = 0; p < 10; p++) { const an = p * TAU / 10, rr = 12 + 42 * q; c.fillStyle = p % 2 ? '#FFFFFF' : hex; CLIB.U.starN(c, kk.x + cos(an) * rr, kk.y - 36 + sin(an) * rr * .7, 5 * (1 - q * .6), 4, .4); c.fill(); }
        if (e.rolling && e.who === 'BR') { c.strokeStyle = '#FFDF00'; c.lineWidth = 4; c.beginPath(); c.arc(kk.x, kk.y - 20, 26 + 20 * q, -2.6, -.5); c.stroke(); } c.restore(); }
      if (e.type === 'toss' && u >= 0 && u < .6) { const b = M.ball(e.who, e.t), q = seg(u, 0, .6); c.save(); c.globalAlpha = 1 - q; c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.setLineDash([6, 6]); const v = M.ball(e.to, e.t + .5); c.beginPath(); c.moveTo(b.x, b.y - 30); c.quadraticCurveTo((b.x + v.x) / 2, Math.min(b.y, v.y) - 80, v.x, v.y - 30); c.stroke(); c.restore(); } } }
  // ---------------- Egypt's footprints (ahead of him: to the key, then to his door) and Nigeria's speed trail
  function footprints(c, t) {
    if (!E.egDoor || t > E.egDoor + .3 || t < 6) return; const pts = []; let px = null, py = null, acc = 0, side = 1;
    for (let u = 0; u <= 7 && t + u < E.egDoor + .2; u += .04) { const b = M.ball('EG', t + u); if (px == null) { px = b.x; py = b.y; continue; } const d = hyp(b.x - px, b.y - py); acc += d;
      if (acc > 24) { acc = 0; const ux = (b.x - px) / (d || 1), uy = (b.y - py) / (d || 1); side = -side; pts.push({ x: b.x - uy * 6 * side, y: b.y + ux * 6 * side, a: Math.atan2(uy, ux), u }); } px = b.x; py = b.y; }
    for (const p of pts) { if (p.u < .35) continue; const a = cl(1 - p.u / 7) * (.55 + .45 * sin(t * 4 - p.u * 3)); c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.a);
      const g = c.createRadialGradient(0, 0, 1, 0, 0, 12); g.addColorStop(0, 'rgba(255,225,120,.9)'); g.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = g; c.fillRect(-12, -12, 24, 24);
      c.fillStyle = '#FFE58A'; c.beginPath(); c.ellipse(0, 0, 6, 3.4, 0, 0, TAU); c.fill(); for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(6.5, (q - 1) * 2.4, 1.3, 0, TAU); c.fill(); } c.restore(); } }
  function trail(c, t) { const b = M.ball('NG', t); if (b.mode !== 'run' || hyp(b.vx, b.vy) < 110) return;
    c.save(); c.lineCap = 'round'; for (let q = 0; q < 14; q++) { const p0 = M.ball('NG', t - q * .03), p1 = M.ball('NG', t - (q + 1) * .03), a = (1 - q / 14) * .55;
      c.strokeStyle = `rgba(0,150,80,${a})`; c.lineWidth = 2 * R * (1 - q / 16); c.beginPath(); c.moveTo(p0.x, p0.y - R + 5); c.lineTo(p1.x, p1.y - R + 5); c.stroke();
      c.strokeStyle = `rgba(255,255,255,${a * .8})`; c.lineWidth = R * .5 * (1 - q / 16); c.stroke(); }
    for (const [dt, a] of [[.09, .28], [.18, .16]]) { const p = M.ball('NG', t - dt); c.globalAlpha = a; c.fillStyle = '#008751'; c.beginPath(); c.arc(p.x, p.y + 5 - R, R, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.rect(p.x - R / 3, p.y + 5 - 2 * R, 2 * R / 3, 2 * R); c.fill(); }
    c.restore(); }
  function exitFlag(c, id, t) { const ot = M.SIM.outT[id]; if (ot == null || t < ot) return; const ex = M.evs('exit', id)[0], dr = ex && M.doorOf(ex.door); if (!dr) return;
    const pop = eio(seg(t, ot, ot + .35)), x = dr.outside[0] + (dr.side === 'N' || dr.side === 'S' ? 52 : 0), y = dr.outside[1] + (dr.side === 'W' || dr.side === 'E' ? 30 : dr.side === 'N' ? 10 : -6), h = 62 * pop;
    c.save(); c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#E8E2D2'; c.stroke();
    if (pop > .6) { const w = 40, fh = 26; c.save(); c.translate(x + 1, y - h); c.transform(1, .06 * sin(t * 4), 0, 1, 0, 0); FUA.FLAG[id](c, 0, 0, w, fh, {}); c.lineWidth = 1.6; c.strokeStyle = INK; c.strokeRect(0, 0, w, fh); c.restore(); }
    c.fillStyle = '#FFE14A'; c.beginPath(); c.arc(x, y - h - 2, 3, 0, TAU); c.fill(); c.restore(); }
  // ---------------- the flood 4:00–4:30 (staged, comic; nobody dies here): the water closes over the maze; on it Sweden's raft with Brazil and Argentina,
  // Italy afloat on his shield, Canada skating rings, Russia paddling, the ghosts of Nigeria and India waving from above
  const FL0 = 240, FL1 = 270;
  const FLOAT = { SE: [0, 0], BR: [-34, -6], AR: [34, -6] };   // on the raft, raft-local
  function flood(c, t, k) {
    const u = t - FL0, rf = M.SIM.raft, rx0 = rf.t ? rf.x : 0, ry0 = rf.t ? rf.y : 0;
    const raft = { x: rx0 - 26 * u, y: ry0 - 14 * u + 6 * sin(u * 1.3) };            // drifts north-west
    const IT0 = M.ball('IT', FL0 - .1), CA0 = M.ball('CA', FL0 - .1), RU0 = M.ball('RU', FL0 - .1);
    const it = { x: IT0.x + 18 * u, y: IT0.y + 10 * sin(u * .9) }, ca = { x: raft.x + 210 * cos(u * 1.4), y: raft.y + 60 + 110 * sin(u * 1.4) }, ru = { x: RU0.x - 8 * u + 10 * sin(u * 3), y: RU0.y - 4 * u };
    const ng = { x: raft.x - 150 + 14 * sin(t), y: raft.y - 120 + 8 * sin(t * 1.3) }, ind = { x: raft.x + 160 + 14 * sin(t + 1), y: raft.y - 130 + 8 * sin(t * 1.1) };
    // shots: the water closes (wide ≤ 3 s) → the raft → Italy → Canada → Russia → the ghosts → all of them (≤ 3 s) → the iris
    const FS = [[0, 2.8, () => ({ x: raft.x, y: raft.y - 20, z: 1.9 })], [2.8, 9, () => ({ x: raft.x, y: raft.y - 24, z: 3.6 })], [9, 13, () => ({ x: it.x, y: it.y - 30, z: 3.8 })], [13, 17, () => ({ x: ca.x, y: ca.y - 30, z: 3.5 })],
      [17, 20.5, () => ({ x: ru.x, y: ru.y - 26, z: 3.8 })], [20.5, 24.5, () => ({ x: (ng.x + ind.x) / 2, y: ng.y - 10, z: 3.2 })], [24.5, 27.2, () => ({ x: raft.x, y: raft.y - 50, z: 2.6 })], [27.2, 31, () => ({ x: raft.x, y: raft.y - 30, z: 3.4 })]];
    const fi = FS.findIndex(q => u >= q[0] && u < q[1]), F0 = FS[Math.max(0, fi)]; let camf = F0[2]();
    if (fi > 0 && u < F0[0] + .45) { const P = FS[fi - 1][2](), w = eio(seg(u, F0[0], F0[0] + .45)); camf = { x: lerp(P.x, camf.x, w), y: lerp(P.y, camf.y, w), z: Math.exp(lerp(Math.log(P.z), Math.log(camf.z), w)) }; }
    const cam = window.CAM_FIX || clampCam(camf), z = cam.z, s = k * z;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#2F9FE8'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(s, 0, 0, s, k * 960 - cam.x * s, k * 540 - cam.y * s);
    const V = { x0: cam.x - 960 / z, x1: cam.x + 960 / z, y0: cam.y - 540 / z, y1: cam.y + 540 / z };
    A.floor(c, V, z, t); A.water(c, V, z, t);
    // the whole maze under water: a deepening sheet with moving ripples
    const deep = eio(seg(u, 0, 3)); c.save(); c.fillStyle = `rgba(36,150,226,${.82 * deep})`; c.fillRect(V.x0 - 50, V.y0 - 50, V.x1 - V.x0 + 100, V.y1 - V.y0 + 100);
    c.strokeStyle = `rgba(255,255,255,${.35 * deep})`; c.lineWidth = 3; for (let i = 0; i < 40; i++) { const h = (i * 97) % 1000 / 1000, x = V.x0 + ((h * 3000 + 40 * u) % (V.x1 - V.x0 + 200)) - 100, y = V.y0 + ((i * 53) % 100) / 100 * (V.y1 - V.y0);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 6, x + 28, y); c.quadraticCurveTo(x + 42, y + 6, x + 56, y); c.stroke(); } c.restore();
    // hedge tops as green islands
    const b0 = Math.max(0, M.fineRowOf(V.y0) - 1), b1 = Math.min(M.FH - 1, M.fineRowOf(V.y1 + A.H + 90) + 1), a0 = Math.max(0, M.fineColOf(V.x0) - 1), a1 = Math.min(M.FW - 1, M.fineColOf(V.x1) + 1);
    for (let b = b0; b <= b1; b++) A.hedgeRow(c, b, a0, a1, z, t);
    c.save(); c.fillStyle = `rgba(36,150,226,${.45 * deep})`; c.fillRect(V.x0 - 50, V.y0 - 50, V.x1 - V.x0 + 100, V.y1 - V.y0 + 100); c.restore();   // the hedges half under
    const ring = (x, y, rr) => { for (let q = 0; q < 2; q++) { const w = (t * 1.4 + q / 2) % 1; c.strokeStyle = `rgba(255,255,255,${.7 * (1 - w)})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y + 4, rr * (1 + .8 * w), rr * (.35 + .25 * w), 0, 0, TAU); c.stroke(); } };
    const fb = (id, x, y, o = {}) => { const i = IX[id], fit = CLIB.outfit(id, t, 'heroes'), L = speakNow(id, t), bob = 3 * sin(t * 2.4 + i);
      FUF.ball(c, { id, x, y: y + bob, r: R, t, shadow: 0, air: o.air || 0, look: o.look || [sin(t + i) * .6, .1], lid: blink(i, t), brow: o.brow || 'up', happy: o.happy ?? .6, wide: o.wide || 0, pool: L ? undefined : [(P => P[(Math.floor(t / 3.5) + i) % P.length])(o.pool || ['smileT', 'smugP', 'chewT'])],
        mouth: L ? OPEN[i % OPEN.length] : (P => P[(Math.floor(t / 3.5) + i) % P.length])(o.pool || ['smileT', 'smugP', 'chewT']) /* 16.12: silent mouth changes every 3.5 s (stop-list p.7: SE/AR held one > 8 s) */, mouthK: L ? .55 + .45 * abs(sin((t - L.start) * 16 + i)) : 1, sx: 1, sy: 1, rot: o.rot || .06 * sin(t * 1.7 + i), under: fit.under || [], inside: fit.inside || [], props: [...(fit.props || []), ...(o.props || [])], over: fit.over || [] });
      if (window.MZ_FACES) { const Tm = c.getTransform(); window.MZ_FACES.push({ id, x: Tm.a * x + Tm.e, y: Tm.d * (y + bob - R) + Tm.f, r: R * Tm.a, talk: !!L }); } };
    // Italy on his shield (a red boat), paddling with his hand
    ring(it.x, it.y, R * 1.3); c.save(); c.translate(it.x, it.y + 6); c.scale(1, .4); c.fillStyle = '#B3202C'; c.beginPath(); c.arc(0, 0, R * 1.35, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = '#F5C542'; c.stroke(); c.restore();
    fb('IT', it.x, it.y - 4, { brow: 'sly', pool: ['smugP', 'puffP'], props: [(c3, r) => FUF.glove(c3, .9 * r, .3 * r, 1.25 * r, (.75 + .2 * sin(t * 6)) * r, .28 * r, .3 * sin(t * 6), 'open', { sleeve: '#C8102E' })] });
    // Russia paddles (no keys, sad), little splashes
    ring(ru.x, ru.y, R); fb('RU', ru.x, ru.y + 6, { brow: 'worried', happy: 0, pool: ['wavyP', 'hmP'], look: [0, -.6], rot: .12 * sin(t * 5) });
    for (let q = 0; q < 3; q++) { const w = (t * 2 + q / 3) % 1; c.fillStyle = `rgba(230,246,255,${.9 * (1 - w)})`; c.beginPath(); c.arc(ru.x + (q - 1) * 18, ru.y - 6 - 20 * w * (1 - w) * 4, 3, 0, TAU); c.fill(); }
    // the raft: Sweden steers, Brazil and Argentina aboard (they share it, no fight)
    c.save(); c.translate(raft.x, raft.y + 10); ring(0, -6, R * 2); for (let q = 0; q < 5; q++) { c.fillStyle = ['#C98A4B', '#B57A40', '#D9A066', '#A86E3A', '#C98A4B'][q]; c.fillRect(-60, -16 + q * 7, 120, 7); c.lineWidth = 1.5; c.strokeStyle = INK; c.strokeRect(-60, -16 + q * 7, 120, 7); }
    c.fillStyle = '#E8D9AE'; c.beginPath(); c.moveTo(52, -78); c.lineTo(52, -18); c.lineTo(88, -32); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(52, -80); c.lineTo(52, -10); c.stroke(); c.restore();
    for (const [id, [dx, dy]] of Object.entries(FLOAT)) fb(id, raft.x + dx, raft.y + dy, id === 'SE' ? { brow: 'up', pool: ['smugP', 'smileT'] } : { brow: 'up', happy: 1, pool: ['smileT', 'chewT'], air: id === 'BR' ? 6 * abs(sin(t * 4)) : 0 });
    // Canada skates rings round the raft, a white wake
    c.save(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let q = 0; q <= 12; q++) { const uu = u - q * .05, x = raft.x + 210 * cos(uu * 1.4), y = raft.y + 60 + 110 * sin(uu * 1.4); q ? c.lineTo(x, y + 6) : c.moveTo(x, y + 6); } c.stroke(); c.restore();
    fb('CA', ca.x, ca.y, { brow: 'up', happy: .8, pool: ['smileT', 'smugP'], rot: -.2 * cos(u * 1.4), look: [-sin(u * 1.4), cos(u * 1.4) * .6] });
    // the two ghosts wave from above
    ghost(c, 'NG', ng.x, ng.y, t, .8, 1); ghost(c, 'IN', ind.x, ind.y, t, .8, 1);
    c.setTransform(k, 0, 0, k, 0, 0);
    const vg = c.createRadialGradient(960, 540, 420, 960, 540, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,20,40,.38)'); c.fillStyle = vg; c.fillRect(0, 0, 1920, 1080);
    // to the arena: a gold iris closes at the end
    const ir = seg(t, FL1 - .7, FL1); if (ir > 0) { c.save(); c.fillStyle = '#2A1E14'; c.beginPath(); c.rect(0, 0, 1920, 1080); c.arc(960, 540, 1150 * (1 - eio(ir)), 0, TAU, true); c.fill(); c.restore(); }
    return cam; }
  const speakNow = (id, t) => speech().find(L => L.who === id && t >= L.start - .03 && t <= L.end + .03);
  // ---------------- the whole frame
  function draw(c, t, k = 1) {
    if (t >= FL0) { LASTCAM = flood(c, t, k); return; }
    const cam = camAt(t), z = cam.z, s = k * z;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#2F9FE8'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(s, 0, 0, s, k * 960 - cam.x * s, k * 540 - cam.y * s);
    const V = { x0: cam.x - 960 / z, x1: cam.x + 960 / z, y0: cam.y - 540 / z, y1: cam.y + 540 / z };
    A.floor(c, V, z, t); traps(c, t, z); A.water(c, V, z, t);
    footprints(c, t); trail(c, t); artifactsFloor(c, t); junkAndRaft(c, t);
    const L = [];
    const b0 = Math.max(0, M.fineRowOf(V.y0) - 1), b1 = Math.min(M.FH - 1, M.fineRowOf(V.y1 + A.H + 90) + 1), a0 = Math.max(0, M.fineColOf(V.x0) - 1), a1 = Math.min(M.FW - 1, M.fineColOf(V.x1) + 1);
    for (let b = b0; b <= b1; b++) L.push({ y: M.tileY(b) + M.tileH(b), f: () => A.hedgeRow(c, b, a0, a1, z, t) });
    for (const dr of M.DOORS) L.push({ y: dr.side === 'N' ? M.Y0 + M.WT + .5 : dr.side === 'S' ? M.Y1 + .5 : M.cy(dr.j) + M.CW / 2 + 4.5, f: () => A.door(c, dr, M.doorOpen(dr.col, t), z, t) });
    for (const id of M.IDS) { const b = M.ball(id, t); L.push({ y: b.y + 1, f: () => ball(c, id, t, k, z) }); L.push({ y: 1e5, f: () => exitFlag(c, id, t) }); }
    for (const col of M.CORDER) { const q = M.key(col, t); if (q.used || q.holder) continue; const q2 = M.key(col, t + .03), rolling = hyp(q2.x - q.x, q2.y - q.y) > .6;
      L.push({ y: q.y + .5, f: () => A.key(c, q.x, q.y, q.hex, { s: 21, k: z, t, z: q.z, beam: q.z > 0 ? 0 : 1, spin: rolling ? null : t * 1.6 + M.CORDER.indexOf(col), roll: rolling ? q.rot : 0, lift: rolling ? 8 : undefined }) }); }
    L.sort((p, q) => p.y - q.y); for (const it of L) it.f();
    trapsOver(c, t, z); fx(c, t); artifactIcons(c, t);
    c.setTransform(k, 0, 0, k, 0, 0);
    const vg = c.createRadialGradient(960, 540, 420, 960, 540, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,20,40,.38)'); c.fillStyle = vg; c.fillRect(0, 0, 1920, 1080);
    c.save(); c.globalCompositeOperation = 'soft-light'; const sl = c.createLinearGradient(0, 0, 1920, 1080); sl.addColorStop(0, 'rgba(255,214,140,.55)'); sl.addColorStop(.55, 'rgba(255,200,130,.18)'); sl.addColorStop(1, 'rgba(40,70,140,.35)'); c.fillStyle = sl; c.fillRect(0, 0, 1920, 1080); c.restore();
    const lg = c.createRadialGradient(160, 60, 40, 160, 60, 1300); lg.addColorStop(0, 'rgba(255,236,180,.22)'); lg.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = lg; c.fillRect(0, 0, 1920, 1080);
    if (!window.NO_OVERLAY) { counter(c, t); minimap(c, t, cam); titles(c, t); }
  }
  // ---------------- UI (as the probe): KEYS LEFT + 8 key icons, the minimap, the titles
  function txt(c, s, x, y, o = {}) { c.save(); c.font = `900 ${o.size || 40}px "Arial Black"`; c.textAlign = o.align || 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = (o.size || 40) * .2; c.strokeStyle = o.ink || INK; c.strokeText(s, x, y); c.fillStyle = o.fill || '#FFFFFF'; c.fillText(s, x, y); c.restore(); }
  function counter(c, t) {
    const a = seg(t, 2.9, 3.3); if (a <= 0) return; const left = M.keysLeft(t), last = EV.filter(e => e.type === 'key used' && e.t <= t).pop(), pop = last ? 1 + .25 * Math.exp(-6 * (t - last.t)) * (t - last.t < 1 ? 1 : 0) : 1;
    c.save(); c.globalAlpha = a; c.translate(96, 54); c.fillStyle = 'rgba(16,22,40,.72)'; c.beginPath(); c.roundRect(0, 0, 470, 132, 18); c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
    c.save(); c.translate(24, 36); c.scale(pop, pop); txt(c, 'KEYS LEFT:', 0, 0, { size: 34 }); txt(c, String(left), 268, 0, { size: 40, fill: '#FFE14A' }); c.restore();
    M.CORDER.forEach((col, q) => { const used = M.key(col, t).used, x = 40 + q * 56, y = 96; if (used) c.globalAlpha = a * .45;
      A.key(c, x, y + 12, used ? '#8A8F9C' : M.COLORS[col], { s: 23, k: 1.3, t, lift: 12, shadow: false, glow: !used, sparkle: false, roll: -.5 });
      if (used) { c.globalAlpha = a; c.lineWidth = 4; c.strokeStyle = '#E2252B'; c.beginPath(); c.moveTo(x - 12, y - 10); c.lineTo(x + 12, y + 10); c.moveTo(x + 12, y - 10); c.lineTo(x - 12, y + 10); c.stroke(); }
      c.globalAlpha = a; });
    c.restore(); }
  let MM = null;
  function minimap(c, t, cam) {
    const a = cl((cam.z - 1.6) / .8); if (a <= 0) return;
    const W = 330, Hh = Math.round(W * (M.Y1 - M.Y0) / (M.X1 - M.X0)), X = 1920 - 96 - W, Y = 1080 - 54 - Hh, sc = W / (M.X1 - M.X0), wx = x => X + (x - M.X0) * sc, wy = y => Y + (y - M.Y0) * sc;
    if (!MM) { MM = document.createElement('canvas'); MM.width = W * 2; MM.height = Hh * 2; const m = MM.getContext('2d'); m.scale(2 * sc, 2 * sc); m.translate(-M.X0, -M.Y0);
      m.fillStyle = '#E8D9AE'; m.fillRect(M.X0, M.Y0, M.X1 - M.X0, M.Y1 - M.Y0); m.fillStyle = '#2E8B3C';
      for (let b = 0; b < M.FH; b++) for (let q = 0; q < M.FW; q++) if (M.hedge(q, b)) m.fillRect(M.tileX(q) - .5, M.tileY(b) - .5, M.tileW(q) + 1, M.tileH(b) + 1); }
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(16,22,40,.75)'; c.beginPath(); c.roundRect(X - 10, Y - 10, W + 20, Hh + 20, 14); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
    c.drawImage(MM, X, Y, W, Hh);
    c.fillStyle = 'rgba(47,159,232,.9)'; for (const B of M.allBands(t)) { const x0 = Math.max(B.x0, M.X0), y0 = Math.max(B.y0, M.Y0), x1 = Math.min(B.x1, M.X1), y1 = Math.min(B.y1, M.Y1); c.fillRect(wx(x0), wy(y0), (x1 - x0) * sc, (y1 - y0) * sc); }
    for (const dr of M.DOORS) { c.fillStyle = dr.hex; c.beginPath(); c.arc(wx(dr.gate[0]), wy(dr.gate[1]), 5.5, 0, TAU); c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
    for (const col of M.CORDER) { const q = M.key(col, t); if (q.used || q.holder) continue; const pu = .7 + .3 * sin(t * 6); c.fillStyle = CLIB.U.hexA(q.hex, .45 * pu); c.beginPath(); c.arc(wx(q.x), wy(q.y), 8, 0, TAU); c.fill(); c.fillStyle = q.hex; c.beginPath(); c.arc(wx(q.x), wy(q.y), 3.8, 0, TAU); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 1.2; c.stroke(); }
    for (const id of M.IDS) { const b = M.ball(id, t); if (b.mode === 'out' || b.mode === 'dead') continue; if (id === 'JP' && jpAlpha(t) < .5) continue; const x = wx(b.x), y = wy(b.y), r = 7;
      c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); const fw = 2 * r * Math.max(1, (FUA.ASP[id] || 1.5) * .82); FUA.FLAG[id](c, x - fw / 2, y - r, fw, 2 * r, { ball: true }); c.restore();
      c.lineWidth = b.keys.length ? 3 : 1.6; c.strokeStyle = b.keys.length ? M.COLORS[b.keys[0]] : INK; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
    const vx0 = wx(cam.x - 960 / cam.z), vy0 = wy(cam.y - 540 / cam.z); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.setLineDash([6, 4]); c.strokeRect(vx0, vy0, 1920 / cam.z * sc, 1080 / cam.z * sc); c.setLineDash([]);
    c.restore(); }
  const TITLES = [{ a: .15, b: 3.0, y: 112, parts: [['16 COUNTRIES. 8 DOORS. ', '#FFFFFF'], ['1 CHAMPION.', '#FFE14A']] }, { a: 9.4, b: 12.0, y: 112, parts: [['PICK YOUR HERO!', '#FFE14A']] }];
  function titles(c, t) { window.MZ_TEXT = []; for (const T2 of TITLES) { if (t < T2.a || t > T2.b) continue; const inn = eio(seg(t, T2.a, T2.a + .3)), out = 1 - seg(t, T2.b - .25, T2.b), sc = (.6 + .4 * inn) * (1 + .03 * sin(t * 5));
      c.save(); c.font = '900 66px "Arial Black"'; const full = T2.parts.map(p => p[0]).join(''), w = c.measureText(full).width, fit = Math.min(1, 1600 / w); c.translate(960, T2.y); c.scale(sc * fit, sc * fit); c.globalAlpha = Math.min(inn, out);
      let x = -w / 2; for (const [s, col] of T2.parts) { txt(c, s, x, 0, { size: 66, fill: col }); x += c.measureText(s).width; } c.restore();
      window.MZ_TEXT.push({ x0: 960 - w * fit / 2, x1: 960 + w * fit / 2, y0: T2.y - 45, y1: T2.y + 45, a: T2.a, b: T2.b }); } }
  let LASTCAM = null;
  return { draw, camAt: t => t >= FL0 ? (LASTCAM || { x: 0, y: 0, z: 1.6 }) : camAt(t), E, SH, mood, END, FL0, FL1, ghost, rockShape, eggShape, sheepShape, cloakShape };
})();
