// The Tokoloshe board, PART 3 (shots 25-36, 65.30-96.20) = two halves, one owner each (part builders cap at ~130k on 12 shots):
//   tk-p3a.mjs shots 25-30 (65.30-80.90), tk-p3b.mjs shots 31-36 (80.90-96.20). A missing half = one grey placeholder framing over its window.
// Director-owned glue (part 7); do not edit from a part builder.
import { existsSync } from "node:fs";
const here = (f) => new URL("./" + f, import.meta.url);
const load = async (f) => (existsSync(here(f)) ? (await import(here(f).href)).shots : null);
const ph = (id, at, end, label) => [{ id, at, end, fn: (u, x) => x.K.hold(label), cap: null }];
const A = await load("tk-p3a.mjs"), B = await load("tk-p3b.mjs");
export const shots = [...(A ?? ph("P3a", 65.30, 80.90, "P3a shots 25-30 (tk-p3a.mjs not built)")), ...(B ?? ph("P3b", 80.90, 96.20, "P3b shots 31-36 (tk-p3b.mjs not built)"))];
