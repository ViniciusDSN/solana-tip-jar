# 🫙 Tip Jar — Solana Devnet

App full stack de "tip jar" para criadores, palestrantes e speakers. Cada
pessoa tem um perfil público com bio, carteira e histórico de doações. Quem
quiser apoiar conecta a carteira, manda SOL direto na devnet e deixa uma
mensagem — que fica gravada on-chain via uma instrução de memo.

Construído para o desafio da **Superteam Brasil no TDC Floripa 2026**.

- **Deploy**: https://solana-tip-jar-beige.vercel.app
- **Rede**: Solana Devnet

## Como funciona

1. O doador conecta a carteira (Phantom, Solflare, etc.) usando o
   [`@solana/wallet-adapter`](https://github.com/anza-xyz/wallet-adapter).
2. Escolhe um criador, define o valor em SOL e escreve uma mensagem opcional.
3. O app monta uma transação com duas instruções: uma transferência de SOL
   (`SystemProgram.transfer`) para a carteira do criador e, se houver
   mensagem, uma instrução de memo (`@solana/spl-memo`) com o texto.
4. A carteira assina, a transação é enviada e confirmada na devnet.
5. O backend (`/api/donations`) busca a transação confirmada na própria rede
   via `getParsedTransaction` e confere se ela realmente corresponde ao que
   foi informado (remetente, destinatário e valor) antes de gravar o
   registro — ou seja, não dá pra "forjar" uma doação sem que ela tenha
   acontecido on-chain de verdade.
6. O histórico de doações (por criador e por doador) fica salvo no Upstash
   Redis, exibido nos perfis (`/r/[id]`) e na página "Meus tips" (`/me`).
7. Qualquer pessoa pode criar seu próprio perfil de criador em `/criar`,
   conectando a carteira que vai receber os tips.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Route Handlers)
- [@solana/web3.js](https://github.com/anza-xyz/solana-web3.js) +
  [wallet-adapter](https://github.com/anza-xyz/wallet-adapter) para conexão
  de carteira e transações
- [@solana/spl-memo](https://www.npmjs.com/package/@solana/spl-memo) para
  gravar a mensagem do doador on-chain
- [Upstash Redis](https://upstash.com) para persistir o histórico de doações
  e os perfis criados dinamicamente
- Tailwind CSS 4

## Rodando localmente

### Pré-requisitos

- Node.js 20+
- Uma conta gratuita no [Upstash](https://upstash.com) (para o Redis)
- Uma carteira com extensão no navegador (Phantom ou Solflare), configurada
  para a rede **Devnet**

### 1. Clonar e instalar dependências

```bash
git clone https://github.com/ViniciusDSN/solana-tip-jar.git
cd solana-tip-jar
npm install
```

### 2. Criar um banco Redis no Upstash

1. Crie uma conta em [upstash.com](https://upstash.com)
2. Crie um novo banco Redis (free tier é suficiente)
3. Na aba **REST API** do banco, copie a `UPSTASH_REDIS_REST_URL` e o
   `UPSTASH_REDIS_REST_TOKEN`

### 3. Configurar as variáveis de ambiente

Copie o `.env.example` para `.env.local`:

```bash
cp .env.example .env.local
```

E preencha:

```bash
# RPC da Solana devnet — pode usar o público ou um provider como QuickNode
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com

# Upstash Redis
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

> O Next.js só carrega `.env.local` (e variantes como `.env`), nunca o
> `.env.example` — ele é só um template de referência.

### 4. Rodar o servidor de desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

### 5. Configurar a carteira para Devnet

No Phantom (extensão): abra as configurações → **Developer Settings** →
ative **Testnet Mode** → volte pra tela principal e selecione **Devnet** no
seletor de rede que aparece.

### 6. Pegar SOL de teste

Use um faucet de devnet para financiar sua carteira antes de testar doações:

- https://faucet.solana.com
- https://www.pinestake.com/en/faucet

## Scripts

```bash
npm run dev     # servidor de desenvolvimento
npm run build   # build de produção
npm run start   # roda o build de produção
npm run lint    # eslint
```

## Estrutura do projeto

```
app/
  page.tsx                # home — lista de criadores
  criar/page.tsx           # criar um novo perfil de criador
  r/[id]/page.tsx           # perfil do criador + form de doação + histórico
  me/page.tsx               # histórico de doações da carteira conectada
  api/donations/route.ts    # grava doação (valida on-chain) / lista por doador
  api/recipients/route.ts   # cria um novo perfil de criador
  providers.tsx              # contexto do wallet-adapter (devnet)
components/
  Header.tsx, DonateForm.tsx, DonationList.tsx
lib/
  solana.ts       # conexão com a devnet
  recipients.ts   # perfis fixos (seed) + perfis criados dinamicamente (Redis)
  donations.ts    # leitura/escrita do histórico de doações no Redis
  redis.ts        # cliente Upstash
  types.ts        # tipos Recipient / Donation
```

## Deploy

O deploy usado no desafio está na Vercel. Para publicar sua própria versão:

```bash
npx vercel link
npx vercel env add NEXT_PUBLIC_SOLANA_RPC_URL production
npx vercel env add UPSTASH_REDIS_REST_URL production
npx vercel env add UPSTASH_REDIS_REST_TOKEN production
npx vercel --prod
```
