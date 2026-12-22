// d2/kg_clip.mjs — korea_germany_2018_1 settings for the common tools (tools_unify_1 proof; the old d2/kg_render.mjs, kg_shots.mjs,
// tools/kg_sfx_mix.mjs stay and still build the published clip). Render: node d2/kg_clip.mjs <outDir> <w> <fps>; shots: node d2/clip_shots.mjs
// d2/kg_clip.mjs <dir> name=t …; sound: node tools/sfx_mix.mjs d2/kg_clip.mjs; chunk: node tools/patch_chain.mjs d2/kg_clip.mjs --start S --seconds L --sound
import { render, isMain } from './clip_render.mjs';
const H = n => `tasks/hand_of_god_1_sfx/${n}.mp3`, SND = 'out/korea_germany_2018_1/sound', DUR = 18.154;
const C = {
  clip: 'korea_germany_2018_1', page: 'd2/kg.html', end: 'KG.END', tl: '1080', sheet: '8x4', shotsWidth: false,
  music: `${SND}/music_ref.wav`, beats: `${SND}/beats.json`,
  sound: {
    dur: DUR, music: { rec: 'music_lib/записи/murder_in_my_mind_rec.m4a', at: 19.0 + 0.82 },   // track 0:19.0 = rec 19.82 s
    loop: /crowd_bg/, fade: [[/crowd_bg/, .4]], pad: 16,
    cues: [   // [start s, file, peak dBFS, length s, fade-in s, note]; times = d2/kg_scenes.js
      [0.000, H('crowd_bg'), -24, DUR, 0, 'stadium hum, the whole clip'],
      [0.000, H('whistle'), -16, .55, 0, 'corner whistle (short)'],
      [2.166, H('whistle'), -14, .9, 0, 'whistle WH1 → the referee draws the VAR'],
      [3.166, H('crowd_goal'), -12, 1.0, .05, 'roar on GOAL ✓ (goal 1), cut at the 90+5\' cut S2 4.165'],
      [14.135, H('crowd_goal'), -11, 2.5, 0, 'roar on the ball in the empty net NET2 (goal 2)'],
      [15.156, H('whistle'), -13, 1.6, 0, 'final whistle S4'],
    ],
    mux: { sfx: `${SND}/sfx_mix.wav`, music: `${SND}/music_ref.wav` },
  },
};
export default C;
if (isMain(import.meta.url)) await render(C);
