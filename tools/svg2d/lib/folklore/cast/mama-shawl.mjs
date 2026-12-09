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
// The donor head is 14% bigger than M1's own and was sunk onto the collar (no neck, short under-chin V, fix 8). Per head: RAISE = how far the head
// joint rises (x4 px, Hpx 506) on tq / mouth, K = the whole figure scaled about its soles so the crown stays at drawMama's 5.54 H (measured: worried 5.40 -> 5.54, smile 5.54 -> 5.62 -> 5.54).
export const MAMA_SIZE = 5.08 / 5.54;
const RAISE = { worried: 127, smile: 95 };
const K = { worried: 5.54 / 5.65, smile: 5.54 / 5.73 };
const raised = (px) => { const R = { ...RIG }; for (const v of ["tq", "mouth"]) R[v] = { ...RIG[v], jointsPx: { ...RIG[v].jointsPx, head: [RIG[v].jointsPx.head[0], RIG[v].jointsPx.head[1] - px] } }; return R; };
const mk = (R) => makeActor({ dir: new URL("./trace/mama-shawl/", import.meta.url), RIG: R, EXPR, name: "mamaShawl", look: { head: DONOR.smile } });
const donorBase = mk(RIG), donorTop = { worried: mk(raised(RAISE.worried)), smile: mk(raised(RAISE.smile)) };
const ownBase = makeActor({ dir: new URL("./trace/mama-shawl/", import.meta.url), RIG: RIG_OWN, EXPR, name: "mamaShawl", look: { head: null } });
export const EXPR_DEFAULT = { tq: "worried", back: "own", kneel: "own", mouth: "own", embrace: "own" };
export const drawMamaShawl = Object.assign((o0 = {}) => {
  const o = { ...o0, H: o0.H * MAMA_SIZE }; // Jonny 9 Dec: parents' heights swapped, Mama ~5.08 H
  const v = o.view === "full" ? "tq" : o.view ?? "tq", look = o.look ?? {};
  const e = o.expr && o.expr !== "close" ? o.expr : EXPR_DEFAULT[v] ?? "smile";
  if ("head" in look) return (look.head ? donorBase : ownBase)({ ...o, look });
  if (e === "own") return ownBase({ ...o, look });
  const raise = (v === "tq" || v === "mouth") && donorTop[e], k = raise ? K[e] : 1;
  return (raise || donorBase)({ ...o, H: o.H * k, look: { ...look, head: DONOR[e] ?? DONOR.smile } });
}, { dir: donorBase.dir, RIG: donorBase.RIG, EXPR: donorBase.EXPR });
