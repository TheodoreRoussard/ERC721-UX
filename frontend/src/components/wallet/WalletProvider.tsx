"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  createWalletClient,
  custom,
  getAddress,
  type Account,
  type Address,
  type CustomTransport,
  type EIP1193Provider,
  type WalletClient,
} from "viem";
import { TARGET_CHAIN, TARGET_CHAIN_ID } from "@/lib/chain";
import { walletErrorMessage } from "@/lib/wallet/errors";
import { switchToSepolia as requestSwitchToSepolia } from "@/lib/wallet/switchToSepolia";
import { asEip1193, getWalletConnectProvider } from "@/lib/wallet/walletconnect";

export type ConnectorKind = "injected" | "walletconnect";
export type WalletStatus = "disconnected" | "connecting" | "connected";
export type SepoliaWalletClient = WalletClient<CustomTransport, typeof TARGET_CHAIN, Account>;

/** Une connexion active : quel provider, via quel connecteur, quel compte, quelle chaîne. */
type Session = {
  provider: EIP1193Provider;
  connector: ConnectorKind;
  address: Address;
  chainId: number;
};

type WalletContextValue = {
  status: WalletStatus;
  address?: Address;
  chainId?: number;
  connector?: ConnectorKind;
  isWrongChain: boolean;
  hasInjectedWallet: boolean;
  /** Client viem prêt pour `writeContract` / `sendTransaction`, défini une fois connecté. */
  walletClient?: SepoliaWalletClient;
  error?: string;
  /** URI WalletConnect à afficher en QR code pendant l'appairage. */
  wcUri?: string;
  connectInjected: () => Promise<void>;
  connectWalletConnect: () => Promise<void>;
  cancelWalletConnect: () => void;
  disconnect: () => Promise<void>;
  switchToSepolia: () => Promise<void>;
};

const STORAGE_KEY = "erc721-ux:connector";
const WalletContext = createContext<WalletContextValue | null>(null);

// `chainChanged` / `eth_chainId` renvoient de l'hexa ("0xaa36a7"), WalletConnect expose un
// number : Number() gère les deux formats.
const toChainId = (value: string | number) => Number(value);

// window.ethereum ne change pas après le chargement : pas d'abonnement nécessaire.
const subscribeNoop = () => () => {};

