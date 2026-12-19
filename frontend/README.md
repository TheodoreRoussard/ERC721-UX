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

## Pages

| Route | Contenu |
|---|---|
| `/` | Progression dans l'Evaluator, points, inscription (`submitExercise`) |
| `/chain-info` | Chain ID du wallet, dernier bloc (temps réel), adresse connectée |
| `/wrong-network` | Page d'erreur, redirection automatique si le wallet n'est pas sur Sepolia |
| `/fakeBayc` | Nom, tokens mintés, claim gratuit, validation ex1 |
| `/fakeBayc/[tokenId]` | Image et attributs du token, état d'erreur si inexistant |
| `/fakeBayc/gallery/[address]` | Tokens détenus par une adresse, métadonnées et images chargées à l'approche du viewport |
| `/fakeNefturians` | Prix lu on-chain, achat payable, validation ex2 |
| `/fakeNefturians/[address]` | Ids des tokens détenus par une adresse |
| `/fakeMeebits` | Ids signés encore libres, claim par signature, validation ex3 |

Toutes les écritures passent par `useTxAction` : simulation (revert détecté avant de signer),
signature, attente de minage, puis confirmation avec lien Etherscan ou message d'erreur
actionnable. Le journal des transactions de la session est affiché en bas de chaque page.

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
