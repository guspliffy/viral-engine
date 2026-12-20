// The Drop Bear — 4 Painterly Australian 1980s Christmas Night Sets (1080x1920, svg2d)
import { lightBlobs, wob, patches, dabs, blades, ink, grain, hash } from "./folklore/look.mjs";

const W = 1080, H = 1920;
const DB_INK = "#15111c";
const q = (v) => Math.round(v * 10) / 10;

// Shared painterly helpers
function nightSky(id, moonX, moonY, moonR, seed = 1) {
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="#1b1740"/><stop offset="48%" stop-color="#232458"/><stop offset="100%" stop-color="#2b3270"/>` +
    `</linearGradient></defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#${id})"/>`;
  // Subtle seeded stars
  for (let i = 0; i < 42; i++) {
    const sx = hash(seed * 7 + i * 3.1) * W;
    const sy = hash(seed * 11 + i * 5.7) * 760;
    const sr = 1.2 + hash(seed + i * 2.3) * 2.1;
    s += `<circle cx="${q(sx)}" cy="${q(sy)}" r="${q(sr)}" fill="#efe8c4" opacity="${q(0.35 + 0.5 * hash(i * 9.3))}"/>`;
  }
  // Luminous cream moon + soft screen halo
  s += lightBlobs(moonX, moonY, [moonR * 2.3, moonR * 1.65, moonR * 1.25], "#c8d0f0", [0.10, 0.16, 0.22], seed + 3);
  s += `<circle cx="${q(moonX)}" cy="${q(moonY)}" r="${q(moonR)}" fill="#efe8c4"/>`;
  // Subtle painted moon craters
  s += `<circle cx="${q(moonX - moonR * 0.28)}" cy="${q(moonY - moonR * 0.18)}" r="${q(moonR * 0.18)}" fill="#dcd2a4" opacity="0.55"/>`;
  s += `<circle cx="${q(moonX + moonR * 0.24)}" cy="${q(moonY + moonR * 0.22)}" r="${q(moonR * 0.14)}" fill="#dcd2a4" opacity="0.45"/>`;
  return s;
}

function gumLeafCluster(x, y, count = 7, scale = 1, seed = 1, col = "#8ca47c", shade = "#556b4d") {
  let s = "";
  for (let i = 0; i < count; i++) {
    const ang = -155 + (i / Math.max(1, count - 1)) * 130 + (hash(seed + i * 5) - 0.5) * 18;
    const len = (72 + hash(seed + i * 7) * 44) * scale;
    const rad = ang * Math.PI / 180;
    const tx = x + Math.cos(rad) * len;
    const ty = y + Math.sin(rad) * len;
    const nx = -Math.sin(rad) * 14 * scale;
    const ny = Math.cos(rad) * 14 * scale;
    const c = i % 2 === 0 ? col : shade;
    s += `<path d="M${q(x)},${q(y)} Q${q((x + tx) / 2 + nx)},${q((y + ty) / 2 + ny)} ${q(tx)},${q(ty)} ` +
      `Q${q((x + tx) / 2 - nx * 0.55)},${q((y + ty) / 2 - ny * 0.55)} ${q(x)},${q(y)} Z" ` +
      `fill="${c}" stroke="${DB_INK}" stroke-width="${q(1.6 * scale)}" stroke-linejoin="round"/>`;
  }
  return s;
}

function tinselGarland(x0, y0, x1, y1, sag = 26, seed = 1) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2 + sag;
  let s = `<path d="M${q(x0)},${q(y0)} Q${q(cx)},${q(cy)} ${q(x1)},${q(y1)}" fill="none" stroke="#9aa8c4" stroke-width="11" stroke-linecap="round"/>`;
  s += `<path d="M${q(x0)},${q(y0)} Q${q(cx)},${q(cy)} ${q(x1)},${q(y1)}" fill="none" stroke="#dce6f4" stroke-width="6" stroke-dasharray="6 9" stroke-linecap="round"/>`;
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const px = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u ** 2 * x1;
    const py = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u ** 2 * y1;
    const sp = 5 + hash(seed + i * 3.7) * 6;
    s += `<path d="M${q(px)},${q(py - sp)} L${q(px)},${q(py + sp)} M${q(px - sp)},${q(py)} L${q(px + sp)},${q(py)}" stroke="#f4f8ff" stroke-width="2" opacity="0.85"/>`;
  }
  return s;
}

