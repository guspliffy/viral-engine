import { ink, path, spline, clip } from '../legend-gr-nell/ink.mjs';
import { pw } from './jack-rig.mjs';
import { blade, band } from './jack-pal.mjs';

const W = (c, pts, zone = 'chest') => pts.map(([x, y]) => c.warp(x, y, zone));
const curve = (c, pts, closed = true, zone = 'chest', t = 0.85) => spline(W(c, pts, zone), closed, t);

// Tapered ink slit cut upward into a single hand silhouette (never sausage fingers)
function slit(c, tip, root, wBase, zone) {
  const p0 = c.warp(tip[0], tip[1], zone);
  const p2 = c.warp(root[0], root[1], zone);
  const p1 = [(p0[0] + p2[0]) * 0.5, (p0[1] + p2[1]) * 0.5];
  return band([p0, p1, p2], [pw(wBase), pw(wBase * 0.72), 0], ink, 0.96);
}

// Sweeping chest shadow folds growing out of common dark patches (solid #8a706b at 100%)
const CHEST_FOLDS = [
  // Left armpit drape folds curving naturally up & right along chest volume
  { pts: [[176, 1576], [156, 1502], [118, 1422]], w: 28 },
  { pts: [[180, 1574], [202, 1455], [152, 1342]], w: 28 },
  { pts: [[188, 1580], [218, 1506], [244, 1446]], w: 22 },
  { pts: [[194, 1586], [250, 1528], [294, 1476]], w: 20 },
  // Collar / upper chest folds sweeping down-right across pecs
  { pts: [[198, 1312], [244, 1372], [292, 1428]], w: 24 },
  { pts: [[238, 1320], [322, 1368], [392, 1408]], w: 22 },
  { pts: [[278, 1342], [364, 1435], [448, 1512]], w: 32 },
  // Belly / belt cluster sweeping horizontally left across waist gathers
  { pts: [[460, 1558], [308, 1546], [192, 1600]], w: 42 },
  { pts: [[470, 1588], [352, 1602], [240, 1622]], w: 22 },
  { pts: [[494, 1644], [404, 1656], [320, 1670]], w: 28 },
  { pts: [[546, 1702], [482, 1732], [416, 1762]], w: 32 },
  // Right chest & armpit folds cutting cleanly across the broad TV light plane
  { pts: [[496, 1336], [536, 1392], [568, 1440]], w: 20 },
  { pts: [[648, 1562], [592, 1538], [538, 1516]], w: 22 },
  { pts: [[664, 1630], [612, 1598], [562, 1572]], w: 22 },
  { pts: [[696, 1692], [638, 1650], [584, 1618]], w: 28 },
];

// Sleeve folds on HIS left sleeve (picture right)
const SLEEVE_R_FOLDS = [
  { pts: [[670, 1368], [692, 1450], [684, 1540]], w: 24 },
  { pts: [[706, 1396], [740, 1464], [754, 1532]], w: 20 },
  { pts: [[712, 1590], [768, 1552], [826, 1548]], w: 24 },
  { pts: [[718, 1634], [782, 1588], [854, 1564]], w: 26 },
  { pts: [[735, 1680], [794, 1624], [860, 1588]], w: 24 },
  { pts: [[752, 1712], [780, 1662], [802, 1618]], w: 20 },
];

// All 8 TV light shapes — TWICE AS WIDE, #bcd6fa
const CHEST_LIGHTS = [
  { pts: [[545, 1358], [642, 1412], [652, 1602]], w: 48, zone: 'chest' },
  { pts: [[528, 1410], [648, 1522]], w: 40, bow: 14, zone: 'chest' },
  { pts: [[556, 1534], [650, 1592]], w: 40, bow: 10, zone: 'chest' },
  { pts: [[576, 1598], [692, 1662]], w: 36, bow: 12, zone: 'chest' },
  { pts: [[686, 1348], [748, 1462], [784, 1512]], w: 68, zone: 'sleeveL' },
  { pts: [[742, 1458], [724, 1524]], w: 28, bow: -6, zone: 'sleeveL' },
  { pts: [[778, 1515], [852, 1546]], w: 48, bow: -10, zone: 'sleeveL' },
  { pts: [[858, 1558], [916, 1590]], w: 40, bow: -8, zone: 'sleeveL' },
];

