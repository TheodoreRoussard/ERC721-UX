// Variables d'environnement exposées au navigateur.
// Next.js n'inline que les accès écrits en toutes lettres (`process.env.NEXT_PUBLIC_X`) :
// ne pas passer par une variable ou une déstructuration de `process.env`.

const alchemyKey = process.env.NEXT_PUBLIC_ALCHEMY_API_KEY;

/** RPC Sepolia (Alchemy). `undefined` → viem retombe sur le RPC public de la chaîne. */
export const SEPOLIA_RPC_URL = alchemyKey
  ? `https://eth-sepolia.g.alchemy.com/v2/${alchemyKey}`
  : undefined;

/** RPC Mainnet, utilisé uniquement pour la résolution ENS. */
export const MAINNET_RPC_URL = alchemyKey
  ? `https://eth-mainnet.g.alchemy.com/v2/${alchemyKey}`
  : undefined;

/** Project ID WalletConnect v2 (https://cloud.reown.com). */
export const WALLETCONNECT_PROJECT_ID =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "";

if (!alchemyKey && typeof window !== "undefined") {
  console.warn(
    "[env] NEXT_PUBLIC_ALCHEMY_API_KEY manquante : fallback sur les RPC publics (rate-limités).",
  );
}
