/**
 * GET /api/voice?id=<roast id>
 *
 * Returns the MP3 recording of one roast. The first request for a roast records
 * it with ElevenLabs through Vercel AI Gateway and saves it in Vercel Blob; every
 * request after that serves the saved file. Edit a roast's text and it is
 * re-recorded automatically, because the file name includes a hash of the text.
 *
 * Auth needs no secrets in code: AI Gateway accepts the deployment's OIDC token,
 * and Blob uses the BLOB_READ_WRITE_TOKEN that Vercel adds when the store is
 * connected to the project.
 */
import { createHash } from "node:crypto";
import { BlobNotFoundError, head, put } from "@vercel/blob";
import { getVercelOidcToken } from "@vercel/oidc";
import { roasts } from "../src/roasts.js";

const MODEL = "elevenlabs/eleven-v3";
// "Dave": a cheeky young British (Essex) voice made for game characters. The
// square-bracket tags in each roast's `say` text make the delivery goofier.
const VOICE = "CYw3kZ02Hs0563khs1Fj";

const AUDIO_HEADERS = {
  "Content-Type": "audio/mpeg",
  // Let Vercel's CDN keep each recording, so most plays never reach this function.
  "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable",
};

export async function GET(request: Request): Promise<Response> {
  const id = new URL(request.url).searchParams.get("id");
  // Only known roasts can be recorded, so nobody can run up a bill with their own text.
  const roast = roasts.find((r) => r.id === id);
  if (!roast) return new Response("Unknown roast", { status: 404 });

  const script = roast.say ?? roast.text;
  const hash = createHash("sha256").update(`${MODEL}|${VOICE}|${script}`).digest("hex").slice(0, 10);
  const pathname = `voices/${roast.id}-${hash}.mp3`;

  try {
    const existing = await head(pathname);
    const saved = await fetch(existing.url);
    if (saved.ok) return new Response(saved.body, { headers: AUDIO_HEADERS });
  } catch (error) {
    if (!(error instanceof BlobNotFoundError)) throw error;
  }

  let audio: Buffer;
  try {
    audio = await record(script);
  } catch (error) {
    // The app falls back to browser speech when this fails, so log and move on.
    console.error(error);
    return new Response("Recording unavailable", { status: 503 });
  }
  await put(pathname, audio, {
    access: "public",
    contentType: "audio/mpeg",
    addRandomSuffix: false,
    allowOverwrite: true, // two first plays at once just record twice
  });

  return new Response(new Uint8Array(audio), { headers: AUDIO_HEADERS });
}

async function record(text: string): Promise<Buffer> {
  const token = process.env.AI_GATEWAY_API_KEY ?? (await getVercelOidcToken());
  const response = await fetch("https://ai-gateway.vercel.sh/v4/ai/speech-model", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "ai-gateway-protocol-version": "0.0.1",
      "ai-speech-model-specification-version": "4",
      "ai-model-id": MODEL,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text, voice: VOICE, outputFormat: "mp3", language: "en" }),
  });
  if (!response.ok) {
    throw new Error(`AI Gateway speech failed: ${response.status} ${await response.text()}`);
  }
  const { audio } = (await response.json()) as { audio: string };
  return Buffer.from(audio, "base64");
}
