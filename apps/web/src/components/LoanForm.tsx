"use client";
import { useState } from "react";
import { apiFetch } from "../lib/stellar";

interface Props {
  pubkey: string;
  onCreated?: () => void;
}

export default function LoanForm({ pubkey, onCreated }: Props) {
  const [amount, setAmount] = useState("");
  const [days, setDays] = useState("30");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await apiFetch("/loans", pubkey, {
        method: "POST",
        body: JSON.stringify({ amount: Number(amount), duration_days: Number(days) }),
      });
      setAmount("");
      onCreated?.();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <label>
        Amount (stroops)
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          min={1}
        />
      </label>
      <label>
        Duration (days)
        <input
          type="number"
          value={days}
          onChange={(e) => setDays(e.target.value)}
          required
          min={1}
        />
      </label>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button type="submit" disabled={loading}>
        {loading ? "Requesting…" : "Request Loan"}
      </button>
    </form>
  );
}
