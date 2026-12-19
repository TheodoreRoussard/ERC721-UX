import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { ConnectWallet } from "@/components/wallet/ConnectWallet";
import { WalletProvider } from "@/components/wallet/WalletProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ERC721 UX 101",
  description: "dApp Sepolia pour le workshop ERC721 UX 101",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <WalletProvider>
          <header className="flex items-center justify-between gap-4 border-b border-zinc-200 px-6 py-3">
            <Link href="/" className="font-semibold">
              ERC721 UX 101
            </Link>
            <ConnectWallet />
          </header>
          {children}
        </WalletProvider>
      </body>
    </html>
  );
}
