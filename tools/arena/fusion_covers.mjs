// tools/arena/fusion_covers.mjs — long_fusion_1: 3 cover variants 1280×720 from frames of the final (no new render)
//   node tools/arena/fusion_covers.mjs → out/long_fusion_1/final/covers/cover_*.png + covers_sheet.png
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const V = 'out/long_fusion_1/final/final.mp4', D = 'out/long_fusion_1/final/covers'; mkdirSync(D, { recursive: true });
const FONT = 'C\\:/Windows/Fonts/ariblk.ttf';
const tx = (t, y, s, col) => `drawtext=fontfile='${FONT}':text='${t}':fontsize=${s}:fontcolor=${col}:borderw=10:bordercolor=0x2A0848:x=(w-text_w)/2:y=${y}`;
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a], { stdio: 'inherit' });
const C = [
  ['cover_A_fusion', 430.35, `crop=960:540:480:245,scale=1280:720,${tx('32 COUNTRIES', 18, 92, '0xFFE14A')},${tx('= 16 NEW ONES', 625, 76, 'white')}`],
  ['cover_B_award', 684, `scale=1280:720,${tx('WHO WON?', 560, 120, '0xFFE14A')}`],
  ['cover_C_machine', 0.5, `scale=1280:720,${tx('I FUSED 32 COUNTRIES', 24, 84, '0xFFE14A')}`],
];
for (const [n, t, vf] of C) ff('-ss', String(t), '-i', V, '-frames:v', '1', '-vf', vf, `${D}/${n}.png`);
ff(...C.flatMap(([n]) => ['-i', `${D}/${n}.png`]), '-filter_complex', '[0]scale=640:360[a];[1]scale=640:360[b];[2]scale=640:360[c];[a][b][c]hstack=3', `${D}/covers_sheet.png`);
console.log('covers: ' + C.map(c => c[0]).join(', '));
