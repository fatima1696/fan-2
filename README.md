# A fan cools you, not the room (Remotion + @remotion/three)

Built with the `diorama-explainer-remotion` skill. 34.2 s, 720x1280 @ 30 fps (render `--scale=1.5` for 1080x1920). Loops seamlessly.

```
npm install
npm run validate   # camera continuity, loop seam, flight speeds, caption cues
npm run dev        # Studio. SHOW_DEBUG=true in src/Video.tsx while tuning camera poses
npm run still      # smoke-test headless WebGL
npm run render
```

## Re-timing to your voiceover (one place)
`src/config/script.ts` drives captions, camera, prop animation and SFX. Until you have a VO, sentence starts are
estimated at 2.8 words/s + 0.2 s gap. Measure each of the 11 sentence starts in your recording and paste them
into `OVERRIDE_STARTS`.

## Story -> shots
| Lines | Shot |
|---|---|
| 1 | Hero: desk fan, blades turning, breeze particles streaming across the desk |
| 2 | Room thermometer: reads 24.0 C and stays there |
| 3 | Behind the fan: orange shimmer rises off the motor, thermometer ticks to 24.2 C |
| 4 | Wide: the question, fan on the left, skin sample on the right |
| 5 | Cutaway skin sample (epidermis / dermis / fat): a warm orange layer thickens right at the surface |
| 6 | The breeze sweeps the warm layer away to the right |
| 7 | Macro: a thin glossy film and droplets of sweat |
| 8 | Droplets shrink into white vapor, carried off faster by the breeze |
| 9 | Orange "heat" particles leave with the vapor; the skin colour and SKIN readout cool (33.0 -> 31.4 C) |
| 10 | Back at the thermometer: still 24 C. You are cooler, the room is not |
| 11 | Pull back wide, then push in to the opening shot (loop) |

## Fact check notes (physics, no search needed, but know the edges)
- All the electrical power a fan uses ends up as heat in the room, so the air is not cooled; it warms slightly.
- Moving air thins the warm boundary layer at the skin (more convective heat loss, if the air is cooler than your skin)
  and speeds evaporation of sweat. Evaporation is usually the bigger effect when you are sweating.
- Edge cases worth one extra line if you want it: in very humid air evaporation is weak, and when the air is hotter
  than skin (roughly 35 C and up) a fan can add heat by convection. "Turn it off when you leave the room" is the
  natural closer. The readouts (33.0 -> 31.4 C skin, 24.0 -> 24.2 C room) are illustrative, not measured.

## Known limits
Scene components are syntax-checked only (three/Remotion not installed in the build environment): expect a Studio
tuning pass (lighting, poses, particle density). Audio is not included: narration at `public/audio/vo.mp3`, SFX
filenames in `src/config/sfx.ts`, then set `ENABLE_AUDIO` in `src/Video.tsx`. Pill colour and caption style come from
the reference channel; change `C.pill` for your own brand. GitHub Actions: `ci.yml` (typecheck + validate) and a
manual `render.yml`.

## Troubleshooting: "Error creating WebGL context"
That means the browser has no usable WebGL. Try in order:
1. Rendering (`npm run still` / `render`): run `npm run still:cpu` (software WebGL via `--gl=swangle`). If that works,
   use `npm run render:cpu`. Always the right choice on servers, Docker, WSL, VMs and CI.
2. Studio (`npm run dev`): this is your normal browser. Turn on hardware acceleration (Chrome: Settings > System >
   "Use graphics acceleration when available"), restart, and check `chrome://gpu` shows WebGL as enabled.
3. Still failing: `npx remotion browser ensure`, update GPU drivers, or on Linux install `libgbm1 libnss3` and the
   other Chrome libraries. `REMOTION_GL=egl` or `angle-egl` can help on some GPU Linux boxes.
