// inbox_3d: облачный черновик шага Б (20.12)
// viewer_cases/kg/kg_tl_clip.mjs — dry run of the COPY of korea_germany_2018_1 for the viewer checks (viewer_check_2a, 20.12).
//   node viewer_cases/kg/kg_tl_clip.mjs <outDir> 540 30 --timeline-only   → <outDir>/timeline.json with the viewer data (on, holder, a, motion, cameraPos, lastScene)
// Not a render of the published clip: d2/kg_clip.mjs / d2/kg_render.mjs and d2/kg_scenes.js stay as they are. Run from the project folder.
import { render, isMain } from '../../d2/clip_render.mjs';
const C = { clip: 'korea_germany_2018_1_tl', page: 'viewer_cases/kg/kg_tl.html', end: 'KG.END', tl: '1080', sheet: '8x4' };
export default C;
if (isMain(import.meta.url)) await render(C);