function bottlebrush(x, y, scale = 1, seed = 1) {
  let s = "";
  const stems = [[-45, -110], [0, -145], [52, -98]];
  stems.forEach(([dx, dy], i) => {
    const sx = x + dx * scale, sy = y + dy * scale;
    s += `<path d="M${q(x)},${q(y)} Q${q(x + dx * 0.4 * scale)},${q(y + dy * 0.6 * scale)} ${q(sx)},${q(sy)}" fill="none" stroke="#3c4f38" stroke-width="${q(6 * scale)}" stroke-linecap="round"/>`;
    // Spiky red cylinder brush flower
    s += `<ellipse cx="${q(sx)}" cy="${q(sy)}" rx="${q(17 * scale)}" ry="${q(40 * scale)}" transform="rotate(${q(dx * 0.35)} ${q(sx)} ${q(sy)})" fill="#b82e38" stroke="${DB_INK}" stroke-width="2"/>`;
    for (let j = -22; j <= 22; j += 9) {
      s += `<line x1="${q(sx - 24 * scale)}" y1="${q(sy + j * scale)}" x2="${q(sx + 24 * scale)}" y2="${q(sy + j * scale)}" stroke="#df4d52" stroke-width="${q(2.2 * scale)}" opacity="0.8"/>`;
    }
  });
  s += gumLeafCluster(x, y - 10 * scale, 6, scale * 0.72, seed + 9, "#4f6b46", "#354a30");
  return s;
}

function gumBarkPatches(x, y, w, h, seed = 1) {
  return patches([x, y, x + w, y + h], ["#b89a9a", "#d6ccc2", "#c8bfb2"], seed, 5, 0.48) +
    dabs([x, y, x + w, y + h], 14, seed + 3, ["#a28a8a", "#cfc6ba"], 38, 7, 0.35);
}

