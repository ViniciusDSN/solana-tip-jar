import Image from "next/image";
import Link from "next/link";
import { getAllRecipients } from "@/lib/recipients";

export default async function Home() {
  const recipients = await getAllRecipients();

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12">
      <div className="relative mb-12 overflow-hidden rounded-3xl border border-black/10 bg-linear-to-br from-[#9945FF]/10 via-transparent to-[#14F195]/10 p-8 dark:border-white/10 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#9945FF] dark:text-[#c9a3ff]">
          TDC Floripa 2026 · Superteam Brasil
        </p>
        <h1 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Apoie quem faz o TDC acontecer
        </h1>
        <p className="mt-3 max-w-xl text-zinc-600 dark:text-zinc-400">
          Escolha um criador ou palestrante e mande um tip em SOL direto na
          devnet, com uma mensagem gravada on-chain.
        </p>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Criadores &amp; palestrantes
        </h2>
        <Link
          href="/criar"
          className="text-sm font-medium text-[#9945FF] hover:underline dark:text-[#c9a3ff]"
        >
          + Criar meu perfil
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {recipients.map((recipient) => (
          <Link
            key={recipient.id}
            href={`/r/${recipient.id}`}
            className="group flex items-center gap-4 rounded-2xl border border-black/10 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#9945FF]/30 hover:shadow-md dark:border-white/10 dark:bg-zinc-950"
          >
            <Image
              src={recipient.avatarUrl}
              alt={recipient.name}
              width={56}
              height={56}
              className="rounded-full bg-zinc-100 ring-2 ring-transparent transition group-hover:ring-[#9945FF]/30 dark:bg-zinc-800"
              unoptimized
            />
            <div>
              <p className="font-medium">{recipient.name}</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {recipient.role}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
