// Résolution IPFS avec gateways de secours.
// Les gateways publiques sont souvent lentes ou rate-limitées : on en essaie plusieurs,
// chacune avec un timeout, au lieu de dépendre d'une seule.

const GATEWAYS = [
  "https://gateway.pinata.cloud/ipfs/",
  "https://ipfs.io/ipfs/",
  "https://dweb.link/ipfs/",
];

/** "ipfs://Qm…/1" ou "https://<gateway>/ipfs/Qm…/1" → "Qm…/1" ; null si ce n'est pas de l'IPFS. */
export function ipfsPath(uri: string): string | null {
  if (uri.startsWith("ipfs://")) return uri.slice("ipfs://".length).replace(/^ipfs\//, "");
  const match = uri.match(/\/ipfs\/(.+)$/);
  return match ? match[1] : null;
}

/** URLs HTTP candidates pour une URI, dans l'ordre d'essai, sans doublon. */
export function gatewayUrls(uri: string): string[] {
  const path = ipfsPath(uri);
  if (!path) return [uri];
  const urls = GATEWAYS.map((gateway) => gateway + path);
  // Une URL déjà HTTP(S) est essayée telle quelle en premier.
  return uri.startsWith("http") ? [...new Set([uri, ...urls])] : urls;
}

/** Récupère du JSON en essayant chaque gateway, avec un timeout par tentative. */
export async function fetchJsonWithFallback<T>(uri: string, timeoutMs = 8000): Promise<T> {
  let lastError: unknown;
  for (const url of gatewayUrls(uri)) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (!res.ok) throw new Error(`HTTP ${res.status} sur ${new URL(url).host}`);
      return (await res.json()) as T;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Métadonnées introuvables.");
}
