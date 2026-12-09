// Folklore set bank, set 1: the night CABIN (Codex plate from Jonny's cabin sheet, approved style). Reusable by any video.
//   import { cabinSet, camXform, lightAt, figureFilter, A } from ".../cast/sets/cabin.mjs";
//   const S = cabinSet({ t, cam: { z: 1.04, x: 20, y: 0 }, door: 0.5 });      // all strings are 1080x1920 frame px, camera already applied
//   svg = S.back + S.mid + `<g transform="${camXform(cam)}">` + your actors + `</g>` + S.front + S.light
// Arguments  t seconds (every living part is a pure function of t) | cam { z zoom about the frame centre (1 = none), x y pan in px of the actor plane } | door 0..1
//            (0 closed .. 1 open, hinge on the RIGHT; the caller eases it; 40 baked steps)
// Returns    back   sky behind the window (depth 0.8, snow falls in the panes) + wall / ceiling / window frame / lantern (0.9) + the doorway at night (snow) seen through the door
//            mid    floor, rug, fireplace, stool, basket, right wall (depth 1.0 = the ACTOR PLANE) + door panel + fire flames + cold light spilled on the floor
//            front  depth 1.08 over the actors: near-floor shade and a few drifting dust motes
//            light  screen-blend light over everything: fire glow (flickers), lantern glow (pulses slower), cold door light, vignette
//            A      world anchors (frame px, camera 0), see ANCHORS below
// Camera     layer depth d: scale 1 + (z - 1) d, shift -d (x, y). Actors and their shadows go in <g transform=camXform(cam, 1)>; feet stay planted on the floor layer.
//            Keep x <= 540 (z - 1) so no frame edge shows. Parallax is 0.8 / 0.9 / 1.0 / 1.08, a shift of 20 px is covered (the wall layer reaches 30 px behind every cut).
// Anchors    A.stoolTop { x, y (seat top), floorY, w }   A.doorway { x, floorY, height, quad: 4 frame points, panelLeft(door) }   A.rug { x, y, rx, ry }
//            A.hearth { x, y }   A.window { x, y, w, h }   A.lantern { x, y }   A.wallBaseY (floor meets back wall)
//            A.floor { horizonY, adultH0 (head height px of an adult standing at stool depth), scaleAt(y) } scaleAt(y) = head height of an ADULT at floor y (perspective: linear
//            from the horizon); a figure with another head ratio multiplies (Resi 0.86). Place any actor with H = scaleAt(feetY) * ratio.
// Light      lightAt(x, y, t, door) -> { warm, cool } 0..1 (fire side warm, door side cold); figureFilter(x, y, t, door) -> a CSS filter string for an actor group.
// Layers     PNGs in /mnt/project-files/base-folklore/sets/cabin/ (not in git): sets/prep-cabin.sh builds them (deterministic). The page must be allowed file:// images.
// Living     fire (3 nested teardrop flames + glow), lantern glow, snow in the window and in the open doorway (seeded flakes, pure functions of t), door swing.
const D = "/mnt/project-files/base-folklore/sets/cabin";
const W = 1080, H = 1920, PX = W / 941, PY = H / 1672;                       // plate px -> frame px
const f1 = (v) => Math.round(v * 10) / 10, f3 = (v) => Math.round(v * 1000) / 1000;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const DEPTH = { sky: 0.8, wall: 0.9, mid: 1.0, front: 1.08 };
const DQ = [[784, 408], [923, 328], [923, 986], [783, 921]], WOPEN = 0.16, NDOOR = 40;
const PANES = [[391.5, 366.5, 485, 446], [391.5, 461.5, 485, 543], [391.5, 560, 485, 641.5], [501.5, 366.5, 593, 446], [501.5, 461.5, 593, 543], [501.5, 560, 593, 641.5]];
import { readFileSync, existsSync } from "node:fs";
// layers live outside git: modules that only import the camera helpers (the Kelpie sets) must load without them (GitHub farm)
const LJ = existsSync(`${D}/layers.json`) ? JSON.parse(readFileSync(`${D}/layers.json`)) : { door: { n: 0 } };
const DOOR = LJ.door;

