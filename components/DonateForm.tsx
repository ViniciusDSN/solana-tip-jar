"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import { createMemoInstruction } from "@solana/spl-memo";

export function DonateForm({
  recipientId,
  recipientName,
  recipientWallet,
}: {
  recipientId: string;
  recipientName: string;
  recipientWallet: string;
}) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  const router = useRouter();

  const [amount, setAmount] = useState("0.1");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<
    | { state: "idle" }
    | { state: "sending" }
    | { state: "confirming" }
    | { state: "success"; signature: string }
    | { state: "error"; error: string }
  >({ state: "idle" });

  const busy = status.state === "sending" || status.state === "confirming";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!publicKey) return;

    const amountSol = Number(amount);
    if (!Number.isFinite(amountSol) || amountSol <= 0) {
      setStatus({ state: "error", error: "Valor invalido." });
      return;
    }

    try {
      setStatus({ state: "sending" });

      const recipientPubkey = new PublicKey(recipientWallet);
      const lamports = Math.round(amountSol * LAMPORTS_PER_SOL);

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: recipientPubkey,
          lamports,
        })
      );

      if (message.trim()) {
        transaction.add(createMemoInstruction(message.trim(), [publicKey]));
      }

      const signature = await sendTransaction(transaction, connection);

      setStatus({ state: "confirming" });
      const latestBlockhash = await connection.getLatestBlockhash();
      await connection.confirmTransaction(
        { signature, ...latestBlockhash },
        "confirmed"
      );

      await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientId,
          donorWallet: publicKey.toBase58(),
          amountSol,
          message: message.trim(),
          signature,
        }),
      });

      setStatus({ state: "success", signature });
      setMessage("");
      router.refresh();
    } catch (error) {
      setStatus({
        state: "error",
        error: error instanceof Error ? error.message : "Falha ao enviar tip.",
      });
    }
  }

  if (!connected) {
    return (
      <p className="rounded-lg border border-dashed border-black/15 p-4 text-sm text-zinc-500 dark:border-white/15 dark:text-zinc-400">
        Conecte sua carteira para mandar um tip para {recipientName}.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        Valor (SOL)
        <input
          type="number"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#9945FF]/40 dark:border-white/15 dark:bg-zinc-900"
          disabled={busy}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Mensagem (fica registrada on-chain via memo)
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={280}
          rows={3}
          placeholder={`Valeu pela palestra, ${recipientName}!`}
          className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#9945FF]/40 dark:border-white/15 dark:bg-zinc-900"
          disabled={busy}
        />
      </label>

      <button
        type="submit"
        disabled={busy}
        className="rounded-full bg-linear-to-r from-[#9945FF] to-[#14F195] px-5 py-2.5 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {status.state === "sending" && "Enviando..."}
        {status.state === "confirming" && "Confirmando na devnet..."}
        {(status.state === "idle" ||
          status.state === "success" ||
          status.state === "error") &&
          "Mandar tip"}
      </button>

      {status.state === "success" && (
        <p className="rounded-lg bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400">
          Tip enviado!{" "}
          <a
            className="underline"
            href={`https://explorer.solana.com/tx/${status.signature}?cluster=devnet`}
            target="_blank"
            rel="noreferrer"
          >
            Ver transacao
          </a>
        </p>
      )}
      {status.state === "error" && (
        <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-400">
          {status.error}
        </p>
      )}
    </form>
  );
}
