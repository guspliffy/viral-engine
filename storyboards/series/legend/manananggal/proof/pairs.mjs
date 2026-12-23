// Manananggal: THE FIVE PAIRS (design check, 22 Dec 2026). Five full frames from the real parts, in the yard, with the light clock. COPY THESE CALLS: layer order, points, sizes and yaws are the ones that work.
//   node storyboards/series/legend/manananggal/proof/pairs.mjs [I1,I7,I8,HUG,THROAT] [outdir] [--sheets]      -> <outdir>/<name>.svg + .png (1080x1920) + pairs-<name>.jpg (ours beside the key, 1200 px)
//   FRAMES[name](t) -> the svg inside of one frame: set + people + light. frame(name, t) = the whole svg. Pure in t, so the frames move too.
// LAYER ORDER, every shot:  yard.back > cast shadows > what stands behind > the body that is held > the body that holds > hands > yard.front > grade, vignette, grain
import fs from "node:fs"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import * as MN from "../../../../../tools/svg2d/lib/legend-mnn-look.mjs";
import * as MP from "../../../../../tools/svg2d/lib/legend-mnn-plan.mjs";
import * as YD from "../../../../../tools/svg2d/lib/legend-mnn-yard.mjs";
import * as PR from "../../../../../tools/svg2d/lib/legend-mnn-props.mjs";
import { tala, talaHead, wing, blanket, blinkAt } from "../../../../../tools/svg2d/lib/folklore/cast/mnn-tala.mjs";
import { mateoHead, nanayHead } from "../../../../../tools/svg2d/lib/folklore/cast/mnn-heads.mjs";
import { mateoBody, nanayBody, mateoHalf } from "../../../../../tools/svg2d/lib/folklore/cast/mnn-bodies.mjs";
import { legs } from "../../../../../tools/svg2d/lib/folklore/cast/mnn-legs.mjs";
import { foot, climb } from "../../../../../tools/svg2d/lib/folklore/cast/mnn-feet.mjs";
export const W = 1080, H = 1920, FPS = 30;
const V = MP.VIEWS;

// 13 and 34: the SAME group for climb() in both shots (key-I8 has the feet at the bottom, her face on top; the framing of MP.FOOTMOVE alone leaves no room for the face)
export const FEET34 = { z: .67, d: [357, 731], open: (f = FEET34) => `<g transform="translate(${f.d}) scale(${f.z})">`, in: ([x, y], f = FEET34) => [(x - f.d[0]) / f.z, (y - f.d[1]) / f.z] };

