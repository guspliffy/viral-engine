// Self-test for tools/svg2d/framecheck.mjs: synthetic probe(t) scenes with known faults (seconds, no browser).
//   node tools/svg2d/framecheck-selftest.mjs        -> prints each report, exit 1 if any scene's findings differ
// A: a face drifting off the edge, a caption over a face, a prop jumping hands across a cut, fingers 2 -> 1.
// B: the same scene done right (prop put down between hands, fingers only rise, caption clear): no findings.
// C: a prop teleporting inside a shot, a prop appearing mid-shot, a caption carried into a shot after its line.
// D: a new line's caption that starts 0.2 s before a cut (CAPTION_EARLY); the next line starts on its own shot (clean).
import { checkScene, report } from "./framecheck.mjs";

const shot = (t) => (t < 2 ? "a" : "b");
const A = {
  DUR: 4, LINES: [{ id: "L1", t0: 0.8, t1: 1.6 }],
  probe: (t) => ({
    shot: shot(t),
    faces: [{ id: "hero", x: 600 + t * 200, y: 1200, r: 100 }, { id: "pal", x: 300, y: 400, r: 90 }],
    props: [{ id: "paw", x: 500 + t * 10, y: 1400, holder: t < 2 ? "kid.handL" : "kid.handR", state: { fingers: t < 3 ? 2 : 1 } }],
    caption: t >= 1 && t < 1.5 ? { x0: 200, y0: 350, x1: 880, y1: 430 } : null, captionLine: t >= 1 && t < 1.5 ? "L1" : null,
  }),
};
const B = {
  DUR: 4, LINES: [{ id: "L1", t0: 0.8, t1: 1.6 }],
  probe: (t) => ({
    shot: shot(t),
    faces: [{ id: "hero", x: 600 + t * 60, y: 1200, r: 100 }, { id: "pal", x: 300, y: 900, r: 90 }],
    props: [{ id: "paw", x: t < 1.5 ? 500 + t * 900 : 1850 - t * 10, y: 1400, holder: t < 1.5 ? "kid.handL" : t < 2.5 ? "world" : "kid.handR", state: { fingers: t < 3 ? 1 : 2 } }],
    caption: t >= 1 && t < 1.6 ? { x0: 200, y0: 250, x1: 880, y1: 330 } : null, captionLine: t >= 1 && t < 1.6 ? "L1" : null,
  }),
};
const C = {
  DUR: 4, LINES: [{ id: "L1", t0: 0.2, t1: 1.0 }],
  probe: (t) => ({
    shot: shot(t),
    faces: [{ id: "hero", x: 540, y: 1100, r: 100 }],
    props: [{ id: "cap", x: t < 1 ? 300 : 700, y: 1500, holder: "son.handR" }, ...(t >= 3 ? [{ id: "envelope", x: 540, y: 1600, holder: "world" }] : [])],
    caption: t >= 0.3 && t < 2.4 ? { x0: 200, y0: 250, x1: 880, y1: 330 } : null, captionLine: t >= 0.3 && t < 2.4 ? "L1" : null,
  }),
};

const D = {
  DUR: 4, LINES: [{ id: "L1", t0: 0.2, t1: 1.6 }, { id: "L2", t0: 1.8, t1: 2.8 }, { id: "L3", t0: 3.0, t1: 3.8 }],
  probe: (t) => ({
    shot: t < 2 ? "a" : t < 3 ? "b" : "c",
    faces: [{ id: "hero", x: 540, y: 1100, r: 100 }],
    props: [],
    caption: t >= 0.2 && t < 3.8 ? { x0: 200, y0: 250, x1: 880, y1: 330 } : null, captionLine: t < 0.2 ? null : t < 1.8 ? "L1" : t < 3.0 ? "L2" : t < 3.8 ? "L3" : null,
  }),
};

// E: L1 is still spoken 0.1 s after the cut at 2 s (CAPTION_TAIL); L2 runs on for 0.6 s over the next cut on purpose (clean)
const E = {
  DUR: 4, LINES: [{ id: "L1", t0: 0.2, t1: 2.1 }, { id: "L2", t0: 2.2, t1: 3.6 }],
  probe: (t) => ({
    shot: t < 2 ? "a" : t < 3 ? "b" : "c", faces: [], props: [],
    caption: t >= 0.2 && t < 3.6 ? { x0: 200, y0: 250, x1: 880, y1: 330 } : null, captionLine: t < 0.2 ? null : t < 2.2 ? "L1" : t < 3.6 ? "L2" : null,
  }),
};

