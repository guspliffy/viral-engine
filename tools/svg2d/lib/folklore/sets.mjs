// Folklore set bank + camera beats (4 Dec 2026, base step 2a). Build SCENES, not shots: a set is painted once in its own world (a
// 1080 x 1920 home frame at zoom 1, layers at depths) and every framing of the scene is a camera on it: push, pan, crane, close-up,
// in the same set. A new framing every 2.5 s needs no new build (Tokoloshe built ~12 set views by hand, one per framing).
//   import { SETS, cam, camBeats, place } from "./folklore/sets.mjs";
//   const C = camBeats(t, [[0, { z: 1, x: 540, y: 960 }], [2.4, { z: 1.6, x: 420, y: 1250 }, "E"], [5, { z: 1.6, x: 640, y: 1250 }, "lin"]]);
//   const S = SETS.nightBedroom(LK, C, { lamp: L.level("lamp", t), window: "moon", door: 0.2, t });  -> { back, mid, front, light, A }
//   svg = S.back + S.mid + people/creature (at place(C, S.A.bedEdge, 1, k)) + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed)
//   S.A = named world anchors (bed top, under-bed gap, floor line, door, window, hearth...) for staging people, props and creatures.
// Layers: back (depth 0.6: sky, far wall), mid (1: the room, furniture), front (1.25: foreground frames, a bed rail, branches), light (screen
// blends, no parallax). Every colour is a look key (LK.M), so a set takes each video's palette; a video may add its own props in `extra`.
// Deterministic: hash seeds only; t only moves living things (fire, leaves, fog), never the layout.
import { W, H, n, hash, lerp, clamp, lightBlobs, patches, dabs, blades, wob, smoothPath, ink, mix } from "./look.mjs";

