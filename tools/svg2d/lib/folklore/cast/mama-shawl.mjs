// Mama + shawl (sheet M1), traced like drawMama (trace/mama-shawl-seeds.json -> trace/mama-shawl/<view>.json.gz). Same call shape as drawMama.
//   drawMamaShawl({ view, x, y, H, pose, flip, id, expr, look })  view: "tq" (= "full") | "back" | "kneel" | "mouth" | "embrace"
// HEAD PER POSE (Fable review, 9 Dec): M1 is body + shawl; the head is chosen by expr (default per view in EXPR_DEFAULT):
//   expr "worried" = Mama's base worried head (her p3 close-up)         default on tq (stands, in the door, looks down)
//   expr "smile"   = Mama's base smiling head (her tq drawing)          default on back; use it for turns inside, talks, blinks
//   expr "own"     = M1's own traced head of that drawing               default on kneel, mouth, embrace (sheet faces: tipped down / hand on mouth / brows up)
// look: { head: <donor actor | null> } overrides all of it (null = own head). Own heads pivot on their own head joint (RIG_OWN below).
import { makeActor } from "./actor.mjs";
import { drawMama } from "./mama.mjs";
import { RIG, RIG_OWN, EXPR } from "./mama-shawl-rig.mjs";
const D = (views) => ({ actor: drawMama, views });
const DONOR = {
  smile: D({ kneel: "tq", mouth: "tq", embrace: "tq" }),
  worried: D({ tq: "p3", kneel: "p3", mouth: "p3", embrace: "p3", back: "back" }),
};
const donorBase = makeActor({ dir: new URL("./trace/mama-shawl/", import.meta.url), RIG, EXPR, name: "mamaShawl", look: { head: DONOR.smile } });
const ownBase = makeActor({ dir: new URL("./trace/mama-shawl/", import.meta.url), RIG: RIG_OWN, EXPR, name: "mamaShawl", look: { head: null } });
export const EXPR_DEFAULT = { tq: "worried", back: "smile", kneel: "own", mouth: "own", embrace: "own" };
export const drawMamaShawl = Object.assign((o = {}) => {
  const v = o.view === "full" ? "tq" : o.view ?? "tq", look = o.look ?? {};
  const e = o.expr && o.expr !== "close" ? o.expr : EXPR_DEFAULT[v] ?? "smile";
  if ("head" in look) return (look.head ? donorBase : ownBase)({ ...o, look });
  if (e === "own") return ownBase({ ...o, look });
  return donorBase({ ...o, look: { ...look, head: DONOR[e] ?? DONOR.smile } });
}, { dir: donorBase.dir, RIG: donorBase.RIG, EXPR: donorBase.EXPR });
