"use client";

import { useQuery } from "@tanstack/react-query";
import type { Address } from "viem";
import { mainnetClient } from "@/lib/clients";

/**
 * Résolution ENS inverse (adresse → nom principal). Les noms principaux vivent sur Mainnet ;
 * viem vérifie aussi la résolution directe, donc un nom usurpé n'est pas affiché.
 */
export function useEnsName(address?: Address) {
  return useQuery({
    queryKey: ["ens-name", address],
    enabled: address !== undefined,
    staleTime: Infinity,
    retry: false,
    queryFn: () => mainnetClient.getEnsName({ address: address as Address }),
  });
}
