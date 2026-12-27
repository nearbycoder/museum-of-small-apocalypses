# Credits and licences

**Museum of Small Apocalypses** is a game by nearbycoder, made with OpenAI Codex. The museum, characters, writing, mechanics, production artwork, recordings and film were created for this project.

## Code and writing

The Blood simulation, compiled game module, JavaScript, HTML, CSS, tools, tests, documentation and source text are offered under the [MIT licence](LICENSE). The site uses native browser APIs and serves all required game files from its own directory. No external game code, game sprites, game music or tracking SDKs are bundled.

## Pictures, performances and film

To the extent nearbycoder holds rights in the original media, nearbycoder licenses them under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). This covers the illustrations and emblem in [docs/art](docs/art), the sound masters in [docs/audio](docs/audio), screenshots, poster, trailer, captions and transcript in [docs/media](docs/media), the [silent press clip](press/gameplay.mp4) and the [edited trailer stems](source/trailer/stems). No exclusive rights are asserted in material outside copyright. This grant does not extend to third-party fonts, software or referenced materials.

When reusing media, credit the project, link the source and licence, and indicate changes. Example credit

> Museum of Small Apocalypses by nearbycoder, [source](https://github.com/nearbycoder/museum-of-small-apocalypses), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Illustration plates made with OpenAI ImageGen. Music, effects and synthetic voices made with OpenAI Sound.

- The concept plate established the palette. Separate landscape atlases, a hall, plinth, portraits, artifacts and story plates were generated with OpenAI ImageGen. The running game draws and animates its cabinet, globes, trains, crowds, couriers, atmosphere and optical effects in code. See [illustration direction and prompts](source/art-direction.md).
- Ada Vell and Pip are fictional characters with synthetic performances. The four in-game scores, trailer music, hall ambience, sound effects, character voices and narration were generated for this game with OpenAI Sound. See the [sound notes](source/sound.md) and [trailer timeline](source/trailer/timeline.mjs).
- The trailer and press shot use this project's own playfield. Screen captures, the title card, Foley, narration, camera movements and edit are reproducible from the repository. Model sessions and unused takes are excluded.

## Fonts

The following unmodified Latin WOFF2 files are distributed with their SIL Open Font License 1.1 texts. [The font copier](tools/fonts.mjs) selects them from the pinned Fontsource packages.

| Family | Credit | Files |
| --- | --- | --- |
| Cinzel | The Cinzel Project Authors | [Variable](docs/fonts/cinzel.woff2) · [OFL](docs/fonts/cinzel-OFL.txt) |
| Cinzel Decorative | Natanael Gama | [Bold](docs/fonts/cinzel-decorative.woff2) · [OFL](docs/fonts/cinzel-decorative-OFL.txt) |
| Cormorant Garamond | The Cormorant Project Authors | [Variable](docs/fonts/cormorant-garamond.woff2) · [Italic](docs/fonts/cormorant-italic.woff2) · [OFL](docs/fonts/cormorant-garamond-OFL.txt) |
| DM Sans | The DM Sans Project Authors | [Variable](docs/fonts/dm-sans.woff2) · [OFL](docs/fonts/dm-sans-OFL.txt) |

## Tools

[Blood](https://blood-lang.org/), LLVM, Node.js, Playwright with its test browsers, axe-core, Sharp and FFmpeg are used during development. Refer to their respective distributions for licences. Tool binaries are not redistributed in this project. The OpenGame Game UI Database was used for reference during interface design. Links are recorded in the [art notes](source/art-direction.md).
