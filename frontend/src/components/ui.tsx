import type { ButtonHTMLAttributes, ReactNode } from "react";
import { explorerAddressUrl } from "@/lib/chain";

// Primitives de la direction « Registre ». Une seule action primaire par vue :
// primary (fond accent) > secondary (bordure) > lien.

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" };

const BUTTON_BASE =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium " +
  "transition-[background-color,border-color,color,transform] duration-150 ease-out " +
  "active:scale-[0.98] disabled:pointer-events-none";

const BUTTON_VARIANT = {
  primary: "bg-accent text-white hover:bg-accent-hover disabled:bg-disabled disabled:text-disabled-ink",
  secondary:
    "border border-line-strong bg-surface text-ink hover:bg-canvas disabled:bg-disabled disabled:text-disabled-ink",
};

export function Button({ variant = "secondary", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${BUTTON_BASE} ${BUTTON_VARIANT[variant]} ${className}`} {...props} />;
}

export function PageHeader({ title, meta, children }: { title: string; meta?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
      {meta && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">{meta}</div>}
      {children}
    </header>
  );
}

export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-line pt-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-sm font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Stats({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">{children}</dl>;
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium uppercase tracking-wider text-muted">{label}</dt>
      <dd className="font-mono text-lg">{value ?? <Skeleton className="h-6 w-16" />}</dd>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`inline-block animate-pulse rounded bg-line ${className}`} />;
}

export function ExternalLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`underline-offset-4 hover:underline ${className}`}>
      {children}
      <span aria-hidden> ↗</span>
    </a>
  );
}

/** Explique pourquoi une action est désactivée tant que le wallet n'est pas connecté. */
export function ConnectHint({ action }: { action: string }) {
  return <span className="text-sm text-muted">Connecte ton wallet pour {action}.</span>;
}

export const shortHex =(value: string) => `${value.slice(0, 6)}…${value.slice(-4)}`;

export function AddressLink({ address, label }: { address: string; label?: string }) {
  return (
    <ExternalLink href={explorerAddressUrl(address)} className="font-mono">
      {label ?? shortHex(address)}
    </ExternalLink>
  );
}

/** États vides / erreurs : signal coloré + icône + texte, et une action pour repartir. */
export function Notice({
  tone,
  title,
  children,
  action,
}: {
  tone: "error" | "info";
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  const style =
    tone === "error" ? "border-danger/30 bg-danger-soft text-danger" : "border-line bg-surface text-ink";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex flex-col gap-2 rounded-lg border p-4 ${style}`}>
      <p className="flex items-center gap-2 text-sm font-semibold">
        <span aria-hidden>{tone === "error" ? "⚠" : "ℹ"}</span>
        {title}
      </p>
      {children && <div className="text-sm text-ink">{children}</div>}
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
