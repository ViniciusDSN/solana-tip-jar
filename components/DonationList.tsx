import type { StoredDonation } from "@/lib/donations";

function shortWallet(wallet: string) {
  return `${wallet.slice(0, 4)}...${wallet.slice(-4)}`;
}

export function DonationList({
  donations,
  emptyLabel,
}: {
  donations: StoredDonation[];
  emptyLabel: string;
}) {
  if (donations.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-black/15 p-4 text-sm text-zinc-500 dark:border-white/15 dark:text-zinc-400">
        {emptyLabel}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {donations.map((donation) => (
        <li
          key={donation.signature}
          className="rounded-2xl border border-black/10 bg-white p-4 text-sm shadow-sm dark:border-white/10 dark:bg-zinc-950"
        >
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#9945FF] dark:text-[#c9a3ff]">
              {donation.amountSol} SOL
            </span>
            <a
              href={`https://explorer.solana.com/tx/${donation.signature}?cluster=devnet`}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-xs text-zinc-500 underline hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              {shortWallet(donation.donorWallet)}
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
      ))}
    </ul>
  );
}
