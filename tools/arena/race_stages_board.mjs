// tools/arena/race_stages_board.mjs — long_race_1: writes STORYBOARD_long_race_1.md (all stage lines with translations + events, by time)
// and out/long_race_1/chapters.txt from the model (race_stages_model.js = the real take lengths). Also prints the voice-pause / event-gap stats.
//   node tools/arena/race_stages_board.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';
vm.runInThisContext(readFileSync('tools/arena/race_model.js', 'utf8'));
vm.runInThisContext(readFileSync('tools/arena/race_stages_model.js', 'utf8'));
const R = globalThis.RSTM;
const RU = {
  s_E_stage: 'Этап два: Сахара. Она почти размером со все США.', s_MX_hot: 'Жарко! Как моя сальса!', s_GB_warm: 'Тепловато, не находите?', s_JP_ahead: 'На семь минут опережаю график.',
  s_JP_loud: 'У тебя слишком громкая музыка.', s_NG_thanks: 'Спасибо!', s_IT_bar: 'Эспрессо-бар! В пустыне!', s_E_mirage: 'Это был мираж, Италия.', s_IT_mamma: 'Мамма миа…',
  s_DE_precision: 'Точная инженерия. Ноль песка.', s_DE_no: 'Нет. Нет-нет-нет.', s_NG_bye: 'Пока, Германия!', s_E_stuck: 'Германия застряла! И все проезжают мимо!', s_MX_adios: 'Адьос!',
  s_E_help: 'Стоп… Индия остановилась помочь!', s_DE_danke: 'Данке (спасибо).', s_IT_smells: 'Твой фургон вкусно пахнет.', s_MX_tacos: 'Тако, амиго!', s_E_done: 'Сахара пройдена! Дальше — джунгли!',
  a_E_stage: 'Этап три: Амазонка!', a_BR_house: 'Добро пожаловать ко мне домой!', a_JP_boat: 'Моя машина — не лодка!', a_E_water: 'Амазонка несёт больше воды, чем следующие семь рек вместе.',
  a_MX_wet: 'Мои тако промокли!', a_NG_paddle: 'Гребите! Гребите!', a_BR_samba: 'Время самбы!', a_GB_london: 'Прямо как в Лондоне.', a_MX_hand: 'Помочь, амиго?',
  a_DE_swim: 'Немцы не плавают. Мы конструируем.', a_IT_again: 'Мой эспрессо! Опять!', a_E_like: 'Твой гонщик в первой четвёрке? Ставь лайк!',
  p_E_stage: 'Этап четыре: Альпы! Снег, лёд и крутые повороты.', p_BR_back: 'Хочу обратно в джунгли!', p_DE_chains: 'Цепи на колёса. Разумеется.', p_IT_cold: 'Холодно! У меня усы замёрзли!',
  p_MX_tacos: 'Горячие тако! Кому горячие тако?', p_GB_yes: 'Да, пожалуйста!', p_GB_spicy: 'Остро! Весьма остро!', p_NG_quiet: 'Тут слишком тихо. Музыку!', p_E_no: 'Нигерия, нет! Только не в горах!',
  p_E_aval: 'Лавина! Она может разогнаться до трёхсот километров в час!', p_JP_faster: 'Все, быстрее!', p_NG_meant: 'Я так и задумал!', p_E_first: 'Нигерия первая! Как-то так.',
  v_E_stage: 'Этап пять: Лас-Вегас! Неон, огни и удача.', v_BR_party: 'Вот это вечеринка!', v_NG_lights: 'Огни! Музыка! Мой город!', v_JP_red: 'Красный — значит стоять.',
  v_NG_red: 'Красный для тебя, не для меня!', v_BR_dance: 'Потанцуй со мной!', v_GB_not: 'Ни в коем случае.', v_E_slot: 'Гигантский игровой автомат! Дёрни, если смелый!',
  v_IT_lemons: 'Лимоны? Серьёзно?', v_MX_jackpot: 'Джекпот! Вámonos (поехали)!', v_E_jackpot: 'Мексика срывает джекпот!', v_GB_vulgar: 'Азартные игры? Как вульгарно.', v_E_fuel: 'А тук-тук Индии едет на последних каплях.',
  c_E_stage: 'Финальный этап: Гранд-Каньон. 446 километров в длину!', c_MX_come: 'Нет, нет, нет! Ну давай!', c_E_lead: 'Индия выходит вперёд!', c_E_fuel: 'Бензин кончился! В пятидесяти метрах от финиша!',
  c_DE_remember: 'Сахара. Я помню.', c_JP_rule: 'Я соблюдал все правила!', c_E_photo: 'Фотофиниш!', c_E_wins: 'Индия побеждает! Германия вторая! Япония третья!',
  c_IN_thanks: 'Спасибо, Германия.',
  s_BR_sun: 'Нужен крем от солнца?', s_GB_fine: 'Я британец. Мне нормально.', a_E_piranha: 'Тут живут пираньи. Не останавливайте колёса!', p_E_snow: 'Германия знает толк в снеге.', p_IT_pizza: 'Снег на моей пицце!',
  v_IT_coins: 'Дай мне монет!', v_MX_never: 'Ни за что!', v_BR_song: 'Ещё одну песню!', c_NG_where: 'А где финиш?', c_MX_nitro: 'Моё нитро! Вернись!', c_E_km: 'Остался один километр!', c_IT_wait: 'Подождите меня!', c_DE_bitte: 'Битте (пожалуйста).', c_GB_worth: 'Оно того стоило.', c_E_comments: 'Где финишировал твой гонщик? Пиши в комментариях!' };
