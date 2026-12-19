"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { publicClient } from "@/lib/clients";
import { ADDRESSES, fakeBaycAbi } from "@/lib/contracts";
import { AddressLink, Button, ConnectHint, PageHeader, Section, Stat, Stats } from "@/components/ui";
import { EvaluatorStep } from "@/components/evaluator/EvaluatorStep";
import { TxStatusLine } from "@/components/tx/TxStatus";
import { useTxAction } from "@/components/tx/TxProvider";
import { useWallet } from "@/components/wallet/WalletProvider";

const contract = { address: ADDRESSES.fakeBayc, abi: fakeBaycAbi } as const;

export function FakeBaycView() {
  const { address } = useWallet();
  const router = useRouter();
  const claim = useTxAction();
  const [tokenInput, setTokenInput] = useState("");

  const collection = useQuery({
    queryKey: ["fakeBayc", "collection"],
    queryFn: async () => {
      const [name, symbol, totalSupply] = await Promise.all([
        publicClient.readContract({ ...contract, functionName: "name" }),
        publicClient.readContract({ ...contract, functionName: "symbol" }),
        publicClient.readContract({ ...contract, functionName: "totalSupply" }),
      ]);
      return { name, symbol, totalSupply };
    },
  });

  const balance = useQuery({
    queryKey: ["fakeBayc", "balance", address],
    enabled: address !== undefined,
    queryFn: () => publicClient.readContract({ ...contract, functionName: "balanceOf", args: [address!] }),
  });

  const openToken = (event: FormEvent) => {
    event.preventDefault();
    if (tokenInput !== "") router.push(`/fakeBayc/${tokenInput}`);
  };

  return (
    <>
      <PageHeader
        title={collection.data?.name ?? "FakeBAYC"}
        meta={
          <>
            <span className="font-mono">{collection.data?.symbol ?? "FBAYC"}</span>
            <AddressLink address={ADDRESSES.fakeBayc} />
          </>
        }
      />

      <Stats>
        <Stat label="Tokens mintés" value={collection.data?.totalSupply.toString()} />
        <Stat label="Tes tokens" value={address ? balance.data?.toString() : "—"} />
        <Stat label="Prix" value="Gratuit" />
      </Stats>

      <Section title="Claim">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            disabled={!address || claim.busy}
            onClick={() => claim.run("claimAToken()", { ...contract, functionName: "claimAToken" })}
          >
            Claim un FakeBAYC
          </Button>
          {!address && <ConnectHint action="claim un token" />}
          {address && (
            <Link href={`/fakeBayc/gallery/${address}`} className="text-sm text-accent underline-offset-4 hover:underline">
              Voir ma galerie
            </Link>
          )}
        </div>
        <TxStatusLine entry={claim.entry} />
      </Section>

      <Section title="Exercice 1">
        <EvaluatorStep index={1} functionName="ex1_claimedFakeBAYC" holdsToken={(balance.data ?? 0n) > 0n} />
      </Section>

      <Section title="Consulter un token">
        <form onSubmit={openToken} className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="token-id" className="text-xs font-medium uppercase tracking-wider text-muted">
              Numéro du token
            </label>
            <input
              id="token-id"
              type="number"
              min={0}
              inputMode="numeric"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              className="h-10 w-36 rounded-md border border-line-strong bg-surface px-3 font-mono text-sm transition-colors duration-150 hover:border-muted"
            />
          </div>
          <Button type="submit" disabled={tokenInput === ""}>
            Ouvrir
          </Button>
        </form>
      </Section>
    </>
  );
}
