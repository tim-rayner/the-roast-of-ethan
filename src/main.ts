import "./style.css";
import { camelSvg } from "./camel.ts";
import { RoastBag, roasts } from "./roasts.ts";
import { speak, speechSupported, stopSpeech, unlockSpeech } from "./speech.ts";
import { VoicePlayer } from "./voice.ts";
import { enableShake } from "./shake.ts";

const app = document.querySelector<HTMLDivElement>("#app")!;

app.innerHTML = /* html */ `
  <div class="backdrop" aria-hidden="true">
    <div class="snow"></div>
  </div>

  <main class="screen">
    <header class="nav">
      <div>
        <p class="eyebrow">A Christmas roast for</p>
        <h1 class="large-title">Ethan</h1>
      </div>
      <span class="counter" aria-live="polite">0 of ${roasts.length}</span>
    </header>

    <section class="chat" aria-label="What the camel says">
      <div class="bubble" role="status" aria-live="polite">
        <p class="bubble-text">Merry Christmas, Ethan! Your camel friends have a few things to say about you.</p>
        <p class="bubble-note">🔊 Take your phone off silent and turn the volume right up, then tap me. After that, just shake your phone for more. If you dare.</p>
      </div>
    </section>

    <div class="camel-stage">
      <button class="camel-button" type="button" aria-label="Roast Ethan">${camelSvg}</button>
    </div>

    <footer class="toolbar">
      <button class="roast-button" type="button">Let's go</button>
      <p class="hint">Sound on and volume up first</p>
    </footer>
  </main>
`;

const bubble = app.querySelector<HTMLDivElement>(".bubble")!;
const bubbleText = app.querySelector<HTMLParagraphElement>(".bubble-text")!;
const camelButton = app.querySelector<HTMLButtonElement>(".camel-button")!;
const hint = app.querySelector<HTMLParagraphElement>(".hint")!;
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

let started = false;

/**
 * The first tap does the setup that iOS only allows inside a tap (audio and
 * motion permission), swaps the intro for the first roast, then every tap
 * after that is just another roast.
 */
async function onTap(): Promise<void> {
  if (started) {
    void roast();
    return;
  }
  started = true;

  // These must happen inside the tap for iOS to allow them.
  voice.unlock();
  unlockSpeech();
  const shakePromise = enableShake(() => void roast());

  bubble.querySelector(".bubble-note")?.remove();
  roastButton.textContent = "Shake for another roast";
  hint.textContent = "or tap this button, or the camel";
  void roast();

  const shake = await shakePromise;
  // No shaking on a laptop, or if motion access was refused: say tap instead.
  const canShake = shake === "enabled" && window.matchMedia("(pointer: coarse)").matches;
  if (!canShake) {
    roastButton.textContent = "Tap for another roast";
    hint.textContent = "or tap the camel";
  }
  if (!speechSupported) hint.textContent += " (this browser can't talk, so read along)";
}

camelButton.addEventListener("click", () => void onTap());
roastButton.addEventListener("click", () => void onTap());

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
