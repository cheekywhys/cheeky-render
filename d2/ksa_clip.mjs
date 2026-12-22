// d2/ksa_clip.mjs — saudi_argentina_2022_1 settings for the common tools (as d2/kg_clip.mjs). Render: node d2/ksa_clip.mjs <outDir> <w> <fps>;
// shots: node d2/clip_shots.mjs d2/ksa_clip.mjs <dir> name=t …; sound: node tools/sfx_mix.mjs d2/ksa_clip.mjs
// Times = d2/ksa_scenes.js (beat n = 0.171 + 0.6308·n; END = beat 28 = 17.833 s). Stadium sounds only in Lusail (S1–S3, S5); Riyadh S4 = music only.
import { render, isMain } from './clip_render.mjs';
const H = n => `tasks/hand_of_god_1_sfx/${n}.mp3`, SND = 'out/saudi_argentina_2022_1/sound', DUR = 17.833;
// flat literal (tools/inbox/draft.mjs reads it as data); the sound block is attached below
const C = {
  clip: 'saudi_argentina_2022_1', page: 'd2/ksa.html', end: 'KSA.END', tl: '1080', sheet: '8x4', shotsWidth: false,
  music: 'out/saudi_argentina_2022_1/sound/music_ref.wav', beats: 'out/saudi_argentina_2022_1/sound/beats.json',
};
C.sound = {
    dur: DUR, music: { rec: 'music_lib/Hadal Ahbek - Issam Alnajjar (28s).mp3', at: 0 },   // the track from 0:00, file = track
    loop: /crowd_bg/, fade: [[/crowd_bg/, .25]], pad: 16,
    cues: [   // [start s, file, peak dBFS, length s, fade-in s, note]
      [0.000, H('crowd_bg'), -25, 9.002, 0, 'stadium hum S1–S3 (cut on the drop 9.002 = Riyadh)'],
      [0.000, H('crowd_goal'), -15, .95, 0, 'roar: the hook — the ball already in the net at frame 0'],
      [2.063, H('whistle'), -15, .55, 0, 'penalty whistle'],
      [3.000, H('crowd_goal'), -15, 1.2, .03, 'roar on the penalty 1:0 (10\')'],
      [6.150, H('crowd_goal'), -13, 1.3, .03, 'roar on 48\' 1:1 (al-Shehri)'],
      [8.371, H('crowd_goal'), -10, .63, 0, 'roar on 53\' 1:2 — the loudest; cut at the drop'],
      [13.418, H('crowd_bg'), -27, 4.415, .2, 'stadium hum S5 (Lusail half, the cup)'],
    ],
    mux: { sfx: `${SND}/sfx_mix.wav`, music: `${SND}/music_ref.wav` },
};
export default C;
if (isMain(import.meta.url)) await render(C);
