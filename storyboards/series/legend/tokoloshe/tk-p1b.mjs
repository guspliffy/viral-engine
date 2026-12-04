// The Tokoloshe board, PART 1b: shots 7-12 (21.40-36.00 at 1x). Typed from SHOT-SPEC.md lines 245-388; numbers are the spec's, nothing chosen here. Contract: header of tk.mjs.
// MISSING fallbacks: M2 (girl lying seen from the foot) = `whisper` pose seated at the pillow; M3 (ladle tween) = TS bucket hung -> pour crossfade. Caption splits + y are the one free thing.
export const shots = [];
const push = (s) => shots.push(s);
const cap = (y, ph, o = {}) => ({ x: 540, y, width: 940, ph, ...o });
const ph = (label) => (u, x) => x.K.hold(label);
// shot 7
push({ id: "7", at: 21.40, end: 25.40, fn: ph("7"), cap: cap(430, "Now one corner stood low...|and her foot slid over the edge."),
  cam: (u, x) => { const w = x.K.lin(u / 4.0); return { z: 1.00 + 0.25 * w, cx: 540 + 120 * w, cy: 700 }; } });
// shot 8
push({ id: "8a", at: 25.40, end: 26.90, fn: ph("8a"), cap: null, cam: (u) => ({ z: 1.15 + 0.02 * u / 1.5, cx: 600, cy: 1000 }) });
push({ id: "8b", at: 26.90, end: 28.00, fn: ph("8b"), cap: null, cam: (u, x) => { const w = x.K.lin(u / 1.1); return { z: 1.00 + 0.06 * w, cx: 500 + 120 * w, cy: 1280 }; } });
// shot 9
push({ id: "9", at: 28.00, end: 30.10, fn: ph("9"), cap: cap(430, "First,|it drank."),
  cam: (u, x) => { const w = x.K.lin(u / 2.1); return { z: 1.00 + 0.10 * w, cx: 640 + 40 * w, cy: 1000 - 140 * w }; } });
// shot 10
push({ id: "10", at: 30.10, end: 31.90, fn: ph("10"), cap: cap(430, "Then it came|back for her."),
  cam: (u, x) => { const w = x.K.lin(u / 1.8); return { z: 1.00 + 0.22 * w, cx: 700 - 440 * w, cy: 1280 - 50 * w }; } });
// shot 11
push({ id: "11", at: 31.90, end: 33.10, fn: ph("11"), cap: null, cam: (u, x) => ({ z: 1.00 + 0.03 * x.K.E((u - 0.70) / 0.50), cx: 420, cy: 1300 }) });
// shot 12
push({ id: "12a", at: 33.10, end: 34.20, fn: ph("12a"), cap: cap(430, "Gogo..."), cam: (u) => ({ z: 1.10 + 0.022 * u / 1.1, cx: 450, cy: 1320 }) });
push({ id: "12b", at: 34.20, end: 35.20, fn: ph("12b"), cap: cap(430, "Her gogo|didn't move."), cam: (u, x) => ({ z: 1.00 + 0.06 * x.K.lin(u / 1.0), cx: 540, cy: 960 }) });
push({ id: "12c", at: 35.20, end: 36.00, fn: ph("12c"), cap: null, cam: () => ({ z: 1.00, cx: 440, cy: 1300 }) });
