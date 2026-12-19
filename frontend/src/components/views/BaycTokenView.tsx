"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { publicClient } from "@/lib/clients";
import { ADDRESSES, fakeBaycAbi } from "@/lib/contracts";
import { getBaycToken, getMetadata, TokenNotFoundError } from "@/lib/nft";
import { AddressLink, Button, Notice, PageHeader, Skeleton } from "@/components/ui";
import { IpfsImage } from "@/components/IpfsImage";

const backLink = (
  <Link href="/fakeBayc" className="text-sm text-accent underline-offset-4 hover:underline">
    Retour à FakeBAYC
  </Link>
);

export function BaycTokenView({ tokenId }: { tokenId: string }) {
  const valid = /^\d+$/.test(tokenId);
  const id = valid ? BigInt(tokenId) : 0n;

  const token = useQuery({
    queryKey: ["fakeBayc", "token", tokenId],
    enabled: valid,
    queryFn: () => getBaycToken(id),
  });

  const metadata = useQuery({
    queryKey: ["metadata", token.data?.uri],
    enabled: token.data !== undefined,
    staleTime: Infinity, // les métadonnées IPFS sont immuables
    queryFn: () => getMetadata(token.data!.uri),
  });

  const totalSupply = useQuery({
    queryKey: ["fakeBayc", "totalSupply"],
    enabled: token.error instanceof TokenNotFoundError,
    queryFn: () =>
      publicClient.readContract({ address: ADDRESSES.fakeBayc, abi: fakeBaycAbi, functionName: "totalSupply" }),
  });

  if (!valid) {
    return (
      <Notice tone="error" title={`« ${tokenId} » n'est pas un numéro de token`} action={backLink}>
        Un identifiant de token est un entier positif, par exemple 0 ou 12.
      </Notice>
    );
  }

  if (token.error) {
    const notFound = token.error instanceof TokenNotFoundError;
    return (
      <Notice tone="error" title={notFound ? `Le token #${tokenId} n'existe pas` : "Lecture du token impossible"} action={backLink}>
        {notFound
          ? totalSupply.data !== undefined
            ? `Seuls les tokens #0 à #${totalSupply.data - 1n} ont été mintés pour l'instant.`
            : "Ce token n'a pas encore été minté."
          : token.error.message}
      </Notice>
    );
  }

  return (
    <>
      <PageHeader
        title={`FakeBAYC #${tokenId}`}
        meta={
          token.data ? (
            <>
              <span>
                Propriétaire <AddressLink address={token.data.owner} />
              </span>
              <Link href={`/fakeBayc/gallery/${token.data.owner}`} className="text-accent underline-offset-4 hover:underline">
                Sa galerie
              </Link>
            </>
          ) : (
            <Skeleton className="h-5 w-48" />
          )
        }
      />

      <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
        {metadata.data?.image ? (
          <IpfsImage uri={metadata.data.image} alt={`FakeBAYC #${tokenId}`} className="aspect-square rounded-lg" />
        ) : metadata.error ? (
          <Notice
            tone="error"
            title="Métadonnées indisponibles"
            action={<Button onClick={() => metadata.refetch()}>Réessayer</Button>}
          >
            Aucune gateway IPFS n&apos;a répondu à temps.
          </Notice>
        ) : (
          <Skeleton className="aspect-square w-full rounded-lg" />
        )}

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Attributs</h2>
          {metadata.data?.attributes ? (
            <dl className="divide-y divide-line border-y border-line text-sm">
              {metadata.data.attributes.map((attr) => (
                <div key={attr.trait_type} className="flex justify-between gap-4 py-2">
                  <dt className="text-muted">{attr.trait_type}</dt>
                  <dd className="text-right font-medium">{attr.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            !metadata.error && <Skeleton className="h-40 w-full" />
          )}
        </section>
      </div>
    </>
  );
}
