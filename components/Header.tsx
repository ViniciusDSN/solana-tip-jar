"use client";

import Link from "next/link";
import dynamic from "next/dynamic";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (mod) => mod.WalletMultiButton
    ),
  { ssr: false }
);

export function Header() {
  return (
    <header className="border-b border-black/10 dark:border-white/10">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-semibold tracking-tight">
          🫙 Tip Jar <span className="text-xs font-normal opacity-60">devnet</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="opacity-80 hover:opacity-100">
            Criadores
          </Link>
          <Link href="/me" className="opacity-80 hover:opacity-100">
            Meus tips
          </Link>
          <WalletMultiButton />
        </nav>
      </div>
    </header>
  );
}
