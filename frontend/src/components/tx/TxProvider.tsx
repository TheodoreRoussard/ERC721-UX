"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type {
  Abi,
  Address,
  ContractFunctionArgs,
  ContractFunctionName,
  Hash,
  SimulateContractParameters,
} from "viem";
import { publicClient } from "@/lib/clients";
import { txErrorMessage } from "@/lib/tx/errors";
import { useWallet } from "@/components/wallet/WalletProvider";

/**
 * Cycle de vie d'une écriture :
 * simulation (revert détecté avant de payer du gas) → signature dans le wallet →
 * en attente de minage → confirmée (bloc) | échouée (message actionnable).
 */
export type TxStatus = "simulating" | "signing" | "pending" | "confirmed" | "failed";

export type TxEntry = {
  id: string;
  label: string;
  status: TxStatus;
  hash?: Hash;
  blockNumber?: bigint;
  error?: string;
};

type Mutability = "nonpayable" | "payable";

export type ContractWrite<
  abi extends Abi = Abi,
  functionName extends ContractFunctionName<abi, Mutability> = ContractFunctionName<abi, Mutability>,
> = {
  address: Address;
  abi: abi;
  functionName: functionName;
  args?: ContractFunctionArgs<abi, Mutability, functionName>;
  value?: bigint;
};

type TxContextValue = {
  entries: TxEntry[];
  send: <const abi extends Abi, functionName extends ContractFunctionName<abi, Mutability>>(
    label: string,
    write: ContractWrite<abi, functionName>,
    onStart?: (id: string) => void,
  ) => Promise<boolean>;
};

const TxContext = createContext<TxContextValue | null>(null);

export const isTxBusy = (entry?: TxEntry) =>
  entry !== undefined && (entry.status === "simulating" || entry.status === "signing" || entry.status === "pending");

export function TxProvider({ children }: { children: ReactNode }) {
  const { walletClient, address, isWrongChain } = useWallet();
  const queryClient = useQueryClient();
  const [entries, setEntries] = useState<TxEntry[]>([]);

  const update = useCallback((id: string, patch: Partial<TxEntry>) => {
    setEntries((list) => list.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }, []);

  const send = useCallback<TxContextValue["send"]>(
    async (label, write, onStart) => {
      const id = crypto.randomUUID();
      setEntries((list) => [{ id, label, status: "simulating" }, ...list]);
      onStart?.(id);

      try {
        if (!walletClient || !address) throw new Error("Connecte ton wallet pour envoyer une transaction.");
        if (isWrongChain) throw new Error("Passe sur Sepolia avant d'envoyer une transaction.");

        // 1. Simulation : un revert (ex. "Claimer: token already claimed") est attrapé ici,
        //    avant que l'utilisateur signe et paie du gas pour rien.
        const { request } = await publicClient.simulateContract({
          ...write,
          account: address,
        } as unknown as SimulateContractParameters);

        // 2. Signature et envoi par le wallet.
        update(id, { status: "signing" });
        const hash = await walletClient.writeContract(request);

        // 3. Attente de l'inclusion dans un bloc.
        update(id, { status: "pending", hash });
        const receipt = await publicClient.waitForTransactionReceipt({ hash });
        if (receipt.status === "reverted") {
          throw new Error("La transaction a été annulée on-chain (revert) : le gas est quand même consommé.");
        }

        update(id, { status: "confirmed", blockNumber: receipt.blockNumber });
        // Les lectures (soldes, compteurs, progression) sont rafraîchies partout.
        await queryClient.invalidateQueries();
        return true;
      } catch (error) {
        update(id, { status: "failed", error: txErrorMessage(error) });
        return false;
      }
    },
    [walletClient, address, isWrongChain, update, queryClient],
  );

  const value = useMemo(() => ({ entries, send }), [entries, send]);
  return <TxContext.Provider value={value}>{children}</TxContext.Provider>;
}

export function useTx(): TxContextValue {
  const ctx = useContext(TxContext);
  if (!ctx) throw new Error("useTx doit être utilisé à l'intérieur de <TxProvider>.");
  return ctx;
}

/** Suit la dernière transaction lancée par un bouton donné, pour afficher son état à côté. */
export function useTxAction() {
  const { send, entries } = useTx();
  const [lastId, setLastId] = useState<string>();
  const entry = entries.find((e) => e.id === lastId);

  const run = useCallback<TxContextValue["send"]>(
    (label, write) => send(label, write, setLastId),
    [send],
  );

  return { run, entry, busy: isTxBusy(entry) };
}
