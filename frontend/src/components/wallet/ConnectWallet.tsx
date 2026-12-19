"use client";

import { TARGET_CHAIN } from "@/lib/chain";
import { useEnsName } from "@/hooks/useEnsName";
import { Button, shortHex } from "@/components/ui";
import { useWallet, type ConnectorKind } from "./WalletProvider";
import { WalletConnectQrDialog } from "./WalletConnectQrDialog";

const CONNECTOR_LABEL: Record<ConnectorKind, string> = {
  injected: "extension",
  walletconnect: "WalletConnect",
};

export function ConnectWallet() {
  const wallet = useWallet();
  const ens = useEnsName(wallet.address);
  const busy = wallet.status === "connecting";

  return (
    <div className="flex flex-col items-end gap-1">
      {wallet.status === "connected" && wallet.address ? (
        <div className="flex flex-wrap items-center justify-end gap-3 text-sm">
          {wallet.isWrongChain ? (
            <Button onClick={wallet.switchToSepolia}>Passer sur {TARGET_CHAIN.name}</Button>
          ) : (
            <span className="flex items-center gap-1.5 text-muted">
              <span aria-hidden className="size-2 rounded-full bg-success" />
              {TARGET_CHAIN.name}
            </span>
          )}
          {/* ENS inverse : le nom principal remplace l'hexa quand il existe. */}
          <span
            className={ens.data ? "font-medium" : "font-mono"}
            title={`${wallet.address} · via ${wallet.connector && CONNECTOR_LABEL[wallet.connector]}`}
          >
            {ens.data ?? shortHex(wallet.address)}
          </span>
          <button
            type="button"
            onClick={wallet.disconnect}
            className="text-muted underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline"
          >
            Déconnecter
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <Button
            variant="primary"
            onClick={wallet.connectInjected}
            disabled={busy || !wallet.hasInjectedWallet}
            title={wallet.hasInjectedWallet ? undefined : "Aucune extension wallet détectée"}
          >
            Connecter le wallet
          </Button>
          <Button onClick={wallet.connectWalletConnect} disabled={busy}>
            WalletConnect
          </Button>
        </div>
      )}

      {wallet.error && (
        <p role="alert" className="text-sm text-danger">
          {wallet.error}
        </p>
      )}

      <WalletConnectQrDialog uri={wallet.wcUri} onCancel={wallet.cancelWalletConnect} />
    </div>
  );
}
