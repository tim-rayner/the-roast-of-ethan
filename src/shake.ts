/**
 * Detects a phone shake from the accelerometer. On iOS 13+ motion access has to be
 * requested from a user gesture, so call `enableShake` from a tap handler.
 */
type PermissionRequester = { requestPermission?: () => Promise<"granted" | "denied"> };

const THRESHOLD = 18; // change in m/s² between readings that counts as a shake
const COOLDOWN_MS = 1200; // one shake gesture shouldn't fire several roasts

export type ShakeResult = "enabled" | "denied" | "unsupported";

export async function enableShake(onShake: () => void): Promise<ShakeResult> {
  if (typeof DeviceMotionEvent === "undefined") return "unsupported";

  const requester = DeviceMotionEvent as unknown as PermissionRequester;
  if (typeof requester.requestPermission === "function") {
    try {
      const state = await requester.requestPermission();
      if (state !== "granted") return "denied";
    } catch {
      return "denied";
    }
  }

  let last: { x: number; y: number; z: number } | undefined;
  let lastShake = 0;

  window.addEventListener("devicemotion", (event) => {
    const a = event.accelerationIncludingGravity;
    if (!a || a.x == null || a.y == null || a.z == null) return;
    const now = { x: a.x, y: a.y, z: a.z };

    if (last) {
      const delta = Math.abs(now.x - last.x) + Math.abs(now.y - last.y) + Math.abs(now.z - last.z);
      const time = Date.now();
      if (delta > THRESHOLD && time - lastShake > COOLDOWN_MS) {
        lastShake = time;
        onShake();
      }
    }
    last = now;
  });

  return "enabled";
}
