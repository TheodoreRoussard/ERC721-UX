"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getAddress, isAddress } from "viem";
import { publicClient } from "@/lib/clients";
import { ADDRESSES, fakeBaycAbi } from "@/lib/contracts";
import { getMetadata, getOwnedTokenIds } from "@/lib/nft";
import { AddressLink, Notice, PageHeader, Skeleton } from "@/components/ui";
import { IpfsImage } from "@/components/IpfsImage";

/** Vrai dès que l'élément approche du viewport : les métadonnées ne sont chargées qu'à ce moment. */
function useNearViewport<T extends Element>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);
  return { ref, visible };
}

function GalleryCard({ tokenId }: { tokenId: bigint }) {
  const { ref, visible } = useNearViewport<HTMLLIElement>();
  const metadata = useQuery({
    queryKey: ["fakeBayc", "card", tokenId.toString()],
    enabled: visible,
    staleTime: Infinity,
    queryFn: async () => {
      const uri = await publicClient.readContract({
        address: ADDRESSES.fakeBayc,
        abi: fakeBaycAbi,
        functionName: "tokenURI",
        args: [tokenId],
      });
      return getMetadata(uri);
    },
  });

  return (
    <li ref={ref}>
      <Link href={`/fakeBayc/${tokenId}`} className="group flex flex-col gap-2">
        {metadata.data?.image ? (
          <IpfsImage uri={metadata.data.image} alt={`FakeBAYC #${tokenId}`} className="aspect-square rounded-lg" />
        ) : (
          <Skeleton className="aspect-square w-full rounded-lg" />
        )}
        <span className="font-mono text-sm group-hover:underline group-hover:underline-offset-4">#{tokenId.toString()}</span>
      </Link>
    </li>
  );
}

export function BaycGalleryView({ owner }: { owner: string }) {
  const valid = isAddress(owner, { strict: false });

  const ids = useQuery({
    queryKey: ["fakeBayc", "owned", owner.toLowerCase()],
    enabled: valid,
    queryFn: () => getOwnedTokenIds("fakeBayc", getAddress(owner)),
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
        title="Galerie FakeBAYC"
        meta={
          <>
            <AddressLink address={owner} />
            {ids.data && <span>{ids.data.length} token{ids.data.length > 1 ? "s" : ""}</span>}
          </>
        }
      />

      {ids.error ? (
        <Notice tone="error" title="Lecture de la galerie impossible">
          {ids.error.message}
        </Notice>
      ) : ids.data?.length === 0 ? (
        <Notice
          tone="info"
          title="Cette adresse ne détient aucun FakeBAYC"
          action={
            <Link href="/fakeBayc" className="text-sm text-accent underline-offset-4 hover:underline">
              Claim un token gratuitement
            </Link>
          }
        />
      ) : (
        <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {ids.data
            ? ids.data.map((id) => <GalleryCard key={id.toString()} tokenId={id} />)
            : Array.from({ length: 4 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="aspect-square w-full rounded-lg" />
                </li>
              ))}
        </ul>
      )}
    </>
  );
}
