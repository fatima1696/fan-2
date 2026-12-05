/**
 * Pure-Node sanity checks (no Remotion / three needed):
 *   npm run validate
 * Verifies: stop ordering + gaps, pose continuity, loop seam, measured-whip alignment,
 * caption cue integrity, and prints per-flight peak screen speeds.
 */
import { TIMELINE, STOPS } from '../src/config/stops';
import { CUES } from '../src/config/captions';
import { WHIPS } from '../src/config/whips';
import { DURATION, FPS, WIDTH, HEIGHT } from '../src/config/video';
import { poseAt, screenVelocity } from '../src/lib/camera';
import { len, sub } from '../src/lib/vec';
import { wordCount } from '../src/lib/captions';

declare const process: { exit(code?: number): never };
let fail = 0;
const ok = (c: boolean, m: string) => {
  if (!c) fail++;
  console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`);
};

// 1. ordering / gaps
let gapsOk = true;
for (let i = 0; i < STOPS.length; i++) {
  const s = STOPS[i];
  if (s.to <= s.from) gapsOk = false;
  const n = STOPS[i + 1];
  if (n && n.from - s.to < 5) {
    gapsOk = false;
    console.log(`  gap too small ${s.id} -> ${n.id}: ${n.from - s.to}f`);
  }
}
ok(gapsOk, `stops ordered, every flight >= 5 frames (${STOPS.length} stops)`);
ok(TIMELINE.end >= DURATION - 1, `timeline covers the full ${DURATION} frames (ends ${TIMELINE.end})`);

// 2. continuity: no teleports at hold/flight joins
let maxJump = 0;
let where = 0;
for (let f = 1; f < DURATION; f++) {
  const d = len(sub(poseAt(TIMELINE, f).pos, poseAt(TIMELINE, f - 1).pos));
  if (d > maxJump) {
    maxJump = d;
    where = f;
  }
}
ok(maxJump < 3.5, `max per-frame camera step ${maxJump.toFixed(2)} units @ frame ${where} (<3.5)`);

// 3. loop seam
const a = poseAt(TIMELINE, 0);
const b = poseAt(TIMELINE, DURATION); // the pose the loop would play next (last frame is DURATION-1)
const seam = len(sub(a.pos, b.pos)) + len(sub(a.look, b.look));
ok(seam < 0.05, `loop seam error ${seam.toExponential(2)} (pose after the last frame == first frame pose)`);

// 4. per-flight peak speeds vs measured whips
console.log('\nflight                         frames  peak px/f @720w   (whips derived from flights)');
let flightsWithWhip = 0;
for (let i = 0; i < STOPS.length - 1; i++) {
  const s = STOPS[i];
  const n = STOPS[i + 1];
  let peak = 0;
  for (let f = s.to; f <= n.from; f++) {
    const [vx, vy] = screenVelocity(TIMELINE, f, WIDTH, HEIGHT);
    peak = Math.max(peak, Math.hypot(vx, vy));
  }
  const ws = WHIPS.filter((w) => w.end * FPS >= s.to && w.start * FPS <= n.from);
  if (ws.length) flightsWithWhip++;
  const wtxt = ws.map((w) => `${w.peak.toFixed(1)}s:${w.peakSpeed}->${(w.peakSpeed * 2).toFixed(0)}`).join(' ');
  const flag = peak > 350 ? '  WARN too fast? (tune poses/duration)' : '';
  console.log(`${(s.id + ' -> ' + n.id).padEnd(32)}${String(n.from - s.to).padStart(5)}  ${peak.toFixed(0).padStart(10)}        ${wtxt}${flag}`);
}
const unmatched = WHIPS.filter((w) => !STOPS.some((s, i) => STOPS[i + 1] && w.end * FPS >= s.to && w.start * FPS <= STOPS[i + 1].from));
ok(unmatched.length === 0, `every SFX whip falls inside a camera flight (${WHIPS.length - unmatched.length}/${WHIPS.length})`);
unmatched.forEach((w) => console.log(`  unmatched whip @${w.peak}s`));

// 5. captions
let capOk = true;
for (let i = 0; i < CUES.length; i++) {
  if (CUES[i].to <= CUES[i].from) capOk = false;
  if (i && CUES[i].from !== CUES[i - 1].to) capOk = false;
  if (CUES[i].lines.length > 2) capOk = false;
}
const words = wordCount(CUES);
ok(capOk, `${CUES.length} caption cues contiguous, <= 2 lines`);
console.log(`  words ${words}, ${(words / (DURATION / FPS)).toFixed(2)} words/s, mean cue ${((DURATION / FPS) / CUES.length).toFixed(2)} s`);

process.exit(fail ? 1 : 0);
