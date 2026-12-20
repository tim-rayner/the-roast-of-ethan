/**
 * Records every roast as an MP3 in public/voices/<id>.mp3 using ElevenLabs,
 * through Vercel AI Gateway.
 *
 *   AI_GATEWAY_API_KEY=... npm run voices            # only lines without a file
 *   AI_GATEWAY_API_KEY=... npm run voices -- --force # re-record everything
 *
 * Costs roughly $0.08 per 1,000 characters with Eleven v3, so the whole set is
 * a few pence. Inside Vercel (e.g. a Sandbox) VERCEL_OIDC_TOKEN works instead of a key.
 */
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { roasts } from "../src/roasts.ts";

const MODEL = process.env.VOICE_MODEL ?? "elevenlabs/eleven-v3";
// "George": a warm, slightly gravelly British storyteller. Swap for any ElevenLabs voice id.
const VOICE = process.env.VOICE_ID ?? "JBFqnCBsd6RMkjVDRZzb";
const OUT_DIR = new URL("../public/voices/", import.meta.url);

const token = process.env.AI_GATEWAY_API_KEY ?? process.env.VERCEL_OIDC_TOKEN;
if (!token) {
  console.error("Set AI_GATEWAY_API_KEY (Vercel dashboard > AI Gateway > API keys).");
  process.exit(1);
}

const force = process.argv.includes("--force");
await mkdir(OUT_DIR, { recursive: true });

let made = 0;
for (const roast of roasts) {
  const file = new URL(`${roast.id}.mp3`, OUT_DIR);
  if (!force && existsSync(file)) continue;

  const response = await fetch("https://ai-gateway.vercel.sh/v4/ai/speech-model", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "ai-gateway-protocol-version": "0.0.1",
      "ai-speech-model-specification-version": "4",
      "ai-model-id": MODEL,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text: roast.text, voice: VOICE, outputFormat: "mp3", language: "en" }),
  });

  if (!response.ok) {
    console.error(`✗ ${roast.id}: ${response.status} ${await response.text()}`);
    process.exitCode = 1;
    continue;
  }

  const { audio, warnings } = (await response.json()) as { audio: string; warnings?: unknown[] };
  await writeFile(file, Buffer.from(audio, "base64"));
  if (warnings?.length) console.warn(`  warnings for ${roast.id}:`, warnings);
  console.log(`✓ ${roast.id}`);
  made++;
}

console.log(`Done: ${made} recorded, ${roasts.length - made} already had a file.`);
