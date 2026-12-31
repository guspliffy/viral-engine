// The Dullahan, slice s1: shots 1-5. Wires the composers' pictures (A = scene-door, B = scene-room) through the board's x.scene.
export const shots = [
  { shot: 1, draw: (t, x) => x.scene("A", 1, t, x) },
  { shot: 2, draw: (t, x) => x.scene("A", 2, t, x) },
  { shot: 3, draw: (t, x) => x.scene("A", 3, t, x) },
  { shot: 4, draw: (t, x) => x.scene("A", 4, t, x) },
  { shot: 5, draw: (t, x) => x.scene("A", 5, t, x) },
];