function chairNeckAndCollar(c) {
  const suit = c.wear === 'suit';
  const colBase = c.shirt;
  const colShade = c.shirtShade;
  const colDeep = c.shirtDeep;

  const backPts = [[224, 1180], [238, 1142], [312, 1122], [392, 1138], [442, 1178], [446, 1218], [340, 1210], [235, 1205]];
  const back = path(curve(c, backPts, true, 'collar'), colShade, 12)
    + path(curve(c, [[236, 1168], [322, 1144], [434, 1188], [430, 1214], [325, 1196]], true, 'collar'), colDeep, 0, ink, 0.72);

  const neckD = curve(c, [[235, 1045], [325, 1025], [408, 1045], [422, 1122], [444, 1206], [422, 1272], [358, 1298], [268, 1228], [244, 1152]], true, 'collar');
  let neck = path(neckD, c.skin, 12);
  let nIn = path(curve(c, [[235, 1042], [362, 1068], [412, 1052], [412, 1102], [360, 1125], [242, 1124]], true, 'collar'), c.skinShade, 0, ink, 0.88)
    + path(curve(c, [[242, 1056], [356, 1080], [406, 1065], [394, 1096], [342, 1104], [248, 1094]], true, 'collar'), c.skinDeep, 0, ink, 0.65)
    + blade(W(c, [[276, 1102], [324, 1172], [386, 1234]], 'collar'), pw(20), c.skinShade, 0.78)
    + blade(W(c, [[300, 1130], [344, 1188], [392, 1236]], 'collar'), pw(8), c.skinDeep, 0.45);
  if (c.rimOp > 0.02) {
    nIn += path(curve(c, [[390, 1070], [414, 1064], [426, 1128], [440, 1198], [412, 1206], [396, 1152], [392, 1104]], true, 'collar'), c.rim, 0, ink, 0.94 * c.rimOp);
  }
  neck += clip(c.id + 'cnk', neckD, nIn);

  let collar = path(curve(c, [[340, 1278], [392, 1228], [408, 1250], [428, 1232], [468, 1286], [430, 1318], [352, 1304]], true, 'collar'), suit ? c.skinShade : colDeep, 8);
  collar += path(curve(c, [[376, 1232], [394, 1226], [408, 1248], [424, 1232], [434, 1265], [412, 1296], [384, 1276]], true, 'collar'), c.skin, 6)
    + blade(W(c, [[382, 1240], [404, 1270], [418, 1292]], 'collar'), pw(12), c.skinShade, 0.72);
  collar += path(curve(c, [[222, 1212], [348, 1286], [390, 1238], [352, 1306], [232, 1238]], true, 'collar'), colShade, 0, ink, 1);

  const colLD = curve(c, [[235, 1160], [290, 1167], [390, 1230], [345, 1283], [225, 1210]], true, 'collar', 0.55);
  collar += path(colLD, colBase, 12)
    + clip(c.id + 'cwl', colLD,
      path(curve(c, [[222, 1190], [295, 1225], [356, 1276], [342, 1292], [220, 1218]], true, 'collar'), c.shirtTone2, 0, ink, 1)
      + blade(W(c, [[238, 1206], [292, 1242], [346, 1278]], 'collar'), pw(18), colShade, 1));

  const colRD = curve(c, [[435, 1195], [455, 1215], [470, 1288], [425, 1235], [405, 1250]], true, 'collar', 0.55);
  collar += path(colRD, colBase, 12)
    + clip(c.id + 'cwr', colRD,
      blade(W(c, [[428, 1238], [448, 1264], [465, 1285]], 'collar'), pw(14), colShade, 1)
      + (c.rimOp > 0.02 ? blade(W(c, [[438, 1196], [458, 1222], [470, 1284]], 'collar'), pw(22), c.rim, 0.94 * c.rimOp) : ''));

  return { back, front: neck + collar };
}

