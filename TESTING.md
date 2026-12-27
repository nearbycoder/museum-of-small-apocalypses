# Reproducing the release checks

Use the toolchain in [README](README.md). Install FFmpeg and ffprobe and make Chromium and WebKit available to the pinned Playwright package. The test drivers launch their own HTTP servers on ephemeral loopback ports. They serve the actual release under `/museum-of-small-apocalypses/` and close the servers on completion.

```sh
npm ci
npx playwright install chromium webkit
npm run build
npm run qa:all
git diff --exit-code -- docs
```

A clean build regenerates the compiled module, ABI, fonts and JSON guides. The site also includes the game artwork, recordings, captions and finished videos. An independent `npm run film` replaces the rendered media from the capture sheet and edited stems. Expect small visual differences between rendering environments.

## Rules and pacing

The tests call the real zero-import WebAssembly module compiled from [sim](sim). The timing driver starts a new game and uses only accepted player actions and half-second simulation steps. No money, study or achievement is injected. An isolated effect test varies a single learned state in a purpose-built fixture. Reachability is checked separately through gameplay.

The following are game-clock measurements from [the benchmark](test/campaign.mjs), in minutes and seconds. They measure rules and pacing under deterministic decisions. Reading, puzzle solving, experiments, pauses and time away will affect a human playthrough.

| Strategy | First artifact | First study | First courier arrival | Story ending | Four tours complete | All 96 studies owned |
| --- | --- | --- | --- | --- | --- | --- |
| Couriers | 0:03 | 0:15 | 0:59 | 32:15 | 34:51 | 56:21 |
| Visitors | 0:03 | 0:15 | 0:43 | 24:39 | 28:43 | 43:58 |
| Horology | 0:03 | 0:15 | 0:59 | 40:11 | 42:23 | 62:53 |
| Leisurely | 0:03 | 0:18 | 1:18 | 41:33 | 46:33 | 70:48 |

The visitors strategy recruits specialists and invests in gala income. Couriers prioritise routes and branching deliveries. Horology shares time between globes. The leisurely driver makes decisions at 15-second intervals. Other drivers consider actions every four seconds. A decision can include several legal actions. After the fourth tour the shopping driver buys one rank of every remaining study. Separate tests buy all 180 ranks.

`npm test` covers 125 test cases, including a separate behaviour probe for each named node, all 32 histories without selecting a print, eight commissions, eight postcards, all three published guide pairs, full refunds, dormant and recalled plans, cross-checked save fields and 5,000 random action attempts. One late-game run finishes 32 additional tours at full research to exercise every mode at every destination.

## Browser tests

| Command | Coverage |
| --- | --- |
| `npm run qa` | Ten paths through the actual game interface, from a blank browser to the puzzle, credits and first morning tour. Every accepted action is checked against the full state from a second instance. |
| `npm run qa:controls` | Keyboard shortcuts, help focus and scrolling, D-pad and analog directions, triggers, focus prompts, audio slider control, controller reconnect, small-screen plan previews and express dispatch. |
| `npm run qa:shop` | Purchase all 180 ranks and return all eight departments in Chromium touch, WebKit mouse and Chromium controller runs. Starting funds are earned through the campaign and its clocks. |
| `npm run qa:saves` | Download and import, paste, rejection, restart, undo, second-tab conflicts, corrupt or unavailable storage, pausing and a simulated 12-hour absence in Chromium and WebKit. |
| `npm run qa:sound` | Check actual Web Audio output with an analyser. Verify gesture unlock, ducking, mute, gain controls, caption and assist settings and background suspension. |
| `npm run qa:assets` | Decode 40 game audio files and 12 trailer stems, check sample rates and metadata, decode 11 illustration plates and the poster, compare eight full-size gameplay stills. |
| `npm run qa:foyer` | Test the entrance, hidden exhibit, screenshots, film dialog and navigation across 18 viewport sizes per browser engine, plus controller entry. |
| `npm run qa:layout` | Measure the game at 15 sizes from 320 × 568 to 2560 × 1080, including short landscapes, with 11 campaign states and two text/contrast settings. Examine hit targets, coverage, bounds, menu overflow and selection. |
| `npm run qa:access` | Run axe-core on 164 Chromium views across desktop, phone portrait and short landscape sizes. Check the entrance, player, all study departments, menus, puzzle, credits and postgame. |
| `npm run qa:film` | Decode both complete MP4s and the silent press shot. Verify fast start, frame count, sound, caption timing, text, seeking, switching resolutions, continuous playback and replay. |

[The browser route](test/path.mjs) uses a deliberate hands-off strategy. It records 66 state comparisons per run. Chromium uses mouse at 1440 × 900, phone touch at 390 × 844, keyboard at 1280 × 800 and gamepad at 1366 × 768. WebKit uses mouse at 1280 × 720 and touch at 820 × 1180. The first study is at 17 seconds, the first route at 44 seconds and the ending at 44 minutes 31 seconds.

Four more runs combine larger text, higher contrast and reduced motion. They use WebKit touch at 320 × 568 and 844 × 390, Chromium touch at 568 × 320 and a simulated Chromium gamepad at 768 × 1024. A separate `npm run qa -- chrome` runs a keyboard playthrough with the same settings at 1366 × 768 if Google Chrome is installed. All runs use temporary browser profiles.

The gameplay tests control the animation clock, use real DOM focus and hit-tested pointer events, and compare saves after each action. The player and sound tests use wall-clock playback. The gamepad shim supplies a standard mapping through the browser interface. Phone and tablet viewports, touch and controllers are **emulated**. These results do not represent physical hardware testing, Safari on an iPhone or a Firefox certification. The local Firefox launcher failed before the game loaded, so Firefox is outside this matrix.

The accessibility driver loads axe-core only in a local test browser and fails on any reported violation or page error. The film test also checks that the captions button’s accessible name begins with the visible “CC” and that its pressed state tracks the English captions. These automated checks cover a subset of accessibility concerns. Hands-on testing with screen readers and voice control is still valuable.

## Film

The main and web renditions are 54 seconds each at 30 frames per second with 19 timed English caption cues. The finished mix measures approximately −15.3 LUFS integrated and −2.2 dBTP. The press edit has 234 frames with no audio stream. The [camera driver](tools/camera.mjs) captures each frame of the production game at its intended clock time. No development switch is shipped.

For optional screenshots use `node test/viewports.mjs --shots --quick` and `node test/foyer.mjs --shots`. Review files go to the ignored `.work` directory.
