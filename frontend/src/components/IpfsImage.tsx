"use client";

import { useState } from "react";
import { gatewayUrls } from "@/lib/ipfs";

/**
 * Image IPFS chargée paresseusement (`loading="lazy"`), avec bascule automatique sur la
 * gateway suivante si la précédente échoue.
 */
export function IpfsImage({ uri, alt, className = "" }: { uri: string; alt: string; className?: string }) {
  const urls = gatewayUrls(uri);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const failed = attempt >= urls.length;

  return (
    <div className={`relative overflow-hidden bg-line ${className}`}>
      {!failed ? (
        // <img> natif : next/image n'apporte rien sur des gateways IPFS externes non optimisées.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={urls[attempt]}
          src={urls[attempt]}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setAttempt((a) => a + 1)}
          className={`size-full object-cover transition-opacity duration-200 ease-out ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      ) : (
        <p className="flex size-full items-center justify-center p-4 text-center text-xs text-muted">
          Image indisponible sur les gateways IPFS
        </p>
      )}
      {!loaded && !failed && <span aria-hidden className="absolute inset-0 animate-pulse bg-line" />}
    </div>
  );
}
