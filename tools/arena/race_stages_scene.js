// tools/arena/race_stages_scene.js — long_race_1: stages 2–5 + the finish + the podium, plugged into scene_race.js (RACE) through hooks.
// The model + the lines (real take lengths): race_stages_model.js (RSTM). The worlds: race_w_*.js. The props: race_stages_fx.js (RSFX).
// Here: the camera, the drivers' beats, the effects of the events, the plates, the photo finish, the podium. Before RSTM.S.SAH nothing runs.
//   hooks used by scene_race.js: RSTG.on(t) · warp(t) · camAt(t) · back/front(c, cam, t) · mood(id, t, o, st, K) · carOpt · carPre/carPost(c, id, t, st, K) · hud · over · hideTable
window.RSTG = (() => {
  const M = RMODEL, R = RSTM, S = R.S, T0 = S.SAH, E = R.EVA, cl = M.cl, lerp = M.lerp, eio = M.eio, seg = M.seg, IDS = M.IDS;
  const TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, INK = ART.INK;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const on = t => t >= T0 - .0001;
  // ================= the lines (from the model: the real take lengths)
  const PLAN = R.LINES.map(L => ({ id: L.id, who: L.who, start: L.start, end: L.end, text: L.text }));
  const AT = id => PLAN.find(L => L.id === id).start, ZT = id => PLAN.find(L => L.id === id).end;
  if (window.RACE_SPEECH) window.RACE_SPEECH = window.RACE_SPEECH.filter(L => L.start < T0).concat(PLAN);
  const speech = () => PLAN;
  const lineOf = id => PLAN.find(L => L.id === id);
  const speaking = (who, t) => PLAN.find(L => L.who === who && t >= L.start - .03 && t <= L.end + .03);
  // ================= the photo finish: the picture freezes for 1.5 s
  const PH = E.CAN.PHOTO, FR = E.CAN.FREEZE;
  const warp = t => (t >= FR[0] && t < S.POD) ? (t < FR[1] ? PH : t - (FR[1] - FR[0])) : t;   // after the freeze the canyon runs 1.5 s late (no jump)
  // ================= the camera: shots [t, target(t) → {x, y, z}, step, ids in frame]; a speaker not in the shot gets his own (auto)
  const KL = RLON.LANES, laneY = ln => { const i = Math.min(1, Math.max(0, Math.floor(ln))), u = ln - i; return lerp(KL[i].y, KL[Math.min(2, i + 1)].y, u); };
  const laneS = ln => { const i = Math.min(1, Math.max(0, Math.floor(ln))), u = ln - i; return lerp(KL[i].s, KL[Math.min(2, i + 1)].s, u); };
  const faceY = (id, t) => { const st = M.state(id, t), S2 = RCARS.spec[id]; return laneY(st.lane) - st.h + (S2.seat[1] - S2.r) * laneS(st.lane); };
  const faceX = (id, t) => { const st = M.state(id, t); return st.x + RCARS.spec[id].seat[0] * laneS(st.lane); };
  const hero = (id, z = 1.4, dx = 40, dy = 0) => t => ({ x: faceX(id, t) + dx, y: faceY(id, t) + 70 / z + dy, z });
  const heroAt = (id, ta, z = 1.4, dx = 40, dy = 0) => t => ({ x: faceX(id, ta) + dx, y: faceY(id, ta) + 70 / z + dy, z });
  const group = (ids, zMax = 1.25, dy = 0) => t => { const xs = ids.map(id => faceX(id, t)), ys = ids.map(id => faceY(id, t)), w = Math.max(...xs) - Math.min(...xs);
    const z = Math.max(.72, Math.min(zMax, 1500 / (w + 520))); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 + 120 / z + dy, z }; };
  const pack = (ids = IDS, dy = 0, zMax = 1) => group(ids, zMax, dy);
  const fixed = (x, y, z) => () => ({ x, y, z });
  const follow = (a, b) => t => { const p = a(t), q = b(t); return q.x > p.x ? q : p; };   // hold the frame until the car drives past its middle, then follow it
  const carPointW = (id, t, fx) => { const st = M.state(id, t); return st.x + fx * ({ GB: 330, BR: 320, IN: 240, JP: 340, IT: 210, MX: 330, DE: 350, NG: 330 })[id] * laneS(st.lane); };
  const SH = [];   // [t, fn, step, has]
  const shot = (t, fn, step = .45, has = []) => SH.push([t, fn, step, has]);
  const W = (st, u) => R[st].t0 + u, EV = (st, k) => E[st][k];
  const ALL = IDS, NO = (...x) => IDS.filter(i => !x.includes(i));
  // ---- SAHARA
  shot(W('SAH', 0), pack(NO('GB')), 0, NO('GB'));
  shot(W('SAH', 6.2), hero('MX'), .45, ['MX']); shot(W('SAH', 10.2), pack(ALL), .45, ALL); shot(W('SAH', 11.2), hero('GB'), .45, ['GB']);
  shot(W('SAH', 14.0), pack(ALL), .45, ALL); shot(W('SAH', 16.2), hero('JP'), .45, ['JP']); shot(W('SAH', 20.5), group(['JP', 'NG'], 1.25), .45, ['JP', 'NG']);
  shot(W('SAH', 28.6), hero('IT', 1.05, 300, -170), .45, ['IT']);
  shot(W('SAH', 31.6), t => ({ x: R.SAH.spl.IT.at(R.SAH.t0 + R.SAH.EV.IT_STOP) + 120, y: 560, z: .95 }), .6, ['IT']); shot(W('SAH', 34.8), heroAt('IT', W('SAH', 36), 1.4, 120), .45, ['IT']);
  shot(W('SAH', 41.0), pack(['MX', 'DE', 'BR', 'IN', 'GB']), .45, []); shot(W('SAH', 44.3), hero('DE', 1.45), .45, ['DE']);
  shot(W('SAH', 48.4), t => ({ x: M.xOf('DE', t) - 200, y: 600, z: 1.1 }), .3, ['DE']); shot(W('SAH', 51.0), heroAt('DE', W('SAH', 52), 1.5, 120), .25, ['DE']);
  shot(W('SAH', 54.6), t => ({ x: M.xOf('DE', t) - 520, y: 580, z: 1 }), .45, ['DE']); shot(W('SAH', 63.6), group(['MX', 'DE'], 1.1), .45, ['MX', 'DE']);
  shot(W('SAH', 66.0), t => ({ x: M.xOf('DE', t) + 380, y: 760, z: 1.25 }), .45, ['DE']);
  shot(W('SAH', 69.0), group(['DE', 'IN'], 1.4), .45, ['DE', 'IN']); shot(AT('s_DE_danke') - .35, hero('DE', 1.3, 150), .4, ['DE']); shot(ZT('s_DE_danke') + .45, group(['DE', 'IN'], 1.35), .45, ['DE', 'IN']); shot(W('SAH', 78.1), group(['BR', 'IT', 'MX'], 1.1), .45, ['IT', 'MX']); shot(W('SAH', 86.4), pack(NO('DE', 'IN')), .45, []);
  // ---- AMAZON
  { const A0 = 'AMA', ev = k => EV('AMA', k);
    shot(W(A0, 0), pack(NO('GB', 'IT', 'DE')), 0, []); shot(AT('a_BR_house') - .4, hero('BR', 1.35), .45, ['BR']);
    shot(ev('RIV0') - 1.6, group(['NG', 'JP', 'MX'], 1.1), .45, ['NG', 'JP', 'MX']); shot(AT('a_JP_boat') - .35, hero('JP', 1.2, 40, -150), .45, ['JP']);
    shot(AT('a_E_water') - .2, pack(NO('GB', 'IT'), -40, .9), .6, []); shot(ev('SPLASH_MX') - .5, hero('MX', 1.3), .45, ['MX']);
    shot(AT('a_NG_paddle') - .5, hero('NG', 1.3), .45, ['NG']); shot(ev('SAIL')[0] - .4, hero('BR', 1.05, 60, -60), .5, ['BR']);
    shot(AT('a_GB_london') - .4, hero('GB', 1.4), .45, ['GB']); shot(ev('HAND')[0] - .3, group(['MX', 'DE'], 1.2), .45, ['MX', 'DE']);
    shot(ev('MONKEY') - .4, follow(heroAt('IT', ev('SNATCH')[0], 1.2, 120, -110), hero('IT', 1.2, 120, -110)), .45, ['IT']); shot(ZT('a_IT_again') + .3, heroAt('IT', ev('SNATCH')[0], 1.05, 260, -160), .5, []); shot(ev('LIKE')[0] - .3, pack(['BR', 'NG', 'JP', 'MX', 'IN']), .5, []); }
  // ---- ALPS
  { const A0 = 'ALP', ev = k => EV('ALP', k);
    shot(W(A0, 0), pack(NO('GB', 'IT')), 0, []); shot(AT('p_BR_back') - .4, hero('BR', 1.4), .45, ['BR']);
    shot(ev('CHAINS')[0] - .3, hero('DE', 1.2, 0, -130), .45, ['DE']); shot(AT('p_IT_cold') - .4, hero('IT', 1.45), .45, ['IT']);
    shot(ev('TACO')[0] - .3, group(['MX', 'GB'], 1.3, -90), .45, ['MX', 'GB']); shot(ev('BITE') - 1.4, hero('GB', 1.45, -60, 10), .4, ['GB']); shot(AT('p_NG_quiet') - .4, hero('NG', 1.25), .45, ['NG']);
    shot(AT('p_E_no') - .2, t => { const h = hero('NG', .85, 300)(t); return { ...h, y: h.y - 160 }; }, .6, ['NG']);
    shot(ev('SLIDE')[0] + .2, t => ({ x: faceX('NG', t) + 500, y: 470, z: .66 }), 1.2, ['NG']);
    // fix4: the chase CLOSER — the wall's front on the left, Britain + Italy (the rear, the wall gains on them) on the right: z ≈ .7–.85
    const chase = t => { const wx = R.ALP.WAVEX(t - R.ALP.t0), back = Math.max(M.xOf('GB', t), M.xOf('IT', t)); const L = wx - 330, Rr = back + 360, z = Math.max(.5, Math.min(.9, 1920 / (Rr - L))); return { x: (L + Rr) / 2, y: 640, z }; };
    shot(AT('p_E_aval') + .6, chase, .8, []);
    // «Snow on my pizza!»: Italy with the wall right behind him
    shot(AT('p_IT_pizza') - .3, t => { const wx = R.ALP.WAVEX(t - R.ALP.t0), fx = faceX('IT', t), L = wx - 250, Rr = fx + 330, z = Math.max(.8, Math.min(1.2, 1920 / (Rr - L))); return { x: (L + Rr) / 2, y: faceY('IT', t) + 90 / z, z }; }, .45, ['IT']);
    // fix4: THE BALL big in frame from the swallow to the crash (~8 s): the ball on the left third, the cars it overtakes ahead
    const ball = t => ({ x: M.xOf('NG', t) + 430, y: 620, z: .82 });
    shot(ev('ENGULF') - .35, ball, .35, []);
    shot(AT('p_JP_faster') - .4, t => { const bx = M.xOf('NG', t), fx = faceX('JP', t), L = Math.min(bx, fx) - 420, Rr = Math.max(bx, fx) + 380, z = Math.max(.72, Math.min(1.05, 1920 / (Rr - L))); return { x: (L + Rr) / 2, y: 620, z }; }, .45, ['JP']);   // Japan, the ball rolling past him
    shot(ZT('p_JP_faster') + .2, ball, .45, []);
    shot(ev('CRASH') - .25, heroAt('NG', ev('CRASH') + .1, 1.3, -260, -150), .25, ['NG']); shot(AT('p_E_first') - .3, group(['NG', 'DE', 'JP'], 1.05), .45, ['NG']); }
  // ---- LAS VEGAS
  { const A0 = 'VEG', ev = k => EV('VEG', k), VG = R.VEG;
    // fix4: the opening like the jackpot shots — Japan + Germany big, the camera high: the road down to the frame's bottom (near kerb at ~96 %), the neon above
    shot(W(A0, 0), t => { const a = faceX('JP', t), b = faceX('DE', t), z = Math.max(.82, Math.min(1.0, 1800 / (abs(b - a) + 560))); return { x: (a + b) / 2, y: 1035 - 500 / z, z }; }, 0, []);
    shot(AT('v_BR_party') - .4, hero('BR', 1.35), .45, ['BR']); shot(AT('v_NG_lights') - .4, hero('NG', 1.25), .45, ['NG']);
    shot(ev('RED')[0] - .4, fixed(VG.LIGHTX - 120, 600, 1.15), .5, []); shot(AT('v_JP_red') - .35, heroAt('JP', ev('JP_STOP')[0] + 1.5, 1.2, 160, -150), .45, ['JP']);
    shot(AT('v_NG_red') - .5, group(['JP', 'NG'], 1.15, -130), .45, ['JP', 'NG']);
    shot(ev('RED')[1] - .2, group(['GB', 'IT'], 1.2), .45, ['GB', 'IT']);   // fix3: after the green light Britain and Italy roll on (was a too-wide pack)
    shot(AT('v_BR_dance') - .4, group(['BR', 'GB'], 1.25), .45, ['BR']); shot(AT('v_GB_not') - .3, hero('GB', 1.3, 60), .35, ['GB']);
    shot(ev('SLOT') - .3, fixed(VG.SLOTX - 60, 405, .82), .6, ['IT']);
    
    shot(ev('MX_PULL') - .5, fixed(VG.SLOTX + 60, 405, .82), .45, ['MX', 'IT']);
    shot(ev('NITRO')[0] - .2, hero('MX', 1.0, 300), .3, ['MX']); shot(AT('v_GB_vulgar') - .4, hero('GB', 1.35), .45, ['GB']);
    shot(ev('FUEL')[0] - .3, hero('IN', 1.55, 120), .3, ['IN']); shot(ev('FUEL')[1] + .2, group(['IN', 'DE', 'NG'], 1.05), .5, ['IN']); }
  // ---- GRAND CANYON
  { const A0 = 'CAN', ev = k => EV('CAN', k), C = R.CAN;
    shot(W(A0, 0), pack(['MX', 'NG', 'DE', 'IN', 'BR']), 0, []);
    // fix4: the PULL-BACK — the camera drops back and down: the road with the cars at the top, the layered drop under it, the river far below («over a kilometre deep»)
    const wide = t => { const xs = IDS.map(id => M.xOf(id, t)).sort((a, b) => a - b); return { x: (xs[2] + xs[7]) / 2 + 200, y: 1250, z: .45, free: true }; };
    shot(AT('c_E_deep') - 1.4, wide, 1.3, []); shot(ZT('c_E_deep') + .3, pack(['MX', 'NG', 'DE', 'IN', 'BR']), .8, []);
    shot(AT('c_MX_come') - .4, hero('MX', 1.3), .45, ['MX']);
    shot(ev('IN_LEAD')[0] + 1.2, group(['IN', 'NG', 'DE'], 1.1), .5, ['IN']); shot(AT('c_E_lead') - .3, hero('IN', 1.3, 120), .45, ['IN']);
    shot(ev('SPUTTER')[0] - .3, hero('IN', 1.45, 80), .45, ['IN']); shot(AT('c_E_fuel') - .2, fixed((C.XS + C.FINX) / 2 + 60, 560, .85), .6, ['IN']);
    shot(ev('DE_ARR') - 1.2, group(['DE', 'IN'], 1.3), .5, ['DE', 'IN']); shot(ev('PUSH')[0] - .3, group(['DE', 'IN'], 1.4), .5, ['DE', 'IN']);   // fix3: close on the nose against the tuk-tuk
    shot(ev('PHOTO') - 2.4, group(['DE', 'IN', 'JP'], 1.2), .5, ['DE', 'IN', 'JP']);
    shot(ev('RESULT')[0] - .3, group(['IN', 'DE', 'JP'], 1.05, -60), .6, ['IN', 'DE', 'JP']); }
  // ---- PODIUM (a fixed composition: the world draws it in screen space)
  shot(S.POD, fixed(0, 540, 1), 0, ['IN', 'DE', 'JP', 'GB']);
  // auto: a speaker who is not in the running shot gets a hero shot for his line, then the shot resumes
  SH.sort((a, b) => a[0] - b[0]);
  const shotAt = t => { let k = 0; while (k + 1 < SH.length && t >= SH[k + 1][0]) k++; return k; };
  for (const L of PLAN) { if (L.who === 'EARTH' || L.start >= S.POD) continue; const k = shotAt(L.start + .05), k2 = shotAt(L.end - .05); if (k === k2 && SH[k][3].includes(L.who)) continue;
    const inside = SH.filter(q => q[0] > L.start - .35 && q[0] < L.end + .35), resume = inside.length ? inside[inside.length - 1] : SH[k2];
    for (const q of inside) SH.splice(SH.indexOf(q), 1);
    SH.push([L.start - .35, hero(L.who, 1.35), .4, [L.who]]); SH.push([L.end + .35, resume[1], .4, resume[3]]); SH.sort((a, b) => a[0] - b[0]); }
  // fix3 «как в Лондоне»: the near kerb (world y 1035) never higher than 80 % of the frame — no empty strip under the road (race_camera_check)
  const KERB = (c, t) => (t >= S.POD ? c : { ...c, y: Math.min(c.y, 1035 - 324 / c.z) });
  // fix4: a shot marked free (the canyon pull-back) is not kerb-clamped; a move into/out of it clamps the other end only
  const KB = (c, t) => c.free ? c : KERB(c, t);
  function camAt(t) { const k = shotAt(t); const cur = SH[k][1](t), [t0, , step] = SH[k]; if (k === 0 || t >= t0 + step) return KB(cur, t);
    const prev = SH[k - 1][1](t), u = eio(seg(t, t0, t0 + step));
    if (cur.free || prev.free) { const a = KB(prev, t), b = KB(cur, t); return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), free: true }; }
    return KERB({ x: lerp(prev.x, cur.x, u), y: lerp(prev.y, cur.y, u), z: lerp(prev.z, cur.z, u) }, t); }
  // ================= the worlds
  function worldO(s, t) { const u = t - s.t0, EVs = s.EV;
    if (s.world === 'SAH') return { mirage: seg(u, EVs.MIR_IN, EVs.MIR_IN + 1.2), melt: eio(seg(u, ...EVs.MELT)), mirX: R.SAH.spl.IT.at(s.t0 + EVs.IT_STOP) + 240, trapX: R.SAH.spl.DE.at(s.t0 + EVs.TRAP + .4) + 60, trapW: 820 };
    if (s.world === 'AMA') return { riv: R.AMA.RX };
    if (s.world === 'ALP') { const av = R.ALP; return { storm: eio(seg(u, EVs.RUMBLE - .6, EVs.SLIDE[0] + .4)) * (1 - eio(seg(u, EVs.CRASH + .5, EVs.CRASH + 2.5))), slide: eio(seg(u, EVs.SLIDE[0], EVs.SLIDE[1])) * (1 - seg(u, EVs.AV[1], EVs.AV[1] + 2)), avx: (av.spl.NG.at(s.t0 + EVs.SLIDE[0]) + 900) * .2,
      wave: { x: av.WAVEX(u), k: seg(u, EVs.WAVE[0], EVs.WAVE[0] + .6) * (1 - seg(u, EVs.ENGULF + 2.5, EVs.ENGULF + 4)) } }; }
    if (s.world === 'VEG') { const VG = R.VEG; const red = u > EVs.RED[0] && u < EVs.RED[1], yel = u > EVs.RED[0] - 1.0 && u <= EVs.RED[0];
      const sp = (a, b, k) => u > a && u < b ? 1 : 0, IR = EVs.IT_REELS, MR = EVs.MX_REELS;
      let reels = [['seven', 0], ['bell', 0], ['cherry', 0]];
      if (u > IR[0] - .1 && u < MR[0] - .5) reels = [['lemon', sp(IR[0], IR[1] - 1.0)], ['lemon', sp(IR[0], IR[1] - .5)], ['lemon', sp(IR[0], IR[1])]];
      if (u >= MR[0] - .5) reels = [['chili', sp(MR[0], MR[1] - 1.0)], ['chili', sp(MR[0], MR[1] - .5)], ['chili', sp(MR[0], MR[1])]];
      const lev = Math.max(seg(u, EVs.IT_PULL - .3, EVs.IT_PULL) * (1 - seg(u, EVs.IT_PULL + .2, EVs.IT_PULL + .6)), seg(u, EVs.MX_PULL - .3, EVs.MX_PULL) * (1 - seg(u, EVs.MX_PULL + .2, EVs.MX_PULL + .6)));
      return { lightX: VG.LIGHTX, light: red ? 'red' : yel ? 'yellow' : 'green', slotX: VG.SLOTX, reels, lever: eio(lev), jack: u > EVs.JACK ? 1 - seg(u, EVs.COINS[1] + 1, EVs.COINS[1] + 3) : 0, jackT: u > EVs.JACK ? u - EVs.JACK : 0, coinsLen: EVs.COINS[1] - EVs.COINS[0] }; }
    if (s.world === 'CAN') { const ph = R.CAN.EV.PHOTO; return { finX: R.CAN.FINX, cheer: seg(u, ph - 6, ph - 4), confetti: u > ph + 1.5 ? u - ph - 1.5 : null }; }
    if (s.world === 'POD') return { pod: true, cheer: 1, confetti: u + 2 };
    return {}; }
  const WORLD = { SAH: () => window.RSAH, AMA: () => window.RAMA, ALP: () => window.RALP, VEG: () => window.RVEG, CAN: () => window.RCAN, POD: () => window.RCAN };
  function back(c, cam, t) { const s = R.stageAt(t), w = WORLD[s.world](); if (w) w.back(c, cam, t, worldO(s, t)); else { c.fillStyle = '#556'; c.fillRect(0, 0, 1920, 1080); } }
  function front(c, cam, t) { const s = R.stageAt(t), w = WORLD[s.world](); if (w) w.front(c, cam, t, worldO(s, t)); }
  // ================= the drivers: beats per stage (o = the base mood from scene_race.js)
  const look = (o, K, id, other) => { const p = K.POS[other], q = K.POS[id]; if (!p || !q) return; const dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || 1; o.look = [cl(dx / d * 1.1, -1, 1), cl(dy / d * .8, -1, 1)]; };
  const inW = (t, a, b) => t >= a && t < b;
  // India: silent all race, alive — smiles, nods, a wave now and then
  function india(o, t, i) { o.mouth = 'smileT'; o.brow = 'up'; const ph = (t + 3.1) % 11; o.happy = ph < 1.3 ? .7 : 0; if (ph > 5 && ph < 5.9) o.sy = 1 - .05 * sin((ph - 5) * 14); if (((t + 6.3) % 17) < 1.4) o.free = 'up'; }
  const ALT2 = { smugP: ['chewT', 'puffP', 'hmP'], smileT: ['chewT', 'puffP', 'smugP'], chewT: ['smugP', 'puffP', 'hmP'], hmP: ['puffP', 'tightT', 'flatP'], flatP: ['puffP', 'tightT', 'hmP'],
    wavyP: ['tightT', 'puffP', 'pressP'], pressP: ['tightT', 'puffP', 'flatP'], tightT: ['puffP', 'pressP', 'hmP'], puffP: ['tightT', 'hmP', 'pressP'] };
  const vary = (o, t, i) => { const a = ALT2[o.mouth]; if (a && ((t + i * 2.37) % 6.5) < 1.3) { o.pool = [0, 1, 2].map(k => a[(i + k) % 3]); o.mouth = o.pool[0]; } };   // lib/squid_mouths.js takes the least-used kind of the pool
  function mood(id, t, o, st, K) {
    const s = R.stageAt(t); if (!s) return; const u = t - s.t0, EV2 = s.EV, i = IDS.indexOf(id), Ea = E[s.world];
    if (id === 'IN' && s.world !== 'POD') india(o, t, i);
    if (s.world === 'SAH') {
      o.sweat = id === 'IN' ? 0 : (u > 3 ? 1 : 0); o.squint = Math.max(o.squint, .3);
      if (id === 'MX' && u > 6 && u < 9) { o.free = 'up'; o.mouth = 'smugP'; }
      if (id === 'GB' && u > 11 && u < 14) { o.free = 'open'; o.brow = 'worried'; o.mouth = 'wavyP'; }
      if (id === 'JP' && u > 16 && u < 19) { o.free = 'thumb'; o.lid = .4; o.brow = 'flat'; o.mouth = 'smugP'; }
      if (id === 'JP' && u > 21.5 && u < 26.2) { look(o, K, 'JP', 'NG'); o.brow = 'angry'; o.mouth = 'pressP'; }
      if (id === 'NG' && u > 21.5 && u < 28.8) { look(o, K, 'NG', 'JP'); o.happy = u > 26.2 ? .8 : 0; o.free = u > 26.2 ? 'up' : 'wheel'; }
      if (id === 'IT') {
        if (u > EV2.MIR_IN - .3 && u < EV2.MELT[0]) { o.wide = 1; o.brow = 'up'; o.happy = u > 28.8 && u < 31.9 ? 0 : .6; o.mouth = 'smileT'; o.look = [.6, -.5]; }
        if (u >= EV2.MELT[0] && u < 40.9) { o.brow = 'worried'; o.mouth = u < 35 ? 'gaspP' : 'wavyP'; o.wide = u < 35 ? 1 : .3; o.look = [-.2, -.4]; o.free = 'wheel'; }
        if (u >= 38.5 && u < 41) { o.sy = .94; o.lid = .5; } }
      if (id === 'DE') {
        if (u > 44 && u < EV2.TRAP) { o.mouth = 'smugP'; o.brow = 'sly'; o.lid = .35; o.free = u < 47 ? 'thumb' : 'wheel'; }
        if (u >= EV2.TRAP && u < EV2.TOW[0]) { o.wide = u < EV2.TRAP + 3 ? 1 : .4; o.brow = 'worried'; o.mouth = u < EV2.TRAP + 3 ? 'gaspP' : 'wavyP'; o.free = u > EV2.SPIN2[0] && u < EV2.SPIN2[1] ? 'open' : 'wheel'; o.jit = (u > EV2.SPIN1[0] && u < EV2.SPIN1[1]) || (u > EV2.SPIN2[0] && u < EV2.SPIN2[1]) ? [.025 * sin(t * 61), .02 * cos(t * 47)] : [0, 0]; }
        if (u >= 58 && u < 67.4) { o.brow = 'angry'; o.mouth = 'flatP'; o.look = [-.9, -.1]; }
        if (u >= 67.4 && u < EV2.TOW[1] + 1) { o.brow = 'up'; o.wide = .5; o.mouth = 'hmP'; look(o, K, 'DE', 'IN'); }
        if (u >= EV2.TOW[1] + .3 && u < EV2.ROPE_OFF + 1.5) { o.blush = 1; o.lid = .3; o.mouth = 'smileT'; look(o, K, 'DE', 'IN'); } }
      if (id === 'IN') { if (u > 64 && u < EV2.ROPE_OFF + 2) { look(o, K, 'IN', 'DE'); o.free = u > EV2.ROPE[0] - .4 && u < EV2.ROPE[1] + .2 ? 'up' : (u > EV2.TOW[1] + .4 && u < EV2.ROPE_OFF ? 'thumb' : 'wheel'); o.happy = u > EV2.TOW[1] + .4 && u < EV2.ROPE_OFF ? .8 : 0; }
        if (u > 66 && u < 68.6) { o.mouth = 'hmP'; o.brow = 'worried'; } }
      if (id !== 'DE' && u > 56 && u < 67 && K.POS.DE && K.POS[id] && abs(K.POS.DE[0] - K.POS[id][0]) < 420) { look(o, K, id, 'DE'); if ((id === 'NG' && u < 61) || (id === 'MX' && u > 62.5 && u < 65.5)) { o.free = 'up'; o.happy = .7; o.mouth = 'smileT'; } else if (id !== 'IN') { o.brow = 'up'; o.mouth = ['hmP', 'smugP', 'flatP'][i % 3]; } }
      if (id === 'IT' && u > EV2.SMELL[0] && u < EV2.SMELL[1]) { o.lid = .55; o.happy = .5; o.look = [.9, -.1]; o.brow = 'up'; o.mouth = 'smileT'; }
      if (id === 'MX' && u > 81.6 && u < 84) { look(o, K, 'MX', 'IT'); o.free = 'thumb'; o.mouth = 'smugP'; }
    }
    if (s.world === 'AMA') {
      const wet = R.AMA.water.at(st.x); if (wet > 0 && id !== 'BR' && id !== 'GB' && id !== 'IN') { o.brow = 'worried'; o.wide = Math.max(o.wide, .3); o.mouth = o.mouth === 'smileT' ? 'wavyP' : 'wavyP'; }
      if (id === 'BR') { o.happy = u < EV2.RIV0 + 2 || (u > EV2.SAIL[0] && u < EV2.SAIL[1] + 10) ? .8 : .3; o.mouth = 'smileT'; o.brow = 'up'; if (inW(t, AT('a_BR_house') - .3, ZT('a_BR_house') + 1)) o.free = 'up'; if (u > EV2.SAIL[0] && u < EV2.SAIL[1] + 8) o.free = 'up'; }
      if (id === 'JP' && inW(t, AT('a_JP_boat') - .6, ZT('a_JP_boat') + 1.2)) { o.brow = 'angry'; o.wide = .8; o.free = 'open'; }
      if (id === 'MX' && inW(t, R.AMA.t0 + EV2.SPLASH_MX, ZT('a_MX_wet') + 1)) { o.brow = 'worried'; o.wide = 1; o.wet = 1; o.free = 'open'; }
      if (id === 'NG' && u > EV2.PADDLE[0]) { o.happy = .6; o.mouth = 'smileT'; o.brow = 'up'; }
      if (id === 'GB') { o.lid = .45; o.mouth = 'smugP'; o.brow = 'flat'; if (inW(t, AT('a_GB_london') - .4, ZT('a_GB_london') + 1)) o.happy = .6; }
      if (id === 'MX' && inW(t, R.AMA.t0 + EV2.HAND[0], R.AMA.t0 + EV2.HAND[1])) { look(o, K, 'MX', 'DE'); o.free = 'palmUp'; o.mouth = 'smugP'; o.brow = 'up'; }
      if (id === 'DE' && inW(t, R.AMA.t0 + EV2.HAND[0], R.AMA.t0 + EV2.HAND[1])) { look(o, K, 'DE', 'MX'); o.brow = 'sly'; o.lid = .4; o.mouth = 'pressP'; o.free = 'wheel'; }
      if (id === 'IT') { const sn = R.AMA.t0 + EV2.SNATCH[0]; if (t > sn - 2 && t < sn) { o.happy = .6; o.lid = .5; o.mouth = 'smileT'; }
        if (t >= sn && t < R.AMA.t0 + EV2.THROW[1] + 1.5) { o.brow = 'angry'; o.wide = 1; o.free = 'open'; o.look = [.2, -.9]; } }
      if (inW(u, EV2.LIKE[0], EV2.LIKE[1]) && id !== 'IT' && id !== 'GB') { o.happy = .6; o.mouth = 'smileT'; o.free = (i % 2) ? 'thumb' : o.free; }
    }
    if (s.world === 'ALP') {
      o.squint = Math.max(o.squint, .15);
      if (id === 'BR' && u > EV2.FROST[0]) { o.frost = cl((u - EV2.FROST[0]) / 3); o.brow = 'worried'; o.mouth = 'wavyP'; o.jit = [.012 * sin(t * 70), 0]; }
      if (id === 'IT' && u > 5) { o.frost = .6; if (inW(t, AT('p_IT_cold') - .5, ZT('p_IT_cold') + 1)) { o.brow = 'worried'; o.jit = [.015 * sin(t * 66), 0]; } }
      if (id === 'DE' && u > EV2.CHAINS[0] && u < EV2.CHAINS[1] + 14) { o.mouth = 'smugP'; o.brow = 'sly'; o.lid = .35; if (u < EV2.CHAINS[1] + 4) o.free = 'thumb'; }
      if (id === 'MX' && u > EV2.TACO[0] && u < EV2.TACO[1]) { look(o, K, 'MX', 'GB'); o.mouth = 'smugP'; o.happy = .5; o.free = 'palmUp'; }
      if (id === 'GB' && u > EV2.TACO[0] && u < EV2.TACO[1] + 4) { look(o, K, 'GB', 'MX'); const b = EV2.BITE; if (u < b) { o.happy = .6; o.brow = 'up'; o.free = 'palmUp'; } else { o.red = cl((u - b) / .6) * (1 - seg(u, EV2.TACO[1] + 1, EV2.TACO[1] + 4)); o.wide = 1; o.brow = 'worried'; o.mouth = 'tightT'; o.jit = [.02 * sin(t * 50), 0]; o.free = 'open'; } }
      if (id === 'NG' && u > EV2.BASS[0] - 1 && u < EV2.ENGULF) { o.happy = .8; o.mouth = 'smileT'; o.free = 'up'; o.lid = .4; }
      if (u > EV2.RUMBLE && u < EV2.ENGULF + 3 && id !== 'NG') { o.wide = 1; o.brow = 'worried'; o.mouth = 'gaspP'; o.look = [-.9, -.3]; o.fear = 1; }
      if (id === 'NG' && u > EV2.CRASH && u < EV2.DIZZY[1]) { o.dizzy = 1 - seg(u, EV2.DIZZY[1] - 1, EV2.DIZZY[1]); o.happy = .5; o.mouth = 'smileT'; }
      if (id === 'NG' && u > EV2.CRASH) { const ns = R.ALP.NGSTOP; o.climb = eio(seg(u, EV2.CRASH + .35, EV2.CRASH + 1.3)) * (1 - eio(seg(u, EV2.CRASH + ns - .7, EV2.CRASH + ns - .05))); if (o.climb > 0) { o.free = null; o.rot = .12 * sin(t * 5); } }   // fix4: climbs out onto the roof, wobbles, back in before driving on
      if (id === 'JP' && u > EV2.ENGULF + 2 && u < EV2.CRASH + 2) { o.wide = 1; o.brow = 'up'; o.look = [-1, -.1]; if (u > EV2.CRASH - 2.5) look(o, K, 'JP', 'NG'); }
    }
    if (s.world === 'VEG') {
      if (id === 'BR') { o.happy = .7; o.mouth = 'smileT'; o.rot = .1 * sin(t * 6); if (inW(u, EV2.DANCE[0], EV2.DANCE[1])) { o.free = 'up'; look(o, K, 'BR', 'GB'); } }
      if (id === 'GB' && inW(u, EV2.DANCE[0], EV2.DANCE[1] + 1)) { o.brow = 'flat'; o.lid = .5; o.mouth = 'pressP'; o.look = [1, -.2]; }
      if (id === 'NG' && u > EV2.CRUISE[0] && u < EV2.CRUISE[1] + 11) { o.happy = .8; o.mouth = 'smileT'; o.free = u < EV2.CRUISE[1] ? 'up' : 'wheel'; o.look = [.3, -.8]; }
      if (id === 'JP' && inW(u, EV2.JP_STOP[0] - .4, EV2.JP_STOP[1] + .5)) { o.brow = 'flat'; o.lid = .35; o.free = u < EV2.JP_STOP[0] + 3 ? 'palmUp' : 'wheel'; o.mouth = 'pressP'; }
      if (id === 'JP' && inW(t, AT('v_NG_red') - .2, ZT('v_NG_red') + 1)) { look(o, K, 'JP', 'NG'); o.brow = 'angry'; o.wide = .6; }
      if (id === 'NG' && inW(t, AT('v_NG_red') - .5, ZT('v_NG_red') + .5)) { look(o, K, 'NG', 'JP'); o.free = 'up'; }
      if (id === 'IT' && inW(u, EV2.IT_STOP[0], EV2.IT_STOP[1] + 1)) { o.look = [.7, -.5]; if (u < EV2.IT_REELS[1]) { o.wide = 1; o.happy = .5; o.mouth = 'smileT'; o.free = 'up'; } else { o.brow = 'angry'; o.mouth = 'pressP'; o.lid = .4; o.free = 'palmUp'; } }
      if (id === 'MX' && inW(u, EV2.MX_QUEUE[0], EV2.NITRO[0] + 4)) { o.look = [.7, -.5]; if (u > EV2.JACK) { o.happy = 1; o.wide = .6; o.mouth = 'smileT'; o.free = 'up'; } else if (u > EV2.MX_PULL - .4) { o.wide = 1; o.brow = 'up'; o.free = 'fist'; } }
      if (id === 'GB' && inW(t, AT('v_GB_vulgar') - .5, ZT('v_GB_vulgar') + 1)) { o.brow = 'flat'; o.lid = .5; o.mouth = 'pressP'; o.look = [1, -.2]; }
      if (id === 'IN' && u > EV2.FUEL[0] - .2 && u < EV2.FUEL[1] + 3) { o.mouth = 'hmP'; o.brow = 'worried'; o.look = [.2, .8]; o.happy = 0; o.free = 'wheel'; }
    }
    if (s.world === 'CAN') {
      const PU = EV2.PUSH, ph = EV2.PHOTO;
      if (id === 'MX' && u > EV2.MX_DIE[0] && u < EV2.MX_DIE[1] + 3) { o.brow = 'worried'; o.wide = 1; o.free = 'open'; o.jit = [.02 * sin(t * 50), 0]; }
      if (id === 'IN' && u > EV2.IN_LEAD[0] && u < EV2.SPUTTER[0]) { o.happy = .8; o.mouth = 'smileT'; }
      if (id === 'IN' && u >= EV2.SPUTTER[0] && u < PU[0]) { o.happy = 0; o.mouth = 'hmP'; o.brow = 'worried'; o.look = [-.9, -.2]; o.free = u > EV2.IN_STOP + .5 ? 'wheel' : 'wheel'; }
      if (id === 'DE' && u > EV2.DE_ARR - 1.5 && u < PU[0]) { look(o, K, 'DE', 'IN'); o.brow = 'up'; o.mouth = 'hmP'; if (u > EV2.DE_ARR + .6) { o.lid = .3; o.mouth = 'smileT'; } }
      if (id === 'IN' && u >= PU[0] && u < ph) { look(o, K, 'IN', 'DE'); o.happy = .6; o.wide = .5; o.mouth = 'smileT'; o.free = 'up'; }
      if (id === 'DE' && u >= PU[0] && u < ph) { o.brow = 'angry'; o.mouth = 'pressP'; o.look = [1, -.1]; o.jit = [.01 * sin(t * 40), 0]; }
      if (id === 'JP' && u > PU[0] - 1 && u < ph) { o.brow = 'angry'; o.wide = 1; o.look = [1, -.1]; o.mouth = 'pressP'; o.free = 'wheel'; }   // fix4: closed (stop-list: open mouth without a line)
      if (u > ph + .5) { if (id === 'IN') { o.happy = 1; o.mouth = 'smileT'; o.free = 'up'; } if (id === 'DE') { o.happy = .7; o.mouth = 'smileT'; o.blush = .7; look(o, K, 'DE', 'IN'); } if (id === 'JP') { o.brow = 'worried'; o.mouth = 'wavyP'; o.lid = .3; } }
    }
    // fix4 (stop-list p.7 «emotion unchanged > 8 s»): every driver changes his closed mouth for 1.3 s every 6.5 s (own phase), strong beats keep theirs
    //   final 14.12: lib/squid_mouths.js swapped the changed mouth back inside its family (NG smileT 152.9–168.4 s) → the changed mouth goes out with noMix
    if (s.world !== 'POD') vary(o, t, i);
    const Ln = speaking(id, t); if (Ln) { o.mouth = { GB: 'ohP', BR: 'laughP', IN: 'ohP', JP: 'ohP', IT: 'ohP', MX: 'yellT', DE: 'gaspP', NG: 'wheeP' }[id]; o.mouthK = .6 + .4 * abs(sin((t - Ln.start) * 17 + i)); o.lid = Math.min(o.lid, .4); o.happy = Math.min(o.happy, .4); }
    else if (['gaspP', 'ohP', 'laughP', 'yellT', 'wheeP'].includes(o.mouth)) o.mouth = 'wavyP';
  }
  // per-car draw options (music, exhaust, wheel spin, wet)
  function carOpt(id, t, o, st) { const s = R.stageAt(t); if (!s) return; const u = t - s.t0, EV2 = s.EV;
    o.music = id === 'NG' ? (s.world === 'SAH' && u > 21 && u < 29 ? 1 : s.world === 'ALP' && u > EV2.BASS[0] - 1 && u < EV2.ENGULF ? 1 : s.world === 'VEG' ? .8 : .35) : 0;
    if (s.world === 'SAH' && id === 'DE' && [EV2.SPIN1, EV2.SPIN2, EV2.SPIN3, EV2.TOW].some(([a, b]) => u > a && u < b)) o.roll = t * 40;
    if (s.world === 'SAH' && id === 'DE' && u > EV2.DE_GO && u < EV2.TRAP) o.exhaust = 1;
    if (s.world === 'AMA' && R.AMA.water.at(st.x) > 0) { o.wet = 1; o.exhaust = 0; }
    if (s.world === 'VEG') o.lights = .8;
    if (s.world === 'VEG' && id === 'MX' && u > EV2.NITRO[0] && u < EV2.NITRO[1]) o.exhaust = 1;
    if (s.world === 'CAN' && id === 'IN' && u > EV2.IN_STOP - .1) o.exhaust = 0; }
  // ================= effects per car (screen space, K = { SX, SY, z, laneY, laneS, POS })
  const LENP = { GB: 330, BR: 320, IN: 240, JP: 340, IT: 210, MX: 330, DE: 350, NG: 330 };
  function carPoint(id, t, K, fx, dy) { const st = M.state(id, t), sc = laneS(st.lane) * K.z; return [K.SX(st.x) + fx * LENP[id] * sc, K.SY(laneY(st.lane) - st.h) + dy * sc]; }
  function carPre(c, id, t, st, K) { const s = R.stageAt(t); if (!s) return false; const u = t - s.t0, EV2 = s.EV, z = K.z, sc = laneS(st.lane) * z, X = K.SX(st.x), Y = K.SY(laneY(st.lane) - st.h);
    if (s.world === 'POD') return true;
    if (s.world === 'AMA' && id === 'BR') RSFX.sail(c, X, Y, sc, t, eio(seg(u, EV2.SAIL[0], EV2.SAIL[1])));
    if (s.world === 'ALP' && id === 'NG' && u > EV2.ENGULF && u < EV2.CRASH) { const R0 = 255 * sc * (.6 + .4 * eio(seg(u, EV2.ENGULF, EV2.ENGULF + .7))); RALP.snowball(c, X, Y, R0, st.x / (R0 / z), t, (x, y, r) => { FUF.ball(c, { id: 'NG', x, y, r, t, shadow: 0, wide: 1, brow: 'up', mouth: 'wavyP', mouthK: 1, look: [.2, -.3], happy: 0, jit: [.015 * sin(t * 40), 0] }); if (window.RACE_FACES) RACE_FACES.push({ id: 'NG', x, y: y - r, r, mouth: 'wavyP', brow: 'up' }); }); return true; }   // fix4: bigger ball
    if (s.world === 'ALP' && id === 'NG' && u >= EV2.CRASH && u < EV2.CRASH + .3) { burst(c, X, Y - 120 * sc, sc, u - EV2.CRASH); snowCloud(c, X, Y - 150 * sc, sc, u - EV2.CRASH); return true; }
    return false; }
  function carPost(c, id, t, st, K) {
    const s = R.stageAt(t); if (!s) return; const u = t - s.t0, EV2 = s.EV, z = K.z, sc = laneS(st.lane) * z, X = K.SX(st.x), Y = K.SY(laneY(st.lane) - st.h), P = K.POS[id];
    if (s.world === 'SAH') {
      if (id === 'DE') { const k = -st.h / 64; if (k > .02) { const G = Y - st.h * z;   // fix3: the sand up to the belly: a mound in front of the wheels, ridged, shaded
          c.fillStyle = '#C98E48'; c.beginPath(); c.ellipse(X, G + 4 * sc, 270 * sc, 30 * sc, 0, 0, TAU); c.fill();
          c.fillStyle = grad2(c, 0, G - 90 * sc * k, 0, G, '#F2C47A', '#D9A25A'); c.beginPath(); c.moveTo(X - 280 * sc, G + 6 * sc); for (let q = 0; q <= 14; q++) { const w = q / 14; c.lineTo(X + (-280 + 560 * w) * sc, G - (62 + 22 * sin(w * 9 + 1)) * sc * k * Math.sin(w * PI) ** .6); } c.lineTo(X + 280 * sc, G + 6 * sc); c.closePath(); c.fill(); c.strokeStyle = 'rgba(150,95,40,.7)'; c.lineWidth = 3 * sc; c.stroke(); }
        for (const [a, b] of [EV2.SPIN1, EV2.SPIN2, EV2.SPIN3, EV2.TOW]) if (u > a && u < b + .6) sandFountain(c, X, Y, sc, t, u - a, b - a);
        if (u > EV2.DE_GO && u < EV2.TRAP) speed(c, X - 220 * sc, Y - 120 * sc, sc, t, cl((st.v - 1200) / 1200)); }
      if (id === 'IN' && u > EV2.ROPE[0] && u < EV2.ROPE_OFF + .8) rope(c, t, u, EV2, K);
      if (id === 'MX' && u > EV2.SMELL[0] - .5 && u < EV2.SMELL[1] + .5) smell(c, t, u, EV2, K); }
    if (s.world === 'AMA') {
      const k = R.AMA.water.at(st.x); if (k > 0) RAMA.water(c, X, Y, LENP[id] * sc * 1.05, sc, t + i3(id), st.v);
      if (id === 'MX' && u > EV2.SPLASH_MX - .1 && u < EV2.SPLASH_MX + 1.4) splash(c, X, Y - 120 * sc, sc, u - EV2.SPLASH_MX);
      if (id === 'NG' && u > EV2.PADDLE[0] && P) RSFX.paddle(c, P[0] - 60 * sc, P[1] + 20 * sc, sc, t);
      if (id === 'BR' && u > EV2.SAIL[0] && u < EV2.SAIL[1] + 10) speed(c, X - 230 * sc, Y - 200 * sc, sc, t, .6);
      if (id === 'IT') monkeyFx(c, t, u, EV2, K, st, sc); }
    if (s.world === 'ALP') {
      if (id === 'DE' && u > EV2.CHAINS[0] + .8) { const S2 = RCARS.spec.DE; for (const [wx, wr] of S2.wheels) RSFX.chains(c, X + wx * sc, Y - wr * sc, wr * sc, st.x / 30 / laneS(st.lane)); if (u < EV2.CHAINS[0] + 1.4) flash(c, X, Y - 30 * sc, sc, u - EV2.CHAINS[0] - .8); }
      if (id === 'DE' && u > EV2.CHAINS[1] && u < EV2.CHAINS[1] + 6) speed(c, X - 240 * sc, Y - 100 * sc, sc, t, .8);
      if (id === 'MX' && u > EV2.TACO[0] && u < EV2.BITE + .2 && P && K.POS.GB) { const w = seg(u, EV2.TACO[0] + 2.5, EV2.BITE), a = [P[0] - 70 * sc, P[1] + 10 * sc], b = [K.POS.GB[0] + 40 * sc, K.POS.GB[1] + 50 * sc]; taco(c, lerp(a[0], b[0], eio(w)), lerp(a[1], b[1], eio(w)) - 90 * sc * sin(w * PI), 58 * sc, 1); RSFX.steam(c, lerp(a[0], b[0], eio(w)), lerp(a[1], b[1], eio(w)) - 30 * sc, sc * .6, t, 1); }
      if (id === 'GB' && P && u > EV2.BITE && u < EV2.TACO[1] + 3) { RSFX.steam(c, P[0] - 30 * sc, P[1] - 60 * sc, sc, t, 1 - seg(u, EV2.TACO[1] + 1, EV2.TACO[1] + 3)); RSFX.steam(c, P[0] + 40 * sc, P[1] - 60 * sc, sc, t + .3, 1 - seg(u, EV2.TACO[1] + 1, EV2.TACO[1] + 3)); }
      if (id === 'NG' && u > EV2.BASS[0] && u < EV2.ENGULF) { RSFX.notes(c, X, Y - 260 * sc, sc, t, 1); RSFX.rings(c, X + 60 * sc, Y - 200 * sc, sc, t, seg(u, EV2.BASS[0], EV2.BASS[0] + .5)); }
      // fix4 THE CRASH: the bus stands nose-deep in a snowdrift (the drift stays where it is), a thick snow cap on the roof (stays all stage),
      // NG climbs out through the cap (scene_race: m.climb), spiral eyes, stars; a snow explosion (clumps + a cloud) over it all
      if (id === 'NG' && u >= EV2.CRASH) { const tc = R.ALP.t0 + EV2.CRASH + .4, lc = M.laneOf('NG', tc), dx = K.SX(R.ALP.spl.NG.at(tc)), dy = K.SY(laneY(lc)), zz = laneS(lc) * z;
        snowCap(c, X, Y, sc, t, u - EV2.CRASH);
        drift(c, dx, dy, zz, u - EV2.CRASH);
        if (u < EV2.CRASH + 2.2) { if (u < EV2.CRASH + 1.4) burst(c, X, Y - 120 * sc, sc, u - EV2.CRASH); clumps(c, X, Y - 160 * sc, sc, u - EV2.CRASH); snowCloud(c, X, Y - 150 * sc, sc, u - EV2.CRASH); }
        if (u < EV2.DIZZY[1] && P) stars(c, P[0], P[1] - 70 * sc, sc, t); } }
    if (s.world === 'VEG') {
      if (id === 'MX' && u > EV2.NITRO[0] && u < EV2.NITRO[1]) { RSFX.flame(c, X - 175 * sc, Y - 40 * sc, sc, t, eio(seg(u, EV2.NITRO[0], EV2.NITRO[0] + .4)) * (1 - seg(u, EV2.NITRO[1] - .8, EV2.NITRO[1]))); speed(c, X - 260 * sc, Y - 150 * sc, sc, t, 1); }
      if (id === 'NG' && u > EV2.CRUISE[1] && u < EV2.CRUISE[1] + 4) speed(c, X - 240 * sc, Y - 130 * sc, sc, t, .8);
      if (id === 'BR' && P) RSFX.notes(c, P[0], P[1] - 60 * sc, sc * .7, t, inW(u, EV2.DANCE[0], EV2.DANCE[1]) ? 1 : 0);
      if (id === 'IN' && u > EV2.FUEL[0] && u < EV2.FUEL[1] + .5) { const a = Math.min(seg(u, EV2.FUEL[0], EV2.FUEL[0] + .25), 1 - seg(u, EV2.FUEL[1], EV2.FUEL[1] + .4)); RSFX.gauge(c, 1430, 330, 175, t, a, .02, X + 60 * sc, Y - 90 * sc); } }
    if (s.world === 'CAN') {
      if (id === 'MX' && u > EV2.MX_DIE[0] && u < EV2.MX_DIE[1] + 2) RSFX.puffs(c, X - 170 * sc, Y - 40 * sc, sc, t, 1 - seg(u, EV2.MX_DIE[1], EV2.MX_DIE[1] + 2));
      if (id === 'IN' && u > EV2.SPUTTER[0] && u < EV2.IN_STOP + .8) RSFX.puffs(c, X - 120 * sc, Y - 30 * sc, sc, t, 1);
      if (id === 'IN' && u > EV2.IN_LEAD[0] && u < EV2.IN_LEAD[1]) speed(c, X - 180 * sc, Y - 100 * sc, sc, t, .7);
      if (id === 'DE' && u > EV2.PUSH[0] && u < EV2.PHOTO) { const p = carPoint('DE', t, K, .5, -40); RSFX.puffs(c, X - 200 * sc, Y - 30 * sc, sc * 1.4, t, 1);
        c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6 * sc; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { const a = -.7 + k * .7, r0 = 40 * sc, r1 = (80 + 20 * Math.sin(t * 20 + k)) * sc; c.beginPath(); c.moveTo(p[0] + Math.cos(a) * r0, p[1] - 40 * sc + Math.sin(a) * r0); c.lineTo(p[0] + Math.cos(a) * r1, p[1] - 40 * sc + Math.sin(a) * r1); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 3; k++) { const ph = (t * 3 + k / 3) % 1; c.beginPath(); c.arc(p[0] - 300 * sc - 80 * sc * ph, Y - 10 * sc - 20 * sc * ph, (10 + 14 * ph) * sc, 0, TAU); c.fill(); } } }
  }
  const grad2 = (c, x0, y0, x1, y1, a, b) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const i3 = id => IDS.indexOf(id) * .37;
  // ---- the effect helpers
  function sandFountain(c, X, Y, sc, t, u, dur) { const fade = 1 - seg(u, dur, dur + .6);
    for (let i = 0; i < 60; i++) { const h1 = hash(i * 1.3), ph = (u * (1.4 + h1) + hash(i * 2.9)) % 1, w = i % 2 ? -120 : 110, vx = -(300 + 500 * hash(i * 4.4)), vy = 520 + 420 * hash(i * 5.7);
      const x = X + w * sc + vx * ph * sc * .55, y = Y - 10 * sc - (vy * ph - 700 * ph * ph) * sc * .55; c.fillStyle = `rgba(${220 + 30 * h1 | 0},${168 + 30 * h1 | 0},${96 + 20 * h1 | 0},${(1 - ph) * .9 * fade})`; c.beginPath(); c.arc(x, y, (5 + 7 * hash(i * 7.7)) * sc * (1 + ph), 0, TAU); c.fill(); }
    c.fillStyle = `rgba(230,190,120,${.35 * fade})`; for (const w of [-120, 110]) { c.beginPath(); c.ellipse(X + (w - 90) * sc, Y - 40 * sc, 120 * sc, 60 * sc, -.4, 0, TAU); c.fill(); } }
  function speed(c, x, y, s, t, k) { if (k <= 0) return; c.save(); c.strokeStyle = `rgba(255,255,255,${.8 * k})`; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const yy = y + (i - 4) * 18 * s, L2 = (140 + 180 * hash(i + Math.floor(t * 12))) * s; c.lineWidth = (3 + 3 * hash(i)) * s; c.beginPath(); c.moveTo(x, yy); c.lineTo(x - L2, yy); c.stroke(); } c.restore(); }
  function splash(c, X, Y, sc, u) { const k = 1 - seg(u, .6, 1.4); for (let i = 0; i < 40; i++) { const a = -PI / 2 + (hash(i) - .5) * 2.2, v = (300 + 500 * hash(i * 3)) * sc, x = X + cos(a) * v * u, y = Y + sin(a) * v * u + 900 * sc * u * u; c.fillStyle = `rgba(190,225,205,${.85 * k})`; c.beginPath(); c.arc(x, y, (6 + 8 * hash(i * 5)) * sc, 0, TAU); c.fill(); } }
  function burst(c, X, Y, sc, u) { const k = 1 - seg(u, .5, 1.4); for (let i = 0; i < 26; i++) { const a = hash(i) * TAU, r = (80 + 420 * eio(cl(u / .6)) * (.5 + .5 * hash(i * 2))) * sc, x = X + cos(a) * r, y = Y + sin(a) * r * .6, R2 = (30 + 40 * hash(i * 3)) * sc * (1 - .5 * u);
      c.fillStyle = `rgba(110,135,175,${.9 * k})`; c.beginPath(); c.arc(x + R2 * .15, y + R2 * .15, R2, 0, TAU); c.fill(); c.fillStyle = `rgba(255,255,255,${k})`; c.beginPath(); c.arc(x, y, R2, 0, TAU); c.fill(); c.strokeStyle = `rgba(30,40,62,${.8 * k})`; c.lineWidth = 3 * sc; c.beginPath(); c.arc(x, y, R2, -2.8, -.3); c.stroke(); } }
  // fix4: the crash pieces (screen space; X, Y = the car's ground point, s = its scale)
  const SNOWLN = 'rgba(30,40,62,.85)';
  function lumpy(c, pts, base, s) { c.beginPath(); c.moveTo(pts[0][0], base); for (const [x, y] of pts) c.lineTo(x, y); c.lineTo(pts[pts.length - 1][0], base); c.closePath(); }
  function snowCap(c, X, Y, s, t, v) {   // the bus roof (car y −190) under a thick lumpy cap; the front part is lower: NG sits in it
    const k = eio(cl(v / .25)), P = [], N = 26; for (let i = 0; i <= N; i++) { const w = i / N, x = -178 + 360 * w, front = cl((x - 40) / 120), h = (62 - 24 * front + 9 * sin(w * 23 + 1) + 5 * sin(w * 41)) * k * Math.sin(PI * w) ** .5; P.push([X + x * s, Y + (-188 - h) * s]); }
    c.fillStyle = grad2(c, 0, Y - 290 * s, 0, Y - 186 * s, '#FFFFFF', '#D4E2F2'); lumpy(c, P, Y - 184 * s, s); c.fill();
    c.strokeStyle = SNOWLN; c.lineWidth = 4 * s; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    for (let i = 0; i < 7; i++) { const x = X + (-160 + 52 * i + 10 * hash(i)) * s, L2 = (14 + 22 * hash(i * 3.1)) * s * k; c.fillStyle = '#F4F8FD'; c.beginPath(); c.moveTo(x - 11 * s, Y - 188 * s); c.lineTo(x + 11 * s, Y - 188 * s); c.lineTo(x + 7 * s, Y - 188 * s + L2); c.arc(x, Y - 188 * s + L2, 7 * s, 0, PI); c.closePath(); c.fill(); c.lineWidth = 2.5 * s; c.stroke(); }
    c.fillStyle = 'rgba(160,185,215,.55)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(X + (-150 + 55 * i) * s, Y - (236 - 10 * hash(i)) * s, 7 * s, 0, TAU); c.fill(); } }
  function drift(c, X, Y, s, v) {   // the snowdrift the bus is stuck in: low at the back, a high heap over the nose and the front wheel
    const k = eio(cl(v / .3)), P = [], N = 30; for (let i = 0; i <= N; i++) { const w = i / N, x = -260 + 640 * w, hump = Math.exp(-(((x - 150) / 150) ** 2)), h = (34 + 140 * hump + 12 * sin(w * 19) + 7 * sin(w * 37 + 2)) * k * Math.sin(PI * w) ** .45; P.push([X + x * s, Y + (12 - h) * s]); }
    c.fillStyle = grad2(c, 0, Y - 200 * s, 0, Y + 14 * s, '#FFFFFF', '#C3D4E8'); lumpy(c, P, Y + 14 * s, s); c.fill();
    c.strokeStyle = SNOWLN; c.lineWidth = 5 * s; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    c.strokeStyle = 'rgba(150,175,210,.7)'; c.lineWidth = 3 * s; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(X + (40 + 60 * i) * s, Y - (40 + 25 * (i % 2)) * s, (40 + 10 * i) * s, -2.6, -1.2); c.stroke(); } }
  function clumps(c, X, Y, s, u) { const k = 1 - seg(u, 1.4, 2.2); if (k <= 0) return;
    for (let i = 0; i < 22; i++) { const a = -PI / 2 + (hash(i * 1.7) - .5) * 2.6, v0 = (500 + 700 * hash(i * 2.3)) * s, x = X + cos(a) * v0 * u, y = Y + sin(a) * v0 * u + 1100 * s * u * u, R2 = (14 + 20 * hash(i * 4.1)) * s;
      c.fillStyle = `rgba(255,255,255,${k})`; c.beginPath(); c.arc(x, y, R2, 0, TAU); c.fill(); c.strokeStyle = `rgba(30,40,62,${.8 * k})`; c.lineWidth = 2.5 * s; c.stroke(); } }
  function snowCloud(c, X, Y, s, u) { const k = 1 - seg(u, .3, 1.3); if (k <= 0) return;
    for (let i = 0; i < 12; i++) { const a = hash(i * 3.3) * TAU, d = (60 + 260 * eio(cl(u / .9))) * s * (.5 + .5 * hash(i)), R2 = (90 + 170 * eio(cl(u / 1.2))) * s * (.6 + .4 * hash(i * 2)); c.fillStyle = `rgba(245,249,255,${.72 * k})`; c.beginPath(); c.arc(X + cos(a) * d, Y + sin(a) * d * .55 - 40 * s * u, R2, 0, TAU); c.fill(); } }
  function flash(c, X, Y, sc, u) { if (u < 0) return; const k = 1 - seg(u, 0, .6); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,255,255,${.8 * k})`; RWC.star(c, X, Y, 160 * sc, 50 * sc, 8); c.fill(); c.restore(); }
  function stars(c, x, y, sc, t) { for (let k = 0; k < 4; k++) { const a = t * 4 + k * TAU / 4; c.fillStyle = '#FFE14D'; RWC.star(c, x + cos(a) * 70 * sc, y + sin(a) * 18 * sc, 14 * sc, 6 * sc); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5 * sc; c.stroke(); } }
  // the tow rope: from India's back to Germany's nose; thrown in an arc, slack, then taut while towing
  function rope(c, t, u, EV2, K) { const pIN = carPoint('IN', t, K, -.5, -60), pDE = carPoint('DE', t, K, .5, -40);
    const thr = seg(u, EV2.ROPE[0], EV2.ROPE[1]), taut = eio(seg(u, EV2.TOW[0] - .3, EV2.TOW[0] + .2)) * (1 - seg(u, EV2.ROPE_OFF - .3, EV2.ROPE_OFF));
    const end = thr < 1 ? [lerp(pIN[0], pDE[0], eio(thr)), lerp(pIN[1], pDE[1], eio(thr)) - 160 * K.z * sin(thr * PI)] : pDE;
    if (u > EV2.ROPE_OFF) { end[0] = pDE[0]; end[1] = pDE[1] + 30 * K.z; }
    const sag = (1 - taut) * 70 * K.z + 6 * K.z, mx = (pIN[0] + end[0]) / 2, my = (pIN[1] + end[1]) / 2 + sag;
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 17 * K.z; c.beginPath(); c.moveTo(pIN[0], pIN[1]); c.quadraticCurveTo(mx, my, end[0], end[1]); c.stroke();
    c.strokeStyle = '#E0B060'; c.lineWidth = 10 * K.z; c.stroke(); c.strokeStyle = 'rgba(120,70,20,.6)'; c.lineWidth = 2 * K.z; c.setLineDash([8 * K.z, 8 * K.z]); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#9AA0AC'; c.strokeStyle = INK; c.lineWidth = 3 * K.z; c.beginPath(); c.arc(end[0], end[1], 9 * K.z, 0, TAU); c.fill(); c.stroke(); }
  function smell(c, t, u, EV2, K) { const a = carPoint('MX', t, K, -.4, -150), b = K.POS.IT; if (!b) return; const k = Math.min(seg(u, EV2.SMELL[0] - .5, EV2.SMELL[0] + .4), 1 - seg(u, EV2.SMELL[1], EV2.SMELL[1] + .5));
    for (let j = 0; j < 3; j++) { c.strokeStyle = `rgba(255,235,200,${.75 * k})`; c.lineWidth = 7 * K.z; c.lineCap = 'round'; c.beginPath();
      for (let q = 0; q <= 30; q++) { const w = q / 30, x = lerp(a[0], b[0] + 60 * K.z, w), y = lerp(a[1] - 30 * j * K.z, b[1] - 40 * K.z, w) + 24 * K.z * sin(w * 9 + t * 5 + j * 2); q ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      const w = ((t * .35 + j / 3) % 1), x = lerp(a[0], b[0], w), y = lerp(a[1] - 30 * j * K.z, b[1] - 40 * K.z, w) + 24 * K.z * sin(w * 9 + t * 5 + j * 2) - 18 * K.z; taco(c, x, y, 20 * K.z, k); } }
  function taco(c, x, y, s, a = 1) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.fillStyle = '#F2C14E'; c.strokeStyle = INK; c.lineWidth = s * .14; c.beginPath(); c.arc(0, 0, s, PI, TAU); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#4CAF50'; c.beginPath(); c.ellipse(0, -s * .1, s * .8, s * .2, 0, 0, TAU); c.fill(); c.fillStyle = '#E53935'; for (const q of [-.4, .1, .5]) { c.beginPath(); c.arc(q * s, -s * .15, s * .14, 0, TAU); c.fill(); } c.restore(); }
  // the monkey: hangs from a branch over the river at Italy's stop; snatches the espresso, sniffs, grimaces, throws it into the river
  function monkeyFx(c, t, u, EV2, K, st, sc) { const m0 = EV2.MONKEY, sn = EV2.SNATCH, sf = EV2.SNIFF, th = EV2.THROW; if (u < m0 - 1.5 || u > th[1] + 2.5) return;
    const P = K.POS.IT; if (!P) return; const bx = K.SX(R.AMA.spl.IT.at(R.AMA.t0 + sn[0]) + 330), by = K.SY(laneY(st.lane) - 640);
    const reach = Math.min(seg(u, sn[0] - .5, sn[0]), 1 - seg(u, sn[1], sn[1] + .5)), tx = P[0] - bx, hasCup = u >= sn[0] + .2;
    // the cup in Italy's hand before the snatch
    if (!hasCup) RSFX.cup(c, P[0] - 70 * sc, P[1] + 20 * sc, 17 * sc, 0);
    const cupTilt = u > th[0] ? -2.4 * eio(seg(u, th[0], th[0] + .5)) : 0;
    RSFX.monkey(c, bx, by, sc * .95, t, { reach: reach * .35, dx: 0, armX: lerp(-56 * sc, Math.max(-260 * sc, tx * .9), reach), armY: lerp(30 * sc, 150 * sc, reach), cup: hasCup && u < th[0] + .5, cupTilt, sniff: seg(u, sf[0], sf[0] + .3) * (1 - seg(u, sf[1], sf[1] + .2)), yuck: u > sf[0] + .9 && u < th[1] + 1.5 ? 1 : 0, lx: -.6, ly: .8 });
    if (u > th[0] + .4 && u < th[1] + 1.2) { const w = seg(u, th[0] + .4, th[1] + .6); RSFX.cup(c, bx - 60 * sc - 500 * sc * w, by + 60 * sc - 300 * sc * sin(w * PI) + 500 * sc * w * w, 17 * sc, w * 9); if (w > .95) splash(c, bx - 560 * sc, by + 260 * sc, sc * .6, u - th[1] - .5); } }
  // ================= the interface: plates, progress range, overlays
  const PLATES = [[S.SAH, 'STAGE 2', 'SAHARA', '#FFB347'], [S.AMA, 'STAGE 3', 'AMAZON', '#5BE08A'], [S.ALP, 'STAGE 4', 'ALPS', '#BFE6FF'], [S.VEG, 'STAGE 5', 'LAS VEGAS', '#FF6BD6'], [S.CAN, 'FINAL STAGE', 'GRAND CANYON', '#FF8A4C']];
  function stageLabel(t) { const s = R.stageAt(t); return s ? s.name : null; }
  function progressRange(t) { const s = R.stageAt(t); if (!s || !s.spl || s.world === 'POD') return null; const xs = IDS.map(id => s.spl[id].at(s.t0)), xe = IDS.map(id => s.spl[id].at(s.t1)); return [Math.min(...xs), s.world === 'CAN' ? R.CAN.FINX : Math.max(...xe) + 400]; }
  const hideTable = t => t >= E.CAN.FREEZE[0] || (t > E.VEG.FUEL[0] - .2 && t < E.VEG.FUEL[1] + .3);
  // fix4 (stop-list p.5: the row «8» on Britain's face): the table fades out (0.35 s) while a driver's face is under the table box (x 96–376, y 140–412)
  const faceIn = (t, x0, x1, y0, y1) => { const c = camAt(t); for (const id of IDS) { const st = M.state(id, t), z = c.z, r = RCARS.spec[id].r * laneS(st.lane) * z, X = 960 + (faceX(id, t) - c.x) * z, Y = 540 + (faceY(id, t) - c.y) * z;
    if (X > x0 - 1.2 * r && X < x1 + 1.2 * r && Y > y0 - 1.2 * r && Y < y1 + 1.5 * r) return true; } return false; };
  const faceUnder = t => faceIn(t, 96, 376, 140, 412);
  const fadeBy = (t, f) => { let d = 1; for (let k = -7; k <= 7; k++) { const q = t + k * .05; if (q >= T0 && f(q)) d = Math.min(d, Math.abs(k) * .05); } return d >= .35 ? 1 : d / .35; };
  const tableAlpha = t => fadeBy(t, faceUnder);
  const markAlpha = t => fadeBy(t, q => faceIn(q, 1429, 1803, 123, 144));   // final 14.12: «FICTIONAL STORY · NOT REAL» over NG's face at 81.7–83.7 s
  // final2 14.12 (stop-list p.5: «NIGERIA» on NG's face 311.6–312.1 s): a row sliding OUT of the table (x up to ~690) fades while a face is beside the table
  //   y to 600, not 412: at 311.8–312.1 faceY() is ~150 px under the drawn face (NG bounced up), the tight box missed it
  const outAlpha = (t, rowOut) => fadeBy(t, q => rowOut(q) && faceIn(q, 376, 690, 140, 600));
  function hud(c, t, K) {
    for (const [t0, a, b, col] of PLATES) K.plate(c, t, t0 + .15, t0 + 3.4, k => { c.save(); c.translate(1110, 280); c.scale(.6 + .4 * k, .6 + .4 * k); c.fillStyle = 'rgba(14,18,32,.8)'; c.beginPath(); c.roundRect(-460, -90, 920, 180, 26); c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
      ART.txt(c, a, 0, -34, { size: 50, stroke: 12, fill: col }); ART.txt(c, b, 0, 34, { size: 76, stroke: 16, fill: '#FFFFFF' }); c.restore(); });
    const LK = E.AMA.LIKE; if (t > LK[0] && t < LK[1]) RSFX.likePlate(c, t, Math.min(1, 1 - seg(t, LK[1] - .4, LK[1])), t - LK[0]);
    for (const s of R.STAGES) { const u = t - s.t0; if (u > -.35 && u < .35) { const k = (u + .35) / .7, x = lerp(-900, 2820, eio(k)); c.save(); c.fillStyle = { SAH: '#FFD38A', AMA: '#8BE0A0', ALP: '#FFFFFF', VEG: '#C04BFF', CAN: '#FF9A5C', POD: '#FFD23C' }[s.world];
      c.beginPath(); c.moveTo(x - 700, 0); c.lineTo(x + 500, 0); c.lineTo(x + 100, 1080); c.lineTo(x - 1100, 1080); c.closePath(); c.fill(); c.restore(); } } }
  // overlays over the world: the photo finish (flash, frame, label), the result plate, the podium
  function over(c, t, K) { const tr = window.RACE_TREAL ?? t;
    if (tr >= FR[0] - .01 && tr < S.POD) { const u = tr - FR[0]; if (u < FR[1] - FR[0]) { c.save(); c.fillStyle = 'rgba(40,30,20,.25)'; c.fillRect(0, 0, 1920, 1080); c.restore(); } RSFX.photo(c, tr, u, u < FR[1] - FR[0] + .2); }
    const RS = E.CAN.RESULT; if (tr > RS[0] && tr < S.POD) RSFX.result(c, tr, Math.min(1, 1 - seg(tr, S.POD - .4, S.POD)), tr - RS[0], [['1', 'IN', 'INDIA', '#FFD23C'], ['2', 'DE', 'GERMANY', '#D8DEE8'], ['3', 'JP', 'JAPAN', '#E09A5A']]);
    if (tr >= S.POD) podium(c, tr, K); }
  // ================= the podium: IN (1, middle) · DE (2, left) · JP (3, right), medals UNDER the faces; Britain's bus arrives last with the cup
  const POD_POS = { IN: [960, 772, 118, '#FFD23C', '1'], DE: [700, 852, 104, '#D8DEE8', '2'], JP: [1220, 902, 100, '#E09A5A', '3'] };   // y = the ball's bottom (FUF.ball) = the block's top
  function podium(c, t, K) { const u = t - S.POD, P = R.POD.EV;
    window.RACE_PODIUM = [];
    for (const id of ['DE', 'JP', 'IN']) { const [x, y, r, col, n] = POD_POS[id], hop = 10 * Math.max(0, sin(t * 5 + x)), o = podMood(id, t);
      if (!speaking(id, t)) vary(o, t + 1.1, IDS.indexOf(id));   // final 14.12: podium faces 480.8–492.5 s unchanged > 8 s
      FUF.ball(c, { id, x, y: y - hop, r, t, shadow: 0, look: o.look, lid: o.lid, brow: o.brow, happy: o.happy, wide: o.wide, mouth: o.mouth, pool: o.pool, mouthK: o.mouthK, blush: o.blush, flagO: id === 'JP' ? { disc: .25 } : undefined, ...(id === 'JP' ? { deep: .03, dark: .3 } : {}) });
      RSFX.medal(c, x, y - hop - r, r, col, n);
      if (window.RACE_FACES) RACE_FACES.push({ id, x, y: y - hop - r, r, mouth: o.mouth, brow: o.brow });
      if (o.free === 'up') FUF.glove(c, x - r * .9, y - hop - r * .8, x - r * 1.25, y - hop - r * 1.9 + 8 * sin(t * 10), .42 * r, .5, 'open', {}); }
    // Britain's bus: drives in from the left along the front, stops, the driver raises the cup
    const ga = P.GB_ARR, w = eio(seg(u, ga[0], ga[1])); if (u > ga[0]) { const X = lerp(-500, 420, w), Y = 1040, s = .95, o = podMood('GB', t);
      c.save(); c.translate(X, Y); RCARS.draw(c, 'GB', { t, s, roll: X / 30 / s, bob: .8 * sin(t * 31), pitch: 0, wet: 0, lights: 0, exhaust: w < 1 ? .5 : .2, music: 0, top: c2 => { const S2 = RCARS.spec.GB, r = S2.r, cx = S2.seat[0], cy = S2.seat[1] - r; if (u > ga[1] - .4) { FUF.glove(c2, cx + .7 * r, cy + .1 * r, cx + 1.05 * r, cy - 1.0 * r, .42 * r, -.3, 'pinch', {}); RSFX.cup(c2, cx + 1.1 * r, cy - 1.15 * r, .32 * r, 0); } } },
        (c2, sx, sy, rr) => { FUF.ball(c2, { id: 'GB', x: sx, y: sy, r: rr, t, shadow: 0, look: o.look, lid: o.lid, brow: o.brow, happy: o.happy, mouth: o.mouth, mouthK: o.mouthK });
          if (window.RACE_FACES) { const Tm = c2.getTransform(); RACE_FACES.push({ id: 'GB', x: Tm.a * sx + Tm.e, y: Tm.d * (sy - rr) + Tm.f, r: rr * Tm.a, mouth: o.mouth, brow: o.brow }); } });
      c.restore(); }
  }
  // podium moods (+ the speaking mouth)
  function podMood(id, t) { const o = { look: [0, .1], lid: 0, brow: 'up', happy: .8, wide: 0, mouth: 'smileT', mouthK: 1, blush: 0, free: null };
    if (id === 'IN') { o.happy = 1; o.free = ((t * .5) % 1) < .5 ? 'up' : null; o.look = [-.6, 0]; }
    if (id === 'DE') { o.happy = .6; o.blush = .8; o.look = [.7, 0]; o.lid = .2; }
    if (id === 'JP') { o.happy = .5; o.lid = .3; o.look = [-.6, 0]; }
    if (id === 'GB') { o.lid = .45; o.happy = .5; o.look = [.6, -.3]; o.mouth = 'smugP'; }
    const Ln = speaking(id, t); if (Ln) { o.mouth = { GB: 'ohP', IN: 'ohP', DE: 'gaspP' }[id] || 'ohP'; o.mouthK = .6 + .4 * abs(sin((t - Ln.start) * 17)); o.happy = Math.min(o.happy, .4); }
    return o; }
  return { T0, on, warp, PLAN, CAM: SH, camAt, back, front, mood, carOpt, carPre, carPost, hud, over, hideTable, tableAlpha, markAlpha, outAlpha, faceIn, stageLabel, progressRange, speaking, lineOf, laneY, laneS, carPoint, taco, speech };
})();
