// tools/arena/jungle2_report.mjs — long_jungle_1 REWORK stage 2 report: one row per reworked object — «БЫЛО» | «СТАЛО» (1–2) | «ОБРАЗЕЦ» + two lines
//   (how it looks for real, which sample was taken). → out/long_jungle_1/rework/stage2/NN_<key>.jpg (full size) + stage2_sheet.jpg (all rows, half size)
import { createRequire } from 'node:module'; import { resolve, join } from 'node:path'; import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core'); const R = 'out/long_jungle_1/rework', OUT = join(R, 'stage2'); mkdirSync(OUT, { recursive: true });
const img = f => { const p = join(R, f); return existsSync(p) ? 'data:image/png;base64,' + readFileSync(p).toString('base64') : null; };
const STONE = 'sample/stone_sample.png';
const ROWS = [
  ['temple', 'ХРАМ-ПИРАМИДА', ['before/01_JISL_temple.png'], ['after/01_JISL_temple.png'], STONE,
    'По-настоящему: ступенчатая пирамида майя (Эль-Кастильо в Чичен-Ице, храмы Тикаля) — 8 террас с наклонными стенами из резных известняковых блоков, центральная лестница с бортиками, внизу бортиков головы змея Кукулькана, наверху святилище с гребнем на крыше и тёмным ступенчатым проёмом (глаза Стража), мох в стыках, лианы, корни, два обвалившихся угла.',
    'Образец: stoneFace / drawWall (d2\\cmj_scenes.js) — блоки разной ширины со сдвигом рядов, 6 оттенков, светлый верх → тёмный низ, обводка, светлая кромка, трещинки, мох; + резные глифы.'],
  ['guardian', 'СТРАЖ', ['before/51_JART_guardian.png'], ['after/guardian_idle.png', 'after/guardian_punch.png'], STONE,
    'По-настоящему: каменный голем из тех же резных блоков майя — грудь, голова, плечи, кулаки, ноги — отдельные блоки; между ними светятся голубые щели (суставы двигаются блоками), глаза и ядро в груди — синие кристаллы, трещины светятся, мох сверху.',
    'Образец: stoneFace (тот же камень, что у храма), палитра темнее и зеленее, чтобы Страж не сливался с пирамидой.'],
  ['fall', 'ВОДОПАД', ['before/20_JISL_fall.png'], ['after/20_JISL_fall.png'], STONE,
    'По-настоящему: обрыв из пластов камня (уступы со светлыми кромками, трещины, мох и папоротник на уступах), три струи разной ширины, пенная чаша внизу, брызги, туман, радуга в брызгах; по озеру расходятся круги и бегут блики.',
    'Образец камня: stoneFace (кромка-блик, трещины, мох); вода — прежняя палитра острова.'],
  ['cave', 'ПЕЩЕРА', ['before/18_JISL_cave.png'], ['after/18_JISL_cave.png'], STONE,
    'По-настоящему: вход в скалу — свод из крупных глыб (светлый верх, тёмный низ), сталактиты по краю входа, темнота уходит вглубь, изнутри светятся кристаллы и подсвечивают пол.',
    'Образец: объём глыб по stoneFace (градиент, обводка, кромка-блик, трещины, мох).'],
  ['plane', 'САМОЛЁТ СНАБЖЕНИЯ + НОВЫЙ САМОЛЁТ ВЫСАДКИ', ['before/39_J1A_plane.png'], ['after/plane_supply.png', 'after/plane_drop.png'], null,
    'По-настоящему: грузовой C-130 «Геркулес» сверху — высокое прямое крыло, 4 турбовинтовых мотора с 4-лопастными винтами (крутятся: размытый диск + лопасти), панели, заклёпки, хвостовое оперение; у самолёта высадки открыта задняя рампа (тёмный трюм + опущенная аппарель).',
    'Образец: прежний самолёт ролика (planeShape) — тот же ракурс и тень на земле, перерисован как C-130.'],
  ['chutes', 'НОВОЕ: ПАРАШЮТЫ ШАРИКОВ', [], ['after/chutes.png'], null,
    'По-настоящему: купол из клиньев-полос в цветах флага (RU, NL, KR…), скалопированная кромка, видна тёмная изнанка, стропы к плечам шарика, тень на земле тем меньше и бледнее, чем выше шарик; купол «дышит» и качается.',
    'Образец: купол ящика (ниже) — та же функция chute(), цвета из таблицы флагов 24 героев.'],
  ['crates', 'ЯЩИКИ', ['before/40_J1A_crate.png', 'before/42_J1A_crate.png'], ['after/crate_chute.png', 'after/crate_close.png'], null,
    'По-настоящему: военный ящик из досок (волокно, гвозди), планки по краям, стальные уголки с заклёпками, трафарет SUPPLY и стрелки; сбрасывается на парашюте как airdrop в Warzone — оранжево-белый купол из клиньев со стропами к углам.',
    'Образец: прежний ящик ролика (тот же размер и тайминг падения), купол — как у парашютов шариков.'],
  ['log', 'БРЕВНО-МОСТ', ['before/32_J1A_log.png'], ['after/32_J1A_log.png'], null,
    'По-настоящему: толстый упавший ствол поперёк реки — кора пластинами и бороздами, мох сверху, сучки, обломанные ветки, спилы с годовыми кольцами; вода огибает его с пеной.',
    'Образец: прежнее бревно (то же место и наклон), объём по схеме stoneFace — светлая кромка сверху, тёмный низ, обводка.'],
  ['quicksand', 'ЗЫБУЧИЙ ПЕСОК', ['before/33_JART_quicksand.png', 'before/34_JART_quicksand_Front.png'], ['after/quicksand_close.png', 'after/34_JART_quicksand_Front.png'], null,
    'По-настоящему: влажная яма — тёмная мокрая жижа с зеленцой, потемневший край, рябь, кольца стягиваются внутрь (затягивает), пузыри растут и лопаются, мокрые блики.',
    'Образец: прежняя яма (тот же размер и место), цвет и блики — как у болотной воды острова.'],
  ['snare', 'ЛОВУШКА-ПЕТЛЯ', ['before/35_JART_snareLoop.png', 'before/36_JART_snare.png'], ['after/snare_set.png', 'after/snare_hang.png'], null,
    'По-настоящему: верёвочная петля на земле, верёвка с узлом идёт к согнутому деревцу через колышек-сторожок; сработала — деревце выпрямилось, жертва висит вниз головой на верёвке с его верхушки.',
    'Образец: прежняя точка подвеса (MN висит там же), верёвка — витая, с узлом.'],
  ['trees', 'ЕЛЬ И СУХОЕ ДЕРЕВО', ['before/10_JISL_pine.png', 'before/11_JISL_deadtree.png'], ['after/10_JISL_pine.png', 'after/11_JISL_deadtree.png'], null,
    'По-настоящему: ель — ярусы хвои с зубчатым краем, свет слева, тень справа, снег на ярусах (ели растут в горах); сухое дерево — кривой ствол с корой и бороздами, корни у основания, сухие развилки, обломки веток, свисающий мох.',
    'Образец: объём как у камня (светлая кромка, обводка), тень на земле у каждого дерева.'],
  ['crowns', 'КРОНЫ', ['before/04_JISL_crown.png', 'before/05_JISL_crown.png'], ['after/04_JISL_crown.png', 'after/05_JISL_crown.png'], null,
    'По-настоящему: крона из групп листьев разной формы — круглые, зубчатые (мелкий лист), лопастные; у каждой группы свет сверху-слева и тень снизу-справа, отдельные листья на свету, своя тень на земле, разные размеры и оттенки.',
    'Образец: прежние цвета пород (SPC), форма заменена.'],
  ['volcano', 'ВУЛКАН (УЛЬТА ID)', ['before/91_ULTFX_volcano.png'], ['after/volcano_close.png', 'after/91_ULTFX_volcano.png'], null,
    'По-настоящему: скалистый конус из базальтовых уступов и глыб, потоки лавы с тёмной коркой, жёлтой серединой и свечением, жерло светится изнутри и бурлит, дым столбом, летят раскалённые камни.',
    'Образец: камень по stoneFace (уступы с кромкой), лава — прежние цвета ульты.'],
  ['croc', 'КРОКОДИЛ', ['before/48_croc.png', 'before/49_croc.png'], ['after/48_croc.png', 'after/49_croc.png'], null,
    'По-настоящему: крупнее (×1,4) и шире, тело плотнее (видно в воде), гребни-щитки по спине с обводкой, жёлтые глаза с вертикальным зрачком над водой.',
    'Образец: прежний крокодил ролика (позы, тайминг, укус).'],
  ['removed', 'УБРАНО', ['before/02_JISL_pedestal.png', 'before/03_JISL_pile.png', 'before/25_JISL_drawPaving.png'], ['after/02_JISL_pedestal.png', 'after/03_JISL_pile.png', 'after/25_JISL_drawPaving.png'], null,
    'Убраны постаменты (2), куча ящиков у храма (3) и круг-площадь у храма (25) — старт теперь высадка с самолёта.', ''],
];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true }); const p = await b.newPage();
const rows = ROWS.map(([key, title, bef, aft, smp, l1, l2]) => ({ key, title, bef: bef.map(img), aft: aft.map(img), smp: smp ? img(smp) : null, l1, l2 }));
const out = await p.evaluate(async rows => {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const wrap = (g, text, x, y, w, lh) => { const words = text.split(' '); let line = ''; for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (g.measureText(tt).width > w && line) { g.fillText(line, x, y); y += lh; line = wd; } else line = tt; } if (line) g.fillText(line, x, y); return y + lh; };
  const res = [];
  for (const [n, r] of rows.entries()) { const cells = [...r.bef.map(s => ['БЫЛО', s]), ...r.aft.map(s => ['СТАЛО', s]), ...(r.smp ? [['ОБРАЗЕЦ (камень)', r.smp]] : [])], C = 600, W = cells.length * C, H = 56 + C + 250;
    const cv = document.createElement('canvas'); cv.width = Math.max(W, 1800); cv.height = H; const g = cv.getContext('2d'); g.fillStyle = '#15151A'; g.fillRect(0, 0, cv.width, H);
    g.fillStyle = '#FFE680'; g.font = 'bold 34px Arial'; g.fillText(`${n + 1}. ${r.title}`, 14, 40);
    for (const [i, [lab, src]] of cells.entries()) { const im = src ? await load(src) : null; if (im) g.drawImage(im, i * C, 56, C, C); else { g.fillStyle = '#333'; g.fillRect(i * C, 56, C, C); }
      g.fillStyle = lab === 'БЫЛО' ? '#C8402A' : lab === 'СТАЛО' ? '#2A9A4A' : '#3A6AC8'; g.fillRect(i * C + 8, 64, 200, 40); g.fillStyle = '#FFF'; g.font = 'bold 26px Arial'; g.fillText(lab, i * C + 18, 94);
      g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeRect(i * C + 1, 57, C - 2, C - 2); }
    g.fillStyle = '#FFF'; g.font = '22px Arial'; let y = wrap(g, r.l1, 14, 56 + C + 34, cv.width - 28, 28); g.fillStyle = '#9AD0FF'; wrap(g, r.l2, 14, y + 4, cv.width - 28, 28);
    res.push([r.key, cv.toDataURL('image/jpeg', .88), cv.width, H]); }
  // the overview: all rows stacked at 1/2
  const TW = 1500, hs = res.map(([, , w, h]) => h * TW / w); const sh = document.createElement('canvas'); sh.width = TW; sh.height = hs.reduce((a, b2) => a + b2, 0); const g = sh.getContext('2d'); let y = 0;
  for (const [i, [, u]] of res.entries()) { const im = await load(u); g.drawImage(im, 0, y, TW, hs[i]); y += hs[i]; }
  return { rows: res.map(([k, u]) => [k, u]), sheet: sh.toDataURL('image/jpeg', .82) }; }, rows);
for (const [i, [k, u]] of out.rows.entries()) writeFileSync(join(OUT, `${String(i + 1).padStart(2, '0')}_${k}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
writeFileSync(join(R, 'stage2_sheet.jpg'), Buffer.from(out.sheet.split(',')[1], 'base64')); console.log('rows', out.rows.length); await b.close();
