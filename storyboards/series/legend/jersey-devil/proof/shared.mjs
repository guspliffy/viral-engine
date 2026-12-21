// PROOF BOARD S0 (11 Dec 2026): the shared pieces of the Jersey Devil before any slice: jdRoom (sets/parts/jd-room.mjs) over the whole range of S0-S3, S6, S7, S9.
// 12 fps. Board contract: W, H, FPS, DUR, TIMELINE, draw(t) -> svg (no mirror: the sheets mirror). Every entry is a "shot" of its own for the gates (pops are judged inside an entry only).
//   ROOM entries (one frame each): every JD view / framing of the specs at each shot's t0 and t1 with the set states of timing.json `sets` (rows "room").
//   STATE entries (one frame each): hearth fire .25 -> .85, flare, embers, wet (steam over 0-23 s), ashBurst, soot, dust; door bar 0 / .25 / .5 + bounce + jump, shoe slip / swing / off, bow, gapLight;
//     flash 3 f, shutter 0 -> 1, slat; stool hearth / door (rows "state").
//   PEOPLE entries (runs at 12 fps): the two presets (girl-linen, mother-mobcap) in each view + action pair of SHOT-SPEC-P1's per-shot list (moving limbs only at girl k <= 130, Mother k <= 140; still poses above),
//     with S9 light (bodyLight from the fire to 59.33, floorPool under them), each action run into the action that follows it in the story; people in bed go between bedBack and cover (rows "people").
//   node storyboards/series/legend/jersey-devil/proof/shared.mjs [--sheet] [--lum] [--out <dir>]
//     --lum    the mean luminance (%) of every ROOM / STATE sample and of the middle frame of each PEOPLE run, min printed
//     --sheet  <dir>/shared-views.jpg (every view with its people at one t, MIRRORED like the board), shared-states.jpg (hearth, door, storm strips + JD-BED beside key-I1)
//   gates: node tools/svg2d/limbgate.mjs <this file>; node tools/svg2d/headcheck.mjs <this file> --fps 12
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { jdRoom, FRAMINGS } from "../../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import { resetIds } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { peopleFor, PEOPLE_RUNS } from "./shared-people.mjs";

export const W = 1080, H = 1920, FPS = 12, HEAD = "";
const TIM = JSON.parse(readFileSync(new URL("../timing.json", import.meta.url)));
const SETS = TIM.sets, EPS = 0.001;

// ---- shot -> view / framing (SHOT-SPEC-P1/P2/P3 "WHERE" lines and framing tables)
const SV = { "1": "JD-BED", "2A": "F-MPIL", "2B": "F-WIDE2", "3": "F-LOWBED", "4A": "F-LOWBED", "4B": "F-HEADS", "5": "JD-HEARTH", "6": "F-FLOOR", "7A": "F-MSIT", "7B": "F-TWO", "8A": "F-MCL2", "8B": "F-DOOR", "8C": "F-MCL2",
  "8D": "F-HEARTHTWO", "9A": "F-TWO", "9B": "F-MSIT", "10": "F-BEDDOOR", "11": "JD-HEARTH", "12": "JD-WINDOW", "13A": "JD-WINDOW", "13B": "F-GBED", "14": "JD-WINDOW", "15": "F-HEARTHTWO", "16": "F-REV", "17": "F-MDOOR", "18": "F-DOOR",
  "19": "JD-GAP", "20": "F-DOOR", "21A": "F-BUCKET", "21B": "F-GIRLDOOR", "22A": "F-BUCKET", "22B": "F-GIRLDOOR", "22C": "F-MDARK", "23A": "JD-HEARTH", "23B": "F-DOOR", "24A": "JD-HEARTH", "24B": "F-CLX", "25A": "F-CLX", "25B": "F-CLXC",
  "26": "F-CRY", "27A": "F-CLX", "27B": "F-27", "28A": "F-CLX", "28B": "F-LAPW", "29": "F-LAP" };
