"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { TARGET_CHAIN, TARGET_CHAIN_ID } from "@/lib/chain";
import { Button, Notice, PageHeader } from "@/components/ui";
import { useWallet } from "@/components/wallet/WalletProvider";

/** N'accepte qu'un chemin interne ("/x"), jamais "//site.com" : pas de redirection ouverte. */
function safeReturnPath(from: string | null) {
  return from && from.startsWith("/") && !from.startsWith("//") ? from : "/";
}

export function WrongNetworkView() {
  const { status, isWrongChain, chainId, switchToSepolia } = useWallet();
  const router = useRouter();
  const returnTo = safeReturnPath(useSearchParams().get("from"));

  // Dès que le wallet revient sur Sepolia, on renvoie l'utilisateur là où il était.
  useEffect(() => {
    if (status === "connected" && !isWrongChain) router.replace(returnTo);
  }, [status, isWrongChain, returnTo, router]);

  return (
    <>
      <PageHeader title="Mauvais réseau" />
      {isWrongChain ? (
        <Notice
          tone="error"
          title={`Ton wallet est sur la chaîne ${chainId}`}
          action={
            <Button variant="primary" onClick={switchToSepolia}>
              Passer sur {TARGET_CHAIN.name}
            </Button>
          }
        >
          Cette dApp lit et écrit uniquement sur {TARGET_CHAIN.name} (chain ID {TARGET_CHAIN_ID}). Change de réseau
          pour continuer : tu reviendras automatiquement sur la page précédente.
        </Notice>
      ) : (
        <Notice tone="info" title="Aucun problème de réseau détecté" action={<Link href={returnTo} className="text-accent underline-offset-4 hover:underline">Revenir à la page précédente</Link>}>
          {status === "connected"
            ? `Ton wallet est bien sur ${TARGET_CHAIN.name}.`
            : "Connecte ton wallet : tu seras redirigé ici s'il n'est pas sur Sepolia."}
        </Notice>
      )}
    </>
  );
}
