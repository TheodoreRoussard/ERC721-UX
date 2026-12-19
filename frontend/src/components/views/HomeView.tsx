"use client";

import Link from "next/link";
import { formatUnits } from "viem";
import { ADDRESSES, evaluatorAbi } from "@/lib/contracts";
import { Button, Notice, PageHeader, Section } from "@/components/ui";
import { useProgress } from "@/components/evaluator/useProgress";
import { TxStatusLine } from "@/components/tx/TxStatus";
import { useTxAction } from "@/components/tx/TxProvider";
import { useWallet } from "@/components/wallet/WalletProvider";

const STEPS = [
  { index: 0, label: "Inscription", detail: "submitExercise()", href: null },
  { index: 1, label: "FakeBAYC", detail: "claim gratuit", href: "/fakeBayc" },
  { index: 2, label: "FakeNefturians", detail: "achat payable", href: "/fakeNefturians" },
  { index: 3, label: "FakeMeebits", detail: "claim par signature", href: "/fakeMeebits" },
] as const;

export function HomeView() {
  const { address } = useWallet();
  const progress = useProgress(address);
  const submit = useTxAction();

  return (
    <>
      <PageHeader title="ERC721 UX 101" meta="dApp Sepolia : claim, achat et mint par signature de NFTs ERC721." />

      <Section
        title="Progression"
        aside={
          progress.data && (
            <span className="font-mono text-sm">{formatUnits(progress.data.points, 18)} points</span>
          )
        }
      >
        {!address ? (
          <Notice tone="info" title="Connecte ton wallet pour suivre ta progression">
            Utilise le même wallet pour tout le TD : l&apos;Evaluator lie tes points à cette adresse.
          </Notice>
        ) : (
          <>
            <ol className="divide-y divide-line rounded-lg border border-line bg-surface">
              {STEPS.map((step) => {
                const done = progress.data?.exercises[step.index];
                return (
                  <li key={step.index} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                    <div className="flex items-baseline gap-3">
                      <span className="w-4 font-mono text-muted">{step.index}</span>
                      {step.href ? (
                        <Link href={step.href} className="font-medium underline-offset-4 hover:underline">
                          {step.label}
                        </Link>
                      ) : (
                        <span className="font-medium">{step.label}</span>
                      )}
                      <span className="text-muted">{step.detail}</span>
                    </div>
                    <span className={done ? "text-success" : "text-muted"}>
                      {progress.isPending ? "…" : done ? "✓ +2 pts" : "à faire"}
                    </span>
                  </li>
                );
              })}
            </ol>

            {progress.data && !progress.data.submitted && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="primary"
                    disabled={submit.busy}
                    onClick={() =>
                      submit.run("submitExercise()", {
                        address: ADDRESSES.evaluator,
                        abi: evaluatorAbi,
                        functionName: "submitExercise",
                      })
                    }
                  >
                    M&apos;inscrire au TD
                  </Button>
                  <span className="text-sm text-muted">Une seule fois, depuis le wallet définitif.</span>
                </div>
                <TxStatusLine entry={submit.entry} />
              </div>
            )}
          </>
        )}
      </Section>
    </>
  );
}
