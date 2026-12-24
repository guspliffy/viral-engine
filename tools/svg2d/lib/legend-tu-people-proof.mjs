// Proof sheets of K1 (the three people of The doll in the hut). node tools/svg2d/lib/legend-tu-people-proof.mjs [heads | expr | table | poses | close | all] [outdir]      The poses here are good starting values for the shots.
import { snap } from "../../../storyboards/series/legend/doll-hut/tools/snap.mjs";
import { readFileSync } from "node:fs";
import * as TU from "./legend-tu-look.mjs";
import * as TP from "./legend-tu-plan.mjs";
import * as PP from "./legend-tu-people.mjs";
import { masterHead, secondHead, boyHead } from "./folklore/cast/tu-heads.mjs";
const { M, INK } = TU, V = TP.VIEWS, at = (view, who, dx = 0, dy = 0) => { const [x, y, k] = V[view].people[who]; return { x: x + dx, y: y + dy, k }; };
const HEAD = { master: masterHead, second: secondHead, boy: boyHead }, start = (m, a, b) => { TU.resetIds(); PP.resetIds(); TU.mood(m, a, b); }, bg = (c = M.wall) => `<rect width="1080" height="1920" fill="${c}"/>`;
const say = (n, p) => { const m = Object.entries(p.miss ?? {}).filter(([, v]) => v > 12); if (m.length) console.log(n, "MISS", JSON.stringify(m)); return p; };
const box = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${INK}" stroke-width="7"/>`;
const key = (f) => `<image href="data:image/jpeg;base64,${readFileSync(new URL(`../../../storyboards/series/legend/doll-hut/design/ref/${f}.jpg`, import.meta.url)).toString("base64")}" width="1080" height="1920"/>`;

