import { ink, path, spline, oval, clip } from '../legend-gr-nell/ink.mjs';
import { blade, band, joinCurves, mid } from './jack-pal.mjs';

const P = (c, pts, zone = 'torso') => pts.map(([x, y]) => c.pMap(x, y, zone));
const cv = (c, pts, closed = true, zone = 'torso', t = 0.78) => spline(P(c, pts, zone), closed, t);
const sc = (c, w) => c.pScale(w);

function slitPx(c, tip, root, w, zone) {
  const p0 = c.pMap(tip[0], tip[1], zone), p2 = c.pMap(root[0], root[1], zone);
  return band([p0, mid(p0, p2), p2], [sc(c, w), sc(c, w * 0.7), 0], ink, 0.96);
}

// Tapered vertical rain-drip streak with delicate droplet tip (soaked suit in "lap")
function rainDrip(c, x, y0, y1, w = 2.8, zone = 'torso') {
  const p0 = c.pMap(x, y0, zone), p1 = c.pMap(x - 1, (y0 + y1) * 0.5, zone), p2 = c.pMap(x - 2, y1, zone);
  return band([p0, p1, p2], [0, sc(c, w * 0.7), sc(c, w)], '#c4dcf4', 0.68)
    + oval(p2[0], p2[1], sc(c, w * 0.52), sc(c, w * 0.78), '#d8ecff', 0, ink, 0.76);
}

