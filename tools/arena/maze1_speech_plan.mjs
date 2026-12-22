// tools/arena/maze1_speech_plan.mjs — long_maze_1: WHEN each take plays (video seconds), from the events of the frozen maze sim and the frozen arena fight.
//   node tools/arena/maze1_speech_plan.mjs   → tools/arena/data/maze1_speech.js (window.MAZE_SPEECH = [{ id, who, start, end, text }]), out/long_maze_1/lines.txt,
//   and the checks: no two takes overlap (except the two «Hey!» together), every take exists, each id once (the line-repeat check: no text twice).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
globalThis.window = globalThis;
const load = f => (0, eval)(readFileSync(f, 'utf8'));
load('tools/arena/data/maze1_sim.js'); load('tools/arena/maze1_plans.js'); load('tools/arena/maze1_model.js'); load('tools/arena/data/arena1_sim.js');
const M = window.MZM, EV = M.SIM.EV, AL = window.ARENA1_SIM.log;
const e = (type, who, f = () => true) => (EV.find(q => q.type === type && (!who || q.who === who) && f(q)) || {}).t;
const a = (type, f = () => true) => (AL.find(q => q.type === type && f(q)) || {}).t;
// the arena's slow motion (as scene_arena1.js): sim → video-local
const dodge = a('ult', q => q.who === 'AU' && q.t > 320), last = a('ult', q => q.who === 'KR' && q.t > 340), SLOW = [[dodge - .6, dodge + .6, .6], [last - 2.0, last + .6, .4]];
const vid = s => { let v = 0; for (const [x, y, k] of SLOW) { if (s < x) return s + v; if (s < y) return x + v + (s - x) / k; v += (y - x) / k - (y - x); } return s + v; };
const A = s => 270 + vid(s);   // arena sim time → video time
// text of each take (from the voice chain)
const TXT = {}; for (const m of readFileSync('tools/cloud/maze1_voice_chain.mjs', 'utf8').matchAll(/\['([A-Za-z]+_[a-z]+)', '([A-Z]+)', (['"])(.*?)\3/g)) TXT[m[1]] = { who: m[2], text: m[4] };
const dur = id => { const f = `out/long_maze_1/voices/${id}.wav`; if (!existsSync(f)) return null; const b = readFileSync(f); let o = 12, rate = 24000, ch = 1, bits = 16, data = 0;
  while (o < b.length - 8) { const tag = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4); if (tag === 'fmt ') { ch = b.readUInt16LE(o + 10); rate = b.readUInt32LE(o + 12); bits = b.readUInt16LE(o + 22); } if (tag === 'data') { data = n; break; } o += 8 + n; }
  return data / (rate * ch * bits / 8); };
const ev = { ruPick: e('pick', 'RU'), usHit: e('hit', 'US'), brPick: e('pick', 'BR'), arHit: e('hit', 'AR'), egExit: e('exit', 'EG'), ngDeath: e('death', 'NG'), usPick: e('pick', 'US'), jpCloak: e('artifact', 'JP'),
  krExit: e('exit', 'KR'), ruPurple: e('pick', 'RU', q => q.key === 'purple'), mxHit: e('hit', 'MX'), junk: e('junk', 'SE'), itHit: e('hit', 'IT'), snatch: e('snatch', 'MX'), block: e('block', 'IT'), auEgg: e('artifact', 'AU'),
  inDeath: e('death', 'IN'), frPass: e('door', 'FR') || e('exit', 'FR') - 1.6, frExit: e('exit', 'FR'), jpExit: e('exit', 'JP'), build: e('build', 'SE'), toss: e('toss', 'CA'), uaExit: e('exit', 'UA') };
const S = [ // [id, video start]
  ['RU_mine', ev.ruPick - .2], ['US_yeehaw', ev.usHit - .15], ['BR_gift', ev.brPick + .05], ['E_sixteen', 5.6], ['E_pick', 9.6], ['E_water', 12.4],
  ['AR_keymine', ev.arHit + .5], ['BR_never', 18.3], ['EG_pyramid', 21.0], ['SE_whichway', 29.6], ['CA_afteryou', 30.9], ['EG_tooeasy', ev.egExit - 1.5], ['E_egyptout', ev.egExit + .2],
  ['NG_fastest', 45.1], ['E_deadend', 46.8], ['NG_toofast', ev.ngDeath + .6], ['IT_mess', 52.0], ['IN_breathe', 54.7], ['KR_shortest', 59.7], ['MX_amigo', 62.0], ['IT_si', 65.3],
  ['US_thanks', ev.usPick + .35], ['AR_hey', ev.usPick + 2.3], ['BR_hey', ev.usPick + 2.32], ['E_cloak', ev.jpCloak + .45], ['AU_danger', 86.0], ['CA_careful', 88.0], ['KR_gg', ev.krExit - 1.1], ['E_pro', ev.krExit + .3],
  ['RU_three', ev.ruPurple + 1.1], ['E_zero', ev.mxHit + .9], ['RU_where', ev.mxHit + 3.1], ['SE_useful', 109.5], ['IN_trash', 112.0], ['SE_notlong', 114.6],
  ['UA_again', ev.itHit + .35], ['IT_amigo', ev.snatch + .25], ['MX_business', ev.snatch + 1.15], ['E_betrayal', ev.snatch + 3.8], ['IT_gladiator', ev.block + .35],
  ['AU_noworries', ev.auEgg + .55], ['E_yogi', ev.inDeath + .5], ['FR_merci', ev.frExit - 1.2], ['CA_sorry', ev.frExit + .2], ['E_canada', ev.frExit + 1.35], ['IT_betrayed', 178.0], ['SE_hug', 179.9],
  ['JP_allalong', ev.jpExit - 2.4], ['E_japan', ev.jpExit + .15], ['RU_hadthree', 197.2], ['BR_hadone', 200.6], ['E_rising', 201.5], ['SE_raft', ev.build + .4], ['CA_dropped', ev.toss - .25],
  ['E_eight', ev.uaExit + .15], ['CA_welcome', ev.uaExit + 2.9], ['E_swimming', 250.0],
  ['E_welcome', 271.0], ['US_partners', 279.4], ['FR_biensur', 280.2], ['E_fight', 285.0], ['MX_nicehat', 305.0], ['US_nicemask', 307.6],
  ['UA_hammer', A(a('ult', q => q.who === 'UA')) - .2], ['UA_sleep', A(a('slam')) + 6.5], ['UA_ow', A(a('crit', q => q.src === 'JP')) + .3], ['JP_nobody', A(a('crit', q => q.src === 'JP')) + 2.4],
  ['AU_isthatall', 364.0], ['EG_darkness', A(a('ult', q => q.who === 'EG')) - .1], ['US_sky', A(a('ult', q => q.who === 'US')) - .2], ['E_firstout', A(a('ko', q => q.who === 'EG')) + 1.2],
  ['KR_missed', 395.0], ['US_partner', A(a('latch', q => q.dst === 'US' && q.t > 133)) + .3], ['MX_papa', A(a('bigpull')) - .3], ['FR_desole', A(a('ko', q => q.who === 'US')) + .6],
  ['MX_next', 430.0], ['AU_watch', 440.0], ['KR_always', 441.1], ['FR_baguette', A(a('sheep')) - .4], ['KR_baa', A(a('sheep')) + 1.3],
  ['MX_notlike', A(a('ko', q => q.who === 'MX')) - 2.5], ['UA_still', 485.0], ['JP_silent', A(a('ult', q => q.who === 'JP')) - .3], ['E_back', A(a('revive')) + .4], ['JP_impossible', A(a('revive')) + 4.6], ['AU_told', A(a('revive')) + 5.6],
  ['FR_staydown', A(a('ko', q => q.who === 'UA')) - 7.3], ['UA_makeme', A(a('ko', q => q.who === 'UA')) - 5.7], ['E_ukraine', A(a('ko', q => q.who === 'UA')) + .7],
  ['AU_chop', A(a('ult', q => q.who === 'AU' && q.t < 300)) - .5], ['FR_non', A(a('ko', q => q.who === 'FR')) + .35], ['JP_slow', 575.0], ['KR_watchthis', 576.6], ['KR_headshot', A(a('ult', q => q.who === 'KR' && q.t > 300 && q.t < 340)) - .5],
  ['AU_justyou', A(a('ko', q => q.who === 'JP')) + 4.6], ['KR_ggsoon', A(a('ko', q => q.who === 'JP')) + 5.7], ['KR_ggwp', A(a('ko', q => q.who === 'AU' && q.t > 340)) + .7], ['AU_rematch', A(a('ko', q => q.who === 'AU' && q.t > 340)) + 1.9],
  ['E_champion', 632.0],
  // ---- long_maze_fix1 (owner 15.12): 21 new lines, on the action (OLD scale: maze time / the old draft's video; converted below)
  ['AR_dropit', 69.5], ['BR_ole', e('hit', 'BR', q => q.t > 70) + .1], ['AR_bolas', e('bolas', 'AR', q => q.t > 70) - .3],
  ['IN_sleep', 149.5], ['FR_sheep', e('artifact', 'FR') + .2], ['CA_door', e('door', 'CA') + .1],
  ['RU_ice', 253.4], ['CA_raft', 257.0], ['SE_assemble', 259.6], ['BR_ball', 262.4],
  ['E_three', A(a('ko', q => q.who === 'FR')) + 2.2], ['AU_next', A(a('ko', q => q.who === 'FR')) + 5.8], ['JP_behind', A(a('ko', q => q.who === 'FR')) + 8.8],
  ['E_finalduel', A(a('ko', q => q.who === 'JP')) + 6.6], ['AU_gamer', A(a('ko', q => q.who === 'JP')) + 12.0], ['AU_timber', A(dodge) - .4],
  // ---- fix1 p.9 (owner yes 16.12): 24 lines for the long pauses; OLD scale (new video + 17.4 / +34.6 in the maze, +34.6 in the arena)
  ['AU_seeya', 190.4], ['UA_lastkey', 232.1],
  ['EG_bow', 288.6], ['FR_kangaroo', 297.1], ['UA_pyramids', 313.6], ['US_kpop', 332.6], ['US_frenchie', 344.1], ['US_stopkid', 351.1], ['MX_mummy', 358.1],
  ['KR_skill', 386.6], ['FR_cowboy', 400.6], ['FR_sombrero', 414.6], ['MX_ayay', 422.1], ['JP_overhere', 435.1], ['KR_easy', 456.6], ['MX_wait', 463.1],
  ['E_mexicoout', A(a('ko', q => q.who === 'MX')) + 1.2], ['AU_seeyou', 478.6], ['FR_coming', 489.6], ['JP_heavy', 497.6], ['FR_found', 519.6],
  ['FR_fishing', 536.1], ['AU_letgo', 544.1], ['FR_onemore', 550.1],
  ['KR_lag', A(dodge) + 5.1], ['E_trouble', 609.5], ['AU_logoff', 613.5], ['KR_tryhard', 619.3], ['AU_uhoh', 623.0]];
// fix1 16.12: the maze cuts (maze1_cuts.js) — everything above is in the OLD scale; a maze line goes through m2v (a line inside a cut is an error), an arena line moves by −D
load('tools/arena/maze1_cuts.js'); const CUT = window.MAZE_CUTS, bad0 = [];
for (const r of S) { const t = r[1]; if (t < 270) { const v = CUT.m2v(t); if (v == null) bad0.push(`${r[0]} в вырезке (${t.toFixed(1)})`); r[1] = v; } else r[1] = t - CUT.D; }
const out = [], bad = [...bad0];
for (const [id, st] of S) { if (st == null) continue; const T = TXT[id], d = dur(id); if (!T) { bad.push(`нет текста ${id}`); continue; } if (d == null) { bad.push(`нет дубля ${id}.wav`); continue; }
  out.push({ id, who: T.who === 'E' ? 'E' : T.who, start: +st.toFixed(2), end: +(st + d).toFixed(2), text: T.text });
  if (st < CUT.SPLIT) for (const j of CUT.joins) if (st < j && st + d > j) bad.push(`${id} через стык ${j.toFixed(1)}`); }
out.sort((x, y) => x.start - y.start);
for (let i = 1; i < out.length; i++) { const p = out[i - 1], q = out[i]; if (q.start < p.end - .02 && !(p.id.endsWith('_hey') && q.id.endsWith('_hey'))) bad.push(`наложение ${p.id} (${p.start}–${p.end}) и ${q.id} (${q.start})`); }
const ids = out.map(q => q.id), texts = out.map(q => q.text.toLowerCase().replace(/[^a-z ]/g, '').trim());
const dupT = texts.filter((t, i) => texts.indexOf(t) !== i && !/^hey$/.test(t)), missing = Object.keys(TXT).filter(id => !ids.includes(id));
writeFileSync('tools/arena/data/maze1_speech.js', 'window.MAZE_SPEECH = ' + JSON.stringify(out) + ';\n');
mkdirSync('out/long_maze_1', { recursive: true });
const mm = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
writeFileSync('out/long_maze_1/lines.txt', out.map(q => `${mm(q.start)}–${mm(q.end)}  ${q.who.padEnd(2)}  ${q.text}`).join('\n') + '\n');
console.log(`реплик ${out.length} из ${Object.keys(TXT).length}; ${bad.length ? 'КРАСНОЕ — ' + bad.join('; ') : 'наложений нет'}; ПОВТОРЫ ФРАЗ: ${dupT.length ? 'КРАСНОЕ — ' + dupT.join(', ') : 'OK (каждая фраза один раз, «Hey!» — хором BR+AR)'}${missing.length ? '; не поставлены: ' + missing.join(', ') : ''}`);
