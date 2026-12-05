import { sec } from './video';
import { S } from './script';

/** Prop animation windows (frames), keyed to the script. */
const T = (n: number, off = 0) => sec(S(n, off));
export const EV = {
  motorHeat: [T(3, 0.0), T(4, 0.2)] as const, // heat shimmer off the motor
  roomBump: T(3, 1.3), // room readout 24.0 -> 24.2 (motor heat)
  roomReadout: [[T(2, 0.4), T(3, 0.4)], [T(10, 0.2), T(11, 1.0)]] as ReadonlyArray<readonly [number, number]>,
  layerGrow: [T(5, 0.2), T(5, 2.8)] as const, // warm layer thickens around the skin
  blow: [T(6, 0.1), T(6, 1.9)] as const, // fan sweeps the warm layer away
  sweatIn: [T(7, 0.0), T(7, 0.9)] as const,
  evap: [T(8, 0.0), T(9, 0.9)] as const, // droplets shrink
  vapor: [T(8, 0.2), T(10, 1.6)] as const,
  heat: [T(9, 0.0), T(10, 1.6)] as const, // orange heat leaves with the vapor
  skinCool: [T(9, 0.4), T(10, 1.8)] as const, // skin colour + readout cool
  skinReadout: [T(9, 0.0), T(11, 0.6)] as const,
} as const;