const OVER14 = { pitch: 12 };   // shot 14: JD-WINDOW with { pitch: view pitch - 5 }
const ROOM_E = [];   // { id, view, bt, n, over?, p? }
for (const s of TIM.shots) {
  const fr = s.framings ?? [["", s.t0, s.t1]];
  for (const [L, a, b] of fr) {
    const key = `${s.shot}${L}`, v = SV[key]; if (!v) throw new Error(`shared: no view for shot ${key}`);
    const over = s.shot === 14 ? OVER14 : undefined, p1 = s.shot === 1 ? 1 : 1;
    ROOM_E.push({ id: `${key}-t0`, view: v, bt: a, n: s.shot, over, p: 0 }, { id: `${key}-t1`, view: v, bt: +(b - EPS).toFixed(4), n: s.shot, over, p: p1 });
  }
}
// the 11 base views once each (the ones no shot names directly), at the first shot that uses them as a base
const BASE_E = [["JD-MOTHER", 3.0, 2], ["JD-BUNDLE", 7.0, 3], ["JD-FLOOR", 12.5, 6], ["JD-DOOR", 22.0, 8], ["JD-DOOR-REV", 47.0, 16], ["JD-LAP", 78.0, 29]].map(([v, bt, n]) => ({ id: `${v}-base`, view: v, bt, n, p: 0 }));

// ---- state strips (JD view, board t, shot n): every set state of timing.json `sets`
const ST = (id, view, bt, n, over) => ({ id, view, bt, n, over, p: 0 });
const STATE_E = [
  // hearth
  ...[[0.5, "fire .45"], [10.95, "fire sparks"], [11.3, "embers sparks out"], [11.8, "embers soot .7"], [24.9, "fire .25->.85"], [25.2, "fire .6"], [25.8, "fire .85"], [34.3, "fire soot .5"], [35.15, "flare"], [35.4, "flare"], [35.9, "embers .3"],
    [43.4, "embers .3->.2"], [57.0, "embers .2"], [59.4, "wet column"], [60.5, "wet column"], [62.0, "wet wisps"], [63.5, "wet soot 1"], [65.65, "ashBurst"], [66.0, "wet"], [70.0, "wet wisps"], [81.0, "wet end"]]
    .map(([t, nm]) => ST(`hearth ${nm} ${t}`, "JD-HEARTH", t, t < 11.65 ? 5 : t < 36.7 ? 11 : 22)),
  ST("dust 31.5 (F-BEDDOOR)", "F-BEDDOOR", 31.6, 10), ST("dust 69.2", "JD-HEARTH", 69.3, 25), ST("hearth in JD-BED fire edge", "JD-BED", 1.0, 1), ST("hearth in JD-ROOM F-CLX", "F-CLX", 25.0, 24), ST("hearth F-BUCKET", "F-BUCKET", 60.0, 21),
  // door
  ...[[21.0, "shoe off"], [22.7, "shoe hung"], [50.5, "bar 0"], [51.2, "bar .25"], [51.35, "bar .5"], [53.0, "bar .5 held"], [51.6, "slip ramp"], [51.8, "slip 1"], [54.5, "bow"], [54.77, "bow .06"], [55.3, "bar .5 -> 0"], [55.45, "bounce"], [55.65, "jump"],
    [55.8, "swing"], [56.1, "swing"], [56.6, "shoe held"], [65.2, "shoe off (ripped)"]].map(([t, nm]) => ST(`door ${nm} ${t}`, "F-DOOR", t, t < 30 ? 8 : t < 56 ? 18 : 22)),
  ST("gapLight 53.4", "JD-GAP", 53.4, 19), ST("gapLight 54.0", "JD-GAP", 54.0, 19), ST("gapLight 54.9", "JD-GAP", 54.89, 19), ST("door in JD-ROOM F-BEDDOOR (shoe glint)", "F-BEDDOOR", 32.0, 10), ST("door F-GIRLDOOR", "F-GIRLDOOR", 57.0, 21),
  // storm
  ...[[36.70, "flash pre"], [36.73, "flash f1 .5"], [36.7633, "flash f2 1"], [36.7967, "flash f3 .5"], [36.83, "flash off"], [15.0, "flash .4 f1"], [15.033, "flash .4 f2"]].map(([t, nm]) => ST(`storm ${nm} ${t}`, "JD-WINDOW", t, t < 30 ? 7 : 12)),
  ...[[41.3, "shutter open"], [41.5, "shutter .2"], [41.55, "shutter .55"], [41.58, "shutter .85"], [41.62, "shut"], [41.95, "slat .35"], [43.0, "slat"], [59.4, "slat .35"], [60.2, "slat .4"]].map(([t, nm]) => ST(`storm ${nm} ${t}`, "JD-WINDOW", t, 14)),
  ST("slat bands on floor JD-LAP", "JD-LAP", 78.0, 29), ST("slat bands F-CLX", "F-CLX", 72.0, 26), ST("stool hearth JD-ROOM", "F-HEARTHTWO", 21.1, 8), ST("stool door JD-ROOM", "F-HEARTHTWO", 21.3, 8), ST("stool door F-DOOR", "F-DOOR", 22.5, 8),
];

