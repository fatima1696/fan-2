import { STOPS } from './stops';

/** Whip windows derived from the camera flights (no reference measurement for a new script). */
export type Whip = { start: number; end: number; peak: number; peakSpeed: number };
export const WHIPS: Whip[] = STOPS.slice(0, -1).flatMap((s, i) => {
  const n = STOPS[i + 1];
  if ((n.flightIn?.ease ?? 'whip') !== 'whip') return [];
  const dur = (n.from - s.to) / 30;
  return [{ start: s.to / 30, end: n.from / 30, peak: (s.to + n.from) / 60, peakSpeed: dur < 0.8 ? 90 : 60 }];
});
