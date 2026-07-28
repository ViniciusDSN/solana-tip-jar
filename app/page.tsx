import Image from "next/image";
import Link from "next/link";
import { RECIPIENTS } from "@/lib/recipients";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12">
      <div className="mb-10 max-w-xl">
        <h1 className="text-3xl font-semibold tracking-tight">
          Apoie quem faz o TDC acontecer
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Escolha um criador ou palestrante e mande um tip em SOL direto na
          devnet, com uma mensagem.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {RECIPIENTS.map((recipient) => (
          <Link
            key={recipient.id}
            href={`/r/${recipient.id}`}
            className="flex items-center gap-4 rounded-xl border border-black/10 bg-white p-4 transition-colors hover:border-black/20 dark:border-white/10 dark:bg-zinc-950 dark:hover:border-white/20"
          >
            <Image
              src={recipient.avatarUrl}
              alt={recipient.name}
              width={56}
              height={56}
              className="rounded-full bg-zinc-100 dark:bg-zinc-800"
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
