"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useWallet } from "@/components/wallet/WalletProvider";

export const WRONG_NETWORK_PATH = "/wrong-network";

/**
 * Redirige vers la page d'erreur dès que le wallet connecté n'est pas sur Sepolia
 * (à la connexion comme après un `chainChanged`), en mémorisant la page d'origine.
 */
export function ChainGuard() {
  const { isWrongChain } = useWallet();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isWrongChain && pathname !== WRONG_NETWORK_PATH) {
      router.replace(`${WRONG_NETWORK_PATH}?from=${encodeURIComponent(pathname)}`);
    }
  }, [isWrongChain, pathname, router]);

  return null;
}
