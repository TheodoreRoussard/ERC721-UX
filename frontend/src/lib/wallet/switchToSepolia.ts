import type { EIP1193Provider } from "viem";
import { TARGET_CHAIN, TARGET_CHAIN_ID_HEX } from "@/lib/chain";
import { getRpcErrorCode, RPC_ERROR } from "./errors";

/**
 * Demande au wallet de passer sur Sepolia (EIP-3326).
 * Si le wallet ne connaît pas la chaîne (erreur 4902), on la lui ajoute (EIP-3085) :
 * le wallet propose alors de basculer dessus dans la même fenêtre.
 *
 * Le `chainChanged` émis par le wallet mettra l'état de l'app à jour : pas besoin
 * de modifier le chainId local ici.
 */
export async function switchToSepolia(provider: EIP1193Provider): Promise<void> {
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: TARGET_CHAIN_ID_HEX }],
    });
  } catch (error) {
    if (getRpcErrorCode(error) !== RPC_ERROR.UNRECOGNIZED_CHAIN) throw error;

    await provider.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: TARGET_CHAIN_ID_HEX,
          chainName: TARGET_CHAIN.name,
          nativeCurrency: TARGET_CHAIN.nativeCurrency,
          // RPC public volontairement : l'URL est enregistrée dans le wallet de l'utilisateur,
          // on n'y met pas notre clé Alchemy.
          rpcUrls: [...TARGET_CHAIN.rpcUrls.default.http],
          blockExplorerUrls: [TARGET_CHAIN.blockExplorers.default.url],
        },
      ],
    });
  }
}