const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// ---- the camera: { z (zoom), x, y (the world point at the frame centre) }; a depth d layer moves d times as far (parallax)
export const cam = (z = 1, x = 540, y = 960) => ({ z, x, y });
// camera beats: [[t, cam, ease "E" | "lin" | "cut"], ...]; between two beats the camera eases from the earlier to the later; "cut" jumps
export function camBeats(t, beats) {
  const B = beats.map(([bt, c, e]) => [bt, { z: 1, x: 540, y: 960, ...c }, e ?? "E"]);
  if (t <= B[0][0]) return B[0][1];
  for (let i = 1; i < B.length; i++) if (t < B[i][0]) {
    const [t0, a] = B[i - 1], [t1, b, e] = B[i]; if (e === "cut") return a;
    const u = e === "lin" ? (t - t0) / (t1 - t0) : E((t - t0) / (t1 - t0));
    return { z: lerp(a.z, b.z, u), x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) };
  }
  return B[B.length - 1][1];
}
// world point -> screen at a layer depth; place() also gives the k (px per head height) for a figure of world size hh px
export const toScreen = (C, p, d = 1) => [W / 2 + (p[0] - (540 + (C.x - 540) * d)) * C.z ** d, H / 2 + (p[1] - (960 + (C.y - 960) * d)) * C.z ** d];
export const place = (C, p, d = 1, hh = 100) => { const s = toScreen(C, p, d); return { x: s[0], y: s[1], k: hh * C.z ** d }; };
export const layer = (C, d, svg) => `<g transform="translate(${n(W / 2)},${n(H / 2)}) scale(${n(C.z ** d)}) translate(${n(-(540 + (C.x - 540) * d))},${n(-(960 + (C.y - 960) * d))})">${svg}</g>`;
const poly = (pts) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z";
// a painted flat: hand-cut edge, fill, 2-3 tone patches, thin ink
let CID = 0;
export const resetSetIds = () => { CID = 0; };
export function flat(pts, fill, tone, seed, o = {}) {
  const w = o.wob === 0 ? pts.map((p) => ({ x: p[0], y: p[1] })) : wob(pts, seed, o.wob ?? 3, o.per ?? 70), d = smoothPath(w, true, o.ten ?? 0.15), id = `st${seed}x${CID++}`;
  const xs = w.map((p) => p.x), ys = w.map((p) => p.y), bx = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${patches(bx, [tone, mix(fill, "#ffffff", 0.08)], seed, 3, o.pa ?? 0.18)}${o.dabs ? dabs(bx, o.dabs, seed + 5, [tone, mix(fill, "#000000", 0.15)], o.dl ?? 28, o.dw ?? 5, 0.35) : ""}${o.inner ?? ""}</g>` + (o.ink === 0 ? "" : ink(d, o.ink ?? 1.4, seed, 0.3));
}
// a fire: tongues that move with t (deterministic sines), core, embers; level 0..1 shrinks it
export function fire(LK, x, y, s, t, level = 1, seed = 1) {
  if (level <= 0.01) return "";
  const M = LK.M; let o = "";
  for (let i = 0; i < 5; i++) {
    const ph = t * (5 + i) + seed * 3 + i * 1.7, hgt = s * level * (0.7 + 0.3 * Math.sin(ph)) * (i === 2 ? 1.25 : 0.85), xo = (i - 2) * s * 0.16 + Math.sin(ph * 0.7) * s * 0.04;
    o += `<path d="${smoothPath([[x + xo - s * 0.14, y], [x + xo + Math.sin(ph) * s * 0.08, y - hgt], [x + xo + s * 0.14, y]], true, 0.6)}" fill="${i % 2 ? M.flame : M.ember}"/>`;
  }
  return o + `<path d="${smoothPath([[x - s * 0.12, y], [x, y - s * 0.55 * level], [x + s * 0.12, y]], true, 0.6)}" fill="${M.flameCore}"/>`;
}

// ---- 1. night bedroom (Tokoloshe, Changeling, Bloody Mary, Sandman): back wall + window, floor, bed with the dark under it, a lamp on a stool, a door
// o: { lamp 0..1, window "moon" | "dark" | "dawn", door 0 shut .. 1 open, bedSide "left" | "right", t }
function nightBedroom(LK, C, o = {}) {
  const M = LK.M, t = o.t ?? 0, lamp = o.lamp ?? 0.6, door = clamp(o.door ?? 0), flip = o.bedSide === "right", fx = (x) => (flip ? 1080 - x : x);
  const floorY = 1380, A = { floor: floorY, bedTop: [fx(300), 1060], mattress: [fx(330), 1062], bedEdge: [fx(560), 1150], under: [fx(300), 1300], underGap: [[fx(80), 1190], [fx(560), floorY]], window: [fx(760), 640], door: [fx(980), 1020], lamp: [fx(700), 1080], stool: [fx(700), 1240] };
  let back = flat([[-200, -200], [1280, -200], [1280, floorY], [-200, floorY]], M.wall, M.wallT, 11, { dabs: 60, ink: 0 });
  // window: frame, sky, moon slot
  const wx = A.window[0], wy = A.window[1], win = [[wx - 150, wy - 190], [wx + 150, wy - 190], [wx + 150, wy + 190], [wx - 150, wy + 190]];
  back += flat(win.map(([x, y]) => [x + (x < wx ? -24 : 24), y + (y < wy ? -24 : 24)]), M.wood, M.woodT, 12);
  back += flat(win, o.window === "dawn" ? M.skyLow : M.sky, M.skyT, 13, { wob: 0 });
  if (o.window !== "dark") back += `<circle cx="${n(wx + 60)}" cy="${n(wy - 80)}" r="42" fill="${M.moonDisc}"/>`;
  back += `<path d="M${n(wx)},${n(wy - 190)}V${n(wy + 190)}M${n(wx - 150)},${n(wy)}H${n(wx + 150)}" stroke="${M.wood}" stroke-width="16"/>`;
  // door (opens toward the camera: the slab narrows, the dark gap widens)
  const dx = A.door[0], dw = 220, dh = 520, open = door * dw * 0.85;
  back += flat([[dx - dw / 2, floorY - dh], [dx + dw / 2, floorY - dh], [dx + dw / 2, floorY], [dx - dw / 2, floorY]], M.under, M.under, 14, { wob: 0, ink: 0 });
  back += flat([[dx - dw / 2 + (flip ? open : 0), floorY - dh], [dx + dw / 2 - (flip ? 0 : open), floorY - dh - door * 20], [dx + dw / 2 - (flip ? 0 : open), floorY + door * 20], [dx - dw / 2 + (flip ? open : 0), floorY]], M.door, M.doorT, 15);
  const floor = flat([[-200, floorY], [1280, floorY], [1280, 2200], [-200, 2200]], M.floor, M.floorT, 16, { dabs: 40, ink: 0, dl: 60, dw: 4 });
  // bed: the dark under it first, then legs, frame, mattress, blanket, pillow
  const bx0 = fx(60), bx1 = fx(600), [l, r] = bx0 < bx1 ? [bx0, bx1] : [bx1, bx0];
  let mid = flat([[l + 10, 1170], [r - 10, 1170], [r - 10, floorY + 8], [l + 10, floorY + 8]], M.under, M.under, 17, { wob: 0, ink: 0 });
  for (const x of [l + 20, r - 40]) mid += flat([[x, 1150], [x + 22, 1150], [x + 22, floorY + 6], [x, floorY + 6]], M.bed, M.bedT, 18 + x, { wob: 0 });
  mid += flat([[l, 1120], [r, 1120], [r, 1175], [l, 1175]], M.bed, M.bedT, 20);
  mid += flat([[l + 6, 1060], [r - 6, 1060], [r - 2, 1124], [l + 2, 1124]], M.sheet, M.sheetT, 21);
  mid += flat([[l + (flip ? 0 : 150), 1050], [r - (flip ? 150 : 0), 1046], [r + 4 - (flip ? 150 : 0), 1170], [l - 4 + (flip ? 0 : 150), 1176]], M.blanket, M.blanketT, 22, { dabs: 16 });
  const px = flip ? r - 110 : l + 90; mid += flat([[px - 80, 1010], [px + 80, 1006], [px + 86, 1062], [px - 84, 1066]], M.pillow, M.sheetT, 23, { ten: 0.5 });
  // stool + lamp
  const [sx, sy] = A.stool; mid += flat([[sx - 70, sy - 20], [sx + 70, sy - 20], [sx + 60, sy + 10], [sx - 60, sy + 10]], M.wood, M.woodT, 24) + `<path d="M${n(sx - 50)},${n(sy + 10)}L${n(sx - 60)},${floorY}M${n(sx + 50)},${n(sy + 10)}L${n(sx + 60)},${floorY}" stroke="${M.woodT}" stroke-width="12"/>`;
  const [lx, ly] = A.lamp; mid += flat([[lx - 30, ly + 10], [lx + 30, ly + 10], [lx + 22, ly + 140], [lx - 22, ly + 140]], M.pot, M.pot, 25, { wob: 0 }) + fire(LK, lx, ly + 6, 50, t, lamp * 0.8, 3);
  let light = "";
  if (lamp > 0.02) light += lightBlobs(...toScreen(C, [lx, ly]), [520, 330, 170].map((r) => r * C.z), M.lampPool, [0.1, 0.12, 0.16].map((a) => a * lamp), 31, 0.9);
  if (o.window !== "dark") light += lightBlobs(...toScreen(C, [wx - 80, floorY - 60]), [300, 180].map((r) => r * C.z), M.moon, [0.1, 0.12], 33, 0.35);
  return { back: layer(C, 0.85, back) + layer(C, 1, floor), mid: layer(C, 1, mid + (o.extra ?? "")), front: layer(C, 1.25, o.front ?? ""), light, A };
}

// ---- 2. hut + hearth (Tokoloshe gogo's hut, Adze, Perchta, Changeling cottage): a round earth wall under thatch, the hearth fire with a pot, a mat,
// the low door to the night. o: { fire 0..1, door 0..1, t }
function hutHearth(LK, C, o = {}) {
  const M = LK.M, t = o.t ?? 0, fl = o.fire ?? 0.8, door = clamp(o.door ?? 0), floorY = 1340;
  const A = { floor: floorY, hearth: [540, 1290], pot: [540, 1210], mat: [300, 1420], door: [860, 1100], seat: [300, 1330] };
  let back = flat([[-200, -200], [1280, -200], [1280, floorY], [-200, floorY]], M.wall, M.wallT, 41, { dabs: 70, ink: 0 });
  // the curved wall base and the thatch underside (rafters fan from the top centre)
  back += flat([[-200, -200], [1280, -200], [1280, 420], [540, 520], [-200, 420]], M.thatch, M.thatchT, 42, { dabs: 90, dl: 50, dw: 4 });
  for (let i = 0; i < 9; i++) { const x = -100 + i * 160; back += `<path d="M540,-120L${n(x)},${n(470 - Math.abs(x - 540) * 0.1)}" stroke="${M.beam}" stroke-width="10" stroke-linecap="round"/>`; }
  // low door to the night
  const [dx, dy] = A.door; back += flat([[dx - 110, floorY], [dx - 110, dy - 120], [dx, dy - 190], [dx + 110, dy - 120], [dx + 110, floorY]], door > 0.05 ? M.sky : M.door, M.doorT, 43);
  if (door > 0.05) back += `<circle cx="${n(dx + 30)}" cy="${n(dy - 60)}" r="20" fill="${M.moonDisc}"/>`;
  const floor = flat([[-200, floorY], [1280, floorY], [1280, 2200], [-200, 2200]], M.floor, M.floorT, 44, { dabs: 50, dl: 70, dw: 4, ink: 0 });
  const [hx, hy] = A.hearth;
  let mid = flat([[A.mat[0] - 230, A.mat[1] - 40], [A.mat[0] + 230, A.mat[1] - 50], [A.mat[0] + 250, A.mat[1] + 40], [A.mat[0] - 240, A.mat[1] + 50]], M.cloth1, M.cloth1T, 45, { dabs: 30 });
  for (let i = 0; i < 3; i++) { const a = -0.6 + i * 0.6; mid += flat([[hx + Math.sin(a) * 120 - 40, hy + 20 - Math.cos(a) * 10], [hx + Math.sin(a) * 120 + 40, hy + 20 - Math.cos(a) * 10], [hx + Math.sin(a) * 110 + 34, hy + 64], [hx + Math.sin(a) * 110 - 34, hy + 64]], M.stone, M.stoneT, 46 + i); }
  mid += fire(LK, hx, hy + 40, 120, t, fl, 7);
  const [px, py] = A.pot; mid += flat([[px - 90, py - 50], [px + 90, py - 50], [px + 110, py + 10], [px + 70, py + 60], [px - 70, py + 60], [px - 110, py + 10]], M.pot, M.under, 49, { ten: 0.5 });
  let light = fl > 0.02 ? lightBlobs(...toScreen(C, [hx, hy]), [640, 400, 220].map((r) => r * C.z), M.lampPool, [0.1, 0.13, 0.18].map((a) => a * fl), 51, 0.8) : "";
  return { back: layer(C, 0.85, back) + layer(C, 1, floor), mid: layer(C, 1, mid + (o.extra ?? "")), front: layer(C, 1.25, o.front ?? ""), light, A };
}

// ---- 3. house outside at night (Bloody Mary, Aufhocker, Changeling doorstep): sky, moon, hills, the house with a lit window and the door, fence, path, grass
// o: { window 0..1 (the lit window), door 0..1, moon true, t }
function houseOutside(LK, C, o = {}) {
  const M = LK.M, t = o.t ?? 0, lit = o.window ?? 0.8, door = clamp(o.door ?? 0), groundY = 1320;
  const A = { ground: groundY, door: [620, 1300], window: [360, 1010], path: [[620, 1310], [540, 1920]], gate: [540, 1700] };
  let sky = `<rect x="-300" y="-300" width="1680" height="1700" fill="${M.sky}"/>` + flat([[-300, 700], [1380, 640], [1380, 1400], [-300, 1400]], M.skyLow, M.skyT, 61, { ink: 0, pa: 0.2 });
  if (o.moon !== false) sky += `<circle cx="820" cy="360" r="70" fill="${M.moonDisc}"/>`;
  sky += flat([[-300, 1080], [200, 960], [600, 1040], [1000, 930], [1380, 1010], [1380, 1400], [-300, 1400]], M.hill, M.farTrees, 62, { per: 40 });
  let mid = flat([[170, 1320], [170, 900], [540, 640], [910, 900], [910, 1320]], M.houseWall, M.houseWallT, 63, { dabs: 40 });
  mid += flat([[120, 920], [540, 600], [960, 920], [940, 950], [540, 650], [140, 950]], M.roof, M.roofT, 64);
  const [wx, wy] = A.window; mid += flat([[wx - 80, wy - 90], [wx + 80, wy - 90], [wx + 80, wy + 90], [wx - 80, wy + 90]], mix(M.windowT, M.flame, lit * 0.85), M.windowT, 65, { wob: 0 });
  mid += `<path d="M${wx},${wy - 90}V${wy + 90}M${wx - 80},${wy}H${wx + 80}" stroke="${M.wood}" stroke-width="10"/>`;
  const [dx] = A.door; mid += flat([[dx - 80, groundY], [dx - 80, groundY - 300], [dx + 80, groundY - 300], [dx + 80, groundY]], M.under, M.under, 66, { wob: 0, ink: 0 }) + flat([[dx - 80 + door * 140, groundY], [dx - 80 + door * 140, groundY - 300], [dx + 80, groundY - 300], [dx + 80, groundY]], M.door, M.doorT, 67, { wob: 0 });
  mid += flat([[-300, groundY], [1380, groundY], [1380, 2300], [-300, 2300]], M.grass, M.grassT, 68, { ink: 0, dabs: 60, dl: 40, dw: 4 }) + flat([[dx - 70, groundY], [dx + 70, groundY], [760, 2300], [320, 2300]], M.path, M.pathT, 69, { dabs: 30 });
  let front = "";
  for (let i = 0; i < 9; i++) { const x = -60 + i * 140; if (x > 380 && x < 700) continue; front += flat([[x, 1560], [x + 30, 1540], [x + 60, 1560], [x + 60, 1800], [x, 1800]], M.fence, mix(M.fence, "#000000", 0.25), 70 + i, { wob: 2 }); }
  front += `<path d="M-100,1610H380M700,1610H1180" stroke="${M.fence}" stroke-width="18"/>` + blades(-100, 1180, 1830, 90, 70, 77, [M.grass, M.grassT, M.leaf], 0.2 + 0.05 * Math.sin(t));
  const light = lit > 0.02 ? lightBlobs(...toScreen(C, [wx, wy]), [260, 150].map((r) => r * C.z), M.lampPool, [0.1 * lit, 0.16 * lit], 81, 1) : "";
  return { back: layer(C, 0.5, sky), mid: layer(C, 1, mid + (o.extra ?? "")), front: layer(C, 1.25, front + (o.front ?? "")), light, A };
}

// ---- 4. woods at night (Erlking, Hidebehind, Kelpie bank): trunks in three depths, fog, a path, undergrowth; o: { fog 0..1, moon true, t }
function woods(LK, C, o = {}) {
  const M = LK.M, t = o.t ?? 0, fog = o.fog ?? 0.5, groundY = 1360, A = { ground: groundY, path: [[540, 1300], [540, 1920]], clearing: [540, 1340], behindTree: [780, 1300] };
  let back = `<rect x="-300" y="-300" width="1680" height="1800" fill="${M.sky}"/>` + (o.moon !== false ? `<circle cx="300" cy="300" r="60" fill="${M.moonDisc}"/>` : "");
  for (let i = 0; i < 10; i++) { const x = -150 + i * 150 + hash(i) * 60, w = 40 + hash(i + 3) * 30; back += flat([[x, -300], [x + w, -300], [x + w + 10, groundY], [x - 10, groundY]], M.farTrees, M.hill, 90 + i, { ink: 0 }); }
  let mid = flat([[-300, groundY - 20], [1380, groundY - 40], [1380, 2300], [-300, 2300]], M.grass, M.grassT, 101, { ink: 0, dabs: 50 }) + flat([[500, groundY - 30], [580, groundY - 30], [820, 2300], [260, 2300]], M.path, M.pathT, 102, { dabs: 20 });
  for (const [x, w, s] of [[120, 90, 111], [780, 110, 112], [980, 80, 113]]) mid += flat([[x, -300], [x + w, -300], [x + w + 25, groundY + 10], [x - 25, groundY + 10]], M.tree, M.treeT, s, { dabs: 25, dl: 60, dw: 4 });
  mid += lightBlobs(540, groundY - 60, [700, 420], M.cloud, [0.25 * fog, 0.2 * fog], 121, 0.25);
  let front = flat([[-200, -300], [20, -300], [60, 2300], [-200, 2300]], M.treeT, M.tree, 131) + flat([[1020, -300], [1280, -300], [1280, 2300], [1000, 2300]], M.treeT, M.tree, 132);
  front += blades(-100, 1180, 1900, 160, 60, 133, [M.leaf, M.leafT, M.grassT], 0.1 * Math.sin(t * 0.8));
  return { back: layer(C, 0.45, back), mid: layer(C, 1, mid + (o.extra ?? "")), front: layer(C, 1.3, front + (o.front ?? "")), light: "", A };
}

// ---- 5. village at night (Perchta, Krampus, Pied Piper): houses at three depths along a lane, a few lit windows, hills; o: { lit 0..1, t }
function village(LK, C, o = {}) {
  const M = LK.M, lit = o.lit ?? 0.7, groundY = 1300, A = { lane: [[540, 1300], [540, 1920]], square: [540, 1450] };
  let back = `<rect x="-300" y="-300" width="1680" height="1800" fill="${M.sky}"/>` + flat([[-300, 1000], [300, 880], [800, 960], [1380, 860], [1380, 1400], [-300, 1400]], M.hill, M.farTrees, 141, { per: 40, ink: 0 });
  const house = (x, y, w, h, s, depth) => {
    const roof = [[x - w * 0.6, y - h], [x, y - h - w * 0.55], [x + w * 0.6, y - h]], c = depth > 1 ? M.houseWall : mix(M.houseWall, M.hill, 0.35);
    let o2 = flat([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], c, M.houseWallT, s, { dabs: 12 }) + flat(roof, M.roof, M.roofT, s + 1);
    if (hash(s) < lit) o2 += flat([[x - w * 0.15, y - h * 0.65], [x + w * 0.15, y - h * 0.65], [x + w * 0.15, y - h * 0.35], [x - w * 0.15, y - h * 0.35]], M.flame, M.amberRim, s + 2, { wob: 0 });
    return o2;
  };
  let farH = ""; for (let i = 0; i < 5; i++) farH += house(60 + i * 240, groundY - 40, 150, 140, 150 + i * 3, 0.7);
  let mid = flat([[-300, groundY], [1380, groundY], [1380, 2300], [-300, 2300]], M.path, M.pathT, 171, { ink: 0, dabs: 60, dl: 60, dw: 4 });
  mid += house(160, groundY + 80, 320, 300, 181, 1) + house(930, groundY + 120, 340, 320, 185, 1);
  return { back: layer(C, 0.5, back) + layer(C, 0.8, farH), mid: layer(C, 1, mid + (o.extra ?? "")), front: layer(C, 1.25, o.front ?? ""), light: lightBlobs(...toScreen(C, [540, 1350]), [500].map((r) => r * C.z), M.moon, [0.08], 191, 0.4), A };
}

export const SETS = { nightBedroom, hutHearth, houseOutside, woods, village };
