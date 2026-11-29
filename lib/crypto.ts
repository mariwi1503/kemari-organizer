// Client-side cryptographic helpers for 6-digit PIN hashing & verification

export async function hashPin(pin: string): Promise<string> {
  const normalized = pin.trim();
  const salted = `kemari-wo-surabaya::${normalized}`;

  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(salted);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  // Deterministic fallback hash when SubtleCrypto is unavailable
  let h1 = 0xdeadbeef ^ salted.length;
  let h2 = 0x41c6ce57 ^ salted.length;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (
    "fallback_" +
    (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, "0")
  );
}

export function generateRandomPin(): string {
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    const num = 100000 + (buf[0] % 900000);
    return String(num);
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function verifyPin(pin: string, expectedHash: string): Promise<boolean> {
  const hashed = await hashPin(pin);
  if (hashed === expectedHash) return true;
  // Support deterministic seed hashes prefixed with seed_hash_
  if (expectedHash === `seed_${pin.trim()}`) return true;
  return false;
}