// ============================================================================
// POSE 4: "lap" — soaked black suit in Nell's lap (exact jack-lap.jpg ruler)
// Ring rule: foreground resting hand is HIS RIGHT HAND -> ZERO ring on it!
// ============================================================================
export function drawLap(c, armArtFn, tieArt) {
  const wet = c.suitWet || '#a8c2dc';
  const col = c.wear === 'suit' ? c.suit : c.shirt;
  const deep = c.wear === 'suit' ? c.suitDeep : c.shirtShade;
  const hi = c.wear === 'suit' ? c.suitHi : c.shirtHi;

  // Back collar behind tilted wet neck
  const back = path(cv(c, [
    [242, 1086], [268, 1068], [344, 1072], [394, 1094], [380, 1126], [248, 1112],
  ], true, 'collar', 0.65), c.shirtShade, 12);

  // Point 5: legs go away to the right behind her skirt — TWO overlapping trouser shapes
  // from 270,1494 to 620,1690, with three folds and a wet light edge #7f93a8, no wedge!
  const legWet = '#7f93a8';
  const farLegD = cv(c, [
    [282, 1564], [385, 1554], [492, 1582], [585, 1630], [620, 1672], [612, 1690], [272, 1690],
  ], true, 'leg', 0.72);
  const nearLegD = cv(c, [
    [270, 1494], [358, 1502], [456, 1538], [548, 1594], [614, 1662], [560, 1690], [270, 1672],
  ], true, 'leg', 0.72);
  const legs = path(farLegD, c.suitFar, 13) + clip(c.id + 'lplg', farLegD,
    blade(P(c, [[305, 1624], [462, 1636], [592, 1676]], 'leg'), sc(c, 22), deep, 0.9)
    + blade(P(c, [[382, 1560], [496, 1588], [596, 1644]], 'leg'), sc(c, 12), legWet, 0.72))
    + path(nearLegD, col, 13) + clip(c.id + 'lplg2', nearLegD,
      // Three clear folds sweeping along upper thigh + crisp wet light edge #7f93a8
      blade(P(c, [[284, 1556], [408, 1582], [534, 1644]], 'leg'), sc(c, 24), deep, 0.92)
      + blade(P(c, [[280, 1608], [392, 1630], [504, 1676]], 'leg'), sc(c, 22), deep, 0.92)
      + blade(P(c, [[328, 1528], [448, 1568], [568, 1642]], 'leg'), sc(c, 18), deep, 0.88)
      + blade(P(c, [[276, 1500], [362, 1510], [456, 1544], [546, 1600], [606, 1660]], 'leg'), sc(c, 15), legWet, 0.92));

  // Far left suit sleeve tucked cleanly inside the 340-wide chest silhouette (x <= 400 at y=1300)
  const farSleeve = path(cv(c, [
    [388, 1140], [412, 1220], [404, 1320], [392, 1410], [364, 1442], [358, 1280],
  ], true, 'arm', 0.72), c.suitFar, 12);

  // Sculpted wet neck leaning back ~30°, strong jaw shadow & wet sheen
  const neckD = cv(c, [
    [248, 1022], [318, 962], [386, 972], [382, 1086], [354, 1118], [250, 1104],
  ], true, 'collar', 0.72);
  let nkIn = path(cv(c, [
    [248, 1022], [322, 962], [386, 972], [376, 1018], [320, 1024], [252, 1054],
  ], true, 'collar', 0.65), c.skinShade, 0, ink, 0.88)
    + blade(P(c, [[294, 1014], [332, 1052], [352, 1102]], 'collar'), sc(c, 14), c.skinShade, 0.72)
    + blade(P(c, [[368, 982], [376, 1034], [374, 1084]], 'collar'), sc(c, 10), wet, 0.68)
    + rainDrip(c, 276, 1018, 1072, 3.8, 'collar');
  const neck = path(neckD, c.skin, 12) + clip(c.id + 'lpnk', neckD, nkIn);

  // Wet white shirt collar + green tie neckband around collar
  const colL = cv(c, [[242, 1082], [312, 1072], [374, 1096], [354, 1122], [246, 1110]], true, 'collar', 0.52);
  const colR = cv(c, [[386, 1078], [412, 1104], [396, 1128], [374, 1108]], true, 'collar', 0.52);
  const neckBand = path(cv(c, [
    [244, 1100], [314, 1102], [368, 1110], [362, 1126], [308, 1118], [244, 1114],
  ], true, 'collar', 0.6), c.tie, 10);
  const collar = path(colL, c.shirt, 12)
    + clip(c.id + 'lpcl', colL, blade(P(c, [[252, 1098], [312, 1102], [356, 1116]], 'collar'), sc(c, 12), c.shirtShade, 0.85))
    + path(colR, c.shirt, 12) + (c.tieOn ? neckBand : "");

  // Wet open white shirt front V fitting cleanly inside lapel edge (314,1137 · 400,1394 · 364,1501)
  const shirtVD = cv(c, [
    [262, 1106], [392, 1114], [406, 1245], [402, 1394], [364, 1501], [336, 1492], [360, 1372], [326, 1248],
  ], true, 'torso', 0.68);
  const shirtV = path(shirtVD, c.shirt, 11) + clip(c.id + 'lpsv', shirtVD,
    blade(P(c, [[292, 1142], [348, 1184], [394, 1212]], 'torso'), sc(c, 16), c.shirtShade, 0.92)
    + blade(P(c, [[304, 1196], [358, 1244], [400, 1286]], 'torso'), sc(c, 18), c.shirtShade, 0.9)
    + blade(P(c, [[328, 1265], [372, 1318], [402, 1362]], 'torso'), sc(c, 18), c.shirtShade, 0.9)
    + blade(P(c, [[348, 1352], [380, 1396], [396, 1438]], 'torso'), sc(c, 16), c.shirtShade, 0.88)
    + blade(P(c, [[346, 1432], [364, 1468], [372, 1495]], 'torso'), sc(c, 14), c.shirtShade, 0.85)
    + blade(P(c, [[376, 1132], [396, 1210], [400, 1295]], 'torso'), sc(c, 14), wet, 0.55));

  // Point 5: Unified soaked black suit jacket + near right sleeve (340 wide at y=1300: x=60 to x=400!)
  // Exact left outline: 255,1090 · 136,1155 · 68,1273 · 50,1394 · 14,1559 · 146,1690
  // Exact lapel edge: 314,1137 · 400,1394 · 364,1501
  const mergeR = !c.info.R.manual;
  const jacketPts = mergeR
    ? [
      [255, 1090], [136, 1155], [68, 1273], [60, 1300], [50, 1394],
      [14, 1559], [46, 1632], [146, 1690], [192, 1644], [246, 1588],
      [155, 1525], [225, 1650], [345, 1666], [428, 1648], [364, 1501],
      [400, 1394], [388, 1300], [358, 1212], [314, 1137],
    ]
    : [
      [255, 1090], [136, 1155], [140, 1275], [156, 1455], [218, 1648],
      [345, 1666], [428, 1648], [364, 1501], [400, 1394], [388, 1300], [314, 1137],
    ];
  const jackD = cv(c, jacketPts, true, 'torso', 0.68);
  let jIn = blade(P(c, [[164, 1185], [142, 1345], [132, 1495]], 'torso'), sc(c, 28), deep, 0.92)
    + blade(P(c, [[204, 1252], [198, 1378], [190, 1472]], 'torso'), sc(c, 24), deep, 0.94)
    + blade(P(c, [[155, 1525], [96, 1575], [38, 1618]], 'arm'), sc(c, 26), deep, 0.94)
    + blade(P(c, [[172, 1558], [116, 1622], [72, 1672]], 'arm'), sc(c, 22), deep, 0.92)
    + blade(P(c, [[82, 1273], [68, 1394], [38, 1520]], 'arm'), sc(c, 22), deep, 0.94)
    + blade(P(c, [[238, 1265], [272, 1385], [312, 1485]], 'torso'), sc(c, 22), deep, 0.9)
    + blade(P(c, [[238, 1522], [308, 1572], [368, 1628]], 'torso'), sc(c, 26), deep, 0.9)
    + blade(P(c, [[106, 1185], [76, 1300], [56, 1455]], 'arm'), sc(c, 24), hi, 0.85)
    + blade(P(c, [[185, 1152], [235, 1285], [288, 1425]], 'torso'), sc(c, 22), hi, 0.78)
    // Wet silver-blue specular highlights along shoulder, sleeve crest & elbow fold
    + blade(P(c, [[136, 1155], [196, 1122], [252, 1094]], 'torso'), sc(c, 14), wet, 0.86)
    + blade(P(c, [[104, 1205], [68, 1278], [52, 1394], [18, 1556]], 'arm'), sc(c, 12), wet, 0.76)
    + blade(P(c, [[156, 1528], [202, 1562], [242, 1588]], 'arm'), sc(c, 11), wet, 0.72)
    + blade(P(c, [[52, 1520], [114, 1500], [165, 1515]], 'arm'), sc(c, 14), wet, 0.65);

  if (mergeR) {
    // Crisp single inner-sleeve crease line against jacket chest (no gap!)
    jIn += path(cv(c, [[214, 1245], [202, 1365], [192, 1465], [155, 1525]], false, 'torso', 0.72), 'none', 12, ink);
  }
  // Fine vertical rain-drip streaks clinging to wet suit shoulder, sleeve & chest
  const drips = [
    [138, 1168, 1255, 2.8], [168, 1185, 1280, 2.6], [218, 1155, 1242, 2.5],
    [84, 1260, 1362, 2.8], [116, 1320, 1420, 2.5], [295, 1235, 1342, 2.6],
    [325, 1340, 1435, 2.4], [52, 1455, 1545, 2.8], [186, 1555, 1635, 2.5],
  ];
  for (const [dx, y0, y1, dw] of drips) jIn += rainDrip(c, dx, y0, y1, dw, 'torso');

  // Near notched suit lapel following exact Point 5 lapel edge (314,1137 · 400,1394 · 364,1501) + button
  const lapNearD = cv(c, [
    [255, 1090], [214, 1158], [244, 1178], [222, 1202], [312, 1318], [364, 1501], [400, 1394], [364, 1265], [314, 1137],
  ], true, 'torso', 0.42);
  const lapFarD = cv(c, [[382, 1126], [404, 1198], [402, 1295], [386, 1285], [380, 1205]], true, 'torso', 0.45);
  const btn = c.pMap(364, 1438, 'torso');
  const lapels = path(lapFarD, col, 12) + clip(c.id + 'lplf', lapFarD, blade(P(c, [[386, 1142], [398, 1205], [398, 1280]], 'torso'), sc(c, 10), hi, 0.8))
    + path(lapNearD, col, 12) + clip(c.id + 'lpln', lapNearD,
      blade(P(c, [[252, 1106], [234, 1192], [326, 1318], [386, 1408]], 'torso'), sc(c, 14), hi, 0.88)
      + blade(P(c, [[254, 1104], [228, 1162], [316, 1308]], 'torso'), sc(c, 8), wet, 0.72))
    + oval(btn[0], btn[1], sc(c, 12), sc(c, 12), ink)
    + oval(btn[0] - sc(c, 3), btn[1] - sc(c, 3), sc(c, 4.5), sc(c, 4.5), hi);

  const jacket = path(jackD, col, 14) + clip(c.id + 'lpjk', jackD, jIn) + lapels;
  const tieDrips = !c.tieOn ? "" : rainDrip(c, 404, 1175, 1255, 3.8, 'torso') + rainDrip(c, 418, 1295, 1372, 3.8, 'torso');

  // White soaked shirt cuff + resting RIGHT hand on wet road (ZERO RING — it is HIS right hand!)
  let hands = '';
  if (mergeR) {
    const cuffD = cv(c, [[246, 1588], [276, 1612], [224, 1664], [172, 1720], [134, 1712], [188, 1648]], true, 'arm', 0.52);
    const cb = c.pMap(168, 1686, 'arm');
    const cuff = path(cuffD, c.shirt, 12) + clip(c.id + 'lpcf', cuffD,
      blade(P(c, [[142, 1705], [194, 1648], [248, 1595]], 'arm'), sc(c, 14), c.shirtShade, 0.82)
      + blade(P(c, [[252, 1596], [270, 1614], [226, 1658]], 'arm'), sc(c, 10), wet, 0.65))
      + oval(cb[0], cb[1], sc(c, 7), sc(c, 7), c.shirtShade, 6, ink);

    const handD = cv(c, [
      [184, 1698], [244, 1618], [295, 1614], [354, 1630], [396, 1672], [415, 1726],
      [406, 1746], [392, 1750], [372, 1756], [348, 1756], [292, 1728], [234, 1712],
    ], true, 'arm', 0.68);
    const hIn = blade(P(c, [[192, 1694], [255, 1708], [338, 1746]], 'arm'), sc(c, 18), c.skinShade, 0.72)
      + blade(P(c, [[215, 1642], [254, 1622], [278, 1648]], 'arm'), sc(c, 16), c.skinShade, 0.58)
      + blade(P(c, [[255, 1620], [312, 1622], [362, 1644], [396, 1682]], 'arm'), sc(c, 12), wet, 0.72)
      + rainDrip(c, 258, 1632, 1692, 3.6, 'arm');
    hands = cuff + path(handD, c.skin, 13) + clip(c.id + 'lphr', handD, hIn)
      + slitPx(c, [396, 1746], [362, 1678], 7.5, 'arm')
      + slitPx(c, [372, 1754], [332, 1684], 7.5, 'arm')
      + slitPx(c, [344, 1750], [304, 1698], 7.0, 'arm');
  } else {
    const aR = armArtFn(c, c.info.R, { openShoulder: true });
    hands += aR.upper + aR.lower;
  }
  if (c.info.L.manual) {
    const aL = armArtFn(c, c.info.L, { openShoulder: true });
    hands += aL.upper + aL.lower;
  }

  return {
    back,
    front: legs + farSleeve + neck + shirtV + tieArt + tieDrips + jacket + collar,
    hands,
  };
}

