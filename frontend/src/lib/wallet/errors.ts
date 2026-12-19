// Codes d'erreur standard des providers EIP-1193 (EIP-1193 + EIP-1474 + wallets).
export const RPC_ERROR = {
  USER_REJECTED: 4001,
  UNRECOGNIZED_CHAIN: 4902,
  REQUEST_PENDING: -32002,
} as const;

type MaybeRpcError = {
  code?: unknown;
  data?: { originalError?: { code?: unknown } };
};

/** Extrait le code d'erreur RPC, y compris quand il est imbriqué (MetaMask mobile). */
export function getRpcErrorCode(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const { code, data } = error as MaybeRpcError;
  if (typeof code === "number") return code;
  const nested = data?.originalError?.code;
  return typeof nested === "number" ? nested : undefined;
}

/** Message lisible pour l'utilisateur à partir d'une erreur renvoyée par le wallet. */
export function walletErrorMessage(error: unknown): string {
  switch (getRpcErrorCode(error)) {
    case RPC_ERROR.USER_REJECTED:
      return "Demande refusée dans le wallet.";
    case RPC_ERROR.REQUEST_PENDING:
      return "Une demande est déjà ouverte dans ton wallet : ouvre l'extension pour y répondre.";
    case RPC_ERROR.UNRECOGNIZED_CHAIN:
      return "Ce réseau n'est pas configuré dans ton wallet.";
  }
  return error instanceof Error ? error.message : "Erreur inattendue du wallet.";
}
