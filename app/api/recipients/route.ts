import { NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { createRecipient } from "@/lib/recipients";

type CreateRecipientPayload = {
  name: string;
  role: string;
  bio: string;
  wallet: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<CreateRecipientPayload>;
  const name = body.name?.trim();
  const role = body.role?.trim();
  const bio = body.bio?.trim();
  const wallet = body.wallet?.trim();

  if (!name || !role || !bio || !wallet) {
    return NextResponse.json({ error: "Preencha todos os campos." }, { status: 400 });
  }

  try {
    new PublicKey(wallet);
  } catch {
    return NextResponse.json({ error: "Endereco de carteira invalido." }, { status: 400 });
  }

  try {
    const recipient = await createRecipient({ name, role, bio, wallet });
    return NextResponse.json({ recipient });
  } catch {
    return NextResponse.json(
      { error: "Redis nao configurado. Defina UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN." },
      { status: 500 }
    );
  }
}
