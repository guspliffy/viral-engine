// The Tokoloshe board, PART 2 (shots 13-24, 36.00-65.30) = two halves, one owner each (B-P2 hit its context cap exploring the whole part):
//   tk-p2a.mjs shots 13-18 (36.00-51.30), tk-p2b.mjs shots 19-24 (51.30-65.30). A missing half = one grey placeholder framing over its window.
// Director-owned glue; do not edit from a part builder.
import { existsSync } from "node:fs";
const here = (f) => new URL("./" + f, import.meta.url);
const load = async (f) => (existsSync(here(f)) ? (await import(here(f).href)).shots : null);
const ph = (id, at, end, label) => [{ id, at, end, fn: (u, x) => x.K.hold(label), cap: null }];
const pad = (sh, end, id) => { if (!sh || !sh.length) return sh; const t = sh[sh.length - 1].end; return t < end - 0.005 ? [...sh, ...ph(id, t, end, id + " not built yet")] : sh; };
const A = pad(await load("tk-p2a.mjs"), 51.30, "P2a-rest"), B = pad(await load("tk-p2b.mjs"), 65.30, "P2b-rest");
export const shots = [...(A ?? ph("P2a", 36.00, 51.30, "P2a shots 13-18 (tk-p2a.mjs not built)")), ...(B ?? ph("P2b", 51.30, 65.30, "P2b shots 19-24 (tk-p2b.mjs not built)"))];