// ---- camera
export const camMatrix = (cam = {}, d = 1) => { const z = cam.z ?? 1, s = 1 + (z - 1) * d, ox = -d * (cam.x ?? 0), oy = -d * (cam.y ?? 0); return [s, 0, 0, s, 540 - s * 540 + ox, 960 - s * 960 + oy]; };
export const camXform = (cam, d = 1) => `matrix(${camMatrix(cam, d).map(f3).join(" ")})`;
const inv = ([a, , , , e, f]) => [1 / a, 0, 0, 1 / a, -e / a, -f / a];
const mul = (m, n) => [m[0] * n[0], 0, 0, m[3] * n[3], m[0] * n[4] + m[4], m[3] * n[5] + m[5]];   // m after n: m(n(p)) (uniform scale + translate only)
const rel = (cam, d) => `matrix(${mul(inv(camMatrix(cam, 1)), camMatrix(cam, d)).map(f3).join(" ")})`;      // layer d drawn inside a group already at depth 1

// ---- anchors
const FLOORY = 1139, ADULT_H0 = 116, HORIZON = 553;
export const A = {
  stoolTop: { x: 312, y: 947, floorY: FLOORY, w: 150 },
  doorway: { x: f1(853 * PX), floorY: f1(953 * PY), height: f1((953 - 368) * PY), quad: DQ.map(([x, y]) => [f1(x * PX), f1(y * PY)]),
    panelLeft: (door) => f1(DQ[1][0] * PX - (1 - (1 - WOPEN) * door) * (DQ[1][0] - DQ[0][0]) * PX) },
  rug: { x: 534, y: 1407, rx: 488, ry: 150 },
  hearth: { x: f1(85 * PX), y: f1(790 * PY) },
  window: { x: f1(391 * PX), y: f1(366 * PY), w: f1((593 - 391) * PX), h: f1((642 - 366) * PY) },
  lantern: { x: f1(708 * PX), y: f1(480 * PY) },
  wallBaseY: f1(890 * PY),
  floor: { horizonY: HORIZON, adultH0: ADULT_H0, scaleAt: (y) => ADULT_H0 * (y - HORIZON) / (FLOORY - HORIZON) },
};

// ---- light
export const flicker = (t) => 0.62 + 0.1 * Math.sin(2 * Math.PI * 1.7 * t) + 0.07 * Math.sin(2 * Math.PI * 4.3 * t + 1.3) + 0.05 * Math.sin(2 * Math.PI * 9.1 * t + 0.4);
export const lanternPulse = (t) => 0.62 + 0.1 * Math.sin(2 * Math.PI * 0.55 * t + 0.6) + 0.06 * Math.sin(2 * Math.PI * 1.15 * t + 2.1) + 0.03 * Math.sin(2 * Math.PI * 2.3 * t);
export function lightAt(x, y, t = 0, door = 0) {
  const warm = clamp(Math.exp(-(((x - A.hearth.x) / 720) ** 2 + ((y - A.hearth.y) / 900) ** 2)) * flicker(t) / 0.62 * 1.15);
  const cool = clamp(door * Math.exp(-(((x - 1000) / 430) ** 2 + ((y - 1060) / 520) ** 2)));
  return { warm, cool };
}
export const figureFilter = (x, y, t = 0, door = 0) => { const { warm, cool } = lightAt(x, y, t, door); return `sepia(${f1(0.05 + 0.15 * warm)}) saturate(1.04) hue-rotate(${f1(-6 * cool)}deg) brightness(${f3(0.94 + 0.05 * warm - 0.03 * cool)})`; };

