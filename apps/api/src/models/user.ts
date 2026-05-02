export interface User {
  id: string;
  pubkey: string;       // Stellar public key
  credit_score: number; // 0–1000
  created_at: string;
}
