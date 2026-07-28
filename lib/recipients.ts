import { getRedis } from "./redis";
import type { Recipient } from "./types";

// Demo devnet wallets seeded for this hackathon build.
// Swap these for real speaker/creator devnet addresses before recording the demo.
export const SEED_RECIPIENTS: Recipient[] = [
  {
    id: "ana",
    name: "Ana Ferreira",
    role: "Palestrante · Solana Devrel",
    bio: "Fala sobre programas on-chain e experiencia de dev em Rust + Anchor.",
    avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=ana",
    wallet: "HSn9MBs8WzMVsEwjodQ3VVTEYd5fohTjm1jJWnap6E5j",
  },
  {
    id: "bruno",
    name: "Bruno Alves",
    role: "Criador · Conteudo Web3",
    bio: "Produz videos e threads explicando o ecossistema Solana para iniciantes.",
    avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=bruno",
    wallet: "2gawFwYc7BoFBK4mQhkrRihrafQYvN1N6dQSx5BvUT7z",
  },
  {
    id: "carla",
    name: "Carla Souza",
    role: "Palestrante · Payments & DeFi",
    bio: "Especialista em Solana Pay e integracoes de checkout on-chain.",
    avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=carla",
    wallet: "7YwufugaugRiqaN2w12rovx67YGHqCAiNBL3v5eoq71s",
  },
  {
    id: "diego",
    name: "Diego Martins",
    role: "Criador · Open Source",
    bio: "Mantem bibliotecas open source para o ecossistema Solana no Brasil.",
    avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=diego",
    wallet: "G8mAj8mcVXw83CTE3XsAkpUFsDzahr4eTu8YbAJvas2c",
  },
];

const CUSTOM_IDS_KEY = "recipients:custom:ids";
const customKey = (id: string) => `recipient:custom:${id}`;

const DIACRITICS_RANGE = new RegExp(`[${String.fromCharCode(0x0300)}-${String.fromCharCode(0x036f)}]`, "g");

function slugify(name: string): string {
  const base = name
    .normalize("NFD")
    .replace(DIACRITICS_RANGE, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-+|-+$)/g, "");
  return base || "criador";
}

export async function getCustomRecipients(): Promise<Recipient[]> {
  try {
    const redis = getRedis();
    const ids = await redis.smembers(CUSTOM_IDS_KEY);
    if (ids.length === 0) return [];
    const rows = await Promise.all(
      ids.map((id) => redis.get<Recipient>(customKey(id)))
    );
    return rows.filter((r): r is Recipient => Boolean(r));
  } catch {
    return [];
  }
}

export async function getAllRecipients(): Promise<Recipient[]> {
  const custom = await getCustomRecipients();
  return [...SEED_RECIPIENTS, ...custom];
}

export async function getRecipient(id: string): Promise<Recipient | undefined> {
  const seedMatch = SEED_RECIPIENTS.find((r) => r.id === id);
  if (seedMatch) return seedMatch;

  try {
    const redis = getRedis();
    const custom = await redis.get<Recipient>(customKey(id));
    return custom ?? undefined;
  } catch {
    return undefined;
  }
}

export async function createRecipient(input: {
  name: string;
  role: string;
  bio: string;
  wallet: string;
}): Promise<Recipient> {
  const redis = getRedis();

  const existingIds = new Set([
    ...SEED_RECIPIENTS.map((r) => r.id),
    ...(await redis.smembers(CUSTOM_IDS_KEY)),
  ]);

  const base = slugify(input.name);
  let id = base;
  let suffix = 2;
  while (existingIds.has(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }

  const recipient: Recipient = {
    id,
    name: input.name,
    role: input.role,
    bio: input.bio,
    avatarUrl: `https://api.dicebear.com/9.x/notionists/svg?seed=${id}`,
    wallet: input.wallet,
  };

  await redis.set(customKey(id), JSON.stringify(recipient));
  await redis.sadd(CUSTOM_IDS_KEY, id);

  return recipient;
}
