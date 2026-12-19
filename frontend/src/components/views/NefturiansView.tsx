"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { formatEther } from "viem";
import { publicClient } from "@/lib/clients";
import { ADDRESSES, fakeNefturiansAbi } from "@/lib/contracts";
import { AddressLink, Button, ConnectHint, PageHeader, Section, Stat, Stats } from "@/components/ui";
import { EvaluatorStep } from "@/components/evaluator/EvaluatorStep";
import { TxStatusLine } from "@/components/tx/TxStatus";
import { useTxAction } from "@/components/tx/TxProvider";
import { useWallet } from "@/components/wallet/WalletProvider";

const contract = { address: ADDRESSES.fakeNefturians, abi: fakeNefturiansAbi } as const;

export function NefturiansView() {
  const { address } = useWallet();
  const buy = useTxAction();

  const collection = useQuery({
    queryKey: ["fakeNefturians", "collection"],
    queryFn: async () => {
      const [name, totalSupply, tokenPrice] = await Promise.all([
        publicClient.readContract({ ...contract, functionName: "name" }),
        publicClient.readContract({ ...contract, functionName: "totalSupply" }),
        // Prix lu on-chain, jamais codé en dur : il peut changer.
        publicClient.readContract({ ...contract, functionName: "tokenPrice" }),
      ]);
      return { name, totalSupply, tokenPrice };
    },
  });

  const account = useQuery({
    queryKey: ["fakeNefturians", "account", address],
    enabled: address !== undefined,
    queryFn: async () => {
      const [balance, ethBalance] = await Promise.all([
        publicClient.readContract({ ...contract, functionName: "balanceOf", args: [address!] }),
        publicClient.getBalance({ address: address! }),
      ]);
      return { balance, ethBalance };
    },
  });

  const price = collection.data?.tokenPrice;
  const priceLabel = price !== undefined ? `${formatEther(price)} ETH` : undefined;
  const cannotAfford = price !== undefined && account.data !== undefined && account.data.ethBalance < price;

  return (
    <>
      <PageHeader
        title={collection.data?.name ?? "FakeNefturians"}
        meta={<AddressLink address={ADDRESSES.fakeNefturians} />}
      />

      <Stats>
        <Stat label="Tokens mintés" value={collection.data?.totalSupply.toString()} />
        <Stat label="Prix unitaire" value={priceLabel} />
        <Stat label="Tes tokens" value={address ? account.data?.balance.toString() : "—"} />
        <Stat
          label="Ton solde"
          value={address ? account.data && `${Number(formatEther(account.data.ethBalance)).toFixed(4)} ETH` : "—"}
        />
      </Stats>

      <Section title="Acheter">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            disabled={!address || price === undefined || buy.busy || cannotAfford}
            onClick={() =>
              price !== undefined &&
              buy.run("buyAToken()", { ...contract, functionName: "buyAToken", value: price })
            }
          >
            {priceLabel ? `Acheter pour ${priceLabel}` : "Acheter"}
          </Button>
          {!address && <ConnectHint action="acheter un token" />}
          {address && (
            <Link href={`/fakeNefturians/${address}`} className="text-sm text-accent underline-offset-4 hover:underline">
              Voir mes tokens
            </Link>
          )}
        </div>
        {cannotAfford && (
          <p className="text-sm text-danger">
            Solde insuffisant : récupère du SepoliaETH sur un faucet (prix + gas).
          </p>
        )}
        <TxStatusLine entry={buy.entry} />
      </Section>

      <Section title="Exercice 2">
        <EvaluatorStep
          index={2}
          functionName="ex2_boughtFakeNefturians"
          holdsToken={(account.data?.balance ?? 0n) > 0n}
        />
      </Section>
    </>
  );
}
