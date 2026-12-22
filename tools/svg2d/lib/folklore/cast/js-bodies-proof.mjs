// Proof sheets of js-hands.mjs + js-bodies.mjs:  node js-bodies-proof.mjs <sheet> [outdir]   sheet = hands | arms | girl | mom | walker | pairs | motion ; writes <outdir>/<sheet>.svg and prints "w h"
import fs from "node:fs";
import * as JS from "../../legend-js-look.mjs";
import * as H from "./js-hands.mjs";
import * as B from "./js-bodies.mjs";
import * as HD from "./js-heads.mjs";
const [, , sheet = "hands", out = "out/js-b1"] = process.argv, REF = new URL("../../../../../storyboards/series/legend/jiangshi/design/ref/", import.meta.url);
const key = (n) => `data:image/jpeg;base64,${fs.readFileSync(new URL(`key-${n}.jpg`, REF)).toString("base64")}`;
const cell = (x, y, w, h, svg, label, bg = JS.M.wall, vb = [0, 0, w, h]) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${bg}"/>${svg}</svg><text x="${x + 8}" y="${y + 20}" font-size="17" fill="#fff" font-family="sans-serif">${label}</text>`;
const save = (w, h, s) => { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(`${out}/${sheet}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${JS.defs()}<rect width="${w}" height="${h}" fill="#2a1a2e"/>${s}</svg>`); console.log(w, h); };
JS.resetIds(); JS.mood("hush");
if (sheet === "hands") {
  const N = Object.keys(H.HANDS), cw = 260; let s = "";
  N.forEach((p, i) => { const x = (i % 6) * cw, y = Math.floor(i / 6) * cw, h = H.hand(p, { x: 50, y: 145, k: 360, who: ["girl", "mom", "walker", "dad"][i % 4] }), bar = /grip|pinch|clasp/.test(p) ? `<rect x="${h.at.grip[0] - 14}" y="20" width="28" height="220" fill="${JS.M.pap}" stroke="${JS.E.ink}" stroke-width="7"/>` : ""; s += cell(x, y, cw - 2, cw - 2, h.under + bar + h.over, p); });
  const who = ["girl", "mom", "walker"], T = [["rest", [190, 420]], ["flat", [330, 180]], ["point", [300, 90]], ["fist", [200, 220]], ["grip", [60, 330]], ["palmUp", [340, 260]]];
  T.forEach(([p, wr], i) => { const x = i * cw, y = 3 * cw, r = H.limb({ from: [110, 110], pose: p, wrist: wr, k: 190, who: who[i % 3], bend: i === 4 ? 1 : i === 3 ? 1 : 1, side: 1 }); s += cell(x, y, cw - 2, 520, r.arm + r.under + r.over, `${p} ${who[i % 3]}`, JS.M.wall, [0, 0, cw * 1.6, 520 * 1.6]); });
  save(cw * 6, cw * 3 + 520, s);
}
const HEAD = { girl: HD.girlHead, mom: HD.momHead, walker: HD.walkerHead }, BODY = { girl: B.girlBody, mom: B.momBody, walker: B.walkerBody }, kb = (s) => (s.length / 1024).toFixed(0) + "k";
export const one = (who, pose, st, ho = {}) => { const b = BODY[who](pose, { t: 0.4, ...st }), h = b.at.headAt && !ho.none ? HEAD[who]({ ...b.at.headAt, t: st.t ?? 0.4, light: st.light, ...ho }) : { back: "", front: "" }; return { svg: h.back + b.back + b.front + h.front + b.handsUnder + b.hands, b, kb: kb(b.back + b.front + b.hands + b.handsUnder) }; };
const board = (who, L, cw = 390, ch = 600, cols = 4) => { let s = ""; L.forEach(([p, st, ho, n], i) => { const a = one(who, p, st, ho); s += cell((i % cols) * cw, Math.floor(i / cols) * ch, cw - 3, ch - 3, a.svg, `${n ?? p} ${a.kb}`); }); save(cw * cols, ch * Math.ceil(L.length / cols), s); };
if (sheet === "girl") board("girl", [
  ["bust", { head: [180, 140], k: 185, sh: 1 }, { expr: "terror", hold: 1 }], ["hold", { head: [190, 130], k: 150, slide: 0.35 }, { expr: "open", hold: 1 }], ["standUp", { head: [170, 90], k: 88 }, { expr: "love" }], ["standUp", { head: [170, 90], k: 88, bow: 1 }, { expr: "ashamed" }, "standUp bow"],
  ["standBack34", { head: [170, 90], k: 88 }, {}], ["small", { head: [170, 90], k: 88, phase: 0.5 }, {}, "small walk"], ["small", { head: [130, 120], k: 88, push: 1, phase: 0.4 }, {}, "small push"], ["stool", { head: [130, 100], k: 88, step: 1 }, { expr: "curious", hold: 1 }],
  ["side", { head: [170, 140], k: 185, near: { pose: "flat", grip: [300, 260] } }, { expr: "joyCry" }], ["lap", { head: [170, 110], k: 120, near: { pose: "palmUp", wrist: [40, 200], ang: -120, side: -1 }, far: { pose: "palmUp", wrist: [310, 190], ang: -60 } }, { expr: "happy", talk: 0.6 }], ["backView", { head: [190, 140], k: 185, view: "34" }, {}, "back 34"], ["backView", { head: [190, 140], k: 185, view: "back" }, {}, "back"],
  ["walkBack", { head: [230, 90], k: 100, phase: 0.5 }, { expr: "idea", hold: 1 }], ["kneel", { head: [170, 150], k: 120, mouth: [285, 140], u: 1 }, { expr: "begging", talk: 0.7 }], ["kneelFront", { head: [190, 150], k: 120, flip: true }, { expr: "relief" }], ["stool", { head: [130, 100], k: 88, step: 0.4 }, { expr: "curious", hold: 1 }, "stool .4"]]);
