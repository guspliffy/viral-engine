// The Dullahan, slice s5: shots 25-31. Wires the composers' pictures (A = scene-door, B = scene-room) through the board's x.scene.
export const shots = [
  { shot: 25, draw: (t, x) => x.scene("B", 25, t, x) },
  { shot: 26, draw: (t, x) => x.scene("B", 26, t, x) },
  { shot: 27, draw: (t, x) => x.scene("B", 27, t, x) },
  { shot: 28, draw: (t, x) => x.scene("B", 28, t, x) },
  { shot: 29, draw: (t, x) => x.scene("B", 29, t, x) },
  { shot: 30, draw: (t, x) => x.scene("B", 30, t, x) },
  { shot: 31, draw: (t, x) => x.scene("B", 31, t, x) },
];
