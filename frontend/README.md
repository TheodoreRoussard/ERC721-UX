# ERC721 UX 101 — frontend

dApp Next.js (App Router) + viem pour le workshop
[ERC721 UX 101](https://github.com/Elli610/Blockchain-101/tree/main/workshops/solidity/erc721-ux-101),
connectée aux contrats du TD sur **Ethereum Sepolia**.

## Démarrage

```bash
cd frontend
cp .env.example .env.local   # puis renseigner la clé Alchemy et le project ID WalletConnect
pnpm install
pnpm dev                     # http://localhost:3000
```

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_ALCHEMY_API_KEY` | RPC Sepolia (lectures) et Mainnet (ENS). Sans clé : RPC publics, rate-limités. |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | Project ID WalletConnect v2 ([cloud.reown.com](https://cloud.reown.com)). |

## Structure

```
src/
  app/                    routes App Router
  lib/
    env.ts                lecture des variables NEXT_PUBLIC_*
    clients.ts            publicClient Sepolia (multicall) + client Mainnet pour ENS
    chain.ts              chaîne cible (Sepolia), ids hex, liens Etherscan
    contracts.ts          adresses + ABIs minimales + signatures FakeMeebits
  data/
    meebits-signatures.json   signatures fournies par le TD (tokens 0 à 99)
  types/
    ethereum.d.ts         typage de window.ethereum (EIP-1193)
```

## Stack

- **viem** pour toutes les lectures/écritures on-chain.
- **@walletconnect/ethereum-provider** utilisé directement (le TD interdit wagmi, RainbowKit et
  Web3Modal pour la partie connexion wallet).
