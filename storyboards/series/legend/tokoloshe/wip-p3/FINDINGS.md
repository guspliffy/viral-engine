# B-P3a findings (for the 31-36 builder; shots 25-30 in tk-p3a.mjs)
- tk-p3a.mjs top: `box(a, b, w)` turns the spec's crop boxes into board cameras (z = 1080 / box width, centre = box centre); draw the view UNCROPPED (no opts.crop) so figures drawn in page px stay aligned. cap() = { x, y, width, ph }.
- Compose: `K.compose(r, behind, front)`; K.lay(TG|TS|TM, view, opts). Gogo / pair go as `behind` (between r.back and r.front), the creature as `front`.
- Gogo limp at the head end: gogo seat point (820,1580) u 4.4, TP.pose("gogo","limp",T,{seatY:99,k}), TP.gogo({light,lampSide:1,slip:1,grey}). TP.pairInfo("shake"|"hug"|"hold",{x,y,u,light,lampSide,slip,grey,t}) returns girlAt / gogoAt / fist: use it to place the girl, then draw gogo + girl yourself (pair() cannot take expr or a k for shake).
- A pose is a plain table: override `p.hands.R = { px: [x,y], pose: "grip", elbow: -1 }` after TP.pose to aim a hand at px (stone_up has no o.R). TP.joints(ch,p,at).Jp.gripR etc. for the contact.
- TC.measure(pose, {...opts,k}, T).eyes / .box for aiming look [0, dy] (dy negative = up) and centring the leap by box centre.
- TG.gapPx(X,h,Y) works (29a girl at gapPx(40,96,150)).
