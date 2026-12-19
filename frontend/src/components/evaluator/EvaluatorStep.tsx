"use client";

import Link from "next/link";
import { ADDRESSES, evaluatorAbi } from "@/lib/contracts";
import { Button } from "@/components/ui";
import { TxStatusLine } from "@/components/tx/TxStatus";
import { useTxAction } from "@/components/tx/TxProvider";
import { useWallet } from "@/components/wallet/WalletProvider";
import { useProgress } from "./useProgress";

type ExerciseFn = "ex1_claimedFakeBAYC" | "ex2_boughtFakeNefturians" | "ex3_claimedFakeMeebits";

/**
 * Validation d'un exercice auprès de l'Evaluator. Le contrat vérifie `balanceOf >= 1`
 * au moment de l'appel : le bouton n'est actif que si l'utilisateur détient le token.
 */
export function EvaluatorStep({
  index,
  functionName,
  holdsToken,
}: {
  index: 1 | 2 | 3;
  functionName: ExerciseFn;
  holdsToken: boolean;
}) {
  const { address } = useWallet();
  const progress = useProgress(address);
  const { run, entry, busy } = useTxAction();

  if (!address) return <p className="text-sm text-muted">Connecte ton wallet pour valider l&apos;exercice.</p>;
  if (!progress.data) return <p className="text-sm text-muted">Lecture de ta progression…</p>;

  if (progress.data.exercises[index]) {
    return (
      <p className="flex items-center gap-2 text-sm text-success">
        <span aria-hidden>✓</span> Exercice {index} validé · +2 points
      </p>
    );
  }

  if (!progress.data.submitted) {
    return (
      <p className="text-sm text-muted">
        Appelle d&apos;abord <span className="font-mono">submitExercise()</span> depuis{" "}
        <Link href="/" className="text-accent underline-offset-4 hover:underline">
          l&apos;accueil
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          disabled={!holdsToken || busy}
          onClick={() => run(`${functionName}()`, { address: ADDRESSES.evaluator, abi: evaluatorAbi, functionName })}
        >
          Valider l&apos;exercice {index}
        </Button>
        {!holdsToken && <span className="text-sm text-muted">Il te faut au moins un token de la collection.</span>}
      </div>
      <TxStatusLine entry={entry} />
    </div>
  );
}
