// Teke Teke: EVERYTHING OUTDOORS in one import: the snowy platform, the train, the school in the snow. A3 (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as OUT from "./legend-tt-out.mjs";
//   per frame: TT.resetIds(); TT.mood("night" | "morning") FIRST; then ONE of
//     OUT.station(view, t, o)   LOW FACE_M FACE_T FACE_H ANKLE STEPS EMPTY   mood night     -> legend-tt-station.mjs header (o.wind, trampled, lamp, sway, snow, fresh)     + OUT.trail(u, side): where the wet dots lie in EMPTY
//     OUT.train(t, o)           TRAIN                                        mood night     -> legend-tt-train.mjs header (o.behind(slot), t0, speed)     + OUT.trainGaps(t), OUT.trainFront(t)
//     OUT.school(view, t, o)    OUT CUT HUG RUN                              mood morning   -> legend-tt-school.mjs header (o.dim, wind, snow, cranes, pan, inside)     + OUT.runWindows(pan)
//   each returns { back, mid, front, light, at(name) }.   Order: TT.defs() back [people inside] mid [people outside] front light, then TT.grade() vignette() grain().   Station and train: back mid people front light.
//   OUT.rimFrom(view, who) -> { side: -1 | 1, col, a }: give it as `rim` to head() and body(). who only matters in CUT and STEPS. Teke Teke keeps her own ice rim (E.rimIce); this is the lamp or the snow light.
//   OUT.fall(t, o) -> { far, mid, near }: the falling snow alone (legend-tt-out-kit.mjs), for an insert without a set.
//   Not here: people, monster, scarf, the boot in EMPTY (only its dent), sheet, dots, sound, camera (TP.cam round set + people together; keep zoom >= 1, the sets bleed 60 px).
import * as TT from "./legend-tt-look.mjs";
export { station, trail, STATION_VIEWS, lampShade, snowman, K as KS } from "./legend-tt-station.mjs";
export { train, trainGaps, trainFront } from "./legend-tt-train.mjs";
export { school, runWindows, SCHOOL_VIEWS, K as KC } from "./legend-tt-school.mjs";
export { fall } from "./legend-tt-out-kit.mjs";
const LAMP = "#ffcf8c", R = { LOW: [1, LAMP, 0.95], FACE_M: [1, LAMP, 0.95], FACE_H: [1, LAMP, 1], FACE_T: [1, LAMP, 0.3], ANKLE: [1, LAMP, 0.6], STEPS: [1, LAMP, 0.9], TRAIN: [1, LAMP, 0.6], EMPTY: [1, LAMP, 0.8], OUT: [-1, null, 0.9], CUT: [-1, null, 0.95], HUG: [-1, null, 0.9], RUN: [-1, null, 0.7] };
export function rimFrom(view, who) {
  const r = R[view]; if (!r) throw new Error(`tt out: no rim for view "${view}" (have ${Object.keys(R).join(", ")})`);
  const a = view === "CUT" && who === "hana" ? 0.6 : view === "STEPS" && who === "mika" ? 0.55 : r[2]; return { side: r[0], col: r[1] ?? TT.E.rimSnow, a };
}
