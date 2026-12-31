// Movement base: BABY NICO (La Lechuza, ten months; white shirt, red socks).   makeNico({ id, colours: { shirt, sock ... }, socks: { L: false } = that foot is bare })
//   He sits, crawls, claps, reaches up, cries and is held: moves "baby", "babyCrawl", "babyHeld" (moves-baby.mjs). He cannot stand: "stand" is only for looking at the drawing.
import * as LZ from "../../../legend-lz-look.mjs";
import { nicoHead, NICO_EXPR, B0 } from "../../cast/lz-nico.mjs";
import { person, ringsFor, taperLine, mixc, lerp, INK, f1 } from "../wardrobe.mjs";

const SK = { f: "#e09154", s: "#b16646", l: "#f5b175" };
export const NICO_PROP = { H: 2.92, hip: 0.94, knee: 0.52, ankle: 0.12, shoulder: 1.98, neck: 2.06, head: 2.46, sw: 0.27, hw: 0.17, ua: 0.42, fa: 0.38, hand: 0.26, foot: 0.32, hunch: 0 };
export function makeNico(o = {}) {
  const c = { shirt: "#f7e4c6", shirtD: "#cc9f90", sock: "#b63f41", sockD: "#7f2f3b", sockL: "#de6853", ...(o.colours ?? {}) }, cl = { f: c.shirt, d: c.shirtD, l: c.shirt }, prop = { ...NICO_PROP }, bare = (S) => o.socks?.[S] === false;
  const shape = [[-0.3, 0.2, 0.18, 0.02], [-0.24, 0.33, 0.29, 0.01], [-0.13, 0.41, 0.36], [0.0, 0.44, 0.39], [0.14, 0.44, 0.39], [0.34, 0.42, 0.37, 0.01], [0.6, 0.36, 0.31, 0.01], [0.84, 0.32, 0.27], [1.0, 0.29, 0.22], [1.09, 0.21, 0.17], [1.14, 0.15, 0.14]];
  return person({
    id: o.id ?? "nico", kind: "baby", prop, handLen: 0.27, headSize: 0.86, skin: SK, colours: c, hangOut: 0.16, neckR: 0.13, rings: ringsFor(prop, shape, { n: 18 }), waist: prop.hip, sock: true, splitLegs: true, shorts: { c: cl, from: 0.3, to: 0.6, skin: 0.45, wide: 1.14 },
    faces: { B0, E: NICO_EXPR, calm: "smile", fear: ["quiet", { name: "quiet", eo: 1.26, mo: 0.05, ms: -0.4, mw: 0.6, bi: 0.05 }], cry: [{ name: "cry", mo: 0.1, tear: 0 }, { name: "cry", mo: 0.2, tear: 0 }], scream: [{ name: "cry", mo: 0.19, tear: 0, low: 0.2 }, { name: "cry", mo: 0.25, tear: 0, mw: 1.2 }], lie: ["smile", "happy"], relief: ["sleepy", "smile"], happy: ["happy", "laugh"] },
    top: { c: cl, marks: ({ S, n, w }) => { let s = ""; for (const [f, a, b] of [[34, 0.3, 0.52], [-30, 0.18, 0.4], [150, 0.25, 0.5], [-150, 0.2, 0.42]]) { const l = S.line(Array.from({ length: 6 }, (_, i) => [f + 14 * Math.sin(i * 0.6), lerp(a, b, i / 5) * n]), 0.2); if (l) s += taperLine(l, w * 0.6, { a: 0.8, b: 0.8, col: mixc(c.shirtD, INK, 0.25) }); }
      const r = S.line(Array.from({ length: 25 }, (_, i) => [S.at(n * 0.93).mid - 84 + i * 7, n * 0.93]), 0); return s + (r ? taperLine(r, w * 0.6, { a: 0, b: 0, col: mixc(c.shirtD, INK, 0.3) }) : ""); } },
    leg: { top: { h: prop.hip + 0.12, w: 0.36, d: 0.27 }, r: [0.2, 0.165, 0.125], hem: 0.8 }, legC: { f: SK.f, d: SK.s },
    arm: { widths: [0.15, 0.14, 0.12, 0.1], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.74, widths: [0.17, 0.18, 0.19, 0.2], cloth: () => cl, cuff: 0.035 } },
    foot: { w: 0.115, h: 0.17, ankle: 0.115, shaft: 0.125, up: 0.55, col: () => ({ f: c.sock, d: c.sockD }), marks: (q) => (bare(q.S) ? "" : knit(q, c)) },
    head: (st, a) => { LZ.mood(st.mood ?? "home"); return nicoHead({ ...a, expr: "smile", ...(st.face ?? {}), t: st.t ?? 0, seed: 9, blink: st.face?.blink ?? 0 }); },
  });
}
function knit({ cam, at, sole, k }, c) {   // a cream zigzag round the cuff, little stitches on the foot
  const Z = Array.from({ length: 11 }, (_, i) => cam.px(at(0.62 + (i % 2) * 0.16, -1.1 + i * 0.22)).slice(0, 2)); let s = taperLine(Z, 0.014 * k, { a: 0, b: 0, col: mixc(c.sockL, "#fff4dc", 0.65) });
  for (const [u, v] of [[0.2, -0.4], [0.25, 0.4], [0.5, 0], [0.55, -0.6], [0.6, 0.6]]) { const p = cam.px(sole(u, v)), g = 0.02 * k; s += `<path d="M${f1(p[0] - g)} ${f1(p[1] - g * 0.6)}L${f1(p[0])} ${f1(p[1] + g * 0.5)}L${f1(p[0] + g)} ${f1(p[1] - g * 0.6)}" fill="none" stroke="${c.sockD}" stroke-width="${f1(0.009 * k)}"/>`; }
  return s;
}
