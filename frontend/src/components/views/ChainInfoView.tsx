"use client";

import { useEffect, useState } from "react";
import { publicClient } from "@/lib/clients";
import { TARGET_CHAIN, TARGET_CHAIN_ID } from "@/lib/chain";
import { AddressLink, Notice, PageHeader, Section, Stat, Stats } from "@/components/ui";
import { useWallet } from "@/components/wallet/WalletProvider";

export function ChainInfoView() {
  const { status, chainId, address } = useWallet();
  const [blockNumber, setBlockNumber] = useState<bigint>();

  // Abonnement au numéro de bloc : mis à jour à chaque nouveau bloc (~12 s sur Sepolia).
  useEffect(
    () =>
      publicClient.watchBlockNumber({
        emitOnBegin: true,
        pollingInterval: 4_000,
        onBlockNumber: setBlockNumber,
      }),
    [],
  );

  return (
    <>
      <PageHeader title="Informations de chaîne" meta={`Réseau attendu : ${TARGET_CHAIN.name} (${TARGET_CHAIN_ID})`} />

      <Section title="État actuel">
        <Stats>
          <Stat label="Chain ID du wallet" value={status === "connected" ? chainId : "—"} />
          <Stat label="Dernier bloc" value={blockNumber?.toLocaleString("fr-FR")} />
          <Stat label="Adresse" value={address ? <AddressLink address={address} /> : "—"} />
        </Stats>
        {status !== "connected" && (
          <Notice tone="info" title="Wallet non connecté">
            Le dernier bloc est lu via notre RPC ; connecte ton wallet pour voir ta chaîne et ton adresse.
          </Notice>
        )}
      </Section>
    </>
  );
}
