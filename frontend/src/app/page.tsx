import Link from "next/link";
import { ADDRESSES } from "@/lib/contracts";
import { explorerAddressUrl } from "@/lib/chain";

// Pages à créer au fil du TD (cf. README du workshop erc721-ux-101).
const ROUTES = [
  { href: "/chain-info", label: "Chain info" },
  { href: "/fakeBayc", label: "FakeBAYC — claim gratuit" },
  { href: "/fakeNefturians", label: "FakeNefturians — achat payable" },
  { href: "/fakeMeebits", label: "FakeMeebits — claim par signature" },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-6 py-16">
      <header>
        <h1 className="text-3xl font-semibold">ERC721 UX 101</h1>
        <p className="mt-2 text-zinc-500">dApp Sepolia — Next.js + viem</p>
      </header>

      <section>
        <h2 className="mb-3 text-lg font-medium">Pages</h2>
        <ul className="flex flex-col gap-2">
          {ROUTES.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="underline underline-offset-4">
                {r.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-medium">Contrats du TD</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 font-mono text-sm">
          {Object.entries(ADDRESSES).map(([name, address]) => (
            <div key={name} className="contents">
              <dt>{name}</dt>
              <dd className="truncate">
                <a
                  href={explorerAddressUrl(address)}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4"
                >
                  {address}
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
