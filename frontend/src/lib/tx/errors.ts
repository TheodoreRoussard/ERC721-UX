import {
  BaseError,
  ContractFunctionRevertedError,
  InsufficientFundsError,
  UserRejectedRequestError,
} from "viem";
import { walletErrorMessage } from "@/lib/wallet/errors";

// Raisons de revert des contrats du TD → message qui dit quoi faire.
const REVERT_HINTS: Record<string, string> = {
  "Evaluator: already submitted": "Tu as déjà appelé submitExercise() avec ce wallet.",
  "Evaluator: no submission": "Appelle d'abord submitExercise() depuis la page d'accueil.",
  "Evaluator: no FakeBAYC held": "Ton wallet ne détient aucun FakeBAYC : claim un token d'abord.",
  "Evaluator: no FakeNefturians held": "Ton wallet ne détient aucun FakeNefturians : achète un token d'abord.",
  "Evaluator: no FakeMeebits held": "Ton wallet ne détient aucun FakeMeebits : claim un token d'abord.",
  "FakeNefturians: insufficient payment": "Le montant envoyé est inférieur au prix du token.",
  "Claimer: token already claimed": "Ce token vient d'être claim : choisis-en un autre.",
  "Claimer: tokenId out of bounds": "Cet identifiant de token est hors limites.",
  "Claimer: signer not whitelisted": "Signature invalide pour ce token.",
};

/** Transforme n'importe quelle erreur d'envoi de transaction en message actionnable. */
export function txErrorMessage(error: unknown): string {
  if (error instanceof BaseError) {
    const revert = error.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      const reason = revert.reason ?? revert.data?.errorName;
      return (reason && REVERT_HINTS[reason]) ?? `Refusée par le contrat : ${reason ?? "raison inconnue"}.`;
    }
    if (error.walk((e) => e instanceof UserRejectedRequestError)) {
      return "Signature refusée dans le wallet.";
    }
    if (error.walk((e) => e instanceof InsufficientFundsError)) {
      return "Solde ETH insuffisant pour payer la transaction et le gas.";
    }
    return error.shortMessage;
  }
  return walletErrorMessage(error);
}