// ---- people runs (shared-people.mjs): { id, view, t0, dur, n, over?, run(R, u, t) -> { floor, inBed, onFloor, light } }
const RUN_E = PEOPLE_RUNS.map((r) => ({ ...r, kind: "run" }));

const ENTRIES = [...ROOM_E.map((e) => ({ ...e, kind: "room" })), ...BASE_E.map((e) => ({ ...e, kind: "room" })), ...STATE_E.map((e) => ({ ...e, kind: "state" })), ...RUN_E];
export const TIMELINE = []; let at = 0;
for (const e of ENTRIES) { e.dur = e.kind === "run" ? Math.round(e.dur * FPS) / FPS : 1 / FPS; e.at = at; TIMELINE.push({ id: e.id, at: +at.toFixed(4), end: +(at + e.dur).toFixed(4) }); at += e.dur; }
export const DUR = +at.toFixed(4);
export const ENTRY = ENTRIES;

export function frameOf(e, u = 0) {
  resetIds();
  if (e.kind !== "run") {
    const R = jdRoom(e.view, e.bt, { sets: SETS, seed: e.n, over: e.over, p: e.p ?? 0 });
    return R.back + R.floor + R.mid + R.bedBack + R.cover + R.over + R.front + R.tail;
  }
  const t = e.t0 + u, R = jdRoom(e.view, t, { sets: SETS, seed: e.n, over: e.over, p: e.p ? e.p(u, t) : 0 }), pf = peopleFor(e, R, u, t);
  return R.back + R.floor + (pf.floor ?? "") + R.mid + (pf.back ?? "") + R.bedBack + (pf.inBed ?? "") + R.cover + (pf.onFloor ?? "") + R.over + R.front + (pf.light ?? "") + R.tail;
}
export function draw(t) {
  const e = ENTRIES.find((x) => t < x.at + x.dur - 1e-9) ?? ENTRIES.at(-1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${frameOf(e, Math.min(e.dur, Math.max(0, t - e.at)))}</svg>`;
}

// ------------------------------------------------------------------ the sheets / luminance (only when run as a script)
if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const argv = process.argv, ai = argv.indexOf("--out"), OUT = ai > 0 ? argv[ai + 1] : "/mnt/project-files/videos/folklore-legend/jersey-devil/sheets";
  const REF = new URL("../design/ref/", import.meta.url).pathname;
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), br = await chromium.launch();
  const TW = 216, TH = 384, pg = await br.newPage({ viewport: { width: TW, height: TH } });
  const MIR = (b) => `<g transform="matrix(-1 0 0 1 1080 0)">${b}</g>`;
  const shot = async (body, mirrored = true) => {
    await pg.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 1080 1920">${mirrored ? MIR(body) : body}</svg></body>`);
    const png = (await pg.screenshot()).toString("base64");
    const lum = await pg.evaluate(async (b64) => { const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let a = 0; for (let k = 0; k < d.length; k += 4) a += 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]; return +(a / (d.length / 4) / 2.55).toFixed(1); }, png);
    return { b64: png, lum };
  };
  const grid = async (list, cols, tw, file) => {
    const th = Math.round(tw * 16 / 9), lab = 13, rows = Math.ceil(list.length / cols), Wd = cols * (tw + 3) + 3, Ht = rows * (th + lab + 3) + 3;
    const p = await br.newPage({ viewport: { width: Wd, height: Ht } });
    const cells = list.map((e, k) => { const x = 3 + (k % cols) * (tw + 3), y = 3 + Math.floor(k / cols) * (th + lab + 3); return `<img src="data:image/${e.t ?? "png"};base64,${e.b64}" style="position:absolute;left:${x}px;top:${y}px;width:${tw}px;height:${th}px"><div style="position:absolute;left:${x}px;top:${y + th}px;width:${tw}px;height:${lab}px;font:8px/${lab}px sans-serif;color:#ddd;overflow:hidden;white-space:nowrap">${e.label}</div>`; }).join("");
    await p.setContent(`<body style="margin:0;background:#222"><div style="position:relative;width:${Wd}px;height:${Ht}px">${cells}</div></body>`);
    mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: file, type: "jpeg", quality: 86 }); await p.close(); console.log(file, Wd, "x", Ht);
  };
  const lums = [];
  const one = async (e, u = 0, lab) => { const s = await shot(frameOf(e, u)); lums.push([e.id, s.lum, e.kind]); return { ...s, label: `${lab ?? e.id} ${s.lum}%` }; };
  const E = (id) => ENTRIES.find((e) => e.id === id) ?? (() => { throw new Error("no entry " + id); })();
  if (argv.includes("--lum")) {
    for (const e of ENTRIES) await one(e, e.kind === "run" ? e.dur / 2 : 0);
    const rows = lums.map(([id, l, k]) => `${l.toFixed(1).padStart(5)}  ${k.padEnd(5)} ${id}`);
    console.log(rows.join("\n")); const m = lums.reduce((a, b) => (b[1] < a[1] ? b : a));
    const s15 = lums.filter(([id]) => /^[1-5][AB]?-t[01]$/.test(id)).map((x) => x[1]);
    console.log("MIN mean luminance", m[1], "at", m[0], "| shots 1-5 samples", Math.min(...s15), "-", Math.max(...s15), "| n", lums.length);
  }
  if (argv.includes("--sheet")) {
    // shared-views: every view with its people at one t
    const view = [];
    const names = ["1-t0", "2A-t0", "2B-t0", "3-t0", "4B-t0", "5-t0", "6-t0", "7A-t0", "7B-t0", "8A-t0", "8B-t0", "8D-t0", "10-t0", "12-t0", "13B-t0", "14-t0", "15-t0", "16-t0", "17-t0", "18-t0", "19-t0", "21A-t0", "21B-t0", "22C-t0", "24B-t0", "25B-t0", "27B-t0", "28B-t0", "29-t0"];
    for (const nm of names) { const e = ROOM_E.find((x) => x.id === nm); const run = RUN_E.find((r) => r.shotKey === nm.replace("-t0", "")); view.push(run ? await one({ ...run, kind: "run" }, run.dur * 0.4, `${nm} ${run.view}`) : await one({ ...e, kind: "room" }, 0, `${nm} ${e.view}`)); }
    await grid(view, 10, 108, `${OUT}/shared-views.jpg`);
    const row = async (ids) => { const o = []; for (const id of ids) o.push(await one(E(id), 0)); return o; };
    const hearth = ENTRIES.filter((e) => e.id.startsWith("hearth ")).slice(0, 21), door = ENTRIES.filter((e) => e.id.startsWith("door ") || e.id.startsWith("gapLight")), storm = ENTRIES.filter((e) => e.id.startsWith("storm ") || e.id.startsWith("stool"));
    const cells = []; for (const e of [...hearth, ...door, ...storm]) cells.push(await one(e, 0, e.id.replace(/^(hearth|door|storm) /, "$1 ")));
    const key = (f) => ({ b64: readFileSync(REF + f).toString("base64"), t: "jpeg", label: f });
    const bed = await one(E("1-t0"), 0, "JD-BED t0"), bed1 = await one(E("1-t1"), 0, "JD-BED t1");
    await grid([key("key-I1.small.jpg"), bed, bed1, ...cells], 11, 100, `${OUT}/shared-states.jpg`);
    void row;
  }
  await br.close();
}
