import { NextResponse } from "next/server";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { getConnection } from "@/lib/solana";
import { getRecipient } from "@/lib/recipients";
import { getDonationsForDonor, recordDonation } from "@/lib/donations";

export async function GET(request: Request) {
  const wallet = new URL(request.url).searchParams.get("donor");
  if (!wallet) {
    return NextResponse.json({ error: "Parametro donor obrigatorio." }, { status: 400 });
  }

  const donations = await getDonationsForDonor(wallet);
  const withRecipient = await Promise.all(
    donations.map(async (donation) => {
      const recipient = await getRecipient(donation.recipientId);
      return {
        ...donation,
        recipientName: recipient?.name ?? donation.recipientId,
        recipientRole: recipient?.role ?? "",
      };
    })
  );

  return NextResponse.json({ donations: withRecipient });
}

type DonationPayload = {
  recipientId: string;
  donorWallet: string;
  amountSol: number;
  message: string;
  signature: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<DonationPayload>;
  const { recipientId, donorWallet, amountSol, message, signature } = body;

  if (!recipientId || !donorWallet || !amountSol || !signature) {
    return NextResponse.json({ error: "Campos faltando." }, { status: 400 });
  }

  const recipient = await getRecipient(recipientId);
  if (!recipient) {
    return NextResponse.json({ error: "Criador nao encontrado." }, { status: 404 });
  }

  const connection = getConnection();
  const tx = await connection.getParsedTransaction(signature, {
    commitment: "confirmed",
    maxSupportedTransactionVersion: 0,
  });

  if (!tx || tx.meta?.err) {
    return NextResponse.json(
      { error: "Transacao nao encontrada ou falhou na devnet." },
      { status: 400 }
    );
  }

  const expectedLamports = Math.round(amountSol * LAMPORTS_PER_SOL);

  const hasMatchingTransfer = tx.transaction.message.instructions.some((ix) => {
    if (!("parsed" in ix) || ix.program !== "system") return false;
    const parsed = ix.parsed as {
      type: string;
      info: { source: string; destination: string; lamports: number };
    };
    return (
      parsed.type === "transfer" &&
      parsed.info.source === donorWallet &&
      parsed.info.destination === recipient.wallet &&
      parsed.info.lamports === expectedLamports
    );
  });

  if (!hasMatchingTransfer) {
    return NextResponse.json(
      { error: "Transacao nao corresponde ao tip informado." },
      { status: 400 }
    );
  }

  const timestamp = tx.blockTime ? tx.blockTime * 1000 : Date.now();

  await recordDonation({
    recipientId,
    donorWallet,
    amountSol,
    message: message ?? "",
    signature,
    timestamp,
  });

  return NextResponse.json({ ok: true });
}
