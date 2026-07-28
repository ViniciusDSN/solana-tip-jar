"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import type { StoredDonation } from "@/lib/donations";
import { getRecipient } from "@/lib/recipients";

export default function MePage() {
  const { publicKey, connected } = useWallet();
  const [donations, setDonations] = useState<StoredDonation[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!publicKey) return;

    let cancelled = false;
    fetch(`/api/donations?donor=${publicKey.toBase58()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setDonations(data.donations ?? []);
      })
      .catch(() => {
        if (!cancelled) setError("Nao foi possivel carregar seus tips.");
      });

    return () => {
      cancelled = true;
    };
  }, [publicKey]);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-12">
      <h1 className="text-2xl font-semibold">Meus tips</h1>
      <p className="mt-1 text-zinc-500 dark:text-zinc-400">
        Historico de doacoes feitas pela sua carteira conectada.
      </p>

      {!connected && (
        <p className="mt-6 rounded-lg border border-dashed border-black/15 p-4 text-sm text-zinc-500 dark:border-white/15 dark:text-zinc-400">
          Conecte sua carteira para ver seu historico.
        </p>
      )}

      {error && <p className="mt-6 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {connected && donations && donations.length === 0 && (
        <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
          Voce ainda nao mandou nenhum tip.
        </p>
      )}

      {connected && donations && donations.length > 0 && (
        <ul className="mt-6 flex flex-col gap-3">
          {donations.map((donation) => {
            const recipient = getRecipient(donation.recipientId);
            return (
              <li
                key={donation.signature}
                className="rounded-lg border border-black/10 bg-white p-3 text-sm dark:border-white/10 dark:bg-zinc-950"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    {donation.amountSol} SOL para {recipient?.name ?? donation.recipientId}
                  </span>
                  <a
                    href={`https://explorer.solana.com/tx/${donation.signature}?cluster=devnet`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-zinc-500 underline hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                  >
                    tx
                  </a>
                </div>
                {donation.message && (
                  <p className="mt-1 text-zinc-600 dark:text-zinc-300">
                    &ldquo;{donation.message}&rdquo;
                  </p>
                )}
                <p className="mt-1 text-xs text-zinc-400">
                  {new Date(donation.timestamp).toLocaleString("pt-BR")}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
