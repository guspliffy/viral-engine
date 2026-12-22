// The Dullahan, slice s6: shots 32-36. Wires the composers' pictures (A = scene-door, B = scene-room) through the board's x.scene.
export const shots = [
  { shot: 32, draw: (t, x) => (t < 79.3 ? x.scene("B", 32, t, x) : x.scene("A", "32B", t, x)) },
  { shot: 33, draw: (t, x) => x.scene("B", 33, t, x) },
  { shot: 34, draw: (t, x) => x.scene("A", 34, t, x) },
  { shot: 35, draw: (t, x) => x.scene("A", 35, t, x) },
  { shot: 36, draw: (t, x) => x.scene("A", 36, t, x) },
];
