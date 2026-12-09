// Crime base: ready-made MOMENTS (Dec 2026). A moment is acting + camera + light for one beat every crime story has, used
// with the video's own set (lib/crime/sets.mjs entry: its anchors) and its own kit people. It returns plain data the board
// passes on; nothing here draws a set or decides the look:
//   keys    camTrack keys (lib/crime/cam.mjs) for the moment's time window: add them to the scene's track
//   light   lightTimeline spec entries (lib/lighttime.mjs): merge into the video's one light table
//   state   (t) -> { ... } the story state for the cut-state table (door angle, who holds what, ...); pass the set option it names
//   act     (t) -> { pose options } for the kit figure (feed to a kit move), when the moment has someone acting
//   cues    [{ t, sound }] the sound beats, for the mix
// Every time is absolute (seconds on the board's 1x timeline); `at` = where the moment starts. All moments keep a new
// framing at least every 2.5 s (crime paper: no hold over 2.5 s).
import { vsub, vadd, vnorm } from "../oldcel3d.mjs";
import { E, ramp } from "./util.mjs";

const away = (P, from, d) => vadd(P, vnorm(from), d);

// 1. The door opens by itself. Camera holds on the door, then pushes in as it swings; a cold spill grows on the floor.
//    door = anchor (world point at the door's middle, floor height 1.0); side = unit [x, 0, z] pointing from the door INTO the room
export function doorOpens({ at, door, side, f3 = 1000, dur = 3.2, open = 0.85, light = "doorSpill" }) {
  const C0 = vadd(away(door, side, 3.2), [0, 0.35, 0]), T0 = [door[0], 1.05, door[2]];
  return {
    keys: [
      { at, C: C0, T: T0, f3 },
      { at: at + 1.2, push: 0.06 },                                          // creep before it moves
      { at: at + dur * 0.8, push: 0.22, ease: "out" },                       // the push as it swings
      { at: at + dur, cut: true, close: { P: [door[0], 1.0, door[2]], d: 1.2, from: side, f3: f3 * 1.2 } },   // cut in on the gap
    ],
    light: { [light]: { keys: [[at, 0], [at + 1.2, 0.05], [at + dur * 0.8, 0.8], [at + dur, 1]] } },
    state: (t) => ({ door: +(open * E((t - at - 1.2) / (dur * 0.8 - 1.2))).toFixed(3) }),
    cues: [{ t: at + 1.15, sound: "latch click" }, { t: at + 1.3, sound: "hinge creak, slow" }],
  };
}

// 2. Slow reveal in the dark. Near black; a lamp (or a lantern carried in) rises and the camera pushes toward what it shows.
//    P = the thing revealed (world point); from = unit [x, 0, z] from P toward the camera; lamp = the light name it raises
export function darkReveal({ at, P, from, f3 = 1100, dur = 4.0, lamp = "lamp", d0 = 3.4, d1 = 1.6 }) {
  const C0 = vadd(away(P, from, d0), [0, 0.25, 0]);
  return {
    keys: [
      { at, C: C0, T: P, f3 },
      { at: at + dur * 0.5, push: (d0 - (d0 + d1) / 2) / d0 },
      { at: at + dur, push: 0.35, ease: "out" },
    ],
    light: { [lamp]: { keys: [[at, 0.04], [at + 0.6, 0.08], [at + dur * 0.55, 0.6], [at + dur, 1]], flicker: { hz: 6, amt: 0.08 } } },
    state: (t) => ({ [lamp]: +ramp(t, at, at + dur).toFixed(3) }),
    cues: [{ t: at + 0.5, sound: "match strike or lantern shutter" }],
  };
}

// 3. A hand comes into frame. A kit figure stands just off frame (only its arm is seen) and reaches for a target; the camera
//    is a close-up on the target. Returns `place` (where the figure stands: give it to the actor) and `act` (kit reach args).
//    target = world point the hand goes to; from = unit [x, 0, z] the figure reaches FROM (its body is that way, off frame)
export function handIn({ at, target, from, hh = 0.47, f3 = 1400, dur = 2.2, hand = "R", camFrom = null }) {
  const body = vadd(target, vnorm(from), 0.55 + 1.6 * hh), place = [body[0], 0, body[2]];
  const cf = camFrom ?? [-from[2], 0, from[0]];   // camera square to the reach, so the arm crosses the frame
  return {
    keys: [
      { at, close: { P: target, d: 0.9, from: cf, f3 } },
      { at: at + dur * 0.6, push: 0.08 },
      { at: at + dur, push: 0.05 },
    ],
    place, face: [-from[0], -from[2]],
    act: (t) => ({ hand, t0: at + 0.35, dur: Math.min(0.9, dur * 0.45) }),
    state: (t) => ({ reached: t > at + 0.35 + Math.min(0.9, dur * 0.45) }),
    cues: [{ t: at + 0.3, sound: "cloth rustle" }],
  };
}

// 4. Someone is watching. A figure stands in a doorway or a window against the light; the camera starts on the victim side
//    and turns to find the figure. P = where the figure stands; victim = the point the camera starts on
export function watcher({ at, P, victim, f3 = 1000, dur = 3.6, light = "backlight" }) {
  const mid = [(P[0] + victim[0]) / 2, 1.35, (P[2] + victim[2]) / 2], side = vnorm([-(P[2] - victim[2]), 0, P[0] - victim[0]]), C = vadd(mid, side, 2.6);
  return {
    keys: [
      { at, C, T: [victim[0], 1.1, victim[2]], f3 },
      { at: at + 1.0, push: 0.05 },
      { at: at + dur * 0.7, T: [P[0], 1.5, P[2]], ease: "inout" },          // the turn that finds him
      { at: at + dur, push: 0.12, zoom: 1.15, ease: "out" },
    ],
    light: { [light]: { keys: [[at, 0.85], [at + dur, 1]] } },
    state: () => ({ watcher: "in place" }),
    cues: [{ t: at + dur * 0.7, sound: "floorboard" }],
  };
}

// 5. The light goes out. A flicker, a dip, dark; the camera holds then creeps (the viewer waits for what comes next).
export function lightOut({ at, light = "lamp", P, from, f3 = 1000, dur = 2.4 }) {
  const C = vadd(away(P, from, 2.6), [0, 0.3, 0]);
  return {
    keys: [{ at, C, T: P, f3 }, { at: at + 0.9, push: 0.03 }, { at: at + dur, push: 0.1, ease: "in" }],
    light: { [light]: { keys: [[at, 1], [at + 0.35, 0.55], [at + 0.45, 0.95], [at + 0.8, 0.3], [at + 0.9, 0.8], [at + 1.15, 0]] } },
    state: (t) => ({ [light]: t > at + 1.15 ? "out" : "on" }),
    cues: [{ t: at + 0.3, sound: "flame gutter" }, { t: at + 1.15, sound: "hiss, silence" }],
  };
}

export const MOMENTS = { doorOpens, darkReveal, handIn, watcher, lightOut };
