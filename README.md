# The Roast of Ethan 🐪🎄

A Christmas present in the form of a cartoon camel in a Santa hat. Tap the camel, or shake your phone, and it reads out a roast while a speech bubble shows the words.

## Run it

```bash
npm install
npm run dev
```

Open the address Vite prints. To try the shake on a phone, run `npm run dev -- --host` and open the network address. iOS only allows motion access over HTTPS, so the deployed site is the easiest way to test shaking.

## Recording the voices

Each roast has an `id` in `src/roasts.ts`, and its recording lives at `public/voices/<id>.mp3`. To record any lines that don't have a file yet:

```bash
AI_GATEWAY_API_KEY=your-key npm run voices
```

This uses ElevenLabs through Vercel AI Gateway (a few pence for the whole set). Add `-- --force` to re-record everything, and set `VOICE_ID` to try a different ElevenLabs voice.

## How it works

- `src/roasts.ts` holds the lines and a shuffle bag so nothing repeats until every roast has been heard. Add a line there to add a roast.
- `src/voice.ts` plays the recorded voices in `public/voices/` with the Web Audio API, and measures the loudness each frame so the camel's jaw moves with the words.
- `src/speech.ts` is the fallback: if a line has no recording, the browser reads it out with the Web Speech API.
- `src/shake.ts` listens to `devicemotion` and asks for permission on iOS 13+.
- `src/camel.ts` is the camel, drawn as inline SVG so CSS can move the jaw while it talks.
- The start screen exists because iOS only allows sound and motion after a tap.
