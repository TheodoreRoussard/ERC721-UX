"use client";

import { explorerTxUrl } from "@/lib/chain";
import { ExternalLink, Section, shortHex } from "@/components/ui";
import { useTx, type TxEntry } from "./TxProvider";

const PENDING_LABEL = {
  simulating: "Vérification de la transaction…",
  signing: "Confirme dans ton wallet…",
  pending: "En attente de minage…",
} as const;

function Pulse() {
  return <span aria-hidden className="inline-block size-2 animate-pulse rounded-full bg-warning" />;
}

/** État d'une transaction, affiché à côté du bouton qui l'a lancée. */
export function TxStatusLine({ entry }: { entry?: TxEntry }) {
  if (!entry) return null;

  if (entry.status === "failed") {
    return (
      <p role="alert" className="flex items-start gap-2 text-sm text-danger">
        <span aria-hidden>⚠</span>
        <span>{entry.error}</span>
      </p>
    );
  }

  if (entry.status === "confirmed") {
    return (
      <p role="status" className="flex flex-wrap items-center gap-x-2 text-sm text-success">
        <span aria-hidden>✓</span>
        <span>
          Confirmée · bloc <span className="font-mono">{entry.blockNumber?.toLocaleString("fr-FR")}</span>
        </span>
        {entry.hash && <ExternalLink href={explorerTxUrl(entry.hash)}>Etherscan</ExternalLink>}
      </p>
    );
  }

  return (
    <p role="status" className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
      <Pulse />
      <span>{PENDING_LABEL[entry.status]}</span>
      {entry.hash && (
        <ExternalLink href={explorerTxUrl(entry.hash)} className="font-mono">
          {shortHex(entry.hash)}
        </ExternalLink>
      )}
    </p>
  );
}

const STATUS_TEXT: Record<TxEntry["status"], string> = {
  simulating: "vérification",
  signing: "signature",
  pending: "en attente",
  confirmed: "confirmée",
  failed: "échouée",
};

const STATUS_COLOR: Record<TxEntry["status"], string> = {
  simulating: "text-muted",
  signing: "text-muted",
  pending: "text-warning",
  confirmed: "text-success",
  failed: "text-danger",
};

/** Journal de toutes les transactions de la session, en bas de chaque page. */
export function TxLog() {
  const { entries } = useTx();

  return (
    <Section title="Transactions de la session">
      {entries.length === 0 ? (
        <p className="text-sm text-muted">
          Aucune transaction pour l&apos;instant. Elles s&apos;afficheront ici avec leur lien Etherscan.
        </p>
      ) : (
        <table className="w-full text-sm">
          <thead className="sr-only">
            <tr>
              <th>Appel</th>
              <th>Statut</th>
              <th>Transaction</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {entries.map((e) => (
              <tr key={e.id} className="align-top">
                <td className="py-2 pr-4 font-mono">{e.label}</td>
                <td className={`py-2 pr-4 ${STATUS_COLOR[e.status]}`}>
                  {STATUS_TEXT[e.status]}
                  {e.status === "failed" && <span className="block text-xs text-muted">{e.error}</span>}
                </td>
                <td className="py-2 text-right">
                  {e.hash ? (
                    <ExternalLink href={explorerTxUrl(e.hash)} className="font-mono">
                      {shortHex(e.hash)}
                    </ExternalLink>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Section>
  );
}
