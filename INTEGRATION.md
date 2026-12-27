# Museum of Small Apocalypses

**Turn a volcano. Thaw a railway. Collect the laws of worlds that end.**

[Entrance](https://nearbycoder.github.io/museum-of-small-apocalypses/) · [Direct play](https://nearbycoder.github.io/museum-of-small-apocalypses/play/) · [Source](https://github.com/nearbycoder/museum-of-small-apocalypses) · [Support](https://buymeacoffee.com/nearbycoder)

## Short description

The night shift is yours. Each snow globe in this Art Deco museum holds a working disaster. Pour volcanic ash into a frozen railway, give Pip the brass courier a route and lend the laws of finished worlds to their neighbours. Ada Vell, the night attendant, has one last delivery for you.

Single-player incremental strategy and discovery. Free in the browser. No sign-in, ads or tracking code. Supports touch, mouse, keyboard and standard gamepads. Sound begins after a gesture. There are 96 distinct studies across eight departments, 21 repeatable studies, eight globes, 32 histories and an endless morning shift after the story.

## Machine-readable handoff

Use [release.json](https://nearbycoder.github.io/museum-of-small-apocalypses/release.json) as the public asset index. Resolve each local path against the manifest URL. Keep the project directory in the URL.

```js
const manifest = new URL('https://nearbycoder.github.io/museum-of-small-apocalypses/release.json')
const game = await (await fetch(manifest)).json()
const playURL = new URL(game.play, manifest)
const screenshots = game.screenshots.map(path => new URL(path, manifest))
```

The [study list](https://nearbycoder.github.io/museum-of-small-apocalypses/upgrades.json) contains the title and an array called `upgrades`. Each study has a stable string ID, branch, name and description, generated from the player-facing text. Repeat ranks have no separate entries. The [three verified pairs](https://nearbycoder.github.io/museum-of-small-apocalypses/guide-pairs.json) use those same IDs. Join on the string, including the valid ID `"0"`.

Link to the direct play URL at the original origin so returning curators keep their progress. The game also accepts a local JSON save under Settings → Saves. No query parameter or parent-page messaging is needed.

## Editorial assets

| Use | Asset |
| --- | --- |
| Clean key art | [Text-free cover](https://nearbycoder.github.io/museum-of-small-apocalypses/art/concept.webp). Keep the globe on the right and the attendant at the lower right in a crop. |
| Game in motion | [Main trailer](https://nearbycoder.github.io/museum-of-small-apocalypses/media/trailer.mp4) · [720p rendition](https://nearbycoder.github.io/museum-of-small-apocalypses/media/trailer-720.mp4) · [Poster](https://nearbycoder.github.io/museum-of-small-apocalypses/media/poster.webp) |
| Access | [English WebVTT](https://nearbycoder.github.io/museum-of-small-apocalypses/media/trailer.vtt) · [Descriptive transcript](https://nearbycoder.github.io/museum-of-small-apocalypses/media/transcript.txt) |
| Voice | [Ada Vell](https://nearbycoder.github.io/museum-of-small-apocalypses/audio/welcome.mp3), “Good evening, Curator. Do turn the volcano. It’s been sulking.” Dry in-game line without backing music. |
| Press footage | [Download the clean shot](https://raw.githubusercontent.com/nearbycoder/museum-of-small-apocalypses/main/press/gameplay.mp4). One uninterrupted 7.8-second shot at 1920 × 1080, H.264, 30 fps, silent. The first 5.9 seconds include the turn, eruption, ash in flight and the thaw. |
| Press sound | [Spring](https://nearbycoder.github.io/museum-of-small-apocalypses/audio/wind.mp3) at 0.33 s, [eruption](https://nearbycoder.github.io/museum-of-small-apocalypses/audio/erupt.mp3) at 0.57 s, [pour](https://nearbycoder.github.io/museum-of-small-apocalypses/audio/pour.mp3) at 3.60 s, [thaw](https://nearbycoder.github.io/museum-of-small-apocalypses/audio/thaw.mp3) at 4.06 s, [train](https://nearbycoder.github.io/museum-of-small-apocalypses/audio/train.mp3) at 4.93 s. These are unattenuated game cues. Mix under narration. |

Both trailer renditions run for 54 seconds and have H.264 video with stereo AAC. For an external player using the English track, put `crossorigin="anonymous"` on the video before assigning its source. Offer a transcript link and allow the viewer to start the video. Prefer the lighter file on small screens.

### Gameplay stills in manifest order

1. [Ash in flight](https://nearbycoder.github.io/museum-of-small-apocalypses/media/ash.webp) · Mount Cinder sends its first dose to a frozen railway.
2. [Last Winter](https://nearbycoder.github.io/museum-of-small-apocalypses/media/express.webp) · A train crosses the thawed viaduct beneath the northern lights.
3. [Pip’s first route](https://nearbycoder.github.io/museum-of-small-apocalypses/media/delivery.webp) · A clockwork courier carries a glowing parcel between globes.
4. [Singing glass](https://nearbycoder.github.io/museum-of-small-apocalypses/media/choir-study.webp) · The Glassworks research tree and its final study.
5. [A chorus](https://nearbycoder.github.io/museum-of-small-apocalypses/media/chorus.webp) · Four neighbouring disasters respond to a matching pour.
6. [A history complete](https://nearbycoder.github.io/museum-of-small-apocalypses/media/filing.webp) · A tiny crown and three choices for a finished world.
7. [A loan](https://nearbycoder.github.io/museum-of-small-apocalypses/media/loan.webp) · High Tide borrows the volcano’s law.
8. [The collection](https://nearbycoder.github.io/museum-of-small-apocalypses/media/all-worlds.webp) · Eight active miniature worlds in the illuminated cabinet.

The cover and the first three stills are good introductory choices. The film teases a final delivery. Leave its solution, the attendant’s destination and the foyer secret for the player.

[Media credits and attribution](MEDIA.md) · [MIT code licence](LICENSE)
