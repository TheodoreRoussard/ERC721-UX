"use client";

import { TARGET_CHAIN } from "@/lib/chain";
import { useWallet, type ConnectorKind } from "./WalletProvider";
import { WalletConnectQrDialog } from "./WalletConnectQrDialog";

const CONNECTOR_LABEL: Record<ConnectorKind, string> = {
  injected: "extension",
  walletconnect: "WalletConnect",
};

const button =
  "rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50";

const shortAddress = (address: string) => `${address.slice(0, 6)}…${address.slice(-4)}`;

export function ConnectWallet() {
  const wallet = useWallet();
  const busy = wallet.status === "connecting";

  return (
    <div className="flex flex-col items-end gap-1">
      {wallet.status === "connected" && wallet.address ? (
        <div className="flex flex-wrap items-center justify-end gap-3 text-sm">
          {wallet.isWrongChain ? (
            <>
              <span className="text-red-600">Mauvais réseau (chain {wallet.chainId})</span>
              <button type="button" onClick={wallet.switchToSepolia} className={button}>
                Passer sur {TARGET_CHAIN.name}
              </button>
            </>
          ) : (
            <span className="text-emerald-700">{TARGET_CHAIN.name}</span>
          )}
          <span className="font-mono" title={wallet.address}>
            {shortAddress(wallet.address)}
          </span>
          <span className="text-zinc-500">
            via {wallet.connector && CONNECTOR_LABEL[wallet.connector]}
          </span>
          <button type="button" onClick={wallet.disconnect} className={button}>
            Déconnecter
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={wallet.connectInjected}
            disabled={busy || !wallet.hasInjectedWallet}
            title={wallet.hasInjectedWallet ? undefined : "Aucune extension wallet détectée"}
            className={button}
          >
            Wallet navigateur
          </button>
          <button type="button" onClick={wallet.connectWalletConnect} disabled={busy} className={button}>
            WalletConnect
          </button>
        </div>
      )}

      {wallet.error && (
        <p role="alert" className="text-sm text-red-600">
          {wallet.error}
        </p>
      )}

      <WalletConnectQrDialog uri={wallet.wcUri} onCancel={wallet.cancelWalletConnect} />
    </div>
  );
}
