// Jiangshi: THE PLAN every part shares: which framing shows what, who stands where (screen px), which shot uses it. Director, 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as JP from "./legend-js-plan.mjs";
//   JP.key(x, y)      a point of a key picture (design/ref/key-*.jpg, 676 x 1200) -> screen px. The keys are shown at 0.86, standing on the bottom edge, so the caption band (y 150-420) stays free above the heads.
//   JP.KS             1.374 = screen px per key px.
//   JP.VIEWS[name]    { shots, what, people: { who: [x, y, k] } }   x, y = HEAD CENTRE in screen px, k = px per hh of that person (hh = crown of the hair to the chin). Dad's hh is the head with a SHUT mouth.
//   JP.push(z, [px, py])  -> transform string for a push about a screen point. Sets draw 120 px past every frame edge, so pushes up to 1.12 and drifts of 60 px show no border.
//   JP.ROOM           where things stand along the back wall (metres from the left), the same in every view.
// CAPTIONS sit at y 150-420. Faces: crown at y >= 430 in every shot with a voice. Nothing important below y 1640 or right of x 960 below y 900.
// THE STAGING RULE: Dad ASLEEP or EMPTY + the girl: his face is ABOVE her hair, a clear hand of air (>= 80 px) between his lowest point (chin, paper, jaw) and her crown; never at mouth height, never touching, arms straight as beams.
export const KS = 1.374;
export const key = (x, y) => [75.6 + KS * x, 268.8 + KS * y];
// Back wall, west (left) to east (right), one straight wall 7.4 m; floor 5 m deep; ceiling beams 2.9 m. Camera always looks north: nothing ever changes sides.
export const ROOM = { window: [0.3, 1.5], coffin: [0.4, 2.4], lampDish: 2.6, post: 3.1 /* free standing, 1.6 m in front of the wall */, basketOnWall: 3.75, table: [3.5, 4.4], door: [4.6, 5.6], bed: [5.8, 7.4] /* in the corner, head end right, small paper window above */ };
export const VIEWS = {
  POST: { shots: "1, 4A, 31", what: "key-I1-v2: post at the left edge (x 60-235), her back against it; Dad from the upper right, his shoulders and robe leave the frame right; behind, between them, table with candle, the OPEN door with snow and the Walker (1, 4A) | the door SHUT (31). Near arm passes in front of the post at y ~905, far arm behind it at y ~800", people: { dad: [470, 650, 430], girl: [300, 1180, 268], walker: [800, 1240, 92] } },
  DADFRONT: { shots: "2, 7A", what: "his face from the front, very big; ceiling and dark wall behind, candle light from below", people: { dad: [540, 980, 780] } },
  GIRLCLOSE: { shots: "3", what: "her face big below, his paper and open mouth hang into the picture from above (no voice here: the caption band is free)", people: { dad: [610, 470, 560], girl: [470, 1290, 520] } },
  TWO: { shots: "4B, 5", what: "both whole, he upright and stiff right, she a step in front of him left, looking up; coffin, lamp dish and post behind", people: { dad: [700, 660, 215], girl: [370, 950, 195] } },
  TALK: { shots: "6", what: "front: the Walker left (lantern, bell) and Mom right, chest-up, turned to each other; between them, small, sharp and lit: the girl beside Dad", people: { walker: [235, 800, 320], mom: [860, 830, 300], girl: [500, 985, 112], dad: [625, 845, 124] } },
  BRAID: { shots: "7B", what: "the girl from behind, 3/4, her braid hanging down; his hand comes from the right toward its end", people: { girl: [400, 790, 420] } },
  LEAVE: { shots: "8", what: "Dad big in front right, 3/4 to the left, the paper on its last corner; behind him the girl, and the door that shuts", people: { dad: [715, 830, 430], girl: [250, 1090, 175], walker: [470, 960, 120] } },
  MOMFRONT: { shots: "9", what: "Mom asleep on the bed, very big along the lower half, head left; over her the girl pushes the stool toward Dad", people: { mom: [340, 1370, 400], girl: [520, 830, 128], dad: [820, 690, 140] } },
  STOOL: { shots: "10A", what: "she stands on the stool left, an arm's length from him right, eye to eye with the paper", people: { girl: [310, 800, 225], dad: [790, 760, 265] } },
  PAPER: { shots: "10B", what: "his forehead and nose, the paper, her fingertip on it: very big", people: { dad: [600, 1080, 860] } },
  DADFACE: { shots: "11, 19", what: "his face, warm, 3/4 left, chest-up", people: { dad: [560, 960, 560] } },
  NEAR: { shots: "12, 13, 15", what: "both from the side, chest-up: she left (still on the stool), he right, faces 350 px apart", people: { girl: [265, 1000, 330], dad: [800, 880, 400] } },
  MOUTH: { shots: "14, 36, 37", what: "key-I7: she left, the adult right, her hand over the adult's mouth. 14 = Dad in the adult's place, pushed in 1.25; 36-37 = Mom, both on their knees, the post right (x 845-944), Dad at it", people: { girl: [348, 1244, 231], adult: [555, 1095, 285], dad: [800, 640, 250] } },
  CANDLE: { shots: "16, 17, 18", what: "fixed camera: he sits on the bench by the table, she on his knee, the tall candle in front left; behind, small, Mom in the bed", people: { dad: [670, 800, 285], girl: [430, 955, 240], mom: [905, 1010, 105] } },
  HUG: { shots: "20", what: "both arms round her, her cheek on his chest, eyes shut; warm", people: { dad: [610, 790, 330], girl: [450, 1040, 280] } },
  HAND: { shots: "21", what: "her back (the birds on the jacket, the braid), his hand big on it", people: { girl: [470, 640, 520] } },
  SHOULDER: { shots: "22", what: "over her shoulder: his face big and frontal, the back of her head low in front left", people: { dad: [590, 830, 520], girl: [330, 1450, 430] } },
  OVER: { shots: "23, 24", what: "his neck has lifted the head up over her; she stands between his beam-straight arms", people: { dad: [600, 640, 400], girl: [430, 1230, 285] } },
  BED: { shots: "25", what: "the back of his head big in front left, turning; far right the bed with Mom and her cloud", people: { dad: [300, 960, 560], mom: [815, 1110, 150] } },
  JUMP: { shots: "26, 29", what: "the bed front right, Mom lying in it (head left); he stands at three places, whole: far left, middle, over her. 29 = the last place, he straightens and turns to us", people: { mom: [640, 1380, 210], far: [170, 780, 120], mid: [330, 720, 170], over: [600, 700, 260] } },
  DRINK: { shots: "27", what: "Mom's face below in profile, his open jaw high above her, the breath goes up between them like a ribbon", people: { mom: [360, 1420, 340], dad: [610, 640, 470] } },
  SHOUT: { shots: "28", what: "the girl's face, chest-up, door behind", people: { girl: [540, 1000, 520] } },
  BACK: { shots: "30", what: "she walks backwards to the left, face to him, one hand feeling behind her for the post (x 60-190); he lands twice, each time nearer", people: { girl: [390, 1020, 235], dadA: [830, 760, 170], dadB: [790, 700, 265] } },
  SIDE: { shots: "32", what: "from the side: post at x 360-470, she stands before it, he right with both arms out; they shut, she drops out below", people: { girl: [530, 1090, 220], dad: [690, 720, 300] } },
  LOW: { shots: "33", what: "from the floor: he holds the post (x 330-500), cheek against it, fingers in the wood", people: { dad: [600, 760, 400] } },
  ARMS: { shots: "34, 35", what: "the girl kneels in front, Mom's arms round her from behind, Mom's face bent down into her hair (only her hair and the white band are seen); post right, Dad at it. 35 = the same, both adult heads snap to the bell (screen right)", people: { girl: [430, 1180, 262], mom: [560, 985, 275], dad: [800, 640, 250] } },
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