function chairTrousers(c) {
  const fill = c.wear === 'suit' ? c.suit : c.trouser;
  const deep = c.wear === 'suit' ? c.suitDeep : c.trDeep;
  const hi = c.wear === 'suit' ? c.suitHi : c.trHi;
  const trD = curve(c, [
    [340, 1795], [440, 1762], [555, 1738], [652, 1722], [728, 1748],
    [820, 1812], [965, 1848], [1085, 1882], [1085, 1965], [275, 1965], [290, 1865],
  ], true, 'trouser', 0.8);
  let inner = blade(W(c, [[425, 1818], [520, 1786], [625, 1768]], 'trouser'), pw(24), deep, 0.82)
    + blade(W(c, [[400, 1875], [515, 1838], [610, 1848]], 'trouser'), pw(32), deep, 0.8)
    + blade(W(c, [[595, 1812], [682, 1832], [756, 1880]], 'trouser'), pw(26), deep, 0.78)
    + blade(W(c, [[700, 1792], [805, 1852], [905, 1902]], 'trouser'), pw(28), deep, 0.72)
    + blade(W(c, [[455, 1898], [568, 1876], [652, 1912]], 'trouser'), pw(22), hi, 0.5)
    + path(curve(c, [[558, 1776], [588, 1824], [614, 1868]], false, 'trouser'), 'none', 10, ink)
    + path(curve(c, [[614, 1868], [538, 1906], [435, 1938]], false, 'trouser'), 'none', 10, ink);
  if (c.rimOp > 0.02) {
    inner += blade(W(c, [[760, 1838], [890, 1852], [1025, 1878]], 'trouser'), pw(24), c.rim, 0.62 * c.rimOp);
  }
  return path(trD, fill, 12) + clip(c.id + 'ctr', trD, inner);
}

