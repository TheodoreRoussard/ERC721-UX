import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { ChainGuard } from "@/components/ChainGuard";
import { Providers } from "@/components/Providers";
import { SiteNav } from "@/components/SiteNav";
import { TxLog } from "@/components/tx/TxStatus";
import { ConnectWallet } from "@/components/wallet/ConnectWallet";
import "./globals.css";

// Plex : sans et mono d'une même famille, dessinées pour les interfaces techniques.
// Seuls les poids réellement utilisés sont chargés.
const plexSans = IBM_Plex_Sans({ variable: "--font-plex-sans", subsets: ["latin"], weight: ["400", "500", "600"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: { default: "ERC721 UX 101", template: "%s · ERC721 UX 101" },
  description: "dApp Sepolia pour le workshop ERC721 UX 101",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${plexSans.variable} ${plexMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Providers>
          {/* usePathname : composants client isolés dans Suspense (exigé par cacheComponents). */}
          <Suspense fallback={null}>
            <ChainGuard />
          </Suspense>
          <header className="border-b border-line bg-surface">
            <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-3">
              <div className="flex items-center gap-8">
                <Link href="/" className="font-semibold">
                  ERC721 UX 101
                </Link>
                <Suspense fallback={null}>
                  <SiteNav />
                </Suspense>
              </div>
              <ConnectWallet />
            </div>
          </header>
          <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-10">
            {children}
            <TxLog />
          </main>
        </Providers>
      </body>
    </html>
  );
}
