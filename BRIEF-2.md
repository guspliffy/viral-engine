# Give Nell her body

`nell-head.mjs` in this folder is her finished head: Jonny, our producer, saw it beside the painting and chose it for the film. Now she needs the rest: neck stump, shoulders, dress, arms, hands, legs and feet, and the ribbon that ties head and body together. After this job she plays the first seven seconds of the film, the ones that decide whether people keep watching.

Same film, same screen: 1080 x 1920, 30 pictures a second, seen on a phone.

## Who she is
Head and body are two animals. The body is a neat 1960s housewife: upright, quick, always straightening something, a little too smooth. The head comes after, like a lamp on a cord, a third of a second late, swings out twice and settles, eyes fixed on her husband all the time. She is tender. The horror is only that the face is in the wrong place.

The neck never stretches: there is a gap, and the ribbon crosses it, straight under the weight of the head, bending only when it is slack. Where the neck ends: a low stump, plain black inside like an open drawer, thin dark red edge.

## The paintings
- `ref/5-kneeling-pull.jpg` is the first picture of the film and the most important one. She kneels behind the arm of the chair and pulls his tie tight with both hands, her head hangs beside his face.
- `ref/6-standing.jpg`, `ref/7-kneeling.jpg`, `ref/8-walking.jpg`: the same body without its head.
- `ref/9` to `ref/13` are poses for the next job: lunging over a table, bending over from behind, arms round him, a soaked wedding dress, seen from behind. Don't finish these now, but build a body that will be able to do them.

Only she is yours: not the husband, chair or room. Three things in the paintings are wrong. Her skin is the same everywhere, face, neck, arms and legs. The hem has no flowers or green leaves: green exists in this film only on the ribbon. She wears one plain gold ring, on her own left hand.

Dress: dusty pink (#a9676a lit, #995c61, #70454c, #312232 in the deepest folds), a wide round collar, three black buttons, rolled sleeves at the elbow, narrow waist, a pleated skirt with weight. Bare feet. Hands are simple on purpose: one clean shape, a thumb, three or four short soft fingers, no nails, no knuckles.

## What I will look at when I judge it
1. Painting 5 beside yours at phone size: the same woman in the same moment, drawn with the same care as her head.
2. Arms. They grow out of the shoulder inside the sleeve, keep their length in every picture, bend at a believable elbow, and end in a hand that really holds the point it was given. This is where viewers catch us. Follow each arm from shoulder to fingertip in every picture.
3. From all sides she is a body with volume, not a paper doll: chest, waist, hips, a skirt that turns with her, arms in front of or behind her by their real depth.
4. Two pulls on the tie, one second each: the body leans into the pull, his chin would lift, her head swings out late and settles. Nothing pops from one picture to the next. Knees and feet stay where they are.

## The interface our film calls
```js
// nell.mjs
export function nell(o) // -> { back, front, hands, head, miss, at }
// Four SVG layers, because her husband or the chair stands between them:
//   back = what is behind him, front = body, hands = hands and forearms that lie over his tie, head = head, hair and the ribbon down to the collar
// o.x, o.y   the point on the ground under her (feet, or knees when she kneels)      o.k   head height in px, crown to chin; she stands about 6.3 k tall with her head on; arms about 1.3 + 1.2 k, as in painting 5
// o.yaw      body: 0 faces us, + turns to screen right, 180 from behind
// o.pose     "stand" | "kneelPull"            (later: "walk", "lunge", "bend", "hug", "kneelLean")
// o.handL, o.handR   { at: [x, y], pose: "open" | "pull" | "cup" | "limp", dir: degrees } for HER left and right hand, or null for hanging by themselves.
//            The hand arrives there and the arm keeps its length: the body leans closer when it is too far. miss = null, or { L, R } px each hand is short
// o.lean     degrees she leans further towards her hands (the pull)
// o.head     { mode: "on" | "side" | "off", x, y, yaw, pitch, roll, look: [x, y] on the screen, talk }
//            on = sits on the neck; side = hangs beside her shoulder on the ribbon; x, y place it exactly when given; off = no head
// o.ribbon   { slack: 0..1 }                   o.light, o.t as in nell-head.mjs
// o.past     (seconds ago) => the same options at that earlier moment, so that head, hair and skirt can follow late
// at         screen points: neck, collar, chin, mouth, eyeL, eyeR, shoulderL/R, elbowL/R, wristL/R, gripL/R, waist, hipL/R, kneeL/R, ankleL/R
export function swing(track, t) // track(t) -> [x, y] of the shoulder; returns { x, y, roll } of the hanging head, late, swinging out twice, settling
```
All of it pure functions of their input, at most 300 KB per picture, fewer fine lines when k is small. Leave the head files as they are, except where head and neck or ribbon must join.

## How to check
`node shoot.mjs nell` puts her beside the paintings, `node shoot.mjs turn` shows the headless body from twelve sides, `reach` eight hand positions, `pulls` twelve pictures of the two pulls, `shadow` standing with her head on and a hand under her chin, straight and from below, `check` the technical side. The numbers under the paintings count the husband and the room too, so only your eyes can judge.

`views-nell.mjs` holds the positions; the ones beside the paintings are yours to tune.

The ChatGPT limit is shared with other work and every step reads the whole conversation again, so prefer few, large steps: write whole modules at once, collect all the faults you see in a round and fix them together, read only the parts of a file you need. `nell` puts all paintings beside yours in one picture, `out/nell-all.jpg`; the paintings attached to this task need no second look unless you want a detail enlarged.

Finished when painting 5 is matched as closely as you can get, the turn, reach, pulls and shadow sheets are clean when you look at them enlarged, and `check` passes. Get a complete body into painting 5 early, then improve. Work on your own until then. If something can't be reached, finish the rest and say what is missing and in which view.