function chairTorso(c) {
  const suit = c.wear === 'suit';
  const fill = suit ? c.suit : c.shirt;
  const tone2 = suit ? c.suitDeep : c.shirtTone2;
  const shade = suit ? c.suitDeep : c.shirtShade;
  const mergeL = !c.info.L.manual;

  // Unified torso + left sleeve + (when !manual) right upper sleeve: ZERO dark gap at armpit!
  const torsoPts = mergeL
    ? [
      [225, 1210], [170, 1273], [37, 1313], [0, 1390], [0, 1568],
      [70, 1550], [165, 1575], [190, 1615], [275, 1680], [365, 1732],
      [440, 1770], [545, 1745], [650, 1725], [720, 1745], [712, 1775],
      [728, 1712], [700, 1680], [662, 1632], [712, 1642], [820, 1612],
      [850, 1550], [790, 1500], [745, 1440], [690, 1345], [650, 1322],
      [625, 1328], [520, 1295], [468, 1288], [428, 1312], [345, 1283],
    ]
    : [
      [225, 1210], [170, 1273], [37, 1313], [0, 1390], [0, 1568],
      [70, 1550], [165, 1575], [190, 1615], [275, 1680], [365, 1732],
      [440, 1770], [545, 1745], [650, 1725], [720, 1745], [712, 1775],
      [728, 1712], [700, 1680], [650, 1625], [668, 1540], [665, 1480],
      [652, 1340], [625, 1328], [520, 1295], [468, 1288], [428, 1312], [345, 1283],
    ];
  const torsoD = curve(c, torsoPts, true, 'chest', 0.78);
  let inner = '';

  // Flat second tone #a8928a over shaded left third of chest & left sleeve (left of shoulder-to-belt line)
  inner += path(curve(c, [
    [-20, 1260], [320, 1260], [295, 1375], [272, 1485], [308, 1615], [375, 1765], [-20, 1765],
  ], true, 'chest', 0.72), tone2, 0, ink, 1);

  // Broad TV light planes FIRST (twice as wide, #bcd6fa) so crisp #8a706b folds cut cleanly across them!
  if (c.rimOp > 0.02) {
    inner += path(curve(c, [
      [562, 1332], [656, 1330], [672, 1480], [662, 1624], [726, 1708], [716, 1768],
      [632, 1694], [586, 1595], [560, 1485],
    ], true, 'chest', 0.72), c.rim, 0, ink, 0.94 * c.rimOp);
    for (const l of CHEST_LIGHTS.slice(0, mergeL ? 6 : 4)) {
      const p = W(c, l.pts, l.zone);
      inner += blade(p, pw(l.w), c.rim, 0.95 * c.rimOp, pw(l.bow || 0));
    }
    if (mergeL) {
      inner += path(curve(c, [
        [664, 1326], [705, 1344], [755, 1440], [802, 1502], [852, 1552], [794, 1582], [735, 1528], [712, 1422],
      ], true, 'sleeveL', 0.72), c.rim, 0, ink, 0.95 * c.rimOp);
    }
  }

  // Common dark fold patches (#8a706b at 100%, NOT see-through) from which 3..5 fingers spread
  // 1) Left armpit common patch
  inner += path(curve(c, [
    [146, 1538], [192, 1534], [218, 1576], [210, 1618], [168, 1616], [148, 1575],
  ], true, 'chest', 0.7), shade, 0, ink, 1);
  // 2) Collar / under Nell's hand common patch
  inner += path(curve(c, [
    [172, 1278], [358, 1282], [372, 1332], [295, 1348], [192, 1326],
  ], true, 'chest', 0.7), shade, 0, ink, 1);
  // 3) Belly / belt common patch (pooling along hem and left side of tie)
  inner += path(curve(c, [
    [328, 1718], [442, 1692], [456, 1545], [516, 1605], [562, 1710], [556, 1756], [438, 1782], [340, 1752],
  ], true, 'chest', 0.72), shade, 0, ink, 1);
  // 4) Right hip & armpit gather common patch
  inner += path(curve(c, [
    [624, 1678], [648, 1548], [668, 1612], [718, 1682], [734, 1755], [708, 1784], [642, 1732],
  ], true, 'chest', 0.7), shade, 0, ink, 1);

  // Left sleeve drape folds (solid #8a706b at 100%)
  inner += blade(W(c, [[24, 1332], [88, 1445], [70, 1548]], 'sleeveR'), pw(30), shade, 1)
    + blade(W(c, [[8, 1416], [56, 1485], [32, 1554]], 'sleeveR'), pw(26), shade, 1)
    + blade(W(c, [[12, 1510], [92, 1522], [166, 1568]], 'sleeveR'), pw(28), shade, 1);

  // All spreading chest finger-folds (solid #8a706b at 100%)
  for (const f of CHEST_FOLDS) {
    inner += blade(W(c, f.pts, 'chest'), pw(f.w), shade, 1, pw(f.bow || 0));
  }
  // Right upper sleeve folds (merged into same silhouette — no gap!)
  if (mergeL) {
    for (const f of SLEEVE_R_FOLDS.slice(0, 2)) {
      inner += blade(W(c, f.pts, 'sleeveL'), pw(f.w), shade, 1);
    }
  }

  // Crisp bright TV light catches along lit belly & hip ridges (#bcd6fa)
  if (c.rimOp > 0.02) {
    inner += blade(W(c, [[370, 1608], [468, 1636]], 'chest'), pw(28), c.rim, 0.94 * c.rimOp)
      + blade(W(c, [[452, 1666], [534, 1696]], 'chest'), pw(32), c.rim, 0.94 * c.rimOp)
      + blade(W(c, [[664, 1688], [710, 1728], [716, 1764]], 'chest'), pw(30), c.rim, 0.94 * c.rimOp);
  }

  // Left shoulder seam (exact TASK-JACK-4: 62,1325 · 120,1390 · 165,1490 · 167,1560)
  inner += path(curve(c, [[62, 1325], [120, 1390], [165, 1490], [167, 1560]], false, 'sleeveR'), 'none', 9, ink, 0.88)
    + blade(W(c, [[70, 1335], [128, 1405], [168, 1552]], 'sleeveR'), pw(16), shade, 1);

  // ONE single crisp ink line where HIS left sleeve lies cleanly on the chest (NO dark gap!)
  inner += path(curve(c, [[648, 1358], [666, 1482], [664, 1545], [648, 1624], [696, 1676]], false, 'chest'), 'none', 12, ink);

  if (suit) {
    inner += path(curve(c, [[355, 1280], [465, 1288], [538, 1555], [478, 1580]], true, 'chest'), c.shirt, 9)
      + path(curve(c, [[340, 1282], [295, 1365], [358, 1405], [342, 1440], [492, 1615], [532, 1590], [465, 1288], [550, 1338], [585, 1408], [542, 1445], [555, 1625]], false, 'chest'), 'none', 10, ink);
  }

  return path(torsoD, fill, 14) + clip(c.id + 'ctrs', torsoD, inner);
}

