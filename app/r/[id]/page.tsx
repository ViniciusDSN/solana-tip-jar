import Image from "next/image";
import { notFound } from "next/navigation";
import { getRecipient } from "@/lib/recipients";
import { getDonationsForRecipient, type StoredDonation } from "@/lib/donations";
import { DonateForm } from "@/components/DonateForm";
import { DonationList } from "@/components/DonationList";

export default async function RecipientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const recipient = getRecipient(id);
  if (!recipient) notFound();

  let donations: StoredDonation[] = [];
  let redisError = false;
  try {
    donations = await getDonationsForRecipient(recipient.id);
  } catch {
    redisError = true;
  }

  const totalSol = donations.reduce((sum, d) => sum + d.amountSol, 0);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
      <div className="flex items-center gap-4">
        <Image
          src={recipient.avatarUrl}
          alt={recipient.name}
          width={72}
          height={72}
          className="rounded-full bg-zinc-100 dark:bg-zinc-800"
          unoptimized
        />
        <div>
          <h1 className="text-2xl font-semibold">{recipient.name}</h1>
          <p className="text-zinc-500 dark:text-zinc-400">{recipient.role}</p>
        </div>
      </div>

      <p className="mt-4 max-w-xl text-zinc-600 dark:text-zinc-300">
        {recipient.bio}
      </p>

      <p className="mt-2 text-xs text-zinc-400">
        Carteira devnet: {recipient.wallet}
      </p>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Mandar um tip
          </h2>
          <DonateForm
            recipientId={recipient.id}
            recipientName={recipient.name}
            recipientWallet={recipient.wallet}
          />
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Historico de doacoes {donations.length > 0 && `· ${totalSol} SOL`}
          </h2>
          {redisError ? (
            <p className="text-sm text-amber-600 dark:text-amber-400">
              Redis nao configurado ainda. Defina UPSTASH_REDIS_REST_URL e
              UPSTASH_REDIS_REST_TOKEN para ver o historico.
            </p>
          ) : (
            <DonationList
              donations={donations}
              emptyLabel="Nenhum tip ainda. Seja o primeiro!"
            />
          )}
        </section>
      </div>
    </main>
  );
}
