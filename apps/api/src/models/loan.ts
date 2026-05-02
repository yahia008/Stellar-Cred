export type LoanStatus = "active" | "repaid" | "defaulted";

export interface Loan {
  id: string;
  borrower_pubkey: string;
  amount: number;       // in stroops (1 XLM = 10_000_000)
  due_at: string;       // ISO date
  status: LoanStatus;
  created_at: string;
}
