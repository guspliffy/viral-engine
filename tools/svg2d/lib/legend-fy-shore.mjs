// The ladle: THE SHORE. S (Opus), 23 Dec 2026. GREY BOXES: contract is final, the pictures are not.
import * as FY from "./legend-fy-look.mjs"; import * as FP from "./legend-fy-plan.mjs";
const { M, E } = FY; const box = (x0, y0, x1, y1, f) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${f}"/>`, poly = (p, f) => `<path d="M${p.map((q) => q.join(" ")).join("L")}Z" fill="${f}"/>`, dot = (x, y, r, f = E.shoreLamp) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const V = {
  SHORE: () => ({ back: box(-60, -60, 1140, 720, M.sky2) + box(-60, 700, 1140, 1980, M.sea) + poly([[-60, 760], [600, 705], [520, 900], [430, 1300], [330, 1980], [-60, 1980]], M.sand) + [[-30, 380, 1120], [215, 470, 950], [360, 560, 850], [450, 618, 790], [505, 652, 755]].map(([x, y, b], i) => box(x - 6 + i, y, x + 6 - i, b, M.woodD) + dot(x + 60 - i * 10, y + 60 - i * 8, 40 - i * 8)).join("") + poly([[-60, 1010], [230, 1030], [190, 1130], [-60, 1150]], M.wood) + poly([[150, 960], [390, 975], [360, 1040], [170, 1040]], M.woodD), mid: poly([[330, 1120], [960, 1165], [1000, 1290], [380, 1300]], M.wood), front: `<g opacity=".8">${box(-60, 1440, 1140, 1980, M.seaL)}</g>`, light: "" }),
  LISTEN: () => ({ back: box(-60, -60, 1140, 700, M.sky) + box(-60, 690, 1140, 900, M.far) + box(-60, 880, 1140, 1980, M.sand) + [80, 190, 290, 380, 460].map((x, i) => dot(x, 690 + i * 5, 14 - i * 2)).join("") + poly([[560, 1010], [1010, 985], [960, 1190], [620, 1200]], M.wood) + box(846, 700, 856, 1050, M.woodD) + dot(850, 780, 48), mid: "", front: box(-60, 1330, 1140, 1980, M.deep), light: "" }),
  LAST: () => ({ back: box(-60, -60, 1140, 480, M.sky) + box(-60, 470, 1140, 505, M.sky2) + box(-60, 500, 1140, 1980, M.sea), mid: `<path d="M-60 1440C120 1440 200 1560 330 1610S640 1650 760 1700S1000 1760 1140 1760V1980H-60Z" fill="${M.wet}" stroke="${M.foam}" stroke-width="40"/>`, front: "", light: "" }),
};
export function shore(view, t = 0, o = {}) { const v = (V[view] ?? V.LAST)(t, o); return { ...v, cam: { back: "", field: "", mid: "", front: "" }, at: (k) => FP.VIEWS[view]?.[k] ?? { x: 540, y: 960 } }; }
export const boats = (i, t = 0, o = {}) => ({ back: box(-60, -60, 1140, 1980, M.wood), mid: "", front: "", light: "" });
export const closeSea = (t, { x = 840, y = 1440, u = 0 } = {}) => ({ back: "", front: "", sink: u * 500, tilt: u * 40 });
export const rimFrom = (view) => (view === "SHORE" ? { side: -1, col: E.rimLamp, a: 1 } : { side: 1, col: E.rimIce, a: 1 });
export const warmAt = () => 0;
