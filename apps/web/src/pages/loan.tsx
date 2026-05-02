"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useStellarWallet } from "../hooks/useStellarWallet";
import { apiFetch } from "../lib/stellar";

interface Loan {
  id: string;
  amount: number;
  status: string;
  due_at: string;
  borrower_pubkey: string;
}

export default function LoanPage() {
  const router = useRouter();
  const { id } = router.query;
  const { pubkey } = useStellarWallet();
  const [loan, setLoan] = useState<Loan | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pubkey || !id) return;
    apiFetch<Loan>(`/loans/${id}`, pubkey)
      .then(setLoan)
      .catch((e) => setError(e.message));
  }, [pubkey, id]);

  async function repay() {
    if (!pubkey || !id) return;
    const updated = await apiFetch<Loan>(`/loans/${id}/repay`, pubkey, {
      method: "PATCH",
    });
    setLoan(updated);
  }

  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!loan) return <p>Loading…</p>;

  return (
    <main style={{ maxWidth: 480, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Loan {loan.id.slice(0, 8)}…</h1>
      <p>Amount: {loan.amount}</p>
      <p>Status: {loan.status}</p>
      <p>Due: {new Date(loan.due_at).toLocaleDateString()}</p>
      {loan.status === "active" && (
        <button onClick={repay}>Mark as Repaid</button>
      )}
    </main>
  );
}
