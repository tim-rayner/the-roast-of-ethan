# The Roast of Ethan 🐪🎄

A Christmas present in the form of a cartoon camel in a Santa hat. Tap the camel, or shake your phone, and it reads out a roast while a speech bubble shows the words.

## Run it

```bash
npm install
npm run dev
```

Open the address Vite prints. To try the shake on a phone, run `npm run dev -- --host` and open the network address. iOS only allows motion access over HTTPS, so the deployed site is the easiest way to test shaking.

## How it works

- `src/roasts.ts` holds the lines and a shuffle bag so nothing repeats until every roast has been heard. Add a line there to add a roast.
- `src/speech.ts` wraps the Web Speech API and picks a British voice where the device has one.
- `src/shake.ts` listens to `devicemotion` and asks for permission on iOS 13+.
- `src/camel.ts` is the camel, drawn as inline SVG so CSS can move the jaw while it talks.
- The start screen exists because iOS only allows sound and motion after a tap.
