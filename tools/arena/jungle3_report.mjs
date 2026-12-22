// tools/arena/jungle3_report.mjs — long_jungle_1 REWORK stage 3 (and 3b: crowns over the heroes, 4 clips) report: (A) the 4 objects the owner sent back at stage 2 — «БЫЛО (исходное)» | «БЫЛО (этап 2)» |
//   «СТАЛО» (1–2) + two lines; (B) the three 5-second motion clips as frame strips (10 frames each) + what each shows.
//   → out/long_jungle_1/rework/stage3/report_<key>.jpg (full size) + out/long_jungle_1/rework/stage3_sheet.jpg (all, half size)
import { createRequire } from 'node:module'; import { resolve, join } from 'node:path'; import { readFileSync, existsSync, writeFileSync } from 'node:fs';
const puppeteer = createRequire(resolve('package.json'))('puppeteer-core'); const R = 'out/long_jungle_1/rework', OUT = join(R, 'stage3');
const img = f => { const p = join(R, f); if (!existsSync(p)) { console.log('missing', p); return null; } return `data:image/${p.endsWith('.jpg') ? 'jpeg' : 'png'};base64,` + readFileSync(p).toString('base64'); };
const ROWS = [
  ['volcano', 'ВУЛКАН (УЛЬТА ID)', [['БЫЛО', 'before/91_ULTFX_volcano.png'], ['ЭТАП 2', 'stage3/prev/volcano_s2.png'], ['СТАЛО', 'after/volcano_close.png'], ['СТАЛО (в кадре)', 'after/91_ULTFX_volcano.png']],
    'Стратовулкан из угловатых базальтовых уступов: ярусы гранёных глыб со светлой кромкой, ступенчатый силуэт. Лава — потоки с тёмной коркой из плит и жёлтой серединой в трещинах, к низу шире. Жерло светится и бурлит, плотный непрозрачный дым столбом (снизу подсвечен), летят раскалённые камни.',
    'Образец: камень по stoneFace (грани, кромка-блик, обводка); глыбы — как скалы-вершины острова.'],
  ['chutes', 'ПАРАШЮТЫ ШАРИКОВ', [['ЭТАП 2', 'stage3/prev/chutes_s2.png'], ['СТАЛО', 'after/chutes.png']],
    'Стропы идут к бокам шарика на уровне «плеч» и заканчиваются застёжками на краю силуэта. Купол и стропы рисуются ПОЗАДИ шарика, лицо полностью открыто. Купол — клинья в цветах флага (на кадре ZA, NL, CO), тень на земле тем меньше, чем выше шарик.',
    'Образец: прежний купол этапа 2; изменено только крепление строп.'],
  ['fall', 'ВОДОПАД', [['БЫЛО', 'before/20_JISL_fall.png'], ['ЭТАП 2', 'stage3/prev/fall_s2.png'], ['СТАЛО', 'after/20_JISL_fall.png']],
    'Скала из горизонтальных пластов: у каждого слоя лицевая стена из блоков разной ширины и светлый уступ сверху с мхом и папоротником; слои отступают кверху. По краям — угловатые глыбы. Вода — падающая полоса с белыми прожилками и разрывами (сквозь них видна мокрая скала), кромка-перелив наверху, бурление на уступах. Справа тонкая рваная струя. Внизу пена неровными клочьями разного размера, брызги дугами, полоса тумана, радуга.',
    'Образец: камень — stoneFace (блоки, кромка, трещины, мох); глыбы — как скалы острова.'],
  ['cave', 'ПЕЩЕРА', [['БЫЛО', 'before/18_JISL_cave.png'], ['ЭТАП 2', 'stage3/prev/cave_s2.png'], ['СТАЛО', 'after/18_JISL_cave.png']],
    'Свод и скала вокруг входа — из угловатых глыб с плоскими гранями: каждая грань своего тона по свету, светлая кромка, трещины, мох сверху. Сталактиты по краю, темнота вглубь, светящиеся кристаллы внутри.',
    'Образец: те же грани, что у скал и вершин острова; объём по stoneFace.'],
];
const CLIPS = [
  ['path', 'КЛИП 1 — ТРОПА (5 с)', 'KE идёт по тропе. NL едет по тропе: велосипед виден сверху, в перспективе карты — рама и колёса под шариком по направлению движения. На 2,6 с сворачивает в заросли — катит велосипед рядом. Тень: 80 % × 28 % шарика, почти чёрная с зелёным, 0,55. Шаг 0,35 с: подскок 6 %, сплющивание 8 %, пыль, в болоте — кольца.'],
  ['stair', 'КЛИП 2 — ЛЕСТНИЦА ХРАМА (5 с)', 'MN и ES идут к храму и поднимаются ТОЛЬКО по центральной лестнице (на ступенях медленнее в 1,5 раза) до верхней площадки перед святилищем. Тело пирамиды непроходимо: поиск пути обходит его.'],
  ['forest', 'КЛИП 4 — ПОД КРОНАМИ (5 с)', 'VN (прячется по сюжету) заходит в лес под кроны и выходит: кроны рисуются поверх шарика, над ним прозрачный вырез (радиус 1,4 шарика, крона там 35 %, мягкий край), полоска здоровья поверх крон. KE не прячется — его путь по поляне и тропе (клетка под кроной в поиске пути стоит ×4).'],
  ['river', 'КЛИП 3 — ПЕРЕХОД РЕКИ (5 с)', 'RU переходит по бревну-мосту. CO переходит вброд: медленнее в 2 раза, погружён на треть, под ним тёмное пятно-тень с кольцами, брызги на каждом шаге. Кроны деревьев теперь поверх шариков.'],
];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000 }); const p = await b.newPage();
const rows = ROWS.map(([key, title, cells, l1, l2]) => ({ key, title, cells: cells.map(([l, f]) => [l, img(f)]), l1, l2 }));
const clips = CLIPS.map(([key, title, l1]) => ({ key: 'clip_' + key, title, strip: img(`stage3/${key}_sheet.jpg`), l1 }));
const out = await p.evaluate(async (rows, clips) => {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const wrap = (g, text, x, y, w, lh) => { const words = text.split(' '); let line = ''; for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (g.measureText(tt).width > w && line) { g.fillText(line, x, y); y += lh; line = wd; } else line = tt; } if (line) g.fillText(line, x, y); return y + lh; };
  const res = [];
  for (const [n, r] of rows.entries()) { const C = 600, W = Math.max(1800, r.cells.length * C), H = 56 + C + 250, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.fillStyle = '#15151A'; g.fillRect(0, 0, W, H); g.fillStyle = '#FFE680'; g.font = 'bold 34px Arial'; g.fillText(`${n + 1}. ${r.title}`, 14, 40);
    for (const [i, [lab, src]] of r.cells.entries()) { const im = src ? await load(src) : null; if (im) g.drawImage(im, i * C, 56, C, C); else { g.fillStyle = '#333'; g.fillRect(i * C, 56, C, C); }
      g.fillStyle = lab === 'БЫЛО' ? '#C8402A' : lab === 'ЭТАП 2' ? '#B07A20' : '#2A9A4A'; const tw = g.measureText(lab).width; g.fillRect(i * C + 8, 64, Math.max(200, tw + 60), 40); g.fillStyle = '#FFF'; g.font = 'bold 26px Arial'; g.fillText(lab, i * C + 18, 94); g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeRect(i * C + 1, 57, C - 2, C - 2); }
    g.fillStyle = '#FFF'; g.font = '22px Arial'; const y = wrap(g, r.l1, 14, 56 + C + 34, W - 28, 28); g.fillStyle = '#9AD0FF'; wrap(g, r.l2, 14, y + 4, W - 28, 28); res.push([r.key, cv.toDataURL('image/jpeg', .88), W, H]); }
  for (const [n, r] of clips.entries()) { const im = await load(r.strip), W = 2400, sh = im ? im.height * W / im.width : 540, H = 56 + sh + 130, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.fillStyle = '#15151A'; g.fillRect(0, 0, W, H); g.fillStyle = '#FFE680'; g.font = 'bold 34px Arial'; g.fillText(`${rows.length + n + 1}. ${r.title} — кадры каждые 0,5 с`, 14, 40); if (im) g.drawImage(im, 0, 56, W, sh);
    g.fillStyle = '#FFF'; g.font = '24px Arial'; wrap(g, r.l1, 14, 56 + sh + 36, W - 28, 30); res.push([r.key, cv.toDataURL('image/jpeg', .88), W, H]); }
  const TW = 1500, hs = res.map(([, , w, h]) => h * TW / w), sh = document.createElement('canvas'); sh.width = TW; sh.height = Math.round(hs.reduce((a, c) => a + c, 0)); const g = sh.getContext('2d'); let y = 0;
  for (const [i, [, u]] of res.entries()) { const im = await load(u); g.drawImage(im, 0, y, TW, hs[i]); y += hs[i]; }
  return { rows: res.map(([k, u]) => [k, u]), sheet: sh.toDataURL('image/jpeg', .82) }; }, rows, clips);
for (const [i, [k, u]] of out.rows.entries()) writeFileSync(join(OUT, `report_${String(i + 1).padStart(2, '0')}_${k}.jpg`), Buffer.from(u.split(',')[1], 'base64'));
writeFileSync(join(R, 'stage3_sheet.jpg'), Buffer.from(out.sheet.split(',')[1], 'base64')); console.log('rows', out.rows.length); await b.close();
