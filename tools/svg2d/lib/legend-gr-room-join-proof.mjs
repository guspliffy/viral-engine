// Proof & board for Job J (joining the living room, TASK-ROOM-2.md).
// Draws nothing on import. Run with `--render` to build the 6-panel sheet & print KB per view.
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 3;
export const TIMELINE = [
  { id: "A", at: 0, end: 1 },
  { id: "B", at: 1, end: 2 },
  { id: "C", at: 2, end: 3 },
];

export function draw(t) {
  GR.resetIds();
  if (t < 1) GR.mood("tv");
  else if (t < 2) GR.mood("morning");
  else GR.mood("dinner");
  const R = RM.room("whole", { t });
  return GR.defs() + R.back + R.mid + R.front + R.light + GR.grade() + GR.vignette();
}

export function renderSvg(view, moodName, o = {}) {
  GR.resetIds();
  GR.mood(moodName);
  const R = RM.room(view, o);
  const [vx, vy, vw, vh] = R.viewBox;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw}" height="${vh}">`
    + GR.defs() + R.back + R.mid + R.front + R.light + GR.grade()
    + `</svg>`;
}

const isCli = typeof process !== "undefined" && process.argv.includes("--render");
if (isCli) {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { chromium } = await import("playwright");

  const outDir = path.resolve("out/legend-gr/room-join");
  fs.mkdirSync(outDir, { recursive: true });

  // Print size in KB of one picture in every view
  console.log("VIEW SIZES (KB, tv mood):");
  for (const v of RM.VIEWS) {
    const svg = renderSvg(v, "tv", { t: 0.35, freeze: true });
    console.log(`  ${v.padEnd(13)} ${(Buffer.byteLength(svg, "utf8") / 1024).toFixed(1)} KB`);
  }

  const shots = [
    { name: "tv",      label: "ours: tv",            svg: renderSvg("s3", "tv",      { t: 0.35, freeze: true }) },
    { name: "morning", label: "morning",             svg: renderSvg("s3", "morning", { t: 0.35, freeze: true }) },
    { name: "dinner",  label: "dinner",              svg: renderSvg("s3", "dinner",  { t: 0.35, freeze: true }) },
    { name: "tip14",   label: "tv tipped 14 deg",    svg: renderSvg("s3", "tv",      { t: 0.35, freeze: true, tip: 14 }) },
    { name: "tvoff",   label: "tv set off",          svg: renderSvg("s3", "tv",      { t: 0.35, freeze: true, tv: "off" }) },
  ];

  const refPath = path.resolve("storyboards/series/legend/green-ribbon/design/ref/s3-room.jpg");
  const refB64 = fs.readFileSync(refPath).toString("base64");

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 });
    const rendered = {};
    for (const sh of shots) {
      await page.setContent(`<!doctype html><style>html,body{margin:0;padding:0;background:#000;overflow:hidden}svg{display:block;width:1536px;height:1024px}</style>${sh.svg}`);
      const outJpg = path.join(outDir, `room-j2-${sh.name}.jpg`);
      await page.screenshot({ path: outJpg, type: "jpeg", quality: 92 });
      rendered[sh.name] = fs.readFileSync(outJpg).toString("base64");
    }

    // Compose ONE sheet:
    // Rows 1-3: painting | tv, morning | dinner, tipped 14 deg | set off
    // Rows 4-7: enlarged crops beside painting: wallpaper (0,0,250,330), carpet light (640,700,660,320),
    //           chair seat (540,640,200,240), wedding photo (16,260,226,266)
    // Row 8:    lower right corner of tipped 14 deg (1080,580,456,444) | tight corner (1216,664,320,360)
    const CW = 768, CH = 512, LB = 26, ECH = 384;
    const fullCell = (label, b64) =>
      `<div class="cell" style="height:${CH + LB}px"><div class="lbl">${label}</div><img class="full" src="data:image/jpeg;base64,${b64}"/></div>`;
    const cropCell = (label, b64, x, y, w, h) => {
      const sc = Math.min(CW / w, ECH / h);
      const dw = Math.round(w * sc), dh = Math.round(h * sc);
      const iw = Math.round(1536 * sc), ih = Math.round(1024 * sc);
      const ox = Math.round(-x * sc), oy = Math.round(-y * sc);
      return `<div class="cell" style="height:${ECH + LB}px"><div class="lbl">${label}</div>`
        + `<div class="cwrap" style="height:${ECH}px"><div class="cbox" style="width:${dw}px;height:${dh}px">`
        + `<img src="data:image/jpeg;base64,${b64}" style="left:${ox}px;top:${oy}px;width:${iw}px;height:${ih}px"/></div></div></div>`;
    };

    const parts = [
      fullCell("painting: s3-room.jpg", refB64),
      fullCell("ours: tv", rendered.tv),
      fullCell("morning", rendered.morning),
      fullCell("dinner", rendered.dinner),
      fullCell("tv tipped 14 deg", rendered.tip14),
      fullCell("tv set off", rendered.tvoff),
      cropCell("painting: wallpaper 0,0,250,330", refB64, 0, 0, 250, 330),
      cropCell("ours: wallpaper 0,0,250,330", rendered.tv, 0, 0, 250, 330),
      cropCell("painting: carpet light 640,700,660,320", refB64, 640, 700, 660, 320),
      cropCell("ours: carpet light 640,700,660,320", rendered.tv, 640, 700, 660, 320),
      cropCell("painting: chair seat 540,640,200,240", refB64, 540, 640, 200, 240),
      cropCell("ours: chair seat 540,640,200,240", rendered.tv, 540, 640, 200, 240),
      cropCell("painting: wedding photo 16,260,226,266", refB64, 16, 260, 226, 266),
      cropCell("ours: wedding photo 16,260,226,266", rendered.tv, 16, 260, 226, 266),
      cropCell("tipped 14 deg: lower right 1080,580,456,444", rendered.tip14, 1080, 580, 456, 444),
      cropCell("tipped 14 deg: lower right tight 1216,664,320,360", rendered.tip14, 1216, 664, 320, 360),
    ];

    const sheetW = CW * 2;
    const sheetH = (CH + LB) * 3 + (ECH + LB) * 5;
    await page.setViewportSize({ width: sheetW, height: sheetH });
    const html = `<!doctype html><style>
      html,body{margin:0;padding:0;background:#111;font:700 15px system-ui,sans-serif;color:#eee}
      .grid{display:grid;grid-template-columns:${CW}px ${CW}px;width:${sheetW}px}
      .cell{position:relative;width:${CW}px;background:#0a0a0c;box-sizing:border-box;border:1px solid #2a2a30;overflow:hidden}
      .lbl{height:${LB}px;line-height:${LB}px;padding:0 10px;background:#18181f;font-size:14px}
      img.full{display:block;width:${CW}px;height:${CH}px;object-fit:fill}
      .cwrap{width:${CW}px;display:flex;align-items:center;justify-content:center;background:#070709}
      .cbox{position:relative;overflow:hidden}
      .cbox img{position:absolute;display:block;max-width:none}
    </style><div class="grid">${parts.join("")}</div>`;
    await page.setContent(html);
    const sheetPath = path.join(outDir, "room-j2-sheet.jpg");
    await page.screenshot({ path: sheetPath, type: "jpeg", quality: 90 });
    console.log("SHEET:", sheetPath);
  } finally {
    await browser.close();
  }
}
