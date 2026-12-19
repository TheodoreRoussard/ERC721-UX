"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { getAddress, isAddress } from "viem";
import { getOwnedTokenIds } from "@/lib/nft";
import { AddressLink, Notice, PageHeader, Skeleton } from "@/components/ui";

export function NefturiansOwnedView({ owner }: { owner: string }) {
  const valid = isAddress(owner, { strict: false });

  const ids = useQuery({
    queryKey: ["fakeNefturians", "owned", owner.toLowerCase()],
    enabled: valid,
    queryFn: () => getOwnedTokenIds("fakeNefturians", getAddress(owner)),
  });

  if (!valid) {
    return (
      <Notice tone="error" title="Adresse invalide">
        « {owner} » n&apos;est pas une adresse Ethereum (0x suivi de 40 caractères hexadécimaux).
      </Notice>
    );
  }

  return (
    <>
      <PageHeader
        title="Tokens FakeNefturians"
        meta={
          <>
            <AddressLink address={owner} />
            {ids.data && <span>{ids.data.length} token{ids.data.length > 1 ? "s" : ""}</span>}
          </>
        }
      />

      {ids.error ? (
        <Notice tone="error" title="Lecture impossible">
          {ids.error.message}
        </Notice>
      ) : ids.data?.length === 0 ? (
        <Notice
          tone="info"
          title="Cette adresse ne détient aucun FakeNefturians"
          action={
            <Link href="/fakeNefturians" className="text-sm text-accent underline-offset-4 hover:underline">
              Acheter un token
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-wrap gap-2">
          {ids.data
            ? ids.data.map((id) => (
                <li key={id.toString()} className="rounded-md border border-line bg-surface px-3 py-1.5 font-mono text-sm">
                  #{id.toString()}
                </li>
              ))
            : Array.from({ length: 3 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="h-8 w-14" />
                </li>
              ))}
        </ul>
      )}
    </>
  );
}