export function WalletProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string>();
  const [wcUri, setWcUri] = useState<string>();
  const wcCancelledRef = useRef(false);

  // Rendu serveur : false. Navigateur : présence de l'extension. useSyncExternalStore évite
  // le décalage d'hydratation qu'on aurait en lisant window.ethereum pendant le rendu.
  const hasInjectedWallet = useSyncExternalStore(
    subscribeNoop,
    () => window.ethereum !== undefined,
    () => false,
  );

  const startSession = useCallback(
    (provider: EIP1193Provider, connector: ConnectorKind, accounts: readonly string[], chainId: number) => {
      if (!accounts[0]) {
        setError("Aucun compte autorisé par le wallet.");
        return;
      }
      setSession({ provider, connector, address: getAddress(accounts[0]), chainId });
      localStorage.setItem(STORAGE_KEY, connector);
      setError(undefined);
    },
    [],
  );

  const clearSession = useCallback(() => {
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // Reconnexion silencieuse au chargement, sans popup : seulement si l'utilisateur
  // s'était connecté lors d'une visite précédente.
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as ConnectorKind | null;
    let cancelled = false;

    (async () => {
      try {
        if (saved === "injected" && window.ethereum) {
          const eth = window.ethereum;
          // eth_accounts (≠ eth_requestAccounts) : renvoie les comptes déjà autorisés, sans popup.
          const accounts = await eth.request({ method: "eth_accounts" });
          if (cancelled || accounts.length === 0) return;
          const chainId = await eth.request({ method: "eth_chainId" });
          if (!cancelled) startSession(eth, "injected", accounts, toChainId(chainId));
        } else if (saved === "walletconnect") {
          const wc = await getWalletConnectProvider();
          if (cancelled || !wc.session || wc.accounts.length === 0) return;
          startSession(asEip1193(wc), "walletconnect", wc.accounts, wc.chainId);
        }
      } catch {
        // Reconnexion best-effort : en cas d'échec on reste simplement déconnecté.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [startSession]);

  // Réagir à ce que l'utilisateur fait directement dans son wallet.
  const provider = session?.provider;
  const connector = session?.connector;
  useEffect(() => {
    if (!provider) return;

    const onAccountsChanged = (accounts: readonly Address[]) => {
      // Liste vide : wallet verrouillé, ou site déconnecté depuis l'extension.
      if (accounts.length === 0) clearSession();
      else setSession((s) => s && { ...s, address: getAddress(accounts[0]) });
    };
    const onChainChanged = (chainId: string) =>
      setSession((s) => s && { ...s, chainId: toChainId(chainId) });
    const onDisconnect = () => clearSession();

    provider.on("accountsChanged", onAccountsChanged);
    provider.on("chainChanged", onChainChanged);
    // Pour un wallet injecté, `disconnect` signifie « perte du RPC », pas « l'utilisateur est
    // parti » : on ne l'écoute que pour WalletConnect (session fermée depuis le mobile).
    if (connector === "walletconnect") provider.on("disconnect", onDisconnect);

    return () => {
      provider.removeListener("accountsChanged", onAccountsChanged);
      provider.removeListener("chainChanged", onChainChanged);
      provider.removeListener("disconnect", onDisconnect);
    };
  }, [provider, connector, clearSession]);

  const connectInjected = useCallback(async () => {
    const eth = window.ethereum;
    if (!eth) {
      setError("Aucun wallet navigateur détecté. Installe MetaMask ou utilise WalletConnect.");
      return;
    }
    setConnecting(true);
    setError(undefined);
    try {
      const accounts = await eth.request({ method: "eth_requestAccounts" }); // ouvre la popup
      const chainId = await eth.request({ method: "eth_chainId" });
      startSession(eth, "injected", accounts, toChainId(chainId));
    } catch (e) {
      setError(walletErrorMessage(e));
    } finally {
      setConnecting(false);
    }
  }, [startSession]);

  const connectWalletConnect = useCallback(async () => {
    setConnecting(true);
    setError(undefined);
    wcCancelledRef.current = false;
    const onDisplayUri = (uri: string) => setWcUri(uri);

    let wc: Awaited<ReturnType<typeof getWalletConnectProvider>> | undefined;
    try {
      wc = await getWalletConnectProvider();
      wc.on("display_uri", onDisplayUri);
      await wc.connect(); // se résout quand le wallet mobile approuve la session
      startSession(asEip1193(wc), "walletconnect", wc.accounts, wc.chainId);
    } catch (e) {
      if (!wcCancelledRef.current) setError(walletErrorMessage(e));
    } finally {
      wc?.removeListener("display_uri", onDisplayUri);
      setWcUri(undefined);
      setConnecting(false);
    }
  }, [startSession]);

  const cancelWalletConnect = useCallback(() => {
    wcCancelledRef.current = true;
    setWcUri(undefined);
    // Fait rejeter le `connect()` en attente ; le `finally` ci-dessus nettoie l'état.
    void getWalletConnectProvider().then((wc) => wc.signer.abortPairingAttempt());
  }, []);

  const disconnect = useCallback(async () => {
    const current = session;
    clearSession();
    if (!current) return;
    try {
      if (current.connector === "walletconnect") {
        await (await getWalletConnectProvider()).disconnect(); // ferme la session côté mobile
      } else {
        // Une extension ne peut pas être « déconnectée » par le site ; on révoque la permission
        // quand le wallet le permet (MetaMask), sinon l'état local suffit.
        await current.provider.request({
          method: "wallet_revokePermissions",
          params: [{ eth_accounts: {} }],
        });
      }
    } catch {
      // Non supporté par certains wallets : l'app est déjà déconnectée localement.
    }
  }, [session, clearSession]);

  const switchToSepolia = useCallback(async () => {
    if (!provider) return;
    setError(undefined);
    try {
      await requestSwitchToSepolia(provider); // l'événement chainChanged mettra chainId à jour
    } catch (e) {
      setError(walletErrorMessage(e));
    }
  }, [provider]);

  const address = session?.address;
  const walletClient = useMemo(
    () =>
      provider && address
        ? createWalletClient({ account: address, chain: TARGET_CHAIN, transport: custom(provider) })
        : undefined,
    [provider, address],
  );

  const status: WalletStatus = session ? "connected" : connecting ? "connecting" : "disconnected";

  const value = useMemo<WalletContextValue>(
    () => ({
      status,
      address,
      chainId: session?.chainId,
      connector,
      isWrongChain: session !== null && session.chainId !== TARGET_CHAIN_ID,
      hasInjectedWallet,
      walletClient,
      error,
      wcUri,
      connectInjected,
      connectWalletConnect,
      cancelWalletConnect,
      disconnect,
      switchToSepolia,
    }),
    [
      status, address, session, connector, hasInjectedWallet, walletClient, error, wcUri,
      connectInjected, connectWalletConnect, cancelWalletConnect, disconnect, switchToSepolia,
    ],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet doit être utilisé à l'intérieur de <WalletProvider>.");
  return ctx;
}