if (sheet === "mom") board("mom", [["bust", { head: [190, 150], k: 180, flip: true, near: { pose: "flat", grip: [150, 268], ang: 20 } }, { expr: "listen" }], ["kneel", { head: [150, 150], k: 135 }, { expr: "tender" }], ["kneel", { head: [150, 150], k: 135, near: { hide: false }, far: { pose: "thumb", grip: [60, 200], side: -1 } }, { expr: "tender" }, "kneel thumb"], ["kneelHug", { head: [190, 150], k: 130 }, { expr: "soft" }],
  ["lie", { head: [90, 300], k: 130, quilt: true }, { expr: "asleep" }], ["lie", { head: [90, 300], k: 130 }, { expr: "asleep" }, "lie no quilt"], ["turnOver", { head: [90, 300], k: 105, u: 0.5, quilt: true }, { expr: "asleep" }], ["turnOver", { head: [90, 300], k: 105, u: 1, quilt: true }, { expr: "asleep" }]]);
if (sheet === "walker") board("walker", [["bust", { head: [170, 150], k: 170, near: { pose: "point", wrist: [280, 300], ang: -80 } }, { expr: "rule", talk: 0.5 }], ["kneelReach", { head: [120, 260], k: 130, flip: true, u: 0 }, { expr: "urgent" }], ["kneelReach", { head: [170, 260], k: 130, flip: true, u: 1 }, { expr: "urgent" }, "reach u1"], ["leave", { head: [180, 90], k: 85, phase: 0.4 }, {}], ["slapArm", { grip: [100, 200], k: 170, u: 1 }, {}], ["slapArm", { grip: [100, 200], k: 170, u: 0.5 }, {}, "slap .5"]], 390, 600, 3);
if (sheet === "pairs") {
  const kk = (n, x, vb) => `<svg x="${x}" y="0" width="560" height="900" viewBox="${vb}"><image width="676" height="1200" href="${key(n)}"/></svg>`, sc = [[75.6, 268.8 + 1.374 * 440, 676 * 1.374, 760 * 1.374]];
  JS.mood("last"); const pm = B.pairMouth({ t: 0.4 }), [x0, y0, w0, h0] = sc[0]; let s = cell(0, 0, 560, 630, pm.svg, `pairMouth ${kb(pm.svg)}`, JS.M.wall, [x0, y0, w0, h0]) + `<svg x="562" y="0" width="560" height="630" viewBox="0 440 676 760"><image width="676" height="1200" href="${key("I7")}"/></svg>`;
  const pa = B.pairArms({ t: 0.4 }); s += cell(1124, 0, 436, 630, pa.svg, `pairArms ${kb(pa.svg)}`, JS.M.wall, [120, 780, 780, 1127]);
  JS.mood("night"); const b1 = one("girl", "bust", { head: [163, 773], k: 195, sh: 1 }, { expr: "terror", hold: 1, look: [0.8, -1] }); s += cell(0, 632, 560, 860, b1.svg, `bust ${b1.kb}`, JS.M.wall, [0, 650, 358, 550]) + `<svg x="562" y="632" width="560" height="860" viewBox="0 650 358 550"><image width="676" height="1200" href="${key("I1-v2")}"/></svg>`;
  JS.mood("awake"); const p14 = B.pairMouth({ t: 0.4, adultMouth: [560, 1130] }); s += cell(1124, 632, 436, 860, p14.svg, "girl alone + adultMouth", JS.M.wall, [60, 960, 640, 960]);
  save(1560, 1492, s);
}
if (sheet === "motion") {
  const W = 200, h = 300, N = 10, row = (r, f, lab) => { let s = ""; for (let i = 0; i < N; i++) s += cell(i * (W + 2), r * (h + 2), W, h, f(i / 12, i / (N - 1)), `${lab} ${(i / 12).toFixed(2)}`); return s; };
  save(N * (W + 2), 6 * (h + 2), row(0, (t, u) => one("girl", "hold", { head: [100, 60], k: 62, t, slide: u }, { expr: "open", hold: 1, t }).svg, "slide") + row(1, (t, u) => one("girl", "walkBack", { head: [150, 45], k: 48, t, phase: u * 1.6, feel: 1 }, { expr: "idea", hold: 1, t }).svg, "walkBack") + row(2, (t, u) => one("girl", "drop", { head: [150, 45], k: 42, t, u }, { expr: "brave", t }).svg, "drop") +
    row(3, (t, u) => `<g transform="scale(.27) translate(-60 -780)">${B.pairMouth({ t, u: u * 1.3 }).svg}</g>`, "to the mouth") + row(4, (t, u) => `<g transform="scale(.25) translate(-90 -800)">${B.pairArms({ t, u: u * 1.2 }).svg}</g>`, "arms close") + row(5, (t, u) => one("walker", "kneelReach", { head: [120, 130], k: 60, t, flip: true, u: u * 1.4, ring: (u - 0.7) / 0.3 }, { expr: "urgent", t }).svg, "reach"));
}