export const FRAMES = {
  // 1 / key-I1: he kneels, both hands round her foot; she hangs over him, claws open on both sides of his throat
  I1(t = .3) {
    MN.mood("lamp"); const y = YD.yard("LEGS", { t, lampProp: false }), lamp = PR.oilLamp({ x: 113, y: 1262, h: 240, t }), RIM = { side: -1, col: MN.E.rim, a: .9 };   // the lamp stands IN FRONT of her wing: drawn after her
    const L = legs({ kind: "tala", ring: [878, 905], foot: [800, 1700], k: 300, near: { x: 672, y: 1762, heel: 0 }, t });   // two legs, the near foot in his hands: it lies BETWEEN his hands: far one (behind: true), L, near one
    const b = mateoBody("kneelFoot", { head: [505, 1180], k: 300, t, rim: RIM, near: { grip: [590, 1762] }, far: { grip: [655, 1668], behind: true } }), h = mateoHead({ ...b.at.headAt, expr: { name: "tender", open: .5, low: 0 }, look: [.4, 1], wet: true, t, light: -1, rim: RIM });
    const T = tala({ pose: "loom", x: 510, y: 590, k: 440, t, light: -1, head: { yaw: 10, pitch: 16, roll: 6, expr: "hungry", hunger: .72, drool: .6, look: [-.1, .6], under: 1 },
      arms: { L: { to: [245, 1120], ang: 62 }, R: { to: [765, 1140], ang: 122 } }, wings: { state: "spread", L: { wrist: [120, 80] }, R: { wrist: [950, 80] } } });
    return y.back + YD.castShadow("LEGS", { x: 760, y: 1740, w: 300, len: 420, kind: "legs" }) + YD.castShadow("LEGS", { x: 330, y: 1740, w: 520, len: 300, kind: "kneel" })
      + T.back + T.front + lamp.svg + h.back + b.back + b.front + h.front + L.svg + b.hands + T.hands + y.front;
  },
  // 29 / key-I7: two halves face to face, hands folded into each other at J, one pair of legs; the same k for all three (count 2 and 1)
  I7(t = .3) {
    MN.mood("pale"); const y = YD.yard("WIDE", { t }), v = V.WIDE, J = v.hands, { tala: A, mateo: B } = v.heads;
    const L = legs({ kind: "mateo", ring: v.legs.ring, foot: v.legs.foot, k: v.legs.k, wear: true, t });
    const T = tala({ pose: "pair", x: A.x, y: A.y, k: A.k, t, head: { yaw: 60, roll: 8, pitch: 6, expr: "love", look: [.8, .1] }, arms: { near: { to: J, pose: "held" }, far: { to: [J[0] + 8, J[1] - 26], pose: "held" } }, wings: { near: { wrist: [250, 90] }, far: { wrist: [345, 70] } } });
    const m = mateoHalf({ x: B.x, y: B.y, k: B.k, flip: true, t, head: { expr: "love", look: [-.8, -.1] }, near: { pose: "clasp", grip: [J[0] + 6, J[1] + 6] }, far: { pose: "clasp", grip: [J[0] + 10, J[1] - 20] }, wingNear: { wrist: [880, 95] }, wingFar: { wrist: [790, 75], rot: 0 } });
    return y.back + YD.castShadow("WIDE", { x: 510, y: 1740, w: 260, len: 260, kind: "legs" }) + L.svg + m.back + T.back + T.front + m.front + T.hands + m.hands + y.front;
  },
  // 34 / key-I8: the cold foot stands on the mother's, she is on all fours, sun. Her own shin and foot come from climb(), her skirt lies over the shin.
  I8(t = .3) {
    MN.mood("sun"); const y = YD.yard("FOOTMOVE", { t }), F = FEET34;
    const c = climb(1, { still: "nanay", mover: "yellow", t, light: 1, stillShin: F.in([620, 1330]), stillHem: false, moverHem: 3.2 });
    const b = nanayBody("allFours", { head: [350, 650], k: 410, light: 1, t, foot: false }), h = nanayHead({ ...b.at.headAt, expr: "smileStays", up: .8, light: 1, t });
    const f2 = foot({ who: "yellow", x: 1120, y: 1590, len: 360, face: -1, foot: "R", wear: false, hem: 3.6, t, light: 1 });
    return y.back + YD.castShadow("FOOTMOVE", { x: 330, y: 1660, w: 700, len: 420, kind: "kneel" }) + h.back + b.back + f2.svg + F.open() + c.back + "</g>" + b.front + h.front + b.hands + F.open() + c.front + "</g>" + y.front;
  },
  // 18: the hug big and LEFT, seen from behind him: her claws flat on his back, her face on his shoulder, both eyes shut; right of them, free, the mother small and sharp before the legs
  HUG(t = .3) {
    MN.mood("lamp"); const y = YD.yard("HUG", { t }), v = V.HUG;
    const L = legs({ kind: "tala", ring: v.legs.ring, foot: v.legs.foot, k: 110, t }), n = nanayBody("kneelSmall", { head: [v.heads.nanay.x, v.heads.nanay.y], k: 110, flip: true, t }), nh = nanayHead({ ...n.at.headAt, expr: "tenderCry", wet: true, t });
    const b = mateoBody("standBack", { head: [v.heads.mateo.x, v.heads.mateo.y], k: v.heads.mateo.k, t, near: { pose: "flat", grip: [540, 1180], top: true }, far: { hide: true } }), h = mateoHead({ ...b.at.headAt, yaw: 80, pitch: 8, roll: 6, expr: "shut", wet: true, t, light: 1 });
    const T = tala({ pose: "hug", x: v.heads.tala.x, y: v.heads.tala.y, k: v.heads.tala.k, t, head: { yaw: -58, roll: -20, pitch: 8, expr: "closed" }, arms: { near: { to: [160, 985], pose: "flat" }, far: { to: [160, 1165], pose: "flat" } }, wings: { len: .72, near: { wrist: [610, 715], hang: .35 }, far: { wrist: [540, 670], hang: .35 } } });
    return y.back + L.svg + nh.back + n.back + n.front + nh.front + n.hands + b.back + b.front + h.back + h.front + T.back + T.front + T.hands + b.hands + y.front;
  },
  // 26 / sheet face 3: the eye in the throat. Body = "float" without arms (upright, the blouse at the bottom); the head goes up a little when the jaw goes down.
  THROAT(t = .3) {
    MN.mood("grey"); const y = YD.yard("THROAT", { t });
    const T = tala({ pose: "float", x: 540, y: 740, k: 700, t, head: { yaw: 0, pitch: 0, expr: "tears", hunger: 1, throat: 1, tears: .7 }, arms: { L: { none: true }, R: { none: true } }, wings: { state: "spread" } });
    return y.back + T.back + T.front + T.hands + y.front;
  },
};
export const frame = (name, t = .3) => { MN.resetIds(); const s = FRAMES[name](t); return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${MN.defs()}${s}${MN.grade()}${MN.vignette()}${MN.grain(1)}</svg>`; };

// the five as a board (2 s each) for limbgate / headcheck
export const TIMELINE = Object.keys(FRAMES).map((id, i) => ({ id, at: i * 2, end: i * 2 + 2 })), DUR = TIMELINE.length * 2, HEAD = "";
export const draw = (t) => { const i = Math.min(TIMELINE.length - 1, Math.floor(t / 2 + 1e-6)); return frame(TIMELINE[i].id, t - i * 2); };

const HERE = fileURLToPath(new URL(".", import.meta.url)), REF = HERE + "../design/ref/", SHEETS = "/mnt/project-files/videos/folklore-legend/manananggal/sheets/";
const KEY = { I1: ["key-I1.jpg"], I7: ["key-I7.jpg"], I8: ["key-I8.jpg"], HUG: ["key-I3-staging-only.jpg"], THROAT: ["manananggal-sheet.jpg", [345, 885, 170, 278]] };
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const av = process.argv.slice(2).filter((a) => !a.startsWith("--")), names = !av[0] || av[0] === "all" ? Object.keys(FRAMES) : av[0].split(","), out = av[1] ?? "/tmp/mnn-pairs"; fs.mkdirSync(out, { recursive: true });
  const b = await createRequire("/home/user/viral-engine/package.json")("playwright").chromium.launch();
  for (const n of names) {
    const svg = frame(n); fs.writeFileSync(`${out}/${n}.svg`, svg);
    const p = await b.newPage({ viewport: { width: W, height: H } }); await p.setContent(`<body style="margin:0">${svg}</body>`); await p.screenshot({ path: `${out}/${n}.png` });
    const [kf, r] = KEY[n], im = (f, t) => `data:image/${t};base64,${fs.readFileSync(f).toString("base64")}`;
    await p.setViewportSize({ width: 1200, height: 1066 });
    await p.setContent(`<body style="margin:0;background:#111"><img src="${im(`${out}/${n}.png`, "png")}" style="position:absolute;left:0;top:0;width:599px;height:1066px"><svg style="position:absolute;left:601px;top:0" width="599" height="1066" viewBox="${r ? r.join(" ") : "0 0 675 1200"}" preserveAspectRatio="xMidYMid slice"><image href="${im(REF + kf, "jpeg")}" width="675" height="1200"/></svg></body>`);
    await p.screenshot({ path: `${out}/pairs-${n}.jpg`, type: "jpeg", quality: 85 }); await p.close();
    if (process.argv.includes("--sheets")) fs.copyFileSync(`${out}/pairs-${n}.jpg`, `${SHEETS}pairs-${n}.jpg`); console.log(n, Math.round(svg.length / 1024) + " KB");
  }
  await b.close();
}
