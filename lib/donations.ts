import { getRedis } from "./redis";
import type { Donation } from "./types";

export type StoredDonation = Donation & { recipientId: string };

const recipientKey = (recipientId: string) => `donations:recipient:${recipientId}`;
const donorKey = (wallet: string) => `donations:donor:${wallet}`;

export async function recordDonation(donation: StoredDonation) {
  const redis = getRedis();
  const member = JSON.stringify(donation);

  await Promise.all([
    redis.zadd(recipientKey(donation.recipientId), {
      score: donation.timestamp,
      member,
    }),
    redis.zadd(donorKey(donation.donorWallet), {
      score: donation.timestamp,
      member,
    }),
  ]);
}

export async function getDonationsForRecipient(
  recipientId: string
): Promise<StoredDonation[]> {
  const redis = getRedis();
  const rows = await redis.zrange(recipientKey(recipientId), 0, -1, {
    rev: true,
  });
  return parseRows(rows);
}

export async function getDonationsForDonor(
  wallet: string
): Promise<StoredDonation[]> {
  const redis = getRedis();
  const rows = await redis.zrange(donorKey(wallet), 0, -1, { rev: true });
  return parseRows(rows);
}

function parseRows(rows: unknown[]): StoredDonation[] {
  return rows.map((row) =>
    typeof row === "string" ? (JSON.parse(row) as StoredDonation) : (row as StoredDonation)
  );
}
