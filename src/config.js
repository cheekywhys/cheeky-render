// config.js: project settings.
//   duration: the video's length in seconds.
//   bpm:      the rhythm that bounces, dances and pulse() follow. Clawd always moves to some beat; if the video has music,
//             set this to the song's tempo, and set offset to the time in seconds of its first downbeat.
//   width/height: canvas size in pixels (default 1920×1080). 1080×1920 is vertical.
// Current video: src/scenes/distances.js (COUNTRY DISTANCES Part 1, 15.0 s = 32 beats at 128 BPM, loop).
// Earlier: src/scenes/russia.js { duration: 6.5, bpm: 16 * 60 / 6.5 }, src/scenes/leaf.js { duration: 7, bpm: 100 } — both 1080×1920.
const PROJECT = { duration: 15, bpm: 128, offset: 0, width: 1080, height: 1920 };
