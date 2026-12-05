import { compile, Stop, Pose } from '../lib/camera';
import { V3, sub, mul } from '../lib/vec';
import { sec } from './video';
import { S, SENT_END } from './script';
import { WORLD as W, at } from './world';

/** Hold/flight choreography keyed to the script (see script.ts). POSES are starting values: tune in Studio. */
const P = (pos: V3, look: V3, fov = 30, roll = 0): Pose => ({ pos, look, fov, roll });
const T = (n: number, off = 0) => sec(S(n, off));
const IN = -0.85;
const OUT = 0.35;
const pullBack = (p: Pose, k: number): Pose => ({ ...p, pos: mul(sub(p.pos, mul(p.look, k)), 1 / (1 - k)) });

const head = at(W.fan, [0, W.headY, 0]);
const hero = P(at(head, [5.2, 1.2, 5.5]), at(head, [0, -0.1, 0]), 30);
const HERO_PUSH = 0.25;
const wide = P([-2, 6.5, 15], [-2, 2.2, 0], 40);
const TH = W.thermo;
const thermoPose = P(at(TH, [2.4, 3.0, 4.2]), at(TH, [0, 2.6, 0]), 28);
const END = sec(SENT_END[SENT_END.length - 1] + 0.8);

export const STOPS: Stop[] = [
  { id: 'hero-fan', from: 0, to: T(2, IN), pose: hero, push: HERO_PUSH, orbitDeg: -4 },
  { id: 'room-thermo', from: T(2, OUT), to: T(3, IN), pose: thermoPose, push: 0.05, flightIn: { arc: 0.8, fovKick: 4, rollKickDeg: 2 } },
  {
    id: 'motor-heat', from: T(3, OUT), to: T(4, IN), push: 0.06,
    pose: P(at(W.fan, [-4.2, 3.8, 4.6]), at(W.fan, [-1.0, 2.6, 0]), 30),
    flightIn: { arc: 0.8, fovKick: 4, rollKickDeg: -2 },
  },
  { id: 'wide-question', from: T(4, OUT), to: T(5, IN), slide: [1.5, 0, 0], pose: wide, flightIn: { ease: 'inOutSine', arc: 1.0 } },
  {
    id: 'boundary-layer', from: T(5, OUT), to: T(6, IN), push: 0.08,
    pose: P([4.2, 2.1, 4.6], [2.5, 1.9, 0], 24), flightIn: { arc: 1.0, fovKick: 6, rollKickDeg: 3 },
  },
  {
    id: 'blow-away', from: T(6, OUT), to: T(7, IN), slide: [1.2, 0, 0],
    pose: P([-1.0, 3.4, 6.0], [2.5, 2.0, 0], 32), flightIn: { ease: 'inOutCubic' },
  },
  {
    id: 'sweat-macro', from: T(7, OUT), to: T(8, IN),
    pose: P([1.6, 2.6, 2.6], [2.2, 1.65, 0], 17), flightIn: { arc: 0.8, fovKick: 6, rollKickDeg: -3 },
  },
  {
    id: 'evaporate', from: T(8, OUT), to: T(9, IN), push: 0.1,
    pose: P([3.4, 2.9, 3.2], [3.0, 2.2, 0], 20), flightIn: { ease: 'inOutSine' },
  },
  {
    id: 'heat-carried', from: T(9, OUT), to: T(10, IN), slide: [0.8, 0, 0],
    pose: P([4.5, 3.2, 5.2], [3.2, 2.4, 0], 26), flightIn: { ease: 'inOutCubic' },
  },
  { id: 'room-readout', from: T(10, OUT), to: T(11, IN), push: 0.05, pose: thermoPose, flightIn: { arc: 1.4, fovKick: 6, rollKickDeg: 3, lookLag: 0 } },
  { id: 'wide-out', from: T(11, OUT), to: T(11, 0.9), slide: [-1.0, 0, 0], pose: wide, flightIn: { arc: 1.0, fovKick: 3 } },
  {
    // ends exactly on hero-fan's START pose => loop
    id: 'loop-hero', from: T(11, 2.3), to: END, pose: pullBack(hero, HERO_PUSH), push: HERO_PUSH,
    flightIn: { ease: 'inOutSine' },
  },
];

export const TIMELINE = compile(STOPS);