// ---- seeded flakes (mulberry32): the same flakes every call
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function makeFlakes(n, seed, x0, y0, w, h, vmin, vmax, rmin, rmax) { const r = rng(seed); return Array.from({ length: n }, () => ({ x: x0 + r() * w, y: y0 + r() * h, v: vmin + r() * (vmax - vmin), a: 2 + r() * 6, f: 0.25 + r() * 0.5, p: r() * 6.283, r: rmin + r() * (rmax - rmin), o: 0.5 + r() * 0.4 })); }
const FLAKES_WIN = makeFlakes(30, 11, 391, 366, 202, 276, 7, 16, 0.7, 1.5), FLAKES_DOOR = makeFlakes(40, 23, 776, 320, 160, 680, 22, 52, 1.1, 2.6);
const flakes = (F, t, x0, y0, w, h, col) => F.map((k) => { const yy = y0 + ((k.y - y0 + k.v * t) % (h + 10)), xx = k.x + k.a * Math.sin(2 * Math.PI * k.f * t + k.p); return `<circle cx="${f1(xx)}" cy="${f1(yy - 5)}" r="${f1(k.r)}" fill="${col}" opacity="${f3(k.o)}"/>`; }).join("");

// ---- fire: nested teardrop flames in plate px (deep orange, orange, pale yellow core)
const lerp = (a, b, u) => a + (b - a) * u;
function tongues(t) {
  const drop = (bx, by, w, h, tipx, k) => { const hh = h * k, ww = w * k, tx = lerp(bx, tipx, k), ty = by - hh;
    return `M${f1(bx - ww / 2)},${f1(by - ww * 0.3)} C${f1(bx - ww * 0.62)},${f1(by - hh * 0.4)} ${f1(tx - ww * 0.28)},${f1(by - hh * 0.72)} ${f1(tx)},${f1(ty)} C${f1(tx + ww * 0.3)},${f1(by - hh * 0.68)} ${f1(bx + ww * 0.62)},${f1(by - hh * 0.38)} ${f1(bx + ww / 2)},${f1(by - ww * 0.3)} C${f1(bx + ww * 0.45)},${f1(by + ww * 0.1)} ${f1(bx - ww * 0.45)},${f1(by + ww * 0.1)} ${f1(bx - ww / 2)},${f1(by - ww * 0.3)}Z`; };
  const T = [[83, 818, 86, 100, 1.5, 0.2], [58, 816, 36, 66, 2.3, 1.9], [111, 816, 34, 62, 2.9, 4.0], [84, 818, 50, 128, 1.9, 3.1]];
  return T.map(([bx, by, w, h, fr, ph]) => {
    const sw = Math.sin(2 * Math.PI * fr * t + ph), hh = h * (1 + 0.07 * Math.sin(2 * Math.PI * fr * 1.7 * t + ph * 2)), ww = w * (1 + 0.04 * Math.sin(2 * Math.PI * fr * 1.3 * t + ph)), tip = bx + 4.5 * sw;
    return [["#ee7418", 1], ["#fe9422", 0.74], ["#ffd24c", 0.45]].map(([c, k]) => `<path d="${drop(bx, by, ww, hh, tip, k)}" fill="${c}"/>`).join("");
  }).join("");
}

// ---- the night outside the door (plate px, clipped to the door quad)
function pine(cx, base, h, w, col, snow) { let s = ""; const n = 6;
  for (let i = 0; i < n; i++) { const yb = base - h * i / n * 0.86, yt = yb - h * 0.34, ww = w * (1 - i / n * 0.72) / 2, dr = h * 0.03;
    s += `<path d="M${cx},${f1(yt)} Q${f1(cx + ww * 0.3)},${f1(yb - (yb - yt) * 0.5)} ${f1(cx + ww)},${f1(yb)} Q${f1(cx + ww * 0.5)},${f1(yb + dr)} ${cx},${f1(yb - dr * 0.4)} Q${f1(cx - ww * 0.5)},${f1(yb + dr)} ${f1(cx - ww)},${f1(yb)} Q${f1(cx - ww * 0.3)},${f1(yb - (yb - yt) * 0.5)} ${cx},${f1(yt)}Z" fill="${col}"/>`;
    s += `<path d="M${f1(cx + ww * 0.22)},${f1(yt + (yb - yt) * 0.4)} Q${f1(cx + ww * 0.5)},${f1(yb - (yb - yt) * 0.35)} ${f1(cx + ww * 0.84)},${f1(yb - 3)}" fill="none" stroke="${snow}" stroke-width="1.7" stroke-linecap="round" opacity="0.7"/>`; }
  return s + `<rect x="${cx - 3.5}" y="${base - 4}" width="7" height="26" fill="${col}"/>`; }
