# Sound direction

The museum sounds as if an orchestra is rehearsing two rooms away. Each world gets a foreground sound big enough for its story and small enough to belong on a desk.

All recorded music, voices, hall ambience and effects were created for this project with OpenAI Sound. The following are production notes for recreating or replacing cues. They describe the direction, not a recipe for generating an identical performance.

## Score

| Recording | Direction and use |
| --- | --- |
| [After Closing](../docs/audio/night.mp3) | A slow, curious noir chamber piece. Celesta against the low wood of a bass clarinet, the pulse of a double bass and an occasional suspended chord. First music at the desk. |
| [The Long Shift](../docs/audio/afterhours.mp3) | A more mobile chamber piece for the busy floor. Plucked figures, low reeds, delicate clockwork accents and space for speech. Alternates with After Closing. |
| [Room Zero](../docs/audio/roomzero.mp3) | A quieter, unsettled space with distance between attacks. The brass clock and the attendant should feel very close. |
| [The First Morning](../docs/audio/platform.mp3) | Warm, spare release at the platform. Play through to the end before the night programme returns. |
| [Trailer score](trailer/stems/score.flac) | A separate instrumental performance. Build from the sound of a small music box to a rush of orchestral motion, open a pocket of silence around the crate, then let the theme bloom. |

## Performances

Ada Vell is an elderly night attendant. Her voice is dry, exact, measured and affectionate. She means every word about the budget. Leave the emotion in the pauses when she talks about the station. Pip is a much brighter, quick and punctilious mechanical courier with a proud little voice. Both are original synthetic performances.

The [speech catalogue](../docs/play/audio.js) contains the 23 spoken lines and character assignments. The [trailer edit](trailer/timeline.mjs) lists all 11 narration cues. Listen to the [clean welcome](../docs/audio/welcome.mp3) or use Journal → Voices to replay speech encountered in the game.

## Effects and mix

A separate quiet hall bed supports the music. One Foley session provided the glass clink, toast, key winding, stamp and ringing chime. A second supplied the eruption, pour, thaw, train, wave and electrical storm. The short clock cue is a cut from Room Zero.

The production cut list is in [cues.mjs](../tools/cues.mjs). It documents trim points, joins, high-pass filtering, loudness measurement, peak headroom, fades and encoding. All finished in-game masters are in [docs/audio](../docs/audio). The optional ingest tools refer to the original working WAVs. Those unused recording sessions and model data are private and are unnecessary for either build.

The browser streams the long score, decodes short cues on demand and sends music, speech and effects through separate gain controls and a shared compressor. A voice brings the music down and slightly reduces the effects. The mouth of the speaker responds to the speech signal. On a muted shift, captions use a reading timer. Reduced motion keeps the portrait still.

The [film mixer](../tools/mix.mjs) uses the supplied edited FLACs and the game effects. It normalises the dialogue, places sounds at their screen positions and ducks the score against a separate copy of the voice track. The [film test](../test/film.mjs) decodes both MP4s, measures integrated level and true peak, and checks spoken words against the captions and transcript.
