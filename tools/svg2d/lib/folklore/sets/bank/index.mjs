// Set bank index (T6, 11 Dec 2026): every stock set of the delivered legend videos, one entry per PLACE, drawn by name.
// ============================== USAGE ==============================
//   import { BANK, byId, find } from "./index.mjs";           (README.md one level up lists every entry; sheet.mjs prints the contact sheets)
//   BANK                 [ { id, video, what, country, tags, views: { <name>: { what, people: [[x, y, k]] } }, look, draw(view, t = 0, o = { threat }) } ]
//   byId("kishi-yard")   the entry, or throws (lists the ids)
//   find("fire")         every entry whose tags include "fire"; find(["night", "interior"]) = all tags must match (case-insensitive); find() = BANK
//   entry.draw(view, t = 0, o) -> svg body string, 1080 x 1920 user units, NO <svg> root, carries the look's defs (put it inside <svg viewBox="0 0 1080 1920">).
//   entry.views[v].people  [[x, y, k]]: where a standing person's feet go (screen px) and the stock head height k (px) that fits; an empty list = no person staged there.
// Each bank file only IMPORTS the video libs (they stay where they are) and wraps them; options o per entry are in that bank file's header.
import { SETS as KISHI } from "./kishi.mjs";
import { SETS as RAWHEAD } from "./rawhead.mjs";
import { SETS as GLORY } from "./hand-of-glory.mjs";
import { SETS as KUCHISAKE } from "./kuchisake.mjs";
import { SETS as PSKIN } from "./painted-skin.mjs";
import { SETS as SILBON } from "./silbon.mjs";
import { SETS as JOROGUMO } from "./jorogumo.mjs";
import { SETS as LUSCA } from "./lusca.mjs";
import { SETS as DOPPEL } from "./doppelganger.mjs";
import { SETS as KUNTILANAK } from "./kuntilanak.mjs";
import { SETS as WENDIGO } from "./wendigo.mjs";
import { SETS as REDENVELOPE } from "./red-envelope.mjs";
import { SETS as DULLAHAN } from "./dullahan.mjs";
import { SETS as TWOMOUTHS } from "./two-mouths.mjs";
import { SETS as TMOUT } from "./two-mouths-out.mjs";
import { SETS as JIANGSHI } from "./jiangshi.mjs";
import { SETS as NALEBA } from "./nale-ba.mjs";
import { SETS as DRAUGYARD } from "./draug-yard.mjs";
import { SETS as DRAUGSHORE } from "./draug-shore.mjs";
import { SETS as DRAUGHOME } from "./draug-home.mjs";

export const BANK = [...KISHI, ...RAWHEAD, ...GLORY, ...KUCHISAKE, ...PSKIN, ...SILBON, ...JOROGUMO, ...LUSCA, ...DOPPEL, ...KUNTILANAK, ...REDENVELOPE, ...DULLAHAN, ...WENDIGO, ...TWOMOUTHS, ...TMOUT, ...JIANGSHI, ...NALEBA, ...DRAUGYARD, ...DRAUGSHORE, ...DRAUGHOME];


export function byId(id) {
  const e = BANK.find((s) => s.id === id);
  if (!e) throw new Error(`set bank: no entry "${id}" (have: ${BANK.map((s) => s.id).join(", ")})`);
  return e;
}
export function find(tag) {
  if (tag == null) return BANK.slice();
  const want = (Array.isArray(tag) ? tag : [tag]).map((t) => String(t).toLowerCase());
  return BANK.filter((s) => want.every((t) => s.tags.some((x) => x.toLowerCase() === t)));
}