const NIGHT = `<rect x="730" y="280" width="260" height="760" fill="url(#cb-sky)"/>
 <ellipse cx="860" cy="760" rx="120" ry="70" fill="#5f79b4" opacity="0.35" filter="url(#cb-blur)"/>
 ${[[800, 430], [838, 392], [868, 470], [820, 512], [885, 420], [905, 520], [850, 560]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.3 : 1.8}" fill="#d5e0ff" opacity="0.85"/>`).join("")}
 ${pine(800, 765, 250, 70, "#2b4272", "#9fb4e0")}${pine(906, 770, 270, 76, "#2b4272", "#9fb4e0")}
 <path d="M730,770 C810,757 850,767 895,750 C915,745 940,748 990,751 L990,1040 L730,1040Z" fill="#41567f"/>
 <path d="M730,774 C810,761 850,771 895,754 C915,749 940,752 990,755 L990,764 C920,758 905,756 892,761 C850,778 810,769 730,782Z" fill="#9ab0d8" opacity="0.8"/>
 ${pine(836, 788, 380, 104, "#0b1530", "#a9bde6")}${pine(886, 798, 300, 88, "#070e22", "#a9bde6")}
 <rect x="730" y="740" width="260" height="70" fill="#8fa8d8" opacity="0.16" filter="url(#cb-blur)"/>
 <path d="M730,868 C820,846 870,858 990,838 L990,1040 L730,1040Z" fill="#4a608c" opacity="0.7"/>`;
// ---- shared defs (ids are cb-*; "shad" = soft contact shadow ellipse fill for actors)
export const defs = `<defs>
<clipPath id="cb-dq"><polygon points="${DQ.map(([x, y]) => `${f1(x * PX)},${f1(y * PY)}`).join(" ")}"/></clipPath>
<clipPath id="cb-win">${PANES.map(([a, b, c, d]) => `<rect x="${f1(a * PX)}" y="${f1(b * PY)}" width="${f1((c - a) * PX)}" height="${f1((d - b) * PY)}"/>`).join("")}</clipPath>
<linearGradient id="cb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22305c"/><stop offset="0.5" stop-color="#3a5084"/><stop offset="1" stop-color="#6580b8"/></linearGradient>
<linearGradient id="cb-spill" gradientUnits="userSpaceOnUse" x1="880" y1="950" x2="340" y2="1080"><stop offset="0" stop-color="#6d96ec" stop-opacity="0.8"/><stop offset="1" stop-color="#4a6fd0" stop-opacity="0"/></linearGradient>
<linearGradient id="cb-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140600" stop-opacity="0"/><stop offset="1" stop-color="#140600" stop-opacity="0.34"/></linearGradient>
<filter id="cb-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
<radialGradient id="shad"><stop offset="0" stop-color="#240a02" stop-opacity="0.8"/><stop offset="0.6" stop-color="#240a02" stop-opacity="0.45"/><stop offset="1" stop-color="#240a02" stop-opacity="0"/></radialGradient>
<radialGradient id="cb-fire" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffa23a" stop-opacity="1"/><stop offset="0.35" stop-color="#ff8a2a" stop-opacity="0.55"/><stop offset="1" stop-color="#ff7a20" stop-opacity="0"/></radialGradient>
<radialGradient id="cb-lantern" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffc060" stop-opacity="1"/><stop offset="0.4" stop-color="#ff9a30" stop-opacity="0.45"/><stop offset="1" stop-color="#ff8a20" stop-opacity="0"/></radialGradient>
<radialGradient id="cb-cold" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#78a0ff" stop-opacity="0.9"/><stop offset="0.5" stop-color="#4f7ae0" stop-opacity="0.35"/><stop offset="1" stop-color="#3a60c0" stop-opacity="0"/></radialGradient>
<radialGradient id="cb-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#0a0300" stop-opacity="0"/><stop offset="1" stop-color="#0a0300" stop-opacity="0.6"/></radialGradient>
</defs>`;

// ---- the set
const img = (name, x = 0, y = 0, w = W, h = H) => `<image href="file://${D}/${name}.png" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>`;
const PL = `scale(${f3(PX)} ${f3(PY)})`;                                       // plate px -> frame px, inside a layer group
export function cabinSet({ t = 0, cam = {}, door = 0 } = {}) {
  const dn = clamp(door), open = dn > 0.001;
  const sky = `<g transform="${camXform(cam, DEPTH.sky)}">${img("sky", LJ.sky.x / 2, LJ.sky.y / 2, LJ.sky.w / 2, LJ.sky.h / 2)}<g clip-path="url(#cb-win)"><g transform="${PL}">${flakes(FLAKES_WIN, t, 391, 366, 202, 276, "#eaf1ff")}</g></g></g>`;
  const wall = `<g transform="${camXform(cam, DEPTH.wall)}">${img("wall")}</g>`;
  const doorway = open ? `<g transform="${camXform(cam, 1)}" clip-path="url(#cb-dq)"><g transform="${rel(cam, 0.9)}"><g transform="${PL}">${NIGHT}${flakes(FLAKES_DOOR, t, 776, 320, 160, 680, "#f2f6ff")}</g></g></g>` : "";
  const back = defs + sky + wall + doorway;
  const idx = Math.round(dn * DOOR.n), spill = open ? `<g opacity="${f3(dn)}" style="mix-blend-mode:screen"><g transform="${PL}"><polygon points="781,921 923,986 700,1175 300,1060 420,935" fill="url(#cb-spill)" filter="url(#cb-blur)"/></g></g>` : "";
  const mid = `<g transform="${camXform(cam, DEPTH.mid)}">${img("mid")}<g transform="${PL}">${tongues(t)}</g>${img(`door-${String(idx).padStart(2, "0")}`, DOOR.x / 2, DOOR.y / 2, DOOR.w / 2, DOOR.h / 2)}${spill}</g>`;
  const motes = Array.from({ length: 14 }, (_, i) => { const r = rng(100 + i), x0 = r() * W, y0 = r() * H, v = 5 + r() * 9, a = 14 + r() * 30, f = 0.1 + r() * 0.2, p = r() * 6.28, rr = 1.4 + r() * 2.2;
    return `<circle cx="${f1((x0 + a * Math.sin(2 * Math.PI * f * t + p) + W) % W)}" cy="${f1(((y0 - v * t) % H + H) % H)}" r="${f1(rr)}" fill="#ffd9a0" opacity="0.16"/>`; }).join("");
  const front = `<g transform="${camXform(cam, DEPTH.front)}"><rect x="-80" y="1500" width="${W + 160}" height="${H - 1500 + 80}" fill="url(#cb-near)"/>${motes}</g>`;
  const I = flicker(t), L = lanternPulse(t);
  const light = `<g transform="${camXform(cam, 1)}"><ellipse cx="${f1(A.hearth.x)}" cy="${f1(A.hearth.y)}" rx="620" ry="760" fill="url(#cb-fire)" opacity="${f3(0.3 * I / 0.62)}" style="mix-blend-mode:screen"/>
   <ellipse cx="300" cy="900" rx="230" ry="330" fill="url(#cb-fire)" opacity="${f3(0.22 * I / 0.62)}" style="mix-blend-mode:screen"/>
   <ellipse cx="1000" cy="1060" rx="430" ry="520" fill="url(#cb-cold)" opacity="${f3(0.3 * dn)}" style="mix-blend-mode:screen"/></g>
   <g transform="${camXform(cam, DEPTH.wall)}"><ellipse cx="${A.lantern.x}" cy="${A.lantern.y}" rx="150" ry="170" fill="url(#cb-lantern)" opacity="${f3(0.5 * L / 0.62)}" style="mix-blend-mode:screen"/></g>
   <rect width="${W}" height="${H}" fill="url(#cb-vig)"/>`;
  return { back, mid, front, light, A };
}
