// tools/arena/jungle1_compare.mjs — long_jungle_1 fix1 step 1: «sample ↔ new object» sheets 1920×1080 → out/long_jungle_1/fix1/compare/<name>.jpg
//   left half = 2 sample crops (960×540 each), right half = 2 crops of the new object panel (jungle1_objects.mjs output). node tools/arena/jungle1_compare.mjs
import { spawnSync } from 'node:child_process'; import { mkdirSync } from 'node:fs';
const K = 'out/long_jungle_1/final/keys_full/', O = 'out/long_jungle_1/fix1/objects/', S = 'out/long_jungle_1/fix1/samples/', D = 'out/long_jungle_1/fix1/compare'; mkdirSync(D, { recursive: true });
// [file, crop w:h:x:y, label]
const WALL = [S + 'w1.png', '1080:608:0:760', 'ОБРАЗЕЦ: cmj_scenes.js stoneFace (стена)'], TEMPLE = [K + '30_Guardian_rises_4-06.4.png', '1280:720:330:0', 'ОБРАЗЕЦ: наш храм (кладка по cmj)'];
const SHEETS = {
  crypt: [WALL, TEMPLE, [O + 'crypt.png', '1920:1080:0:0', 'НОВОЕ: склеп внутри пещеры'], [O + 'crypt.png', '960:540:420:120', 'НОВОЕ: ниша, факел, рельеф (крупно)']],
  skeleton: [[K + '30_Guardian_rises_4-06.4.png', '720:405:600:330', 'ОБРАЗЕЦ: голем (объём, обводка, блик)'], TEMPLE, [O + 'skeleton.png', '1280:720:0:300', 'НОВОЕ: скелет — шаг, удар'], [O + 'skeleton.png', '1280:720:640:300', 'НОВОЕ: удар, рассыпается, кости']],
  sarc_chest: [TEMPLE, [K + '30_Guardian_rises_4-06.4.png', '720:405:600:330', 'ОБРАЗЕЦ: голем (объём, блик, кристалл)'], [O + 'sarc.png', '1920:1080:0:0', 'НОВОЕ: саркофаг — закрыт / крышка / открыт'], [O + 'chest.png', '1920:1080:0:0', 'НОВОЕ: золотой сундук vs шарик']],
  cave: [[K + '42_PE_dead_end_5-46.8.png', '1920:1080:0:0', 'БЫЛО: плоский купол'], TEMPLE, [O + 'cave.png', '1440:810:240:200', 'НОВОЕ: вход в пещеру, шарик r 55'], [O + 'cave.png', '720:405:600:440', 'НОВОЕ: устье крупно']],
  traps: [[K + '44_crate_2_6-25.2.png', '1920:1080:0:0', 'БЫЛО: ловушки на лице VN'], WALL, [O + 'traps.png', '960:540:140:300', 'НОВОЕ: 7 ям ВОКРУГ VN, каждая меньше шарика'], [O + 'traps.png', '960:540:960:540', 'НОВОЕ: яма крупно — накрыта / открыта']],
};
for (const [name, L] of Object.entries(SHEETS)) { const a = ['-y', '-v', 'error']; L.forEach(([f]) => a.push('-i', f));
  const lab = s => s.replace(/:/g, '\\:').replace(/'/g, '');
  const f = L.map(([, cr, t], i) => `[${i}]crop=${cr},scale=960:540:force_original_aspect_ratio=decrease,pad=960:540:(ow-iw)/2:(oh-ih)/2:color=0x111111,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${lab(t)}':x=12:y=12:fontsize=24:fontcolor=${t.startsWith('НОВОЕ') ? 'yellow' : 'white'}:box=1:boxcolor=black@0.7:boxborderw=6[s${i}]`).join(';');
  a.push('-filter_complex', `${f};[s0][s1]vstack[l];[s2][s3]vstack[r];[l][r]hstack[o]`, '-map', '[o]', '-q:v', '2', `${D}/${name}.jpg`);
  const r = spawnSync('ffmpeg', a, { encoding: 'utf8' }); console.log(name, r.stderr || 'ok'); }
