// tools/arena/jungle1_compare2.mjs — long_jungle_1 fix1, owner's answer to step 1: «было → стало» for the 3 fixes (sarcophagus, punji stakes, side door).
//   left = было, right = стало; top = game scale, bottom = close-up → out/long_jungle_1/fix1/compare2/<name>.jpg
import { spawnSync } from 'node:child_process'; import { mkdirSync } from 'node:fs';
const B = 'out/long_jungle_1/fix1/before/', O = 'out/long_jungle_1/fix1/objects/', D = 'out/long_jungle_1/fix1/compare2'; mkdirSync(D, { recursive: true });
const SHEETS = {
  '1_sarcophagus': [[B + 'crypt.png', '1920:1080:0:0', 'БЫЛО: в склепе (саркофаг 470, сундук не влезал)'], [O + 'crypt.png', '1920:1080:0:0', 'СТАЛО: в склепе, крышка сдвигается, сундук внутри'],
    [B + 'sarc.png', '1920:1080:0:0', 'БЫЛО: сундук торчал над стенками'], [O + 'sarc.png', '1920:1080:0:0', 'СТАЛО: саркофаг 504 = 1,2 x сундук 420, сундук целиком внутри']],
  '2_stakes': [[B + 'traps.png', '960:540:140:300', 'БЫЛО: игровой масштаб — как камыш'], [O + 'traps.png', '960:540:140:300', 'СТАЛО: игровой масштаб — 4 толстых кола, светлые кончики'],
    [B + 'traps.png', '960:540:960:540', 'БЫЛО: крупно'], [O + 'traps.png', '960:540:960:540', 'СТАЛО: крупно']],
  '3_side_door': [[B + 'crypt.png', '1920:1080:0:0', 'БЫЛО: выход в задней стене'], [O + 'stuck.png', '1920:1080:0:0', 'СТАЛО: выход в БОКОВОЙ стене, PE застрял в профиль'],
    [B + 'crypt.png', '960:540:120:300', 'БЫЛО: крупно'], [O + 'stuck.png', '960:540:0:380', 'СТАЛО: крупно — сундук 420 поперёк прохода ~160']],
};
for (const [name, L] of Object.entries(SHEETS)) { const a = ['-y', '-v', 'error']; L.forEach(([f]) => a.push('-i', f));
  const lab = s => s.replace(/:/g, '\\:').replace(/'/g, '');
  const f = L.map(([, cr, t], i) => `[${i}]crop=${cr},scale=960:540:force_original_aspect_ratio=decrease,pad=960:540:(ow-iw)/2:(oh-ih)/2:color=0x111111,drawtext=fontfile=d2/fonts/ariblk.ttf:text='${lab(t)}':x=12:y=12:fontsize=22:fontcolor=${t.startsWith('СТАЛО') ? 'yellow' : 'white'}:box=1:boxcolor=black@0.7:boxborderw=6[s${i}]`).join(';');
  a.push('-filter_complex', `${f};[s0][s1]hstack[t];[s2][s3]hstack[b];[t][b]vstack[o]`, '-map', '[o]', '-q:v', '2', `${D}/${name}.jpg`);
  const r = spawnSync('ffmpeg', a, { encoding: 'utf8' }); console.log(name, r.stderr || 'ok'); }