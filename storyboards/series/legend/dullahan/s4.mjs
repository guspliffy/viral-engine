// The Dullahan, slice s4: shots 20-24. Wires the composers' pictures (A = scene-door, B = scene-room) through the board's x.scene.
export const shots = [
  { shot: 20, draw: (t, x) => (t < 46.1 ? x.scene("A", "20A", t, x) : x.scene("B", "20B", t, x)) },
  { shot: 21, draw: (t, x) => x.scene("B", 21, t, x) },
  { shot: 22, draw: (t, x) => x.scene("B", 22, t, x) },
  { shot: 23, draw: (t, x) => x.scene("A", 23, t, x) },
  { shot: 24, draw: (t, x) => x.scene("B", 24, t, x) },
];
