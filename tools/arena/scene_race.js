// tools/arena/scene_race.js — long_race_probe («ГОНКА ЧЕРЕЗ МИР», ENGINE_race.md): start + stage 1 rainy London, ~64 s.
// The model (positions, order, jumps) is tools/arena/race_model.js (RMODEL); the cars tools/arena/race_cars.js (RCARS); London tools/arena/race_london.js (RLON).
// Here: the camera (wide on the pack, steps to the heroes), the drivers (countryballs from the library, theme 'race': alive, emotions, mouths only
// while speaking, gaze to the action, hands on the wheel or doing the beat), the beats (Italy's espresso, the pass on the back wheel, the puddle,
// the bridge, the tea), the effects (splash, speed lines, exhaust, backfire, music notes, drips) and the interface (table of places = order by x,
// stage progress bar, PICK YOUR RACER, the stage plate, the countdown lights, «FICTIONAL STORY · NOT REAL»).
//   RACE.draw(c, t, ks)  ks = output width / 1920.   window.RACE_SPEECH = [{ who, start, end, text }] (written by sound_race_probe.mjs) or the plan below.
window.RACE = (() => {
  const { cl, lerp, INK } = ART, TAU = Math.PI * 2, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const M = RMODEL, T = M.T, eio = M.eio, seg = M.seg, eo = u => 1 - Math.pow(1 - u, 3);
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const IDS = M.IDS, IX = Object.fromEntries(IDS.map((id, i) => [id, i]));
  // ================= the lines (plan; the voice pass replaces them with the measured ones)
  const PLAN = [['EARTH', .30, 6.19, 'Welcome to the World Grand Race! Eight countries, five worlds, one finish line — at the Grand Canyon!'], ['EARTH', 6.65, 2.14, 'Pick your racer in the comments — now!'],
    ['IT', 8.95, 1.97, 'I pick myself. Obviously.'], ['DE', 11.05, 2.18, 'Engines checked. Tires checked.'], ['JP', 13.40, 1.98, 'I arrived forty minutes early.'], ['NG', 15.55, 1.14, 'Turn up the music!'],
    ['EARTH', 17.54, 3.0, 'Three... two... one... go!'], ['IT', 20.95, 1.58, 'Wait — my espresso!'], ['EARTH', 22.70, 1.64, 'Italy is still drinking coffee!'], ['IT', 25.30, 1.58, "Calma! I'm coming!"],
    ['EARTH', 29.0, 3.59, "Stage one: London. It's raining. Of course it's raining."], ['GB', 32.8, 1.45, 'Lovely weather today!'], ['BR', 34.45, 3.84, 'This is not weather. This is a shower!'],
    ['MX', 38.70, 1.18, 'Sorry, amigo!'], ['DE', 40.05, 3.42, 'My car was clean. Was.'], ['EARTH', 43.6, 2.19, 'Tower Bridge is opening! Jump or wait!'], ['JP', 45.95, 3.06, 'I will wait. Rules are rules.'],
    ['NG', 49.10, 1.27, 'Hold your seats!'], ['IT', 52.45, 1.88, 'Mamma mia, bellissimo!'], ['GB', 55.5, 2.99, "Bong... four o'clock. Tea time."], ['EARTH', 58.75, 3.59, 'Britain stopped for tea. In the middle of a race.'],
    ['BR', 62.5, 1.38, 'Bring me one too!']].map(([who, start, d, text]) => ({ who, start, end: start + d, text }));
  const PLAN_ALL = window.RSTG ? PLAN.concat(RSTG.PLAN) : PLAN;   // long_race_1: + the stages' lines (race_stages_scene.js)
  const speech = () => window.RACE_SPEECH || PLAN_ALL;
  const ST = t => window.RSTG && RSTG.on(t);
  const speakingNow = (id, t) => speech().find(L => L.who === id && t >= L.start - .03 && t <= L.end + .03);
  // ================= the camera: segments [t0, target(t) → {x, y, z}, step]; between segments a step (ease in-out over `step` s)
  const CX = t => { const xs = IDS.filter(id => id !== 'IT' || t > 26.4).map(id => M.xOf(id, t)); return (Math.min(...xs) + Math.max(...xs)) / 2; };
  const X = id => t => M.xOf(id, t);
  const CAM = [
    [0, t => ({ x: 900, y: 560, z: 1 }), 0],
    [8.85, t => ({ x: M.GRID.IT + 40, y: 680, z: 1.6 }), .45],                 // Italy: «I pick myself»
    [10.95, t => ({ x: M.GRID.DE + 30, y: 760, z: 1.6 }), 0],   // fix1: a cut (the pan hid DE at 11.1)                  // Germany
    [13.35, t => ({ x: (M.GRID.JP + M.GRID.NG) / 2 + 20, y: 700, z: 1.35 }), .4], // Japan + Nigeria (front row)
    [17.2, t => ({ x: 960, y: 560, z: 1 }), .45],                               // the countdown, wide
    [20.3, t => ({ x: M.GRID.IT + 180, y: 690, z: 1.45 }), .4],                  // Italy left on the grid with the espresso
    [24.45, t => ({ x: Math.max(M.GRID.IT + 180, M.xOf('IT', t) + 320), y: lerp(690, 560, seg(t, 24.6, 26.2)), z: lerp(1.45, 1, eio(seg(t, 24.6, 26.2))) }), .2],   // follow Italy, open up
    [26.3, t => ({ x: CX(t) + 60, y: 560, z: 1 }), .5],                         // the pack, Italy passes everybody
    [34.3, t => ({ x: Math.min(CX(t) + 60, M.xOf('BR', t) + 620), y: 560, z: 1 }), .4],   // fix1: Brazil stays in the frame for «a shower!»
    [38.25, t => ({ x: (M.xOf('MX', t) + M.xOf('DE', t)) / 2 + 60, y: 770, z: 1.5 }), .35],   // the puddle: Mexico splashes Germany
    [43.35, t => ({ x: Math.min(CX(t) + 280, M.BX - 200), y: 540, z: 1 }), .45],             // the pack reaches the bridge, the leaves rise
    [45.75, t => ({ x: M.xOf('JP', t) + 140, y: 760, z: 1.45 }), .4],                         // Japan brakes at the edge
    [48.55, t => ({ x: Math.max(Math.min(M.BX + 700, M.xOf('NG', t) + 420), M.xOf('IT', t) + 200), y: 520, z: 1 }), .45],   // fix1: NG in the frame for «Hold your seats!», then follow IT's flight                                    // the bridge, wide: both jumps
    [55.0, t => ({ x: M.xOf('GB', Math.min(t, T.GB_STOP + 2)) + 40, y: 560, z: lerp(1.5, 1.8, eio(seg(t, 58.6, 61.2))) }), .45],   // the tea, Big Ben behind; fix3: y 500 → 560, the near lane (IN/DE/JP faces) was cut by the bottom edge 55.3–58.1
    [62.35, t => ({ x: M.xOf('BR', t) + 60, y: 680, z: 1.4 }), 0] ];   // cut to Brazil (far ahead): «Bring me one too!»
  function camAt(t) { if (ST(t)) return RSTG.camAt(t); let k = 0; while (k + 1 < CAM.length && t >= CAM[k + 1][0]) k++;
    const cur = CAM[k][1](t), [t0, , step] = CAM[k]; if (k === 0 || t >= t0 + step) return cur;
    const prev = CAM[k - 1][1](t), u = eio(seg(t, t0, t0 + step)); return { x: lerp(prev.x, cur.x, u), y: lerp(prev.y, cur.y, u), z: lerp(prev.z, cur.z, u) }; }
  // ================= helpers: lanes, the rain, the clock
  const laneY = ln => { const L = RLON.LANES, i = Math.min(1, Math.floor(ln)), u = ln - i; return lerp(L[i].y, L[Math.min(2, i + 1)].y, u); };
  const laneS = ln => { const L = RLON.LANES, i = Math.min(1, Math.floor(ln)), u = ln - i; return lerp(L[i].s, L[Math.min(2, i + 1)].s, u); };
  const rainK = t => ST(t) ? 0 : eio(seg(t, T.RAIN, T.RAIN + 1.0));
  const blink = (i, t) => { const p = 2.8 + 2.2 * hash(i * 3.3), u = (t + hash(i * 7.1) * p) % p; return u < .13 ? sin(u / .13 * PI) : 0; };
  const BASE = { GB: ['smugP', 'up'], BR: ['smileT', 'up'], IN: ['hmP', 'sly'], JP: ['flatP', 'flat'], IT: ['smugP', 'sly'], MX: ['tightT', 'angry'], DE: ['pressP', 'flat'], NG: ['smileT', 'up'] };
  // the sleeves (a driving jacket per country) — gloves without them read as white sticks
  const SLV = { GB: '#22306A', BR: '#1C9A48', IN: '#F08A1C', JP: '#C8213A', IT: '#2E8A48', MX: '#0E7A3E', DE: '#3A3A44', NG: '#14864A' };
  const OPEN = { GB: 'ohP', BR: 'laughP', IN: 'ohP', JP: 'ohP', IT: 'ohP', MX: 'yellT', DE: 'gaspP', NG: 'wheeP' };
  // world → screen (road layer)
  let CAMNOW = { x: 0, y: 540, z: 1 };
  const SX = x => 960 + (x - CAMNOW.x) * CAMNOW.z, SY = y => 540 + (y - CAMNOW.y) * CAMNOW.z;
  // where a car's driver is on screen (for gaze)
  const POS = {};
  // ================= one driver's mood at t: face + hands { steer: true|false, free: null | { kind, at:[x,y] local, a } }
  function mood(id, t, st) {
    const i = IX[id], [m0, b0] = BASE[id], o = { mouth: m0, brow: b0, browK: 1, look: [.7, -.05], lid: 0, wide: 0, happy: 0, squint: 0, fear: 0, sweat: 0, jit: [0, 0], rot: 0, sx: 1, sy: 1, steer: true, free: 'wheel', wet: 0 };
    const rain = rainK(t);
    if (rain > .3 && id !== 'GB') o.squint = .35 * rain;
    // the grid: revving, eager; looks at the speaker
    if (t < T.GO) { o.look = [.6, -.1]; }
    // the countdown: everybody tense, forward, brows down; at GO a jolt
    if (t >= T.LIGHTS[0] - .1 && t < T.GO + .6 && id !== 'IT') { o.brow = 'angry'; o.mouth = ['tightT', 'clenchP', 'pressP', 'puffP'][i % 4] === 'clenchP' ? 'tightT' : ['tightT', 'pressP', 'puffP', 'flatP'][i % 4]; o.look = [1, 0]; o.wide = t >= T.GO ? .6 : 0; }
    // the look at whoever speaks (a nearby car) — not while the hero beat overrides it
    const S = speech().find(L => t >= L.start && t <= L.end + .4 && L.who !== id && POS[L.who]);
    if (S && POS[id]) { const p = POS[S.who], q = POS[id], dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || 1; if (d < 900) o.look = [cl(dx / d * 1.1, -1, 1), cl(dy / d * .8, -1, 1)]; }
    // long_race_1: the stages have their own beats (race_stages_scene.js)
    if (ST(t)) { RSTG.mood(id, t, o, st, { POS }); o.lid = Math.max(o.lid, blink(i, t)); return o; }
    // ---- the beats
    if (id === 'IT') {
      if (t < T.GO + .95) { o.cup = 'hand'; o.free = 'cup'; o.mouth = 'smugP'; o.lid = .35; if (t >= T.GO - .6) { o.cup = 'sip'; o.lid = 1; o.happy = .0; o.mouth = 'puffP'; } }   // sipping right through the GO
      if (t >= T.GO + .95 && t < T.IT_GO - .2) { const u = t - (T.GO + .95); o.cup = 'hand'; o.free = 'cup'; o.wide = 1; o.brow = 'up'; o.look = [1, -.1]; o.sweat = u > .8 ? 1 : 0; o.mouth = 'wavyP'; o.jit = u < .4 ? [.02 * sin(t * 70), 0] : [0, 0]; }
      if (t >= T.IT_GO - .7 && t < T.IT_GO) { o.cup = 'stow'; o.free = 'cup'; o.brow = 'angry'; o.mouth = 'tightT'; }
      if (t >= T.IT_GO && t < 29.2) { o.cup = 'holder'; o.brow = 'sly'; o.mouth = 'smugP'; o.lid = .3; o.free = t > 25.0 && t < 28.8 ? 'pinch' : 'wheel'; o.look = [-.6, 0]; o.wheelie = eio(seg(t, T.IT_GO + .05, T.IT_GO + .5)) * (1 - eio(seg(t, 28.6, 29.2))); }
      if (t >= 29.2) o.cup = 'holder';
      if (t >= 33.2 && t < 35.8) { o.look = [.9, -.2]; o.brow = 'worried'; o.mouth = 'hmP'; }   // Japan, then Nigeria pass him
      const J = M.JUMP.IT; if (t >= J.t0 - .3 && t < J.tLand + .8) { o.wheelie = Math.max(o.wheelie || 0, eio(seg(t, J.hinge - .2, J.tL)) * (1 - eio(seg(t, J.tLand + .1, J.tLand + .7)))); o.brow = 'up'; o.mouth = 'smugP'; o.happy = t > J.tL && t < J.tLand ? .8 : 0; o.free = t > J.tL - .1 && t < J.tLand ? 'up' : 'wheel'; }
      if (t >= 46 && t < T.IT_GO2) { o.look = [.6, -.6]; o.brow = 'up'; }
    }
    if (id === 'GB') {
      if (t >= T.RAIN && t < 40) { o.happy = t > 32.6 && t < 34.6 ? 0 : .7; o.free = t > 32.5 && t < 35 ? 'palmUp' : 'wheel'; o.look = [.2, -.9]; o.brow = 'up'; o.mouth = 'smileT'; }
      if (t >= T.BONG - .3) { o.brow = 'up'; o.look = [-.6, -.7]; o.mouth = 'smugP'; }   // looks up at Big Ben
      if (t >= T.CUP[0]) { o.steer = false; o.free = 'cup'; o.look = [.2, .3]; o.mouth = 'smugP'; const sip = T.SIP.find(([a, b]) => t >= a - .4 && t < b + .4); o.cup = sip ? 'sip' : 'hand';
        if (sip && t >= sip[0] && t < sip[1]) { o.lid = 1; o.mouth = 'puffP'; o.happy = .0; } else { o.happy = .6; o.lid = 0; } }
    }
    if (id === 'BR') {
      if (t >= 34.2 && t < 38.6) { o.wide = .8; o.brow = 'up'; o.free = 'up'; o.look = [0, -1]; o.mouth = 'gaspP'; }
      if (t >= T.RAIN) o.wet = rain;
      if (t >= 61.6) { o.look = [-1, -.3]; o.free = 'up'; o.brow = 'up'; }
    }
    if (id === 'DE') {
      const u = t - T.SPLASH;
      if (u > -1.2 && u < .25) { o.look = [.9, .1]; o.brow = 'flat'; }
      if (u >= .25) { const k = seg(u, .25, .5); o.wet = 1; o.drip = 1; o.brow = u < 1.0 ? 'up' : 'angry'; o.wide = u < 1.0 ? 1 : 0; o.squint = u < 1.0 ? 0 : .55; o.mouth = u < 1.0 ? 'wavyP' : 'flatP'; o.lid = u > 1 && u < 1.6 ? .5 : 0;
        o.look = u < 1.6 ? [.8, .1] : [.5, 0]; o.jit = u < .7 ? [.03 * sin(t * 60), .02 * cos(t * 53)] : [0, 0]; o.free = u > .3 && u < 1.4 ? 'open' : 'wheel'; }
      if (t > 45.5 && t < 55) { o.brow = 'flat'; o.look = [.9, -.4]; }
    }
    if (id === 'MX') {
      const u = t - T.SPLASH; if (u > -.3 && u < 3.0) { o.look = u < 1.6 ? [-.9, .2] : [.6, 0]; o.mouth = 'smugP'; o.brow = 'sly'; o.free = u > .1 && u < 1.6 ? 'flex' : 'wheel'; }
      if (t < 4.2 && t > 2.9) { o.mouth = 'tightT'; o.brow = 'angry'; }
    }
    if (id === 'JP') {
      if (t >= 13.2 && t < 15.7) { o.lid = .45; o.brow = 'flat'; o.mouth = 'smugP'; }
      if (t >= 44.6 && t < T.RELEASE) { o.brow = 'flat'; o.lid = t > 45.6 && t < 49.1 ? .55 : 0; o.mouth = 'pressP'; o.free = t > 45.9 && t < 49.0 ? 'thumb' : 'wheel'; if (t > 49.1) o.look = [.7, -.6]; }
    }
    if (id === 'NG') {
      if (t >= 15.4 && t < 17.4) { o.free = 'up'; o.happy = .5; }
      if (t >= T.NG_BACK[0] && t < M.JUMP.NG.tLand + .6) { o.brow = 'angry'; o.mouth = 'smileT'; o.look = [1, -.3]; if (t > M.JUMP.NG.tL - .1 && t < M.JUMP.NG.tLand) { o.happy = .9; o.free = 'up'; } }
    }
    if (id === 'IN') { if (t >= 46 && t < 55) { o.look = [.8, -.6]; o.brow = 'up'; o.wide = .4; } if (t > 30.6 && t < 32.6) { o.look = [0, -1]; } }
    // the jumps: the waiting cars watch the jumpers (up), wide-eyed
    for (const jid of ['NG', 'IT']) { const J = M.JUMP[jid]; if (t > J.tL - .3 && t < J.tLand + .3 && id !== jid && POS[jid] && POS[id]) { const p = POS[jid], q = POS[id], dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || 1; o.look = [dx / d, dy / d]; o.wide = Math.max(o.wide, .7); if (o.brow !== 'angry') o.brow = 'up'; } }
    // Italy passing: the others look at him going by (24.4 – 28.6)
    if (id !== 'IT' && t > 26.4 && t < 28.8 && POS.IT && POS[id] && abs(POS.IT[0] - POS[id][0]) < 260) { o.look = [cl((POS.IT[0] - POS[id][0]) / 200, -1, 1), cl((POS.IT[1] - POS[id][1]) / 200, -1, 1)]; o.wide = .8; o.brow = 'up'; o.mouth = ['wavyP', 'hmP', 'pressP', 'flatP'][i % 4]; }
    // draft fix (stop-list p.7: no emotion > 8 s on the grid): short reactions — DE's backfire, Italy's brag, Japan's «forty minutes early»
    if (t < T.LIGHTS[0] - .1) {
      if (t >= 2.6 && t < 3.5) { if (id === 'DE') { o.brow = 'up'; o.mouth = 'hmP'; } else { o.wide = .8; o.brow = 'up'; o.mouth = 'wavyP'; } }
      if (t >= 9.6 && t < 10.8 && id !== 'IT') { o.lid = Math.max(o.lid, .45); o.brow = 'flat'; o.mouth = 'hmP'; }
      if (t >= 14.0 && t < 15.2 && id !== 'JP') { o.brow = 'up'; o.mouth = id === 'NG' ? 'pressP' : 'flatP'; } }
    // speaking: an open mouth that moves; never open otherwise
    const L = speakingNow(id, t); if (L) { o.mouth = OPEN[id]; o.mouthK = .6 + .4 * abs(sin((t - L.start) * 17 + i)); o.lid = Math.min(o.lid, .4); }
    o.lid = Math.max(o.lid, blink(i, t));
    return o; }
  // ================= props: the espresso cup, the steam
  function espresso(c, x, y, s, tilt = 0, steam = 0, t = 0) {
    c.save(); c.translate(x, y); c.rotate(tilt);
    const B = new Path2D(); B.moveTo(-s, -s * 1.1); B.lineTo(s, -s * 1.1); B.quadraticCurveTo(s * .95, -s * .1, s * .45, 0); B.lineTo(-s * .45, 0); B.quadraticCurveTo(-s * .95, -s * .1, -s, -s * 1.1); B.closePath();
    c.strokeStyle = INK; c.lineWidth = s * .3; c.beginPath(); c.arc(s * 1.05, -s * .6, s * .3, -1.5, 1.4); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = s * .14; c.stroke();
    const g = c.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, '#E8ECF3'); g.addColorStop(.4, '#FFFFFF'); g.addColorStop(1, '#BFC6D2'); c.fillStyle = g; c.fill(B); c.lineWidth = s * .12; c.strokeStyle = INK; c.stroke(B);
    c.fillStyle = '#3A1C0A'; c.beginPath(); c.ellipse(0, -s * 1.08, s * .85, s * .16, 0, 0, TAU); c.fill(); c.fillStyle = '#C98A4B'; c.beginPath(); c.ellipse(-s * .2, -s * 1.1, s * .4, s * .06, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(0, s * .05, s * 1.25, s * .22, 0, 0, TAU); c.fill(); c.lineWidth = s * .1; c.stroke();
    c.restore();
    if (steam > 0) for (let k = 0; k < 3; k++) { const ph = (t * .7 + k / 3) % 1; c.strokeStyle = `rgba(255,255,255,${.6 * (1 - ph) * steam})`; c.lineWidth = s * .16; c.beginPath(); c.moveTo(x + (k - 1) * s * .4, y - s * 1.3); c.quadraticCurveTo(x + (k - 1) * s * .4 + s * .4 * sin(ph * 6 + k), y - s * (1.3 + ph * 1.2), x + (k - 1) * s * .3, y - s * (1.4 + ph * 2.2)); c.stroke(); } }
  function pinky(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(a - 1.25); c.fillStyle = '#FFFFFF'; c.strokeStyle = INK; c.lineWidth = s * .09; c.beginPath(); c.roundRect(s * .15, -s * .12, s * .95, s * .25, s * .12); c.fill(); c.stroke(); c.restore(); }
  function drop(c, x, y, s, a = 1) { c.save(); c.globalAlpha *= a; c.fillStyle = '#A9E4FF'; c.strokeStyle = INK; c.lineWidth = .16 * s; c.beginPath(); c.moveTo(x, y - 1.4 * s); c.quadraticCurveTo(x + .9 * s, y, x, y + .55 * s); c.quadraticCurveTo(x - .9 * s, y, x, y - 1.4 * s); c.fill(); c.stroke(); c.restore(); }
  // ================= one car with its driver
  function drawCar(c, id, t, st) {
    const z = st.sc ? 1 : CAMNOW.z, s = st.sc || laneS(st.lane), yw = laneY(st.lane) - st.h, x0 = st.sx ?? SX(st.x), y0 = st.sy ?? SY(yw), S = RCARS.spec[id], m = mood(id, t, st), rain = st.sc ? 0 : rainK(t);
    if (window.RACE_MOOD_OVR && RACE_MOOD_OVR[id]) Object.assign(m, RACE_MOOD_OVR[id]);   // long_race_cover (14.12): the cover page sets the faces; unset in the video
    const dt = 1 / 60, a = (M.state(id, t + dt).v - M.state(id, t - dt).v) / (2 * dt);
    // suspension: idle shiver, engine revs on the grid, bumps at speed, the landing bounce, braking dive / launch squat
    let bob = .8 * sin(t * 31 + IX[id] * 2), pitch = cl(a * 3e-5, -.07, .07);
    if (t < T.GO) bob += 2.2 * abs(sin(t * 13 + IX[id])) * (id === 'IT' ? .3 : 1);
    if (id === 'MX' && t > 3.0 && t < 4.0) bob += 26 * sin(seg(t, 3.0, 3.5) * PI) + 8 * sin(seg(t, 3.5, 4.0) * PI);   // the truck hops on its springs
    if (abs(st.v) > 60) bob += 1.6 * sin(st.x * .05 + IX[id]);
    const J = M.JUMP[id]; if (J && t >= J.tLand) { const u = t - J.tLand; bob += -18 * Math.exp(-5 * u) * cos(u * 16); pitch += .1 * Math.exp(-5 * u) * sin(u * 16); }
    if (id === 'GB' && t >= T.GB_STOP - .6 && t < T.GB_STOP + .3) pitch += .05 * sin(seg(t, T.GB_STOP - .6, T.GB_STOP + .3) * PI);
    if (id === 'DE' && t > 2.2 && t < 2.9) bob += 4 * sin(t * 40);
    const o = { t, s: s * z, roll: st.x / 30 / s, bob, pitch, wet: Math.max(rain, m.wet || 0), lights: Math.max(rain, t < T.GO ? .25 : 0), exhaust: t < T.GO ? .9 : (abs(st.v) > 30 ? .5 : .25), music: id === 'NG' && ((t > 15.4 && t < 17.6) || (t > 48.6 && t < 53)) ? 1 : (id === 'NG' ? .25 : 0) };
    if (ST(t) && !st.sc) { RSTG.carOpt(id, t, o, st); if (RSTG.carPre(c, id, t, st, KX())) return; }
    // reflection on the wet asphalt (no driver), only on the road
    if (rain > 0 && st.h === 0 && !(M.leaf(t) > 0 && st.x > M.HL - 20 && st.x < M.HR + 20)) { c.save(); c.translate(x0, y0); c.beginPath(); c.rect(-400 * s * z, 0, 800 * s * z, Math.min(140 * s, RLON.KN + 6 - yw) * z); c.clip();   // fix1: not past the near kerb (over the bridge girder) c.scale(1, -.75); c.globalAlpha = .17 * rain;
      RCARS.draw(c, id, { ...o, shadow: 0, exhaust: 0, music: 0, top: null }, null); c.restore(); }
    c.save(); c.translate(x0, y0);
    let rot = st.pitch; if (m.wheelie) { const R = S.wheels[0][0] * s * z; c.translate(R, 0); c.rotate(rot - .42 * m.wheelie); c.translate(-R, 0); rot = 0; } else c.rotate(rot);
    const r = S.r, cx = S.seat[0], cy = S.seat[1] - r;
    const fit = CLIB.outfit(id, t, 'race');
    const driver = (c2, sx, sy, rr) => {
      const br = sin(t * 2.4 + IX[id] * 1.3), props = [...(fit.props || [])];
      if (m.drip) props.push((c3, R) => { for (let k = 0; k < 4; k++) { const u = (t * 1.3 + k / 4) % 1; drop(c3, (-.7 + k * .45) * R, (-.6 + 1.5 * u * u) * R, .1 * R, 1 - u * .5); } });
      if (m.sweat) props.push((c3, R) => { for (let k = 0; k < 2; k++) { const u = (t * 1.6 + k / 2) % 1; drop(c3, (k ? 1 : -.9) * (.5 + .45 * u) * R, (-.8 + .95 * u * u) * R, .11 * R, 1 - u * .6); } });
      const inside = [...(fit.inside || [])]; if (m.blush) inside.push((c3, R) => { c3.fillStyle = `rgba(255,90,110,${.5 * m.blush})`; for (const q of [-1, 1]) { c3.beginPath(); c3.ellipse(q * .42 * R, .14 * R, .17 * R, .1 * R, 0, 0, TAU); c3.fill(); } }); if (m.red) inside.push((c3, R) => { c3.fillStyle = `rgba(230,30,20,${.55 * m.red})`; c3.fillRect(-R, -R, 2 * R, 2 * R); }); if (m.frost) inside.push((c3, R) => { c3.fillStyle = `rgba(225,240,255,${.35 * m.frost})`; c3.fillRect(-R, -R, 2 * R, 2 * R); c3.fillStyle = `rgba(255,255,255,${.8 * m.frost})`; for (let k = 0; k < 9; k++) { c3.beginPath(); c3.arc((-.8 + 1.6 * hash(k * 2.1)) * R, (-.9 + .5 * hash(k * 3.7)) * R, .05 * R, 0, TAU); c3.fill(); } }); if (m.wet) inside.push((c3, R) => { c3.fillStyle = `rgba(150,200,255,${.12 * m.wet})`; c3.fillRect(-R, -R, 2 * R, 2 * R); c3.fillStyle = `rgba(255,255,255,${.35 * m.wet})`; for (let k = 0; k < 5; k++) { c3.beginPath(); c3.ellipse((-.5 + .25 * k) * R, (-.3 + .3 * hash(k)) * R + ((t * .3 + hash(k)) % 1) * .5 * R, .04 * R, .07 * R, 0, 0, TAU); c3.fill(); } });
      FUF.ball(c2, { id, x: sx, y: sy, r: rr, t, shadow: 0, look: m.look, lid: m.lid, brow: m.brow, browK: m.browK, wide: m.wide, happy: m.happy, squint: m.squint, fear: m.fear, jit: m.jit,
        dizzy: m.dizzy || 0, pale: m.pale || 0, mouth: m.mouth, pool: m.pool, mouthK: m.mouthK ?? 1, sx: (m.sx || 1) * (1 + .02 * br), sy: (m.sy || 1) * (1 - .02 * br), rot: m.rot, mouthY: 0, under: [...(fit.under || [])], inside, props, over: [...(fit.over || [])], flagO: id === 'JP' ? { disc: .25 } : undefined, ...(id === 'JP' ? { deep: .03, dark: .3 } : {}), measure: !!window.FU_KEY });   // JP (fix2): disc = half the ball's diameter, centred; lighter shading so the white reads white
      if (window.RACE_FACES) { const Tm = c2.getTransform(); RACE_FACES.push({ id, x: Tm.a * sx + Tm.c * (sy - rr) + Tm.e, y: Tm.b * sx + Tm.d * (sy - rr) + Tm.f, r: rr * Math.hypot(Tm.a, Tm.b), mouth: m.mouth, brow: m.brow }); } };
    // the hands (over the dashboard): the steering hand + the free one doing the beat
    o.top = c2 => {
      const g = (ax, ay, hx, hy, kind, aa = 0) => FUF.glove(c2, ax, ay, hx, hy, .42 * r, aa, kind, { sleeve: SLV[id] });
      const [wx, wy] = S.wheelHand, R1 = [cx + .78 * r, cy + .12 * r], L1 = [cx - .7 * r, cy + .14 * r];
      if (m.steer) g(R1[0], R1[1], wx, wy, 'fist', -.3);
      const f = m.free;
      if (f === 'wheel') g(L1[0], L1[1], cx - 1.0 * r, cy + .62 * r + 2 * sin(t * 3 + IX[id]), 'fist', .3);   // resting low at the side: never across the face
      else if (f === 'palmUp') g(L1[0], L1[1], cx - .9 * r, cy - 1.15 * r, 'palmUp', .3);
      else if (f === 'up') g(L1[0], L1[1], cx - 1.05 * r, cy - 1.25 * r + 6 * sin(t * 12), 'open', .5);
      else if (f === 'open') g(L1[0], L1[1], cx - 1.1 * r, cy - .7 * r, 'open', .8);
      else if (f === 'pinch') { const w = sin(t * 9) * .12; g(L1[0], L1[1], cx - .55 * r, cy - (1.05 + w) * r, 'pinch', .2); }
      else if (f === 'thumb') g(L1[0], L1[1], cx - .85 * r, cy - .35 * r, 'thumb', .4);
      else if (f === 'flex') { const w = sin(t * 8) * .1; g(L1[0], L1[1], cx - 1.0 * r, cy - (.95 + w) * r, 'fist', .9); }
      // the cups
      if (id === 'IT') { const s2 = .2 * r, mouthP = [cx + .05 * r, cy + .36 * r];
        if (m.cup === 'holder' || m.cup === 'stow') { const hp = [S.wheelHand[0] - 22, S.wheelHand[1] - 20]; if (m.cup === 'holder') espresso(c2, hp[0], hp[1], s2, 0, 1, t); }
        if (m.cup === 'hand' || m.cup === 'sip' || m.cup === 'stow') { const k = m.cup === 'sip' ? 1 : 0, P = m.cup === 'stow' ? [lerp(cx - .9 * r, S.wheelHand[0] - 22, eio(seg(t, T.IT_GO - .7, T.IT_GO - .15))), lerp(cy + .25 * r, S.wheelHand[1] - 20, eio(seg(t, T.IT_GO - .7, T.IT_GO - .15)))]
            : [lerp(cx - .95 * r, mouthP[0] - .32 * r, k), lerp(cy + .3 * r, mouthP[1] + .05 * r, k)];
          const tilt = m.cup === 'sip' ? .55 : 0; espresso(c2, P[0], P[1], s2, tilt, m.cup === 'sip' ? 0 : 1, t); FUF.glove(c2, L1[0], L1[1], P[0] - s2 * .9, P[1] - s2 * .4, .42 * r, -.4, 'pinch', { sleeve: SLV[id] }); pinky(c2, P[0] - s2 * .8, P[1] - s2 * .25, .42 * r, 1.6); } }
      if (id === 'GB' && m.cup) { const sc = .26 * r, mouthP = [cx, cy + .36 * r], sip = T.SIP.find(([a2, b2]) => t >= a2 - .4 && t < b2 + .4), k = sip ? Math.min(eio(seg(t, sip[0] - .4, sip[0])), 1 - eio(seg(t, sip[1], sip[1] + .4))) : 0;
        const out = eio(seg(t, T.CUP[0], T.CUP[1])), rest = [lerp(wx - 10, cx + 1.25 * r, out), lerp(wy + 20, cy + .6 * r, out)], P = [lerp(rest[0], mouthP[0] + .2 * r, k), lerp(rest[1], mouthP[1] + .1 * r, k)], tilt = -.7 * k;
        SCA.cup(c2, P[0], P[1], sc, { tilt, steam: k < .3 ? t : null }); const hdl = [P[0] + sc * 1.05 * cos(tilt), P[1] - sc * .65 + sc * 1.05 * sin(tilt)];
        FUF.glove(c2, R1[0], R1[1], hdl[0], hdl[1], .42 * r, -.5, 'pinch', { sleeve: SLV[id] }); pinky(c2, hdl[0] + .1 * r, hdl[1] + .05 * r, .42 * r, 1.0);
        if (out < 1) { FUF.glove(c2, L1[0], L1[1], wx - 14, wy + 6, .42 * r, -.2, 'fist', { sleeve: SLV[id] }); } else g(L1[0], L1[1], cx - 1.0 * r, cy + .55 * r, 'open', .2); }
    };
    // long_race_1 fix4: m.climb 0..1 — the driver climbs out through the roof (clipped above the roof line: he rises from behind it); the window seat stays empty
    const climb = m.climb || 0, LIFT = 158;
    if (climb > 0) { const dr = driver; RCARS.draw(c, id, { ...o, top: null }, null);
      c.save(); c.scale(s * z, s * z); c.translate(0, -o.bob); c.rotate(o.pitch || 0); c.beginPath(); c.rect(-400, -700, 800, 700 - 188); c.clip();
      dr(c, S.seat[0] - 10, S.seat[1] - LIFT * climb, S.r);
      if (climb > .6) for (const q of [-1, 1]) FUF.glove(c, S.seat[0] - 10 + q * .7 * r, S.seat[1] - LIFT * climb + .4 * r, S.seat[0] - 10 + q * 1.15 * r, -196, .42 * r, q * .3, 'open', { sleeve: SLV[id] });
      c.restore(); }
    else RCARS.draw(c, id, o, driver);
    c.restore();
    POS[id] = [x0 + (cx - (climb ? 10 : 0)) * s * z, y0 + (cy - LIFT * climb) * s * z];
    if (ST(t) && !st.sc) RSTG.carPost(c, id, t, st, KX());
    // effects in screen space around the car
    if (id === 'DE' && t > 2.2 && t < 2.9) backfire(c, x0 + S.exhaustAt[0] * s * z, y0 + (S.exhaustAt[1] - bob) * s * z, s * z, seg(t, 2.2, 2.9));
    if (id === 'IT' && t > T.IT_GO + .1 && t < 28.7 && st.v > 900) speedLines(c, x0 - 120 * s * z, y0 - 70 * s * z, s * z, t, cl((st.v - 900) / 900));
  }
  function backfire(c, x, y, s, u) { const k = sin(u * PI); c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) { const L = (40 + 30 * i) * s * k; c.fillStyle = `rgba(255,${160 - i * 20},40,${.7 - i * .1})`; c.beginPath(); c.ellipse(x - L * .6, y, L * .7, (14 - i * 2) * s * k + 1, 0, 0, TAU); c.fill(); } c.restore();
    c.fillStyle = `rgba(90,90,100,${.5 * (1 - u)})`; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x - (60 + i * 30) * s * u, y - 12 * i * s * u, (14 + 10 * i) * s * u + 1, 0, TAU); c.fill(); } }
  function speedLines(c, x, y, s, t, k) { c.save(); c.strokeStyle = `rgba(255,255,255,${.75 * k})`; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const yy = y + (i - 4) * 16 * s, L = (120 + 160 * hash(i + Math.floor(t * 12))) * s, xx = x - 30 * s * hash(i * 3 + Math.floor(t * 12));
    c.lineWidth = (3 + 3 * hash(i)) * s; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx - L, yy); c.stroke(); } c.restore(); }
  // ================= the puddle splash: Mexico's front wheel through the puddle → a big sheet + drops thrown back over Germany
  function splash(c, t) {
    const u = t - T.SPLASH; if (u < 0 || u > 1.6) return;
    const mx = M.xOf('MX', T.SPLASH) + 140, s = laneS(1), gy = laneY(1) + 10, z = CAMNOW.z;
    // the sheet: two curved translucent walls of water rising from the wheel and falling back
    const k = Math.sin(cl(u / 1.1) * PI), wx = M.xOf('MX', t) + 110 * s;
    c.save(); for (const [dx, H, W, al] of [[-40, 230, 260, .55], [-10, 170, 200, .7]]) { const X0 = SX(wx + dx * s), Y0 = SY(gy);
      c.fillStyle = `rgba(190,225,250,${al * k})`; c.strokeStyle = `rgba(255,255,255,${.8 * k})`; c.lineWidth = 3 * z;
      c.beginPath(); c.moveTo(X0, Y0); c.quadraticCurveTo(X0 - W * .3 * z, Y0 - H * k * z * 1.2, X0 - W * z, Y0 - H * .4 * k * z); c.quadraticCurveTo(X0 - W * .45 * z, Y0 - H * .55 * k * z, X0 - 20 * z, Y0); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
    // drops: thrown up and back (world), toward the near lane (Germany); each lands and leaves a ring
    for (let i = 0; i < 70; i++) { const h1 = hash(i * 1.3), h2 = hash(i * 2.7), h3 = hash(i * 4.1), d0 = h1 * .25; const uu = u - d0; if (uu < 0) continue;
      const vx = 200 + 420 * h2, vy = 380 + 520 * h3, vz = 60 + 120 * hash(i * 6.3), x = mx + vx * uu, y = gy - (vy * uu - 900 * uu * uu / 2) + vz * uu;
      if (y > laneY(2) + 30 || uu > 1.4) continue; const R = (5 + 8 * hash(i * 9.1)) * z;
      c.fillStyle = 'rgba(205,235,255,.9)'; c.strokeStyle = 'rgba(40,70,110,.6)'; c.lineWidth = 1.5 * z; c.beginPath(); c.ellipse(SX(x), SY(y), R * .8, R, Math.atan2(vy - 900 * uu, vx) , 0, TAU); c.fill(); c.stroke(); } }
  // ================= the start: the checkered line + the gantry with the light (world x 1300)
  const GX = 1830;
  function gantry(c, t) {
    const z = CAMNOW.z, X0 = SX(GX); if (X0 < -400 || X0 > 2400) return;
    // the checkered line across the lanes
    for (let r = 0; r < 18; r++) for (let q = 0; q < 2; q++) { const y0 = RLON.KF + 10 + r * (RLON.KN - RLON.KF - 10) / 18, h = (RLON.KN - RLON.KF - 10) / 18; c.fillStyle = (r + q) % 2 ? '#FFFFFF' : '#16141C'; c.fillRect(SX(GX + q * 22), SY(y0), 22 * z + 1, h * z + 1); }
    // the pole at the far kerb + the arm reaching over the road + the light box (4 lamps)
    c.fillStyle = '#2A2C36'; c.fillRect(SX(GX - 10), SY(300), 20 * z, (RLON.KF - 300) * z); c.strokeStyle = INK; c.lineWidth = 3 * z; c.strokeRect(SX(GX - 10), SY(300), 20 * z, (RLON.KF - 300) * z);
    c.fillStyle = '#2A2C36'; c.beginPath(); c.moveTo(SX(GX - 10), SY(300)); c.lineTo(SX(GX - 160), SY(380)); c.lineTo(SX(GX - 160), SY(396)); c.lineTo(SX(GX + 10), SY(318)); c.closePath(); c.fill(); c.stroke();
    // a checkered banner on the pole
    c.save(); c.translate(SX(GX + 10), SY(320)); for (let r = 0; r < 3; r++) for (let q = 0; q < 8; q++) { c.fillStyle = (r + q) % 2 ? '#FFFFFF' : '#16141C'; c.fillRect(q * 22 * z, r * 22 * z + 4 * z * sin(t * 3 + q * .6), 22 * z + 1, 22 * z + 1); } c.restore();
    const bx = SX(GX - 230), by = SY(372), w = 150 * z, h = 46 * z; c.fillStyle = '#16141C'; c.beginPath(); c.roundRect(bx, by, w, h, 10 * z); c.fill(); c.stroke();
    for (let k = 0; k < 4; k++) { const on = k < 3 ? (t >= T.LIGHTS[k] && t < T.GO + .8) : (t >= T.GO && t < T.GO + 6), col = k < 3 ? '#FF2B2B' : '#2BFF6A', lx = bx + (22 + k * 35) * z, ly = by + h / 2;
      if (on) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = col; c.globalAlpha = .35; c.beginPath(); c.arc(lx, ly, 34 * z, 0, TAU); c.fill(); c.restore(); }
      c.fillStyle = on ? col : '#3A2A2E'; c.beginPath(); c.arc(lx, ly, 14 * z, 0, TAU); c.fill(); c.lineWidth = 2.5 * z; c.stroke(); } }
  const KX = () => ({ SX, SY, z: CAMNOW.z, cam: CAMNOW, POS, plate, laneY, laneS });
  // ================= the interface
  const NAME = M.NAME;
  function flagBox(c, id, x, y, w, h) { c.save(); c.beginPath(); c.roundRect(x, y, w, h, h * .18); c.clip(); FUA.FLAG[id](c, x, y, w, h, {}); c.restore(); c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.roundRect(x, y, w, h, h * .18); c.stroke(); }
  // fix1 14.12 (owner): the rows NEVER overlap. A queue of moves, one at a time (SW s each): the row that changes place slides out to the right
  // of the panel (1/3), the rows it passes shift by one slot while it moves up/down outside (1/3), it slides back in at its new slot (1/3).
  // A move starts at the first order change and takes the order as it is THEN (so a burst of passes by one row is one move); the next waits.
  const TX = 96, TY0 = 140, TH = 34, TW = 280, TOUT = TW + 26, SW = .6;   // draft fix: compact (rows end at y 412, above the upper lane's faces in the wide shots)
  const TQ = (() => { const A = []; let disp = M.order(0).slice(), busy = -1;
    for (let t = 0; t <= T.END + .5; t += 1 / 120) { if (t < busy) continue; const tru = M.order(t); if (tru.join() === disp.join()) continue;
      let e = null, best = 0; for (const id of IDS) { const d = disp.indexOf(id) - tru.indexOf(id); if (d > best) { best = d; e = id; } }
      if (!e) for (const id of IDS) { const d = tru.indexOf(id) - disp.indexOf(id); if (d > best) { best = d; e = id; } }
      const from = disp.indexOf(e), after = disp.filter(x => x !== e); after.splice(tru.indexOf(e), 0, e);
      const sw = ST(t) ? .4 : SW; A.push({ t0: t, e, from, to: after.indexOf(e), before: disp, after, sw }); disp = after; busy = t + sw; }
    return { A, first: M.order(0).slice() }; })();
  // rows at t: [{ id, x, slot (fractional) }]
  function tableRows(t) { let k = -1; while (k + 1 < TQ.A.length && TQ.A[k + 1].t0 <= t) k++;
    if (k < 0) return TQ.first.map((id, i) => ({ id, x: 0, slot: i }));
    const a = TQ.A[k], u = (t - a.t0) / (a.sw || SW); if (u >= 1) return a.after.map((id, i) => ({ id, x: 0, slot: i }));
    const p1 = eio(cl(u * 3, 0, 1)), p2 = eio(cl(u * 3 - 1, 0, 1)), p3 = eio(cl(u * 3 - 2, 0, 1));
    return IDS.map(id => id === a.e ? { id, x: TOUT * (p1 - p3), slot: lerp(a.from, a.to, p2) } : { id, x: 0, slot: lerp(a.before.indexOf(id), a.after.indexOf(id), p2) }); }
  function table(c, t, a = 1) {
    const x = TX, y0 = TY0, H = TH, W = TW; c.save(); c.globalAlpha = a;
    c.fillStyle = 'rgba(14,18,32,.72)'; c.beginPath(); c.roundRect(x - 12, y0 - 46, W + 24, H * 8 + 58, 16); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke();
    ART.txt(c, 'PLACES', x + W / 2, y0 - 22, { size: 24, stroke: 6, shadow: false, fill: '#FFE14D' });
    const rows = tableRows(t);
    const oa = ST(t) && window.RSTG && RSTG.outAlpha ? RSTG.outAlpha(t, q => tableRows(q).some(r => r.x > 1)) : 1;
    for (const R of rows) { const y = y0 + R.slot * H, rx = x + R.x, lead = R.x < 1 && R.slot < .5; c.globalAlpha = a * (R.x > 1 ? oa : 1);
      c.fillStyle = lead ? 'rgba(255,200,40,.92)' : (R.x > 1 ? 'rgba(14,18,32,.85)' : 'rgba(255,255,255,.1)'); c.beginPath(); c.roundRect(rx, y + 2, W, H - 4, 8); c.fill();
      if (R.x > 1) { c.lineWidth = 3; c.strokeStyle = 'rgba(255,225,77,.9)'; c.stroke(); }
      ART.txt(c, String(Math.round(R.slot) + 1), rx + 20, y + H / 2, { size: 21, stroke: 5, shadow: false, fill: lead ? '#FFFFFF' : '#FFE6C8' });
      flagBox(c, R.id, rx + 40, y + 6, 36, 22);
      ART.txt(c, NAME[R.id], rx + 88, y + H / 2, { size: 20, stroke: 5, shadow: false, align: 'left', fill: '#FFFFFF' }); }
    c.restore();
    if (window.RACE_TABLE) RACE_TABLE.push([+t.toFixed(4), M.order(t).join(','), rows.slice().sort((p, q) => p.slot - q.slot).map(R => R.id).join(',')]); }
  // the boxes of the rows (for tools/arena/race_table_check.mjs)
  const tableRects = t => tableRows(t).map(R => ({ id: R.id, x: TX + R.x, y: TY0 + R.slot * TH + 3, w: TW, h: TH - 6 }));
  function progress(c, t) {
    const x0 = 520, x1 = 1800, y = 84, S0 = 1400, S1 = 40000;   // world x after XS=1.4: start line → end of stage 1 (leader ~37400 at END)
    c.save();   // draft fix: this save sat inside the comment above (restore without save)
    c.fillStyle = 'rgba(14,18,32,.7)'; c.beginPath(); c.roundRect(x0 - 130, y - 30, x1 - x0 + 170, 60, 30); c.fill();
    const stl = ST(t) ? RSTG.stageLabel(t) : null;
    ART.txt(c, stl ? (stl.length > 7 ? stl.split(' ').pop() : stl) : t < T.STAGE[0] ? 'START' : 'LONDON', x0 - 64, y, { size: stl && stl.length > 6 ? 19 : 24, stroke: 6, shadow: false, fill: '#FFE14D' });
    c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 10; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
    const PR = ST(t) ? RSTG.progressRange(t) : null, A0 = PR ? PR[0] : S0, A1 = PR ? PR[1] : S1;
    const lead = M.xOf(M.order(t)[0], t), fx = x => x0 + (x1 - x0) * cl((x - A0) / (A1 - A0));
    c.strokeStyle = '#FFD23C'; c.beginPath(); c.moveTo(x0, y); c.lineTo(fx(lead), y); c.stroke();
    // the finish of the stage: a checkered post
    for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) { c.fillStyle = (r + q) % 2 ? '#FFFFFF' : '#16141C'; c.fillRect(x1 + 6 + q * 8, y - 16 + r * 8, 8, 8); }
    const ord = M.order(t).slice().reverse(); for (const id of ord) { const X = fx(M.xOf(id, t)); c.save(); c.beginPath(); c.arc(X, y, 15, 0, TAU); c.clip(); FUA.FLAG[id](c, X - 22, y - 15, 44, 30, {}); c.restore(); c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.arc(X, y, 15, 0, TAU); c.stroke(); }
    c.restore(); }
  function plate(c, t, a, b, draw) { if (t < a - .01 || t > b + .01) return; const u = t - a, k = u < .35 ? ART.ease ? eo(u / .35) : u / .35 : 1, out = 1 - seg(t, b - .3, b); c.save(); c.globalAlpha = out; draw(k, u); c.restore(); }
  function hud(c, t) {
    // draft fix (stop-list p.5): the table + the progress bar fade out in the close shots (the faces fill the frame there), back in the wide ones
    const aZ = (1 - eio(seg(CAMNOW.z, 1.02, 1.12))) * (ST(t) && RSTG.hideTable && RSTG.hideTable(t) ? 0 : 1) * (ST(t) && RSTG.tableAlpha && CAMNOW.z < 1.12 ? RSTG.tableAlpha(t) : 1);
    if (aZ > .04) { table(c, t, aZ); c.save(); c.globalAlpha = aZ; progress(c, t); c.restore(); }
    // hook caption
    plate(c, t, T.HOOK[0], T.HOOK[1], k => { ART.txt(c, '8 COUNTRIES · 5 WORLDS · 1 FINISH', 1110, 230, { size: 62 * (.6 + .4 * k), stroke: 14, fill: '#FFE14D' }); });
    // PICK YOUR RACER: big, with the 8 flags
    plate(c, t, T.PICK[0], T.PICK[1], (k, u) => { const sc = .5 + .5 * k + .03 * sin(u * 6); c.save(); c.translate(1150, 265); c.scale(sc * .94, sc * .94);   // draft fix: higher + a bit smaller (the flag labels sat on GB's face)
      c.fillStyle = 'rgba(14,18,32,.8)'; c.beginPath(); c.roundRect(-560, -150, 1120, 300, 30); c.fill(); c.lineWidth = 6; c.strokeStyle = '#FFD23C'; c.stroke();
      ART.txt(c, 'PICK YOUR RACER!', 0, -70, { size: 92, stroke: 18, fill: '#FFFFFF' });
      IDS.forEach((id, i) => { const fx = -490 + i * 125, bounce = 6 * sin(u * 8 + i); flagBox(c, id, fx, 10 + bounce, 100, 66); ART.txt(c, id === 'GB' ? 'UK' : id, fx + 50, 112 + bounce, { size: 26, stroke: 6, shadow: false, fill: '#FFE6C8' }); });
      c.restore(); });
    // the countdown lights, big, top centre
    if (t > T.LIGHTS[0] - .3 && t < T.GO + 1.0) { const a = Math.min(seg(t, T.LIGHTS[0] - .3, T.LIGHTS[0]), 1 - seg(t, T.GO + .6, T.GO + 1.0)); c.save(); c.globalAlpha = a;
      c.fillStyle = '#16141C'; c.beginPath(); c.roundRect(1110 - 230, 150, 460, 130, 26); c.fill(); c.lineWidth = 5; c.strokeStyle = '#FFFFFF'; c.stroke();
      for (let k = 0; k < 4; k++) { const on = k < 3 ? t >= T.LIGHTS[k] && t < T.GO : t >= T.GO, col = k < 3 ? '#FF2B2B' : '#2BFF6A', lx = 1110 - 165 + k * 110, ly = 215;
        if (on) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = col; c.globalAlpha = .4 * a; c.beginPath(); c.arc(lx, ly, 62, 0, TAU); c.fill(); c.restore(); }
        c.fillStyle = on ? col : '#3A2A2E'; c.beginPath(); c.arc(lx, ly, 40, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); }
      if (t >= T.GO) ART.txt(c, 'GO!', 1110, 350, { size: 96 * (1 + .25 * (1 - seg(t, T.GO, T.GO + .3))), stroke: 18, fill: '#2BFF6A' });
      c.restore(); }
    // the stage plate
    plate(c, t, T.STAGE[0], T.STAGE[1], k => { c.save(); c.translate(1110, 280); c.scale(.6 + .4 * k, .6 + .4 * k); c.fillStyle = 'rgba(14,18,32,.8)'; c.beginPath(); c.roundRect(-440, -90, 880, 180, 26); c.fill(); c.lineWidth = 6; c.strokeStyle = '#7FC8FF'; c.stroke();
      ART.txt(c, 'STAGE 1', 0, -34, { size: 50, stroke: 12, fill: '#7FC8FF' }); ART.txt(c, 'RAINY LONDON', 0, 34, { size: 76, stroke: 16, fill: '#FFFFFF' }); c.restore(); });
    if (ST(t)) RSTG.hud(c, t, KX());
    // the fictional mark
    c.save(); c.globalAlpha = .85 * (ST(t) && window.RSTG && RSTG.markAlpha ? RSTG.markAlpha(t) : 1); ART.txt(c, 'FICTIONAL STORY · NOT REAL', 1800, 136, { size: 22, stroke: 5, shadow: false, align: 'right', fill: '#FFFFFF' }); c.restore(); }   // draft fix: top right under the bar (bottom right: < 5 % from the edge + faces at 56.5–58 s)
  // ================= draw one frame
  function draw(c, t, ks = 1) {
    c.setTransform(ks, 0, 0, ks, 0, 0); c.filter = 'none'; c.globalAlpha = 1;
    window.RACE_TREAL = t; if (ST(t) && RSTG.warp) t = RSTG.warp(t);   // long_race_1: the photo finish freezes the picture (the real time stays for its flash)
    const cam = window.CAM_FIX || camAt(t); CAMNOW = cam; if (window.TL && TL.cam) TL.cam(cam.z);
    const rain = rainK(t), o = { rain, leaf: M.leaf, clock: t < T.BONG ? 59 : 60, bong: t >= T.BONG ? Math.max(0, 1 - (t - T.BONG) / 1.2) + .3 * Math.max(0, 1 - abs(t - T.FOUR) / .8) : 0 };
    if (ST(t)) RSTG.back(c, cam, t); else { RLON.back(c, cam, t, o); gantry(c, t); }
    const st = IDS.map(id => M.state(id, t)).sort((a, b) => a.lane - b.lane || a.x - b.x);
    // positions first (gaze needs everybody's place): a cheap pass
    for (const s of st) { const S = RCARS.spec[s.id], sc = laneS(s.lane), z = cam.z; POS[s.id] = [SX(s.x) + S.seat[0] * sc * z, SY(laneY(s.lane) - s.h) + (S.seat[1] - S.r) * sc * z]; }
    for (const s of st) drawCar(c, s.id, t, s);
    if (ST(t)) { RSTG.front(c, cam, t); if (RSTG.over) RSTG.over(c, t, KX()); } else { splash(c, t); RLON.front(c, cam, t, o); }
    if (!window.NO_OVERLAY) hud(c, t);
  }
  // one car alone (the cars sheet): screen (X, Y) = its ground point, scale sc
  function drawSolo(c, id, t, X, Y, sc, ks = 1) { c.setTransform(ks, 0, 0, ks, 0, 0); const st = { ...M.state(id, t), sx: X, sy: Y, sc, h: 0, pitch: 0 }; drawCar(c, id, t, st); }
  return { draw, drawSolo, camAt, PLAN, mood, tableRects, TQ, get CAM() { return CAM; } };
})();
