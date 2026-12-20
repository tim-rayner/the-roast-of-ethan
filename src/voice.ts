/**
 * Plays the pre-recorded roast voices with the Web Audio API.
 *
 * Why Web Audio rather than an <audio> element: iOS only lets a page make sound
 * after a tap. Once an AudioContext has been resumed inside a tap it stays
 * unlocked, so later roasts triggered by a shake can still play.
 *
 * An AnalyserNode measures how loud the voice is each frame, which drives the
 * camel's jaw so it opens wider on louder syllables.
 */

import { roasts } from "./roasts.ts";
export interface VoiceCallbacks {
  onStart: () => void;
  /** Called every frame while playing, with loudness from 0 (silent) to 1. */
  onLevel: (level: number) => void;
  onEnd: () => void;
}

/**
 * A roast that hasn't been recorded yet takes a few seconds to record. Rather than
 * leave Ethan in silence, fall back to browser speech after this long; the
 * recording carries on in the background and is used next time.
 */
const MAX_WAIT_MS = 2500;

/** Above 1 plays faster and higher, for a cartoon voice. */
const PLAYBACK_RATE = 1.12;

/**
 * The URL includes a fingerprint of the roast's script. Recordings are cached
 * hard (by the phone and by Vercel's CDN), so when a roast is reworded the URL
 * has to change too, or the old recording keeps playing.
 */
function voiceUrl(id: string): string {
  const roast = roasts.find((r) => r.id === id);
  const script = roast ? (roast.say ?? roast.text) : "";
  return `/api/voice?id=${encodeURIComponent(id)}&v=${fingerprint(script)}`;
}

/** FNV-1a: a tiny, fast string hash. Fine for cache busting, not for security. */
function fingerprint(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export class VoicePlayer {
  private context: AudioContext | undefined;
  private analyser: AnalyserNode | undefined;
  private current: AudioBufferSourceNode | undefined;
  private frame = 0;
  private requests = 0;
  private readonly cache = new Map<string, Promise<AudioBuffer | undefined>>();

  /** Call from a tap handler. */
  unlock(): void {
    if (!this.context) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.analyser = this.context.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.connect(this.context.destination);
    }
    void this.context.resume();
  }

  /** Start downloading a voice early so it plays instantly later. */
  preload(id: string): void {
    void this.load(id);
  }

  /**
   * Plays the voice for a roast. Resolves false if there is no recording (or audio
   * isn't available), so the caller can fall back to speech synthesis.
   */
  async play(id: string, callbacks: VoiceCallbacks): Promise<boolean> {
    this.stop();
    const request = ++this.requests;
    const buffer = await Promise.race([
      this.load(id),
      new Promise<undefined>((resolve) => window.setTimeout(resolve, MAX_WAIT_MS)),
    ]);
    // A newer roast was asked for while this one loaded: stay quiet.
    if (request !== this.requests) return true;
    const context = this.context;
    const analyser = this.analyser;
    if (!buffer || !context || !analyser) return false;

    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = PLAYBACK_RATE;
    source.connect(analyser);
    this.current = source;

    const samples = new Uint8Array(analyser.fftSize);
    const tick = () => {
      analyser.getByteTimeDomainData(samples);
      // Root mean square of the waveform: a cheap measure of loudness.
      let sum = 0;
      for (const s of samples) {
        const v = (s - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / samples.length);
      callbacks.onLevel(Math.min(1, rms * 4));
      this.frame = requestAnimationFrame(tick);
    };

    source.addEventListener("ended", () => {
      if (this.current !== source) return; // replaced by a newer roast
      cancelAnimationFrame(this.frame);
      this.current = undefined;
      callbacks.onEnd();
    });

    callbacks.onStart();
    source.start();
    tick();
    return true;
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    const playing = this.current;
    this.current = undefined;
    try {
      playing?.stop();
    } catch {
      // Already stopped.
    }
  }

  private load(id: string): Promise<AudioBuffer | undefined> {
    let pending = this.cache.get(id);
    if (!pending) {
      pending = fetch(voiceUrl(id))
        .then((response) => (response.ok ? response.arrayBuffer() : undefined))
        .then((data) => (data && this.context ? this.context.decodeAudioData(data) : undefined))
        .catch(() => undefined);
      // Don't cache a failure caused by loading before the context existed.
      pending.then((buffer) => {
        if (!buffer) this.cache.delete(id);
      });
      this.cache.set(id, pending);
    }
    return pending;
  }
}
