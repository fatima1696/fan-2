import { V3 } from '../lib/vec';

/** 1 unit = 1 dm. A desk fan blows left->right across a cutaway skin sample; a room thermometer stands by the fan. */
export const WORLD = {
  fan: [-9, 0, 0] as V3, // base centre; head faces +x
  headY: 2.4, // fan head centre height
  thermo: [-5.8, 0, -3.4] as V3, // room thermometer
  skin: { cx: 2.5, w: 7, d: 3.2, h: 1.6 }, // block spans x -1..6, top surface y = h
  topY: 1.6,
} as const;
export const at = (a: V3, d: V3): V3 => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];
