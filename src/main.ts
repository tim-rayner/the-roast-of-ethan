import "./style.css";
import { camelSvg } from "./camel.ts";
import { RoastBag, roasts } from "./roasts.ts";
import { speak, speechSupported, unlockSpeech } from "./speech.ts";
import { enableShake } from "./shake.ts";

const app = document.querySelector<HTMLDivElement>("#app")!;

app.innerHTML = /* html */ `
  <div class="snow" aria-hidden="true"></div>
  <main class="stage">
    <h1>The Roast of Ethan</h1>
    <div class="bubble" role="status" aria-live="polite">
      <p class="bubble-text">Alright Ethan. Tap me, or give your phone a good shake. If you dare.</p>
    </div>
    <button class="camel-button" type="button" aria-label="Roast Ethan">${camelSvg}</button>
    <p class="hint">Tap the camel or shake your phone</p>
  </main>
  <div class="start" role="dialog" aria-modal="true" aria-labelledby="start-title">
    <div class="start-card">
      <p class="start-tag">Merry Christmas, Ethan</p>
      <h2 id="start-title">A camel has some things to say about your year</h2>
      <button class="start-button" type="button">Turn the sound up and tap here</button>
    </div>
  </div>
`;

const bubble = app.querySelector<HTMLDivElement>(".bubble")!;
const bubbleText = app.querySelector<HTMLParagraphElement>(".bubble-text")!;
const camelButton = app.querySelector<HTMLButtonElement>(".camel-button")!;
const hint = app.querySelector<HTMLParagraphElement>(".hint")!;
const start = app.querySelector<HTMLDivElement>(".start")!;
const startButton = app.querySelector<HTMLButtonElement>(".start-button")!;

const bag = new RoastBag(roasts);

function roast(): void {
  const line = bag.next();

  bubbleText.textContent = line;
  bubble.classList.remove("pop");
  void bubble.offsetWidth; // restart the pop animation
  bubble.classList.add("pop");

  camelButton.classList.remove("bounce");
  void camelButton.offsetWidth;
  camelButton.classList.add("bounce");

  speak(line, {
    onStart: () => camelButton.classList.add("talking"),
    onEnd: () => camelButton.classList.remove("talking"),
  });
}

camelButton.addEventListener("click", roast);

startButton.addEventListener("click", async () => {
  // Both of these must happen inside the tap for iOS to allow them.
  unlockSpeech();
  const shakePromise = enableShake(roast);

  start.classList.add("hidden");

  const shake = await shakePromise;
  if (shake !== "enabled") hint.textContent = "Tap the camel for a roast";
  if (!speechSupported) hint.textContent += " (this browser can't talk, so read along)";

  roast();
});

// A bit of falling snow.
const snow = app.querySelector<HTMLDivElement>(".snow")!;
for (let i = 0; i < 40; i++) {
  const flake = document.createElement("span");
  flake.textContent = "❄";
  flake.style.left = `${Math.random() * 100}%`;
  flake.style.animationDuration = `${6 + Math.random() * 8}s`;
  flake.style.animationDelay = `${-Math.random() * 14}s`;
  flake.style.fontSize = `${8 + Math.random() * 14}px`;
  flake.style.opacity = `${0.4 + Math.random() * 0.6}`;
  snow.appendChild(flake);
}
