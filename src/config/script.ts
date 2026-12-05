/**
 * THE SCRIPT = THE TIMELINE. Edit sentences/cues here; everything else (captions, camera stops,
 * prop events, SFX) is keyed to SENT_START, so re-timing to a real voiceover is a one-place change:
 * measure each sentence's start in your VO and paste them into OVERRIDE_STARTS (seconds).
 * Until then, starts are estimated from the reference pace (2.8 words/s) plus a short gap.
 * Cue DSL: "/" = line break, [..] = teal pill.
 */
export const WPS = 2.8;
export const GAP = 0.2;
export const OVERRIDE_STARTS: number[] | null = null;

export const SENTENCES: ReadonlyArray<{ cues: ReadonlyArray<string> }> = [
  { cues: ['A fan does not / [cool the air].'] },
  { cues: ['The air stays / [the same temperature],', 'or gets / slightly warmer.'] },
  { cues: ["The fan's motor / gives off [a little heat]."] },
  { cues: ['So why does / the [breeze feel cooler]?'] },
  { cues: ['Your skin keeps warming / [a thin layer of air]', 'around it.'] },
  { cues: ['The fan blows / that [warm layer] away.'] },
  { cues: ['Your skin also has / a thin [film of sweat].'] },
  { cues: ['Moving air makes / the sweat [evaporate faster].'] },
  { cues: ['[Evaporation] carries / [heat] away from your skin.'] },
  { cues: ['You feel cooler, / but [the room] is not.'] },
  { cues: ['A fan [cools you], / not [the room].'] },
];

export const wordsIn = (s: string): number => s.replace(/[\[\]\/]/g, ' ').trim().split(/\s+/).filter((t) => /[A-Za-z0-9]/.test(t)).length;
const sentWords = SENTENCES.map((s) => s.cues.reduce((n, c) => n + wordsIn(c), 0));

const auto: number[] = [];
{
  let t = 0;
  for (const w of sentWords) {
    auto.push(t);
    t += w / WPS + GAP;
  }
}
export const SENT_START: number[] = OVERRIDE_STARTS ?? auto;
export const SENT_END: number[] = SENT_START.map((s, i) =>
  i + 1 < SENT_START.length ? SENT_START[i + 1] - GAP : s + sentWords[i] / WPS,
);

/** seconds -> time at sentence n (1-based) plus an offset */
export const S = (n: number, off = 0): number => SENT_START[n - 1] + off;

export const RAW_CUES: Array<readonly [number, string]> = (() => {
  const out: Array<readonly [number, string]> = [];
  SENTENCES.forEach((s, i) => {
    const dur = SENT_END[i] - SENT_START[i];
    let before = 0;
    for (const c of s.cues) {
      out.push([SENT_START[i] + (before / sentWords[i]) * dur, c] as const);
      before += wordsIn(c);
    }
  });
  return out;
})();