// ============================================================================
// POSE 5: "table" — over his right shoulder at dining table (exact k2-table.jpg)
// Ring rule: foreground shocked open hand is HIS RIGHT HAND -> ZERO ring on it!
// ============================================================================
export function drawTable(c, armArtFn, tieArt) {
  const lamp = c.rim || '#f7d9a4';
  const fill = c.wear === 'suit' ? c.suit : c.shirt;
  const tone2 = c.wear === 'suit' ? c.suitDeep : c.shirtTone2;
  const shade = c.wear === 'suit' ? c.suitDeep : c.shirtShade;
  const trFill = c.wear === 'suit' ? c.suit : c.trouser;
  const trDeep = c.wear === 'suit' ? c.suitDeep : c.trDeep;

  // Seated brown trousers extending toward bottom-right (behind foreground arm)
  const trFarD = cv(c, [
    [515, 1645], [648, 1510], [735, 1488], [826, 1558], [948, 1698], [1075, 1852], [1075, 1925], [585, 1925],
  ], true, 'leg', 0.72);
  const trNearD = cv(c, [
    [615, 1898], [855, 1836], [1070, 1882], [1075, 1925], [615, 1925],
  ], true, 'leg', 0.7);
  const trousers = path(trFarD, trFill, 14) + clip(c.id + 'ttrf', trFarD,
    blade(P(c, [[555, 1695], [692, 1605], [848, 1745], [985, 1892]], 'leg'), sc(c, 42), trDeep, 0.85)
    + blade(P(c, [[605, 1795], [755, 1720], [912, 1848]], 'leg'), sc(c, 36), trDeep, 0.82)
    + blade(P(c, [[635, 1565], [768, 1595], [920, 1750]], 'leg'), sc(c, 28), trDeep, 0.78)
    + blade(P(c, [[642, 1520], [735, 1495], [818, 1562]], 'leg'), sc(c, 22), lamp, 0.65 * c.rimOp))
    + path(trNearD, trFill, 14) + clip(c.id + 'ttrn', trNearD,
      blade(P(c, [[665, 1885], [855, 1848], [1042, 1892]], 'leg'), sc(c, 28), trDeep, 0.8));

  // Subtle far left shoulder/arm peek beyond chest
  const farArm = path(cv(c, [
    [335, 1405], [418, 1426], [472, 1485], [448, 1568], [375, 1525],
  ], true, 'torso', 0.7), c.shirtFar, 12);

  // Back of neck (short, muscular) + completely closed wrapped back collar (ZERO skin triangle below!)
  const neckD = cv(c, [
    [0, 1305], [168, 1275], [202, 1345], [122, 1392], [0, 1425],
  ], true, 'collar', 0.68);
  const neck = path(neckD, c.skin, 13) + clip(c.id + 'tbnk', neckD,
    blade(P(c, [[12, 1315], [118, 1318], [176, 1348]], 'collar'), sc(c, 24), c.skinShade, 0.82)
    + blade(P(c, [[165, 1288], [186, 1322], [192, 1352]], 'collar'), sc(c, 16), lamp, 0.72 * c.rimOp));

  const colD = cv(c, [
    [0, 1405], [115, 1358], [214, 1340], [228, 1368], [218, 1400], [135, 1408], [0, 1455],
  ], true, 'collar', 0.56);
  const collar = path(colD, fill, 14) + clip(c.id + 'tbcl', colD,
    blade(P(c, [[12, 1442], [128, 1398], [205, 1392]], 'collar'), sc(c, 18), shade, 0.92)
    + blade(P(c, [[16, 1406], [118, 1364], [208, 1344]], 'collar'), sc(c, 16), lamp, 0.85 * c.rimOp));

  // Unified back of shirt + foreground right upper sleeve (Point 7: back runs on cleanly below the picture!)
  const mergeR = !c.info.R.manual;
  const shirtPts = mergeR
    ? [
      [-40, 1468], [135, 1408], [225, 1396], [328, 1416], [412, 1474], [472, 1564],
      [552, 1646], [596, 1748], [528, 1888], [462, 1898], [385, 1796], [306, 1692],
      [325, 2060], [-40, 2060],
    ]
    : [
      [-40, 1468], [135, 1408], [225, 1396], [328, 1416], [395, 1525], [345, 1730], [325, 2060], [-40, 2060],
    ];
  const shirtD = cv(c, shirtPts, true, 'torso', 0.74);
  let sIn = path(cv(c, [
    [-40, 1565], [245, 1585], [335, 1715], [472, 2060], [-40, 2060],
  ], true, 'torso', 0.7), tone2, 0, ink, 1)
    // Rich sweeping back-of-shirt & shoulder-blade folds (matching k2-table.jpg!)
    + blade(P(c, [[18, 1495], [148, 1465], [248, 1435]], 'torso'), sc(c, 26), shade, 1)
    + blade(P(c, [[12, 1558], [156, 1515], [278, 1468]], 'torso'), sc(c, 34), shade, 1)
    + blade(P(c, [[28, 1625], [175, 1575], [295, 1518]], 'torso'), sc(c, 32), shade, 1)
    + blade(P(c, [[68, 1710], [198, 1642], [298, 1572]], 'torso'), sc(c, 34), shade, 1)
    + blade(P(c, [[125, 1792], [242, 1706], [312, 1632]], 'torso'), sc(c, 32), shade, 1)
    // Point 7: soft fold between back and sleeve ending after 60 px (NOT a black line across the whole back!)
    + blade(P(c, [[224, 1402], [234, 1432], [242, 1460]], 'torso'), sc(c, 20), shade, 0.78)
    + blade(P(c, [[242, 1455], [352, 1532], [442, 1635]], 'arm'), sc(c, 28), shade, 1)
    + blade(P(c, [[262, 1538], [372, 1635], [478, 1752]], 'arm'), sc(c, 34), shade, 1)
    + blade(P(c, [[292, 1635], [392, 1732], [488, 1845]], 'arm'), sc(c, 36), shade, 1)
    // Warm overhead chandelier light along top shoulder & sleeve crest
    + blade(P(c, [[52, 1442], [178, 1412], [312, 1422]], 'torso'), sc(c, 24), lamp, 0.88 * c.rimOp)
    + blade(P(c, [[335, 1442], [428, 1512], [528, 1632]], 'arm'), sc(c, 24), lamp, 0.86 * c.rimOp)
    + blade(P(c, [[68, 1528], [195, 1485], [285, 1455]], 'torso'), sc(c, 14), lamp, 0.58 * c.rimOp);
  const shirt = path(shirtD, fill, 15) + clip(c.id + 'tbsh', shirtD, sIn);

  // Foreground double rolled cuff + bare right forearm & wide-open shocked hand (ZERO RING!)
  let hands = '';
  if (mergeR) {
    const r1D = cv(c, [[462, 1792], [518, 1692], [578, 1650], [634, 1692], [596, 1788], [528, 1888]], true, 'arm', 0.7);
    const r2D = cv(c, [[532, 1884], [596, 1765], [658, 1705], [692, 1768], [666, 1886], [618, 1922]], true, 'arm', 0.7);
    const bore = path(cv(c, [[620, 1920], [656, 1768], [688, 1768], [696, 1920]], true, 'arm', 0.6), c.shirtDeep, 10);
    const rolls = bore
      + path(r1D, fill, 15) + clip(c.id + 'tbr1', r1D,
        blade(P(c, [[492, 1835], [556, 1742], [618, 1688]], 'arm'), sc(c, 28), shade, 1)
        + blade(P(c, [[522, 1694], [578, 1656], [625, 1694]], 'arm'), sc(c, 20), lamp, 0.85 * c.rimOp))
      + path(r2D, fill, 15) + clip(c.id + 'tbr2', r2D,
        blade(P(c, [[558, 1895], [622, 1796], [678, 1748]], 'arm'), sc(c, 26), shade, 1)
        + blade(P(c, [[598, 1764], [656, 1712], [685, 1766]], 'arm'), sc(c, 18), lamp, 0.85 * c.rimOp));

    // ONE continuous bare right forearm + splayed shocked open hand (thumb left, pinky right -> HIS RIGHT HAND -> NO RING!)
    const handD = joinCurves([
      P(c, [[648, 1880], [675, 1756], [735, 1676], [792, 1596]], 'arm'),
      P(c, [[792, 1596], [772, 1538], [762, 1446], [786, 1434], [814, 1485], [828, 1495]], 'arm'),
      P(c, [[828, 1495], [852, 1405], [900, 1340], [932, 1344], [924, 1385], [892, 1455]], 'arm'),
      P(c, [[892, 1455], [948, 1378], [998, 1362], [1016, 1384], [978, 1435], [928, 1490]], 'arm'),
      P(c, [[928, 1490], [992, 1442], [1044, 1442], [1048, 1468], [995, 1495], [942, 1522]], 'arm'),
      P(c, [[942, 1522], [1012, 1498], [1054, 1502], [1048, 1528], [985, 1555], [922, 1590], [846, 1646]], 'arm'),
      P(c, [[846, 1646], [786, 1786], [696, 1922], [648, 1880]], 'arm'),
    ], true, 0.62);
    const hIn = blade(P(c, [[692, 1910], [778, 1775], [842, 1638], [922, 1582]], 'arm'), sc(c, 36), c.skinShade, 0.78)
      + blade(P(c, [[664, 1855], [685, 1765], [708, 1805]], 'arm'), sc(c, 28), c.skinShade, 0.72)
      + blade(P(c, [[824, 1532], [875, 1515], [916, 1538]], 'arm'), sc(c, 16), c.skinShade, 0.62)
      + blade(P(c, [[680, 1754], [736, 1676], [792, 1596], [774, 1468]], 'arm'), sc(c, 18), lamp, 0.8 * c.rimOp)
      + blade(P(c, [[838, 1485], [872, 1396], [916, 1346]], 'arm'), sc(c, 12), lamp, 0.75 * c.rimOp)
      + blade(P(c, [[908, 1448], [965, 1384], [1004, 1372]], 'arm'), sc(c, 12), lamp, 0.72 * c.rimOp);

    hands = path(handD, c.skin, 14) + clip(c.id + 'tbhr', handD, hIn) + rolls;
  } else {
    const aR = armArtFn(c, c.info.R, { openShoulder: true });
    hands += aR.upper + aR.lower;
  }
  if (c.info.L.manual) {
    const aL = armArtFn(c, c.info.L, { openShoulder: true });
    hands += aL.upper + aL.lower;
  }

  return {
    back: '',
    front: farArm + trousers + tieArt + neck + shirt + collar,
    hands,
  };
}