// ---------------------------------------------------------------- SET 1: Veranda Hammock (Key I1 Frame 0)
export function setVerandaHammock(t = 0) {
  let back = nightSky("dbSky1", 360, 210, 155, 11);

  // Distant eucalyptus silhouettes
  back += `<path d="M0,1040 Q120,840 280,920 Q420,760 560,890 Q720,780 900,880 L1080,820 L1080,1260 L0,1260 Z" fill="#1d2144"/>`;
  back += `<path d="M0,1090 Q180,990 380,1050 Q640,940 860,1040 L1080,980 L1080,1360 L0,1360 Z" fill="#23284f"/>`;

  // House weatherboard wall (left-to-center veranda)
  back += `<path d="M0,380 L590,520 L590,1360 L0,1480 Z" fill="#5b5466" stroke="${DB_INK}" stroke-width="3"/>`;
  back += patches([0, 400, 580, 1340], ["#4c4658", "#6d6478", "#544e60"], 21, 5, 0.45);
  // Horizontal cream weatherboard siding lines
  for (let wy = 560; wy < 1300; wy += 48) {
    back += `<line x1="0" y1="${wy}" x2="585" y2="${wy + 18}" stroke="#383244" stroke-width="2.5" opacity="0.65"/>`;
  }

  // Warm golden lit window with silhouetted Christmas tree & star
  back += `<rect x="115" y="650" width="215" height="275" rx="4" fill="#e8a948" stroke="${DB_INK}" stroke-width="4"/>`;
  back += lightBlobs(222, 785, [280, 195, 130], "#ffd26e", [0.16, 0.24, 0.34], 31);
  // Tree silhouette inside window
  back += `<path d="M222,695 L165,865 L279,865 Z" fill="#2a352e"/>`;
  back += `<path d="M222,680 L226,692 L238,692 L228,699 L232,711 L222,704 L212,711 L216,699 L206,692 L218,692 Z" fill="#fff2a8"/>`;
  // Window mullions & curtains
  back += `<line x1="222" y1="650" x2="222" y2="925" stroke="#3a2a24" stroke-width="7"/>`;
  back += `<line x1="115" y1="788" x2="330" y2="788" stroke="#3a2a24" stroke-width="7"/>`;
  back += `<path d="M115,650 L165,650 Q145,760 115,820 Z M330,650 L280,650 Q300,760 330,820 Z" fill="#7a4c42" opacity="0.82"/>`;

  // Diamond-grille wooden screen door spilling amber floor light
  back += `<rect x="385" y="610" width="165" height="585" fill="#d99642" stroke="${DB_INK}" stroke-width="4"/>`;
  back += lightBlobs(468, 920, [260, 165], "#ffbf66", [0.14, 0.20], 39);
  for (let gy = 635; gy < 1180; gy += 55) {
    back += `<path d="M392,${gy} L542,${gy + 55} M542,${gy} L392,${gy + 55}" stroke="#3e2c26" stroke-width="2.6" opacity="0.72"/>`;
  }
  back += `<rect x="385" y="610" width="165" height="585" fill="none" stroke="#4a3424" stroke-width="10"/>`;

  // Corrugated tin veranda roof with rust patches
  back += `<path d="M0,255 L745,485 L685,555 L0,435 Z" fill="#76747e" stroke="${DB_INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
  back += patches([0, 260, 720, 540], ["#9a5a3a", "#605e6a", "#8e8c96"], 15, 6, 0.42);
  for (let rx = 30; rx < 690; rx += 38) {
    back += `<line x1="${rx}" y1="${q(265 + rx * 0.30)}" x2="${q(rx - 20)}" y2="${q(442 + rx * 0.16)}" stroke="#42404c" stroke-width="2.5" opacity="0.6"/>`;
  }

  // Veranda timber floorboards & warm amber spill
  back += `<path d="M0,1215 L645,1195 L1080,1410 L1080,1920 L0,1920 Z" fill="#4f3e4e" stroke="${DB_INK}" stroke-width="3"/>`;
  for (let fy = 1280; fy < 1920; fy += 72) {
    back += `<line x1="0" y1="${fy}" x2="1080" y2="${fy + 115}" stroke="#2f2232" stroke-width="3" opacity="0.7"/>`;
  }
  back += lightBlobs(465, 1340, [360, 210], "#f0b458", [0.16, 0.22], 47, 0.38);

  // Veranda rail + posts + silver Christmas tinsel garland
  back += `<rect x="46" y="510" width="38" height="860" fill="#5e4b48" stroke="${DB_INK}" stroke-width="3"/>`;
  back += `<rect x="556" y="520" width="36" height="720" fill="#5e4b48" stroke="${DB_INK}" stroke-width="3"/>`;
  back += `<rect x="0" y="1015" width="585" height="28" fill="#6b5652" stroke="${DB_INK}" stroke-width="3"/>`;
  back += tinselGarland(46, 1028, 315, 1028, 32, 51);
  back += tinselGarland(315, 1028, 572, 1028, 36, 59);

  // Massive smooth white-barked gum tree (right) + thick pale horizontal limb overhead
  const trunk1D = "M935,0 L1080,0 L1080,1520 L920,1520 Q960,820 935,0 Z";
  const limb1D = "M975,180 Q680,130 340,165 Q230,175 130,145 L140,115 Q260,132 380,122 Q710,82 995,120 Z";
  back += `<defs><clipPath id="dbT1"><path d="${trunk1D}"/></clipPath><clipPath id="dbL1"><path d="${limb1D}"/></clipPath></defs>`;
  back += `<path d="${trunk1D}" fill="#eae4d8" stroke="${DB_INK}" stroke-width="3.5"/>`;
  back += `<g clip-path="url(#dbT1)">${gumBarkPatches(925, 40, 155, 1440, 63)}</g>`;
  // Thick overhanging branch across upper frame
  back += `<path d="${limb1D}" fill="#eae4d8" stroke="${DB_INK}" stroke-width="3.5"/>`;
  back += `<g clip-path="url(#dbL1)">${gumBarkPatches(150, 95, 830, 95, 71)}</g>`;

  // Foreground hanging sickle gum leaves, 4 drifting leaves, red bottlebrush flowers
  let front = "";
  const sway = Math.sin(t * 1.4) * 5;
  front += gumLeafCluster(280 + sway, 155, 8, 1.05, 81);
  front += gumLeafCluster(640 - sway * 0.7, 130, 9, 1.12, 87);
  front += gumLeafCluster(920 + sway * 0.5, 150, 7, 1.0, 93);
  // 4 drifting eucalyptus leaves
  const drifts = [[210, 420], [580, 310], [790, 560], [160, 760]];
  drifts.forEach(([dx, dy], i) => {
    const lx = dx + Math.sin(t * 1.8 + i * 2) * 14;
    const ly = dy + ((t * 24 + i * 90) % 140);
    front += `<path d="M${q(lx)},${q(ly)} Q${q(lx + 22)},${q(ly - 14)} ${q(lx + 42)},${q(ly + 6)} Q${q(lx + 18)},${q(ly + 14)} ${q(lx)},${q(ly)} Z" fill="#8ca47c" stroke="${DB_INK}" stroke-width="1.5"/>`;
  });
  front += bottlebrush(970, 1890, 1.45, 99);
  front += grain(17, 0.035);

  return {
    back,
    front,
    branchAnchor: [480, 160],
    hammockA: [40, 980],
    hammockB: [975, 860],
  };
}

// ---------------------------------------------------------------- SET 2: Sleep-Out Fly-Screen (Key I6)
// Separate warped fly-screen grid so creature sits BEHIND the mesh while 10 claws pierce IN FRONT
export function wireMesh(opts = {}) {
  const {
    bulgeLeft = [290, 740],
    bulgeRight = [790, 750],
    bulgeNose = [540, 650],
    push = 1,
    x0 = 110, y0 = 230, x1 = 970, y1 = 910,
    step = 26,
  } = opts;

  const warp = (x, y) => {
    let dx = 0, dy = 0;
    const pts = [
      [bulgeLeft[0], bulgeLeft[1], 110, 22],
      [bulgeRight[0], bulgeRight[1], 110, 22],
      [bulgeNose[0], bulgeNose[1], 145, 28],
    ];
    for (const [bx, by, rad, amp] of pts) {
      const vx = x - bx, vy = y - by;
      const d = Math.hypot(vx, vy);
      if (d < rad && d > 0.1) {
        const f = Math.cos((d / rad) * (Math.PI / 2)) ** 2 * push;
        dx += (vx / d) * f * amp;
        dy += (vy / d) * f * amp * 0.8 + f * amp * 0.55;
      }
    }
    return [x + dx, y + dy];
  };

  let s = `<g stroke="#9aa3ad" stroke-width="1.3" opacity="0.58" fill="none">`;
  for (let x = x0; x <= x1; x += step) {
    let d = "";
    for (let y = y0; y <= y1; y += 28) {
      const [wx, wy] = warp(x, y);
      d += (y === y0 ? "M" : "L") + `${q(wx)},${q(wy)} `;
    }
    s += `<path d="${d}"/>`;
  }
  for (let y = y0; y <= y1; y += step) {
    let d = "";
    for (let x = x0; x <= x1; x += 28) {
      const [wx, wy] = warp(x, y);
      d += (x === x0 ? "M" : "L") + `${q(wx)},${q(wy)} `;
    }
    s += `<path d="${d}"/>`;
  }
  s += `</g>`;
  return s;
}

export function setSleepOutScreen(t = 0, opts = {}) {
  // Deep indigo night seen through the wide fly-screen window
  let back = nightSky("dbSky2", 840, 360, 46, 23);
  back += gumLeafCluster(210, 290, 9, 1.15, 25, "#5c7556", "#3d4f3a");
  back += gumLeafCluster(860, 460, 7, 0.95, 29, "#5c7556", "#3d4f3a");
  back += `<path d="M90,720 Q280,620 480,710 Q720,580 990,690 L990,940 L90,940 Z" fill="#1b2042"/>`;

  // Interior walls framing the wide fly-screen window (x=110..970, y=230..910)
  // Top sloping corrugated tin underside & dark timber rafters
  back += `<path d="M0,0 L1080,0 L1080,235 L0,235 Z" fill="#3a3544" stroke="${DB_INK}" stroke-width="3"/>`;
  for (let rx = 0; rx < 1080; rx += 175) {
    back += `<rect x="${rx}" y="0" width="28" height="235" fill="#2a222c" stroke="${DB_INK}" stroke-width="2.5"/>`;
  }
  // Side framing walls
  back += `<rect x="0" y="230" width="110" height="710" fill="#2f4a58" stroke="${DB_INK}" stroke-width="3"/>`;
  back += `<rect x="970" y="230" width="110" height="710" fill="#2f4a58" stroke="${DB_INK}" stroke-width="3"/>`;

  // Lower teal-blue vertical tongue-and-groove board wall (y=920..1920)
  back += `<rect x="0" y="910" width="1080" height="1010" fill="#335262" stroke="${DB_INK}" stroke-width="3"/>`;
  for (let bx = 0; bx < 1080; bx += 72) {
    back += `<line x1="${bx}" y1="910" x2="${bx}" y2="1920" stroke="#1f3542" stroke-width="3" opacity="0.72"/>`;
  }
  // Thick timber window sill & frame
  back += `<rect x="102" y="222" width="876" height="696" fill="none" stroke="#4c382c" stroke-width="22"/>`;
  back += `<rect x="90" y="902" width="900" height="32" rx="4" fill="#5e4638" stroke="${DB_INK}" stroke-width="3"/>`;

  // Foreground bed + mosquito net + wattle quilt + bedside stool + oil lamp
  let front = "";

  // White painted iron bed headboard (x=30..670, y=980..1360)
  front += `<path d="M55,1360 L55,1035 Q350,955 645,1035 L645,1360" fill="none" stroke="#e8e6e2" stroke-width="18" stroke-linecap="round"/>`;
  front += `<path d="M55,1360 L55,1035 Q350,955 645,1035 L645,1360" fill="none" stroke="${DB_INK}" stroke-width="3.2" opacity="0.75"/>`;
  for (let hx = 140; hx <= 560; hx += 84) {
    front += `<line x1="${hx}" y1="1008" x2="${hx}" y2="1320" stroke="#e8e6e2" stroke-width="11"/>`;
    front += `<line x1="${hx - 5.5}" y1="1012" x2="${hx - 5.5}" y2="1320" stroke="${DB_INK}" stroke-width="1.8" opacity="0.6"/>`;
  }

  // Rich purple quilt patterned with golden Australian wattle blossoms & green leaves
  front += `<path d="M0,1275 Q350,1235 705,1285 L705,1920 L0,1920 Z" fill="#5a366a" stroke="${DB_INK}" stroke-width="3.5"/>`;
  front += patches([0, 1260, 700, 1920], ["#462854", "#6e4680", "#523060"], 41, 5, 0.5);
  // Wattle blossoms & leaves across quilt
  for (let i = 0; i < 16; i++) {
    const wx = 55 + hash(i * 11.3) * 580;
    const wy = 1350 + hash(i * 7.9) * 510;
    front += `<circle cx="${q(wx)}" cy="${q(wy)}" r="10" fill="#e8c238"/>`;
    front += `<circle cx="${q(wx + 16)}" cy="${q(wy + 8)}" r="8" fill="#f2d252"/>`;
    front += `<circle cx="${q(wx - 12)}" cy="${q(wy + 14)}" r="7" fill="#d9ad28"/>`;
    front += `<path d="M${q(wx)},${q(wy + 12)} L${q(wx - 20)},${q(wy + 28)}" stroke="#5c7d52" stroke-width="4" stroke-linecap="round"/>`;
  }

  // Wooden bedside stool (x=730..1020, y=1260..1920)
  front += `<rect x="730" y="1260" width="290" height="36" rx="5" fill="#6b4e38" stroke="${DB_INK}" stroke-width="3.5"/>`;
  front += `<rect x="765" y="1296" width="32" height="624" fill="#523a28" stroke="${DB_INK}" stroke-width="3"/>`;
  front += `<rect x="955" y="1296" width="32" height="624" fill="#523a28" stroke="${DB_INK}" stroke-width="3"/>`;

  // Glowing glass-chimney oil lamp (never veiling Girl's face)
  front += lightBlobs(820, 1175, [210, 145, 85], "#ffd26e", [0.14, 0.22, 0.34], 53);
  front += `<ellipse cx="820" cy="1256" rx="44" ry="14" fill="#a87c38" stroke="${DB_INK}" stroke-width="3"/>`;
  front += `<path d="M786,1254 Q786,1212 820,1208 Q854,1212 854,1254 Z" fill="#c89a4a" stroke="${DB_INK}" stroke-width="3"/>`;
  front += `<path d="M798,1208 Q792,1155 804,1112 L836,1112 Q848,1155 842,1208 Z" fill="#ffe6a8" opacity="0.62" stroke="${DB_INK}" stroke-width="2.5"/>`;
  front += `<path d="M820,1198 Q808,1176 820,1156 Q832,1176 820,1198 Z" fill="#fff4c4"/>`;

  // Knotted sheer white mosquito-net curtain draped top-left
  front += `<path d="M0,0 L235,0 Q190,340 120,560 Q180,740 165,955 L0,955 Z" fill="#e8eef6" opacity="0.34" stroke="#b8c4d4" stroke-width="2.5"/>`;
  front += `<path d="M120,545 Q148,555 128,572" fill="none" stroke="#dce6f4" stroke-width="10" stroke-linecap="round"/>`;
  front += grain(29, 0.032);

  return {
    back,
    front,
    mesh: wireMesh(opts),
    jarSpot: [920, 1255],
    windowBox: [110, 230, 970, 910],
  };
}

// ---------------------------------------------------------------- SET 3: Yard Wide — "The Trees Are Full" (Key I9)
export function setYardWide(t = 0) {
  let back = nightSky("dbSky3", 855, 180, 105, 37);

  // Semicircle of 4 dark eucalyptus tree crowns surrounding the house
  const crowns = [
    [160, 560, 210, 250],
    [430, 490, 190, 220],
    [705, 510, 195, 225],
    [945, 565, 200, 240],
  ];
  crowns.forEach(([cx, cy, rx, ry], i) => {
    back += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#1a2434" stroke="${DB_INK}" stroke-width="3"/>`;
    back += patches([cx - rx, cy - ry, cx + rx, cy + ry], ["#243344", "#141d2a", "#2a3b4c"], 70 + i * 7, 4, 0.55);
  });

  // Classic Australian weatherboard house on low stumps (x=40..1040)
  // Rusty corrugated gable roof
  back += `<path d="M35,1035 L540,775 L1045,1035 Z" fill="#76747e" stroke="${DB_INK}" stroke-width="4" stroke-linejoin="round"/>`;
  back += patches([120, 810, 980, 1030], ["#9a5a3a", "#5f5d68", "#888490"], 83, 6, 0.45);
  // House body & stumps
  back += `<rect x="68" y="1030" width="944" height="390" fill="#5b5466" stroke="${DB_INK}" stroke-width="3.5"/>`;
  for (let wy = 1070; wy < 1410; wy += 42) {
    back += `<line x1="68" y1="${wy}" x2="1012" y2="${wy}" stroke="#3a3242" stroke-width="2" opacity="0.65"/>`;
  }
  for (let sx = 120; sx <= 960; sx += 168) {
    back += `<rect x="${sx}" y="1420" width="26" height="70" fill="#3a2c24" stroke="${DB_INK}" stroke-width="2.5"/>`;
  }

  // Round corrugated rainwater tank (left: x=35..275, y=1160..1480) + downpipe & bottlebrush
  back += `<rect x="35" y="1160" width="240" height="320" rx="18" fill="#7c828c" stroke="${DB_INK}" stroke-width="3.5"/>`;
  for (let ty = 1190; ty < 1465; ty += 26) {
    back += `<line x1="38" y1="${ty}" x2="272" y2="${ty}" stroke="#525862" stroke-width="3"/>`;
  }
  back += `<path d="M250,1030 L250,1175 L155,1175" fill="none" stroke="#969ca6" stroke-width="14" stroke-linejoin="round"/>`;
  back += bottlebrush(295, 1490, 0.72, 107);

  // Warm veranda center light & tinsel along rails
  back += lightBlobs(575, 1095, [280, 175], "#ffd26e", [0.16, 0.24], 113);
  back += `<rect x="345" y="1285" width="385" height="18" fill="#6b5652" stroke="${DB_INK}" stroke-width="2.5"/>`;
  back += tinselGarland(350, 1294, 540, 1294, 18, 121);
  back += tinselGarland(540, 1294, 725, 1294, 18, 127);

  // Sleep-out fly-screen bays on right (x=755..1005)
  back += `<rect x="755" y="1085" width="245" height="225" fill="#2c3e4e" stroke="${DB_INK}" stroke-width="3.5"/>`;
  back += `<line x1="878" y1="1085" x2="878" y2="1310" stroke="#4e3c32" stroke-width="10"/>`;
  back += `<rect x="755" y="1085" width="245" height="225" fill="#ffd26e" opacity="0.14"/>`;

  // Towering foreground white gum trunk on left arching overhead
  const trunk3D = "M-20,0 L125,0 Q135,520 115,1520 L-20,1520 Z";
  back += `<defs><clipPath id="dbT3"><path d="${trunk3D}"/></clipPath></defs>`;
  back += `<path d="${trunk3D}" fill="#eae4d8" stroke="${DB_INK}" stroke-width="3.5"/>`;
  back += `<g clip-path="url(#dbT3)">${gumBarkPatches(0, 40, 125, 1450, 131)}</g>`;
  back += `<path d="M90,190 Q360,120 620,165 L615,120 Q360,72 80,130 Z" fill="#eae4d8" stroke="${DB_INK}" stroke-width="3"/>`;
  back += gumLeafCluster(470, 155, 9, 1.05, 139);

  // Dry golden bush grass foreground & timber-post chicken-wire fence
  let front = `<rect x="0" y="1485" width="1080" height="435" fill="#3a3326"/>`;
  front += patches([0, 1485, 1080, 1920], ["#4c422c", "#2d2820", "#5a4d32"], 149, 5, 0.52);
  front += blades(0, 1080, 1690, 95, 120, 157, ["#9c8848", "#7d6c3a", "#b8a25a"], 0.14);
  front += blades(0, 1080, 1920, 130, 110, 163, ["#88743d", "#a69250", "#6c5c30"], -0.1);
  // Chicken-wire fence
  for (let fx = 65; fx < 1080; fx += 310) {
    front += `<rect x="${fx}" y="1645" width="28" height="275" fill="#4e3d30" stroke="${DB_INK}" stroke-width="3"/>`;
  }
  front += `<line x1="0" y1="1685" x2="1080" y2="1685" stroke="#8a8e96" stroke-width="3.5" opacity="0.65"/>`;
  front += `<line x1="0" y1="1785" x2="1080" y2="1785" stroke="#8a8e96" stroke-width="3.5" opacity="0.65"/>`;
  front += grain(41, 0.036);

  return {
    back,
    front,
    chairSpot: [580, 1390],
    girlWindow: [825, 1195],
    branches: {
      branch1: [470, 155],
      branch2: [225, 620],
      branch3: [905, 520],
    },
    eyeGlints: [
      [185, 515],
      [420, 445],
      [690, 475],
      [930, 520],
      [310, 585],
    ],
  };
}

