import { WHIPS } from './whips';
import { EV } from './events';

/** SUGGESTED SFX. Files go in public/audio/sfx/. */
export type SfxCue = { t: number; file: string; vol: number; lead?: number; loopUntil?: number };
const f = (frames: number) => frames / 30;
export const SFX: SfxCue[] = [
  { t: 0, file: 'fan-hum.wav', vol: 0.3, loopUntil: 999 },
  ...WHIPS.map((w, i): SfxCue => ({ t: w.peak, file: `whoosh-${(i % 3) + 1}.wav`, vol: Math.min(1, 0.35 + w.peakSpeed / 200), lead: 0.3 })),
  { t: f(EV.motorHeat[0]), file: 'heat-shimmer.wav', vol: 0.35 },
  { t: f(EV.roomBump), file: 'tick.wav', vol: 0.4 },
  { t: f(EV.blow[0]), file: 'gust.wav', vol: 0.5 },
  { t: f(EV.evap[0]), file: 'sizzle-soft.wav', vol: 0.3, loopUntil: f(EV.evap[1]) },
  { t: f(EV.skinCool[0]), file: 'chill-sweep.wav', vol: 0.4 },
];
