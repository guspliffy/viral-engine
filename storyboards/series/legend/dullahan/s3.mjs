// The Dullahan, slice s3: shots 13-19. Wires the composers' pictures (A = scene-door, B = scene-room) through the board's x.scene.
export const shots = [
  { shot: 13, draw: (t, x) => x.scene("B", 13, t, x) },
  { shot: 14, draw: (t, x) => x.scene("B", 14, t, x) },
  { shot: 15, draw: (t, x) => x.scene("B", 15, t, x) },
  { shot: 16, draw: (t, x) => x.scene("B", 16, t, x) },
  { shot: 17, draw: (t, x) => x.scene("B", 17, t, x) },
  { shot: 18, draw: (t, x) => x.scene("B", 18, t, x) },
  { shot: 19, draw: (t, x) => x.scene("B", 19, t, x) },
];
