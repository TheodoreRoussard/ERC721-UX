import { toHex, type Hash } from "viem";
import { sepolia } from "viem/chains";

export const TARGET_CHAIN = sepolia;

/** 11155111 */
export const TARGET_CHAIN_ID = sepolia.id;

/** "0xaa36a7" — format attendu par les méthodes RPC du wallet et renvoyé par `chainChanged`. */
export const TARGET_CHAIN_ID_HEX = toHex(sepolia.id);

const EXPLORER = sepolia.blockExplorers.default.url;

export const explorerTxUrl = (hash: Hash) => `${EXPLORER}/tx/${hash}`;
export const explorerAddressUrl = (address: string) => `${EXPLORER}/address/${address}`;
