import { ContractFunctionRevertedError, BaseError, type Address } from "viem";
import { publicClient } from "./clients";
import { ADDRESSES, fakeBaycAbi, fakeNefturiansAbi } from "./contracts";
import { fetchJsonWithFallback } from "./ipfs";

export type NftAttribute = { trait_type: string; value: string | number };
/** Les métadonnées FakeBAYC n'ont ni `name` ni `description`. */
export type NftMetadata = { image?: string; attributes?: NftAttribute[] };

/** Erreur dédiée : le token n'existe pas (tokenURI/ownerOf revert). */
export class TokenNotFoundError extends Error {}

const isRevert = (error: unknown) =>
  error instanceof BaseError && error.walk((e) => e instanceof ContractFunctionRevertedError) !== null;

export async function getBaycToken(tokenId: bigint) {
  try {
    const [uri, owner] = await Promise.all([
      publicClient.readContract({ address: ADDRESSES.fakeBayc, abi: fakeBaycAbi, functionName: "tokenURI", args: [tokenId] }),
      publicClient.readContract({ address: ADDRESSES.fakeBayc, abi: fakeBaycAbi, functionName: "ownerOf", args: [tokenId] }),
    ]);
    return { uri, owner };
  } catch (error) {
    // OpenZeppelin 4.9 : "ERC721: invalid token ID" quand le token n'est pas minté.
    if (isRevert(error)) throw new TokenNotFoundError(`Le token #${tokenId} n'existe pas.`);
    throw error;
  }
}

export const getMetadata = (uri: string) => fetchJsonWithFallback<NftMetadata>(uri);

type EnumerableCollection = "fakeBayc" | "fakeNefturians";
const ENUMERABLE_ABI = { fakeBayc: fakeBaycAbi, fakeNefturians: fakeNefturiansAbi } as const;

/**
 * Ids des tokens détenus par `owner` (ERC721Enumerable) : balanceOf puis tokenOfOwnerByIndex.
 * Les N lectures partent en parallèle et sont regroupées en un seul multicall.
 */
export async function getOwnedTokenIds(collection: EnumerableCollection, owner: Address): Promise<bigint[]> {
  const address = ADDRESSES[collection];
  const abi = ENUMERABLE_ABI[collection];
  const balance = await publicClient.readContract({ address, abi, functionName: "balanceOf", args: [owner] });
  const ids = await Promise.all(
    Array.from({ length: Number(balance) }, (_, i) =>
      publicClient.readContract({ address, abi, functionName: "tokenOfOwnerByIndex", args: [owner, BigInt(i)] }),
    ),
  );
  return ids.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}
