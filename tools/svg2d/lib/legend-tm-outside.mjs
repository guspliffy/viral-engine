// The wife who never eats: OUTSIDE (O1). First cut: the views as grey boxes. The real sets follow in this file.
// SPOTS[view] = the people the view is built for: [who, head centre x, y, k (px per hh), kind]; kind stand | bust | kneel | hang | lie | mouth | tub
export const SPOTS = {
  DOORS: [["man", 245, 872, 160, "stand"], ["granny", 825, 1040, 160, "stand"]],
  DOOR10: [["wife", 470, 1010, 190, "kneel"], ["man", 850, 760, 330, "bust"]],
  HERS: [["granny", 690, 900, 245, "stand"], ["man", 330, 930, 250, "stand"]],
  HERSIN: [["man", 540, 880, 250, "stand"], ["granny", 890, 1080, 300, "bust"]],
  INSIDE: [["man", 350, 880, 300, "bust"], ["granny", 745, 960, 300, "bust"]],
  ROW: [["man", 420, 872, 160, "stand"]],
  ROAD: [["tub", 840, 860, 520], ["wife", 430, 850, 225, "walk"], ["man", 800, 470, 220, "bust"]],
  RIM: [["mouth", 330, 900, 420], ["man", 640, 980, 330, "bust"]],
  CLEARING: [["wife", 540, 900, 300, "bust"]],
  SLOPE: [["man", 540, 760, 230, "stand"]],
  IN: [["man", 500, 1450, 330, "lie"]],
  EDGE: [["wife", 560, 800, 190, "stand"], ["man", 300, 1700, 330, "lie"]],
};