// F: "key. And" tears two sentences (CAPTION_TORN); the same words split at the full stops, an ellipsis inside a sentence and two whole sentences are clean
const ws = (at, s) => ({ at, ws: s.split(" ").map((w, i) => [w, at + i * 0.2, at + i * 0.2 + 0.2]) });
const F = {
  DUR: 4, LINES: [], probe: () => ({ shot: "a", faces: [], props: [], caption: null, captionLine: null }),
  LINE: {
    L1: { at: 0, phrases: [ws(0, "Boots. A cough. The"), ws(1, "key. And nobody there.")] },
    L2: { at: 1, phrases: [ws(0, "Boots. A cough."), ws(1, "The key."), ws(1.5, "And nobody there.")] },
    L3: { at: 2, phrases: [ws(0, "He never came"), ws(1, "back... far away.")] },
    L4: { at: 3, phrases: [ws(0, "First you hear him. Then he comes.")] },
  },
};

// G: the last 0.5 s is one black rect (END_BLANK); H: the same film stopped on its last picture, I: a single painted plate is a picture (clean)
const still = { LINES: [], LINE: {}, FPS: 10, probe: () => ({ shot: "a", faces: [], props: [], caption: null, captionLine: null }) };
const PIC = `<svg><defs><path d="M0 0"/></defs><rect/><path d="M1 1"/></svg>`, BLACK = `<svg><defs><path d="M0 0"/></defs><rect fill="#000"/></svg>`;
const G = { ...still, DUR: 4, draw: (t) => (t < 3.5 - 1e-9 ? PIC : BLACK) };
const H = { ...still, DUR: 3.5, draw: G.draw };
const I = { ...still, DUR: 4, draw: () => `<svg><image href="x"/></svg>` };

// J: no faces handed over, but the drawing logs a head and the caption lies on it (warns); K: the same head from behind, and one the caption clears
const cap = { x0: 300, x1: 780, y0: 500, y1: 590 }, told = { ...still, DUR: 1, probe: () => ({ shot: "a", faces: [], props: [], caption: cap, captionLine: "L1" }) };
const drawHeads = (...hs) => () => { if (globalThis.__HEADLOG) globalThis.__HEADLOG.push(...hs); return PIC; };
const J = { ...told, draw: drawHeads({ owner: "doll", head: [540, 520], rot: 0, headH: 400, k: 1, view: "front" }) };
const K = { ...told, draw: drawHeads({ owner: "doll", head: [540, 520], rot: 0, headH: 400, k: 1, view: "back" }, { owner: "mama", head: [540, 1100], rot: 0, headH: 400, k: 1, view: "front" }) };

const want = {
  J: ["CAPTION_FACE doll"],
  K: [],
  G: ["END_BLANK end"],
  H: [],
  I: [],
  F: ["CAPTION_TORN L1"],
  A: ["CAPTION_FACE pal", "HOLDER_SWITCH paw", "FACE_EDGE hero", "COUNT_BACK paw"],
  B: [],
  C: ["PROP_JUMP cap", "CAPTION_CARRY L1", "PROP_JUMP envelope"],
  D: ["CAPTION_EARLY L2"],
  E: ["CAPTION_TAIL L1"],
};
let bad = 0;
for (const [name, S] of Object.entries({ A, B, C, D, E, F, G, H, I, J, K })) {
  const r = checkScene(S, { fps: 10 }), got = r.findings.map((f) => `${f.kind} ${f.id}`);
  const ok = got.length === want[name].length && got.every((g, i) => g === want[name][i]);
  console.log(`--- scene ${name}: ${ok ? "ok" : "MISMATCH"}\n${report(r, name).text}`);
  if (!ok) { bad++; console.log(`  wanted: ${want[name].join(", ") || "(none)"}\n  got:    ${got.join(", ") || "(none)"}`); }
}
console.log(bad ? `framecheck selftest: ${bad} scene(s) differ` : "framecheck selftest: all 11 scenes as expected");
process.exit(bad ? 1 : 0);
