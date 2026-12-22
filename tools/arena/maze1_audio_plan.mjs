// tools/arena/maze1_audio_plan.mjs — long_maze_1: the music plan, the sound cues (only sfx_lib/battle) and the full event list, all in VIDEO seconds.
//   node tools/arena/maze1_audio_plan.mjs → out/long_maze_1/audio_plan.json, out/long_maze_1/events.txt
// No audio is mixed here (stage 1): the mix is built with the draft, after «рендер разрешаю».
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
globalThis.window = globalThis;
const load = f => (0, eval)(readFileSync(f, 'utf8'));
load('tools/arena/data/maze1_sim.js'); load('tools/arena/maze1_plans.js'); load('tools/arena/maze1_model.js'); load('tools/arena/data/arena1_sim.js'); load('tools/arena/data/maze1_speech.js'); load('tools/arena/maze1_cuts.js');
const M = window.MZM, EV = M.SIM.EV, AL = window.ARENA1_SIM.log, SP = window.MAZE_SPEECH;
const af = (type, f = () => true) => (AL.find(q => q.type === type && f(q)) || {}).t;
const dodge = af('ult', q => q.who === 'AU' && q.t > 320), last = af('ult', q => q.who === 'KR' && q.t > 340), SLOW = [[dodge - .6, dodge + .6, .6], [last - 2.0, last + .6, .4]];
const vid = s => { let v = 0; for (const [x, y, k] of SLOW) { if (s < x) return s + v; if (s < y) return x + v + (s - x) / k; v += (y - x) / k - (y - x); } return s + v; };
const CUT = window.MAZE_CUTS, SPL = CUT.SPLIT, MV = CUT.m2v;   // fix1 16.12: video = maze time through the cuts; the arena from SPL (270 − D)
const A = s => SPL + vid(s), auKO = A(af('ko', q => q.who === 'AU' && q.t > 340)), AWARD = Math.max(auKO + 1.6, 630 - CUT.D), END = CUT.END;
// ---------------- music (−30 LUFS, −6 dB under every line; crossfades .8 s)
const MUSIC = [
  // 16.12 draft: the borders moved off the tracks' quiet heads/tails (silencedetect −45 dB: Toys 0–0.57 and 191.9–195.3, Deified 176.4–, Death Duel 0–3.35 and 185.4–)
  { from: 0, to: 190, file: 'Toys Are Us - Blue Deer Studio.mp3', at: 0.6, why: 'лабиринт (по заданию); с 0.6 с — первые 0.57 с трека тишина' },
  // fix1: the music runs on straight through both cuts (only the picture jumps); the borders below are VIDEO seconds
  { from: 190, to: MV(240), file: 'Toys Are Us - Blue Deer Studio.mp3', at: 25, why: 'лабиринт, продолжение: трек 3:15 короче лабиринта, хвост 191.9–195 тихий — повтор с 0:25 (стык проверить на слух)' },
  { from: MV(240), to: SPL, file: 'Carousel Canoodle - Joel Cummins.mp3', at: 0, why: 'потоп — смена трека, комичный «карусельный»' },
  { from: SPL, to: SPL + 172.0, file: 'Deified - The Grey Room _ Density & Time.mp3', at: 0, why: 'арена, бой 1 (боевой 129 BPM; не из «Гонки», не You Know Me — правка владельца 15.12)' },
  { from: SPL + 172.0, to: SPL + 351.2, file: 'Death Duel - Alex Jones _ Xander Jones.mp3', at: 4.6, why: 'арена, бой 2 и финал KR–AU (напряжение); с 3.5 с — начало трека тихое' },
  { from: SPL + 351.2, to: END, file: 'Helios - Jeremy Black.mp3', at: 191.0,   /* fix1: Deified fades below −35 dB from 174.7 s, Death Duel from 185.4 → the borders moved */ why: 'награждение — торжественный (ярче всего 200–240 с)' }];
const LEN = { 'Toys Are Us - Blue Deer Studio.mp3': 195, 'Carousel Canoodle - Joel Cummins.mp3': 122.6, 'Deified - The Grey Room _ Density & Time.mp3': 180, 'Death Duel - Alex Jones _ Xander Jones.mp3': 187.3, 'Helios - Jeremy Black.mp3': 252 };
for (const m of MUSIC) { if (!existsSync('music_lib/' + m.file)) throw new Error('нет трека ' + m.file); if (m.at + (m.to - m.from) > LEN[m.file] + .05) throw new Error(`трек короче куска: ${m.file} ${m.from}–${m.to}`); }
const duck = SP.map(L => [+(L.start - .15).toFixed(2), +(L.end + .25).toFixed(2)]);
// ---------------- sound cues (file, video t, dB)
const CUE = [], add = (t, n, db, why) => { if (CUE.some(e => e.n === n && Math.abs(e.t - t) < (n === 'hit' ? .09 : .05))) return; CUE.push({ t: +t.toFixed(3), n, db, why }); };
for (const e0 of EV) { const tv = MV(e0.t); if (tv == null) continue; const e = { ...e0, t: tv }; // the maze (events inside a cut are not shown → no sound)
  if (e.type === 'hit') add(e.t, e.who === 'US' ? 'crit' : 'hit', e.who === 'US' ? -2 : -4, `${e.who} бьёт ${e.on}`);
  else if (e.type === 'bolas') add(e.t, 'stun', -3, `${e.who} болас на ${e.on}`);
  else if (e.type === 'stab' || e.type === 'snatch') add(e.t, 'hit', -3, `${e.type} ${e.who}`);
  else if (e.type === 'block') add(e.t, 'hit', -6, `щит ${e.who}`);
  else if (e.type === 'pick') add(e.t, 'teleport', -12, `ключ ${e.who}`);
  else if (e.type === 'artifact') add(e.t, 'teleport', -4, `артефакт ${e.who}`);
  else if (e.type === 'key used') add(e.t, 'freeze', -10, `ключ в дверь ${e.who}`);
  else if (e.type === 'trap fires') add(e.t, 'explosion', -4, `ловушка ${e.name || ''}`);
  else if (e.type === 'death') add(e.t, 'explosion', -2, `${e.who} выбыл`);
  else if (e.type === 'build') add(e.t, 'hit', -8, 'плот собран'); }
