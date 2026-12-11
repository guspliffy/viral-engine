// Kuchisake-onna proof board 1 (K1, 10 Dec 2026): the five face states at phone size (k 440: head 343 px, eye 110 px), the mask stretch
// over 12 f, the unmask close, and the line-up next to the stock woman and the girl. One TIMELINE shot each, so the gates can read it:
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/kuchisake/proof/creature-faces.mjs
//   node storyboards/series/legend/kuchisake/proof/creature-sheets.mjs        (the JPG sheets)
import { logSurface } from "../../../../../tools/svg2d/lib/contacts.mjs";
import { makeStock, drawStock, resetIds } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import * as KC from "../../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1700, KF = 440;
const her = KC.kuchi();
const woman = makeStock("woman", { owner: "woman" }), WA = actor(woman, { dir: 1 });
const tallw = makeStock("tall", { owner: "tallw", hair: "bob", garment: "dress", palette: "plum" }), TA = actor({ ...tallw, kind: "woman" }, { dir: 1 });   // the plain stock tall body
const girl = makeStock("child", { owner: "girl", head: "round", hair: "bowl", face: "toothgap", garment: "nightshirt", colours: { top: "#27306b", topS: "#1b214d", shoe: "#f2eff6" } }), GA = actor(girl, { dir: -1 });
const NAMES = ["smile", "stretch", "grin", "open", "confused"];
export const TIMELINE = [];
let t0 = 0;
const shot = (id, dur) => { TIMELINE.push({ id, at: +t0.toFixed(3), end: +(t0 + dur).toFixed(3) }); t0 += dur; };
NAMES.forEach((nm, i) => shot(`face${i + 1}-${nm}`, 1.0));
shot("stretch", 1.0); shot("unmask-close", 1.4); shot("lineup", 1.0);
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => TIMELINE.find((s) => t < s.end) ?? TIMELINE.at(-1);
const BG = "#3a3270";

export function draw(t) {
  resetIds();
  const sh = shotAt(t), u = t - sh.at, i = TIMELINE.indexOf(sh);
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  let g = `<rect width="${W}" height="${H}" fill="${BG}"/>`;
  if (i < 5) {   // one face state, front, head centre at (540, 760); state 5 with its 38 deg roll
    const s = i === 4 ? KC.tilt(her, 1.0 + u, { yaw: 0, carry: "none" }) : KC.stand(her, u, { yaw: 0, carry: "none", face: i + 1 });
    g += KC.draw(her, s.pose, KC.atForHead(her, s.pose, { k: KF, yaw: s.yaw }, [540, 760]), { ...s.st, blink: i < 4 ? 0 : s.st.blink });
  } else if (sh.id === "stretch") {   // 1 -> 2 over 12 f, hold
    const s = KC.stand(her, u, { yaw: 0, carry: "none", face: 1 + Math.min(1, Math.max(0, (u - 0.2) / 0.4)) });
    g += KC.draw(her, s.pose, KC.atForHead(her, s.pose, { k: KF, yaw: s.yaw }, [540, 760]), { ...s.st, blink: 0 });
  } else if (sh.id === "unmask-close") {
    const s = KC.unmask(her, u - 0.2, { dir: 1, carry: "none" });
    g += KC.draw(her, s.pose, KC.atForHead(her, s.pose, { k: 330, yaw: s.yaw }, [540, 700]), s.st);
  } else {   // line-up: stock woman 1.60 m, the plain stock tall body, her 1.95 m, the girl 1.25 m, same k
    const k = 150;
    g += `<rect x="0" y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#2a2452"/>`;
    for (const hh of [5, 6.4, 7.8]) g += `<path d="M0,${FLOOR - hh * k} H${W}" stroke="#6a62a8" stroke-width="2" stroke-dasharray="8 8"/>`;
    g += drawStock(woman, WA.rest(u).pose, { x: 130, y: FLOOR, k, yaw: 0, on: "floor" });
    g += drawStock(tallw, TA.rest(u).pose, { x: 380, y: FLOOR, k, yaw: 0, on: "floor" });
    const s = KC.stand(her, u, { yaw: 0, carry: "down" });
    g += KC.draw(her, s.pose, { x: 640, y: FLOOR, k, yaw: s.yaw, on: "floor" }, s.st);
    g += drawStock(girl, GA.rest(u).pose, { x: 950, y: FLOOR, k, yaw: 0, on: "floor" });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
}
