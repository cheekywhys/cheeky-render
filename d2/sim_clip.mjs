// d2/sim_clip.mjs — similar_indonesia_1 settings for the common tools (tools_unify_1 proof; the old d2/sim_render.mjs, sim_shots.mjs stay).
// Render: node d2/sim_clip.mjs <outDir> <w> <fps>; shots: node d2/clip_shots.mjs d2/sim_clip.mjs <dir> <w> name=t …; sound = the ready music_ref.wav.
import { render, isMain } from './clip_render.mjs';
const C = {
  clip: 'similar_indonesia_1', page: 'd2/sim.html', end: 'SIM.END', tl: 'page', sheet: '8x4', shotsWidth: true,
  music: 'out/similar_indonesia_1/sound/music_ref.wav', beats: 'out/similar_indonesia_1/beats.json',
  sound: { mux: { sfx: 'out/similar_indonesia_1/sound/music_ref.wav' } },   // music only: the chain's --sfx was the music cut itself
};
export default C;
if (isMain(import.meta.url)) await render(C);
