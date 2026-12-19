"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { publicClient } from "@/lib/clients";
import { ADDRESSES, fakeMeebitsAbi, fakeMeebitsClaimerAbi, MEEBITS_SIGNATURES } from "@/lib/contracts";
import { AddressLink, Button, ConnectHint, Notice, PageHeader, Section, Stat, Stats, shortHex } from "@/components/ui";
import { EvaluatorStep } from "@/components/evaluator/EvaluatorStep";
import { TxStatusLine } from "@/components/tx/TxStatus";
import { useTxAction } from "@/components/tx/TxProvider";
import { useWallet } from "@/components/wallet/WalletProvider";

const claimer = { address: ADDRESSES.fakeMeebitsClaimer, abi: fakeMeebitsClaimerAbi } as const;

export function MeebitsView() {
  const { address } = useWallet();
  const claim = useTxAction();
  const [selected, setSelected] = useState<number>();

  // FakeMeebits n'est pas Enumerable : on interroge le Claimer pour les 100 ids signés.
  // Les 100 appels partent en parallèle et viem les regroupe en un seul multicall.
  const claimed = useQuery({
    queryKey: ["fakeMeebits", "claimed"],
    queryFn: () =>
      Promise.all(
        MEEBITS_SIGNATURES.map(({ tokenNumber }) =>
          publicClient.readContract({ ...claimer, functionName: "tokensThatWereClaimed", args: [BigInt(tokenNumber)] }),
        ),
      ),
  });

  const balance = useQuery({
    queryKey: ["fakeMeebits", "balance", address],
    enabled: address !== undefined,
    queryFn: () =>
      publicClient.readContract({
        address: ADDRESSES.fakeMeebits,
        abi: fakeMeebitsAbi,
        functionName: "balanceOf",
        args: [address!],
      }),
  });

  const available = claimed.data?.filter((c) => !c).length;
  const selection = selected !== undefined ? MEEBITS_SIGNATURES[selected] : undefined;
  const selectionClaimed = selected !== undefined && claimed.data?.[selected];

  return (
    <>
      <PageHeader
        title="FakeMeebits"
        meta={
          <>
            <span>Claim par signature via</span>
            <AddressLink address={ADDRESSES.fakeMeebitsClaimer} />
          </>
        }
      />

      <Stats>
        <Stat label="Tokens signés" value={MEEBITS_SIGNATURES.length} />
        <Stat label="Disponibles" value={available} />
        <Stat label="Tes Meebits" value={address ? balance.data?.toString() : "—"} />
      </Stats>

      <Section
        title="Choisir un token"
        aside={
          <button
            type="button"
            onClick={() => claimed.refetch()}
            className="text-sm text-accent underline-offset-4 hover:underline"
          >
            {claimed.isFetching ? "Actualisation…" : "Actualiser"}
          </button>
        }
      >
        {claimed.error ? (
          <Notice tone="error" title="Lecture du Claimer impossible">
            {claimed.error.message}
          </Notice>
        ) : (
          // Groupe radio : une seule tabulation, flèches pour naviguer, ids déjà claim désactivés.
          <fieldset className="grid grid-cols-5 gap-1.5 sm:grid-cols-10" disabled={!claimed.data}>
            <legend className="sr-only">Token à claim</legend>
            {MEEBITS_SIGNATURES.map(({ tokenNumber }, i) => {
              const taken = claimed.data?.[i] ?? false;
              return (
                <label
                  key={tokenNumber}
                  className={`flex h-9 items-center justify-center rounded-md border font-mono text-sm transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                    taken
                      ? "border-transparent bg-disabled text-disabled-ink line-through"
                      : selected === i
                        ? "border-accent bg-accent text-white"
                        : "cursor-pointer border-line-strong bg-surface hover:border-accent"
                  } ${!claimed.data ? "animate-pulse" : ""}`}
                >
                  <input
                    type="radio"
                    name="meebit"
                    className="sr-only"
                    value={tokenNumber}
                    disabled={taken}
                    checked={selected === i}
                    onChange={() => setSelected(i)}
                    aria-label={`Token ${tokenNumber}${taken ? ", déjà claim" : ""}`}
                  />
                  {tokenNumber}
                </label>
              );
            })}
          </fieldset>
        )}
        <p className="text-xs text-muted">Barré : déjà claim. Les signatures ne contiennent pas ton adresse, premier arrivé, premier servi.</p>
      </Section>

      <Section title="Claim">
        {selection ? (
          <div className="flex flex-col gap-3">
            <dl className="grid gap-1 text-sm sm:grid-cols-[8rem_1fr]">
              <dt className="text-muted">Token</dt>
              <dd className="font-mono">#{selection.tokenNumber}</dd>
              <dt className="text-muted">Signature</dt>
              <dd className="font-mono" title={selection.signature}>
                {shortHex(selection.signature)}
              </dd>
            </dl>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                disabled={!address || claim.busy || !!selectionClaimed}
                onClick={() =>
                  claim.run(`claimAToken(${selection.tokenNumber})`, {
                    ...claimer,
                    functionName: "claimAToken",
                    args: [BigInt(selection.tokenNumber), selection.signature],
                  })
                }
              >
                {selectionClaimed ? "Déjà claim" : `Claim le token #${selection.tokenNumber}`}
              </Button>
              {!address && <ConnectHint action="claim ce token" />}
            </div>
            <TxStatusLine entry={claim.entry} />
          </div>
        ) : (
          <p className="text-sm text-muted">Sélectionne un token disponible dans la grille.</p>
        )}
      </Section>

      <Section title="Exercice 3">
        <EvaluatorStep index={3} functionName="ex3_claimedFakeMeebits" holdsToken={(balance.data ?? 0n) > 0n} />
      </Section>
    </>
  );
}
