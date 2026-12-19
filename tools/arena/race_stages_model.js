// tools/arena/race_stages_model.js — long_race_1: the RACE MODEL of stages 2–5 + the finish + the podium, ON TOP of race_model.js (London).
// Loaded after race_model.js (page and node checks): it patches RMODEL.xOf / state / laneOf / order so that for t ≥ S.SAH the stages rule,
// and before it everything is exactly the accepted probe (London).
// THE LINES rule the clock: every stage is a script of lines with the real take lengths (DUR, measured from the Gemini wavs) and the pause
// before each line; the stage length and the event times are derived from the line starts (A.<id> = the start, Z.<id> = the end, u from the stage start).
// The cars: Sahara + the Canyon by keys (monotone cubic); Amazon, Alps, Vegas by PACE (speed multipliers in time windows, integrated → never backwards).
// The ORDER = by x inside the stage (the table shows it; race_order_check checks it).
(function (root) {
  const M = root.RMODEL, cl = M.cl, lerp = M.lerp, eio = M.eio, seg = M.seg, IDS = M.IDS;
  const L0 = { xOf: M.xOf, state: M.state, laneOf: M.laneOf, order: M.order };
  const V = 900;   // the pace (px/s) of the stages
  // ---- the real take lengths (s), out/long_race_1/voices/*.wav (s_DE_no trimmed: the extra «Danke» at the end cut off)
  const DUR = {"a_BR_house":1.598,"a_BR_samba":2.356,"a_DE_swim":2.591,"a_E_like":2.364,"a_E_stage":1.997,"a_E_water":4.394,"a_GB_london":1.04,"a_IT_again":2.844,"a_JP_boat":2.449,"a_MX_hand":1.49,"a_MX_wet":1.38,"a_NG_paddle":1.973,"c_DE_bitte":0.325,"c_DE_remember":2.105,"c_E_comments":2.503,"c_E_fuel":2.512,"c_E_lead":1.4,"c_E_photo":1.295,"c_E_stage":5.728,"c_E_wins":3.088,"c_GB_worth":0.412,"c_IN_thanks":1.482,"c_JP_rule":2.513,"c_MX_come":1.571,"p_BR_back":1.989,"p_DE_chains":1.988,"p_E_aval":3.565,"p_E_first":2.281,"p_E_no":2.382,"p_E_stage":5.047,"p_GB_spicy":1.886,"p_GB_yes":0.907,"p_IT_cold":3.53,"p_JP_faster":1.843,"p_MX_tacos":2.191,"p_NG_meant":3.224,"p_NG_quiet":1.911,"s_DE_danke":0.432,"s_DE_no":1.66,"s_DE_precision":3.74,"s_E_done":2.398,"s_E_help":1.82,"s_E_mirage":1.992,"s_E_stage":4.394,"s_E_stuck":2.706,"s_GB_warm":1.543,"s_IT_bar":2.967,"s_IT_mamma":1.269,"s_IT_smells":2.921,"s_JP_ahead":1.916,"s_JP_loud":3.914,"s_MX_adios":0.836,"s_MX_hot":3.468,"s_MX_tacos":1.386,"s_NG_bye":1.188,"s_NG_thanks":2.044,"v_BR_dance":1.591,"v_BR_party":2.366,"v_E_fuel":3.285,"v_E_jackpot":1.778,"v_E_slot":2.989,"v_E_stage":4.766,"v_GB_not":1.184,"v_GB_vulgar":1.824,"v_IT_lemons":1.388,"v_JP_red":1.716,"v_MX_jackpot":2.915,"v_NG_lights":3.33,"v_NG_red":2.259,"s_BR_sun":0.879,"s_GB_fine":1.991,"a_E_piranha":2.454,"p_E_snow":1.521,"p_IT_pizza":2.285,"v_IT_coins":1.488,"v_MX_never":0.833,"v_BR_song":1.1,"c_NG_where":1.415,"c_MX_nitro":1.795,"c_E_km":1.411,"c_IT_wait":1.012,"c_E_deep":1.996};
  const EST = { s_BR_sun: 1.5, s_GB_fine: 2.0, a_E_piranha: 3.2, p_E_snow: 1.6, p_IT_pizza: 1.5, v_IT_coins: 1.5, v_MX_never: .8, v_BR_song: 1.3, c_NG_where: 1.5, c_MX_nitro: 1.8, c_E_km: 1.6, c_IT_wait: 1.2 };   // fix3 lines until the takes are measured
  for (const [k, v] of Object.entries(EST)) if (!(k in DUR)) DUR[k] = v;
  // ---- the scripts: [id, who, pause before (s) | {at: u}, text]   (texts = the task, verbatim)
  const SCRIPT = {
    SAH: [['s_E_stage', 'EARTH', { at: .3 }, "Stage two: the Sahara. It's almost as big as the whole USA."], ['s_MX_hot', 'MX', { at: 6.5 }, 'Hot! Like my salsa!'],
      ['s_GB_warm', 'GB', { at: 11.5 }, "Rather warm, isn't it?"], ['s_JP_ahead', 'JP', { at: 16.5 }, 'Seven minutes ahead of schedule.'], ['s_JP_loud', 'JP', { at: 22.0 }, 'Your music is too loud.'],
      ['s_NG_thanks', 'NG', { at: 26.4 }, 'Thank you!'], ['s_IT_bar', 'IT', { at: 28.9 }, 'An espresso bar! In the desert!'], ['s_E_mirage', 'EARTH', { at: 35.0 }, 'That was a mirage, Italy.'],
      ['s_IT_mamma', 'IT', { at: 39.5 }, 'Mamma mia...'], ['s_DE_precision', 'DE', { at: 44.6 }, 'Precision engineering. Zero sand.'], ['s_DE_no', 'DE', { at: 52.6 }, 'No. No no no.'],
      ['s_NG_bye', 'NG', { at: 58.8 }, 'Bye, Germany!'], ['s_E_stuck', 'EARTH', { at: 61.0 }, 'Germany is stuck! And everyone drives past!'], ['s_MX_adios', 'MX', { at: 64.0 }, 'Adiós!'],
      ['s_E_help', 'EARTH', { at: 68.4 }, 'Wait... India stopped to help!'], ['s_DE_danke', 'DE', { at: 74.8 }, 'Danke.'],
      ['s_BR_sun', 'BR', { at: 77.0 }, 'Need some sunscreen?'], ['s_GB_fine', 'GB', { at: 79.2 }, "I'm British. I'll be fine."], ['s_IT_smells', 'IT', { at: 82.6 }, 'Your van smells good.'],
      ['s_MX_tacos', 'MX', { at: 86.0 }, 'Tacos, amigo!'], ['s_E_done', 'EARTH', { at: 91.0 }, 'Sahara done! Next: the jungle!']],
    AMA: [['a_E_stage', 'EARTH', .3, 'Stage three: the Amazon!'], ['a_BR_house', 'BR', 4.0, 'Welcome to my house!'], ['a_JP_boat', 'JP', 4.2, 'My car is not a boat!'],
      ['a_E_water', 'EARTH', 4.3, 'The Amazon carries more water than the next seven rivers combined.'], ['a_MX_wet', 'MX', 4.3, 'My tacos are wet!'], ['a_NG_paddle', 'NG', 4.3, 'Paddle! Paddle!'],
      ['a_BR_samba', 'BR', 4.3, 'Samba time!'], ['a_GB_london', 'GB', 4.3, 'Just like London.'], ['a_E_piranha', 'EARTH', 3.6, 'Piranhas live here. Keep your wheels moving!'], ['a_MX_hand', 'MX', 4.0, 'Need a hand, amigo?'], ['a_DE_swim', 'DE', 1.0, 'Germans do not swim. We engineer.'],
      ['a_IT_again', 'IT', 4.4, 'My espresso! Again!'], ['a_E_like', 'EARTH', 4.4, 'Is your racer in the top four? Hit like!']],
    ALP: [['p_E_stage', 'EARTH', .3, 'Stage four: the Alps! Snow, ice and steep turns.'], ['p_BR_back', 'BR', 2.6, 'I want to go back to the jungle!'], ['p_DE_chains', 'DE', 4.0, 'Snow chains. Obviously.'], ['p_E_snow', 'EARTH', 2.6, 'Germany knows snow.'],
      ['p_IT_cold', 'IT', 4.3, 'Cold! My moustache is frozen!'], ['p_MX_tacos', 'MX', 4.3, 'Hot tacos! Who wants hot tacos?'], ['p_GB_yes', 'GB', 1.2, 'Yes, please!'], ['p_GB_spicy', 'GB', 2.8, 'Spicy! Rather spicy!'],
      ['p_NG_quiet', 'NG', 4.3, 'Too quiet up here. Music!'], ['p_E_no', 'EARTH', 1.6, 'Nigeria, no! Not in the mountains!'], ['p_E_aval', 'EARTH', 3.4, 'Avalanche! It can reach three hundred kilometers per hour!'],
      ['p_IT_pizza', 'IT', 1.4, 'Snow on my pizza!'], ['p_JP_faster', 'JP', 4.75, 'Everyone, faster!'], ['p_NG_meant', 'NG', 2.4, 'I meant to do that!'], ['p_E_first', 'EARTH', 2.0, 'Nigeria is first! Somehow.']],
    VEG: [['v_E_stage', 'EARTH', .3, 'Stage five: Las Vegas! Neon, lights and luck.'], ['v_BR_party', 'BR', 2.4, 'Now this is a party!'], ['v_NG_lights', 'NG', 4.0, 'Lights! Music! My kind of city!'],
      ['v_JP_red', 'JP', 4.3, 'Red means stop.'], ['v_NG_red', 'NG', 1.3, 'Red for you, not for me!'], ['v_BR_dance', 'BR', 4.0, 'Dance with me!'], ['v_GB_not', 'GB', .8, 'Absolutely not.'], ['v_BR_song', 'BR', 1.2, 'One more song!'],
      ['v_E_slot', 'EARTH', 4.3, 'The giant slot machine! Pull it, if you dare!'], ['v_IT_lemons', 'IT', 4.1, 'Lemons? Really?'], ['v_MX_jackpot', 'MX', 4.0, 'Jackpot! Vámonos!'],
      ['v_E_jackpot', 'EARTH', .5, 'Mexico hits the jackpot!'], ['v_IT_coins', 'IT', 1.0, 'Give me some coins!'], ['v_MX_never', 'MX', .5, 'Never!'], ['v_GB_vulgar', 'GB', 3.4, 'Gambling? How vulgar.'], ['v_E_fuel', 'EARTH', 3.8, "And India's tuk-tuk is running on its last drops."]],
    CAN: [['c_E_stage', 'EARTH', .3, 'Final stage: the Grand Canyon. Four hundred forty-six kilometers long!'], ['c_E_deep', 'EARTH', 1.6, "It's over a kilometre deep!"], ['c_MX_come', 'MX', 4.2, 'No, no, no! Come on!'], ['c_MX_nitro', 'MX', .9, 'My nitro! Come back!'], ['c_E_lead', 'EARTH', 3.6, 'India takes the lead!'],
      ['c_NG_where', 'NG', 3.4, 'Where is the finish?'], ['c_IT_wait', 'IT', 3.4, 'Wait for me!'], ['c_E_km', 'EARTH', 3.2, 'One kilometre to go!'],
      ['c_E_fuel', 'EARTH', 3.6, 'Out of fuel! Fifty meters from the finish!'], ['c_DE_remember', 'DE', 3.0, 'Sahara. I remember.'], ['c_JP_rule', 'JP', 2.6, 'I followed every rule!'],
      ['c_E_photo', 'EARTH', 2.6, 'Photo finish!'], ['c_E_wins', 'EARTH', 1.0, 'India wins! Germany second! Japan third!']],
    POD: [['c_IN_thanks', 'IN', { at: 1.0 }, 'Thank you, Germany.'], ['c_DE_bitte', 'DE', .5, 'Bitte.'], ['c_GB_worth', 'GB', 4.6, 'Worth it.'], ['c_E_comments', 'EARTH', 2.2, 'Where did your racer finish? Tell us in the comments!']] };
  const PAUSE_LONG = 4.75;   // fix3: every long pause (≥ 3.9 s in the scripts) is 4.75 s — the video needs ≥ 8:00; ГОНКА-ШОУ allows ≤ 5 s without a voice
  const TAIL = { SAH: 96.5, AMA: 3.6, ALP: 3.8, VEG: 3.6, CAN: 2.6, POD: 2.0 };   // SAH: a fixed length; others: the pause after the last line
  const ORDER = ['SAH', 'AMA', 'ALP', 'VEG', 'CAN', 'POD'];
  // lay the lines out: u-starts per stage
  const A = {}, Z = {}, LEN = {};
  for (const k of ORDER) { let u = 0; for (const [id, , g] of SCRIPT[k]) { const st = typeof g === 'object' ? g.at : u + (g >= 3.9 ? PAUSE_LONG : g); A[id] = st; Z[id] = st + DUR[id]; u = Z[id]; } LEN[k] = k === 'SAH' ? TAIL.SAH : u + TAIL[k]; }
  const S = {}; { let t = 65.0; for (const k of ORDER) { S[k] = t; t += LEN[k]; } S.END = t; }
  const LINES = []; for (const k of ORDER) for (const [id, who, , text] of SCRIPT[k]) LINES.push({ id, who, start: S[k] + A[id], end: S[k] + Z[id], text, stage: k });
  // ---- the monotone cubic (same as race_model.js)
  function mono(keys) { const n = keys.length, xs = keys.map(k => k[0]), ys = keys.map(k => k[1]), d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : (d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
    return { at(t) { if (t <= xs[0]) return ys[0] + m[0] * (t - xs[0]); if (t >= xs[n - 1]) return ys[n - 1] + m[n - 1] * (t - xs[n - 1]);
      let i = 0; while (t > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], u = (t - xs[i]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1]; } }; }
  // keys: [u, off] → x = V·u + off; [u, 'H'] → hold; [u, '+', dx] → previous x + dx; [u, 'A', x] → absolute x
  function build(keys) { const out = []; for (const k of keys) { let x; if (k[1] === 'H') x = out[out.length - 1][1]; else if (k[1] === '+') x = out[out.length - 1][1] + k[2]; else if (k[1] === 'A') x = k[2]; else x = V * k[0] + k[1]; out.push([k[0], x]); } return out; }
  const laneAt = (wp, u) => { if (u <= wp[0][0]) return wp[0][1]; for (let i = 0; i + 1 < wp.length; i++) { const [a, la] = wp[i], [b, lb] = wp[i + 1]; if (u < b) return la === lb ? la : lerp(la, lb, eio(seg(u, a, b))); } return wp[wp.length - 1][1]; };
  // ---- PACE: x(u) = x0 + ∫ V · Π mult(window) · water(x) du ; a window [u0, u1, k, ramp] eases in/out over `ramp` s inside itself
  function winK(u, u0, u1, r) { r = Math.min(r, (u1 - u0) / 2); if (u <= u0 || u >= u1) return 0; return Math.min(eio(cl((u - u0) / r)), eio(cl((u1 - u) / r))); }
  function paced(s, x0, pace, opts = {}) { const dt = .02, n = Math.ceil(s.len / dt) + 3, out = {};
    for (const id of IDS) { const tab = new Float64Array(n); let x = x0[id];
      for (let i = 0; i < n; i++) { tab[i] = x; const u = i * dt; let m = 1; for (const [u0, u1, k, r = .7] of (pace[id] || [])) m *= lerp(1, k, winK(u, u0, u1, r));
        if (opts.all) for (const [u0, u1, k, r = .7, ex = []] of opts.all) if (!ex.includes(id)) m *= lerp(1, k, winK(u, u0, u1, r));
        if (opts.water) m *= lerp(1, opts.water.k, opts.water.at(x)); x += V * m * dt; }
      out[id] = { at(t) { const f = (t - s.t0) / dt; if (f <= 0) return tab[0] + V * f * dt; const i = Math.min(n - 2, Math.floor(f)), w = f - i; return f >= n - 1 ? tab[n - 1] + V * (f - n + 1) * dt : tab[i] + (tab[i + 1] - tab[i]) * w; } }; }
    return out; }
  // =====================================================================================================================================
  // STAGE 2 · SAHARA   (start order after London: NG IT JP MX DE BR IN GB) → end NG JP MX BR GB IT IN DE
  const SAH = { world: 'SAH', name: 'SAHARA',
    EV: { MIR_IN: 27.5, IT_TURN: 30.2, IT_STOP: 33.6, MELT: [33.0, 34.4], DE_GO: 46.0, TRAP: 51.3, SPIN1: [51.4, 53.6], SPIN2: [56.2, 57.6], SPIN3: [66.0, 68.2], ROPE: [70.2, 71.4], TOW: [71.8, 75.8], ROPE_OFF: 77.0, SMELL: [82.0, 88.0] },
    keys: {
      NG: [[0, 900], [14, 960], [24, 900], [36, 980], [50, 900], [58, 900], [70, 760], [80, 900], [92.5, 1000]],
      JP: [[0, 450], [8, 452], [12, 456], [15, 460], [19.5, 780], [24, 800], [36, 760], [50, 720], [58, 700], [70, 560], [80, 600], [92.5, 650]],
      IT: [[0, 650], [26, 640], [29.4, 620], [31.5, 380], [33.6, 'H'], [41.0, 'H'], [44.5, '+', 1600], [60, -1260], [68, -1100], [80, -560], [92.5, -700]],
      MX: [[0, 100], [12, 160], [30, 120], [46, 80], [58, -2100], [70, -2300], [76, -1250], [84, 300], [92.5, 360]],
      DE: [[0, -100], [30, -60], [38, -40], [43, -15], [45.0, 0], [47.0, 700], [49.5, 5400], [51.3, 8120], [51.6, 'H'], [71.8, 'H'], [75.8, '+', 300], [78.4, '+', 520], [84, -1650], [92.5, -1350]],
      BR: [[0, -400], [30, -420], [46, -480], [58, -2700], [70, -2900], [80, -40], [92.5, -150]],
      IN: [[0, -650], [30, -680], [38, -688], [43, -695], [46, -700], [58, -3200], [64, -3500], [68.6, '+', 800], [69.6, 'H'], [71.8, 'H'], [75.8, '+', 300], [78.4, '+', 520], [84, -1000], [92.5, -800]],
      GB: [[0, -1500], [11, -950], [30, -900], [40, -980], [58, -3800], [70, -3900], [80, -860], [92.5, -560]] },
    lanes: { NG: [[0, 0]], JP: [[0, 2], [57, 2], [59.6, 1], [62.5, 1], [63.6, 2]], MX: [[0, 1], [29.4, 1], [30.6, 1.4], [35, 1.4], [36.4, 1]], BR: [[0, 1], [72, 1], [73.5, .45]], GB: [[0, 0], [38.5, 0], [39.6, 1], [43, 1], [44.5, 0], [64, 0], [65.0, .5], [67, .5], [68.5, 0]],
      IT: [[0, 1], [30.6, 1], [32.6, 0], [41.0, 0], [42.6, 1], [64.5, 1], [65.5, .6], [68.4, .6], [69.5, 1]],
      DE: [[0, 2]], IN: [[0, 2], [64.6, 2], [66.2, 1.6], [67.8, 1.6], [68.8, 2]] } };
  // =====================================================================================================================================
  // STAGE 3 · AMAZON   (start: NG JP MX BR GB IT IN DE) → end BR NG JP MX IN DE IT GB.
  // The road ends in the river: the cars float (×0.58, rocking); Brazil's float sets a feather sail and sails to the lead; the monkey robs Italy.
  const AMA = { world: 'AMA', name: 'AMAZON' };
  { const E = {}; E.RIV0 = A.a_JP_boat - .6; E.SAIL = [A.a_BR_samba - 2.6, A.a_BR_samba - .6]; E.PADDLE = [A.a_NG_paddle - .4, A.a_NG_paddle + 9];
    E.SPLASH_MX = A.a_MX_wet - 1.6; E.HAND = [A.a_MX_hand - .4, Z.a_DE_swim + .4];
    E.MONKEY = A.a_IT_again - 2.6; E.SNATCH = [A.a_IT_again - 1.0, A.a_IT_again - .1]; E.SNIFF = [Z.a_IT_again + .1, Z.a_IT_again + 1.7]; E.THROW = [Z.a_IT_again + 1.7, Z.a_IT_again + 2.9];
    E.LIKE = [A.a_E_like - .2, A.a_E_like + 4.4]; AMA.EV = E; }
  AMA.len = LEN.AMA;
  // =====================================================================================================================================
  // STAGE 4 · ALPS   (start: BR NG JP MX IN DE IT GB) → end NG DE JP IN MX BR IT GB.
  // Germany's chains (stops, then overtakes everyone); Brazil frozen; Mexico sells hot tacos at the back, Britain burns; Nigeria stops for the bass,
  // the avalanche pours down and chases the pack, swallows the bus → the giant snowball rolls through everyone and crashes at the front.
  const ALP = { world: 'ALP', name: 'ALPS' };
  { const E = {}; E.FROST = [A.p_BR_back - 1.2, 60]; E.CHAINS = [A.p_DE_chains - 2.4, A.p_DE_chains - .6]; E.TACO = [A.p_MX_tacos - 1.5, Z.p_GB_spicy + 1.5]; E.BITE = Z.p_GB_yes + .3;
    E.BASS = [Z.p_NG_quiet - .4, A.p_E_aval + 1.0]; E.RUMBLE = A.p_E_no - .3; E.SLIDE = [Z.p_E_no + .4, Z.p_E_no + 3.4]; E.AV = [Z.p_E_no + .4, A.p_NG_meant + 2.5];
    E.WAVE = [A.p_E_aval + .4, A.p_JP_faster + 3.0]; E.ENGULF = Z.p_IT_pizza + .4; E.BALL = [E.ENGULF, A.p_NG_meant - .35]; E.CRASH = A.p_NG_meant - .35; E.DIZZY = [E.CRASH + .3, Z.p_E_first + 1.5];
    E.FLEE = [A.p_E_aval - .5, E.ENGULF + 2.5]; ALP.EV = E; }
  ALP.len = LEN.ALP;
  // =====================================================================================================================================
  // STAGE 5 · LAS VEGAS   (start: NG DE JP IN MX BR IT GB) → end MX NG DE IN BR JP IT GB.
  // Nigeria cruises (the lights!), the red light: Japan stops, everybody else runs it (Nigeria zooms past him); the giant slot machine:
  // Italy (3 lemons), Mexico (3 chili = JACKPOT, coins) → the nitro; India's fuel needle on zero.
  const VEG = { world: 'VEG', name: 'LAS VEGAS' };
  { const E = {}; E.CRUISE = [A.v_NG_lights - 2.0, A.v_NG_red - .5]; E.RED = [A.v_JP_red - 2.4, Z.v_NG_red + .8]; E.JP_STOP = [A.v_JP_red - 1.2, Z.v_NG_red - .4];
    E.DANCE = [A.v_BR_dance - .8, Z.v_GB_not + 1.0]; E.SLOT = A.v_E_slot - 1.2; E.IT_STOP = [A.v_E_slot + 3.0, Z.v_IT_coins + .6]; E.IT_PULL = A.v_E_slot + 3.6; E.IT_REELS = [A.v_E_slot + 3.8, A.v_IT_lemons - .3];
    E.MX_QUEUE = [A.v_E_slot + 2.6, Z.v_IT_lemons + .1]; E.MX_STOP = [Z.v_IT_lemons + .3, Z.v_MX_never + .3]; E.IT_ASIDE = [Z.v_IT_lemons + .3, Z.v_IT_lemons + 1.6]; E.MX_PULL = Z.v_IT_lemons + 2.0; E.MX_REELS = [Z.v_IT_lemons + 2.2, A.v_MX_jackpot - .3];
    E.JACK = A.v_MX_jackpot - .3; E.COINS = [E.JACK, Z.v_MX_never + .2]; E.NITRO = [Z.v_MX_never + .3, Z.v_MX_never + 10.7]; E.FUEL = [A.v_E_fuel + .1, A.v_E_fuel + 1.6]; VEG.EV = E; }
  VEG.len = LEN.VEG;
  // =====================================================================================================================================
  // STAGE 6 · GRAND CANYON + finish (start: MX NG DE IN BR JP IT GB): Mexico's nitro dies, India leads, runs dry before the line, Germany comes,
  // remembers, pushes India (nose to the tuk-tuk's back); Japan comes level: photo finish (frozen 1.5 s), IN 1 · DE 2 · JP 3 (half a wheel).
  const CAN = { world: 'CAN', name: 'GRAND CANYON' };
  { const E = {}; E.MX_DIE = [A.c_MX_come - .9, A.c_MX_come + 2.8]; E.IN_LEAD = [A.c_MX_come - 1.0, A.c_E_lead - 1.0]; E.SPUTTER = [A.c_E_fuel - 2.4, A.c_E_fuel - .6]; E.IN_STOP = A.c_E_fuel - .6;
    E.DE_ARR = A.c_DE_remember - 1.3; E.PUSH = [Z.c_DE_remember + .4, A.c_E_photo - .2]; E.PHOTO = A.c_E_photo - .2; E.FREEZE = [E.PHOTO, E.PHOTO + 1.5]; E.RESULT = [A.c_E_wins - .5, LEN.CAN]; CAN.EV = E; }
  CAN.len = LEN.CAN;
  const POD = { world: 'POD', name: 'PODIUM', len: LEN.POD, EV: { GB_ARR: [A.c_GB_worth - 3.6, A.c_GB_worth + .2], CHEER: [0, LEN.POD] } };
  const STAGES = [SAH, AMA, ALP, VEG, CAN, POD];
  STAGES.forEach((s, i) => { s.t0 = S[ORDER[i]]; s.len = LEN[ORDER[i]]; s.t1 = s.t0 + s.len; });
  // ---- Sahara by keys
  { const s = SAH, SHF = u => u >= 79.9 ? u + 4 : u;   // fix3: the Sahara got 4 s longer after the tow (the sunscreen pair)
    for (const id of IDS) { s.keys[id] = s.keys[id].map(k => [SHF(k[0]), ...k.slice(1)]); s.lanes[id] = s.lanes[id].map(k => [SHF(k[0]), k[1]]); }
    s.spl = {}; s.abs = {}; for (const id of IDS) { const k = build(s.keys[id]).map(([u, x]) => [s.t0 + u, x]); s.spl[id] = mono(k); s.abs[id] = k; } }
  // ---- Amazon by pace: the river (world x) slows everybody to ×0.58
  { const s = AMA, E = s.EV, x0 = { NG: 1000, JP: 650, MX: 360, BR: -150, GB: -560, IT: -700, IN: -800, DE: -1350 };
    s.RX = [V * E.RIV0 + 1100, V * E.RIV0 + 1100 + 25200];
    const water = { k: .58, at: x => cl(Math.min((x - s.RX[0]) / 260, (s.RX[1] - x) / 260)) };
    s.pace = { BR: [[E.SAIL[0], E.SAIL[1] + 12, 1.27, 1.2]], NG: [[E.PADDLE[0], E.PADDLE[1] + 14, 1.04]], MX: [[E.HAND[0] - 5, E.HAND[0] + .3, .9], [E.HAND[1], E.HAND[1] + 12, 1.04]],
      IN: [[12, 64, 1.02]], DE: [[12, 64, 1.02]], GB: [[12, s.len, .91]], IT: [[E.SNATCH[0] - 1.0, E.SNATCH[0], .4, .5], [E.SNATCH[0], E.SNATCH[1] + .8, .1, .3]] };
    s.lanes = { NG: [[0, 0], [E.ENGULF + .2, 0], [E.ENGULF + 1.2, 1.5], [E.CRASH + .4, 1.5], [E.CRASH + 2.0, 0]], JP: [[0, 2]], MX: [[0, 1]], BR: [[0, .5]], GB: [[0, 0]], IT: [[0, 1]], IN: [[0, 1.5]], DE: [[0, 2]] };
    s.spl = paced(s, x0, s.pace, { water }); s.water = water; }
  // ---- Alps by pace
  const GBK = .7, NGK = 2.75, NGSTOP = 3.6; ALP.NGSTOP = NGSTOP;
  { const s = ALP, E = s.EV, x0 = { BR: 1400, NG: 1000, JP: 700, MX: 300, IN: -300, DE: -850, IT: -1100, GB: -1800 };
    s.pace = { DE: [[E.CHAINS[0] - .6, E.CHAINS[1], .12, .6], [E.CHAINS[1], E.CHAINS[1] + 13, 1.4, 1.0]], BR: [[E.FROST[0], 60, .95]], IT: [[6, 60, .98], [E.TACO[0] - 12, E.TACO[0] - 1, 1.12, 1.0], [E.TACO[1], E.TACO[1] + 14, .9, 1.0]],   // fix3: Italy drives ahead out of the taco shot, falls back after
      MX: [[E.TACO[0] - 8.5, E.TACO[0] + .4, .68, 1.0], [E.TACO[1], E.TACO[1] + 14, 1.1]], GB: [[E.TACO[1] - 2.5, E.TACO[1] + 4.5, .9], [A.p_E_aval - .5, E.ENGULF + 1.5, GBK, .8]],
      NG: [[A.p_NG_quiet - 1.0, E.BASS[1], .35, 1.0], [E.ENGULF, E.CRASH, NGK, .5], [E.CRASH - .15, E.CRASH + NGSTOP, 0, .25]] };   // fix4: the ball faster; after the crash the bus STANDS in the drift
    s.pace.IT.push([A.p_E_aval - .5, E.ENGULF + 1.5, GBK, .8]);   // fix4: the rear of the pack (Britain, Italy) is slow — the wall gains on them in the chase shot
    s.lanes = { BR: [[0, 1]], NG: [[0, 0], [E.ENGULF - 1.3, 0], [E.ENGULF - .2, 1.5], [E.CRASH + NGSTOP, 1.5], [E.CRASH + NGSTOP + 1.4, 0]], JP: [[0, 2]], MX: [[0, 1], [E.TACO[0] - 12, 1], [E.TACO[0] - 10.6, .5]], IN: [[0, 2]], DE: [[0, 2], [E.CHAINS[1] + .6, 2], [E.CHAINS[1] + 1.8, 1.5], [E.CHAINS[1] + 14.5, 1.5], [E.CHAINS[1] + 15.7, 2]], IT: [[0, 1]], GB: [[0, 0]] };
    s.spl = paced(s, x0, s.pace, { all: [[E.FLEE[0], E.FLEE[1], 1.15, 1.0, ['NG', 'GB', 'IT']]] });   // fix4: Britain and Italy do not get away — the wall gains on them
    // the avalanche wall on the road: behind the pack, catches the (stopped) bus at ENGULF, then stops and settles
    const xe = s.spl.NG.at(s.t0 + E.ENGULF) + 160; s.WAVEX = u => xe + 1000 * (u - E.ENGULF) * (u < E.ENGULF ? 1 : Math.max(0, 1 - (u - E.ENGULF) / 3)); }
  // ---- Vegas by pace
  { const s = VEG, E = s.EV, x0 = { NG: 3500, DE: 2160, JP: 700, IN: -300, MX: -430, BR: -1000, IT: -1900, GB: -2430 };
    s.pace = { NG: [[E.CRUISE[0], E.CRUISE[1], .29, 1.0], [E.CRUISE[1] + .2, E.CRUISE[1] + 10.2, 1.75, .8]], JP: [[E.JP_STOP[0] - .6, E.JP_STOP[1], 0, .7], [E.JP_STOP[1], E.JP_STOP[1] + 12, 1.15, 1.0]],
      IT: [[E.SLOT - 14, E.IT_STOP[0] - .9, 1.12, 1.0], [E.IT_STOP[0] - .9, E.IT_STOP[1], 0, .8], [E.IT_STOP[1], 999, 1.75, 1.0]],
      MX: [[E.MX_QUEUE[0] - .9, E.MX_STOP[1], 0, .8], [E.NITRO[0], E.NITRO[1], 3.9, .5]], GB: [[30, E.SLOT + 2.5, 1.15], [E.SLOT + 2.5, s.len, .78]] };   // fix3: Britain passes the slot machine before Italy pulls (it hid the reels)
    s.lanes = { NG: [[0, 0]], DE: [[0, 2]], JP: [[0, 2]], IN: [[0, 2]], MX: [[0, 1], [E.MX_QUEUE[0] - 2.2, 1], [E.MX_QUEUE[0] - .9, 1.5], [E.NITRO[0] + 3, 1.5], [E.NITRO[0] + 4.4, 1]], BR: [[0, 1]], IT: [[0, 1]], GB: [[0, 0]] };
    s.spl = paced(s, x0, s.pace);
    // Mexico rolls up to the lever after Italy leaves: a small push between the queue and the stop
    const q = s.spl.MX, xq = q.at(s.t0 + E.MX_QUEUE[1]), xs = s.spl.IT.at(s.t0 + E.IT_PULL), base = q.at.bind(q);
    s.SLOTX = xs + 120; s.spl.MX = { at: t => { const u = t - s.t0; if (u < E.MX_QUEUE[1]) return base(t); if (u < E.NITRO[0]) return lerp(xq, xs, eio(seg(u, E.IT_ASIDE[0] + .4, E.MX_PULL - .1))); return base(t) + (xs - xq); } };
    // fix3: Italy drives 520 px aside after the lemons (the van takes the lever), parks till «Give me some coins!», then goes on
    const bi = s.spl.IT.at.bind(s.spl.IT); s.spl.IT = { at: t => { const u = t - s.t0; return bi(t) + (u < E.IT_ASIDE[0] ? 0 : 520 * eio(seg(u, E.IT_ASIDE[0], E.IT_ASIDE[1]))); } };
    s.LIGHTX = s.spl.JP.at(s.t0 + E.JP_STOP[0] + 1.2) + 330; }
  // ---- Canyon by keys (absolute x)
  { const s = CAN, E = s.EV, P0 = E.PUSH[0], PH = E.PHOTO, ST = E.IN_STOP, xs = 20905, FINX = xs + 1400; s.FINX = FINX; s.XS = xs;
    const mid = lerp(P0, PH, .45);
    s.keys = {
      IN: [[0, 'A', 400], [E.IN_LEAD[0], 'A', 7900], [E.IN_LEAD[1] - 1.5, 'A', 15200], [E.SPUTTER[0], 'A', 19600], [ST, 'A', xs], [P0, 'A', xs], [mid, 'A', xs + 420], [PH, 'A', FINX + 174], [PH + 2.2, 'A', FINX + 560], [s.len, 'A', FINX + 700]],
      DE: [[0, 'A', 800], [E.IN_LEAD[0], 'A', 8300], [E.IN_LEAD[1] - 1.5, 'A', 13900], [ST, 'A', 17500], [E.DE_ARR - 1.4, 'A', 19800], [E.DE_ARR, 'A', xs - 428], [P0, 'A', xs - 428], [mid, 'A', xs - 8], [PH, 'A', FINX - 254], [PH + 2.2, 'A', FINX + 130], [s.len, 'A', FINX + 270]],
      MX: [[0, 'A', 1600], [E.MX_DIE[0], 'A', 9200], [E.MX_DIE[1], 'A', 11000], [ST, 'A', 13600], [PH, 'A', FINX - 3400], [s.len, 'A', FINX - 1300]],
      NG: [[0, 'A', 1200], [E.IN_LEAD[0], 'A', 8700], [E.IN_LEAD[1] - 1.5, 'A', 14200], [ST, 'A', 16400], [PH, 'A', FINX - 2500], [s.len, 'A', FINX - 300]],
      JP: [[0, 'A', -900], [E.IN_LEAD[0], 'A', 6700], [ST, 'A', 15000], [P0, 'A', xs - 1400], [A.c_JP_rule, 'A', xs - 900], [mid, 'A', xs - 330], [PH - 1.2, 'A', FINX - 900], [PH, 'A', FINX - 266], [PH + 2.2, 'A', FINX + 100], [s.len, 'A', FINX + 220]],
      BR: [[0, 'A', -200], [E.IN_LEAD[0], 'A', 7300], [ST, 'A', 14300], [PH, 'A', FINX - 4300], [s.len, 'A', FINX - 2000]],
      IT: [[0, 'A', -1500], [E.IN_LEAD[0], 'A', 6000], [ST, 'A', 13000], [PH, 'A', FINX - 5200], [s.len, 'A', FINX - 3000]],
      GB: [[0, 'A', -2300], [E.IN_LEAD[0], 'A', 5000], [ST, 'A', 10500], [PH, 'A', FINX - 9000], [s.len, 'A', FINX - 7000]] };
    s.lanes = { MX: [[0, 1]], NG: [[0, 0]], DE: [[0, 2]], IN: [[0, 2], [E.IN_LEAD[0] - .6, 2], [E.IN_LEAD[0] + .6, 1.5], [E.IN_LEAD[1] - 2, 1.5], [E.IN_LEAD[1] - .8, 2]], BR: [[0, 1]], JP: [[0, 1], [E.IN_LEAD[0] + .2, 1], [E.IN_LEAD[0] + 1.4, 1.5], [E.IN_STOP, 1.5], [E.IN_STOP + 1.2, 1]], IT: [[0, 1]], GB: [[0, 0]] };
    s.spl = {}; s.abs = {}; for (const id of IDS) { const k = build(s.keys[id]).map(([u, x]) => [s.t0 + u, x]); s.spl[id] = mono(k); s.abs[id] = k; } }
  const FINX = CAN.FINX;
  // ---- AUTO-DODGE: a car that catches up a car in its own lane moves half a lane aside while it passes (eased in/out 0.8 s), then back.
  const LENP = { GB: 330, BR: 320, IN: 240, JP: 340, IT: 210, MX: 330, DE: 350, NG: 330 }, SCL = [1.15, 1.3, 1.45];
  const needOf = (a, b, ln) => (LENP[a] + LENP[b]) / 2 * SCL[Math.round(cl(ln, 0, 2))] + 60;
  const pairIs = (a, b, p, q) => (a === p && b === q) || (a === q && b === p);
  const NODODGE = s => (a, b, t) => (s.world === 'CAN' && pairIs(a, b, 'DE', 'IN') && t >= s.t0 + s.EV.DE_ARR - 1.6) || (s.world === 'SAH' && pairIs(a, b, 'DE', 'IN') && t >= s.t0 + s.EV.TOW[0] - 4 && t < s.t0 + s.EV.ROPE_OFF + 3)
    || (s.world === 'ALP' && (a === 'NG' || b === 'NG') && t >= s.t0 + s.EV.ENGULF - .2 && t < s.t0 + s.EV.CRASH + .5) || (s.world === 'VEG' && pairIs(a, b, 'IT', 'MX') && t >= s.t0 + s.EV.MX_QUEUE[0] - 1 && t < s.t0 + s.EV.IT_STOP[1] + 1.5);
  function dodgePlan(s) {
    const DT = .05, n = Math.ceil(s.len / DT) + 1, on = {}; for (const id of IDS) on[id] = new Float32Array(n).fill(0);
    const side = {}; for (const id of IDS) side[id] = new Float32Array(n).fill(0);
    const nd = NODODGE(s);
    for (let i = 0; i < n; i++) { const t = s.t0 + i * DT, u = i * DT, X = {}, Vv = {}, Ln = {};
      for (const id of IDS) { X[id] = s.spl[id].at(t); Vv[id] = (s.spl[id].at(t + .02) - s.spl[id].at(t - .02)) / .04; Ln[id] = laneAt(s.lanes[id], u); }
      for (let a = 0; a < IDS.length; a++) for (let b = a + 1; b < IDS.length; b++) { const A2 = IDS[a], B = IDS[b]; if (Math.abs(Ln[A2] - Ln[B]) > .4 || nd(A2, B, t)) continue;
        const need = needOf(A2, B, Ln[A2]); if (Math.abs(X[A2] - X[B]) >= need + 40) continue;
        const P = Vv[A2] >= Vv[B] ? A2 : B, Q = P === A2 ? B : A2; on[P][i] = 1;
        const L = Ln[P]; side[P][i] = L < .5 ? .5 : L > 1.5 ? -.5 : (IDS.filter(o => o !== P && o !== Q && Math.abs(X[o] - X[P]) < 900 && Ln[o] < .7).length > IDS.filter(o => o !== P && o !== Q && Math.abs(X[o] - X[P]) < 900 && Ln[o] > 1.3).length ? .5 : -.5); } }
    const out = {}; for (const id of IDS) { const o = new Float32Array(n), sd = new Float32Array(n), R = Math.round(.8 / DT); let last = 0;
      for (let i = 0; i < n; i++) if (on[id][i]) { last = side[id][i] || last || .5; for (let j = Math.max(0, i - R); j <= Math.min(n - 1, i + R); j++) { const e = eio(Math.max(0, Math.min(1, j < i ? 1 - (i - j) / R : 1 - (j - i) / R))); if (e > o[j]) { o[j] = e; sd[j] = last; } } }
      for (let i = 0; i < n; i++) if (!sd[i]) sd[i] = .5; out[id] = { o, sd, DT }; }
    return out; }
  // absolute event times: EVA.SAH.TRAP etc.
  const EVA = {}; for (const s of STAGES) { EVA[s.world] = {}; for (const [k, v] of Object.entries(s.EV)) EVA[s.world][k] = Array.isArray(v) ? v.map(u => s.t0 + u) : s.t0 + v; }
  const stageAt = t => { if (t < S.SAH) return null; for (const s of STAGES) if (t < s.t1) return s; return STAGES[STAGES.length - 1]; };
  const xIn = (s, id, t) => s.world === 'POD' ? CAN.spl[id].at(CAN.t1) : s.spl[id].at(t);
  // ---- heights (world px, up = +): the Sahara sand trap (Germany sinks), the Amazon river (all float lower, rocking)
  function hOf(s, id, t) {
    const u = t - s.t0, E = s.EV;
    if (s.world === 'SAH' && id === 'DE') { const k = seg(u, E.TRAP, E.TRAP + .6) * (1 - eio(seg(u, E.TOW[0], E.TOW[1]))); return -64 * eio(k); }
    if (s.world === 'AMA') { const k = AMA.water.at(xIn(s, id, t)); if (k <= 0) return 0; return -46 * eio(k) + 7 * Math.sin(t * 2.3 + IDS.indexOf(id)) * k; }
    return 0; }
  const RIVER = () => AMA.RX;
  function pitchOf(s, id, t) { if (s.world === 'AMA') { const k = AMA.water.at(xIn(s, id, t)); return k > 0 ? .045 * Math.sin(t * 1.7 + IDS.indexOf(id) * 1.3) * k : 0; }
    if (s.world === 'SAH' && id === 'DE') { const u = t - s.t0, E = s.EV; return .05 * seg(u, E.TRAP, E.TRAP + .6) * (1 - eio(seg(u, E.TOW[0], E.TOW[1]))); }
    return 0; }
  // ---- the patched model
  M.xOf = (id, t) => { const s = stageAt(t); return s ? xIn(s, id, t) : L0.xOf(id, t); };
  M.laneOf = (id, t) => { const s = stageAt(t); if (!s) return L0.laneOf(id, t); const q = s.world === 'POD' ? CAN : s, u = s.world === 'POD' ? CAN.len : t - q.t0;
    const base = laneAt(q.lanes[id], u); if (!q.dodge) q.dodge = dodgePlan(q); const D = q.dodge[id], i = Math.min(D.o.length - 1, Math.max(0, Math.round(u / D.DT))), j = Math.min(D.o.length - 1, i + 1), f = u / D.DT - i;
    const k = s.world === 'POD' ? 0 : lerp(D.o[i], D.o[j], cl(f)); return base + D.sd[i] * k; };
  M.state = (id, t) => { const s = stageAt(t); if (!s) return L0.state(id, t);
    const dt = 1 / 120, x = M.xOf(id, t), v = (M.xOf(id, t + dt) - M.xOf(id, t - dt)) / (2 * dt);
    return { id, x, v: s.world === 'POD' ? 0 : v, lane: M.laneOf(id, t), h: hOf(s, id, t), pitch: pitchOf(s, id, t), air: false, stage: s.world }; };
  M.order = t => { const s = stageAt(t); if (!s) return L0.order(t); return IDS.map(id => [id, M.xOf(id, t)]).sort((a, b) => b[1] - a[1]).map(p => p[0]); };
  M.T.END = S.END;
  root.RSTM = { V, S, LEN, STAGES, SAH, AMA, ALP, VEG, CAN, POD, EVA, stageAt, RIVER, FINX, build, laneAt, mono, LINES, DUR, A, Z, SCRIPT, ORDER };
})(typeof window !== 'undefined' ? window : globalThis);
