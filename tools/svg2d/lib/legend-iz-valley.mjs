// Izanami: THE VALLEY (grey layout first; detail follows). A5.
export const LAY = {
  VALLEY: { hz: 760, near: 1560, hill: [[-80, 1590], [200, 1530], [520, 1545], [820, 1610], [1160, 1560]], rock: [[1010, 330], [950, 560], [965, 860], [915, 1200], [925, 1640]] },
  "SHOUT.B": { hz: 700, near: 1800, hill: [[-80, 1850], [300, 1800], [700, 1830], [1160, 1780]], rock: null },
  HILL: { hz: 470, near: 1220, hill: [[-80, 1330], [180, 1190], [400, 1050], [560, 985], [800, 975], [960, 1040], [1160, 1150]], house: [650, 830] },
};
export function valley(){return {back:"",front:""}}
