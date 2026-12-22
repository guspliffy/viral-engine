// The Dullahan, slice s2: shots 6-12. Wires the composers' pictures (A = scene-door, B = scene-room) through the board's x.scene.
export const shots = [
  { shot: 6, draw: (t, x) => x.scene("A", 6, t, x) },
  { shot: 7, draw: (t, x) => x.scene("A", 7, t, x) },
  { shot: 8, draw: (t, x) => x.scene("A", 8, t, x) },
  { shot: 9, draw: (t, x) => x.scene("A", 9, t, x) },
  { shot: 10, draw: (t, x) => x.scene("A", 10, t, x) },
  { shot: 11, draw: (t, x) => x.scene("A", 11, t, x) },
  { shot: 12, draw: (t, x) => x.scene("A", 12, t, x) },
];
