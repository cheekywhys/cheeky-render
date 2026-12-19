// leaf.js: "The last leaf", a 7-second vertical (1080Г—1920) test. See STORYBOARD.md.
// One shot: the last leaf lets go of a bare branch at the top of the tall frame and zig-zags down; Clawd jumps for it
// and misses (a gust flips it away), looks around confused, and the leaf settles on Clawd's head by itself.
(() => {
  const G = 1460, u = 42, CX = 520;                    // ground line, Clawd's size, Clawd's x
  const LEAF = '#D9622E', LEAF_LT = '#F0A048';
  const DETACH = [740, 330];                           // where the leaf hangs on the branch
  const tLet = 1.0, tJump0 = 3.1, tJump1 = 3.62, tLand = 4.85, tIris = 6.2;

  // ---------- set pieces ----------
  function backdrop(t) {
    boilSeed('sky');
    paint(rectPts(-300, -300, W + 600, H + 600), { wash: '#F4DCC8', ink: null });
    paint(ellPts(300, 520, 520, 420, 26, 8), { fill: '#F7C9A6', fillOp: 120, bleed: .25, tex: .5, ink: null });   // warm haze
    boilSeed('far');
    paint(ellPts(760, G + 150, 900, 300, 36, 3), { wash: mixCol('#C9B08A', '#F4DCC8', .35), ink: null });          // far hill
    boilSeed('ground');
    paint(rectPts(-300, G - 18, W + 600, 900, 3), { wash: '#B9A060', fill: mixCol(PAL.sap, '#B9A060', .5), fillOp: 90, bleed: .05, tex: .6, ink: null });
    inkLine([[-300, G - 16], [W / 2, G - 22], [W + 300, G - 14]], 1, PAL.ink, 'ink', .5);
    for (let i = 0; i < 7; i++) {                       // the leaves that fell before this one, lying in the grass
      boilSeed('fallen' + i);
      const x = 60 + hash(i + 40) * 960, y = G + 90 + hash(i + 50) * 360;
      leaf(x, y, 40 + 16 * hash(i + 60), (hash(i + 70) - .5) * 2.4, mixCol(LEAF, '#B9A060', .35 + .3 * hash(i + 80)));
    }
    for (let i = 0; i < 9; i++) {                       // grass tufts, swaying on their own clocks
      boilSeed('tuft' + i);
      const x = 40 + hash(i + 7) * 1000, y = G - 8 + hash(i + 3) * 60, sw = wob(t, .45, hash(i) * 3) * 6;
      if (Math.abs(x - CX) < 200) continue;
      for (const k of [-1, 0, 1]) inkLine([[x + k * 8, y], [x + k * 13 + sw, y - 26 - 10 * hash(i + k + 20)]], .8, mixCol(PAL.sap, PAL.ink, .2), 'inkfine', .4);
    }
  }
  // the bare branch reaching in from the top-right; it sways a little and springs when the leaf lets go
  function branch(t) {
    boilSeed('branch');
    const s = 6 * wob(t, .3) + 14 * spring(t, tLet, 4, 14);
    const P = [[1220, 120], [1020, 190], [870, 235 + s * .5], [690, 265 + s]];
    paint(ribbon(P, 80, 16), { wash: '#6B4A3A', ink: PAL.ink, sw: 1 });
    paint(ribbon([[960, 210], [900, 120], [840, 80 + s * .3]], 26, 8), { wash: '#6B4A3A', ink: PAL.ink, sw: .8 });
    return s;
  }
  // a leaf around (x, y), r long, rotated
  function leaf(x, y, r, rot, col = LEAF) {
    push(); translate(x, y); rotate(rot);
    const pts = []; for (let i = 0; i <= 10; i++) { const a = i / 10; pts.push([lerp(-r, r, a), -Math.sin(a * Math.PI) * r * .42]); }
    for (let i = 9; i > 0; i--) { const a = i / 10; pts.push([lerp(-r, r, a), Math.sin(a * Math.PI) * r * .42]); }
    if (col === LEAF) paint(pts, { wash: LEAF, fill: LEAF_LT, fillOp: 70, bleed: .05, tex: .4, ink: PAL.ink, sw: .8 });
    else paint(pts, { wash: col, ink: PAL.ink, sw: .6 });   // background leaves: flat wash only (cheap)
    inkLine([[-r * 1.35, r * .08], [-r * .6, 0], [r * .8, 0]], .6, PAL.ink, 'inkfine', .4);
    pop();
  }

  // ---------- the leaf's flight: a falling leaf swings like a pendulum (eases at the end of every swing) ----------
  const FLIGHT = [[tLet, DETACH], [1.75, [580, 560]], [2.45, [400, 760]], [3.05, [620, 860]], [3.36, [720, 880]],
                  [3.75, [930, 700]],   // the gust: up and away, right past the reaching arm at the top of the jump
                  [4.3, [800, 900]], [tLand, [CX + 30, 0]]];   // the last y is replaced by Clawd's head
  function leafAt(t, headY) {
    if (t <= tLet) return DETACH;
    const keys = FLIGHT.map(([k, p], i) => i === FLIGHT.length - 1 ? [k, [p[0], headY]] : [k, p]);
    return kf(t, keys);
  }

  function shot(t, lt, dur) {
    camBegin(CX + 10 * Math.sin(lt * .7), kf(lt, [[0, 960], [4.6, 980], [dur, 1040]]), kf(lt, [[0, 1], [4.6, 1.02], [dur, 1.12]]));
    backdrop(t);
    const sway = branch(t);

    // Clawd's acting
    const mood = emotions(t, [[0, 'bored'], [1.3, 'surprised'], [1.95, 'determined'], [3.8, 'confused'], [4.95, 'surprised'], [5.45, 'happy']], { take: .6 });
    const hop = jump(t, tJump0, tJump1, 3.2);
    const cl = { ...mood, dy: (mood.dy || 0) + hop.dy, sq: (mood.sq || 0) + hop.sq };
    // reaching up in the jump: the near (right) arm leads, the other lags and reaches less
    const reach = seg(t, tJump0 - .05, tJump0 + .15) * (1 - seg(t, tJump1 - .05, tJump1 + .25));
    cl.aR = lerp(cl.aR ?? .2, 1.5, reach); cl.aL = lerp(cl.aL ?? .2, .9, seg(t, tJump0 + .05, tJump0 + .25) * (1 - seg(t, tJump1, tJump1 + .3)));
    const headY = G + (cl.dy || 0) * u - 8 * u * (1 - (cl.sq || 0)) - 8;

    // where the leaf is, and where Clawd looks
    let [lx, ly] = leafAt(t, headY);
    if (t >= tLand) { lx = CX + 30; ly = headY; }
    if (t > 1.25 && t < 3.8) {                       // eyes follow the leaf
      cl.lookX = clamp((lx - CX) / 260, -1, 1); cl.lookY = clamp((ly - (G - 6 * u)) / 400, -1, .3);
    } else if (t >= 3.8 && t < 4.9) {                // confused: looks around at ground level, never up
      cl.lookX = Math.sin((t - 3.8) * 7); cl.lookY = .3;
    } else if (t >= 4.9 && t < 5.45) {               // eyes roll up to the leaf on its head
      cl.lookX = .2; cl.lookY = -1;
    }
    clawd(CX, G, u, cl);

    // the leaf: trembles on the branch, lets go, flies, settles on the head with a little wobble
    boilSeed('leaf');
    let rot;
    if (t < tLet) {
      const shiver = seg(t, .55, tLet);
      rot = .9 + shiver * .25 * Math.sin(t * 60);
      leaf(DETACH[0], DETACH[1] + sway, 70, rot);
    } else if (t < tLand) {
      const a = leafAt(t - .03, headY), b = leafAt(t + .03, headY), vx = (b[0] - a[0]) / .06;
      rot = clamp(vx / 700, -.8, .8) + .15 * Math.sin(t * 5);
      leaf(lx, ly, 70, rot);
    } else {
      rot = -.12 + .35 * spring(t, tLand, 5, 16) + (cl.rot || 0);
      leaf(lx + (cl.dx || 0) * u, ly, 70, rot);
    }

    const eye = toScreen(CX, G - 4 * u);
    camEnd();
    boilSeed('transition');
    if (lt < .6) iris(...eye, lerp(0, 1900, easeIn(lt / .6)));   // open on Clawd
    if (lt > tIris) {                                              // close to Clawd, hold, shut
      const r = lt < tIris + .4 ? lerp(1900, 300, ease(seg(lt, tIris, tIris + .4))) : lt < dur - .25 ? lerp(300, 280, seg(lt, tIris + .4, dur - .25)) : lerp(280, 0, easeIn(seg(lt, dur - .25, dur - .03)));
      iris(...eye, r);
    }
  }

  shots([[0, shot]]);
})();
