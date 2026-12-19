import type { EIP1193Provider } from "viem";
import type { EthereumProvider } from "@walletconnect/ethereum-provider";
import { TARGET_CHAIN } from "@/lib/chain";
import { WALLETCONNECT_PROJECT_ID } from "@/lib/env";

// Le paquet exporte `EthereumProvider` comme une constante (typeof classe) : on en déduit
// le type d'une instance.
export type WalletConnectProvider = InstanceType<typeof EthereumProvider>;

let providerPromise: Promise<WalletConnectProvider> | null = null;

/**
 * Provider WalletConnect v2, initialisé une seule fois par page (singleton) :
 * un second `init` créerait un deuxième client relay et casserait la session.
 *
 * - Import dynamique : la librairie n'est chargée qu'au navigateur, et seulement si besoin.
 * - `showQrModal: false` : la modale intégrée est @reown/appkit (ex-Web3Modal), interdite
 *   par le TD. On écoute `display_uri` et on dessine le QR nous-mêmes.
 * - Au démarrage, `init` restaure automatiquement une session existante (stockage local).
 */
export function getWalletConnectProvider(): Promise<WalletConnectProvider> {
  if (!WALLETCONNECT_PROJECT_ID) {
    return Promise.reject(
      new Error("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID manquant dans .env.local."),
    );
  }

  providerPromise ??= import("@walletconnect/ethereum-provider")
    .then(({ EthereumProvider }) =>
      EthereumProvider.init({
        projectId: WALLETCONNECT_PROJECT_ID,
        // optionnelle plutôt que requise : un wallet qui ne propose pas Sepolia peut quand
        // même se connecter, et l'utilisateur bascule ensuite avec "Passer sur Sepolia".
        optionalChains: [TARGET_CHAIN.id],
        showQrModal: false,
        rpcMap: { [TARGET_CHAIN.id]: TARGET_CHAIN.rpcUrls.default.http[0] },
        metadata: {
          name: "ERC721 UX 101",
          description: "dApp Sepolia du workshop ERC721 UX 101",
          url: window.location.origin,
          icons: [],
        },
      }),
    )
    .catch((error: unknown) => {
      providerPromise = null; // permet de réessayer après une erreur réseau
      throw error;
    });

  return providerPromise;
}

/**
 * Le provider WalletConnect respecte EIP-1193 à l'exécution, mais ses types maison
 * ne correspondent pas exactement à ceux de viem : on fait le pont ici, à un seul endroit.
 */
export const asEip1193 = (provider: WalletConnectProvider) =>
  provider as unknown as EIP1193Provider;
