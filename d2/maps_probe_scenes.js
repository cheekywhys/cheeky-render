// d2/maps_probe_scenes.js — maps_probe_1 (22.12): три сцены danube_1 (S1, S3, S4) подряд, 6,932 с, шары — на движке towers.
// Карта, камера, уточка, верёвки, счётчик, подпись и время — ВЫЗОВОМ DNB.draw (d2/danube_scenes.js не меняется и не копируется): пока он рисует кадр, его FSPR.ball / FUF.glove / PROPS.bump / PROPS.stars
//   подменены — на месте старого шара рисуется новый герой, место и радиус берутся из старой сцены. Камера снимается с холста (setTransform карты).
// СКОПИРОВАНО из danube_scenes.js, потому что наружу не отдано: формула проекции W (Миллер) и её обратная, доли BT → времена событий (KICK, PULL3, JUMP …), границы кадра 11 / 14 градусов для радиуса.
// Общий план S1: в danube_1 на нём было 5 шаров, здесь по заданию все десять — места на своих странах в WIDE.
window.MPR = (() => {
  const { lerp, clamp, inv, eo, eio, key, calm, R0, G } = TOW, sin = Math.sin, cos = Math.cos, PI = Math.PI, D = PI / 180, sg = (t, a, b) => inv(t, a, b);
  const BT = DNB.BT, B = n => +(n * BT).toFixed(3), CUT = B(3), S3 = B(13), OFF = S3 - CUT, END = +(B(25) - OFF).toFixed(3), T_OF = t => t < CUT - 1e-6 ? t : t + OFF, t_ = T => +(T - OFF).toFixed(3);
  const KICK = B(2), PULL = KICK + .25, PULL3 = B(13) + .231, SPIN = B(17), S4 = B(19), CROUCH = B(19) + .3, JUMP = B(21), SLIP = B(22), BONK = B(23), FALL = B(24);
  const W = (lon, lat) => [lon * D, -1.25 * Math.log(Math.tan(PI / 4 + .4 * lat * D))], unW = (x, y) => [x / D, (Math.atan(Math.exp(-y / 1.25)) - PI / 4) / (.4 * D)];
  const IDS = ['DE', 'AT', 'SK', 'HU', 'HR', 'RS', 'RO', 'BG', 'MD', 'UA'];
  // общий план: точка опоры каждого — на своей стране, шары r 65 друг друга не закрывают
  const WIDE = { DE: [10.9, 51.5], AT: [14.4, 47.3], SK: [19.2, 49.1], HU: [19.8, 46.5], HR: [16.1, 45.25], RS: [21.1, 43.75], RO: [24.6, 45.4], BG: [25.3, 42.4], MD: [27.5, 47.7], UA: [24.3, 50.6] }, R_WIDE = 65;

  // ---------- движение: тело (сжатие, наклон, подскок) и путь без камеры ----------
  const side = id => id === 'HR' || id === 'RO' ? -1 : 1;
  const kickOf = T => { const w = eio(sg(T, 0, KICK - .12)), l = eo(sg(T, KICK - .12, KICK)), q = 1 - eio(sg(T, KICK + .05, KICK + .5)); return { w, l, q }; };
  const tug = (id, T) => { const s = side(id); return { k: eo(sg(T, PULL3 - .1, PULL3 + .15)), y: .5 + .5 * sin((T - PULL3) * 7.3 + (s > 0 ? PI : 0)), sl: T >= SPIN && T < SPIN + .5 ? sin(PI * sg(T, SPIN, SPIN + .5)) : 0, on: T < SPIN ? 1 : lerp(1, .35, eio(sg(T, SPIN + .1, SPIN + .5))) }; };
  const goOf = T => T < JUMP ? 0 : T < BONK ? eio(sg(T, JUMP, BONK)) : 1 - sg(T, BONK + .08, FALL) ** 3;
  const JS = [[CROUCH, 1], [CROUCH + .3, .82], [JUMP - .14, .79], [JUMP - .02, .66], [JUMP + .09, 1.38, eo], [JUMP + .36, 1.1], [BONK - .08, 1.24], [BONK, 1.12], [BONK + .05, 1.42, eo], [BONK + .16, .92], [FALL - .1, 1.28], [FALL, 1.2], [FALL + .04, .58, eo], [FALL + .16, 1.13], [FALL + .28, .95], [FALL + .4, 1]];
  // лбами: место встречи старой сцены рассчитано на круглые шары — новые к удару доезжают друг до друга телом
  const HUG = [[BONK - .3, 0], [BONK, .43], [BONK + .05, .6], [BONK + .16, .33], [FALL - .1, 0]];
  const MO = {
    DE(T, c) { if (T >= CUT) return c; const { w, l, q } = kickOf(T), m = w * (1 - l); return { ...c, s: (c.s - 1) * (1 - w) + 1 - .2 * m + .2 * l * q + .03 * sin(T * 9) * (1 - w), tilt: c.tilt + (-.36 * m + .44 * l) * q, tp: .07 * l * q, cx: -.1 * R0 * (1 - l) }; },
    HR(T, c, id) { if (T < CUT) return c; const s = side(id), { k, y, sl, on } = tug(id, T); return { ...c, s: 1 + (c.s - 1) * (1 - k * on * .8) - k * on * (id === 'HR' ? .09 + .11 * y : .03 + .08 * y) + .2 * sl, tilt: c.tilt + s * (.22 + .18 * y) * k * on - s * .36 * sl, tp: 0, cx: (id === 'HR' ? -.62 : -.16) * R0 * k }; },
    RO(T, c, id) { if (T < CROUCH - .05) return c; const s = side(id), g = goOf(T), after = sg(T, FALL + .1, FALL + .3), u = sg(T, JUMP, BONK), v = sg(T, BONK + .08, FALL), z = T < JUMP ? 0 : T < BONK ? .35 * sin(PI / 2 * u) + .95 * sin(PI * u) : .35 * cos(PI / 2 * v) + .22 * sin(PI * v);
      return { ...c, s: key(T, JS) + (c.s - 1) * (T < CROUCH + .1 ? 0 : after * .5), z: z * R0, cx: -s * R0 * key(T, HUG), tilt: -s * .38 * g + s * .16 * eio(sg(T, CROUCH, CROUCH + .3)) * (1 - sg(T, JUMP - .02, JUMP + .1)) + .1 * sin(T * 9) * after, tp: T > JUMP && T < BONK ? .05 : 0 }; },
  };
  MO.RS = MO.HR; MO.BG = MO.RO;
  let V4 = null; const leap = id => { if (!V4) { const at = T => Object.fromEntries(DNB.ballsAt(T).map(b => [b.id, b])), a = at(JUMP - .001), b = at(BONK); V4 = {}; for (const i of ['RO', 'BG']) V4[i] = [(b[i].x - a[i].x) / b[i].r, (b[i].y - a[i].y) / b[i].r]; } return V4[id]; };   // путь прыжка в радиусах, из старой сцены
  const worldOf = (id, T) => { if (id === 'DE' && T < CUT) { const { w, l, q } = kickOf(T); return [(-.18 * w * (1 - l) + .35 * l) * q * R0, 0]; }
    if ((id === 'HR' || id === 'RS') && T >= CUT) { const { k, y, sl } = tug(id, T); return [side(id) * R0 * (.05 * y * k + .12 * sl), 0]; }
    if ((id === 'RO' || id === 'BG') && T >= JUMP && T < FALL) { const v = leap(id), g = goOf(T); return [v[0] * g * R0, v[1] * g * R0]; } return [0, 0]; };

  // ---------- лица: [секунда пробы, лицо, за сколько] ----------
  const k0 = 0, W0 = KICK + .06, q3 = t_(PULL3), SEQ = {
    DE: [[k0, 'Хитрый прищур'], [.42, 'Злодейский план'], [KICK - .1, 'Тужится'], [KICK + .1, 'Хохот до слёз']],
    AT: [[k0, 'Гордый'], [CUT, 'Спокоен']], SK: [[k0, 'Удивлён'], [CUT, 'Недоумение']], HU: [[k0, 'Радость'], [CUT, 'Удивлён'], [t_(SPIN), 'Хохот до слёз']],
    HR: [[k0, 'Раздражён'], [q3 - .1, 'Скрипит зубами'], [t_(SPIN), 'Шок'], [t_(B(18)), 'Злость']],
    RS: [[k0, 'Подозрение'], [CUT, 'Подозрение'], [q3 - .1, 'Злость'], [t_(SPIN), 'Удивлён'], [t_(B(18)), 'Обида']],
    RO: [[k0, 'Подмигнул'], [CUT, 'Хитрый прищур'], [t_(JUMP) - .02, 'Веселье'], [t_(BONK), 'В отключке', .03], [t_(FALL) + .1, 'Закружился']],
    BG: [[k0, 'Скука'], [CUT, 'Прицелился'], [t_(JUMP) - .02, 'Злость'], [t_(BONK), 'Потрясён', .03], [t_(FALL) + .1, 'Рыдает']],
    MD: [[k0, 'Восторг'], [CUT, 'Спокоен']], UA: [[k0, 'Доволен'], [CUT, 'Подозрение']] };
  // ---------- герои ----------
  const POS = {}, toDuck = id => { const d = DNB.duck(), p = POS[id]; if (!d || !p) return [0, 0]; const f = (x, a) => a * Math.tanh(x / (2.2 * p.r)); return [f(d.x - p.x, .15), f(d.y - (p.y - p.r), .12)]; };
  const H = Object.fromEntries(IDS.map(id => { const c = calm(id), m = MO[id]; return [id, TOW.hero({ id, flag: TOWFLAGS.bars(id), outfit: [TOWOUT.kit(id)], end: END, seq: SEQ[id], saccade: true, motion: t => m ? m(T_OF(t), c(t), id) : c(t), world: t => worldOf(id, T_OF(t)), pos: () => POS[id] || { x: 540, y: 960, r: 65 },
    gaze: t => { const T = T_OF(t); return (id === 'RO' || id === 'BG') && T >= BONK ? [0, 0] : toDuck(id); } })]; }));

  // ---------- кадр ----------
  let F = null, CAM = null;
  const px = q => [CAM.e + q[0] * CAM.p, CAM.f + q[1] * CAM.p], wide = T => T >= KICK && T < CUT;
  const at = (id, t, u, v) => { const h = H[id], b = h.body(t), q = POS[id], z = q.r / R0, p = b.P(u, v); return [q.x + p[0] * z, q.y + (p[1] - G) * z, z]; };
  function ball(c, id) { const h = H[id]; h.draw(c, F.t); if (F.rec) TOW.recordHeroes(c, F.t, { map: 1, add: 1, ks: F.ks, heroes: [h] }); F.balls.push({ id, x: POS[id].x, y: POS[id].y, r: POS[id].r, air: h.body(F.t).z * POS[id].r / R0 }); }
  function mitt(c, id, x, y, kind, s) { const [ax, ay, z] = at(id, F.t, s * .84, .12); c.save(); c.translate(x, y); c.scale(z, z); TOW.arm(c, [(ax - x) / z, (ay - y) / z], [0, 0], 14 * s); TOW.glove(c, [0, 0], kind === 'fist' ? 'fist' : 'open', kind === 'fist' ? -s * PI / 2 : s * .75, s, 1.05); c.restore(); }
  function drawWide(c, T) { const w = 1080 / (CAM.p * D), u = eio(sg(w, 11, 14)), g = eo(sg(T, KICK, KICK + .16)), a0 = DNB.STOPS.DE[0], { l, q } = kickOf(T);
    for (const id of IDS) { const A = WIDE[id], P = id === 'DE' ? [lerp(a0[2], A[0], g), lerp(a0[3], A[1], g)] : A, [x, y] = px(W(P[0], P[1])), r = id === 'DE' ? lerp(166, R_WIDE, u) : R_WIDE; POS[id] = { x: x + (id === 'DE' ? .35 * l * q * r : 0), y, r }; }
    for (const id of [...IDS].sort((a, b) => POS[a].y - POS[b].y)) { const p = POS[id]; if (p.x < -p.r || p.x > 1080 + p.r || p.y < 0 || p.y > 1920 + 2 * p.r) continue; ball(c, id); if (id === 'DE' && T < KICK + .4) { const h = at('DE', F.t, 1.1, .02); mitt(c, 'DE', h[0], h[1], 'open', 1); } } }
  const real = { ball: FSPR.ball, glove: FUF.glove, bump: PROPS.bump, stars: PROPS.stars };
  FSPR.ball = (c, b, ...a) => { if (!F) return real.ball(c, b, ...a); if (wide(F.T)) { if (!F.wide) { F.wide = 1; drawWide(c, F.T); } return; } F.cur = b.id; POS[b.id] = { x: b.x, y: b.y, r: b.r }; ball(c, b.id); };
  FUF.glove = (c, ax, ay, x, y, gs, a, kind, ...z) => { if (!F) return real.glove(c, ax, ay, x, y, gs, a, kind, ...z); if (wide(F.T)) return; const id = F.cur, s = ax > POS[id].x ? 1 : -1, T = F.T;
    if ((id === 'RO' || id === 'BG') && T >= FALL - .1) { const h = at(id, F.t, s * .62, -.62); return mitt(c, id, h[0], h[1], 'open', s); }   // держится за лоб — рука на новом теле
    if ((id === 'RO' || id === 'BG' || id === 'DE') && kind === 'open') { const h = at(id, F.t, s * 1.12, id === 'DE' ? 0 : -.3); return mitt(c, id, h[0], h[1], 'open', s); }
    mitt(c, id, x + s * gs * .1, y, kind, s); };   // верёвка держится за старую точку руки — перчатка там же
  PROPS.bump = (c, x, y, R, k) => { if (!F) return real.bump(c, x, y, R, k); const h = at(F.cur, F.t, F.cur === 'RO' ? .36 : -.36, -.84); real.bump(c, h[0], h[1], R * 1.25, k); };
  PROPS.stars = (c, x, y, R, T, k) => { if (!F) return real.stars(c, x, y, R, T, k); const h = at(F.cur, F.t, 0, -1.22); real.stars(c, h[0], h[1], R * 1.3, T, k); };
  let LAST = [];
  function draw(c, t, ks = 1) { t = clamp(t, 0, END - 1e-6); F = { t, T: T_OF(t), ks, balls: [], rec: !!window.TL }; TOW.recordHeroes(c, t, { map: 1, heroes: [] });
    const P = CanvasRenderingContext2D.prototype; c.setTransform = function (...a) { if (a.length === 6 && a[0] === a[3] && a[0] > 400 * ks) CAM = { p: a[0] / ks, e: a[4] / ks, f: a[5] / ks }; return P.setTransform.apply(c, a); };
    try { DNB.draw(c, F.T, ks); } finally { delete c.setTransform; LAST = F.balls; F = null; } }
  // земля под шаром (d2/own_land.js): шары последнего нарисованного кадра
  const balls = () => LAST.map(b => ({ ...b, x: Math.round(b.x), y: Math.round(b.y), r: Math.round(b.r), air: Math.round(b.air), footOnly: 1080 / (CAM.p * D) > 12 ? 'общий план: шар больше малой страны' : null })), toLonLat = (t, x, y) => unW((x - CAM.e) / CAM.p, (y - CAM.f) / CAM.p);

  // ---------- паспорт ленты ----------
  const f3 = v => +v.toFixed(3), A = (start, end, name, type, who) => ({ start: f3(start), end: f3(end), name, kind: type.startsWith('часть') ? 'смысл; ' + type : 'смысл', ...(type === 'главное' ? { main: true } : type === 'простое' ? { simple: true } : {}), who });
  const meta = () => ({ end: END, cuts: [CUT], scenes: [CUT, t_(S4)].map(f3), firstEvent: 0, title: { present: true, required: true }, music: 'none',
    speech: [['DE', KICK, CUT], ['HU', CUT, END], ['HR', q3 - .1, t_(S4)], ['RS', q3 - .1, t_(S4)], ['RO', t_(JUMP) - .02, END], ['BG', t_(JUMP) - .02, END], ['HU', 0, CUT], ['MD', 0, CUT], ['UA', 0, CUT], ['SK', 0, CUT]].map(([who, a, b]) => ({ who, start: f3(a), end: f3(b) })),
    actions: [A(0, KICK, 'DE: замахивается и толкает уточку в реку', 'часть главного: уточка плюхается и мчится вниз по реке', ['DE', 'duck']), A(KICK, CUT, 'уточка плюхается и мчится вниз по реке', 'главное', ['duck']),
      A(t_(PULL3), t_(SPIN), 'HR и RS: тянут уточку верёвками каждый к себе', 'главное', ['HR', 'RS']), A(t_(SPIN), t_(S4), 'уточка вертится волчком посередине', 'простое', ['duck', 'HR', 'RS']),
      A(t_(CROUCH), t_(JUMP), 'RO и BG: пригибаются, следят за уточкой', 'простое', ['RO', 'BG']), A(t_(JUMP), t_(FALL), 'RO и BG: прыгают и сталкиваются лбами', 'главное', ['RO', 'BG']),
      A(t_(SLIP), t_(BONK), 'уточка проскакивает между ними', 'простое', ['duck']), A(t_(FALL), END, 'RO и BG: держатся за лоб', 'простое', ['RO', 'BG'])],
    effects: [[KICK, PULL, 'pull_out_whole_river'], [CUT, t_(PULL3), 'fly_south'], [t_(PULL3), t_(S4), 'slow_push'], [t_(S4), t_(CROUCH), 'fly_east'], [t_(BONK), t_(BONK) + .25, 'punch_bonk']].map(([a, b, name]) => ({ start: f3(a), end: f3(b), name })),
    mustSee: [{ id: 'DE', from: 0, to: .9 }, { id: 'duck', from: 0, to: .9, key: true, name: 'уточка у истока' }, { id: 'duck', from: 1.0, to: 1.38, key: true, name: 'уточка в реке, вся река' },
      { id: 'HR', from: f3(t_(6.3)), to: f3(t_(8.7)) }, { id: 'RS', from: f3(t_(6.3)), to: f3(t_(8.7)) }, { id: 'duck', from: f3(t_(6.3)), to: f3(t_(8.7)), key: true },
      { id: 'RO', from: f3(t_(9.8)), to: f3(t_(11.0)) }, { id: 'BG', from: f3(t_(9.8)), to: f3(t_(11.0)) }, { id: 'duck', from: f3(t_(10.1)), to: f3(t_(10.6)), key: true }] });
  return { draw, END, CUT, T_OF, meta, H, IDS, WIDE, balls, toLonLat, SEQ };
})();
