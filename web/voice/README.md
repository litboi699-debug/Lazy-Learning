# Voice Engine — Nutmeg pilot
Pilot data: Cambridge 15 / Test 1 / Passage 1. Other passages have no voice manifest and do not show Voice Mode. Existing passage text is canonical; only a voice manifest pointer was added. Voice is off by default. Question narration is reserved (disabled).

## Editable modules
- engine/audio-player.js: one media element, play/seek/stop, clock and paragraph completion.
- engine/line-navigation.js: determine first stable token of a clicked visual line from current layout.
- engine/word-sync.js: lookup timing by token or playback time.
- engine/word-illumination.js: changes spoken word classes only.
- engine/voice-animation.css: white glow, halo, radius and transition editable without touching playback.
- engine/voice-loader.js: load and validate passage manifest and timing data.
- engine/voice-engine.js: Practice Mode adapter; one toggle, paragraph speaker buttons, click a line to start/restart there. Drag to select text for Highlight/Clear. Existing folds/deletions are displayed as original wording while voice is on and restored when it is off; no annotations are erased. On paragraph end, switching or leaving, stop and clear illumination.

The current repository has no implemented Exam Mode switch. When it is introduced, the shared mode controller must expose parent.getReadingMode() returning 'exam' for exams and call the iframe's setVoicePracticeAllowed(false) on entry / true on return to practice. This hides the voice control and stops playback without a separate engine. No question narration is enabled.

## Passage asset contract
web/voice/cambridge/book-XX/test-YY/passage-ZZ/
- manifest.json (version, stable passage ID, relative clip names, source offsets, duration in milliseconds, paragraph token counts and SHA-256 of exact canonical text)
- timings.json (array of per-paragraph arrays, each word entry [startMs, endMs, tokenIndices]; times relative to the corresponding clip; punctuation not separately spoken)
- paragraph-01.mp3 … paragraph-NN.mp3

Add only the voice.manifest path in the corresponding content JSON after validation. A changed text hash prevents playback of mismatched data. No per-passage JavaScript. The build copies MP3s into Cloudflare static assets, not the Worker JS bundle. Local development serves byte ranges; future audio/CDN hosting can use absolute URLs in the manifest without altering the player.

## Manual workflow
1. Provide the full MP3 and the exact passage text. Verify against current content.
2. Use forced speech-to-text alignment to derive spoken token timings. Cut at validated silence between paragraphs; convert timings to paragraph-relative milliseconds. Do not use evenly spaced guessed timestamps.
3. Validate source hashes, vocabulary/numeric pronunciations, timing monotonicity, token coverage, and decode all clips. Listen at paragraph boundaries and sample line starts and word illumination before approving.
4. Add the independent passage package and manifest pointer. Build and run npm test.
5. In the browser, sign in > Reading > Cambridge 15 > Test 1 > Passage 1. Toggle Voice Mode. Click line five; it must start there and continue until paragraph end. Click a different line, click the same line, switch paragraphs and turn Voice Mode off. Drag-select for Highlight/Clear. Confirm original annotations restore, no voice in other passages, and playback stops when navigating away.

## Pilot alignment
The supplied 401.87-second recording was acoustically forced-aligned with a local English PocketSphinx model and the exact canonical text (878 spoken groups, including compound and formatted numerical tokens). Paragraph cuts lie between aligned last/first words; files were re-encoded as 44.1 kHz mono 128 kbps MP3. Automated alignment is an estimate, especially for proper names, year/number pronunciation, and short words. Final listening and browser validation are required before production activation.

## Future n8n workflow
Upload exact text > generate once using an authorized voice and API > retain the audio and alignment response or use a forced aligner > split into paragraphs > build the same manifest/timings > validate and stage a single passage > human listening/UX review > merge. No API keys or synthesis requests belong in the browser. Store audio externally as the library grows.
