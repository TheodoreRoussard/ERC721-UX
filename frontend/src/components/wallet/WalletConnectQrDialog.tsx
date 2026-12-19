"use client";

import Image from "next/image";
import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";

type Props = {
  /** URI `wc:…` émise par `display_uri` ; `undefined` ferme la fenêtre. */
  uri?: string;
  onCancel: () => void;
};

const QR_SIZE = 288;

/**
 * Fenêtre d'appairage WalletConnect « faite maison » (le TD interdit Web3Modal/AppKit).
 * <dialog> natif + showModal() : focus piégé, fond inerte et touche Échap gérés par le navigateur.
 */
export function WalletConnectQrDialog({ uri, onCancel }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [qr, setQr] = useState<{ uri: string; dataUrl: string }>();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (uri && !dialog.open) dialog.showModal();
    if (!uri && dialog.open) dialog.close();
  }, [uri]);

  useEffect(() => {
    if (!uri) return;
    let cancelled = false;
    QRCode.toDataURL(uri, { margin: 1, width: QR_SIZE }).then((dataUrl) => {
      if (!cancelled) setQr({ uri, dataUrl });
    });
    return () => {
      cancelled = true;
    };
  }, [uri]);

  // Ne jamais afficher le QR d'une URI précédente (elle n'est plus valable).
  const dataUrl = qr && qr.uri === uri ? qr.dataUrl : undefined;

  const copy = async () => {
    if (!uri) return;
    await navigator.clipboard.writeText(uri);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="wc-dialog-title"
      onCancel={(e) => {
        e.preventDefault(); // Échap : on passe par onCancel pour aussi annuler l'appairage
        onCancel();
      }}
      className="m-auto rounded-xl bg-surface p-6 text-ink shadow-xl backdrop:bg-black/50"
    >
      <h2 id="wc-dialog-title" className="text-lg font-semibold">
        Scanner avec ton wallet mobile
      </h2>
      <p className="mt-1 text-sm text-muted">
        Ouvre l&apos;app de ton wallet (MetaMask, Rainbow, Trust…) et scanne ce QR code.
      </p>

      <div className="mt-4 flex justify-center">
        {dataUrl ? (
          <Image src={dataUrl} alt="QR code WalletConnect" width={QR_SIZE} height={QR_SIZE} unoptimized />
        ) : (
          <div
            className="animate-pulse rounded-lg bg-line"
            style={{ width: QR_SIZE, height: QR_SIZE }}
            aria-label="Génération du QR code"
          />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex gap-3">
          {/* Sur mobile, le lien wc: ouvre directement un wallet installé. */}
          <a href={uri} className="underline underline-offset-4">
            Ouvrir dans un wallet
          </a>
          <button type="button" onClick={copy} className="underline underline-offset-4">
            {copied ? "Copié" : "Copier le lien"}
          </button>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-line-strong px-3 py-1.5 hover:bg-canvas"
        >
          Annuler
        </button>
      </div>
    </dialog>
  );
}
