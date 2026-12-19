import { parseAbi, type Address, type Hex } from "viem";
import signatures from "@/data/meebits-signatures.json";

// Adresses du TD (Ethereum Sepolia) — cf. README du workshop erc721-ux-101.
export const ADDRESSES = {
  pointsToken: "0x996BA4faE3a3c2d07aC780401B07E103553eAB92",
  evaluator: "0xe446502701fA5808DB07D817B00B660fB5EA6bFB",
  fakeBayc: "0x262fc337408995376b35f950e98b7fB60CF691f5",
  fakeNefturians: "0x4F4f92733eEEe8405764EaA6D2B7304B59642469",
  fakeMeebits: "0x589d269675BE36E4cFc3a4e04c9E5dad2ef2C4d6",
  fakeMeebitsClaimer: "0xA45C08F929dfEf9a2B3E9eB3A5f9728F594f215a",
} as const satisfies Record<string, Address>;

// ABIs minimales en format "human-readable" : viem en déduit les types TS
// (arguments et valeurs de retour) grâce à `parseAbi` + littéraux constants.

export const evaluatorAbi = parseAbi([
  "function submitExercise()",
  "function ex1_claimedFakeBAYC()",
  "function ex2_boughtFakeNefturians()",
  "function ex3_claimedFakeMeebits()",
  "function hasSubmitted(address) view returns (bool)",
  "function exerciseProgression(address, uint256) view returns (bool)",
  "event StudentRegistered(address indexed student)",
  "event PointsAwarded(address indexed student, uint256 exerciseId, uint256 points)",
]);

export const pointsTokenAbi = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function symbol() view returns (string)",
]);

const erc721Read = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string)",
] as const;

const erc721Enumerable = [
  "function totalSupply() view returns (uint256)",
  "function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)",
  "function tokenByIndex(uint256 index) view returns (uint256)",
] as const;

export const fakeBaycAbi = parseAbi([
  ...erc721Read,
  ...erc721Enumerable,
  "function tokenCounter() view returns (uint256)",
  "function claimAToken()",
]);

export const fakeNefturiansAbi = parseAbi([
  ...erc721Read,
  ...erc721Enumerable,
  "function tokenCounter() view returns (uint256)",
  "function tokenPrice() view returns (uint256)",
  "function buyAToken() payable",
]);

/** FakeMeebits n'est PAS ERC721Enumerable : impossible de lister les tokens d'une adresse. */
export const fakeMeebitsAbi = parseAbi([...erc721Read]);

export const fakeMeebitsClaimerAbi = parseAbi([
  "function maxTokenId() view returns (uint256)",
  "function tokensThatWereClaimed(uint256) view returns (bool)",
  "function claimAToken(uint256 tokenToClaim, bytes signature) payable",
  "event ATokenWasClaimed(uint256 indexed tokenNumber, address indexed tokenClaimer)",
]);

/** Signatures fournies par le TD (signatures/output-sig.json), tokens 0 à 99. */
export const MEEBITS_SIGNATURES = signatures as { tokenNumber: number; signature: Hex }[];