// ---------------------------------------------------------------- SET 4: Veranda Climax Boards (Key I10)
export function setVerandaClimax(t = 0) {
  let back = nightSky("dbSky4", 740, 250, 125, 53);

  // Overhanging white gum branch from right
  const limb4D = "M1080,260 Q820,190 520,245 L525,195 Q840,130 1080,195 Z";
  back += `<defs><clipPath id="dbL4"><path d="${limb4D}"/></clipPath></defs>`;
  back += `<path d="${limb4D}" fill="#eae4d8" stroke="${DB_INK}" stroke-width="3.5"/>`;
  back += `<g clip-path="url(#dbL4)">${gumBarkPatches(540, 150, 540, 100, 173)}</g>`;
  back += gumLeafCluster(620, 235, 8, 1.05, 179);

  // Weatherboard house wall & warm-lit window + screen door receding diagonally
  back += `<path d="M0,180 L1080,465 L1080,1150 L0,980 Z" fill="#5b5466" stroke="${DB_INK}" stroke-width="3.5"/>`;
  for (let wy = 320; wy < 1040; wy += 52) {
    back += `<line x1="0" y1="${wy}" x2="1080" y2="${wy + 160}" stroke="#383042" stroke-width="2.5" opacity="0.65"/>`;
  }
  // Warm window left
  back += `<polygon points="105,405 335,455 335,745 105,710" fill="#e8a948" stroke="${DB_INK}" stroke-width="4"/>`;
  back += lightBlobs(220, 580, [260, 175], "#ffd26e", [0.16, 0.25], 181);
  // Screen door center-right
  back += `<polygon points="445,480 620,520 620,1045 445,1015" fill="#d99642" stroke="${DB_INK}" stroke-width="4"/>`;
  back += lightBlobs(535, 780, [240, 150], "#ffbf66", [0.14, 0.22], 191);
  // Silver tinsel along upper veranda rail
  back += tinselGarland(0, 880, 1080, 1045, 28, 197);

  // Dramatic diagonal receding timber floorboards (y=980..1920)
  let front = `<path d="M0,980 L1080,1145 L1080,1920 L0,1920 Z" fill="#5c4658" stroke="${DB_INK}" stroke-width="3.5"/>`;
  front += patches([0, 1020, 1080, 1920], ["#483546", "#6c5468", "#503c4e"], 201, 6, 0.5);
  // Perspective plank lines & nail dots
  for (let i = 0; i <= 11; i++) {
    const xTop = i * 105;
    const xBot = i * 185 - 420;
    front += `<line x1="${xTop}" y1="${q(980 + (xTop / 1080) * 165)}" x2="${xBot}" y2="1920" stroke="#2c1f2e" stroke-width="3.5" opacity="0.72"/>`;
    front += `<circle cx="${q((xTop + xBot) / 2)}" cy="1480" r="3" fill="#2c1f2e" opacity="0.6"/>`;
    front += `<circle cx="${q((xTop + xBot) / 2 + 12)}" cy="1482" r="3" fill="#2c1f2e" opacity="0.6"/>`;
  }
  front += lightBlobs(535, 1320, [420, 260], "#f0b458", [0.16, 0.20], 211, 0.36);
  front += grain(59, 0.038);

  return {
    back,
    front,
    grandpaSpot: [515, 1465],
    jarSpot: [330, 1595],
  };
}
