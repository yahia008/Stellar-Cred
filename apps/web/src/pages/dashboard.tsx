"use client";
import { useEffect, useState } from "react";
import { useStellarWallet } from "../hooks/useStellarWallet";
import { apiFetch } from "../lib/stellar";
import CreditScore from "../components/CreditScore";
import LoanForm from "../components/LoanForm";

interface Loan {
  id: string;
  amount: number;
  status: string;
  due_at: string;
}

export default function Dashboard() {
  const { pubkey, connect } = useStellarWallet();
  const [score, setScore] = useState<number | null>(null);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loadingScore, setLoadingScore] = useState(false);

  useEffect(() => {
    if (!pubkey) return;
    setLoadingScore(true);
    apiFetch<{ score: number }>(`/reputation/${pubkey}`, pubkey)
      .then((d) => setScore(d.score))
      .finally(() => setLoadingScore(false));
    apiFetch<Loan[]>("/loans", pubkey).then(setLoans);
  }, [pubkey]);

  if (!pubkey) {
    return <button onClick={connect}>Connect Wallet</button>;
  }

  return (
    <main style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Dashboard</h1>
      <h2>Credit Score</h2>
      <CreditScore score={score} loading={loadingScore} />

      <h2>Request a Loan</h2>
      <LoanForm
        pubkey={pubkey}
        onCreated={() =>
          apiFetch<Loan[]>("/loans", pubkey).then(setLoans)
        }
      />

      <h2>My Loans</h2>
      {loans.length === 0 ? (
        <p>No loans yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>ID</th><th>Amount</th><th>Status</th><th>Due</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((l) => (
              <tr key={l.id}>
                <td>{l.id.slice(0, 8)}…</td>
                <td>{l.amount}</td>
                <td>{l.status}</td>
                <td>{new Date(l.due_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