const EVRU = {
  SAH: { MIR_IN: 'мираж эспрессо-бара у дороги', IT_STOP: 'Италия сворачивает и встаёт у бара', MELT: 'бар тает (мираж)', DE_GO: 'Германия хвастается и разгоняется', TRAP: 'Германия влетает в песок',
    SPIN1: 'колёса буксуют, фонтан песка', SPIN2: 'второй фонтан песка', ROPE: 'Индия бросает трос', SPIN3: 'машина по брюхо в песке, колёса крутятся, фонтан; все едут мимо', TOW: 'трос натянут, тук-тук тянет, Германия выползает (4 с)', ROPE_OFF: 'трос отцеплен', SMELL: 'запах тако тянется к Италии' },
  AMA: { RIV0: 'дорога кончается в реке — машины плывут, качаясь', SPLASH_MX: 'волна заливает фургон Мексики', PADDLE: 'Нигерия гребёт веслом', SAIL: 'Бразилия ставит парус из перьев → обгоняет всех',
    HAND: 'Мексика предлагает Германии помощь, та отказывается', MONKEY: 'обезьяна свешивается с ветки', SNATCH: 'обезьяна хватает чашку Италии', SNIFF: 'обезьяна нюхает, кривится', THROW: 'выбрасывает чашку в реку', LIKE: 'плашка HIT LIKE' },
  ALP: { FROST: 'иней на перьях Бразилии', CHAINS: 'Германия надевает цепи (вспышка) → обгоняет всех', TACO: 'Мексика продаёт тако Британии', BITE: 'Британия кусает — красное лицо, пар',
    BASS: 'Нигерия останавливается, бас: ноты и кольца', RUMBLE: 'гул', SLIDE: 'лавина срывается с вершины', WAVE: 'снежная стена гонится за стаей (камера отъезжает)', ENGULF: 'лавина накрывает автобус Нигерии',
    BALL: 'гигантский снежный ком катится, обгоняет всех', CRASH: 'ком разбивается впереди всех', DIZZY: 'Нигерия первая, глаза-спирали, звёздочки' },
  VEG: { CRUISE: 'Нигерия едет медленно, любуется огнями', RED: 'красный свет', JP_STOP: 'Япония стоит на красном, все едут на красный', DANCE: 'Бразилия танцует, Британия отказывается',
    SLOT: 'гигантский игровой автомат', IT_PULL: 'Италия дёргает рычаг', IT_REELS: 'барабаны → 3 лимона', IT_ASIDE: 'Италия отъезжает от автомата', MX_PULL: 'Мексика дёргает рычаг', MX_REELS: 'барабаны → 3 перца',
    JACK: 'ДЖЕКПОТ: огни, автомат целиком', COINS: 'большой фонтан монет (до «Never!»)', NITRO: 'нитро-пламя → Мексика лидер', FUEL: 'крупно: стрелка бензина Индии на нуле (1,5 с)' },
  CAN: { MX_DIE: 'нитро Мексики выдыхается (дым)', IN_LEAD: 'Индия обгоняет всех', SPUTTER: 'тук-тук чихает', IN_STOP: 'Индия встаёт без бензина перед финишем', DE_ARR: 'Германия подъезжает, вспоминает',
    PUSH: 'крупно: нос Германии упёрт в тук-тук, толкает к финишу (7 с); Япония догоняет', PHOTO: 'фотофиниш: вспышка', FREEZE: 'стоп-кадр 1,5 с', RESULT: 'плашка: 1 Индия, 2 Германия, 3 Япония' },
  POD: { GB_ARR: 'Британия приезжает последней с чашкой чая', CHEER: 'пьедестал: медали под лицами, трибуны, конфетти' } };
