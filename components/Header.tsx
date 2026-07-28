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
    <header className="sticky top-0 z-10 border-b border-black/10 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-black/80">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="text-xl">🫙</span>
          <span className="bg-linear-to-r from-[#9945FF] to-[#14F195] bg-clip-text text-transparent">
            Tip Jar
          </span>
          <span className="rounded-full border border-black/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:border-white/10 dark:text-zinc-400">
            devnet
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="opacity-80 hover:opacity-100">
            Criadores
          </Link>
          <Link href="/criar" className="opacity-80 hover:opacity-100">
            Criar perfil
          </Link>
          <Link href="/me" className="opacity-80 hover:opacity-100">
            Meus tips
          </Link>
          <WalletMultiButton style={{ background: "linear-gradient(90deg, #9945FF, #14F195)" }} />
        </nav>
      </div>
    </header>
  );
}
