// d2/aruba_check.mjs — measurements of style_test_aruba: still ball frames, cocktail flight time in frame, video length.
//   node d2/aruba_check.mjs <framesDir with metrics.json> <video.mp4>
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [dir = 'out/style_test/frames', video = 'out/style_test/aruba_540.mp4'] = process.argv.slice(2);
const M = JSON.parse(readFileSync(`${dir}/metrics.json`)), R = {};
let total = 0, still = [], low = [], unknown = 0, minChange = Infinity, minAt = null;
for (const f of M) for (const b of f.balls) {
  total++;
  if (b.changed === null) { unknown++; continue; }
  if (b.changed === 0) still.push([f.i, b.id]);
  if (b.changed >= 0 && b.changed < .002 * b.area) low.push([f.i, b.id, b.changed]);
  if (b.changed >= 0 && b.changed < minChange) { minChange = b.changed; minAt = [f.i, b.id, b.area]; }
}
const fps = M.length / 4;
R.balls = { ballFrames: total, still: still.length, stillList: still.slice(0, 30), under02pct: low.length, lowList: low.slice(0, 30), firstAppearance: unknown, minChange, minAt };
const fl = M.filter(f => f.cocktail.flying), vis = fl.filter(f => f.cocktail.inFrame);
R.cocktail = { flyingFrames: fl.length, inFrameFrames: vis.length, seconds: +(vis.length / fps).toFixed(3) };
R.frames = M.length;
try { R.ffprobe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_frames,codec_name:format=duration', '-of', 'json', video]).toString()); } catch (e) { R.ffprobe = 'ffprobe failed: ' + e.message; }
try { R.audioStreams = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', video]).toString().trim().split(/\s+/).filter(Boolean).length; } catch (e) { R.audioStreams = '?'; }
writeFileSync(`${dir}/check.json`, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R, null, 1));
