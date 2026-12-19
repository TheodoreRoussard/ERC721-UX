import { createPublicClient, http } from "viem";
import { mainnet, sepolia } from "viem/chains";
import { MAINNET_RPC_URL, SEPOLIA_RPC_URL } from "./env";

/**
 * Client de lecture Sepolia : fonctionne sans wallet connecté.
 * `batch.multicall` regroupe automatiquement les `readContract` lancés en parallèle
 * en un seul appel Multicall3 (utile pour scanner les tokens FakeMeebits).
 */
export const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(SEPOLIA_RPC_URL),
  batch: { multicall: true },
});

/** Client Mainnet, réservé à la résolution ENS (les noms primaires vivent sur mainnet). */
export const mainnetClient = createPublicClient({
  chain: mainnet,
  transport: http(MAINNET_RPC_URL),
});

// Les écritures passent par un WalletClient construit à partir du provider EIP-1193 actif
// (window.ethereum ou WalletConnect) :
//   createWalletClient({ chain: sepolia, transport: custom(provider) })
