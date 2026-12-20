import "./style.css";
import { camelSvg } from "./camel.ts";
import { RoastBag, roasts } from "./roasts.ts";
import { speak, speechSupported, stopSpeech, unlockSpeech } from "./speech.ts";
import { VoicePlayer } from "./voice.ts";
import { enableShake } from "./shake.ts";

const app = document.querySelector<HTMLDivElement>("#app")!;

app.innerHTML = /* html */ `
  <div class="backdrop" aria-hidden="true">
    <div class="glow glow-a"></div>
    <div class="glow glow-b"></div>
    <div class="glow glow-c"></div>
    <div class="snow"></div>
  </div>

  <main class="screen">
    <header class="nav">
      <div>
        <p class="eyebrow">Merry Christmas</p>
        <h1 class="large-title">The Roast of Ethan</h1>
      </div>
      <span class="counter glass" aria-live="polite">0 of ${roasts.length}</span>
    </header>

    <section class="chat" aria-label="What the camel says">
      <div class="bubble" role="status" aria-live="polite">
        <p class="bubble-text">Alright Ethan. Tap me, or give your phone a good shake. If you dare.</p>
      </div>
    </section>

    <div class="camel-stage">
      <button class="camel-button" type="button" aria-label="Roast Ethan">${camelSvg}</button>
    </div>

    <footer class="toolbar glass">
      <button class="roast-button" type="button">Roast him</button>
      <p class="hint">or tap the camel, or shake your phone</p>
    </footer>
  </main>

  <div class="start" role="dialog" aria-modal="true" aria-labelledby="start-title">
    <div class="sheet glass">
      <div class="app-icon" aria-hidden="true">${camelSvg}</div>
      <p class="start-tag">Merry Christmas, Ethan</p>
      <h2 id="start-title">Your camel friends have a few things to say about you</h2>
      <button class="start-button" type="button">Let's go</button>
      <p class="start-note">Turn your sound up first 🔊</p>
    </div>
  </div>
`;

const bubble = app.querySelector<HTMLDivElement>(".bubble")!;
const bubbleText = app.querySelector<HTMLParagraphElement>(".bubble-text")!;
const camelButton = app.querySelector<HTMLButtonElement>(".camel-button")!;
const hint = app.querySelector<HTMLParagraphElement>(".hint")!;
const start = app.querySelector<HTMLDivElement>(".start")!;
const startButton = app.querySelector<HTMLButtonElement>(".start-button")!;
const roastButton = app.querySelector<HTMLButtonElement>(".roast-button")!;
const counter = app.querySelector<HTMLSpanElement>(".counter")!;

let heard = 0;

const bag = new RoastBag(roasts);
const voice = new VoicePlayer();

/** The roast after this one, picked early so its recording can preload. */
let upNext = bag.next();

async function roast(): Promise<void> {
  const line = upNext;
  upNext = bag.next();
  voice.preload(upNext.id);

  heard++;
  counter.textContent = `${((heard - 1) % roasts.length) + 1} of ${roasts.length}`;
  navigator.vibrate?.(30); // a little haptic tap where the phone supports it

  bubbleText.textContent = line.text;
  bubble.classList.remove("pop");
  void bubble.offsetWidth; // restart the pop animation
  bubble.classList.add("pop");

  camelButton.classList.remove("bounce");
  void camelButton.offsetWidth;
  camelButton.classList.add("bounce");

  stopSpeech();
  camelButton.classList.remove("talking", "lipsync");

  const played = await voice.play(line.id, {
    onStart: () => camelButton.classList.add("lipsync"),
    onLevel: (level) => camelButton.style.setProperty("--jaw", `${Math.round(level * 22)}deg`),
    onEnd: () => {
      camelButton.classList.remove("lipsync");
      camelButton.style.setProperty("--jaw", "0deg");
    },
  });

  // No recording for this line: let the browser read it out instead.
  if (!played && bubbleText.textContent === line.text) {
    speak(line.text, {
      onStart: () => camelButton.classList.add("talking"),
      onEnd: () => camelButton.classList.remove("talking"),
    });
  }
}

camelButton.addEventListener("click", () => void roast());
roastButton.addEventListener("click", () => void roast());

startButton.addEventListener("click", async () => {
  // Both of these must happen inside the tap for iOS to allow them.
  voice.unlock();
  voice.preload(upNext.id);
  unlockSpeech();
  const shakePromise = enableShake(() => void roast());

  start.classList.add("hidden");

  const shake = await shakePromise;
  if (shake !== "enabled") hint.textContent = "or tap the camel";
  if (!speechSupported) hint.textContent += " (this browser can't talk, so read along)";

  void roast();
});

// A bit of falling snow.
const snow = app.querySelector<HTMLDivElement>(".snow")!;
for (let i = 0; i < 28; i++) {
  const flake = document.createElement("span");
  flake.textContent = "❄";
  flake.style.left = `${Math.random() * 100}%`;
  flake.style.animationDuration = `${6 + Math.random() * 8}s`;
  flake.style.animationDelay = `${-Math.random() * 14}s`;
  flake.style.fontSize = `${6 + Math.random() * 10}px`;
  flake.style.opacity = `${0.25 + Math.random() * 0.45}`;
  snow.appendChild(flake);
}
