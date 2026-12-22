// d2/maps_probe_clip.mjs — maps_probe_1: три сцены danube_1 с шарами движка towers. Настройки для d2/clip_render.mjs.
// Render: node d2/maps_probe_clip.mjs <outDir> <w> <fps>; кадры: node d2/maps_probe_clip.mjs --shots <dir> 1080 0.3 1.2 2.9 6.0
import { render, isMain } from './clip_render.mjs';
const C = {
  clip: 'maps_probe_1', page: 'd2/maps_probe.html', end: 'MPR.END', tl: 'page', sheet: '8x2', dur: 6.932,
  notLoop: true,   // проба, не петля (tools/checks_lib.loopProbe): действует при статусе test
};
export default C;
if (isMain(import.meta.url)) await render(C);