function chairLeftRollAndHand(c) {
  const suit = c.wear === 'suit';
  const col = suit ? c.suit : c.shirt;
  const shade = suit ? c.suitDeep : c.shirtShade;
  const tone2 = suit ? c.suitDeep : c.shirtTone2;

  // Upper roll: 0,1560 · 65,1542 · 165,1575 · 190,1615
  const r1D = curve(c, [[0, 1560], [65, 1542], [165, 1575], [190, 1615], [165, 1615], [90, 1592], [0, 1610]], true, 'sleeveR', 0.72);
  let rolls = path(r1D, col, 14) + clip(c.id + 'crl1', r1D,
    path(curve(c, [[-8, 1572], [88, 1562], [186, 1608], [168, 1624], [88, 1600], [-8, 1618]], true, 'sleeveR'), tone2, 0, ink, 1)
    + blade(W(c, [[10, 1592], [94, 1576], [178, 1608]], 'sleeveR'), pw(24), shade, 1)
    + (c.rimOp > 0.02 ? blade(W(c, [[56, 1546], [146, 1572], [188, 1612]], 'sleeveR'), pw(34), c.rim, 0.96 * c.rimOp) : ''));

  // Second roll below it: 0,1610 · 90,1592 · 165,1615
  const r2D = curve(c, [[0, 1610], [90, 1592], [165, 1615], [174, 1625], [110, 1617], [46, 1646], [0, 1692]], true, 'sleeveR', 0.72);
  rolls += path(r2D, col, 14) + clip(c.id + 'crl2', r2D,
    path(curve(c, [[-8, 1612], [94, 1594], [170, 1620], [110, 1626], [42, 1656], [-8, 1698]], true, 'sleeveR'), shade, 0, ink, 1));

  // Left forearm & hand (EXACT accepted composition & outline)
  const handPts = [
    [12, 1690], [52, 1642], [110, 1617], [280, 1627], [360, 1680], [430, 1750], [460, 1830], [445, 1885],
    [424, 1893], [400, 1893], [374, 1902], [340, 1905], [322, 1894], [335, 1850],
    [310, 1810], [270, 1750], [220, 1690],
  ];
  const hD = curve(c, handPts, true, 'handR', 0.72);
  let hIn = path(curve(c, [[12, 1690], [52, 1642], [112, 1617], [84, 1666], [42, 1690]], true, 'handR'), c.skinShade, 0, ink, 0.85)
    + blade(W(c, [[24, 1686], [190, 1682], [295, 1775], [332, 1862]], 'handR'), pw(18), c.skinShade, 0.65)
    + blade(W(c, [[340, 1825], [358, 1892]], 'handR'), pw(12), c.skinShade, 0.45)
    + blade(W(c, [[382, 1818], [398, 1886]], 'handR'), pw(12), c.skinShade, 0.45)
    + blade(W(c, [[418, 1812], [436, 1880]], 'handR'), pw(12), c.skinShade, 0.45);
  if (c.rimOp > 0.02) {
    hIn += band(W(c, [[155, 1618], [280, 1627], [360, 1680], [430, 1750], [456, 1826], [446, 1876]], 'handR'),
      [0, pw(20), pw(24), pw(24), pw(18), 0], c.rim, 0.95 * c.rimOp);
  }
  const hand = path(hD, c.skin, 14) + clip(c.id + 'chl', hD, hIn)
    + slit(c, [366, 1898], [345, 1772], 8, 'handR')
    + slit(c, [405, 1891], [377, 1760], 8, 'handR')
    + slit(c, [433, 1884], [403, 1750], 7.5, 'handR');

  const lip = path(curve(c, [[0, 1690], [48, 1640], [110, 1615], [174, 1624]], false, 'sleeveR'), 'none', 11, ink);
  return { roll: rolls, hand: hand + lip };
}

