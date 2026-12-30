// La Llorona: THE PLACE. One old plank bridge over a black river, from five views, with all its small things. Opus 5.6, 30 Dec 2026. Truth = llorona-redo/design/DESIGN.md + the paintings (k01-look, k11-hand, k16-behind-v4, k27-last-v4).
// ============================== USAGE ==============================
//   import * as S from "./legend-llr-set.mjs";   LL.resetIds(); LL.mood(..) FIRST. Everything is painted from X -140 to 1220, Y -140 to 2060 (safe for shakes and any zoom in). Still parts are kept per mood (first frame of a mood 60-100 ms, then 2-12).
//   EVERY MOVING PIECE takes wt = WORLD TIME. Time stops = hand in the same wt again and again.      calm 0 rushing river .. 1 black mirror (wood, roots, lamp stand in it upside down)      hang 0..1 rain stands as glass beads (default = calm)      drip 0..1 water on the beams
//   Every view returns strings (its layers, back to front) and .all({ slot: svg }) which puts them together in the right order.
//
//   under(wt, { stripes 0..1, stripeX px, calm, hang, drip, flow, lamp: true | [x, y, k], bank, reeds })                pictures 1-7, 9, 13-15, 18-20, 27 (same measures as look/k01-look.jpg)
//        layers: far, water, mist, banks, gapBack, [gap], roof, drip, [hang], top, [people], bank, [front]             .all({ lampSlot, pale, near, gap, hang, people, front })
//        gap = feet, hem, hand between the boards: opening x 318-784 at y 470, 150-973 at y 145; feet stand on y 470, the hem goes up behind the front beam (y < 145). hang = the face upside down: in front of roof, behind top.
//        pale = on the water behind the roots: waterline y 918 far .. 980 near, x 560-800. people = heads from y ~960. bank (true) = near mud, edge y ~1640-1690; the jacket lies at BANK. lamp = small lantern on the far left bank (318, 890).
//   under(wt, { open: true, .. })     picture 16: the roof only y 0-260, arch between the roots x 250-830, y 260-720, black water from y 722            .all({ face, near, people, front })     face = behind the front beam, in front of the wood; it stands in the water at y ~1000
//   side(wt, { beam 0..1, calm, hang, drip, flow })     pictures 10-12, 22-25 (same measures as k11-hand.jpg at 1080x1920)      layers: back, [arm], rays, frontPlank, [people], front            .all({ back, arm, people, front })
//        GAP = { at: [652, 372], dir, w: 156, quad }: the arm starts above y 340 and comes out under the front beam. Three children stand left on the mud: feet y 1600-1700, x 60-520; the boy in the water about (840, 1680).
//   up(wt, { beam, calm, hang, drip, bunting: false })     pictures 8, 21: on our backs, looking up through the gap          layers: back, [woman], front       UP = { gap: x at y 900, at: [540, 900], vp }: gap x 372-690 at y 110, 235-850 at y 900, 130-960 at y 1680
//   mud(wt, { calm, hang })     pictures 12, 17: the ground close, foot prints, puddle          layers: back, [jacket], front       MUD.at, for jacket s ~1.9
//   hill(wt, { calm (1), lamp: [x, y, s] | false, lampArt: false })     picture 26          layers: back, [lamp], water, [people], front       HILL = { lamp: [282, 806, 30], water: 1040 }. lampArt false = only the glow and its road on the water, you draw woman + lantern
//
//   jacket({ kind, x, y, s, rot, wt })     "mud" lying, middle, 400 px wide at s 1 | "held" (x, y) = the cuff in the hand, hangs 430 down | "bundle" pressed together, middle, 230 wide, rot in degrees | "collar" fills the whole picture: COLLAR = { label, size, rot, thumbs }
//   mateo(x, y, h) -> { svg, w } the handwriting alone      woodButton(x, y, r, a)
//   petals(wt, { ground: [[x, y, s]], float: [[x, y, s, speed]], flowers: [[x, y, r]] })      petal(x, y, s, a)      marigold(x, y, r)      bunting(wt, stringPoints, [[x, y, w, h, colour 0 pink 1 turquoise 2 orange, tilt]], { fall })      flag(..)
//   lanternOf(x, y, s, wt, a)  (x, y) = foot, s = height without its handle      village(x, y, k, { n })      cup(x, y, s, { a })      boat(x, y, s, a)      reeds(x, y, h, n, { wt, cat, lean })      tuft, stone, puddle, mudBank
//   rain(wt, { depth: "far" | "mid" | "near", hang, box, n, a, slant })      river(wt, { y0, y1, calm, flow, brown, dark, foam, refl })      drips(wt, [[x, y, half width, length, phase]], { fall })
//   the paint kit: wood(A, B, C, D, o) -> [under, over] + .clip(svg) (light goes between), woodS, bark(limbs, o), forks, clump, mass, leaf, st (a stroke that swells), bag, keep(name, fn), INK = blue-black
// ===================================================================
export * from "./legend-llr-set-things.mjs"; export * from "./legend-llr-set-under.mjs"; export * from "./legend-llr-set-side.mjs"; export * from "./legend-llr-set-jacket.mjs";
