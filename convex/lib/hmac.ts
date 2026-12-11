// HMAC-SHA256 over `${timestamp}.${body}`. The same scheme is used in both directions:
// Convex signs what it sends to n8n, and verifies what n8n sends back (with a different secret).
export const SIGNATURE_HEADER = "x-lendloop-signature";
export const TIMESTAMP_HEADER = "x-lendloop-timestamp";
const MAX_AGE_MS = 5 * 60 * 1000; // rejects replays of old requests

const encoder = new TextEncoder();

const importKey = (secret: string) =>
  crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

export async function sign(secret: string, timestamp: string, body: string) {
  const mac = await crypto.subtle.sign("HMAC", await importKey(secret), encoder.encode(`${timestamp}.${body}`));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function verify(secret: string, timestamp: string | null, body: string, signature: string | null) {
  if (!timestamp || !signature || !/^[0-9a-f]{64}$/.test(signature)) return false;
  if (Math.abs(Date.now() - Number(timestamp)) > MAX_AGE_MS) return false;
  const bytes = new Uint8Array(signature.match(/../g)!.map((h) => parseInt(h, 16)));
  // subtle.verify compares in constant time, so the signature can't be guessed byte by byte.
  return crypto.subtle.verify("HMAC", await importKey(secret), bytes, encoder.encode(`${timestamp}.${body}`));
}