function chairRightRollAndHand(c) {
  const suit = c.wear === 'suit';
  const col = suit ? c.suit : c.shirt;
  const shade = suit ? c.suitDeep : c.shirtShade;
  const deep = suit ? '#09080e' : c.shirtDeep;

  const rollD = curve(c, [
    [700, 1570], [780, 1518], [850, 1550], [895, 1560], [920, 1597],
    [850, 1592], [800, 1620], [780, 1700], [795, 1690], [755, 1730], [710, 1670],
  ], true, 'sleeveL', 0.72);
  // Common dark patch at inner-lower roll bend with 4 spreading finger folds (solid #8a706b at 100%)
  let rIn = path(curve(c, [
    [702, 1605], [752, 1630], [794, 1682], [756, 1732], [708, 1672],
  ], true, 'sleeveL', 0.7), shade, 0, ink, 1);
  for (const f of SLEEVE_R_FOLDS.slice(2)) {
    rIn += blade(W(c, f.pts, 'sleeveL'), pw(f.w), shade, 1);
  }
  rIn += path(curve(c, [[708, 1648], [768, 1576], [850, 1550]], false, 'sleeveL'), 'none', 10, ink, 0.9);
  if (c.rimOp > 0.02) {
    for (const l of CHEST_LIGHTS.slice(6, 8)) {
      const p = W(c, l.pts, 'sleeveL');
      rIn += blade(p, pw(l.w), c.rim, 0.96 * c.rimOp, pw(l.bow || 0));
    }
  }
  const bore = path(curve(c, [[780, 1700], [800, 1620], [850, 1592], [920, 1600], [906, 1648], [835, 1696]], true, 'sleeveL'), deep, 10);
  const roll = bore + path(rollD, col, 14) + clip(c.id + 'crr', rollD, rIn);

  // Right hand (EXACT accepted composition & outline, gold ring at 923,1784)
  const handPts = [
    [790, 1682], [806, 1626], [850, 1610], [895, 1600], [940, 1620],
    [957, 1700], [965, 1800], [950, 1860], [928, 1874], [898, 1882],
    [870, 1880], [845, 1850], [838, 1796], [826, 1832], [815, 1838],
    [813, 1790], [830, 1720], [832, 1686],
  ];
  const hD = curve(c, handPts, true, 'handL', 0.72);
  let hIn = path(curve(c, [[790, 1682], [806, 1626], [852, 1608], [886, 1622], [856, 1662], [826, 1692]], true, 'handL'), c.skinShade, 0, ink, 0.86)
    + blade(W(c, [[828, 1732], [822, 1795], [824, 1834]], 'handL'), pw(10), c.skinShade, 0.65)
    + blade(W(c, [[856, 1796], [864, 1872]], 'handL'), pw(10), c.skinShade, 0.45)
    + blade(W(c, [[892, 1802], [898, 1876]], 'handL'), pw(10), c.skinShade, 0.45)
    + blade(W(c, [[924, 1806], [928, 1868]], 'handL'), pw(10), c.skinShade, 0.45);
  if (c.rimOp > 0.02) {
    hIn += band(W(c, [[848, 1610], [895, 1602], [938, 1622], [955, 1698], [961, 1786], [952, 1848]], 'handL'),
      [0, pw(20), pw(24), pw(18), pw(14), 0], c.rim, 0.94 * c.rimOp);
  }
  const rPt = W(c, [[908, 1780], [923, 1779], [938, 1782], [938, 1790], [923, 1787], [908, 1788]], 'handL');
  const rHi = W(c, [[912, 1782], [923, 1781], [935, 1784], [935, 1787], [923, 1785], [912, 1785]], 'handL');
  const ring = path(spline(rPt, true, 0.5), c.ring, 5, '#261323') + path(spline(rHi, true, 0.5), c.ringHi);

  const hand = path(hD, c.skin, 14) + clip(c.id + 'chr', hD, hIn)
    + slit(c, [842, 1838], [838, 1720], 7.5, 'handL')
    + slit(c, [878, 1876], [872, 1750], 7.5, 'handL')
    + slit(c, [912, 1878], [910, 1750], 7.5, 'handL')
    + slit(c, [939, 1866], [940, 1753], 7, 'handL')
    + ring;

  const lip = path(curve(c, [[780, 1700], [800, 1620], [850, 1592], [920, 1600]], false, 'sleeveL'), 'none', 11, ink);
  return { roll, hand: hand + lip };
}

export function drawChair(c, armArtFn, tieArt) {
  const nc = chairNeckAndCollar(c);
  const trousers = chairTrousers(c);
  const torso = chairTorso(c);

  let frontRolls = '', hands = '';
  if (c.info.R.manual) {
    const a = armArtFn(c, c.info.R);
    frontRolls += a.upper;
    hands += a.lower;
  } else {
    const l = chairLeftRollAndHand(c);
    frontRolls += l.roll;
    hands += l.hand;
  }
  if (c.info.L.manual) {
    const a = armArtFn(c, c.info.L);
    frontRolls += a.upper;
    hands += a.lower;
  } else {
    const r = chairRightRollAndHand(c);
    frontRolls += r.roll;
    hands += r.hand;
  }

  return {
    back: nc.back,
    front: trousers + torso + nc.front + tieArt + frontRolls,
    hands,
  };
}
