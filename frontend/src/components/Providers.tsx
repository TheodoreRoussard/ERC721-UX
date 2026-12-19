"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { TokenNotFoundError } from "@/lib/nft";
import { TxProvider } from "@/components/tx/TxProvider";
import { WalletProvider } from "@/components/wallet/WalletProvider";

export function Providers({ children }: { children: ReactNode }) {
  // Un QueryClient par navigateur (créé une fois, pas à chaque rendu).
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000, // ~1 bloc Sepolia : inutile de relire plus souvent
            refetchOnWindowFocus: false,
            // Un token inexistant ne va pas apparaître en réessayant.
            retry: (count, error) => !(error instanceof TokenNotFoundError) && count < 2,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <WalletProvider>
        <TxProvider>{children}</TxProvider>
      </WalletProvider>
    </QueryClientProvider>
  );
}