export const SHOTS = {
  table(t = 0.4) {   // shots 1, 32
    start("lamp"); const v = V.TABLE, light = { from: v.lamp, col: TU.E.lampPool, a: 0.18 };
    const m = say("table", PP.person("master", { ...at("TABLE", "master"), t, yaw: 20, headYaw: 32, pitch: -7, roll: 3, lean: 5, expr: "laugh", shake: 0.7, table: v.tableBack, light, hands: { L: { at: [430, 912], z: 1.05, pose: "grip", aim: [1, -0.22, 0.1], swing: 40 }, R: { at: [560, 1090], z: 0.1, over: false, aim: [1, 0.35, 0] } } }));
    const s = say("table", PP.person("second", { ...at("TABLE", "second"), t, yaw: -16, headYaw: -34, pitch: -4, roll: -5, lean: -6, expr: "laugh", shake: 0.7, table: v.tableBack, light, hands: { L: { at: [815, 1165], z: 0.95, pose: "relax", aim: [0.25, 1, 0.1], swing: 55 } } }));
    return bg() + m.front + s.front + `<circle cx="540" cy="640" r="142" fill="${M.sack}" stroke="${INK}" stroke-width="7"/>` + box(410, 1090, 260, 400, M.straw) + box(-10, v.tableBack, 1100, 500, M.table) + m.hands + s.hands;
  },
  "24A tiptoe"(t = 1) {
    start("dawn"); const L = { from: [900, 900], col: TU.E.sunRay, a: 0.2 }, one = (who, step, o) => say("24A", PP.person(who, { ...at("DOORWALL", who), t, step, pose: "tiptoe", yaw: 74, thin: 0.6, barefoot: true, light: L, expr: "afraid", ...o }));
    const b = one("boy", 0.1, { look: [0.6, 0], hands: { R: { at: [300, 1290], z: 0.45, pose: "grip", aim: [0.6, 0.8, 0] } } }), s = one("second", 0.42, { headYaw: -40, look: [-0.8, 0.2], hands: { R: { at: [525, 1150], z: 0.45, pose: "grip", aim: [0.6, 0.8, 0] } } }), m = one("master", 0.75, { headYaw: 80, expr: "stopped", look: [0.7, 0.1], hands: { R: { at: [905, 1080], z: 0.3, pose: "relax", aim: [1, -0.1, 0] } } });
    return bg(M.wallD) + box(700, 560, 310, 1080, M.door) + box(-10, 1640, 1100, 300, M.floorD) + b.svg + s.svg + m.svg;
  },
  "24B gap"(t = 2) {
    start("dawn"); const v = V.GAP, L = { from: [v.slit, 900], col: TU.E.sunRay, a: 0.5 }, o = { t, yaw: 38, headYaw: 46, thin: 0.6, light: L, look: [0.8, 0], legs: false };
    const m = PP.person("master", { ...at("GAP", "master"), ...o, expr: "stopped" }), s = PP.person("second", { ...at("GAP", "second"), ...o, expr: "afraid" }), b = PP.person("boy", { ...at("GAP", "boy"), ...o, expr: "relief" });
    return bg(M.dark) + m.svg + s.svg + b.svg + box(720, -10, 14, 1940, TU.E.sunRay) + box(740, -10, 400, 1940, M.doorD);
  },
  "26 push"(t = 1.3) {
    start("dawn"); const g = PP.group([{ who: "boy", ...at("DOORWALL", "boy", 330, 60), t, z: 0.75, yaw: 6, headYaw: -30, expr: "lookBack", look: [-0.8, -0.4], thin: 0.6, pose: "stand", bow: 7, lean: 3 }, { who: "second", ...at("DOORWALL", "second", -130), t, yaw: 34, headYaw: 42, expr: "sly", look: [0.5, 0.7], thin: 0.7, lean: 3, hands: { L: { at: [425, 1385], z: 1.0, pose: "flat", palm: "away", aim: [0.9, -0.3, 0.1], swing: 25 }, R: { at: [452, 1232], z: 1.05, pose: "flat", palm: "away", aim: [0.95, 0.05, 0.1], pole: [-0.7, 0.7, 0.3] } } }, { who: "master", ...at("DOORWALL", "master", 175), t, yaw: -34, headYaw: -40, expr: "sly", look: [-0.5, 0.7], thin: 0.7, lean: -3, hands: { L: { at: [616, 1232], z: 1.05, pose: "flat", palm: "away", aim: [-0.95, 0.05, 0.1], pole: [0.7, 0.7, 0.3] }, R: { at: [648, 1385], z: 1.0, pose: "flat", palm: "away", aim: [-0.9, -0.3, 0.1], swing: 25 } } }]);
    g.people.forEach((p) => say("26", p)); return bg(M.wallD) + box(400, 560, 310, 1080, M.door) + box(-10, 1640, 1100, 300, M.floorD) + g.svg;
  },
  "27 boy"(t = 2.4) {
    start("ember"); const b = PP.person("boy", { ...at("DOORSIDE", "boy"), t, yaw: 10, expr: "eyesShut", thin: 0.6, light: { from: [900, 700], col: TU.E.ember, a: 0.6 }, rim: M.moonRim ?? TU.E.moonRim, pitch: 8 }), h = PP.fourHands({ t, u: 0.15, light: 0.7 });
    return bg(M.wallD) + box(-10, 1720, 1100, 300, M.floorD) + b.svg + h.svg;
  },
  "28 out"(t = 1.1) {
    start("sun"); const v = V.DOORFRONT, L = { from: [540, 900], col: TU.E.sunRay, a: 0.25 };
    const m = say("28", PP.person("master", { ...at("DOORFRONT", "master"), t, yaw: 24, headYaw: 38, look: [0.5, 0.6], expr: "stopped", thin: 0.8, light: { ...L, from: [540, 0] } })), s = say("28", PP.person("second", { ...at("DOORFRONT", "second"), t, yaw: -24, headYaw: -38, look: [-0.5, 0.6], expr: "afraid", thin: 0.8, light: { ...L, from: [540, 0] } })), b = PP.person("boy", { ...at("DOORFRONT", "boy"), t, yaw: 180, headYaw: 165, pose: "walk", step: 0.3, thin: 0.6 });
    return bg(M.wall) + box(330, 520, 420, 1040, M.sky2) + box(-10, 1560, 1100, 400, M.floor) + b.svg + m.svg + s.svg;
  },
  "30 walk"(t = 1.6) { start("sun"); const b = PP.person("boy", { ...at("PATH", "boy"), t, yaw: 24, headYaw: 74, pose: "walk", step: 0.62, expr: "lookBack", look: [0.9, 0], thin: 0.5 }); return bg(M.slope) + b.svg; },
  "21 gulp"(t = 1) { start("ember"); return bg(M.wallD) + PP.person("master", { x: 540, y: 800, k: 520, t, yaw: 14, pitch: -18, expr: "gulp", gulp: 0.5, thin: 0.7, light: { from: [900, 900], col: TU.E.ember, a: 0.5 }, rim: TU.E.moonRim, legs: false }).svg; },
  "2 shadows"(t = 0.7) { start("lamp"); const o = { t, expr: "laugh", shake: 1, legs: false, pitch: -8 }; return bg() + PP.shadowMan("master", { ...o, x: 215, y: 500, k: 330, yaw: 84 }) + PP.shadowMan("second", { ...o, x: 865, y: 480, k: 330, yaw: -84 }) + PP.person("boy", { ...at("BOY", "boy"), t, expr: "grinOut", out: 0.6, table: V.BOY.tableBack }).front + box(-10, V.BOY.tableBack, 1100, 600, M.table) + PP.person("boy", { ...at("BOY", "boy"), t, expr: "grinOut", out: 0.6, table: V.BOY.tableBack }).hands; },
  "doll men"(t = 1) { start("lamp"); const sack = (a) => { const g = (x) => a.x + x * a.k; return { back: "", front: `<circle cx="${a.x}" cy="${a.y}" r="${0.5 * a.k}" fill="${M.sack}" stroke="${INK}" stroke-width="7"/><circle cx="${g(-0.15)}" cy="${a.y - 20}" r="12" fill="${INK}"/><circle cx="${g(0.15)}" cy="${a.y - 20}" r="12" fill="${INK}"/>`, at: {} }; }, o = { t, doll: true, strawCuffs: true, headArt: sack, table: V.TABLE.tableBack, idle: 0 }; const m = PP.person("master", { ...at("TABLE", "master"), ...o, yaw: 15 }), s = PP.person("second", { ...at("TABLE", "second"), ...o, yaw: -15 }); return bg() + m.front + s.front + box(-10, V.TABLE.tableBack, 1100, 500, M.table) + m.hands + s.hands; },
  "kneel, back"(t = 1) { start("moon"); return bg() + PP.person("second", { x: 300, y: 700, k: 230, t, yaw: 50, pose: "kneel", expr: "pleading", hands: { R: { at: [560, 1000], z: 0.6, pose: "flat", palm: "up", aim: [1, -0.2, 0] } } }).svg + PP.person("master", { x: 780, y: 700, k: 230, t, yaw: 150, hat: false }).svg; },
};
if (process.argv[1]?.endsWith("legend-tu-people-proof.mjs")) {
  const what = process.argv[2] ?? "all", dir = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/doll-in-the-hut/sheets", on = (n) => what === "all" || what === n;
  const face = (who, o) => { start("lamp"); const h = HEAD[who]({ x: 540, y: who === "master" ? 700 : 640, k: 620, t: 0.7, ...o }); return bg() + h.back + h.front; }, crop = [0, 0, 1080, 1330], cell = (who, o, l) => ({ svg: face(who, o), label: l ?? `${o.expr ?? ""} ${o.yaw ?? 0}` });
  if (on("heads")) await snap(["master", "second", "boy"].flatMap((w) => [...[0, 40, 85, 150].map((yaw) => cell(w, { yaw }, `${w} ${yaw}`)), ...(w === "boy" ? [["grin", 0], ["sorry", 40], ["eyesShut", 0], ["lookBack", 85], ["laugh", 40], ["terror", -25]] : [["laugh", 40], ["stopped", 0], ["terror", 0], ["sly", -40], ["pressed", 40], ["shout", 85]]).map(([expr, yaw]) => cell(w, { expr, yaw, thin: expr === "terror" || expr === "pressed" ? 0.7 : 0 }))]), `${dir}/heads-1.jpg`, { w: 180, cols: 6, crop });
  if (on("expr")) for (const w of ["master", "second", "boy"]) await snap(["laugh", "smirk", "stopped", "chew", "afraid", "terror", "shout", "pressed", "gulp", "sly", "pleading", "asleep", "relief", "grin", ...(w === "boy" ? ["kind", "sorry", "brave", "eyesShut", "lookBack"] : [])].flatMap((expr) => [0, 40, 85].map((yaw) => cell(w, { expr, yaw }))), `out/k1/expr-${w}.jpg`, { w: 124, cols: 9, crop });
  const sheet = async (names, out, o = {}) => snap(names.map((n) => (n.startsWith("key") ? { svg: key(n), label: n } : { svg: SHOTS[n](), label: n })), out, o);
  if (on("table")) await sheet(["table", "key-I1-v2"], `${dir}/people-table.jpg`, { w: 540, cols: 2 });
  if (on("poses")) await sheet(["24A tiptoe", "24B gap", "26 push", "27 boy", "28 out", "30 walk", "2 shadows", "kneel, back", ...(dir.startsWith("out") ? ["doll men"] : [])], `${dir}/people-poses.jpg`, { w: 290, cols: 4 });
  if (on("close")) { const c = []; for (const [l, m, f] of [["bigFoot 23", "dawn", (t) => { const F = PP.bigFoot({ x: 450, y: 1230, k: 430, t, straw: 0.8 }); return bg(M.wallD) + box(-10, 1230, 1100, 90, M.plank) + F.svg; }], ["fourHands 27C u 0", "ember", (t) => bg(M.wallD) + PP.fourHands({ t, u: 0, light: 1 }).svg], ["fourHands u 1", "ember", (t) => bg(M.wallD) + PP.fourHands({ t, u: 1, light: 1 }).svg], ...[0.35, 0.7, 1].map((u) => [`snatch u ${u}`, "ember", (t) => { const s = PP.snatch({ u, bread: [540, 1300], t }), [x, y] = s.at.bread; return bg(M.wallD) + box(-10, 1390, 1100, 600, M.table) + s.back + `<ellipse cx="${x}" cy="${y}" rx="120" ry="74" fill="${M.bread}" stroke="${INK}" stroke-width="8"/>` + s.front; }])]) { start(m); c.push({ svg: f(0.8), label: l }); } c.push({ svg: SHOTS["21 gulp"](), label: "21 gulp .5" }); await snap(c, `${dir}/closeups.jpg`, { w: 290, cols: 4 }); }
}
