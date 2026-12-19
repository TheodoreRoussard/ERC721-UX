import type { EIP1193Provider } from "viem";

// Wallet injecté par l'extension navigateur (MetaMask, Rabby…), absent côté serveur
// et si aucune extension n'est installée.
declare global {
  interface Window {
    ethereum?: EIP1193Provider;
  }
}

export {};
