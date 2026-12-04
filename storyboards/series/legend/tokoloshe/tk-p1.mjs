// The Tokoloshe board, PART 1 (shots 1-12, 0.00-36.00) = two halves, one owner each (B-P1 capped after shot 2; ~6 shots per builder):
//   tk-p1a.mjs shots 1-6 (0.00-21.40, starts from wip-p1/tk-p1-wip.mjs), tk-p1b.mjs shots 7-12 (21.40-36.00). A missing half = one grey placeholder.
// Director-owned glue (part 7); do not edit from a part builder.
import { existsSync } from "node:fs";
const here = (f) => new URL("./" + f, import.meta.url);
const load = async (f) => (existsSync(here(f)) ? (await import(here(f).href)).shots : null);
const ph = (id, at, end, label) => [{ id, at, end, fn: (u, x) => x.K.hold(label), cap: null }];
const A = await load("tk-p1a.mjs"), B = await load("tk-p1b.mjs");
export const shots = [...(A ?? ph("P1a", 0.00, 21.40, "P1a shots 1-6 (tk-p1a.mjs not built)")), ...(B ?? ph("P1b", 21.40, 36.00, "P1b shots 7-12 (tk-p1b.mjs not built)"))];