for (const e of AL) { const t = A(e.t); if (t > AWARD) continue; // the arena (as the probe)
  if (e.type === 'crit') add(t, 'crit', 0, 'крит');
  else if (e.type === 'hit' && e.kind === 'attack') add(t, 'hit', -9, 'удар');
  else if (e.type === 'hit' && e.kind === 'ult' && !['hammer', 'blaster'].includes(e.mod)) add(t, 'hit', -2, 'удар ульты');
  else if (e.type === 'stun') add(t + .05, 'stun', e.mod === 'bow' ? 0 : -3, 'оглушение');
  else if (e.type === 'shot') add(t, 'shot', -10, 'выстрел');
  else if (e.type === 'ult' && e.mod === 'bow') add(t, 'shot', 0, 'дальний выстрел');
  else if (e.type === 'slam' || e.type === 'beam') add(t, 'explosion', 0, e.type);
  else if (e.type === 'ult' && e.mod === 'staff') add(t, 'freeze', -2, 'чёрная дыра');
  else if ((e.type === 'artifact' && e.mod === 'cloak') || e.type === 'reveal' || (e.type === 'ult' && e.mod === 'katana') || e.type === 'revive' || (e.type === 'artifact' && e.mod === 'sheep')) add(t, 'teleport', -3, e.type); }
CUE.sort((a, b) => a.t - b.t);
const cnt = {}; for (const e of CUE) cnt[e.n] = (cnt[e.n] || 0) + 1;
writeFileSync('out/long_maze_1/audio_plan.json', JSON.stringify({ END, AWARD, LUFS: -30, duckDb: -6, MUSIC, duck, sfx: CUE }, null, 1));
// ---------------- the event list (maze + flood + arena + award) with times
const mm = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const L = [];
const named = { pick: 'берёт ключ', hit: 'бьёт', bolas: 'болас', door: 'у двери', 'key used': 'вставил ключ', exit: 'ВЫШЕЛ', death: 'ВЫБЫЛ (ловушка)', artifact: 'артефакт', stab: 'укол', snatch: 'отнял ключ', block: 'блок щитом', 'trap fires': 'ловушка сработала', build: 'плот', toss: 'бросок ключа', leap: 'прыжок', junk: 'берёт хлам', yield: 'уступил' };
for (const e of EV) if (named[e.type] && MV(e.t) != null) L.push([MV(e.t), `ЛАБИРИНТ  ${e.who || ''} ${named[e.type]}${e.on ? ' → ' + e.on : ''}${e.key ? ' (' + e.key + ')' : ''}${e.kind ? ' (' + e.kind + ')' : ''}`]);
for (const j of CUT.joins) L.push([j, 'СТЫК  вырезка: камера перебрасывается к другому герою']);
L.push([MV(240), 'ПОТОП  вода закрывает лабиринт: плот SE+BR+AR, IT на щите, CA на коньках, RU гребёт, призраки NG и IN машут']);
L.push([SPL, 'АРЕНА  выход 8 героев']);
const an = { ult: 'УЛЬТА', artifact: 'артефакт', ko: 'НОКАУТ', egg: 'яйцо', revive: 'ВОЗРОЖДЕНИЕ', slam: 'удар молота', beam: 'луч', sheep: 'овца', bigpull: 'притяжение', stun: 'оглушение' };
for (const e of AL) if (an[e.type] && A(e.t) <= AWARD) L.push([A(e.t), `АРЕНА  ${e.who || e.src || ''} ${an[e.type]}${e.mod ? ' (' + e.mod + ')' : ''}${e.by ? ' от ' + e.by : ''}${e.tgt ? ' → ' + e.tgt : ''}`]);
L.push([AWARD, 'НАГРАДА  Корея — чемпион: медаль на ленте под лицом, трибуны ликуют, конфетти']);
for (const m of MUSIC) L.push([m.from, `МУЗЫКА  «${m.file.replace('.mp3', '')}» с ${m.at} с трека — ${m.why}`]);
L.sort((a, b) => a[0] - b[0]);
writeFileSync('out/long_maze_1/events.txt', L.map(([t, s]) => `${mm(t)}  ${s}`).join('\n') + '\n');
console.log(`события: ${L.length}; звуков ${CUE.length} ${JSON.stringify(cnt)}; награда с ${mm(AWARD)}; нокаут AU ${mm(auKO)}`);
