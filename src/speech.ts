/**
 * Thin wrapper over the Web Speech API. Prefers a British voice, and reports when
 * speaking starts and stops so the camel's mouth can move in time.
 */
export interface SpeakCallbacks {
  onStart: () => void;
  onEnd: () => void;
}

const synth: SpeechSynthesis | undefined =
  typeof window !== "undefined" ? window.speechSynthesis : undefined;

let voice: SpeechSynthesisVoice | undefined;

function pickVoice(): void {
  if (!synth) return;
  const voices = synth.getVoices();
  voice =
    voices.find((v) => v.lang === "en-GB" && /daniel|arthur|male|george/i.test(v.name)) ??
    voices.find((v) => v.lang === "en-GB") ??
    voices.find((v) => v.lang.startsWith("en")) ??
    voices[0];
}

if (synth) {
  pickVoice();
  synth.addEventListener?.("voiceschanged", pickVoice);
}

export const speechSupported = Boolean(synth);

/**
 * iOS only lets a page speak after speech has been started from a user gesture.
 * Call this from the first tap so later shakes can talk too.
 */
export function unlockSpeech(): void {
  if (!synth) return;
  const silent = new SpeechSynthesisUtterance(" ");
  silent.volume = 0;
  synth.speak(silent);
}

let fallbackTimer: number | undefined;

export function stopSpeech(): void {
  window.clearTimeout(fallbackTimer);
  synth?.cancel();
}

export function speak(text: string, { onStart, onEnd }: SpeakCallbacks): void {
  window.clearTimeout(fallbackTimer);

  // Rough reading time, used if speech isn't available or never fires its events.
  const readingMs = Math.max(1800, text.split(/\s+/).length * 380);

  if (!synth) {
    onStart();
    fallbackTimer = window.setTimeout(onEnd, readingMs);
    return;
  }

  synth.cancel();
  if (!voice) pickVoice();

  const utterance = new SpeechSynthesisUtterance(text);
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang ?? "en-GB";
  utterance.rate = 1;
  utterance.pitch = 0.9;

  let started = false;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(fallbackTimer);
    onEnd();
  };

  utterance.addEventListener("start", () => {
    started = true;
    onStart();
  });
  utterance.addEventListener("end", finish);
  utterance.addEventListener("error", finish);

  // Chrome silently drops an utterance spoken straight after cancel(), so wait a tick.
  window.setTimeout(() => synth.speak(utterance), 60);

  // Some browsers silently drop speech (no voices, muted tab). Animate anyway.
  window.setTimeout(() => {
    if (!started && !finished) onStart();
  }, 400);
  fallbackTimer = window.setTimeout(finish, readingMs + 4000);
}