const mmss = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
const NAME = { SAH: 'ЭТАП 2 · САХАРА', AMA: 'ЭТАП 3 · АМАЗОНКА', ALP: 'ЭТАП 4 · АЛЬПЫ', VEG: 'ЭТАП 5 · ЛАС-ВЕГАС', CAN: 'ФИНАЛ · ГРАНД-КАНЬОН', POD: 'ПЬЕДЕСТАЛ' };
const ORDER = { SAH: 'NG JP MX BR GB IT IN DE', AMA: 'BR NG JP MX IN DE IT GB', ALP: 'NG DE JP IN MX BR IT GB', VEG: 'MX NG DE IN BR JP IT GB', CAN: 'IN DE JP NG MX BR IT GB' };
const MUS = { SAH: 'Rotator', AMA: 'You Know Me', ALP: 'Death Duel (тихо в начале, лавина на подъёме)', VEG: 'On The Eve', CAN: 'Sagas', POD: 'Helios' };
let md = `# STORYBOARD long_race_1 — этапы 2–5 + финиш + пьедестал (продолжение STORYBOARD_long_race_probe.md: старт + Лондон 0:00–1:05)\n\n`;
md += `Время — по настоящим длинам дублей Gemini (out/long_race_1/voices). Длина ролика: **${mmss(R.S.END)}** (задание ≈ 8:40, LONG_RULES ≥ 8:00 — см. КРАТКО п.3).\n`;
md += `Пауза перед каждой репликой ≤ 4,6 с (ГОНКА-ШОУ: ≤ 5 с). Индия молчит до пьедестала (живая: улыбка, кивки, взмахи). Земля — голос за кадром.\n\n`;
let maxGap = 0, gapAt = 0, prev = 64.0; for (const L of R.LINES) { const g = L.start - prev; if (g > maxGap) { maxGap = g; gapAt = L.start; } prev = L.end; }
const evAll = [];
for (const s of R.STAGES) { const w = s.world; md += `## ${NAME[w]} — ${mmss(s.t0)}–${mmss(s.t1)} (${s.len.toFixed(1)} с) · музыка: ${MUS[w]}${ORDER[w] ? ` · порядок в конце: ${ORDER[w]}` : ''}\n\n| время | кто | реплика | перевод / событие |\n|---|---|---|---|\n`;
  const rows = [];
  for (const L of R.LINES.filter(L => L.stage === w)) rows.push([L.start, `${mmss(L.start)}–${mmss(L.end)}`, L.who, L.text, RU[L.id] || '']);
  for (const [k, v] of Object.entries(R.EVA[w])) { const t = Array.isArray(v) ? v[0] : v; const txt = (EVRU[w] || {})[k]; if (!txt) continue; evAll.push(t); rows.push([t, Array.isArray(v) ? `${mmss(v[0])}–${mmss(v[1])}` : mmss(v), '—', `**${k}**`, txt]); }
  rows.sort((a, b) => a[0] - b[0]); for (const r of rows) md += `| ${r[1]} | ${r[2]} | ${r[3]} | ${r[4]} |\n`; md += '\n'; }
writeFileSync('STORYBOARD_long_race_1.md', md);
mkdirSync('out/long_race_1', { recursive: true });
const ch = [[0, 'Start & Stage 1: Rainy London'], [R.S.SAH, 'Stage 2: Sahara'], [R.S.AMA, 'Stage 3: Amazon'], [R.S.ALP, 'Stage 4: Alps'], [R.S.VEG, 'Stage 5: Las Vegas'], [R.S.CAN, 'Final Stage: Grand Canyon'], [R.S.POD, 'Podium']];
writeFileSync('out/long_race_1/chapters.txt', ch.map(([t, n]) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} ${n}`).join('\n') + '\n');
// event gaps: lines + events, from the start of the stages
const marks = [...R.LINES.map(L => L.start), ...evAll].sort((a, b) => a - b); let maxEv = 0, evAt = 0; for (let i = 1; i < marks.length; i++) if (marks[i] - marks[i - 1] > maxEv) { maxEv = marks[i] - marks[i - 1]; evAt = marks[i - 1]; }
console.log(`length ${mmss(R.S.END)} (${R.S.END.toFixed(2)} s); lines ${R.LINES.length}; max voice pause ${maxGap.toFixed(2)} s (before ${gapAt.toFixed(2)}); max gap between events/lines ${maxEv.toFixed(2)} s (after ${evAt.toFixed(2)})`);
console.log('STORYBOARD_long_race_1.md, out/long_race_1/chapters.txt written');
