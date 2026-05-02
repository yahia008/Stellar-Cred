import { Loan, LoanStatus } from "../models/loan";
import { randomUUID } from "crypto";

// In-memory store — replaced by PostgreSQL in a later phase
const loans = new Map<string, Loan>();

export function createLoan(
  borrowerPubkey: string,
  amount: number,
  durationDays: number
): Loan {
  const loan: Loan = {
    id: randomUUID(),
    borrower_pubkey: borrowerPubkey,
    amount,
    due_at: new Date(Date.now() + durationDays * 86_400_000).toISOString(),
    status: "active",
    created_at: new Date().toISOString(),
  };
  loans.set(loan.id, loan);
  return loan;
}

export function getLoan(id: string): Loan | undefined {
  return loans.get(id);
}

export function getLoansByBorrower(pubkey: string): Loan[] {
  return [...loans.values()].filter((l) => l.borrower_pubkey === pubkey);
}

export function updateStatus(id: string, status: LoanStatus): Loan {
  const loan = loans.get(id);
  if (!loan) throw new Error("Loan not found");
  loan.status = status;
  return loan;
}
