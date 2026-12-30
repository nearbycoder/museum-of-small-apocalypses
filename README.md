# Museum of Small Apocalypses

**Turn a volcano. Thaw a railway. Collect the laws of worlds that end.**

[Play in your browser](https://nearbycoder.github.io/museum-of-small-apocalypses/play/) · [Enter the museum](https://nearbycoder.github.io/museum-of-small-apocalypses/) · [Watch the 54-second trailer](https://nearbycoder.github.io/museum-of-small-apocalypses/media/trailer.mp4) · [Read the transcript](docs/media/transcript.txt)

[![A curator in a green coat watches a tiny volcano erupt under glass.](docs/media/poster.webp)](https://nearbycoder.github.io/museum-of-small-apocalypses/)

A single-player incremental game by [nearbycoder](https://github.com/nearbycoder). Work the night shift with Ada Vell and Pip, a very small brass courier. Something in the final delivery knows your name.

## Your first minute

1. Select Mount Cinder or press **Turn globe**. The spring winds for 12 seconds. One turn is enough.
2. Once you have five ash, choose Last Winter. Watch the station lights come on and keep the ticket.
3. Visitors pay curiosity. Open **Studies** and buy **Coiled spring** for 36, then **Pip the courier** for 72. In **Routes**, choose Mount Cinder as the sender and Last Winter as its destination.
4. Select the objective above the cabinet to go straight to the next job. **Journal → Field notes** has recipes, upgrade pairings and controls.

Each globe has a climate, four histories and a law. At 100% choose whether to file the world for its law, run it again with a different history or fuse its law into another globe. Only that exhibit starts over. Set your own clocks, recruit specialists and send a dose back along its route to build pressure.

The five acts lead to a playable mechanical puzzle, an ending and a morning shift. An endless set of tours rotates through the collection. House rules change the value of hand delivery, machinery and overflow. Look for eight postcards, 32 histories, eight visitor commissions and a small unlisted exhibit in the foyer.

## Try a different cabinet

There are **96 distinct studies** in eight departments. Twenty-one take additional ranks, giving 180 purchases in total. Select a node for its effect, price, prerequisites and available forecasts. A green light marks a new study you can afford. A department refund returns the full price of every rank.

- **Routes → Arrange** swaps exhibits at no cost. Connections follow the globe. A distant route waits until its destination is within reach again.
- **Routes → Plans** opens with the third globe. Save three arrangements and compare their next 30 seconds before switching. Plans preserve your current stocks, history, fusions and progress.
- **Routes → Switches** lets you control deliveries, winding, galas, filing, echoes and the pressure governor independently.
- **Archive → Histories** reveals a recipe for each missing outcome. Turn automatic filing off to reserve a finished world for a fusion or rerun.

## Controls

Every action has a visible control. No dragging, repeated tapping or timed key sequences are required.

| Action | Mouse or touch | Keyboard | Standard gamepad |
| --- | --- | --- | --- |
| Choose | Click or tap | Tab or arrows, then Enter | D-pad or left stick, then A |
| Previous or next control | Select directly | Shift+Tab or Tab | LB or RB |
| Return | Back or close | Escape | B |
| Choose a globe | Tap its glass | 1–8 in shelf order | LT or RT |
| Turn or file | Turn globe or File history | T | X |
| Pour | Pour material | F | Y |
| Follow the goal | Task above the cabinet | G | Focus then A |
| Pause | Pause icon | P | Start |
| Inspect, Studies, Routes | Corresponding buttons | I, R, C | Focus then A |
| Archive, Journal, Controls | Buttons or Journal | L, J, ? | Focus then A |
| Settings, mute | Gear or speaker | O, M | View or focus the speaker |
| Scroll menus | Wheel or swipe | Page Up or Page Down | Right stick, LT or RT |

Press a gamepad button to connect. Inside a menu, X focuses the main action, Y closes and left or right adjusts the selected slider. Some browsers require a tap or keypress to unlock audio. Settings include larger menu type, contrast, reduced motion, softer flashes, captions, individual music, effects and voice levels, and a lighter rendering mode.

## Saves and privacy

Progress is stored on this browser, on this origin. The museum needs no account and sends no game state to a server. The game has no analytics code. The website counts visitors, page views and play clicks anonymously. Use **Settings → Saves** to export a JSON file, import a file or pasted save, restore a checkpoint or start a new shift.

Two autosaves alternate. A separate checkpoint precedes major decisions including changes of plan, prestige, refunds, imports and restarts. Restoring it swaps the current shift into the checkpoint. A stale tab stops writing if it detects another copy. Export before clearing site data, changing browsers or moving to another device.

The cabinet suspends while hidden. The first two hours away count at 50% speed, rising to 100% with **Tickets in advance**. A recap reports the time and rewards after 30 seconds away. A paused cabinet stays paused. Import and undo give no additional offline credit.

## Run locally

The [published directory](docs/) is complete. A browser needs HTTP for module and WebAssembly loading. With a recent Node.js, run

```sh
npm start
```

Open [the local project path](http://127.0.0.1:41873/museum-of-small-apocalypses/). Set `PORT` for another local port. The server binds to the loopback interface. Deployment uses GitHub Pages from `main` and `/docs`. Relative links also work from another project directory.

## Build

The game rules are written in [Blood](https://blood-lang.org/) from [anomalyco/blood](https://github.com/anomalyco/blood). Install Blood **0.0.24**, a WebAssembly-capable Clang and `wasm-ld`, Node.js 22.12 or later and npm. The release was built with Node 26, LLVM 22 and the pinned Blood toolchain on macOS. On macOS the build looks for the versioned Homebrew LLVM and LLD paths. Set `BLOOD_CC` and `BLOOD_WASM_LD` to override them. Keep `BLOOD_CACHE_DIR` outside the source tree.

```sh
npm ci
npm run build
npm test
npm run bench
```

[The build](tools/build.sh) runs Blood checks and lint, compiles the freestanding module, generates the JavaScript field bindings from the Blood constants, emits the public manifests and copies the licensed fonts. The underlying invocation from the `sim` directory is

```sh
blood build sim --release --opt s --emit cdylib --target wasm32-unknown-unknown -o ../docs/play/game.wasm
```

- [sim](sim) owns all legal actions, progression, prices, loans, transfers, effects, clocks, studies, plans, tours, save validation and offline ticks. The module has zero imports. All state belongs to the current instance.
- [engine.js](docs/play/engine.js) binds the module. The browser handles drawing, controls, device preferences, local files and sound. Forecasts use the same simulation as play.
- [gallery.js](docs/play/gallery.js), [worlds.js](docs/play/worlds.js), [seasons.js](docs/play/seasons.js) and [objects.js](docs/play/objects.js) paint the cabinet and its moving dioramas.
- [studies.js](docs/play/studies.js) contains public study text and the three guide pairs. [catalog.js](docs/play/catalog.js) contains the exhibit writing.
- [test](test) contains deterministic playthroughs, simulation tests and browser drivers. See [testing](TESTING.md) for the full suite and its limits.

## Film and publication

The edited narration, original score, game sounds and all game assets needed to regenerate the trailer are included. Install FFmpeg with H.264, AAC, FLAC and the standard audio filters, then run

```sh
npx playwright install chromium webkit
npm run film
npm run qa:film
```

The [capture sheet](tools/takes.mjs) plays real actions in a browser. The [timeline](source/trailer/timeline.mjs), [title card](source/trailer/title.html), [mixer](tools/mix.mjs) and [editor](tools/edit.mjs) create the two MP4s. Captures can vary slightly with browser graphics and font rasterisation. The command also replaces the eight gameplay stills and the unscored [press shot](press/gameplay.mp4). Keep the [English captions](docs/media/trailer.vtt) and [transcript](docs/media/transcript.txt) in sync when editing speech or timing.

See the [spoiler-light integration guide](INTEGRATION.md) for the public file map and [media credits](MEDIA.md) for production notes and attribution. Code and documentation use the [MIT licence](LICENSE). Original media is offered under CC BY 4.0 to the extent rights are held. Fonts carry their own SIL OFL texts.

[Buy nearbycoder a coffee](https://buymeacoffee.com/nearbycoder)
