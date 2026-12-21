// Self-test for the computed contacts in tools/svg2d/lib/contacts.mjs: whatever the helpers place passes contactcheck by
// construction (hand on the grip, base on the surface, feet that step instead of sliding).  node tools/svg2d/contacts-selftest.mjs
import { surface, restOn, gripTarget, heldProp, plantFeet, stopAt } from "./lib/contacts.mjs";
import { attachedArm } from "./lib/limbs.mjs";
import { judge, popJudge, collect } from "./contactcheck.mjs";
const draw = (fn) => {
  for (const n of ["__PROPLOG", "__SURFLOG", "__FOOTLOG", "__HANDLOG", "__ARMLOG"]) globalThis[n] = [];
  fn();
  const L = collect({ props: globalThis.__PROPLOG, surfaces: globalThis.__SURFLOG, feet: globalThis.__FOOTLOG, hands: globalThis.__HANDLOG });
  for (const n of ["__PROPLOG", "__SURFLOG", "__FOOTLOG", "__HANDLOG", "__ARMLOG"]) globalThis[n] = null;
  return L;
};
let bad = 0; const want = (name, got, w) => { if (got !== w) { bad++; console.error(`FAIL ${name}: got "${got}", want "${w}"`); } };
const kinds = (L) => judge(L).filter((f) => f.kind !== "REACH").map((f) => f.kind).join(" ");
// a bowl on a sloped sill, and on a flat one by screen x
want("restOn: base on the line", kinds(draw(() => { const s = surface("sill", [300, 1200], [800, 1150]); restOn({ id: "bowl", on: s, s: 200, base: [0, 30], tilt: true }); })), "");
want("restOn by x", kinds(draw(() => { const s = surface("sill", [300, 1200], [800, 1200]); restOn({ id: "bowl", on: s, x: 640, base: [0, 30], k: 0.5 }); })), "");
// a hand reaching the bowl's grip, then carrying it, at several angles and scales
for (const [root, scale, pose] of [[{ x: 420, y: 800 }, 1, "hold"], [{ x: 900, y: 1500 }, 0.4, "hold"], ["left", 0.7, "pinch"], [{ edge: "bottom", at: 0.3 }, 0.25, "grip"]]) {
  const L = draw(() => {
    const T = gripTarget({ grip: [560, 1100], root, scale, pose });
    attachedArm({ owner: "mama.R", root, hand: T, scale, pose });
    heldProp({ id: "bowl", by: "mama.R", hand: { wrist: T, ang: T.ang, scale: T.scale, pose }, grip: [0, -20], k: 1 });
  });
  want(`gripTarget + attachedArm + heldProp from ${JSON.stringify(root)}, scale ${scale}, ${pose}`, kinds(L), "");
}
const R = draw(() => { const T = gripTarget({ grip: [560, 1100], ang: 60, scale: 0.5, pose: "pinch" }); heldProp({ id: "cup", by: "zoe.L", hand: { wrist: T, ang: 60, scale: 0.5, pose: "pinch" }, grip: [4, 4] }); globalThis.__HANDLOG.push({ owner: "zoe.L", k: 1, o: [0, 0], wrist: [T.x, T.y], grip: [560, 1100] }); });
want("gripTarget with a rig's own angle", kinds(R), "");
// a walk: 3 s at 160 px/s, then a stop where both feet are planted; sampled every 1/12 s like contactcheck
const floor = () => surface("floor", [0, 1700], [1080, 1700]);
const d0 = 200, speed = 160, end = stopAt(d0 + 3 * speed, { stride: 110, d0 });
const walk = (t) => draw(() => plantFeet({ owner: "leni", on: floor(), d: Math.min(end, d0 + speed * t), d0, stride: 110 }));
let found = [];
for (let t = 0; t < 4; t += 1 / 12) found.push(...popJudge(walk(t), walk(t + 1 / 12)).map((f) => f.kind), ...judge(walk(t)).map((f) => f.kind));
want("plantFeet: a walk never slides or glides", [...new Set(found)].join(" "), "");
const last = walk(4).feet;
want("plantFeet: both feet planted after stopAt", last.map((f) => f.planted).join(" "), "true true");
// the same walk drawn the old way (feet fixed under a moving body) is caught
const glide = (t) => draw(() => { const f = floor(); for (const [i, dx] of [[0, -20], [1, 30]]) globalThis.__FOOTLOG.push({ owner: "leni", k: 1, o: [0, 0], at: [d0 + speed * t + dx, 1700], planted: false, on: f.id }); });
want("a held mid-step pose sliding along is FOOT_GLIDE", popJudge(glide(1), glide(1 + 1 / 12)).map((f) => f.kind).join(" "), "FOOT_GLIDE");
console.log(bad ? `contacts selftest: ${bad} FAIL` : "contacts selftest ok");
process.exit(bad ? 1 : 0);
