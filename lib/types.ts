export type Recipient = {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatarUrl: string;
  wallet: string;
};

export type Donation = {
  donorWallet: string;
  amountSol: number;
  message: string;
  signature: string;
  timestamp: number;
};
