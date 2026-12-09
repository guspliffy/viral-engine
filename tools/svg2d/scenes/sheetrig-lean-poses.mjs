// Base poses in the sheets' views (step 2c, partial: walk only; seated / kneel / stairs / carry / umbrella are OPEN, see the commit notes). Kit moves only, no joint angles by eye.
import { walk } from "../lib/kit/moves.mjs";
import { drawSheetFigure } from "../lib/kit/sheetrig.mjs";
const w = (id, t, yaw) => [id, { crop: { box: "560x500+20+560", src: "tools/svg2d/lib/crime/design/ref-C-talker-sheet.png" }, scene: (sheet, at, shadow) => shadow + drawSheetFigure(sheet, walk(t, { gait: "quiet", view: yaw > 0 ? 1 : -1 }, sheet.prop), at({ owner: id, yaw }), undefined) }];
export const POSES = Object.fromEntries([w("walk-profile-contact", 0.4, 90), w("walk-profile-passing", 0.2, 90), w("walk-3q-contact", 0.4, 55), w("walk-3q-passing", 0.2, 55)]);
