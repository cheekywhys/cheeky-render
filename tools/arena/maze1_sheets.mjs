// tools/arena/maze1_sheets.mjs — long_maze_1 stage-1 sheets from the stills already made (no video):
//   review_pack.png = the maze sheet + the flood sheet + the arena sheet, one under the other (width 1280);
//   faces_sheet.png = face crops from the key stills (every hero, talking mouths first, then emotions), 8 per row, 240 px each.
//   node tools/arena/maze1_sheets.mjs   (needs out/long_maze_1/keys/{maze,flood,arena}/ from maze1_shots.mjs / arena1_shots.mjs)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
const K = 'out/long_maze_1/keys', OUT = 'out/long_maze_1';
const S = [join(K, 'maze/maze_review.png'), join(K, 'flood/maze_try.png'), join(K, 'arena/arena_review.png')];
for (const f of S) if (!existsSync(f)) throw new Error('нет ' + f);
execFileSync('ffmpeg', ['-y', '-v', 'error', ...S.flatMap(f => ['-i', f]), '-filter_complex', S.map((_, i) => `[${i}:v]scale=1280:-2[v${i}]`).join(';') + ';' + S.map((_, i) => `[v${i}]`).join('') + `vstack=inputs=${S.length}`, join(OUT, 'review_pack.png')]);
console.log('review_pack →', join(OUT, 'review_pack.png'));
// faces: pick crops (r ≥ 45 px on the still), one per hero+mouth, talking first; at most 48
const F = [];
for (const d of ['maze', 'flood', 'arena']) { const fj = join(K, d, 'faces.json'); if (!existsSync(fj)) continue;
  for (const q of JSON.parse(readFileSync(fj, 'utf8'))) if (q.r >= 45 && !q.inv && (q.alpha == null || q.alpha > .5) && q.x - q.r > 0 && q.x + q.r < 1920 && q.y - q.r > 0 && q.y + q.r < 1080) F.push({ ...q, dir: d }); }
F.sort((a, b) => (b.talk ? 1 : 0) - (a.talk ? 1 : 0) || b.r - a.r);
const seen = new Set(), per = {}, pick = [];
for (const q of F) { const k = q.id + '/' + q.mouth; if (seen.has(k) || (per[q.id] || 0) >= 4) continue; seen.add(k); per[q.id] = (per[q.id] || 0) + 1; pick.push(q); if (pick.length >= 48) break; }
// crops by ffmpeg (240 px each) into a temp folder, then one tile; the list with who / mouth / time → faces_sheet.txt
const TMP = join(OUT, '_faces_tmp'); rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true });
pick.forEach((q, i) => { const f = join(K, q.dir, `m_${(+q.t).toFixed(2)}.png`), h = Math.round(q.r * 1.5), x = Math.max(0, Math.min(1920 - 2 * h, Math.round(q.x - h))), y = Math.max(0, Math.min(1080 - 2 * h, Math.round(q.y - h)));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', f, '-vf', `crop=${2 * h}:${2 * h}:${x}:${y},scale=240:240`, join(TMP, String(i).padStart(3, '0') + '.png')]); });
const rows = Math.ceil(pick.length / 8);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '1', '-i', join(TMP, '%03d.png'), '-vf', `tile=8x${rows}:padding=6:color=0x16131f`, '-frames:v', '1', join(OUT, 'faces_sheet.png')]);
writeFileSync(join(OUT, 'faces_sheet.txt'), pick.map((q, i) => `${i + 1}. ${q.id} ${q.mouth || ''}${q.talk ? ' ГОВОРИТ' : ''} ${(+q.t).toFixed(1)} с`).join('\n') + '\n');
rmSync(TMP, { recursive: true, force: true });
console.log('faces_sheet →', join(OUT, 'faces_sheet.png'), pick.length, 'лиц', JSON.stringify(per), 'говорят:', pick.filter(q => q.talk).length);