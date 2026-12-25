// Proofs of kokkuri.mjs (C1). Sheets: node kokkuri-proof.mjs [skull] [frame0] [poses] [motion]  -> /mnt/project-files/videos/folklore-legend/kokkuri/sheets/c1-*.jpg      weights: node kokkuri-proof.mjs kb
// headcheck: HEAD_TILT in every shot = it hangs from the roof, so its neck runs UP (180 deg) and the head may point anywhere; NECK_POP = it lets itself down fast (over, hush), tilts in one go (tilt), whips round (speak): meant.
// Gate board (draw + TIMELINE): node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/kokkuri-proof.mjs      node tools/svg2d/headcheck.mjs <same>
import { readFileSync } from "node:fs"; import { dirname, resolve } from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
import * as KL from "../../legend-ko-look.mjs"; import * as KP from "../../legend-ko-plan.mjs"; import * as KK from "./kokkuri.mjs";
const { clamp, sm } = { clamp: KL.clamp, sm: (a, b, v) => { const u = KL.clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); } };
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../.."), CLIP = ROOT + "/storyboards/series/legend/kokkuri/", OUT = "/mnt/project-files/videos/folklore-legend/kokkuri/sheets/";
// the moves as the shots use them, x = seconds inside the shot
const spit = (x) => (x < 0.5 ? null : { len: 0.42 * sm(0.5, 1.15, x), u: x * 0.8 });
export const MOVES = {
  over: { view: "MIO", dur: 1.6, f: (x) => KK.over({ t: x, ...KK.fall(x), jaw: 0.1 + 0.26 * sm(0.45, 0.8, x), spit: spit(x) }) },
  ear: { view: "MIONEAR", dur: 1.6, f: (x) => KK.ear({ t: x, touch: sm(0, 0.5, x), flutter: sm(0.6, 0.8, x), breath: clamp((x - 0.8) / 0.8) }) },
  grab: { view: "SIDE", dur: 1.0, f: (x) => KK.side({ t: x, grab: [628, 1012], jaw: 0.2 }) },
  laugh: { view: "SIDE", dur: 1.6, f: (x) => { const s = clamp((x - 1.2) / 0.067); return KK.side({ t: x, laugh: sm(0, 0.6, x), snap: s, blow: s * (1 - sm(1.3, 1.6, x)), drops: x > 1.2 ? (x - 1.2) / 0.4 : 0, things: {} }); } },
  hush: { view: "SIDENEAR", dur: 1.4, f: (x) => KK.hush({ t: x, ...KK.fall(x, 0, 0.5), finger: sm(0.6, 1.1, x), tilt: 8 * sm(0.5, 0.62, x) }) },
  tilt: { view: "SIDENEAR", dur: 1.0, f: (x) => KK.hush({ t: x, tilt: 24 * sm(0.3, 0.46, x), earR: x < 0.42 ? 0 : -0.6 * (1 - sm(0.55, 0.8, x)), earL: 0.7 * sm(0.3, 0.46, x) }) },
  cheek: { view: "YUI", dur: 0.6, f: (x) => KK.cheek({ t: x }) },
  speak: { view: "SKULL", dur: 1.6, f: (x) => KK.speak({ t: x, turn: clamp(x / 0.5), talk: x < 0.6 ? 0 : 0.5 + 0.5 * Math.sin((x - 0.6) * 17 - 1.5) }) },
  leave: { view: "MIOWIDE", mood: "moon", dur: 1.6, f: (x) => KK.leave({ t: x, u: clamp(x / 1.5) ** 1.5 }) },
  fur: { view: "BRAID", dur: 0.6, f: (x) => ({ back: KK.furWall({ t: x }), front: "" }) },
};
export const TIMELINE = []; { let at = 0; for (const [id, m] of Object.entries(MOVES)) { TIMELINE.push({ id, at, end: at + m.dur }); at += m.dur; } }
export const DUR = TIMELINE[TIMELINE.length - 1].end, FPS = 30, W = 1080, H = 1920;
export function frame(id, x) { const m = MOVES[id]; return scene(m.view, m.f(x), m.mood); }
function scene(view, q) { const v = KP.VIEWS[view], sk = v.skull, dead = v.people.dead; v.skull = null; delete v.people.dead; const w = KP.wire(view).replace(/<text x="30".*$/, "").replace("#39424e", KL.M.wallD).replace("#4a5560", KL.mix(KL.M.wallD, KL.M.wall, 0.25)); v.skull = sk; if (dead) v.people.dead = dead; const c = w.search(/<ellipse|<polygon points="[^"]*" fill="#e8d8b0"/), i = c < 0 ? w.length : c; return KL.defs() + w.slice(0, i) + q.back + w.slice(i) + q.front; }
export function draw(t) { const s = TIMELINE.find((q) => t < q.end) ?? TIMELINE[TIMELINE.length - 1], m = MOVES[s.id]; KL.resetIds(); KL.mood(m.mood ?? "gold"); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${frame(s.id, t - s.at)}</svg>`; }
export default { draw, TIMELINE, DUR };
const img = (f, x = 0, y = 0, w = 1080, h = 1920) => `<image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${readFileSync(CLIP + "design/ref/" + f).toString("base64")}"/>`;
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { snap } = await import(pathToFileURL(CLIP + "tools/snap.mjs").href), A = process.argv.slice(2), want = (k) => !A.length || A.includes(k), at = (id, x) => { KL.resetIds(); KL.mood(MOVES[id].mood ?? "gold"); return frame(id, x); };
  const bare = (f) => { KL.resetIds(); KL.mood("gold"); const r = f(); return KL.defs() + `<rect width="1080" height="1920" fill="${KL.M.wallD}"/>` + r.back + r.front; };
  if (want("skull")) await snap([{ svg: img("n7.jpg"), label: "key n7" }, { svg: bare(() => KK.hush({ t: 1, finger: 1, jaw: 0.3 })), label: "code" }, { svg: img("p27.jpg"), label: "key p27" }, { svg: bare(() => KK.speak({ t: 1, talk: 0.7 })), label: "code" }], OUT + "c1-skull.jpg", { w: 294, cols: 4 });
  if (want("frame0")) await snap([{ svg: img("n1.jpg"), label: "key n1" }, { svg: at("over", 0), label: "0.0 s" }, { svg: at("over", 1.3), label: "1.3 s" }], OUT + "c1-frame0.jpg", { w: 394, cols: 3 });
  if (want("poses")) await snap([["over", 1.4], ["ear", 0], ["ear", 1.1], ["grab", 0.5], ["laugh", 1.1], ["hush", 1.4], ["tilt", 1], ["cheek", 0.2], ["speak", 0], ["speak", 1], ["leave", 0.7], ["fur", 0.2]].map(([i, x]) => { const svg = at(i, x); return { svg, label: `${i} ${x}` }; }), OUT + "c1-poses.jpg", { w: 194, cols: 6 });
  if (want("motion")) { const L = []; for (const [id, a] of [["over", 0], ["tilt", 0.2], ["laugh", 0.75], ["speak", 0], ["leave", 0.2]]) for (let i = 0; i < 9; i++) { const x = a + i / 12 * (id === "leave" ? 1.9 : 1); L.push({ svg: at(id, x), label: id + " " + x.toFixed(2) }); } await snap(L, OUT + "c1-motion.jpg", { w: 128, cols: 9 }); }
  if (A.includes("kb")) for (const [id, m] of Object.entries(MOVES)) { KL.resetIds(); KL.mood(m.mood ?? "gold"); const r = m.f(m.dur * 0.8), t0 = Date.now(); m.f(m.dur * 0.8); console.log(id, Math.round((r.back.length + r.front.length) / 1024), "KB", Date.now() - t0, "ms when kept"); }
}
