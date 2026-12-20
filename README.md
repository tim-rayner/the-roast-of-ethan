# The Roast of Ethan 🐪🎄

A Christmas present in the form of a cartoon camel in a Santa hat. Tap the camel, or shake your phone, and it reads out a roast while a speech bubble shows the words.

## Run it

```bash
npm install
npm run dev
```

Open the address Vite prints. To try the shake on a phone, run `npm run dev -- --host` and open the network address. iOS only allows motion access over HTTPS, so the deployed site is the easiest way to test shaking.

## Recorded voices

The roasts are spoken by a goofy ElevenLabs voice ("Dave", cheeky British) rather than the browser's robot voice. Each roast's `say` text carries ElevenLabs v3 audio tags such as `[giggles]` for the delivery, and the app plays it back 12% faster for a cartoon pitch. `api/voice.ts` is a Vercel Function: the first time a roast is played it records it through Vercel AI Gateway and saves the MP3 in Vercel Blob, and after that it serves the saved file. Changing a roast's text re-records it, because the file name includes a hash of the text.

There are no API keys to manage: AI Gateway accepts the deployment's OIDC token, and Blob uses the `BLOB_READ_WRITE_TOKEN` Vercel adds to the project. Locally, `npm run dev` has no `/api`, so the app falls back to browser speech; use `vercel dev` to run the function too.

## How it works

- `src/roasts.ts` holds the lines and a shuffle bag so nothing repeats until every roast has been heard. Add a line there to add a roast.
- `src/voice.ts` plays the recordings from `/api/voice` with the Web Audio API, and measures the loudness each frame so the camel's jaw moves with the words.
- `src/speech.ts` is the fallback: if a line has no recording, the browser reads it out with the Web Speech API.
- `src/shake.ts` listens to `devicemotion` and asks for permission on iOS 13+.
- `src/camel.ts` is the camel, drawn as inline SVG so CSS can move the jaw while it talks.
- There is no start screen: the first tap on the camel or the button switches on sound and shake detection, because iOS only allows those after a tap.
