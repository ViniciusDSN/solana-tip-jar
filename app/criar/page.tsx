"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";

export default function CriarPerfilPage() {
  const { publicKey, connected } = useWallet();
  const router = useRouter();

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [status, setStatus] = useState<
    { state: "idle" } | { state: "saving" } | { state: "error"; error: string }
  >({ state: "idle" });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!publicKey) return;

    setStatus({ state: "saving" });
    try {
      const res = await fetch("/api/recipients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role, bio, wallet: publicKey.toBase58() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Falha ao criar perfil.");
      router.push(`/r/${data.recipient.id}`);
    } catch (error) {
      setStatus({
        state: "error",
        error: error instanceof Error ? error.message : "Falha ao criar perfil.",
      });
    }
  }

  const busy = status.state === "saving";

  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-6 py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#9945FF] dark:text-[#c9a3ff]">
          Novo perfil
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Vire um criador
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Crie seu perfil e comece a receber tips em SOL direto na sua carteira.
        </p>
      </div>

      <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-zinc-950">
        {!connected ? (
          <p className="rounded-lg border border-dashed border-black/15 p-4 text-sm text-zinc-500 dark:border-white/15 dark:text-zinc-400">
            Conecte sua carteira para criar um perfil. Ela sera usada para
            receber os tips.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 text-sm">
              Nome
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome ou apelido"
                className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#9945FF]/40 dark:border-white/15 dark:bg-zinc-900"
                disabled={busy}
              />
            </label>

            <label className="flex flex-col gap-1 text-sm">
              Papel
              <input
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Ex: Palestrante · Solana Devrel"
                className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#9945FF]/40 dark:border-white/15 dark:bg-zinc-900"
                disabled={busy}
              />
            </label>

            <label className="flex flex-col gap-1 text-sm">
              Bio
              <textarea
                required
                rows={3}
                maxLength={280}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Conte rapido o que voce faz"
                className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#9945FF]/40 dark:border-white/15 dark:bg-zinc-900"
                disabled={busy}
              />
            </label>

            <label className="flex flex-col gap-1 text-sm">
              Carteira (devnet)
              <input
                readOnly
                value={publicKey?.toBase58() ?? ""}
                className="rounded-lg border border-black/10 bg-zinc-50 px-3 py-2 text-sm text-zinc-500 dark:border-white/10 dark:bg-zinc-900/50 dark:text-zinc-400"
              />
            </label>

            <button
              type="submit"
              disabled={busy}
              className="mt-2 rounded-full bg-linear-to-r from-[#9945FF] to-[#14F195] px-5 py-2.5 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {busy ? "Criando..." : "Criar perfil"}
            </button>

            {status.state === "error" && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {status.error}
              </p>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
