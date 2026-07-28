import type { Recipient } from "./types";

// Demo devnet wallets generated for this hackathon build.
// Swap these for real speaker/creator devnet addresses before recording the demo.
export const RECIPIENTS: Recipient[] = [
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

export function getRecipient(id: string): Recipient | undefined {
  return RECIPIENTS.find((r) => r.id === id);
}
